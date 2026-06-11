import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import { query } from './db.js'
import { OAuth2Client } from 'google-auth-library'
import crypto from 'crypto'

dotenv.config()

const app = express()
const PORT = Number(process.env.PORT || 4000)
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || '')

const adminSessions = new Map()

async function ensureSchema() {
  await query(`
    CREATE TABLE IF NOT EXISTS notifications (
      notification_id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      text VARCHAR(255) NOT NULL,
      read_status BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )
  `)
  await query(`
    CREATE TABLE IF NOT EXISTS user_blocks (
      block_id INT AUTO_INCREMENT PRIMARY KEY,
      blocker_id INT NOT NULL,
      blocked_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(blocker_id, blocked_id),
      FOREIGN KEY (blocker_id) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (blocked_id) REFERENCES users(user_id) ON DELETE CASCADE
    )
  `)
  await query(`
    CREATE TABLE IF NOT EXISTS admins (
      admin_id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      display_name VARCHAR(120) NOT NULL,
      role VARCHAR(40) DEFAULT 'admin',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `)
  await query(`
    CREATE TABLE IF NOT EXISTS admin_action_logs (
      action_id INT AUTO_INCREMENT PRIMARY KEY,
      admin_id INT NOT NULL,
      target_user_id INT NULL,
      action_type VARCHAR(60) NOT NULL,
      reason VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (admin_id) REFERENCES admins(admin_id)
    )
  `)
  async function ensureUserColumn(columnDefinition) {
    try {
      await query(`ALTER TABLE users ADD COLUMN ${columnDefinition}`)
    } catch (error) {
      if (error.code !== 'ER_DUP_FIELDNAME' && error.code !== 'ER_DUP_KEYNAME') {
        throw error
      }
    }
  }

  await ensureUserColumn('email_verified BOOLEAN DEFAULT FALSE')

  await ensureUserColumn('refresh_token TEXT')
  await ensureUserColumn('reset_token VARCHAR(255)')
  await ensureUserColumn('reset_token_expiry DATETIME')
  await ensureUserColumn('profile_score INT DEFAULT 0')
  await ensureUserColumn('suspended BOOLEAN DEFAULT FALSE')
  await ensureUserColumn('banned BOOLEAN DEFAULT FALSE')
  await ensureUserColumn('profile_photos JSON NULL')
  await ensureUserColumn('languages_spoken JSON NULL')
  await ensureUserColumn('accommodation_style VARCHAR(80) NULL')
  await ensureUserColumn('budget_range VARCHAR(80) NULL')
  await ensureUserColumn('activity_interests JSON NULL')
  await ensureUserColumn('travel_pace VARCHAR(80) NULL')
  await ensureUserColumn('instagram_handle VARCHAR(120) NULL')
  await ensureUserColumn('linkedin_url VARCHAR(255) NULL')
  await ensureUserColumn('emergency_contacts JSON NULL')

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@travelmate.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
  const existing = await query('SELECT admin_id FROM admins WHERE email = ? LIMIT 1', [adminEmail])
  if (!existing.length) {
    await query(
      'INSERT INTO admins(email, password_hash, display_name, role) VALUES (?, ?, ?, ?)',
      [adminEmail, adminPassword, 'TravelMate Admin', 'superadmin'],
    )
  }
}

function parseJsonArray(value) {
  if (!value) return []
  if (Array.isArray(value)) return value
  try {
    return JSON.parse(value)
  } catch {
    return []
  }
}

function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token']
  if (!token || !adminSessions.has(String(token))) {
    return res.status(401).json({ ok: false, error: 'Admin authentication required' })
  }
  req.admin = adminSessions.get(String(token))
  return next()
}

app.use(cors())
app.use(express.json())

app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1')
    res.json({ ok: true })
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message })
  }
})

app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body
  const admins = await query(
    'SELECT admin_id, email, display_name, role FROM admins WHERE email = ? AND password_hash = ? LIMIT 1',
    [email, password],
  )
  if (!admins.length) return res.status(401).json({ ok: false, error: 'Invalid admin credentials' })
  const token = crypto.randomUUID()
  adminSessions.set(token, admins[0])
  res.json({ ok: true, token, admin: admins[0] })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body
  const users = await query(
    'SELECT user_id, email, display_name, bio, home_city, nationality, profile_visibility FROM users WHERE email = ? AND password_hash = ? LIMIT 1',
    [email, password],
  )
  if (!users.length) return res.status(401).json({ ok: false, error: 'Invalid email or password' })
  res.json({ ok: true, user: users[0] })
})

app.post('/api/auth/signup', async (req, res) => {
  const { email, password, displayName } = req.body
  const exists = await query('SELECT user_id FROM users WHERE email = ? LIMIT 1', [email])
  if (exists.length) return res.status(400).json({ ok: false, error: 'Email is already registered' })
  const result = await query(
    'INSERT INTO users(email, password_hash, display_name, profile_visibility, email_verified) VALUES (?, ?, ?, "public", 1)',
    [email, password, displayName],
  )
  const users = await query(
    'SELECT user_id, email, display_name, bio, home_city, nationality, profile_visibility FROM users WHERE user_id = ? LIMIT 1',
    [result.insertId],
  )
  res.json({ ok: true, user: users[0] })
})

app.post('/api/auth/google', async (req, res) => {
  const { credential } = req.body
  if (!credential) return res.status(400).json({ ok: false, error: 'Google credential is required' })
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(500).json({ ok: false, error: 'GOOGLE_CLIENT_ID is not configured on server' })
  }
  let payload
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    })
    payload = ticket.getPayload()
  } catch {
    return res.status(401).json({ ok: false, error: 'Invalid Google token' })
  }
  const email = payload?.email
  const displayName = payload?.name || 'Google User'
  if (!email) return res.status(400).json({ ok: false, error: 'Google account email is missing' })
  let users = await query(
    'SELECT user_id, email, display_name, bio, home_city, nationality, profile_visibility FROM users WHERE email = ? LIMIT 1',
    [email],
  )
  if (!users.length) {
    const result = await query(
      'INSERT INTO users(email, password_hash, display_name, profile_visibility, email_verified) VALUES (?, ?, ?, "public", 1)',
      [email, '', displayName || email.split('@')[0]],
    )
    users = await query(
      'SELECT user_id, email, display_name, bio, home_city, nationality, profile_visibility FROM users WHERE user_id = ? LIMIT 1',
      [result.insertId],
    )
  }
  res.json({ ok: true, user: users[0] })
})


app.get('/api/users/:id', async (req, res) => {
  const id = Number(req.params.id)
  const users = await query(
    `SELECT user_id, email, display_name, age, gender, bio, home_city, nationality, profile_visibility, phone, profile_score,
      profile_photos, languages_spoken, accommodation_style, budget_range, activity_interests, travel_pace,
      instagram_handle, linkedin_url, emergency_contacts
     FROM users WHERE user_id = ? LIMIT 1`,
    [id],
  )
  if (!users.length) return res.status(404).json({ ok: false, error: 'User not found' })
  const user = users[0]
  res.json({
    ok: true,
    user: {
      ...user,
      profile_photos: parseJsonArray(user.profile_photos),
      languages_spoken: parseJsonArray(user.languages_spoken),
      activity_interests: parseJsonArray(user.activity_interests),
      emergency_contacts: parseJsonArray(user.emergency_contacts),
    },
  })
})

app.put('/api/users/:id', async (req, res) => {
  const id = Number(req.params.id)
  const {
    displayName, age, gender, bio, homeCity, nationality, visibility, profilePhotos = [],
    languagesSpoken = [], accommodationStyle, budgetRange, activityInterests = [], travelPace,
    instagramHandle, linkedinUrl, emergencyContacts = [], phone,
  } = req.body
  const visibilityMap = { Public: 'public', 'Matched Only': 'matched', Private: 'private' }
  if (profilePhotos.length > 5) return res.status(400).json({ ok: false, error: 'Maximum 5 profile photos allowed' })
  if (emergencyContacts.length > 2) return res.status(400).json({ ok: false, error: 'Maximum 2 emergency contacts allowed' })

  const existingUsers = await query('SELECT phone FROM users WHERE user_id = ? LIMIT 1', [id])
  if (!existingUsers.length) return res.status(404).json({ ok: false, error: 'User not found' })

  let queryString = `UPDATE users SET
      display_name = ?, age = ?, gender = ?, bio = ?, home_city = ?, nationality = ?, profile_visibility = ?,
      profile_photos = ?, languages_spoken = ?, accommodation_style = ?, budget_range = ?, activity_interests = ?, travel_pace = ?,
      instagram_handle = ?, linkedin_url = ?, emergency_contacts = ?, phone = ?`
  const queryParams = [
    displayName, age || null, gender || null, bio, homeCity, nationality, visibilityMap[visibility] || 'public',
    JSON.stringify(profilePhotos), JSON.stringify(languagesSpoken), accommodationStyle || null, budgetRange || null,
    JSON.stringify(activityInterests), travelPace || null, instagramHandle || null, linkedinUrl || null,
    JSON.stringify(emergencyContacts), phone || null,
  ]

  queryString += ' WHERE user_id = ?'
  queryParams.push(id)

  await query(queryString, queryParams)
  res.json({ ok: true })
})

app.get('/api/posts', async (_req, res) => {
  const rows = await query(`
    SELECT p.*, u.display_name, u.rating_avg, u.kyc_status
    FROM travel_posts p
    JOIN users u ON u.user_id = p.user_id
    ORDER BY p.created_at DESC
  `)
  res.json({ ok: true, posts: rows })
})

app.post('/api/posts', async (req, res) => {
  const {
    userId,
    origin,
    destination,
    dateFrom,
    dateTo,
    travelMode,
    groupSizeMin,
    groupSizeMax,
    description,
  } = req.body

  // Check if user exists
  const userRows = await query('SELECT user_id FROM users WHERE user_id = ?', [userId])
  if (!userRows.length) return res.status(404).json({ ok: false, error: 'User not found' })

  const modeMap = { Any: 'any', Flight: 'flight', Train: 'train', Bus: 'bus', 'Road Trip': 'road', Cruise: 'cruise' }
  const result = await query(
    `INSERT INTO travel_posts(user_id, origin, destination, date_from, date_to, travel_mode, group_size_min, group_size_max, description, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
    [userId, origin, destination, dateFrom, dateTo, modeMap[travelMode] || 'any', groupSizeMin, groupSizeMax, description || ''],
  )
  res.json({ ok: true, postId: result.insertId })
})

app.put('/api/posts/:postId', async (req, res) => {
  const postId = Number(req.params.postId)
  const { userId, origin, destination, dateFrom, dateTo, travelMode, groupSizeMin, groupSizeMax, description } = req.body
  const postRows = await query('SELECT post_id, user_id FROM travel_posts WHERE post_id = ? LIMIT 1', [postId])
  if (!postRows.length) return res.status(404).json({ ok: false, error: 'Post not found' })
  if (postRows[0].user_id !== userId) return res.status(403).json({ ok: false, error: 'Only owner can edit post' })
  const modeMap = { Any: 'any', Flight: 'flight', Train: 'train', Bus: 'bus', 'Road Trip': 'road', Cruise: 'cruise' }
  await query(
    `UPDATE travel_posts SET origin = ?, destination = ?, date_from = ?, date_to = ?, travel_mode = ?, group_size_min = ?, group_size_max = ?, description = ?
     WHERE post_id = ?`,
    [origin, destination, dateFrom, dateTo, modeMap[travelMode] || 'any', groupSizeMin, groupSizeMax, description || '', postId],
  )
  const members = await query(
    `SELECT gm.user_id FROM travel_groups g
      JOIN group_memberships gm ON gm.group_id = g.group_id
     WHERE g.post_id = ?`,
    [postId],
  )
  if (members.length) {
    await Promise.all(
      members.map((m) =>
        query('INSERT INTO notifications(user_id, text) VALUES (?, ?)', [
          m.user_id,
          `Trip post #${postId} has been updated by organizer.`,
        ]),
      ),
    )
  }
  res.json({ ok: true })
})

app.delete('/api/posts/:postId', async (req, res) => {
  const postId = Number(req.params.postId)
  const userId = Number(req.query.userId)
  const postRows = await query('SELECT post_id, user_id FROM travel_posts WHERE post_id = ? LIMIT 1', [postId])
  if (!postRows.length) return res.status(404).json({ ok: false, error: 'Post not found' })
  if (postRows[0].user_id !== userId) return res.status(403).json({ ok: false, error: 'Only owner can delete post' })
  const members = await query(
    `SELECT gm.user_id FROM travel_groups g
      JOIN group_memberships gm ON gm.group_id = g.group_id
     WHERE g.post_id = ?`,
    [postId],
  )
  await query('DELETE FROM travel_posts WHERE post_id = ?', [postId])
  if (members.length) {
    await Promise.all(
      members.map((m) =>
        query('INSERT INTO notifications(user_id, text) VALUES (?, ?)', [
          m.user_id,
          `Trip post #${postId} has been deleted by organizer.`,
        ]),
      ),
    )
  }
  res.json({ ok: true })
})

app.get('/api/requests/incoming/:userId', async (req, res) => {
  const userId = Number(req.params.userId)
  const rows = await query(
    `SELECT r.request_id, r.message, r.status
     FROM connection_requests r
     JOIN travel_posts p ON p.post_id = r.target_post_id
     WHERE p.user_id = ?
     ORDER BY r.created_at DESC`,
    [userId],
  )
  res.json({ ok: true, requests: rows })
})

app.post('/api/requests', async (req, res) => {
  const { senderId, targetPostId, message } = req.body
  const blocked = await query(
    `SELECT block_id FROM user_blocks ub
     JOIN travel_posts p ON p.post_id = ?
     WHERE (ub.blocker_id = p.user_id AND ub.blocked_id = ?) OR (ub.blocker_id = ? AND ub.blocked_id = p.user_id)
     LIMIT 1`,
    [targetPostId, senderId, senderId],
  )
  if (blocked.length) return res.status(403).json({ ok: false, error: 'Cannot send request due to blocking rules' })
  const exists = await query(
    `SELECT request_id FROM connection_requests
     WHERE sender_id = ? AND target_post_id = ? AND status = 'pending' LIMIT 1`,
    [senderId, targetPostId],
  )
  if (exists.length) return res.status(400).json({ ok: false, error: 'Duplicate request not allowed' })
  await query(
    'INSERT INTO connection_requests(sender_id, target_post_id, message, status) VALUES (?, ?, ?, "pending")',
    [senderId, targetPostId, message || ''],
  )
  res.json({ ok: true })
})

app.post('/api/requests/:requestId/respond', async (req, res) => {
  const requestId = Number(req.params.requestId)
  const { accept } = req.body
  if (!accept) {
    await query('UPDATE connection_requests SET status = "declined" WHERE request_id = ?', [requestId])
    return res.json({ ok: true })
  }
  await query('CALL accept_request(?)', [requestId])
  res.json({ ok: true })
})

app.get('/api/groups/my/:userId', async (req, res) => {
  const userId = Number(req.params.userId)
  const groups = await query(
    `SELECT g.group_id, g.post_id
     FROM travel_groups g
     JOIN group_memberships gm ON gm.group_id = g.group_id
     WHERE gm.user_id = ?`,
    [userId],
  )
  const ids = groups.map((g) => g.group_id)
  let memberships = []
  if (ids.length) {
    memberships = await query(
      `SELECT group_id, user_id FROM group_memberships WHERE group_id IN (${ids.map(() => '?').join(',')})`,
      ids,
    )
  }
  const result = groups.map((g) => ({
    id: g.group_id,
    postId: g.post_id,
    memberIds: memberships.filter((m) => m.group_id === g.group_id).map((m) => m.user_id),
  }))
  res.json({ ok: true, groups: result })
})

app.get('/api/groups/:groupId/messages', async (req, res) => {
  const groupId = Number(req.params.groupId)
  const rows = await query('SELECT message_id, group_id, sender_id, content, sent_at FROM messages WHERE group_id = ? ORDER BY sent_at ASC', [groupId])
  res.json({ ok: true, messages: rows })
})

app.post('/api/groups/:groupId/messages', async (req, res) => {
  const groupId = Number(req.params.groupId)
  const { senderId, content } = req.body
  const blocked = await query(
    `SELECT ub.block_id
     FROM group_memberships gm
     JOIN user_blocks ub ON (ub.blocker_id = gm.user_id AND ub.blocked_id = ?) OR (ub.blocker_id = ? AND ub.blocked_id = gm.user_id)
     WHERE gm.group_id = ? LIMIT 1`,
    [senderId, senderId, groupId],
  )
  if (blocked.length) return res.status(403).json({ ok: false, error: 'Cannot message due to blocking rules' })
  await query('INSERT INTO messages(group_id, sender_id, content, type) VALUES (?, ?, ?, "text")', [groupId, senderId, content])
  res.json({ ok: true })
})

app.get('/api/groups/:groupId', async (req, res) => {
  const groupId = Number(req.params.groupId)
  const groups = await query('SELECT group_id, post_id, organiser_id, status FROM travel_groups WHERE group_id = ? LIMIT 1', [groupId])
  if (!groups.length) return res.status(404).json({ ok: false, error: 'Group not found' })
  const members = await query(
    `SELECT gm.user_id, gm.role, u.display_name, u.rating_avg, u.kyc_status
     FROM group_memberships gm JOIN users u ON u.user_id = gm.user_id
     WHERE gm.group_id = ? ORDER BY gm.role DESC, u.display_name ASC`,
    [groupId],
  )
  res.json({ ok: true, group: groups[0], members })
})

app.post('/api/groups/:groupId/remove-member', async (req, res) => {
  const groupId = Number(req.params.groupId)
  const { actorUserId, memberUserId } = req.body
  const groups = await query('SELECT organiser_id FROM travel_groups WHERE group_id = ? LIMIT 1', [groupId])
  if (!groups.length) return res.status(404).json({ ok: false, error: 'Group not found' })
  if (groups[0].organiser_id !== actorUserId) return res.status(403).json({ ok: false, error: 'Only organiser can remove members' })
  await query('DELETE FROM group_memberships WHERE group_id = ? AND user_id = ? AND role = "member"', [groupId, memberUserId])
  const others = await query('SELECT user_id FROM group_memberships WHERE group_id = ?', [groupId])
  await Promise.all(
    others.map((o) =>
      query('INSERT INTO notifications(user_id, text) VALUES (?, ?)', [o.user_id, `Member #${memberUserId} was removed from group #${groupId}`]),
    ),
  )
  res.json({ ok: true })
})

app.post('/api/groups/:groupId/transfer-organiser', async (req, res) => {
  const groupId = Number(req.params.groupId)
  const { actorUserId, newOrganiserId } = req.body
  const groups = await query('SELECT organiser_id FROM travel_groups WHERE group_id = ? LIMIT 1', [groupId])
  if (!groups.length) return res.status(404).json({ ok: false, error: 'Group not found' })
  if (groups[0].organiser_id !== actorUserId) return res.status(403).json({ ok: false, error: 'Only organiser can transfer role' })
  await query('UPDATE travel_groups SET organiser_id = ? WHERE group_id = ?', [newOrganiserId, groupId])
  await query('UPDATE group_memberships SET role = "member" WHERE group_id = ? AND user_id = ?', [groupId, actorUserId])
  await query('UPDATE group_memberships SET role = "organiser" WHERE group_id = ? AND user_id = ?', [groupId, newOrganiserId])
  res.json({ ok: true })
})

app.post('/api/groups/:groupId/set-full', async (req, res) => {
  const groupId = Number(req.params.groupId)
  const { actorUserId } = req.body
  const rows = await query('SELECT post_id, organiser_id FROM travel_groups WHERE group_id = ? LIMIT 1', [groupId])
  if (!rows.length) return res.status(404).json({ ok: false, error: 'Group not found' })
  if (rows[0].organiser_id !== actorUserId) return res.status(403).json({ ok: false, error: 'Only organiser can set full' })
  await query('UPDATE travel_posts SET status = "full" WHERE post_id = ?', [rows[0].post_id])
  res.json({ ok: true })
})

app.post('/api/groups/:groupId/dissolve', async (req, res) => {
  const groupId = Number(req.params.groupId)
  const { actorUserId } = req.body
  const rows = await query('SELECT organiser_id FROM travel_groups WHERE group_id = ? LIMIT 1', [groupId])
  if (!rows.length) return res.status(404).json({ ok: false, error: 'Group not found' })
  if (rows[0].organiser_id !== actorUserId) return res.status(403).json({ ok: false, error: 'Only organiser can dissolve group' })
  const members = await query('SELECT user_id FROM group_memberships WHERE group_id = ?', [groupId])
  await query('UPDATE travel_groups SET status = "dissolved" WHERE group_id = ?', [groupId])
  await Promise.all(
    members.map((m) => query('INSERT INTO notifications(user_id, text) VALUES (?, ?)', [m.user_id, `Group #${groupId} has been dissolved by organiser`])),
  )
  res.json({ ok: true })
})

app.post('/api/groups/:groupId/leave', async (req, res) => {
  const groupId = Number(req.params.groupId)
  const { userId } = req.body
  const groups = await query('SELECT organiser_id FROM travel_groups WHERE group_id = ? LIMIT 1', [groupId])
  if (!groups.length) return res.status(404).json({ ok: false, error: 'Group not found' })
  if (groups[0].organiser_id === userId) return res.status(400).json({ ok: false, error: 'Organiser cannot leave; transfer or dissolve group' })
  await query('DELETE FROM group_memberships WHERE group_id = ? AND user_id = ?', [groupId, userId])
  const others = await query('SELECT user_id FROM group_memberships WHERE group_id = ?', [groupId])
  await Promise.all(
    others.map((o) => query('INSERT INTO notifications(user_id, text) VALUES (?, ?)', [o.user_id, `A member left group #${groupId}`])),
  )
  res.json({ ok: true })
})

app.post('/api/safety/report', async (req, res) => {
  const { reporterId, targetType, targetId, reason } = req.body
  await query(
    'INSERT INTO reports(reporter_id, target_type, target_id, reason, status) VALUES (?, ?, ?, ?, "pending")',
    [reporterId, targetType, targetId, reason],
  )
  res.json({ ok: true })
})

app.post('/api/safety/block', async (req, res) => {
  const { blockerId, blockedId } = req.body
  await query(
    'INSERT IGNORE INTO user_blocks(blocker_id, blocked_id) VALUES (?, ?)',
    [blockerId, blockedId],
  )
  res.json({ ok: true })
})

app.post('/api/safety/sos', async (req, res) => {
  const { userId, groupId, latitude, longitude } = req.body
  const users = await query('SELECT emergency_contacts FROM users WHERE user_id = ? LIMIT 1', [userId])
  if (!users.length) return res.status(404).json({ ok: false, error: 'User not found' })
  const contacts = parseJsonArray(users[0].emergency_contacts).slice(0, 2)
  const members = await query('SELECT user_id FROM group_memberships WHERE group_id = ?', [groupId])
  // Placeholder for SMS provider integration.
  res.json({
    ok: true,
    dispatchedTo: contacts,
    payload: {
      lastKnownLocation: { latitude, longitude },
      groupMembers: members.map((m) => m.user_id),
    },
  })
})

app.get('/api/notifications/:userId', async (req, res) => {
  const userId = Number(req.params.userId)
  const outgoingRows = await query(
    `SELECT request_id, status, created_at FROM connection_requests
     WHERE sender_id = ?
     ORDER BY created_at DESC`,
    [userId],
  )
  const incomingRows = await query(
    `SELECT r.request_id, r.created_at, p.origin, p.destination
     FROM connection_requests r
     JOIN travel_posts p ON p.post_id = r.target_post_id
     WHERE p.user_id = ? AND r.sender_id <> ?
     ORDER BY r.created_at DESC`,
    [userId, userId],
  )
  const outgoingNotifications = outgoingRows.map((r) => ({
    id: `req-${r.request_id}`,
    user_id: userId,
    text: `Your request is ${r.status}`,
    read: false,
    created_at: r.created_at,
  }))
  const incomingNotifications = incomingRows.map((r) => ({
    id: `incoming-${r.request_id}`,
    user_id: userId,
    text: `New join request for ${r.origin} -> ${r.destination}`,
    read: false,
    created_at: r.created_at,
  }))
  const notifications = [...incomingNotifications, ...outgoingNotifications].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  )
  const direct = await query(
    'SELECT notification_id, text, read_status, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
  )
  const mappedDirect = direct.map((n) => ({
    id: `direct-${n.notification_id}`,
    user_id: userId,
    text: n.text,
    read: !!n.read_status,
    created_at: n.created_at,
  }))
  const merged = [...mappedDirect, ...notifications].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  )
  res.json({ ok: true, notifications: merged })
})

app.get('/api/admin/metrics', requireAdmin, async (_req, res) => {
  const [[users], [posts], [groups], [reports], [newRegs], [conversion], topRoutes] = await Promise.all([
    query('SELECT COUNT(*) AS value FROM users'),
    query('SELECT COUNT(*) AS value FROM travel_posts'),
    query('SELECT COUNT(*) AS value FROM travel_groups'),
    query('SELECT COUNT(*) AS value FROM reports WHERE status = "pending"'),
    query('SELECT COUNT(*) AS value FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)'),
    query(`SELECT ROUND((COUNT(DISTINCT g.group_id) / NULLIF(COUNT(DISTINCT p.post_id),0)) * 100, 2) AS value
           FROM travel_posts p LEFT JOIN travel_groups g ON g.post_id = p.post_id`),
    query(`SELECT origin, destination, COUNT(*) AS trips
           FROM travel_posts GROUP BY origin, destination ORDER BY trips DESC LIMIT 5`),
  ])
  res.json({
    ok: true,
    metrics: {
      users: users.value,
      posts: posts.value,
      groups: groups.value,
      openReports: reports.value,
      newRegistrations30d: newRegs.value,
      matchConversionRate: conversion.value || 0,
      topRoutes,
    },
  })
})

app.get('/api/admin/users', requireAdmin, async (req, res) => {
  const search = (req.query.search || '').toString().trim()
  const rows = search
    ? await query(
      `SELECT user_id, display_name, email, suspended, banned FROM users
       WHERE display_name LIKE ? OR email LIKE ? ORDER BY created_at DESC`,
      [`%${search}%`, `%${search}%`],
    )
    : await query('SELECT user_id, display_name, email, suspended, banned FROM users ORDER BY created_at DESC')
  res.json({ ok: true, users: rows })
})

app.post('/api/admin/users/:userId/suspend', requireAdmin, async (req, res) => {
  const userId = Number(req.params.userId)
  const { reason } = req.body
  await query('UPDATE users SET suspended = TRUE WHERE user_id = ?', [userId])
  await query(
    'INSERT INTO admin_action_logs(admin_id, target_user_id, action_type, reason) VALUES (?, ?, "suspend", ?)',
    [req.admin.admin_id, userId, reason || 'No reason'],
  )
  res.json({ ok: true })
})

app.post('/api/admin/users/:userId/ban', requireAdmin, async (req, res) => {
  const userId = Number(req.params.userId)
  const { reason } = req.body
  await query('UPDATE users SET banned = TRUE WHERE user_id = ?', [userId])
  await query(
    'INSERT INTO admin_action_logs(admin_id, target_user_id, action_type, reason) VALUES (?, ?, "ban", ?)',
    [req.admin.admin_id, userId, reason || 'No reason'],
  )
  res.json({ ok: true })
})

app.get('/api/admin/moderation-queue', requireAdmin, async (_req, res) => {
  const reports = await query(
    `SELECT report_id, reporter_id, target_type, target_id, reason, status, created_at
     FROM reports ORDER BY created_at DESC`,
  )
  res.json({ ok: true, queue: reports })
})

app.post('/api/admin/reports/:reportId/resolve', requireAdmin, async (req, res) => {
  const reportId = Number(req.params.reportId)
  await query('UPDATE reports SET status = "resolved" WHERE report_id = ?', [reportId])
  res.json({ ok: true })
})

app.get('/', (req, res) =>{
    res.send('travelmate api is running')
})

app.use((error, _req, res) => {
  res.status(500).json({ ok: false, error: error.message })
})

app.listen(PORT, () => {
  console.log(`TravelMate API running on http://localhost:${PORT}`)
})

ensureSchema().catch((error) => {
  console.error('Schema ensure failed:', error.message)
})
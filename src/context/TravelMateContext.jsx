/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const TravelMateContext = createContext(null)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
const USER_KEY = 'travelmate_current_user_id'
const ADMIN_TOKEN_KEY = 'travelmate_admin_token'

export function TravelMateProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [adminAuth, setAdminAuth] = useState({ token: localStorage.getItem(ADMIN_TOKEN_KEY) || '', admin: null })
  const [state, setState] = useState({
    users: [],
    posts: [],
    groups: [],
    requests: [],
    messages: [],
    notifications: [],
    reports: [],
  })

  const refreshAll = async (explicitUserId) => {
    const uid = explicitUserId ?? Number(localStorage.getItem(USER_KEY))
    if (!uid) {
      setCurrentUser(null)
      return
    }
    const [userRes, postsRes, reqRes, groupsRes, notifRes] = await Promise.all([
      fetch(`${API_URL}/users/${uid}`),
      fetch(`${API_URL}/posts`),
      fetch(`${API_URL}/requests/incoming/${uid}`),
      fetch(`${API_URL}/groups/my/${uid}`),
      fetch(`${API_URL}/notifications/${uid}`),
    ])
    const userJson = await userRes.json()
    const postsJson = await postsRes.json()
    const reqJson = await reqRes.json()
    const groupsJson = await groupsRes.json()
    const notifJson = await notifRes.json()

    const groups = groupsJson.groups || []
    const messageResults = await Promise.all(
      groups.map(async (g) => {
        const res = await fetch(`${API_URL}/groups/${g.id}/messages`)
        const json = await res.json()
        return json.messages || []
      }),
    )

    const usersFromPosts = (postsJson.posts || []).map((p) => ({
      id: p.user_id,
      user_id: p.user_id,
      email: '',
      displayName: p.display_name,
      display_name: p.display_name,
      ratingAvg: p.rating_avg,
      kyc_status: p.kyc_status,
      suspended: false,
      banned: false,
    }))

    const user = {
      id: userJson.user.user_id,
      email: userJson.user.email,
      displayName: userJson.user.display_name,
      age: userJson.user.age || '',
      gender: userJson.user.gender || '',
      bio: userJson.user.bio || '',
      homeCity: userJson.user.home_city || '',
      nationality: userJson.user.nationality || '',
      phone: userJson.user.phone || '',
      profilePhotos: userJson.user.profile_photos || [],
      languagesSpoken: userJson.user.languages_spoken || [],
      accommodationStyle: userJson.user.accommodation_style || '',
      budgetRange: userJson.user.budget_range || '',
      activityInterests: userJson.user.activity_interests || [],
      travelPace: userJson.user.travel_pace || '',
      instagramHandle: userJson.user.instagram_handle || '',
      linkedinUrl: userJson.user.linkedin_url || '',
      emergencyContacts: userJson.user.emergency_contacts || [],
      visibility:
        userJson.user.profile_visibility === 'matched'
          ? 'Matched Only'
          : userJson.user.profile_visibility === 'private'
            ? 'Private'
            : 'Public',
    }
    setCurrentUser(user)
    setState({
      users: usersFromPosts,
      posts: (postsJson.posts || []).map((p) => ({
        id: p.post_id,
        post_id: p.post_id,
        userId: p.user_id,
        origin: p.origin,
        destination: p.destination,
        dateFrom: p.date_from,
        dateTo: p.date_to,
        travelMode: p.travel_mode,
        groupSizeMin: p.group_size_min,
        groupSizeMax: p.group_size_max,
        status: p.status[0].toUpperCase() + p.status.slice(1),
        description: p.description,
      })),
      groups,
      requests: (reqJson.requests || []).map((r) => ({
        id: r.request_id,
        request_id: r.request_id,
        message: r.message,
        status: r.status[0].toUpperCase() + r.status.slice(1),
      })),
      messages: messageResults.flat().map((m) => ({
        id: m.message_id,
        message_id: m.message_id,
        groupId: m.group_id,
        senderId: m.sender_id,
        content: m.content,
        sentAt: m.sent_at,
      })),
      notifications: (notifJson.notifications || []).map((n) => ({
        ...n,
        createdAt: n.created_at || n.createdAt || Date.now(),
      })),
      reports: [],
    })
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshAll()
  }, [])

  const overlapScore = (post, filters) => {
    let score = 0
    const from = (filters.from || '').toLowerCase()
    const to = (filters.to || filters.q || '').toLowerCase()
    if (from && post.origin.toLowerCase().includes(from)) score += 40
    if (to && post.destination.toLowerCase().includes(to)) score += 40
    return score
  }

  const login = async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const json = await res.json()
    if (!res.ok) return { ok: false, error: json.error || 'Login failed' }
    localStorage.setItem(USER_KEY, String(json.user.user_id))
    await refreshAll(json.user.user_id)
    return { ok: true }
  }

  const adminLogin = async (email, password) => {
    const res = await fetch(`${API_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const json = await res.json()
    if (!res.ok) return { ok: false, error: json.error || 'Admin login failed' }
    localStorage.setItem(ADMIN_TOKEN_KEY, json.token)
    setAdminAuth({ token: json.token, admin: json.admin })
    return { ok: true }
  }

  const adminLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY)
    setAdminAuth({ token: '', admin: null })
  }

  const logout = () => {
    localStorage.removeItem(USER_KEY)
    setCurrentUser(null)
    setState({ users: [], posts: [], groups: [], requests: [], messages: [], notifications: [], reports: [] })
  }

  const signup = async ({ email, password, displayName }) => {
    const res = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, displayName }),
    })
    const json = await res.json()
    if (!res.ok) return { ok: false, error: json.error || 'Signup failed' }
    localStorage.setItem(USER_KEY, String(json.user.user_id))
    await refreshAll(json.user.user_id)
    return { ok: true }
  }

  const loginWithGoogle = async (credential) => {
    const res = await fetch(`${API_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    })
    const json = await res.json()
    if (!res.ok) return { ok: false, error: json.error || 'Google login failed' }
    localStorage.setItem(USER_KEY, String(json.user.user_id))
    await refreshAll(json.user.user_id)
    return { ok: true }
  }

  const updateProfile = async (partial) => {
    if (!currentUser) return
    await fetch(`${API_URL}/users/${currentUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial),
    })
    await refreshAll(currentUser.id)
  }

  const createPost = async (input) => {
    if (!currentUser) return { ok: false, error: 'Not signed in' }
    const res = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.id,
        ...input,
      }),
    })
    const json = await res.json()
    if (!res.ok) return { ok: false, error: json.error || 'Failed to create post' }
    await refreshAll(currentUser.id)
    return { ok: true, postId: json.postId }
  }

  const updatePost = async (postId, payload) => {
    if (!currentUser) return { ok: false }
    const res = await fetch(`${API_URL}/posts/${postId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, ...payload }),
    })
    const json = await res.json()
    if (!res.ok) return { ok: false, error: json.error || 'Failed to update post' }
    await refreshAll(currentUser.id)
    return { ok: true }
  }

  const deletePost = async (postId) => {
    if (!currentUser) return { ok: false }
    const res = await fetch(`${API_URL}/posts/${postId}?userId=${currentUser.id}`, { method: 'DELETE' })
    const json = await res.json()
    if (!res.ok) return { ok: false, error: json.error || 'Failed to delete post' }
    await refreshAll(currentUser.id)
    return { ok: true }
  }

  const sendRequest = async (targetPostId, message) => {
    if (!currentUser) return
    await fetch(`${API_URL}/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderId: currentUser.id, targetPostId, message }),
    })
    await refreshAll(currentUser.id)
  }

  const respondToRequest = async (requestId, accept) => {
    if (!currentUser) return
    await fetch(`${API_URL}/requests/${requestId}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accept }),
    })
    await refreshAll(currentUser.id)
  }

  const sendGroupMessage = async (groupId, content) => {
    if (!currentUser || !content.trim()) return
    await fetch(`${API_URL}/groups/${groupId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderId: currentUser.id, content }),
    })
    await refreshAll(currentUser.id)
  }

  const reportUser = async ({ targetUserId, reason }) => {
    if (!currentUser) return
    await fetch(`${API_URL}/safety/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reporterId: currentUser.id, targetType: 'user', targetId: targetUserId, reason }),
    })
    await refreshAll(currentUser.id)
  }

  const blockUser = async (targetUserId) => {
    if (!currentUser) return
    await fetch(`${API_URL}/safety/block`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blockerId: currentUser.id, blockedId: targetUserId }),
    })
    await refreshAll(currentUser.id)
  }

  const getGroupDetails = async (groupId) => {
    const res = await fetch(`${API_URL}/groups/${groupId}`)
    const json = await res.json()
    return json.group ? { group: json.group, members: json.members || [] } : null
  }

  const groupRemoveMember = async (groupId, memberUserId) => {
    if (!currentUser) return
    await fetch(`${API_URL}/groups/${groupId}/remove-member`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actorUserId: currentUser.id, memberUserId }),
    })
    await refreshAll(currentUser.id)
  }

  const groupTransferOrganiser = async (groupId, newOrganiserId) => {
    if (!currentUser) return
    await fetch(`${API_URL}/groups/${groupId}/transfer-organiser`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actorUserId: currentUser.id, newOrganiserId }),
    })
    await refreshAll(currentUser.id)
  }

  const groupSetFull = async (groupId) => {
    if (!currentUser) return
    await fetch(`${API_URL}/groups/${groupId}/set-full`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actorUserId: currentUser.id }),
    })
    await refreshAll(currentUser.id)
  }

  const groupDissolve = async (groupId) => {
    if (!currentUser) return
    await fetch(`${API_URL}/groups/${groupId}/dissolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actorUserId: currentUser.id }),
    })
    await refreshAll(currentUser.id)
  }

  const groupLeave = async (groupId) => {
    if (!currentUser) return
    await fetch(`${API_URL}/groups/${groupId}/leave`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id }),
    })
    await refreshAll(currentUser.id)
  }

  const sendSOS = async (groupId) => {
    if (!currentUser) return { ok: false }
    const res = await fetch(`${API_URL}/safety/sos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, groupId, latitude: 28.6139, longitude: 77.2090 }),
    })
    return res.json()
  }

  const fetchAdminMetrics = async () => {
    if (!adminAuth.token) return null
    const res = await fetch(`${API_URL}/admin/metrics`, { headers: { 'x-admin-token': adminAuth.token } })
    const json = await res.json()
    return json.metrics || null
  }

  const fetchAdminUsers = async (search = '') => {
    if (!adminAuth.token) return []
    const res = await fetch(`${API_URL}/admin/users?search=${encodeURIComponent(search)}`, { headers: { 'x-admin-token': adminAuth.token } })
    const json = await res.json()
    return json.users || []
  }

  const adminSuspendUser = async (userId, reason = '') => {
    if (!adminAuth.token) return
    await fetch(`${API_URL}/admin/users/${userId}/suspend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': adminAuth.token },
      body: JSON.stringify({ reason }),
    })
  }

  const adminBanUser = async (userId, reason = '') => {
    if (!adminAuth.token) return
    await fetch(`${API_URL}/admin/users/${userId}/ban`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': adminAuth.token },
      body: JSON.stringify({ reason }),
    })
  }

  const fetchModerationQueue = async () => {
    if (!adminAuth.token) return []
    const res = await fetch(`${API_URL}/admin/moderation-queue`, { headers: { 'x-admin-token': adminAuth.token } })
    const json = await res.json()
    return json.queue || []
  }

  const resolveReport = async (reportId) => {
    if (!adminAuth.token) return
    await fetch(`${API_URL}/admin/reports/${reportId}/resolve`, {
      method: 'POST',
      headers: { 'x-admin-token': adminAuth.token },
    })
  }

  const addReview = () => {}
  const markNotificationRead = (id) => setState((prev) => ({ ...prev, notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }))

  const computed = useMemo(() => {
    const postsWithMeta = state.posts.map((post) => {
      const authorRow = state.users.find((u) => u.id === post.userId)
      const group = state.groups.find((g) => g.postId === post.id)
      const members = group?.memberIds?.length || 1
      return {
        id: post.id,
        post_id: post.id,
        userId: post.userId,
        origin: post.origin,
        destination: post.destination,
        dateFrom: post.dateFrom,
        dateTo: post.dateTo,
        travelMode: post.travelMode,
        status: post.status,
        description: post.description,
        members,
        maxMembers: post.groupSizeMax,
        author: authorRow
          ? { id: authorRow.id, displayName: authorRow.displayName, ratingAvg: authorRow.ratingAvg, kycVerified: authorRow.kyc_status === 'verified' }
          : null,
      }
    })
    const myGroups = state.groups
    const myNotifications = state.notifications
    const incomingRequests = state.requests
    return { postsWithMeta, myGroups, myNotifications, incomingRequests }
  }, [state])

  const value = {
    state,
    currentUser,
    login,
    logout,
    adminLogin,
    adminLogout,
    signup,
    loginWithGoogle,
    updateProfile,
    createPost,
    updatePost,
    deletePost,
    sendRequest,
    respondToRequest,
    sendGroupMessage,
    addReview,
    sendSOS,
    getGroupDetails,
    groupRemoveMember,
    groupTransferOrganiser,
    groupSetFull,
    groupDissolve,
    groupLeave,
    fetchAdminMetrics,
    fetchAdminUsers,
    fetchModerationQueue,
    resolveReport,
    reportUser,
    blockUser,
    markNotificationRead,
    adminSuspendUser,
    adminBanUser,
    adminAuth,
    isAdminAuthenticated: Boolean(adminAuth.token),
    overlapScore,
    ...computed,
  }

  return <TravelMateContext.Provider value={value}>{children}</TravelMateContext.Provider>
}

export function useTravelMate() {
  const ctx = useContext(TravelMateContext)
  if (!ctx) throw new Error('useTravelMate must be used inside TravelMateProvider')
  return ctx
}
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTravelMate } from '../context/TravelMateContext'

export default function AdminDashboard() {
  const { isAdminAuthenticated, fetchAdminMetrics, fetchAdminUsers, fetchModerationQueue, adminSuspendUser, adminBanUser, resolveReport, adminLogout } = useTravelMate()
  const [metrics, setMetrics] = useState(null)
  const [users, setUsers] = useState([])
  const [queue, setQueue] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!isAdminAuthenticated) return
    fetchAdminMetrics().then(setMetrics)
    fetchAdminUsers('').then(setUsers)
    fetchModerationQueue().then(setQueue)
  }, [isAdminAuthenticated, fetchAdminMetrics, fetchAdminUsers, fetchModerationQueue])

  if (!isAdminAuthenticated) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-10">
        <p className="text-muted">Admin access only.</p>
        <Link to="/admin/login" className="text-forest text-sm font-medium">Go to Admin Login</Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-display text-3xl font-bold text-charcoal">Admin Dashboard</h1>
        <button className="px-3 py-1.5 border border-sand rounded-lg text-sm" onClick={adminLogout}>Logout</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {Object.entries(metrics || {}).filter(([k]) => k !== 'topRoutes').map(([k, v]) => (
          <div key={k} className="bg-card border border-sand rounded-xl p-4">
            <p className="text-xs text-muted uppercase">{k}</p>
            <p className="font-display text-2xl font-bold text-charcoal">{v}</p>
          </div>
        ))}
      </div>
      {metrics?.topRoutes?.length > 0 && (
        <div className="bg-card border border-sand rounded-xl p-4 mb-6">
          <p className="text-xs text-muted uppercase mb-2">Top Routes</p>
          {metrics.topRoutes.map((r) => (
            <p key={`${r.origin}-${r.destination}`} className="text-sm text-charcoal">{r.origin}{' -> '}{r.destination} ({r.trips})</p>
          ))}
        </div>
      )}

      <h2 className="font-display text-2xl font-semibold text-charcoal mb-3">User Management</h2>
      <div className="flex gap-2 mb-3">
        <input className="bg-cream border border-sand rounded-xl px-3 py-2 text-sm" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="px-3 py-2 text-sm border border-sand rounded-xl" onClick={() => fetchAdminUsers(search).then(setUsers)}>Search</button>
      </div>
      <div className="space-y-2">
        {users.map((u) => (
          <div key={u.user_id || u.id} className="bg-card border border-sand rounded-xl p-3 flex items-center justify-between">
            <div>
              <p className="text-sm text-charcoal">{u.display_name || u.displayName} ({u.email})</p>
              <p className="text-xs text-muted">{u.suspended ? 'Suspended' : u.banned ? 'Banned' : 'Active'}</p>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 text-xs border border-sand rounded-lg" onClick={async () => { await adminSuspendUser(u.user_id || u.id, 'Policy violation'); setUsers(await fetchAdminUsers(search)) }}>Suspend</button>
              <button className="px-3 py-1.5 text-xs bg-red-600 text-white rounded-lg" onClick={async () => { await adminBanUser(u.user_id || u.id, 'Severe violation'); setUsers(await fetchAdminUsers(search)) }}>Ban</button>
            </div>
          </div>
        ))}
      </div>
      <h2 className="font-display text-2xl font-semibold text-charcoal mt-10 mb-3">Moderation Queue</h2>
      <div className="space-y-2">
        {queue.map((r) => (
          <div key={r.report_id} className="bg-card border border-sand rounded-xl p-3 flex items-center justify-between">
            <div>
              <p className="text-sm text-charcoal">#{r.report_id} • {r.target_type} #{r.target_id} • {r.reason}</p>
              <p className="text-xs text-muted">{r.status}</p>
            </div>
            {r.status !== 'resolved' && (
              <button className="px-3 py-1.5 text-xs border border-sand rounded-lg" onClick={async () => { await resolveReport(r.report_id); setQueue(await fetchModerationQueue()) }}>Resolve</button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

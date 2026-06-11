import { useMemo, useState } from 'react'
import { useTravelMate } from '../context/TravelMateContext'

export default function MyPosts() {
  const { currentUser, state, incomingRequests, respondToRequest, updatePost, deletePost } = useTravelMate()
  const [statusFilter, setStatusFilter] = useState('All')

  const myPosts = useMemo(() => {
    if (!currentUser) return []
    const rows = state.posts.filter((p) => p.userId === currentUser.id)
    return statusFilter === 'All' ? rows : rows.filter((r) => r.status === statusFilter)
  }, [currentUser, state.posts, statusFilter])

  if (!currentUser) {
    return <div className="max-w-4xl mx-auto px-6 py-10 text-muted">Please sign in to manage posts.</div>
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold text-charcoal mb-6">My Posts</h1>
      <div className="flex gap-2 mb-5">
        {['All', 'Active', 'Full', 'Completed', 'Cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm border ${statusFilter === s ? 'bg-forest text-cream border-forest' : 'border-sand'}`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="grid gap-3">
        {myPosts.map((p) => (
          <div key={p.id} className="bg-card border border-sand rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="font-medium text-charcoal">{p.origin}{' -> '}{p.destination}</p>
              <span className="text-xs bg-sand px-2 py-1 rounded-full">{p.status}</span>
            </div>
            <p className="text-sm text-muted mt-1">{p.dateFrom} to {p.dateTo} • {p.travelMode}</p>
            <div className="flex gap-2 mt-3">
              <button
                className="px-3 py-1.5 text-xs border border-sand rounded-lg"
                onClick={async () => {
                  const description = window.prompt('Update trip description', p.description || '')
                  if (description == null) return
                  await updatePost(p.id, { ...p, description })
                }}
              >
                Edit
              </button>
              <button
                className="px-3 py-1.5 text-xs bg-red-600 text-white rounded-lg"
                onClick={async () => {
                  if (!window.confirm('Delete this post?')) return
                  await deletePost(p.id)
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <h2 className="font-display text-2xl font-semibold text-charcoal mt-10 mb-4">Incoming Requests</h2>
      <div className="space-y-3">
        {incomingRequests.map((r) => (
          <div key={r.id} className="bg-card border border-sand rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-charcoal">Message: {r.message || 'No message'}</p>
              <p className="text-xs text-muted mt-1">Status: {r.status}</p>
            </div>
            {r.status === 'Pending' && (
              <div className="flex gap-2">
                <button className="px-3 py-1.5 rounded-lg bg-forest text-cream text-sm" onClick={() => respondToRequest(r.id, true)}>Accept</button>
                <button className="px-3 py-1.5 rounded-lg border border-sand text-sm" onClick={() => respondToRequest(r.id, false)}>Decline</button>
              </div>
            )}
          </div>
        ))}
        {incomingRequests.length === 0 && <p className="text-sm text-muted">No incoming requests yet.</p>}
      </div>
    </div>
  )
}

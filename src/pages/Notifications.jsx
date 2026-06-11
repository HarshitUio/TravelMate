import { useTravelMate } from '../context/TravelMateContext'

export default function Notifications() {
  const { myNotifications, markNotificationRead } = useTravelMate()

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold text-charcoal mb-6">Notifications</h1>
      <div className="space-y-3">
        {myNotifications.map((n) => (
          <button
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`w-full text-left bg-card border rounded-xl p-4 ${n.read ? 'border-sand' : 'border-forest/40'}`}
          >
            <p className="text-sm text-charcoal">{n.text}</p>
            <p className="text-xs text-muted mt-1">{new Date(n.createdAt).toLocaleString()}</p>
          </button>
        ))}
        {myNotifications.length === 0 && <p className="text-sm text-muted">No notifications right now.</p>}
      </div>
    </div>
  )
}

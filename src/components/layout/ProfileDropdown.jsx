import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { User, Bell, Clock, BookOpen, LogOut, ChevronDown } from 'lucide-react'
import { useTravelMate } from '../../context/TravelMateContext'

const MENU_ITEMS = [
  { label: 'Profile', icon: User, to: '/profile' },
  { label: 'Notifications', icon: Bell, to: '/notifications' },
  { label: 'My Posts', icon: Clock, to: '/my-posts' },
  { label: 'Admin', icon: BookOpen, to: '/admin/login' },
]

export default function ProfileDropdown() {
  const { currentUser, logout } = useTravelMate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 p-1.5 hover:bg-sand rounded-full transition-colors"
      >
        <div className="w-8 h-8 rounded-full bg-forest flex items-center justify-center">
          <User size={16} className="text-cream" />
        </div>
        <ChevronDown
          size={14}
          className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && currentUser && (
        <div className="absolute right-0 top-12 w-52 bg-card border border-sand rounded-2xl shadow-lg overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* User info header */}
          <div className="px-4 py-3 border-b border-sand">
            <p className="font-medium text-sm text-charcoal">{currentUser.displayName}</p>
            <p className="text-xs text-muted">{currentUser.email}</p>
          </div>

          {/* Menu items */}
          <div className="py-1">
            {MENU_ITEMS.map(({ label, icon: Icon, to }) => (
              <Link
                key={label}
                to={to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-charcoal hover:bg-sand transition-colors"
              >
                <Icon size={15} className="text-muted" />
                {label}
              </Link>
            ))}
          </div>

          {/* Logout */}
          <div className="border-t border-sand py-1">
            <button onClick={logout} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
              <LogOut size={15} />
              Log Out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
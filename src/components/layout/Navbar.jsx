import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, MessageCircle, Plus, Compass } from 'lucide-react'
import ProfileDropdown from './ProfileDropdown'
import { useTravelMate } from '../../context/TravelMateContext'

export default function Navbar() {
  const navigate = useNavigate()
  const { currentUser, myNotifications } = useTravelMate()
  const [query, setQuery] = useState('')
  const unread = myNotifications.filter((n) => !n.read).length

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/search/results?q=${encodeURIComponent(query)}`)
    }
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-sand shadow-sm h-16 flex items-center px-6">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 mr-8 flex-shrink-0">
        <div className="w-8 h-8 bg-forest rounded-full flex items-center justify-center">
          <Compass size={16} className="text-cream" />
        </div>
        <span className="font-display font-semibold text-xl text-charcoal tracking-tight">
          TravelMate
        </span>
      </Link>

      {/* Search bar — expands on desktop */}
      <form
        onSubmit={handleSearch}
        className="flex-1 max-w-md hidden md:flex items-center gap-2 bg-sand rounded-full px-4 py-2"
      >
        <Search size={16} className="text-muted flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Where are you headed?"
          className="bg-transparent text-sm text-charcoal placeholder:text-muted outline-none w-full"
        />
      </form>

      <div className="flex-1" />
      {!currentUser && (
        <Link to="/login" className="mr-2 text-sm text-forest font-medium">
          Sign in
        </Link>
      )}

      {/* Right icons */}
      <div className="flex items-center gap-1">
        {/* Mobile search */}
        <button
          onClick={() => navigate('/search')}
          className="md:hidden p-2 hover:bg-sand rounded-full transition-colors"
        >
          <Search size={20} className="text-charcoal" />
        </button>

        {/* Explore */}
        <Link
          to="/explore"
          className="hidden sm:flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-muted hover:text-charcoal hover:bg-sand rounded-full transition-colors"
        >
          <Compass size={16} />
          <span>Explore</span>
        </Link>

        {/* Host / Create Group */}
        <Link
          to="/create-group"
          className="flex items-center gap-1.5 px-4 py-2 bg-forest text-cream text-sm font-medium rounded-full hover:bg-forest-light transition-colors mx-2"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Host a Trip</span>
        </Link>

        {/* Chat */}
        <Link
          to="/chat"
          className="relative p-2 hover:bg-sand rounded-full transition-colors"
        >
          <MessageCircle size={20} className="text-charcoal" />
          {/* Unread badge */}
          {unread > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-forest rounded-full" />}
        </Link>

        {/* Profile */}
        <ProfileDropdown />
      </div>
    </nav>
  )
}
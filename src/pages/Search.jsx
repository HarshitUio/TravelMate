import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, TrendingUp, X } from 'lucide-react'
import SearchBar from '../components/ui/SearchBar'

const RECENT = ['Delhi → Manali', 'Mumbai → Goa', 'Bengaluru → Mysuru']
const TRENDING = ['Leh-Ladakh', 'Spiti Valley', 'Pondicherry', 'Coorg', 'Kasol']

export default function Search() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (query.trim()) navigate(`/search/results?q=${encodeURIComponent(query)}`)
  }

  const go = (q) => navigate(`/search/results?q=${encodeURIComponent(q)}`)

  return (
    <div className="max-w-lg mx-auto px-6 pt-10 pb-20">
      <h1 className="font-display text-3xl font-bold text-charcoal mb-6">Discover Trips</h1>

      <SearchBar
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onSubmit={handleSubmit}
        placeholder="Search destination or route..."
      />

      {/* Recent searches */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs uppercase tracking-wider text-muted font-medium flex items-center gap-1.5">
            <Clock size={13} /> Recent Searches
          </p>
          <button className="text-xs text-muted hover:text-forest transition-colors">Clear</button>
        </div>
        <div className="space-y-1">
          {RECENT.map((r) => (
            <button
              key={r}
              onClick={() => go(r)}
              className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl hover:bg-sand transition-colors text-sm text-charcoal"
            >
              <span className="flex items-center gap-2">
                <Clock size={14} className="text-muted" /> {r}
              </span>
              <X size={13} className="text-muted" />
            </button>
          ))}
        </div>
      </div>

      {/* Trending */}
      <div className="mt-8">
        <p className="text-xs uppercase tracking-wider text-muted font-medium flex items-center gap-1.5 mb-3">
          <TrendingUp size={13} /> Trending Destinations
        </p>
        <div className="flex flex-wrap gap-2">
          {TRENDING.map((t) => (
            <button
              key={t}
              onClick={() => go(t)}
              className="px-3 py-1.5 bg-card border border-sand rounded-full text-sm text-charcoal hover:border-forest hover:text-forest transition-colors"
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
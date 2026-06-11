import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, ChevronDown } from 'lucide-react'
import { GroupCard } from '../components/ui/Card'
import { useTravelMate } from '../context/TravelMateContext'

const FILTERS = ['All', 'Verified Only', 'Open Slots', 'This Month', 'Budget', 'Adventure']
const TRAVEL_MODES = ['Any Mode', 'Flight', 'Train', 'Road Trip', 'Bus']

export default function SearchResults() {
  const { postsWithMeta, overlapScore } = useTravelMate()
  const [params] = useSearchParams()
  const q = params.get('q') || `${params.get('from') || ''} → ${params.get('to') || ''}`
  const [activeFilter, setActiveFilter] = useState('All')
  const [showFilters, setShowFilters] = useState(false)
  const [sort, setSort] = useState('Best Match')
  const [travelMode, setTravelMode] = useState('Any Mode')
  const [groupSize, setGroupSize] = useState(null)
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [thingsToDo, setThingsToDo] = useState([])

  const filters = {
    q: params.get('q') || '',
    from: params.get('from') || '',
    to: params.get('to') || '',
    mode: travelMode,
    verifiedOnly: verifiedOnly || activeFilter === 'Verified Only',
  }

  const results = postsWithMeta
    .filter((p) => (activeFilter === 'Open Slots' ? p.members < p.maxMembers : true))
    .filter((p) => (verifiedOnly || activeFilter === 'Verified Only' ? p.author?.kycVerified : true))
    .filter((p) => {
      if (travelMode === 'Any Mode') return true
      const normalized = p.travelMode?.toLowerCase()
      if (travelMode === 'Road Trip') return normalized === 'road' || normalized === 'road trip'
      return normalized === travelMode.toLowerCase()
    })
    .filter((p) => {
      if (!groupSize) return true
      if (groupSize === '5+') return p.maxMembers >= 5
      return p.maxMembers === Number(groupSize)
    })
    .filter((p) => {
      if (!thingsToDo.length) return true
      const tags = (p.tags || []).map((t) => t.toLowerCase())
      return thingsToDo.some((t) => tags.includes(t.toLowerCase()))
    })
    .map((p) => ({ ...p, score: overlapScore(p, { ...filters, author: p.author }) }))
    .sort((a, b) => {
      if (sort === 'Rating') return (b.author?.ratingAvg || 0) - (a.author?.ratingAvg || 0)
      if (sort === 'Departure Date') return new Date(a.dateFrom) - new Date(b.dateFrom)
      return b.score - a.score
    })

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 flex gap-8">
      {/* Left sidebar filters */}
      <aside className={`w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block`}>
        <div className="bg-card border border-sand rounded-2xl p-5 sticky top-20">
          <h3 className="font-display font-semibold text-charcoal mb-4">Filters</h3>

          <div className="space-y-5">
            {/* Travel mode */}
            <div>
              <p className="text-xs uppercase tracking-wider text-muted mb-2 font-medium">Travel Mode</p>
              <div className="space-y-1">
                {TRAVEL_MODES.map((m) => (
                  <label key={m} className="flex items-center gap-2 cursor-pointer py-1">
                    <input type="radio" name="mode" className="accent-forest" checked={travelMode === m} onChange={() => setTravelMode(m)} />
                    <span className="text-sm text-charcoal">{m}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Group size */}
            <div>
              <p className="text-xs uppercase tracking-wider text-muted mb-2 font-medium">Group Size</p>
              <div className="flex gap-2">
                {['2', '3', '4', '5+'].map((n) => (
                  <button
                    key={n}
                    onClick={() => setGroupSize((prev) => (prev === n ? null : n))}
                    className={`flex-1 py-1.5 text-sm border rounded-lg transition-colors ${groupSize === n ? 'border-forest text-forest bg-forest/5' : 'border-sand hover:border-forest hover:text-forest'}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Verified only */}
            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm text-charcoal">Verified Only</span>
                <div className="relative">
                  <input type="checkbox" className="sr-only peer" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />
                  <div className="w-9 h-5 bg-sand rounded-full peer-checked:bg-forest transition-colors" />
                  <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                </div>
              </label>
            </div>

            {/* Things to do */}
            <div>
              <p className="text-xs uppercase tracking-wider text-muted mb-2 font-medium">Things to Do</p>
              {['Trekking', 'Beach', 'Cultural', 'Food Tour', 'Adventure'].map((t) => (
                <label key={t} className="flex items-center gap-2 cursor-pointer py-1">
                  <input
                    type="checkbox"
                    className="accent-forest rounded"
                    checked={thingsToDo.includes(t)}
                    onChange={() =>
                      setThingsToDo((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))
                    }
                  />
                  <span className="text-sm text-charcoal">{t}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-charcoal">
              Results for "{q}"
            </h1>
            <p className="text-sm text-muted mt-1">{results.length} trips found</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Mobile filter toggle */}
            <button
              onClick={() => setShowFilters((v) => !v)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-card border border-sand rounded-lg text-sm"
            >
              <SlidersHorizontal size={15} /> Filters
            </button>
            {/* Sort */}
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 bg-card border border-sand rounded-lg text-sm text-charcoal outline-none cursor-pointer"
              >
                {['Best Match', 'Departure Date', 'Rating'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2 top-2.5 text-muted pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Quick filter chips */}
        <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide pb-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeFilter === f
                  ? 'bg-forest text-cream'
                  : 'bg-card border border-sand text-charcoal hover:border-forest'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Results grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {results.map((trip) => (
            <GroupCard
              key={trip.id}
              id={trip.id}
              from={trip.origin}
              to={trip.destination}
              date={`${trip.dateFrom} to ${trip.dateTo}`}
              members={trip.members}
              maxMembers={trip.maxMembers}
              organizer={trip.author?.displayName || 'Unknown'}
              rating={trip.author?.ratingAvg || 0}
              verified={trip.author?.kycVerified}
              tags={trip.tags || []}
              image={`https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&q=80`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
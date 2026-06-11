import { MapPin, ArrowRight } from 'lucide-react'
import { PlaceCard } from '../components/ui/Card'
import { useNavigate } from 'react-router-dom'

const DESTINATIONS = [
  { name: 'Manali', country: 'Himachal Pradesh', description: 'Snow peaks, cafes & river valleys', image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&q=80' },
  { name: 'Goa', country: 'Goa', description: 'Beaches, forts & Portuguese heritage', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&q=80' },
  { name: 'Pondicherry', country: 'Tamil Nadu', description: 'French quarters & serene beaches', image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&q=80' },
  { name: 'Coorg', country: 'Karnataka', description: 'Coffee estates and misty hills', image: 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=400&q=80' },
  { name: 'Spiti Valley', country: 'Himachal Pradesh', description: 'Cold desert & ancient monasteries', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80' },
  { name: 'Andaman Islands', country: 'Andaman & Nicobar', description: 'Crystal waters & coral reefs', image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=400&q=80' },
]

const FEATURED = {
  name: 'Leh–Ladakh',
  country: 'Jammu & Kashmir',
  description: 'A legendary high-altitude plateau renowned for stark landscapes, ancient monasteries perched on cliffsides, and a unique blend of Tibetan Buddhist culture. Best visited June–September.',
  image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
  trips: 48,
}

export default function Explore() {
  const navigate = useNavigate()
  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-widest text-muted font-medium mb-1">Destinations</p>
        <h1 className="font-display text-4xl font-bold text-charcoal">Explore</h1>
      </div>

      {/* Featured destination hero card */}
      <div className="relative rounded-3xl overflow-hidden mb-12 h-80 group cursor-pointer" onClick={() => navigate(`/search/results?q=${encodeURIComponent(FEATURED.name)}`)}>
        <img
          src={FEATURED.image}
          alt={FEATURED.name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/20 to-transparent" />
        <div className="absolute inset-0 p-8 flex flex-col justify-end">
          <p className="text-xs uppercase tracking-widest text-cream/60 mb-1 font-medium flex items-center gap-1">
            <MapPin size={11} /> {FEATURED.country}
          </p>
          <h2 className="font-display text-4xl font-bold text-cream mb-2">{FEATURED.name}</h2>
          <p className="text-cream/80 text-sm max-w-md mb-4 leading-relaxed">{FEATURED.description}</p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-cream/60">{FEATURED.trips} active trips</span>
            <button
              className="flex items-center gap-2 px-5 py-2 bg-cream text-charcoal text-sm font-medium rounded-full hover:bg-sand transition-colors"
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/search/results?q=${encodeURIComponent(FEATURED.name)}`)
              }}
            >
              Browse Trips <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="mb-6 flex items-end justify-between">
        <h2 className="font-display text-2xl font-bold text-charcoal">Popular Destinations</h2>
        <p className="text-sm text-muted">India</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {DESTINATIONS.map((d) => (
          <button key={d.name} onClick={() => navigate(`/search/results?q=${encodeURIComponent(d.name)}`)} className="text-left">
            <PlaceCard {...d} />
          </button>
        ))}
      </div>
    </div>
  )
}
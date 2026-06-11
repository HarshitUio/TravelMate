import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, ArrowRight, Shield, Users, Star } from 'lucide-react'
import { GroupCard } from '../components/ui/Card'
import { useTravelMate } from '../context/TravelMateContext'

export default function Home() {
  const navigate = useNavigate()
  const { postsWithMeta } = useTravelMate()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const featured = postsWithMeta.slice(0, 4)

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/search/results?from=${from}&to=${to}&date=${date}`)
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-charcoal text-cream overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1400&q=80')" }}
        />
        <div className="relative max-w-4xl mx-auto px-6 py-20 text-center">
          <p className="text-sm uppercase tracking-widest text-cream/60 mb-4 font-medium">Find Your Travel Tribe</p>
          <h1 className="font-display text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Every great journey<br />starts with the right people
          </h1>
          <p className="text-lg text-cream/70 mb-12 max-w-xl mx-auto">
            Connect with verified travellers going your way. Share experiences, split costs, create memories.
          </p>

          {/* Search form */}
          <form onSubmit={handleSearch} className="bg-card rounded-2xl p-4 flex flex-col md:flex-row gap-3 text-charcoal shadow-xl max-w-2xl mx-auto">
            <div className="flex items-center gap-2 flex-1 bg-cream rounded-xl px-3 py-2.5">
              <MapPin size={16} className="text-muted flex-shrink-0" />
              <input
                type="text"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                placeholder="From"
                className="bg-transparent text-sm outline-none w-full placeholder:text-muted"
              />
            </div>
            <div className="flex items-center gap-2 flex-1 bg-cream rounded-xl px-3 py-2.5">
              <MapPin size={16} className="text-forest flex-shrink-0" />
              <input
                type="text"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="To"
                className="bg-transparent text-sm outline-none w-full placeholder:text-muted"
              />
            </div>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="flex-1 bg-cream rounded-xl px-3 py-2.5 text-sm outline-none text-charcoal"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-forest text-cream font-medium rounded-xl hover:bg-forest-light transition-colors flex items-center gap-2 justify-center"
            >
              Search <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </section>

      {/* Featured trips */}
      <section className="max-w-5xl mx-auto px-6 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted font-medium mb-1">Trending Now</p>
            <h2 className="font-display text-3xl font-bold text-charcoal">Popular Trips</h2>
          </div>
          <button onClick={() => navigate('/search/results')} className="text-sm text-forest font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View all <ArrowRight size={15} />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((trip) => (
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
              image="https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&q=80"
            />
          ))}
        </div>
      </section>

      {/* Why TravelMate */}
      <section className="bg-card border-y border-sand py-14">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="font-display text-3xl font-bold text-charcoal mb-10">Why TravelMate?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Shield, title: 'Verified Profiles', desc: 'Government ID verification + phone OTP for a trusted community.' },
              { icon: Users, title: 'Smart Matching', desc: 'Algorithm matches you on route, dates, budget, and travel vibe.' },
              { icon: Star, title: 'Rated Community', desc: 'Mutual post-trip reviews keep the community high quality.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-forest/10 flex items-center justify-center mb-4">
                  <Icon size={22} className="text-forest" />
                </div>
                <h3 className="font-display font-semibold text-lg text-charcoal mb-2">{title}</h3>
                <p className="text-sm text-muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
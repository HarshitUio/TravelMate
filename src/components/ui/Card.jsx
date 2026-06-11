import { MapPin, Users, Star, BadgeCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from './Badge'

// Travel Group Card — used in search results & home
export function GroupCard({ id, from, to, date, members, maxMembers, organizer, rating, verified, tags = [], image }) {
  return (
    <Link
      to={`/group/${id}`}
      className="group block bg-card rounded-2xl overflow-hidden border border-sand hover:border-forest/30 hover:shadow-md transition-all duration-200"
    >
      {/* Card image */}
      <div className="relative h-44 bg-sand overflow-hidden">
        {image ? (
          <img src={image} alt={to} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-sand to-cream">
            <MapPin size={32} className="text-muted/40" />
          </div>
        )}
        {verified && (
          <div className="absolute top-3 left-3">
            <Badge variant="verified">
              <BadgeCheck size={10} className="mr-1" />
              Verified
            </Badge>
          </div>
        )}
        <div className="absolute top-3 right-3">
          <Badge variant={members >= maxMembers ? 'full' : 'active'}>
            {members >= maxMembers ? 'Full' : 'Open'}
          </Badge>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-xs text-muted uppercase tracking-wide font-medium">{from}</p>
            <h3 className="font-display font-semibold text-lg text-charcoal leading-tight">{to}</h3>
          </div>
          {rating && (
            <div className="flex items-center gap-1 text-sm">
              <Star size={13} className="text-amber-400 fill-amber-400" />
              <span className="font-medium text-charcoal">{rating}</span>
            </div>
          )}
        </div>

        <p className="text-xs text-muted mb-3">{date}</p>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {tags.map((t) => (
              <span key={t} className="px-2 py-0.5 bg-sand rounded-full text-xs text-muted">{t}</span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-sand">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-forest/20 flex items-center justify-center text-xs font-medium text-forest">
              {organizer?.[0] ?? 'U'}
            </div>
            <span className="text-xs text-muted">{organizer}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted">
            <Users size={13} />
            <span>{members}/{maxMembers}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

// Explore Place Card
export function PlaceCard({ name, country, image, description }) {
  return (
    <div className="group bg-card rounded-2xl overflow-hidden border border-sand hover:shadow-md transition-all duration-200 cursor-pointer">
      <div className="h-40 bg-sand overflow-hidden">
        {image ? (
          <img src={image} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-sand to-cream flex items-center justify-center">
            <MapPin size={28} className="text-muted/40" />
          </div>
        )}
      </div>
      <div className="p-3">
        <h4 className="font-display font-semibold text-base text-charcoal">{name}</h4>
        <p className="text-xs text-muted">{country}</p>
        {description && <p className="text-xs text-muted mt-1 line-clamp-2">{description}</p>}
      </div>
    </div>
  )
}
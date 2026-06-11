import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { MapPin, Calendar, Users, Star, BadgeCheck, Send, Shield } from 'lucide-react'
import Badge from '../components/ui/Badge'
import { useTravelMate } from '../context/TravelMateContext'

export default function GroupDetail() {
  const { id } = useParams()
  const {
    postsWithMeta, sendRequest, currentUser, reportUser, blockUser, state,
    getGroupDetails, groupRemoveMember, groupTransferOrganiser, groupSetFull, groupDissolve, groupLeave,
  } = useTravelMate()
  const trip = postsWithMeta.find((p) => String(p.id) === String(id))
  const group = trip ? state.groups.find((g) => g.postId === trip.id) : null
  const [groupDetails, setGroupDetails] = useState(null)
  useEffect(() => {
    if (!group?.id) return
    getGroupDetails(group.id).then(setGroupDetails)
  }, [group?.id, getGroupDetails])
  if (!trip) return <div className="max-w-3xl mx-auto px-6 py-10 text-muted">Trip not found.</div>
  const isOrganiser = Boolean(currentUser && groupDetails?.group?.organiser_id === currentUser.id)
  const spotsLeft = Math.max(0, trip.maxMembers - trip.members)

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      {/* Hero image */}
      <div className="h-64 rounded-3xl overflow-hidden mb-8 bg-sand relative">
        <img
          src="https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80"
          alt="Manali"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/50 to-transparent" />
        <div className="absolute bottom-4 left-6">
          <p className="font-display text-3xl font-bold text-cream">{trip.origin} → {trip.destination}</p>
          <p className="text-cream/80 text-sm flex items-center gap-1 mt-1">
            <MapPin size={13} /> 
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="md:col-span-2 space-y-6">
          {/* Details */}
          <div className="bg-card border border-sand rounded-2xl p-5">
            <h2 className="font-display font-semibold text-xl text-charcoal mb-4">Trip Details</h2>
            <div className="grid grid-cols-2 gap-4">
            {[
                { icon: Calendar, label: 'Dates', value: `${trip.dateFrom} to ${trip.dateTo}` },
                { icon: Users, label: 'Group Size', value: `${trip.members} / ${trip.maxMembers} members` },
                { icon: MapPin, label: 'Travel Mode', value: trip.travelMode },
                { icon: Star, label: 'Organizer Rating', value: `${trip.author?.ratingAvg || 0} ★` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-forest/10 flex items-center justify-center flex-shrink-0">
                    <Icon size={15} className="text-forest" />
                  </div>
                  <div>
                    <p className="text-xs text-muted">{label}</p>
                    <p className="text-sm font-medium text-charcoal">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="bg-card border border-sand rounded-2xl p-5">
            <h2 className="font-display font-semibold text-xl text-charcoal mb-3">About this Trip</h2>
            <p className="text-sm text-muted leading-relaxed">
              {trip.description}
            </p>
          </div>

          {/* Members */}
          <div className="bg-card border border-sand rounded-2xl p-5">
            <h2 className="font-display font-semibold text-xl text-charcoal mb-4">Members</h2>
            <div className="space-y-3">
              {(groupDetails?.members || []).map((member) => (
                <div key={member.user_id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-forest/20 flex items-center justify-center font-medium text-forest">
                      {member.display_name?.[0] || 'M'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-charcoal flex items-center gap-1.5">
                        {member.display_name}
                        <BadgeCheck size={13} className="text-forest" />
                      </p>
                      <p className="text-xs text-muted">{member.role === 'organiser' ? 'Organizer' : 'Member'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted">
                    <Star size={11} className="text-amber-400 fill-amber-400" />
                    {member.rating_avg || 0}
                  </div>
                  {isOrganiser && member.role !== 'organiser' && (
                    <button className="ml-3 px-2 py-1 border border-sand rounded text-xs" onClick={() => groupRemoveMember(group.id, member.user_id)}>
                      Remove
                    </button>
                  )}
                  {isOrganiser && member.role !== 'organiser' && (
                    <button className="ml-2 px-2 py-1 border border-sand rounded text-xs" onClick={() => groupTransferOrganiser(group.id, member.user_id)}>
                      Make Organiser
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar action */}
        <div className="space-y-4">
          <div className="bg-card border border-sand rounded-2xl p-5 sticky top-20">
            <div className="flex items-center gap-2 mb-4">
              <Badge variant={trip.members >= trip.maxMembers ? 'full' : 'active'}>{trip.members >= trip.maxMembers ? 'Full' : 'Open'}</Badge>
              <span className="text-sm text-muted">{spotsLeft} spots left</span>
            </div>

            <button
              disabled={!currentUser}
              onClick={() => sendRequest(trip.id, 'Interested in joining this route.')}
              className="w-full py-3 bg-forest text-cream font-medium rounded-xl hover:bg-forest-light transition-colors flex items-center justify-center gap-2 mb-3 disabled:opacity-50"
            >
              <Send size={16} /> Send Request
            </button>

            <button className="w-full py-3 border border-sand text-charcoal text-sm font-medium rounded-xl hover:bg-sand transition-colors" onClick={() => reportUser({ targetUserId: trip.userId, reason: 'suspicious', note: 'User report from group detail' })}>
              Report Organizer
            </button>
            <button className="w-full mt-2 py-3 border border-sand text-charcoal text-sm font-medium rounded-xl hover:bg-sand transition-colors" onClick={() => blockUser(trip.userId)}>
              Block Organizer
            </button>
            {group?.id && isOrganiser && (
              <>
                <button className="w-full mt-2 py-3 border border-sand text-charcoal text-sm font-medium rounded-xl hover:bg-sand transition-colors" onClick={() => groupSetFull(group.id)}>
                  Set Group Full
                </button>
                <button className="w-full mt-2 py-3 bg-red-600 text-white text-sm font-medium rounded-xl" onClick={() => groupDissolve(group.id)}>
                  Dissolve Group
                </button>
              </>
            )}
            {group?.id && !isOrganiser && currentUser && (
              <button className="w-full mt-2 py-3 border border-sand text-charcoal text-sm font-medium rounded-xl hover:bg-sand transition-colors" onClick={() => groupLeave(group.id)}>
                Leave Group
              </button>
            )}

            <div className="flex items-center gap-2 mt-4 p-3 bg-cream rounded-xl">
              <Shield size={14} className="text-forest flex-shrink-0" />
              <p className="text-xs text-muted">Organizer {trip.author?.kycVerified ? 'is' : 'is not'} KYC verified</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
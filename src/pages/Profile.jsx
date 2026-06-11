import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTravelMate } from '../context/TravelMateContext'
import { CheckCircle, AlertCircle } from 'lucide-react'

function profileCompleteness(user) {
  if (!user) return 0
  const checks = [
    user.displayName,
    user.bio,
    user.homeCity,
    user.nationality,
    user.languagesSpoken?.length,
    user.budgetRange,
    user.activityInterests?.length,
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

export default function Profile() {
  const navigate = useNavigate()
  const { currentUser, updateProfile, sendPhoneOtp, verifyPhoneOtp } = useTravelMate()
  const [draft, setDraft] = useState({})
  const [showOtpInput, setShowOtpInput] = useState(false)
  const [otpValue, setOtpValue] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [otpError, setOtpError] = useState('')
  const [otpLoading, setOtpLoading] = useState(false)
  const getValue = (key) => draft[key] ?? currentUser?.[key] ?? ''

  const score = profileCompleteness({
    displayName: getValue('displayName'),
    bio: getValue('bio'),
    homeCity: getValue('homeCity'),
    nationality: getValue('nationality'),
  })

  if (!currentUser) return <div className="max-w-3xl mx-auto px-6 py-10 text-muted">Please sign in to edit profile.</div>

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold text-charcoal mb-1">Profile</h1>
      <p className="text-sm text-muted mb-6">Completeness: {score}% {score < 60 ? '(low ranking risk)' : ''}</p>
      <div className="bg-card border border-sand rounded-2xl p-6 space-y-4">
        <input className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={getValue('displayName')} onChange={(e) => setDraft((d) => ({ ...d, displayName: e.target.value }))} />
        <div className="grid grid-cols-2 gap-3">
          <input
            placeholder="Age"
            type="number"
            className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm"
            value={getValue('age')}
            onChange={(e) => setDraft((d) => ({ ...d, age: e.target.value }))}
          />
          <select
            className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm"
            value={getValue('gender') || ''}
            onChange={(e) => setDraft((d) => ({ ...d, gender: e.target.value }))}
          >
            <option value="">Gender (optional)</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <textarea className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" rows={4} value={getValue('bio')} onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))} />
        <p className="text-xs text-muted text-right">{String(getValue('bio')).length}/500</p>
        <input
          placeholder="Profile photos (comma-separated URLs, max 5)"
          className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm"
          value={(getValue('profilePhotos') || []).join(', ')}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              profilePhotos: e.target.value.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 5),
            }))
          }
        />
        <input
          placeholder="Languages spoken (comma-separated)"
          className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm"
          value={(getValue('languagesSpoken') || []).join(', ')}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              languagesSpoken: e.target.value.split(',').map((x) => x.trim()).filter(Boolean),
            }))
          }
        />
        <div className="grid grid-cols-2 gap-3">
          <input placeholder="Home city" className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={getValue('homeCity')} onChange={(e) => setDraft((d) => ({ ...d, homeCity: e.target.value }))} />
          <input placeholder="Nationality" className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={getValue('nationality')} onChange={(e) => setDraft((d) => ({ ...d, nationality: e.target.value }))} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input placeholder="Accommodation style" className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={getValue('accommodationStyle')} onChange={(e) => setDraft((d) => ({ ...d, accommodationStyle: e.target.value }))} />
          <input placeholder="Budget range" className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={getValue('budgetRange')} onChange={(e) => setDraft((d) => ({ ...d, budgetRange: e.target.value }))} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input
            placeholder="Activity interests (comma-separated)"
            className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm"
            value={(getValue('activityInterests') || []).join(', ')}
            onChange={(e) => setDraft((d) => ({ ...d, activityInterests: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) }))}
          />
          <input placeholder="Travel pace" className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={getValue('travelPace')} onChange={(e) => setDraft((d) => ({ ...d, travelPace: e.target.value }))} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input placeholder="Instagram handle" className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={getValue('instagramHandle')} onChange={(e) => setDraft((d) => ({ ...d, instagramHandle: e.target.value }))} />
          <input placeholder="LinkedIn URL" className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={getValue('linkedinUrl')} onChange={(e) => setDraft((d) => ({ ...d, linkedinUrl: e.target.value }))} />
        </div>

        {/* Phone Verification Section */}
        <div className="bg-cream/50 border border-sand rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-charcoal flex items-center gap-2">
              Phone Verification
              {currentUser?.phoneVerified ? (
                <CheckCircle size={16} className="text-green-600" />
              ) : (
                <AlertCircle size={16} className="text-orange-600" />
              )}
            </h3>
            {currentUser?.phoneVerified && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Verified</span>}
          </div>
          <div className="space-y-2">
            <input
              placeholder="Phone number (e.g., +1234567890)"
              className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm"
              value={getValue('phone')}
              onChange={(e) => {
                setDraft((d) => ({ ...d, phone: e.target.value }))
                setPhoneError('')
              }}
            />
            {phoneError && <p className="text-xs text-red-600">{phoneError}</p>}
          </div>
          {!currentUser?.phoneVerified && getValue('phone') && (
            <>
              <button
                onClick={async () => {
                  const phone = getValue('phone')
                  if (!phone || phone.trim().length < 5) {
                    setPhoneError('Please enter a valid phone number')
                    return
                  }
                  setOtpLoading(true)
                  const res = await sendPhoneOtp(phone)
                  setOtpLoading(false)
                  if (res.ok) {
                    setShowOtpInput(true)
                    setPhoneError('')
                  } else {
                    setPhoneError(res.error || 'Failed to send OTP')
                  }
                }}
                disabled={otpLoading}
                className="w-full px-3 py-2 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {otpLoading ? 'Sending...' : 'Send OTP'}
              </button>
              {showOtpInput && (
                <div className="space-y-2 border-t border-sand pt-3">
                  <input
                    placeholder="Enter OTP"
                    className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm"
                    value={otpValue}
                    onChange={(e) => {
                      setOtpValue(e.target.value)
                      setOtpError('')
                    }}
                  />
                  {otpError && <p className="text-xs text-red-600">{otpError}</p>}
                  <button
                    onClick={async () => {
                      if (!otpValue || otpValue.trim().length < 4) {
                        setOtpError('Please enter a valid OTP')
                        return
                      }
                      setOtpLoading(true)
                      const res = await verifyPhoneOtp(otpValue)
                      setOtpLoading(false)
                      if (res.ok) {
                        setShowOtpInput(false)
                        setOtpValue('')
                        setPhoneError('')
                        setOtpError('')
                      } else {
                        setOtpError(res.error || 'Failed to verify OTP')
                      }
                    }}
                    disabled={otpLoading}
                    className="w-full px-3 py-2 bg-green-600 text-white rounded-xl text-sm hover:bg-green-700 disabled:opacity-50 transition-colors"
                  >
                    {otpLoading ? 'Verifying...' : 'Verify OTP'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <input
          placeholder="Emergency contacts (comma-separated phone numbers, max 2)"
          className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm"
          value={(getValue('emergencyContacts') || []).join(', ')}
          onChange={(e) => setDraft((d) => ({ ...d, emergencyContacts: e.target.value.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 2) }))}
        />
        <select className="bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={getValue('visibility') || 'Public'} onChange={(e) => setDraft((d) => ({ ...d, visibility: e.target.value }))}>
          <option>Public</option>
          <option>Matched Only</option>
          <option>Private</option>
        </select>
        <div className="flex gap-2">
          <button
            className="px-4 py-2 bg-forest text-cream rounded-xl text-sm"
            onClick={async () => {
              await updateProfile({
                displayName: getValue('displayName'),
                age: getValue('age'),
                gender: getValue('gender'),
                bio: getValue('bio'),
                homeCity: getValue('homeCity'),
                nationality: getValue('nationality'),
                phone: getValue('phone'),
                profilePhotos: getValue('profilePhotos') || [],
                languagesSpoken: getValue('languagesSpoken') || [],
                accommodationStyle: getValue('accommodationStyle') || '',
                budgetRange: getValue('budgetRange') || '',
                activityInterests: getValue('activityInterests') || [],
                travelPace: getValue('travelPace') || '',
                instagramHandle: getValue('instagramHandle') || '',
                linkedinUrl: getValue('linkedinUrl') || '',
                emergencyContacts: getValue('emergencyContacts') || [],
                visibility: getValue('visibility') || 'Public',
              })
              navigate('/')
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

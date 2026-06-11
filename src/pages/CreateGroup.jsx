import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Users, ChevronRight } from 'lucide-react'
import { useTravelMate } from '../context/TravelMateContext'

const STEPS = ['Route', 'Dates & Size', 'Preferences', 'Description']

export default function CreateGroup() {
  const navigate = useNavigate()
  const { createPost, currentUser } = useTravelMate()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    from: '', to: '', dateFrom: '', dateTo: '', minSize: 2, maxSize: 4,
    mode: 'Any', ageMin: 18, ageMax: 40, tags: [], description: ''
  })

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const next = async () => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1)
      return
    }
    // Check phone verification before posting
    const result = await createPost({
      origin: form.from,
      destination: form.to,
      dateFrom: form.dateFrom,
      dateTo: form.dateTo,
      travelMode: form.mode,
      groupSizeMin: form.minSize,
      groupSizeMax: form.maxSize,
      ageMin: form.ageMin,
      ageMax: form.ageMax,
      description: form.description,
      tags: form.tags,
      budget: form.tags.includes('Budget') ? 'Low' : 'Medium',
    })
    if (result.ok) {
      navigate('/my-posts')
    } else {
      alert(`❌ Error: ${result.error}`)
    }
  }

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-6 py-10">
        <p className="text-muted">Please sign in to create a travel post.</p>
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-10">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center gap-1 mb-3">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 transition-colors ${
                i < step ? 'bg-forest text-cream' : i === step ? 'bg-forest text-cream' : 'bg-sand text-muted'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-0.5 flex-1 mx-1 transition-colors ${i < step ? 'bg-forest' : 'bg-sand'}`} />
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted">{STEPS[step]} — Step {step + 1} of {STEPS.length}</p>
      </div>

      <div className="bg-card border border-sand rounded-2xl p-6">
        {/* Step 0 — Route */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-charcoal">Where are you going?</h2>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted font-medium block mb-1.5">From</label>
              <div className="flex items-center gap-2 bg-cream border border-sand rounded-xl px-3 py-3">
                <MapPin size={16} className="text-muted" />
                <input value={form.from} onChange={(e) => update('from', e.target.value)} placeholder="Origin city" className="bg-transparent text-sm outline-none w-full" />
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted font-medium block mb-1.5">To</label>
              <div className="flex items-center gap-2 bg-cream border border-sand rounded-xl px-3 py-3">
                <MapPin size={16} className="text-forest" />
                <input value={form.to} onChange={(e) => update('to', e.target.value)} placeholder="Destination city" className="bg-transparent text-sm outline-none w-full" />
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted font-medium block mb-1.5">Travel Mode</label>
              <div className="grid grid-cols-3 gap-2">
                {['Any', 'Flight', 'Train', 'Bus', 'Road Trip', 'Cruise'].map((m) => (
                  <button key={m} onClick={() => update('mode', m)} className={`py-2 rounded-xl text-sm border transition-colors ${
                    form.mode === m ? 'border-forest bg-forest/5 text-forest font-medium' : 'border-sand text-charcoal hover:border-forest'
                  }`}>{m}</button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 1 — Dates */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-charcoal">When are you leaving?</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs uppercase tracking-wider text-muted font-medium block mb-1.5">Earliest</label>
                <input type="date" value={form.dateFrom} onChange={(e) => update('dateFrom', e.target.value)}
                  className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm outline-none focus:border-forest" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-muted font-medium block mb-1.5">Latest</label>
                <input type="date" value={form.dateTo} onChange={(e) => update('dateTo', e.target.value)}
                  className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm outline-none focus:border-forest" />
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted font-medium block mb-1.5">Group Size</label>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-xs text-muted mb-1">Min</p>
                  <div className="flex items-center gap-2 bg-cream border border-sand rounded-xl px-3 py-2.5">
                    <Users size={15} className="text-muted" />
                    <input type="number" min={2} max={10} value={form.minSize} onChange={(e) => update('minSize', +e.target.value)}
                      className="bg-transparent text-sm outline-none w-12" />
                  </div>
                </div>
                <span className="text-muted mt-4">—</span>
                <div className="flex-1">
                  <p className="text-xs text-muted mb-1">Max</p>
                  <div className="flex items-center gap-2 bg-cream border border-sand rounded-xl px-3 py-2.5">
                    <Users size={15} className="text-muted" />
                    <input type="number" min={2} max={10} value={form.maxSize} onChange={(e) => update('maxSize', +e.target.value)}
                      className="bg-transparent text-sm outline-none w-12" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2 — Preferences */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-charcoal">What kind of travellers?</h2>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted font-medium block mb-2">Trip Vibe</label>
              <div className="flex flex-wrap gap-2">
                {['Budget', 'Adventure', 'Culture', 'Backpacking', 'Luxury', 'Food', 'Nature', 'Photography'].map((t) => (
                  <button key={t} onClick={() => {
                    update('tags', form.tags.includes(t) ? form.tags.filter((x) => x !== t) : [...form.tags, t])
                  }} className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    form.tags.includes(t) ? 'border-forest bg-forest/5 text-forest' : 'border-sand text-charcoal hover:border-forest'
                  }`}>{t}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted font-medium block mb-2">Age Range</label>
              <div className="flex items-center gap-3">
                <input type="number" value={form.ageMin} onChange={(e) => update('ageMin', +e.target.value)} min={18}
                  className="w-20 bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm outline-none focus:border-forest text-center" />
                <span className="text-muted">to</span>
                <input type="number" value={form.ageMax} onChange={(e) => update('ageMax', +e.target.value)} max={65}
                  className="w-20 bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm outline-none focus:border-forest text-center" />
              </div>
            </div>
          </div>
        )}

        {/* Step 3 — Description */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-charcoal">Tell your story</h2>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted font-medium block mb-1.5">Trip Description</label>
              <textarea
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                rows={5}
                maxLength={1000}
                placeholder="What's the plan? Any special stops? Who are you looking for?"
                className="w-full bg-cream border border-sand rounded-xl px-4 py-3 text-sm outline-none focus:border-forest resize-none"
              />
              <p className="text-xs text-muted text-right mt-1">{form.description.length}/1000</p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6 pt-4 border-t border-sand">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="px-4 py-2 text-sm text-muted hover:text-charcoal disabled:opacity-0 transition-colors"
          >
            Back
          </button>
          <button
            onClick={next}
            className="flex items-center gap-2 px-6 py-2.5 bg-forest text-cream text-sm font-medium rounded-xl hover:bg-forest-light transition-colors"
          >
            {step === STEPS.length - 1 ? 'Post Trip' : 'Continue'}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
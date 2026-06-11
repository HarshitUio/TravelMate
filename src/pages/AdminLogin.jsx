import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTravelMate } from '../context/TravelMateContext'

export default function AdminLogin() {
  const navigate = useNavigate()
  const { adminLogin } = useTravelMate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  return (
    <div className="max-w-md mx-auto px-6 py-12">
      <div className="bg-card border border-sand rounded-2xl p-6">
        <h1 className="font-display text-3xl font-bold text-charcoal mb-2">Admin Login</h1>
        <p className="text-sm text-muted mb-6">Separate credentials required for admin access.</p>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault()
            setError('')
            const result = await adminLogin(email, password)
            if (!result.ok) {
              setError(result.error)
              return
            }
            navigate('/admin')
          }}
        >
          <input type="email" placeholder="Admin email" className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="w-full py-2.5 bg-forest text-cream rounded-xl font-medium">Sign in as Admin</button>
        </form>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { useTravelMate } from '../context/TravelMateContext'

export default function Login() {
  const navigate = useNavigate()
  const { login, signup, loginWithGoogle } = useTravelMate()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ displayName: '', email: '', password: '' })
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const result =
      mode === 'login'
        ? await login(form.email, form.password)
        : await signup({ email: form.email, password: form.password, displayName: form.displayName })
    if (!result.ok) {
      setError(result.error)
      return
    }
    navigate('/')
  }

  return (
    <div className="max-w-md mx-auto px-6 py-12">
      <div className="bg-card border border-sand rounded-2xl p-6">
        <h1 className="font-display text-3xl font-bold text-charcoal mb-2">
          {mode === 'login' ? 'Sign in' : 'Create account'}
        </h1>
        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && (
            <input
              placeholder="Display name"
              value={form.displayName}
              onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
              className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm outline-none"
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm outline-none"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="w-full bg-cream border border-sand rounded-xl px-3 py-2.5 text-sm outline-none"
            minLength={6}
            required
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="w-full py-2.5 bg-forest text-cream rounded-xl font-medium">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <div className="mt-3">
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              setError('')
              const token = credentialResponse.credential
              if (!token) {
                setError('Google did not return a valid token')
                return
              }
              const result = await loginWithGoogle(token)
              if (!result.ok) {
                setError(result.error)
                return
              }
              navigate('/')
            }}
            onError={() => setError('Google sign-in failed')}
            theme="outline"
            size="large"
            width="100%"
            text="continue_with"
          />
        </div>
        <button
          className="mt-4 text-sm text-forest"
          onClick={() => setMode((m) => (m === 'login' ? 'signup' : 'login'))}
        >
          {mode === 'login' ? 'No account? Sign up' : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  )
}

import { HeartPulse } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: 'elderly@example.com', password: 'password123' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const user = await login(form)
      navigate(user.role === 'caregiver' ? '/caregiver' : '/dashboard')
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Unable to sign in right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="hero-card flex flex-col justify-between">
          <div>
            <div className="inline-flex rounded-3xl bg-white/15 p-4">
              <HeartPulse className="h-10 w-10" />
            </div>
            <h1 className="mt-6 font-display text-5xl font-extrabold leading-tight">A calm daily health companion for older adults.</h1>
            <p className="mt-6 max-w-xl text-xl text-white/85">
              Track medicines, monitor vital signs, and contact caregivers quickly from one simple place.
            </p>
          </div>
          <div className="mt-12 grid gap-4 text-lg md:grid-cols-2">
            <div className="rounded-3xl bg-white/10 p-5">Demo elderly login: elderly@example.com / password123</div>
            <div className="rounded-3xl bg-white/10 p-5">Demo caregiver login: caregiver@example.com / password123</div>
          </div>
        </div>

        <form className="panel space-y-5" onSubmit={handleSubmit}>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-ink/55">Welcome back</p>
            <h2 className="mt-2 font-display text-5xl font-extrabold">Sign in</h2>
          </div>

          <label className="block">
            <span className="mb-2 block text-xl font-bold">Email</span>
            <input
              className="input-field"
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xl font-bold">Password</span>
            <input
              className="input-field"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />
          </label>

          {error ? <div className="rounded-2xl bg-coral/10 p-4 text-lg font-bold text-coral">{error}</div> : null}

          <button className="primary-button w-full" disabled={submitting} type="submit">
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>

          <p className="text-center text-lg text-ink/70">
            Need an account? <Link className="font-bold text-teal" to="/signup">Create one</Link>
          </p>
        </form>
      </div>
    </div>
  )
}

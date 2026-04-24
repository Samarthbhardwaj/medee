import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'elderly',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const user = await signup(form)
      navigate(user.role === 'caregiver' ? '/caregiver' : '/dashboard')
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Unable to create account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <form className="panel w-full max-w-3xl space-y-5" onSubmit={handleSubmit}>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-ink/55">New account</p>
          <h1 className="mt-2 font-display text-5xl font-extrabold">Create profile</h1>
          <p className="mt-3 text-xl text-ink/70">Set up an elderly user profile or a caregiver dashboard account.</p>
        </div>

        <label className="block">
          <span className="mb-2 block text-xl font-bold">Full name</span>
          <input className="input-field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </label>

        <label className="block">
          <span className="mb-2 block text-xl font-bold">Email</span>
          <input className="input-field" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        </label>

        <label className="block">
          <span className="mb-2 block text-xl font-bold">Password</span>
          <input className="input-field" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
        </label>

        <label className="block">
          <span className="mb-2 block text-xl font-bold">Account type</span>
          <select className="input-field" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="elderly">Elderly user</option>
            <option value="caregiver">Caregiver</option>
          </select>
        </label>

        {error ? <div className="rounded-2xl bg-coral/10 p-4 text-lg font-bold text-coral">{error}</div> : null}

        <button className="primary-button w-full" disabled={submitting} type="submit">
          {submitting ? 'Creating account...' : 'Create account'}
        </button>

        <p className="text-center text-lg text-ink/70">
          Already have an account? <Link className="font-bold text-teal" to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  )
}

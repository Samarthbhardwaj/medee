import { HeartPulse, House, Pill, Settings, ShieldAlert, Stethoscope, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const elderlyItems = [
  { to: '/dashboard', label: 'Dashboard', icon: House },
  { to: '/medications', label: 'Medications', icon: Pill },
  { to: '/health', label: 'Health', icon: HeartPulse },
  { to: '/emergency', label: 'Emergency', icon: ShieldAlert },
  { to: '/settings', label: 'Settings', icon: Settings },
]

const caregiverItems = [
  { to: '/caregiver', label: 'Caregiver', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const items = user?.role === 'caregiver' ? caregiverItems : elderlyItems

  return (
    <div className="app-shell">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-4 md:px-8 lg:flex-row lg:py-8">
        <aside className="panel lg:w-80 lg:shrink-0">
          <div className="hero-card space-y-4">
            <div className="inline-flex rounded-2xl bg-white/15 p-3">
              <Stethoscope className="h-9 w-9" />
            </div>
            <div>
              <p className="font-display text-3xl font-extrabold">AI Medical Assistant</p>
              <p className="mt-2 text-lg text-white/80">Designed for simple, calm daily care.</p>
            </div>
          </div>

          <div className="mt-6 rounded-[1.75rem] bg-sand p-5">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-ink/60">Signed in</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold">{user?.name}</h2>
            <p className="mt-1 text-lg capitalize text-ink/70">{user?.role}</p>
          </div>

          <nav className="mt-6 flex flex-col gap-3">
            {items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-4 rounded-2xl px-5 py-4 text-xl font-bold transition ${
                    isActive ? 'bg-teal text-white' : 'bg-white text-ink hover:bg-sky'
                  }`
                }
              >
                <Icon className="h-6 w-6" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <button type="button" className="secondary-button mt-6 w-full" onClick={logout}>
            Sign out
          </button>
        </aside>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

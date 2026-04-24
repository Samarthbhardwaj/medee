import { useEffect, useState } from 'react'
import api from '../services/api'

export default function CaregiverDashboardPage() {
  const [overview, setOverview] = useState({ monitored_users: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/caregiver/overview')
      .then(({ data }) => setOverview(data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="panel text-2xl font-bold">Loading caregiver dashboard...</div>
  }

  return (
    <div className="space-y-6">
      <div className="hero-card">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-white/70">Caregiver dashboard</p>
        <h1 className="mt-3 font-display text-5xl font-extrabold">Monitor elderly wellbeing</h1>
        <p className="mt-3 text-xl text-white/80">Review vital signs, medication adherence, and alerts across all monitored users.</p>
      </div>

      <div className="grid gap-6">
        {overview.monitored_users.map((item) => (
          <section key={item.user.id} className="panel">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-ink/55">Monitored user</p>
                <h2 className="mt-2 font-display text-4xl font-extrabold">{item.user.name}</h2>
                <p className="mt-2 text-lg text-ink/70">{item.user.email}</p>
              </div>
              <div className={`status-pill ${item.insights.status === 'critical' ? 'bg-coral/15 text-coral' : item.insights.status === 'attention' ? 'bg-gold/15 text-ink' : 'bg-teal/10 text-teal'}`}>
                {item.insights.status}
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-3xl bg-sand p-5">
                <p className="text-lg font-bold text-ink/65">Latest vitals</p>
                <p className="mt-2 text-xl">BP: {item.latest_vital?.blood_pressure || '--'}</p>
                <p className="mt-2 text-xl">Heart rate: {item.latest_vital?.heart_rate || '--'} bpm</p>
                <p className="mt-2 text-xl">Oxygen: {item.latest_vital?.oxygen || '--'}%</p>
                <p className="mt-2 text-xl">Glucose: {item.latest_vital?.glucose || '--'} mg/dL</p>
              </div>
              <div className="rounded-3xl bg-sky/70 p-5">
                <p className="text-lg font-bold text-ink/65">Medication adherence</p>
                <p className="mt-2 font-display text-5xl font-extrabold">{item.medication_adherence}%</p>
                <p className="mt-2 text-xl">Missed doses in recent history: {item.missed_medications}</p>
              </div>
              <div className="rounded-3xl bg-coral/10 p-5">
                <p className="text-lg font-bold text-ink/65">Latest guidance</p>
                <div className="mt-2 space-y-2 text-lg">
                  {item.insights.recommendations.map((message) => (
                    <div key={message}>{message}</div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-display text-3xl font-extrabold">Recent alerts</h3>
              <div className="mt-4 space-y-3">
                {item.recent_alerts.length ? (
                  item.recent_alerts.map((alert) => (
                    <div key={alert.id} className="rounded-3xl border border-coral/15 p-4 text-lg">
                      <p className="font-bold">{new Date(alert.created_at).toLocaleString()}</p>
                      <p className="mt-2 text-ink/80">{alert.message}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-3xl bg-sand p-4 text-lg">No recent alerts.</div>
                )}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

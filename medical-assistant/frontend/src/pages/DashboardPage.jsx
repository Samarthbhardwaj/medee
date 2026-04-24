import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import MedicationReminderBanner from '../components/MedicationReminderBanner'
import StatCard from '../components/StatCard'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function DashboardPage() {
  const { user } = useAuth()
  const [summary, setSummary] = useState({ latest: null, history: [], insights: { status: 'stable', recommendations: [] } })
  const [alerts, setAlerts] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/vitals/summary'), api.get('/alerts'), api.get('/medications/history')])
      .then(([summaryResponse, alertsResponse, historyResponse]) => {
        setSummary(summaryResponse.data)
        setAlerts(alertsResponse.data)
        setHistory(historyResponse.data)
      })
      .finally(() => setLoading(false))
  }, [])

  if (user?.role === 'caregiver') {
    return <Navigate to="/caregiver" replace />
  }

  if (loading) {
    return <div className="panel text-2xl font-bold">Loading dashboard...</div>
  }

  const latest = summary.latest
  const statusClasses = {
    stable: 'bg-teal/10 text-teal',
    attention: 'bg-gold/15 text-ink',
    critical: 'bg-coral/15 text-coral',
  }

  return (
    <div className="space-y-6">
      <div className="hero-card">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-white/70">Daily overview</p>
        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-5xl font-extrabold">Hello, {user?.name?.split(' ')[0]}</h1>
            <p className="mt-3 max-w-2xl text-xl text-white/80">Your medicines, health readings, and emergency tools are all in one clear screen.</p>
          </div>
          <div className={`status-pill ${statusClasses[summary.insights.status] || statusClasses.stable}`}>
            {summary.insights.status.toUpperCase()}
          </div>
        </div>
      </div>

      <MedicationReminderBanner history={history} notificationsEnabled={user?.enable_medication_notifications} />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Blood Pressure" value={latest?.blood_pressure || '--'} hint="Latest reading" accent="bg-coral" />
        <StatCard label="Heart Rate" value={latest ? `${latest.heart_rate} bpm` : '--'} hint="Latest reading" accent="bg-teal" />
        <StatCard label="Oxygen" value={latest ? `${latest.oxygen}%` : '--'} hint="Target 95% or higher" accent="bg-sky" />
        <StatCard label="Glucose" value={latest ? `${latest.glucose} mg/dL` : '--'} hint="Watch meal timing" accent="bg-gold" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
        <section className="panel">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-ink/55">AI health insight</p>
          <h2 className="mt-2 font-display text-4xl font-extrabold">Recommendations</h2>
          <div className="mt-5 space-y-3">
            {summary.insights.recommendations.map((item) => (
              <div key={item} className="rounded-3xl bg-sky/60 p-4 text-lg font-medium text-ink">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-ink/55">Recent alerts</p>
          <h2 className="mt-2 font-display text-4xl font-extrabold">Attention needed</h2>
          <div className="mt-5 space-y-3">
            {alerts.length ? (
              alerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className="rounded-3xl border border-coral/20 bg-coral/8 p-4">
                  <p className="text-lg font-bold">{new Date(alert.created_at).toLocaleString()}</p>
                  <p className="mt-2 text-lg text-ink/80">{alert.message}</p>
                </div>
              ))
            ) : (
              <div className="rounded-3xl bg-sand p-4 text-lg">No alerts right now.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

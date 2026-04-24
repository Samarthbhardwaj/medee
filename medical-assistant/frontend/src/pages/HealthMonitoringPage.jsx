import { useEffect, useState } from 'react'
import VitalsChart from '../components/VitalsChart'
import api from '../services/api'

const initialForm = {
  blood_pressure: '120/80',
  heart_rate: 72,
  oxygen: 98,
  glucose: 110,
}

export default function HealthMonitoringPage() {
  const [summary, setSummary] = useState({ latest: null, history: [], insights: { recommendations: [], status: 'stable' } })
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(true)

  const loadSummary = () => {
    setLoading(true)
    api
      .get('/vitals/summary')
      .then(({ data }) => setSummary(data))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadSummary()
  }, [])

  const submitVitals = async (event) => {
    event.preventDefault()
    await api.post('/vitals', {
      ...form,
      heart_rate: Number(form.heart_rate),
      oxygen: Number(form.oxygen),
      glucose: Number(form.glucose),
    })
    loadSummary()
  }

  return (
    <div className="space-y-6">
      <div className="hero-card">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-white/70">Health monitoring</p>
        <h1 className="mt-3 font-display text-5xl font-extrabold">Track daily vitals</h1>
        <p className="mt-3 text-xl text-white/80">Enter readings manually and review simple AI advice based on recent patterns.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.85fr,1.15fr]">
        <form className="panel grid gap-4" onSubmit={submitVitals}>
          <h2 className="font-display text-4xl font-extrabold">Add reading</h2>
          <label>
            <span className="mb-2 block text-xl font-bold">Blood Pressure</span>
            <input className="input-field" value={form.blood_pressure} onChange={(event) => setForm({ ...form, blood_pressure: event.target.value })} />
          </label>
          <label>
            <span className="mb-2 block text-xl font-bold">Heart Rate</span>
            <input className="input-field" type="number" value={form.heart_rate} onChange={(event) => setForm({ ...form, heart_rate: event.target.value })} />
          </label>
          <label>
            <span className="mb-2 block text-xl font-bold">Oxygen Level</span>
            <input className="input-field" type="number" value={form.oxygen} onChange={(event) => setForm({ ...form, oxygen: event.target.value })} />
          </label>
          <label>
            <span className="mb-2 block text-xl font-bold">Glucose</span>
            <input className="input-field" type="number" value={form.glucose} onChange={(event) => setForm({ ...form, glucose: event.target.value })} />
          </label>
          <button className="primary-button w-full" type="submit">Save reading</button>
        </form>

        <div className="space-y-6">
          <section className="panel">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-4xl font-extrabold">Trend chart</h2>
              <span className={`status-pill ${summary.insights.status === 'critical' ? 'bg-coral/15 text-coral' : summary.insights.status === 'attention' ? 'bg-gold/15 text-ink' : 'bg-teal/10 text-teal'}`}>
                {summary.insights.status}
              </span>
            </div>
            <div className="mt-5 min-h-[320px]">
              {loading || !summary.history.length ? (
                <div className="flex h-[320px] items-center justify-center rounded-3xl bg-sand text-xl font-bold">Add readings to see the chart.</div>
              ) : (
                <VitalsChart history={summary.history} />
              )}
            </div>
          </section>

          <section className="panel">
            <h2 className="font-display text-4xl font-extrabold">AI health advice</h2>
            <div className="mt-5 space-y-3">
              {summary.insights.recommendations.map((item) => (
                <div key={item} className="rounded-3xl bg-sky/60 p-4 text-lg">{item}</div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

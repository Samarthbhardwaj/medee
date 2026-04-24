import { useEffect, useState } from 'react'
import api from '../services/api'

const initialForm = {
  medicine_name: '',
  dosage: '',
  schedule_time: '08:00',
}

export default function MedicationPage() {
  const [medications, setMedications] = useState([])
  const [history, setHistory] = useState([])
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(true)

  const loadData = () => {
    setLoading(true)
    Promise.all([api.get('/medications'), api.get('/medications/history')])
      .then(([medicationsResponse, historyResponse]) => {
        setMedications(medicationsResponse.data)
        setHistory(historyResponse.data)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [])

  const addMedication = async (event) => {
    event.preventDefault()
    await api.post('/medications', form)
    setForm(initialForm)
    loadData()
  }

  const markTaken = async (entry) => {
    await api.post(`/medications/${entry.medication_id}/take`, { scheduled_for: entry.scheduled_for })
    loadData()
  }

  if (loading) {
    return <div className="panel text-2xl font-bold">Loading medications...</div>
  }

  return (
    <div className="space-y-6">
      <div className="hero-card">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-white/70">Medication manager</p>
        <h1 className="mt-3 font-display text-5xl font-extrabold">Stay on schedule</h1>
        <p className="mt-3 text-xl text-white/80">Add medicines, check recent doses, and review missed reminders.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr,1.1fr]">
        <form className="panel space-y-5" onSubmit={addMedication}>
          <h2 className="font-display text-4xl font-extrabold">Add medication</h2>
          <label className="block">
            <span className="mb-2 block text-xl font-bold">Medicine name</span>
            <input className="input-field" value={form.medicine_name} onChange={(event) => setForm({ ...form, medicine_name: event.target.value })} required />
          </label>
          <label className="block">
            <span className="mb-2 block text-xl font-bold">Dosage</span>
            <input className="input-field" value={form.dosage} onChange={(event) => setForm({ ...form, dosage: event.target.value })} required />
          </label>
          <label className="block">
            <span className="mb-2 block text-xl font-bold">Reminder time</span>
            <input className="input-field" type="time" value={form.schedule_time} onChange={(event) => setForm({ ...form, schedule_time: event.target.value })} required />
          </label>
          <button className="primary-button w-full" type="submit">Save medication</button>
        </form>

        <section className="panel">
          <h2 className="font-display text-4xl font-extrabold">Current medications</h2>
          <div className="mt-5 space-y-3">
            {medications.map((medication) => (
              <div key={medication.id} className="rounded-3xl bg-sand/80 p-5">
                <p className="font-display text-3xl font-extrabold">{medication.medicine_name}</p>
                <p className="mt-1 text-lg text-ink/75">{medication.dosage}</p>
                <p className="mt-2 text-lg font-bold text-teal">Daily at {medication.schedule_time.slice(0, 5)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel">
        <h2 className="font-display text-4xl font-extrabold">Medication history</h2>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {history.map((entry) => (
            <div key={entry.id} className="rounded-3xl border border-ink/10 p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-display text-3xl font-extrabold">{entry.medicine_name}</p>
                  <p className="text-lg text-ink/70">{entry.dosage}</p>
                  <p className="mt-2 text-lg">{new Date(entry.scheduled_for).toLocaleString()}</p>
                </div>
                <div className="flex flex-col items-start gap-3 md:items-end">
                  <span className={`status-pill ${entry.status === 'taken' ? 'bg-teal/10 text-teal' : entry.status === 'missed' ? 'bg-coral/10 text-coral' : 'bg-gold/15 text-ink'}`}>
                    {entry.status}
                  </span>
                  {entry.status !== 'taken' ? (
                    <button className="secondary-button" onClick={() => markTaken(entry)} type="button">
                      Mark as taken
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

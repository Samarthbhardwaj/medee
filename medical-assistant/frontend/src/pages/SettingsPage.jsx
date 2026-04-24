import { Mic, Save, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const pickSettings = (data) => ({
  emergency_contact_name: data.emergency_contact_name || '',
  emergency_contact_phone: data.emergency_contact_phone || '',
  address: data.address || '',
  enable_voice_prompts: Boolean(data.enable_voice_prompts),
  enable_medication_notifications: data.enable_medication_notifications ?? true,
})

export default function SettingsPage() {
  const { setUser } = useAuth()
  const [form, setForm] = useState({
    emergency_contact_name: '',
    emergency_contact_phone: '',
    address: '',
    enable_voice_prompts: false,
    enable_medication_notifications: true,
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.get('/settings').then(({ data }) => setForm(pickSettings(data)))
  }, [])

  const updateField = (field, value) => {
    setSaved(false)
    setForm((current) => ({ ...current, [field]: value }))
  }

  const saveSettings = async (event) => {
    event.preventDefault()
    const { data } = await api.put('/settings', form)
    setUser(data)
    setForm(pickSettings(data))
    setSaved(true)
  }

  return (
    <div className="space-y-6">
      <div className="hero-card">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-white/70">Settings</p>
        <h1 className="mt-3 font-display text-5xl font-extrabold">Personal preferences</h1>
        <p className="mt-3 text-xl text-white/80">Update emergency contacts and enable accessibility-friendly reminders.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr,0.9fr]">
        <form className="panel space-y-5" onSubmit={saveSettings}>
          <h2 className="font-display text-4xl font-extrabold">Emergency details</h2>
          <label className="block">
            <span className="mb-2 block text-xl font-bold">Emergency contact name</span>
            <input className="input-field" value={form.emergency_contact_name || ''} onChange={(event) => updateField('emergency_contact_name', event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-xl font-bold">Emergency contact phone</span>
            <input className="input-field" value={form.emergency_contact_phone || ''} onChange={(event) => updateField('emergency_contact_phone', event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-xl font-bold">Home address</span>
            <textarea className="input-field min-h-32" value={form.address || ''} onChange={(event) => updateField('address', event.target.value)} />
          </label>

          <label className="flex items-center justify-between rounded-3xl bg-sand p-5 text-xl font-bold">
            Medication reminders
            <input type="checkbox" checked={form.enable_medication_notifications} onChange={(event) => updateField('enable_medication_notifications', event.target.checked)} className="h-6 w-6" />
          </label>

          <label className="flex items-center justify-between rounded-3xl bg-sand p-5 text-xl font-bold">
            Voice prompt placeholder
            <input type="checkbox" checked={form.enable_voice_prompts} onChange={(event) => updateField('enable_voice_prompts', event.target.checked)} className="h-6 w-6" />
          </label>

          <button className="primary-button w-full" type="submit">
            <Save className="mr-2 h-5 w-5" /> Save settings
          </button>
          {saved ? <div className="rounded-2xl bg-teal/10 p-4 text-lg font-bold text-teal">Settings saved.</div> : null}
        </form>

        <section className="panel space-y-4">
          <h2 className="font-display text-4xl font-extrabold">Speech module placeholders</h2>
          <p className="text-lg text-ink/75">These buttons reserve space for future speech-to-text and text-to-speech integrations.</p>
          <button className="secondary-button w-full justify-start gap-3" type="button">
            <Mic className="h-6 w-6" /> Speech-to-text placeholder
          </button>
          <button className="secondary-button w-full justify-start gap-3" type="button">
            <Volume2 className="h-6 w-6" /> Text-to-speech placeholder
          </button>
          <div className="rounded-3xl bg-sky/60 p-5 text-lg">
            Future integration points can connect to browser APIs or cloud speech services without changing the page layout.
          </div>
        </section>
      </div>
    </div>
  )
}

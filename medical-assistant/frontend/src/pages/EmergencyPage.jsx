import { LocateFixed, PhoneCall, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import api from '../services/api'

export default function EmergencyPage() {
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState(null)

  const sendSos = async () => {
    setSending(true)

    const sendRequest = async (payload) => {
      const { data } = await api.post('/alerts/sos', payload)
      setResult(data)
    }

    if (!navigator.geolocation) {
      await sendRequest({ location_label: 'Location sharing not supported on this device.' })
      setSending(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await sendRequest({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          location_label: 'Live GPS location shared',
        })
        setSending(false)
      },
      async () => {
        await sendRequest({ location_label: 'Location permission denied' })
        setSending(false)
      },
    )
  }

  return (
    <div className="space-y-6">
      <div className="hero-card bg-coral">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-white/75">Emergency SOS</p>
        <h1 className="mt-3 font-display text-5xl font-extrabold">Need help now?</h1>
        <p className="mt-3 max-w-2xl text-xl text-white/85">Press the SOS button to alert a caregiver with your location and emergency contact details.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr,0.9fr]">
        <section className="panel flex min-h-[420px] flex-col items-center justify-center text-center">
          <div className="rounded-full bg-coral/10 p-6 text-coral">
            <TriangleAlert className="h-20 w-20" />
          </div>
          <h2 className="mt-6 font-display text-5xl font-extrabold">Emergency assistance</h2>
          <p className="mt-4 max-w-xl text-xl text-ink/75">This sends an urgent alert to the caregiver dashboard and includes your location when available.</p>
          <button className="danger-button mt-8" disabled={sending} onClick={sendSos} type="button">
            {sending ? 'Sending SOS...' : 'Send SOS'}
          </button>
        </section>

        <section className="panel space-y-4">
          <h2 className="font-display text-4xl font-extrabold">Emergency contacts</h2>
          <div className="rounded-3xl bg-sand p-5 text-lg">
            <div className="flex items-center gap-3"><PhoneCall className="h-6 w-6 text-teal" /> Primary caregiver from Settings</div>
            <div className="mt-3 flex items-center gap-3"><LocateFixed className="h-6 w-6 text-teal" /> Location is shared automatically when permitted</div>
            <div className="mt-3 flex items-center gap-3"><PhoneCall className="h-6 w-6 text-coral" /> Emergency services: 112</div>
          </div>

          {result ? (
            <div className="rounded-3xl border border-coral/20 bg-coral/8 p-5">
              <p className="text-2xl font-bold text-coral">SOS sent successfully</p>
              <p className="mt-3 text-lg text-ink/80">{result.alert.message}</p>
              <div className="mt-4 space-y-2 text-lg">
                {result.emergency_contacts.map((contact) => (
                  <div key={contact} className="rounded-2xl bg-white/80 px-4 py-3">{contact}</div>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}

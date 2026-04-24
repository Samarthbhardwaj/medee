import { BellRing } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'

export default function MedicationReminderBanner({ history = [], notificationsEnabled }) {
  const reminder = useMemo(() => {
    const missed = history.find((item) => item.status === 'missed')
    if (missed) {
      return {
        level: 'missed',
        title: `Missed medication: ${missed.medicine_name}`,
        text: `Scheduled for ${new Date(missed.scheduled_for).toLocaleString()}. Please mark it after checking with your caregiver.`,
      }
    }

    const upcoming = history.find((item) => {
      const scheduled = new Date(item.scheduled_for)
      const delta = scheduled.getTime() - Date.now()
      return item.status === 'upcoming' && delta > 0 && delta <= 2 * 60 * 60 * 1000
    })

    if (upcoming) {
      return {
        level: 'upcoming',
        title: `Medication reminder: ${upcoming.medicine_name}`,
        text: `Next dose at ${new Date(upcoming.scheduled_for).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
      }
    }

    return null
  }, [history])

  useEffect(() => {
    if (!notificationsEnabled || !reminder || !('Notification' in window)) {
      return
    }

    const notificationKey = `medical-assistant-reminder-${reminder.title}`
    if (sessionStorage.getItem(notificationKey)) {
      return
    }

    const showNotification = () => {
      new Notification(reminder.title, { body: reminder.text })
      sessionStorage.setItem(notificationKey, 'shown')
    }

    if (Notification.permission === 'granted') {
      showNotification()
      return
    }

    if (Notification.permission !== 'denied') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          showNotification()
        }
      })
    }
  }, [notificationsEnabled, reminder])

  if (!reminder) {
    return null
  }

  return (
    <div className={`panel mb-6 border-2 ${reminder.level === 'missed' ? 'border-coral' : 'border-gold'}`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <div className={`rounded-2xl p-4 ${reminder.level === 'missed' ? 'bg-coral text-white' : 'bg-gold text-ink'}`}>
            <BellRing className="h-8 w-8" />
          </div>
          <div>
            <p className="font-display text-3xl font-extrabold">{reminder.title}</p>
            <p className="mt-2 text-lg text-ink/75">{reminder.text}</p>
          </div>
        </div>
        <Link className="primary-button" to="/medications">
          Open medication manager
        </Link>
      </div>
    </div>
  )
}

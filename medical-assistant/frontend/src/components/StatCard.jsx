export default function StatCard({ label, value, hint, accent = 'bg-sky' }) {
  return (
    <div className="panel overflow-hidden">
      <div className={`mb-4 h-3 w-24 rounded-full ${accent}`} />
      <p className="text-lg font-bold text-ink/65">{label}</p>
      <p className="mt-2 font-display text-4xl font-extrabold">{value}</p>
      {hint ? <p className="mt-2 text-lg text-ink/70">{hint}</p> : null}
    </div>
  )
}

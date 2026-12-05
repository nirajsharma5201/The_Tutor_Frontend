import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getBatches, getTeachers } from '../../services'
import { useApp } from '../../context/AppContext'
import { amountFor, inr, type Batch, type Teacher } from '../../services/types'

export default function AdminDashboard() {
  const { payRate } = useApp()
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [batches, setBatches] = useState<Batch[]>([])

  useEffect(() => {
    getTeachers().then(setTeachers)
    getBatches().then(setBatches)
  }, [])

  const pending = teachers.filter((t) => !t.paid).reduce((s, t) => s + amountFor(t.minutes, payRate), 0)
  const totalMinutes = teachers.reduce((s, t) => s + t.minutes, 0)
  const maxMinutes = Math.max(1, ...teachers.map((t) => t.minutes))

  // Exactly 4 cards, as per Amit's spec.
  const cards = [
    { label: 'Batches', value: String(batches.length), to: '/admin/batches', icon: '📚' },
    { label: 'Teachers', value: String(teachers.length), to: '/admin/teachers', icon: '👩‍🏫' },
    { label: 'Teacher Attendance Record', value: String(teachers.length), to: '/admin/attendance', icon: '🗓️' },
    { label: 'Teacher Salary Management', value: inr(pending), to: '/admin/salary', icon: '💰' },
  ]

  return (
    <div>
      <h1 className="text-xl font-bold">Dashboard</h1>
      <p className="mb-4 text-sm text-muted dark:text-slate-400">Good morning, Centre Admin</p>
      <div className="grid grid-cols-2 gap-3">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
            <p className="text-2xl">{c.icon}</p>
            <p className="mt-2 text-xl font-bold">{c.value}</p>
            <p className="text-xs text-muted dark:text-slate-400">{c.label}</p>
          </Link>
        ))}
      </div>

      {/* Chart: Minutes taught — this month. Recalculates when the pay rate changes. */}
      <div className="mt-4 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
        <p className="font-semibold">Minutes taught — this month</p>
        <p className="text-sm text-muted dark:text-slate-400">Total: {totalMinutes} min</p>
        <div className="mt-3 space-y-3">
          {teachers.map((t) => (
            <div key={t.id}>
              <div className="flex justify-between text-sm">
                <span>{t.name}</span>
                <span className="text-muted dark:text-slate-400">
                  {t.minutes === 0 ? 'No sessions' : `${t.minutes} min · ${inr(amountFor(t.minutes, payRate))}`}
                </span>
              </div>
              <div className="mt-1 h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-700">
                <div
                  className="h-2.5 rounded-full bg-primary"
                  style={{ width: `${(t.minutes / maxMinutes) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
        <p className="font-semibold">Today's batches</p>
        {batches.slice(0, 3).map((b) => (
          <p key={b.id} className="mt-2 text-sm text-muted dark:text-slate-400">{b.className} · {b.time} · {b.teacher}</p>
        ))}
      </div>
    </div>
  )
}

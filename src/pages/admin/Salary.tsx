import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getSalary, getTeachers, payTeacher } from '../../services'
import { useApp } from '../../context/AppContext'
import { amountFor, inr, type SalaryRow, type Teacher } from '../../services/types'

// Admin Salary: list of teachers -> detail table (Date, Time, Minutes)
// with a total at the current pay rate (default Rs 1.25/min, editable
// in Admin > Settings) and a Pay button.
export default function Salary() {
  const { id } = useParams()
  const { showToast, payRate } = useApp()
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [rows, setRows] = useState<SalaryRow[]>([])
  const [confirming, setConfirming] = useState(false)

  const load = () => getTeachers().then(setTeachers)
  useEffect(() => { load() }, [])
  useEffect(() => { if (id) getSalary(id).then(setRows) }, [id])

  const pendingTotal = teachers.filter((t) => !t.paid).reduce((s, t) => s + amountFor(t.minutes, payRate), 0)

  if (id) {
    const teacher = teachers.find((t) => t.id === id)
    const total = teacher ? amountFor(teacher.minutes, payRate) : 0
    const doPay = async () => {
      const res = await payTeacher(id)
      showToast(res.message)
      setConfirming(false)
      if (res.ok) { load(); getSalary(id).then(setRows) }
    }
    return (
      <div>
        <Link to="/admin/salary" className="text-sm font-medium text-primary">← All teachers</Link>
        <h1 className="mt-2 text-xl font-bold">{teacher?.name ?? 'Teacher'} — Salary</h1>
        <div className="mt-4 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-700 text-left text-muted dark:text-slate-400">
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Time</th>
                <th className="px-4 py-3 font-medium">Minutes</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={3} className="px-4 py-4 text-muted dark:text-slate-400">No sessions yet</td></tr>
              )}
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-slate-100 dark:border-slate-700">
                  <td className="px-4 py-3">{r.date}</td>
                  <td className="px-4 py-3">{r.time}</td>
                  <td className="px-4 py-3">{r.minutes} min</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-700 px-4 py-3">
            <span className="font-semibold">Total ({teacher?.minutes ?? 0} min × ₹{payRate.toFixed(2)})</span>
            <span className="font-bold">{inr(total)}</span>
          </div>
        </div>

        {teacher && teacher.minutes > 0 && !teacher.paid && (
          <button onClick={() => setConfirming(true)} className="mt-4 w-full rounded-lg bg-success py-2.5 font-semibold text-white">
            Pay {inr(total)}
          </button>
        )}
        {teacher?.paid && <p className="mt-4 rounded-lg bg-green-100 dark:bg-green-900/40 py-2.5 text-center font-semibold text-success dark:text-green-400">Paid ✓</p>}
        {teacher && teacher.minutes === 0 && <p className="mt-4 rounded-lg bg-slate-100 dark:bg-slate-700 py-2.5 text-center font-semibold text-muted dark:text-slate-400">No sessions</p>}

        {confirming && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-800 p-5">
              <p className="font-bold">Confirm payment</p>
              <p className="mt-1 text-sm text-muted dark:text-slate-400">Pay {inr(total)} to {teacher?.name}?</p>
              <div className="mt-4 flex gap-3">
                <button onClick={() => setConfirming(false)} className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 py-2.5 font-semibold">Cancel</button>
                <button onClick={doPay} className="flex-1 rounded-lg bg-success py-2.5 font-semibold text-white">Confirm</button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-xl font-bold">Teacher Salary Management</h1>
      <p className="mb-4 text-sm text-muted dark:text-slate-400">Total pending: <span className="font-bold text-ink dark:text-slate-100">{inr(pendingTotal)}</span> at ₹{payRate.toFixed(2)}/min</p>
      <div className="space-y-3">
        {teachers.map((t) => (
          <Link key={t.id} to={`/admin/salary/${t.id}`} className="flex items-center justify-between rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
            <div>
              <p className="font-semibold">{t.name}</p>
              <p className="text-sm text-muted dark:text-slate-400">
                {t.minutes === 0 ? 'No sessions' : `${t.minutes} min · ${inr(amountFor(t.minutes, payRate))}`}
              </p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${t.paid ? 'bg-green-100 dark:bg-green-900/40 text-success dark:text-green-400' : t.minutes === 0 ? 'bg-slate-100 dark:bg-slate-700 text-muted dark:text-slate-400' : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'}`}>
              {t.paid ? 'Paid' : t.minutes === 0 ? 'No sessions' : 'Pending'}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
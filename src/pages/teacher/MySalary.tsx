import { useEffect, useState } from 'react'
import { getSalary, getTeacher } from '../../services'
import { useApp } from '../../context/AppContext'
import { amountFor, inr, type SalaryRow } from '../../services/types'

export default function MySalary() {
  const { payRate, teacherId } = useApp()
  const [rows, setRows] = useState<SalaryRow[]>([])
  const [minutes, setMinutes] = useState(0)
  const [paid, setPaid] = useState(false)

  useEffect(() => {
    getSalary(teacherId || 'niraj').then(setRows)
    getTeacher(teacherId || 'niraj').then((t) => { setMinutes(t?.minutes ?? 0); setPaid(t?.paid ?? false) })
  }, [teacherId])

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">My Salary</h1>
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <p className="text-xs text-muted dark:text-slate-400">Earned</p>
          <p className="text-xl font-bold">{inr(amountFor(minutes, payRate))}</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <p className="text-xs text-muted dark:text-slate-400">Status</p>
          <p className="text-xl font-bold">{minutes === 0 ? 'No sessions' : paid ? 'Paid' : 'Pending'}</p>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-800 shadow-sm">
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
          <span className="font-semibold">Total ({minutes} min × ₹{payRate.toFixed(2)})</span>
          <span className="font-bold">{inr(amountFor(minutes, payRate))}</span>
        </div>
      </div>
    </div>
  )
}

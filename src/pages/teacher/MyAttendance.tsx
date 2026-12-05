import { useEffect, useState } from 'react'
import { getAttendance } from '../../services'
import { useApp } from '../../context/AppContext'
import type { AttendanceRow } from '../../services/types'

export default function MyAttendance() {
  const { teacherId } = useApp()
  const [rows, setRows] = useState<AttendanceRow[]>([])
  useEffect(() => { getAttendance(teacherId || 'niraj').then(setRows) }, [teacherId])

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">My Attendance</h1>
      <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-800 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-700 text-left text-muted dark:text-slate-400">
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Batch</th>
              <th className="px-4 py-3 font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={3} className="px-4 py-4 text-muted dark:text-slate-400">No sessions yet — scan the QR at your next class.</td></tr>
            )}
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-slate-100 dark:border-slate-700">
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3">{r.batch}</td>
                <td className="px-4 py-3">{r.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

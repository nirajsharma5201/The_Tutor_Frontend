import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAttendance, getTeachers } from '../../services'
import type { AttendanceRow, Teacher } from '../../services/types'

// Admin Attendance: list of teachers -> detail table.
// Detail shows Date, Batch, Time ONLY — no minutes column, no total row.
export default function Attendance() {
  const { id } = useParams()
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [rows, setRows] = useState<AttendanceRow[]>([])

  useEffect(() => { getTeachers().then(setTeachers) }, [])
  useEffect(() => { if (id) getAttendance(id).then(setRows) }, [id])

  if (id) {
    const teacher = teachers.find((t) => t.id === id)
    return (
      <div>
        <Link to="/admin/attendance" className="text-sm font-medium text-primary">← All teachers</Link>
        <h1 className="mt-2 text-xl font-bold">{teacher?.name ?? 'Teacher'} — Attendance</h1>
        <div className="mt-4 overflow-hidden rounded-2xl bg-white dark:bg-slate-800 shadow-sm">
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
                <tr><td colSpan={3} className="px-4 py-4 text-muted dark:text-slate-400">No sessions yet</td></tr>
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

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Teacher Attendance Record</h1>
      <div className="space-y-3">
        {teachers.map((t) => (
          <Link key={t.id} to={`/admin/attendance/${t.id}`} className="flex items-center justify-between rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
            <div>
              <p className="font-semibold">{t.name}</p>
              <p className="text-sm text-muted dark:text-slate-400">{t.attendance.length} session{t.attendance.length === 1 ? '' : 's'}</p>
            </div>
            <span className="text-muted dark:text-slate-400">›</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

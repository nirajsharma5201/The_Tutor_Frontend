import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getActiveSession, getTeacher } from '../../services'
import { useApp } from '../../context/AppContext'
import { amountFor, inr } from '../../services/types'

function fmtElapsed(startMs: number, now: number) {
  const s = Math.max(0, Math.floor((now - startMs) / 1000))
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

// Teacher Home. The main action is ONE blue button:
// "Scan QR to Check In & Start Lecture" (or Check Out when in class).
export default function TeacherDashboard() {
  const { payRate, userName, teacherId } = useApp()
  const [minutes, setMinutes] = useState(0)
  const [now, setNow] = useState(Date.now())
  const session = getActiveSession()
  const id = teacherId || 'niraj'

  useEffect(() => { getTeacher(id).then((t) => setMinutes(t?.minutes ?? 0)) }, [id])
  useEffect(() => {
    const id2 = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id2)
  }, [])

  const liveMinutes = session ? (now - session.checkInAt) / 60000 : 0
  const liveEarnings = liveMinutes * payRate

  return (
    <div>
      <h1 className="text-xl font-bold">Hi, {userName || 'Teacher'} 👋</h1>
      <p className="mb-4 text-sm text-muted dark:text-slate-400">Today · 27 Nov 2026</p>

      <div className="rounded-2xl bg-primary p-5 text-white shadow-sm">
        {session ? (
          <>
            <p className="text-sm opacity-80">● IN CLASS — {session.batch}</p>
            <p className="mt-1 text-4xl font-extrabold">{fmtElapsed(session.checkInAt, now)}</p>
            <p className="mt-1 text-sm">Live earnings: {inr(liveEarnings)}</p>
          </>
        ) : (
          <>
            <p className="text-sm opacity-80">Not checked in</p>
            <p className="mt-1 text-2xl font-bold">Ready for your next class?</p>
            <p className="mt-1 text-sm">Scan the centre QR to start the timer.</p>
          </>
        )}
        <Link to="/teacher/scan" className="mt-4 block rounded-lg bg-white dark:bg-slate-800 py-2.5 text-center font-semibold text-primary">
          {session ? 'Scan QR — Check Out & End Lecture' : 'Scan QR to Check In & Start Lecture'}
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <p className="text-xs text-muted dark:text-slate-400">Total minutes</p>
          <p className="text-xl font-bold">{minutes === 0 ? 'No sessions' : `${minutes} min`}</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <p className="text-xs text-muted dark:text-slate-400">Total earnings</p>
          <p className="text-xl font-bold">{inr(amountFor(minutes, payRate))}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
        <p className="font-semibold">Next batch</p>
        <p className="text-sm text-muted dark:text-slate-400">Class 10th · 27 Nov 2026 · 07:00 PM</p>
      </div>
    </div>
  )
}

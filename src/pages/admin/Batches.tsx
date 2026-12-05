import { useEffect, useState } from 'react'
import { assignBatch, getBatches, getTeachers } from '../../services'
import { useApp } from '../../context/AppContext'
import type { Batch } from '../../services/types'

const CLASSES = ['Class 8th', 'Class 9th', 'Class 10th']

export default function Batches() {
  const { showToast } = useApp()
  const [batches, setBatches] = useState<Batch[]>([])
  const [showForm, setShowForm] = useState(false)
  const [className, setClassName] = useState('Class 10th')
  const [date, setDate] = useState('2026-11-27')
  const [time, setTime] = useState('19:00')
  const [teacher, setTeacher] = useState('Niraj')
  const [teacherNames, setTeacherNames] = useState<string[]>(['Niraj'])

  useEffect(() => { getBatches().then(setBatches); getTeachers().then((ts) => setTeacherNames(ts.map((t) => t.name))) }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const created = await assignBatch({
      className,
      date: new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      time: new Date('2000-01-01T' + time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      teacher,
    })
    setBatches((prev) => [created, ...prev])
    setShowForm(false)
    showToast('Batch assigned successfully')
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Batches</h1>
        <button onClick={() => setShowForm(!showForm)} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white">
          + Assign a batch
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="mb-4 space-y-3 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <select value={className} onChange={(e) => setClassName(e.target.value)} className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm">
            {CLASSES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm" />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm" />
          <select value={teacher} onChange={(e) => setTeacher(e.target.value)} className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm">
            {teacherNames.map((t) => <option key={t}>{t}</option>)}
          </select>
          <button className="w-full rounded-lg bg-primary py-2 font-semibold text-white">Assign batch</button>
        </form>
      )}

      <div className="space-y-3">
        {batches.map((b) => (
          <div key={b.id} className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
            <p className="font-semibold">{b.className}</p>
            <p className="text-sm text-muted dark:text-slate-400">{b.date} · {b.time}</p>
            <p className="text-sm text-muted dark:text-slate-400">Teacher: {b.teacher}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

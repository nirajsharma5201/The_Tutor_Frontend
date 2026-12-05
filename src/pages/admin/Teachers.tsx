import { useEffect, useState } from 'react'
import { addTeacher, getTeachers } from '../../services'
import { useApp } from '../../context/AppContext'
import { amountFor, inr, type Teacher } from '../../services/types'

export default function Teachers() {
  const { payRate, showToast, refreshUnread } = useApp()
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [q, setQ] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [subject, setSubject] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const load = () => getTeachers().then(setTeachers)
  useEffect(() => { load() }, [])

  const list = teachers.filter((t) => t.name.toLowerCase().includes(q.toLowerCase()))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await addTeacher({ name, subject, phone, email, password })
    showToast(res.message)
    if (res.ok) {
      setName(''); setSubject(''); setPhone(''); setEmail(''); setPassword('')
      setShowForm(false)
      load()
      refreshUnread()
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-xl font-bold">Teachers</h1>
        <button onClick={() => setShowForm(!showForm)} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white">
          + Add Teacher
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="mb-4 space-y-3 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <p className="font-semibold">Add Teacher</p>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-primary" />
          <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-primary" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-primary" />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email ID"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-primary" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-primary" />
          <p className="text-xs text-muted dark:text-slate-400">
            The new teacher can log in at once with this Email ID and Password.
          </p>
          <button className="w-full rounded-lg bg-primary py-2 font-semibold text-white">Save teacher</button>
        </form>
      )}

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search teachers"
        className="mb-4 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none focus:border-primary" />
      <div className="space-y-3">
        {list.map((t) => (
          <div key={t.id} className="flex items-center justify-between rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
            <div>
              <p className="font-semibold">{t.name}</p>
              <p className="text-sm text-muted dark:text-slate-400">{t.email}</p>
              {t.subject && <p className="text-sm text-muted dark:text-slate-400">{t.subject}</p>}
              <p className="text-sm text-muted dark:text-slate-400">
                {t.minutes === 0 ? 'No sessions' : `${t.minutes} min · ${inr(amountFor(t.minutes, payRate))}`}
              </p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${t.paid ? 'bg-green-100 dark:bg-green-900/40 text-success dark:text-green-400' : t.minutes === 0 ? 'bg-slate-100 dark:bg-slate-700 text-muted dark:text-slate-400' : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'}`}>
              {t.paid ? 'Paid' : t.minutes === 0 ? 'No sessions' : 'Pending'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// DATA LAYER — all screens use ONLY these functions.
// Today they read the mock data in mockData.ts (demo data, resets on refresh).
// Later Devang replaces each function body with a fetch() to FastAPI
// (see api.ts). The screens do not need to change.
// ---------------------------------------------------------------------------
import { batches as initialBatches, notifications as initialNotifications, teachers as initialTeachers } from './mockData'
import type { Batch, NotificationItem, ScanSession, Teacher } from './types'
import { amountFor, PAY_RATE } from './types'

export { PAY_RATE }

/** The single centre QR value. Admin prints this QR from Settings.
 *  Every teacher scans this same QR to check in and to check out.
 *  Devang: store this value once on the server, do not create one per teacher. */
export const CENTRE_QR_VALUE = 'THE-TUTORS-CENTRE-QR-2026'

// In-memory store (demo only). A real backend + MySQL will replace this.
let teachersStore: Teacher[] = JSON.parse(JSON.stringify(initialTeachers))
let batchesStore: Batch[] = JSON.parse(JSON.stringify(initialBatches))
let notificationsStore: NotificationItem[] = JSON.parse(JSON.stringify(initialNotifications))
let activeSession: ScanSession | null = null
// Key: teacherId + date + batch — blocks a duplicate scan for the same class on the same day.
const scannedToday = new Set<string>()

// ---------------------------------------------------------------------------
// DEMO-ONLY LOGIN — for testing in VS Code only.
// These passwords live in this file so Niraj can test the app without a
// backend. They are NOT real passwords and must NEVER be shipped as the
// real login. The real login is POST /auth/login on Devang's FastAPI
// server, which checks the password on the server (salted hash in MySQL).
// Demo accounts: admin@thetutors.in / admin123,
// amit@thetutors.in / teacher123 (all other seeded teachers: teacher123).
// ---------------------------------------------------------------------------
const demoPasswords = new Map<string, string>([
  ['admin@thetutors.in', 'admin123'],
  ['amit@thetutors.in', 'teacher123'],
  ['simran@thetutors.in', 'teacher123'],
  ['devang@thetutors.in', 'teacher123'],
  ['yashwi@thetutors.in', 'teacher123'],
  ['navneet@thetutors.in', 'teacher123'],
  ['niraj@thetutors.in', 'teacher123'],
])

export interface LoginResult {
  ok: boolean
  role?: 'admin' | 'teacher'
  name?: string
  teacherId?: string
  message: string
}

export async function login(email: string, password: string): Promise<LoginResult> {
  await delay()
  const cleanEmail = email.trim().toLowerCase()
  if (cleanEmail === 'admin@thetutors.in') {
    if (password === demoPasswords.get(cleanEmail)) {
      return { ok: true, role: 'admin', name: 'Centre Admin', message: 'Logged in as Admin' }
    }
    return { ok: false, message: 'Wrong password for the admin account' }
  }
  const teacher = teachersStore.find((t) => t.email.toLowerCase() === cleanEmail)
  if (!teacher) return { ok: false, message: 'No teacher found with this email. Ask the Admin for your login.' }
  if (password !== demoPasswords.get(cleanEmail)) {
    return { ok: false, message: 'Wrong password. Ask the Admin for your password.' }
  }
  return { ok: true, role: 'teacher', name: teacher.name, teacherId: teacher.id, message: `Logged in as ${teacher.name}` }
}

/** Add a teacher (Admin only). The new teacher can log in at once
 *  with the Email ID + Password the Admin just set for them. */
export async function addTeacher(input: {
  name: string
  subject: string
  phone: string
  email: string
  password: string
}): Promise<{ ok: boolean; teacher?: Teacher; message: string }> {
  await delay()
  const cleanEmail = input.email.trim().toLowerCase()
  if (!input.name.trim() || !cleanEmail || !input.password) {
    return { ok: false, message: 'Full name, Email ID and Password are required' }
  }
  if (teachersStore.some((t) => t.email.toLowerCase() === cleanEmail)) {
    return { ok: false, message: 'A teacher with this Email ID already exists' }
  }
  const teacher: Teacher = {
    id: 't' + Date.now(),
    name: input.name.trim(),
    email: cleanEmail,
    subject: input.subject.trim(),
    phone: input.phone.trim(),
    minutes: 0,
    paid: false,
    attendance: [],
    salary: [],
  }
  teachersStore = [...teachersStore, teacher]
  demoPasswords.set(cleanEmail, input.password)
  notificationsStore = [
    { id: 'n' + Date.now(), audience: 'admin', title: 'New teacher added', body: `${teacher.name} was added by the Admin.`, time: 'Just now', read: false },
    ...notificationsStore,
  ]
  return { ok: true, teacher: JSON.parse(JSON.stringify(teacher)), message: `${teacher.name} added. They can log in with their Email ID and Password.` }
}

/** Remove a teacher (Admin only). The teacher is removed from the list,
 *  can no longer log in, and their attendance + salary records go with them.
 *  If they were checked in, that session is cleared too. */
export async function removeTeacher(teacherId: string): Promise<{ ok: boolean; message: string }> {
  await delay()
  const t = teachersStore.find((x) => x.id === teacherId)
  if (!t) return { ok: false, message: 'Teacher not found' }
  teachersStore = teachersStore.filter((x) => x.id !== teacherId)
  demoPasswords.delete(t.email.toLowerCase())
  if (activeSession && activeSession.teacherId === teacherId) activeSession = null
  notificationsStore = [
    { id: 'n' + Date.now(), audience: 'admin', title: 'Teacher removed', body: `${t.name} was removed by the Admin.`, time: 'Just now', read: false },
    ...notificationsStore,
  ]
  return { ok: true, message: `${t.name} removed` }
}

const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms))
const todayLabel = () => new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

export async function getTeachers(): Promise<Teacher[]> {
  await delay()
  return JSON.parse(JSON.stringify(teachersStore))
}

export async function getTeacher(id: string): Promise<Teacher | undefined> {
  await delay()
  const t = teachersStore.find((x) => x.id === id)
  return t ? JSON.parse(JSON.stringify(t)) : undefined
}

export async function getBatches(): Promise<Batch[]> {
  await delay()
  return JSON.parse(JSON.stringify(batchesStore))
}

export async function assignBatch(batch: Omit<Batch, 'id'>): Promise<Batch> {
  await delay()
  const created: Batch = { ...batch, id: 'b' + Date.now() }
  batchesStore = [created, ...batchesStore]
  // Only the teacher this batch is assigned to sees this notification.
  const assigned = teachersStore.find((t) => t.name === batch.teacher)
  notificationsStore = [
    { id: 'n' + Date.now(), audience: 'teacher', teacherId: assigned?.id, title: 'New batch assigned', body: `${batch.className} on ${batch.date}, ${batch.time} has been assigned to ${batch.teacher}.`, time: 'Just now', read: false },
    ...notificationsStore,
  ]
  return created
}

export async function getAttendance(id: string) {
  await delay()
  // Admin detail: Date, Batch, Time only — NO minutes column, NO total row.
  return teachersStore.find((t) => t.id === id)?.attendance ?? []
}

export async function getSalary(id: string) {
  await delay()
  return teachersStore.find((t) => t.id === id)?.salary ?? []
}

// ---------------------------------------------------------------------------
// NOTIFICATIONS — per-user, never "all for everyone".
// The real backend filters server-side (GET /notifications?user_id=...&role=...);
// audience + teacherId below is the frontend mock of that server filter.
// Admin sees audience 'admin' only. A teacher sees audience 'teacher' AND
// (no teacherId = all teachers, OR teacherId = their own id).
// ---------------------------------------------------------------------------
function isVisibleTo(n: NotificationItem, role: 'admin' | 'teacher', teacherId?: string): boolean {
  if (role === 'admin') return n.audience === 'admin'
  return n.audience === 'teacher' && (!n.teacherId || n.teacherId === teacherId)
}

export async function getNotifications(role: 'admin' | 'teacher', teacherId?: string): Promise<NotificationItem[]> {
  await delay()
  return JSON.parse(JSON.stringify(notificationsStore.filter((n) => isVisibleTo(n, role, teacherId))))
}

export async function getUnreadCount(role: 'admin' | 'teacher', teacherId?: string): Promise<number> {
  await delay()
  return notificationsStore.filter((n) => !n.read && isVisibleTo(n, role, teacherId)).length
}

/** Marks read ONLY the viewer's own notifications — never the other role's. */
export async function markAllNotificationsRead(role: 'admin' | 'teacher', teacherId?: string): Promise<void> {
  await delay()
  notificationsStore = notificationsStore.map((n) => (isVisibleTo(n, role, teacherId) ? { ...n, read: true } : n))
}

export async function payTeacher(teacherId: string): Promise<{ ok: boolean; message: string }> {
  await delay()
  const t = teachersStore.find((x) => x.id === teacherId)
  if (!t) return { ok: false, message: 'Teacher not found' }
  if (t.minutes === 0) return { ok: false, message: 'No sessions to pay for' }
  if (t.paid) return { ok: false, message: 'Salary already paid' }
  t.paid = true
  // Only the teacher who was paid sees this notification.
  notificationsStore = [
    { id: 'n' + Date.now(), audience: 'teacher', teacherId, title: 'Salary received', body: `Your salary of ₹${amountFor(t.minutes).toFixed(2)} has been marked paid.`, time: 'Just now', read: false },
    ...notificationsStore,
  ]
  return { ok: true, message: `Salary marked paid for ${t.name}` }
}

/**
 * scanQR — real in/out.
 * First scan = check-in (starts the timer). Second scan = check-out.
 * Minutes = check-out time minus check-in time (rounded to whole minutes).
 * A second check-in for the same class on the same day is blocked.
 * Returns { ok, checkedIn, minutes, message }.
 */
export async function scanQR(teacherId: string, batch: string): Promise<{ ok: boolean; checkedIn: boolean; minutes: number; message: string }> {
  await delay()
  const t = teachersStore.find((x) => x.id === teacherId)
  if (!t) return { ok: false, checkedIn: false, minutes: 0, message: 'Teacher not found' }

  // Check-out: a session is already running.
  if (activeSession && activeSession.teacherId === teacherId) {
    const elapsedMs = Date.now() - activeSession.checkInAt
    const minutes = Math.max(1, Math.round(elapsedMs / 60000))
    const date = todayLabel()
    const timeLabel = new Date(activeSession.checkInAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    t.minutes += minutes
    t.paid = false
    t.attendance.push({ date, batch: activeSession.batch, time: timeLabel })
    t.salary.push({ date, time: timeLabel, minutes })
    activeSession = null
    // Admin only: the teacher checked out. Check-in adds NO notification (avoid spam).
    notificationsStore = [
      { id: 'n' + Date.now(), audience: 'admin', title: 'Teacher checked out', body: `${t.name} checked out, ${minutes} min added (₹${amountFor(minutes).toFixed(2)}).`, time: 'Just now', read: false },
      ...notificationsStore,
    ]
    return { ok: true, checkedIn: false, minutes, message: `Checked out. ${minutes} min added (₹${amountFor(minutes).toFixed(2)})` }
  }

  // Check-in: block a duplicate scan for the same class on the same day.
  const key = `${teacherId}|${dateKey()}|${batch}`
  if (scannedToday.has(key)) {
    return { ok: false, checkedIn: false, minutes: 0, message: 'Already scanned for this class today' }
  }
  scannedToday.add(key)
  activeSession = { teacherId, batch, checkInAt: Date.now(), date: todayLabel() }
  return { ok: true, checkedIn: true, minutes: 0, message: `Checked in for ${batch}. Timer started.` }
}

export function getActiveSession(): ScanSession | null {
  return activeSession
}

/** Demo helper: pretend 55 minutes have passed, so Check out adds 55 min. */
export function fastForwardSession(minutes = 55) {
  if (activeSession) activeSession.checkInAt = Date.now() - minutes * 60000
}

function dateKey() {
  return new Date().toISOString().slice(0, 10)
}
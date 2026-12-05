// Shared types for The Tutor's.
// Default pay rate: Rs 1.25 per minute. The admin can change it in
// Admin > Settings — it is NOT locked. The live rate is stored in
// localStorage (key 'tutors-pay-rate') so it survives a refresh.
export const DEFAULT_PAY_RATE = 1.25
// Kept for compatibility with older imports. Do NOT use this as the
// live rate — use getPayRate() instead.
export const PAY_RATE = DEFAULT_PAY_RATE

const RATE_KEY = 'tutors-pay-rate'

let currentRate = DEFAULT_PAY_RATE

// Read the saved rate from localStorage on first load (browser only).
function loadSavedRate(): number {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return DEFAULT_PAY_RATE
  try {
    const saved = Number(localStorage.getItem(RATE_KEY))
    if (Number.isFinite(saved) && saved > 0) return saved
  } catch {
    // localStorage unavailable — fall back to the default.
  }
  return DEFAULT_PAY_RATE
}

currentRate = loadSavedRate()

export function getPayRate(): number {
  return currentRate
}

export function setPayRate(rate: number): void {
  if (!Number.isFinite(rate) || rate <= 0) return
  currentRate = rate
  try {
    localStorage.setItem(RATE_KEY, String(rate))
  } catch {
    // localStorage unavailable — the in-memory rate still applies.
  }
}

export interface AttendanceRow {
  date: string
  batch: string
  time: string
}

export interface SalaryRow {
  date: string
  time: string
  minutes: number
}

export interface Teacher {
  id: string
  name: string
  email: string
  subject?: string
  phone?: string
  minutes: number
  paid: boolean
  attendance: AttendanceRow[]
  salary: SalaryRow[]
}

export interface Batch {
  id: string
  className: string
  date: string
  time: string
  teacher: string
}

export interface NotificationItem {
  id: string
  title: string
  body: string
  time: string
  read?: boolean
  // Who this notification is for. The real backend filters by the
  // logged-in user (GET /notifications?user_id=...&role=...); this is
  // the frontend mock of that server-side filter.
  audience: 'admin' | 'teacher'
  // Only for a teacher notification meant for ONE teacher.
  // If missing, the notification is for ALL teachers (e.g. a reminder).
  teacherId?: string
}

export interface ScanSession {
  teacherId: string
  batch: string
  checkInAt: number // epoch ms
  date: string
}

export function amountFor(minutes: number, rate: number = getPayRate()): number {
  return Math.round(minutes * rate * 100) / 100
}

export function inr(n: number): string {
  return '₹' + n.toFixed(2)
}

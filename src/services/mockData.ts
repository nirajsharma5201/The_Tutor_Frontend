// ---------------------------------------------------------------------------
// DEMO DATA ONLY — this file is the dummy data for the frontend demo.
// It resets when the page is refreshed. Devang's FastAPI + MySQL backend
// will replace this file later. Do not treat these numbers as real records.
// Totals: Amit 150, Simran 165, Devang 50, Yashwi 120, Navneet 80, Niraj 0
// Total pending = 565 min x Rs 1.25 = Rs 706.25
// ---------------------------------------------------------------------------
import type { Batch, NotificationItem, Teacher } from './types'

export const teachers: Teacher[] = [
  {
    id: 'amit', name: 'Amit', email: 'amit@thetutors.in', minutes: 150, paid: false,
    attendance: [
      { date: '25 Nov 2026', batch: 'Class 10 Evening', time: '05:00 PM - 06:00 PM' },
      { date: '26 Nov 2026', batch: 'Class 10 Evening', time: '05:00 PM - 05:45 PM' },
      { date: '27 Nov 2026', batch: 'Class 9 Morning', time: '08:00 AM - 08:45 AM' },
    ],
    salary: [
      { date: '25 Nov 2026', time: '05:00 PM - 06:00 PM', minutes: 60 },
      { date: '26 Nov 2026', time: '05:00 PM - 05:45 PM', minutes: 45 },
      { date: '27 Nov 2026', time: '08:00 AM - 08:45 AM', minutes: 45 },
    ],
  },
  {
    id: 'simran', name: 'Simran', email: 'simran@thetutors.in', minutes: 165, paid: false,
    attendance: [
      { date: '25 Nov 2026', batch: 'Class 8 Morning', time: '08:00 AM - 09:00 AM' },
      { date: '26 Nov 2026', batch: 'Class 8 Morning', time: '08:00 AM - 08:55 AM' },
      { date: '27 Nov 2026', batch: 'Class 9 Evening', time: '06:00 PM - 06:50 PM' },
    ],
    salary: [
      { date: '25 Nov 2026', time: '08:00 AM - 09:00 AM', minutes: 60 },
      { date: '26 Nov 2026', time: '08:00 AM - 08:55 AM', minutes: 55 },
      { date: '27 Nov 2026', time: '06:00 PM - 06:50 PM', minutes: 50 },
    ],
  },
  {
    id: 'devang', name: 'Devang Vyas', email: 'devang@thetutors.in', minutes: 50, paid: false,
    attendance: [{ date: '26 Nov 2026', batch: 'Class 10 Morning', time: '09:00 AM - 09:50 AM' }],
    salary: [{ date: '26 Nov 2026', time: '09:00 AM - 09:50 AM', minutes: 50 }],
  },
  {
    id: 'yashwi', name: 'Yashwi', email: 'yashwi@thetutors.in', minutes: 120, paid: false,
    attendance: [
      { date: '25 Nov 2026', batch: 'Class 9 Morning', time: '08:00 AM - 09:00 AM' },
      { date: '27 Nov 2026', batch: 'Class 9 Morning', time: '08:00 AM - 09:00 AM' },
    ],
    salary: [
      { date: '25 Nov 2026', time: '08:00 AM - 09:00 AM', minutes: 60 },
      { date: '27 Nov 2026', time: '08:00 AM - 09:00 AM', minutes: 60 },
    ],
  },
  {
    id: 'navneet', name: 'Navneet', email: 'navneet@thetutors.in', minutes: 80, paid: false,
    attendance: [
      { date: '26 Nov 2026', batch: 'Class 8 Evening', time: '05:00 PM - 05:40 PM' },
      { date: '27 Nov 2026', batch: 'Class 8 Evening', time: '05:00 PM - 05:40 PM' },
    ],
    salary: [
      { date: '26 Nov 2026', time: '05:00 PM - 05:40 PM', minutes: 40 },
      { date: '27 Nov 2026', time: '05:00 PM - 05:40 PM', minutes: 40 },
    ],
  },
  {
    id: 'niraj', name: 'Niraj', email: 'niraj@thetutors.in', minutes: 0, paid: false,
    attendance: [],
    salary: [],
  },
]

export const batches: Batch[] = [
  { id: 'b1', className: 'Class 10th', date: '27 Nov 2026', time: '07:00 PM', teacher: 'Niraj' },
  { id: 'b2', className: 'Class 10 Evening', date: '27 Nov 2026', time: '05:00 PM', teacher: 'Amit' },
  { id: 'b3', className: 'Class 9 Morning', date: '27 Nov 2026', time: '08:00 AM', teacher: 'Yashwi' },
  { id: 'b4', className: 'Class 8 Morning', date: '27 Nov 2026', time: '08:00 AM', teacher: 'Simran' },
]

export const notifications: NotificationItem[] = [
  // Admin-only seed, so the Admin bell is not empty.
  { id: 'n0', audience: 'admin', title: 'Teacher checked in', body: 'Amit checked in for Class 10 Evening.', time: '27 Nov, 09:30 AM', read: false },
  // Teacher-only: Amit only.
  { id: 'n1', audience: 'teacher', teacherId: 'amit', title: 'Salary received', body: 'Your salary for this week has been marked paid.', time: '27 Nov, 10:00 AM', read: false },
  // Teacher-only: Niraj only (batch b1, Class 10th, is assigned to Niraj).
  { id: 'n2', audience: 'teacher', teacherId: 'niraj', title: 'New batch assigned', body: 'Class 10th on 27 Nov, 07:00 PM has been assigned to you.', time: '27 Nov, 09:00 AM', read: false },
  // All teachers (no teacherId).
  { id: 'n3', audience: 'teacher', title: 'Reminder', body: 'Scan the centre QR when you reach the class.', time: '26 Nov, 06:00 PM', read: false },
]

// ---------------------------------------------------------------------------
// API CONTRACT — for Devang (FastAPI backend) and Navneet (backend).
// This is the list the frontend will call once the backend is ready.
// For now every function in src/services/index.ts uses the mock data in
// mockData.ts. To connect the real backend, replace the body of each mock
// function with a fetch() call to the endpoint listed here.
// HOW TO CONNECT: change API_BASE_URL below to Devang's server URL,
// then swap one function at a time in src/services/index.ts.
// Full list: workspace/goals/the-tutor-s-hackathon-frontend/files/api-contract.md
// ---------------------------------------------------------------------------
export const API_BASE_URL = 'http://localhost:8000' // Devang's FastAPI server — change this when Devang gives you the real URL

export const ENDPOINTS = {
  login: 'POST /auth/login', // email + password -> { role: "admin" | "teacher", teacher_id?, name }
  getTeachers: 'GET /teachers',
  addTeacher: 'POST /teachers', // { name, subject, phone, email, password }
  removeTeacher: 'DELETE /teachers/{id}', // removes the teacher; call POST /salary/pay FIRST if salary is pending, so the payment is recorded before the teacher is removed. No new table or column needed.
  getBatches: 'GET /batches',
  assignBatch: 'POST /batches', // { date, time, class, teacher }
  getAttendance: 'GET /teachers/{id}/attendance', // Date, Batch, Time only — no minutes, no total
  getMyAttendance: 'GET /attendance/me', // teacher's own history: Date, Batch, Time, Minutes
  getSalary: 'GET /teachers/{id}/salary', // Date, Time, Minutes, total at Rs 1.25/min
  payTeacher: 'POST /salary/pay', // { teacher_id, amount } -> marks Paid, notifies teacher
  scanQR: 'POST /attendance/scan', // { teacher_id, qr_value } -> check-in / check-out, returns time + batch
  getNotifications: 'GET /notifications?user_id=...&role=...', // server filters by the LOGGED-IN user: Admin sees admin notifications only, a teacher sees only their own (+ all-teacher reminders). The mock in src/services/index.ts does the same with audience + teacherId on each notification.
  markNotificationsRead: 'POST /notifications/read', // { user_id, role } -> marks read ONLY that user's notifications, never anyone else's.
  getCentreQr: 'GET /settings/qr', // the ONE centre QR value (same for all teachers)
  updatePayRate: 'POST /settings/pay-rate', // { rate } — default Rs 1.25/min
} as const

// Example of how payTeacher will look once the backend is ready:
//   const res = await fetch(`${API_BASE_URL}/salary/pay`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ teacher_id: teacherId, amount }),
//   })
//   return res.json()
//
// Example of how login will look once the backend is ready:
//   const res = await fetch(`${API_BASE_URL}/auth/login`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ email, password }),
//   })
//   // The server checks the password (salted hash in MySQL) and
//   // returns { role: "admin" | "teacher", name, teacher_id }.
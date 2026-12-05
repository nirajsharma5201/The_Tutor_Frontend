# The Tutor's — Frontend (VS Code) — Version 1 Final

Tuition-center management web app for team **AsyncSquad** (SY IT, Bhavan's College, Mumbai).
Teachers scan the centre QR to check in and out. Pay = **Rs 1.25 per minute by default** — the admin can change the per-minute rate in Admin > Settings.
Admin sees attendance + salary and can press Pay.

**Your role: frontend (Niraj).** This folder is the full React frontend code, same-to-same as the final demo.
Open it in VS Code and run it — no Lovable needed.

Team: Niraj (Frontend), Devang Vyas + Navneet (Backend — FastAPI), Amit (Database — MySQL), Simran (UI/UX), Yashwi (Deployment).

## 5-Step Setup (simple English)

**Step 1 — Install Node.js (one time only)**
Go to https://nodejs.org, download the LTS version, install it. Then check it works:
```bash
node -v
npm -v
```
Both commands should print a version number. If they say "not found", restart VS Code after installing Node.js.

**Step 2 — Open this folder in VS Code**
VS Code → File → Open Folder → choose this folder (`the-tutors-frontend-v1-final`).

**Step 3 — Install the packages (first time only)**
Open the terminal in VS Code: Terminal → New Terminal. Then run:
```bash
npm install
```
Wait until it finishes. Do this only once, and again if `package.json` changes.

**Step 4 — Start the app**
In the same terminal, run:
```bash
npm run dev
```

**Step 5 — Open it in your browser**
Go to: http://localhost:5173

Log in with a demo account below. That is it — the app is running.

## How to log in (demo accounts — testing only)

Login is **Email ID + Password only**. There are no demo buttons and no "Create account" link.
These accounts work only in this VS Code version, for testing. They are **NOT real passwords** and must never be shipped as the real login. The real login will be checked on Devang's FastAPI server (passwords stored as salted hashes in MySQL).

| Who | Email | Password |
|---|---|---|
| Admin | admin@thetutors.in | admin123 |
| Teacher (Amit) | amit@thetutors.in | teacher123 |
| Any other seeded teacher | their `@thetutors.in` email | teacher123 |

Forgot your password? Click **"Forgot password?"** on the login page. In Version 1 the Admin resets it for you — there is no self-service reset.

## What is inside — 12 screens

Login, Admin Dashboard, Batches, Teachers, Teacher Attendance Record, Teacher Salary Management, Settings, Teacher Dashboard, Camera (QR Scan), My Attendance, My Salary, Notifications.

- **Admin:** exactly 4 dashboard cards (Batches, Teachers, Teacher Attendance Record, Teacher Salary Management), 4-tab bottom nav (Home, Batches, Teachers, Settings). Dashboard chart "Minutes taught — this month", total 565 min. Notifications bell (3 unread to start, "Mark all as read" clears it).
- **Admin Settings:** editable per-minute rate (default Rs 1.25/min, Save recalculates all salaries). **Centre QR code ONLY in Settings** (not on the Dashboard), with a **Download to Print** button. No footer text at the bottom of Settings.
- **Admin Teachers:** list + **+ Add Teacher** form (Full name, Subject, Phone, Email ID, Password). Saving adds the teacher at once, and the new teacher can log in with that Email ID and Password.
- **Attendance:** list of teachers → tap a teacher → detail with **Date, Batch, Time only** (no minutes column, no total row).
- **Salary:** list → detail with Date, Time, Minutes and total at Rs 1.25/min. Pay → Confirm → Paid, once only. The teacher gets a notification.
- **Teacher Home:** only the blue **"Scan QR to Check In & Start Lecture"** button. Check-out button: **"Scan QR — Check Out & End Lecture"**. No extra card on this screen.
- Light theme by default (background #F8FAFC, white cards, blue #2563EB, Inter font). Light/Dark toggle in the header and on Login; your choice is saved in localStorage. Logo is centred **only** on the Login page, and on the left in the header on all other pages.
- Toast messages disappear after 3 seconds.

## Camera note — read this

**Real camera is now implemented** with the `html5-qrcode` library (`src/pages/teacher/QRScan.tsx`). On the Camera screen, tap **"Scan QR to Check In & Start Lecture"** — your phone camera opens and reads the centre QR printed from Admin > Settings. Only that centre QR works: any other QR shows **"Wrong QR — scan the centre QR from the class"** and keeps scanning. The same QR checked in starts the lecture; scanning it again checks out and ends it (minutes = check-out time minus check-in time). Duplicate scan for the same class on the same day is blocked.

The **"Demo: simulate scan (no camera)"** button stays as a fallback for a laptop with no camera, and the demo **"fast-forward +55 min"** button is still there so you can test a full lecture quickly.

**How to test on your phone:**
1. Print the centre QR first: log in as Admin, go to **Settings**, use **Download to Print** on the centre QR.
2. In the project folder, run `npm run dev -- --host` (not just `npm run dev`).
3. Find your laptop's IP address (Windows: `ipconfig`, look for IPv4; Mac: `ifconfig` or System Settings > Wi-Fi). On your phone, on the **same Wi-Fi**, open `http://<laptop-IP>:5173`.
4. Log in as a teacher: `amit@thetutors.in` / `teacher123`.
5. Go to the Camera screen. Allow camera permission when the phone asks. First test a **wrong QR** (any other QR) — it should be rejected with the "Wrong QR" message. Then scan the **centre QR** to check in, then scan it again to check out.
6. If the camera does not open, the screen tells you to allow camera permission, use localhost/HTTPS, or use **Simulate scan** instead.

Backend note: the camera screen still calls the same `scanQR()` function in `src/services/index.ts` with the same centre QR value (`CENTRE_QR_VALUE`). When Devang connects the backend, only that function changes to call `POST /attendance/scan` — the screen does not change.

## How to change the API base URL (when Devang gives the backend URL)

1. Open `src/services/api.ts`.
2. Change this line to Devang's server address:
   ```ts
   export const API_BASE_URL = 'http://localhost:8000'
   ```
3. Then, one function at a time, replace the body of each function in `src/services/index.ts` (`login`, `getTeachers`, `getBatches`, `getAttendance`, `getSalary`, `payTeacher`, `scanQR`, `addTeacher`) with a `fetch()` call to the matching endpoint in `api.ts`. The screens do not need to change — they only call the functions in `src/services/index.ts`.

## Demo data — important

Demo data **resets when you refresh the page**. That is expected for now. It will stop resetting once Devang connects the FastAPI + MySQL backend (see `src/services/api.ts`).

| Teacher | Minutes | Amount |
|---|---|---|
| Amit | 150 | ₹187.50 |
| Simran | 165 | ₹206.25 |
| Devang | 50 | ₹62.50 |
| Yashwi | 120 | ₹150.00 |
| Navneet | 80 | ₹100.00 |
| Niraj | 0 | No sessions |
| **Total pending** | **565** | **₹706.25** |

## How to add a new screen (example)

1. Create the file, e.g. `src/pages/admin/Reports.tsx`, and write the screen as a React component (copy `Batches.tsx` — it is the simplest list screen).
2. In `src/App.tsx`, import it and add a `<Route>` under the `/admin` routes (or `/teacher` routes for a teacher screen).
3. If the screen needs data, add a function in `src/services/index.ts` first (like `getTeachers`), then call it from the screen. Never call `fetch()` directly from a screen.
4. Run `npm run dev` and open the page. If TypeScript shows an error, read the error line — it tells you the file and line number.

## Other commands

- `npm run build` — build for production (output in `dist/`). Run this before you share the code — if it passes with no errors, the code is ready.
- `npm run preview` — preview the production build.

## What changed vs the old code (27 Nov 2026)

- Login: demo buttons removed, "Create account" removed, Email + Password only, with real demo-account checking (admin123 / teacher123) and a Forgot password link.
- Admin Dashboard: added the "Minutes taught — this month" chart and the notifications bell.
- Admin Teachers: added the **+ Add Teacher** form; new teachers can log in at once.
- Admin Settings: real centre QR code (generated with the `qrcode` package) with Download to Print, QR only in Settings, no footer.
- Teacher Home: single blue check-in button with the final wording; scan screen wording updated; teacher screens now use the logged-in teacher, not a hard-coded name.
- Services: added `login()` and `addTeacher()`, notifications now have read/unread state, Batches loads the teacher list from the data layer.
- This README: new 5-step setup, camera note, and API connection steps.

## Stack

React 18 + Vite + TypeScript + Tailwind CSS + React Router 6

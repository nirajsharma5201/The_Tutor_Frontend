import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { login as loginWithPassword } from '../services'
import logoUrl from '../assets/logo.svg'

// Login: Email ID + Password ONLY.
// No Admin/Teacher demo buttons, no "New here? Create account".
// In this VS Code version the demo accounts are checked in
// src/services/index.ts (demo only — see README). In the final app
// Devang's FastAPI POST /auth/login checks the password on the server.
export default function Login() {
  const { login, showToast, theme, toggleTheme } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      showToast('Enter the email and password given by your admin')
      return
    }
    const res = await loginWithPassword(email, password)
    if (!res.ok || !res.role) {
      showToast(res.message)
      return
    }
    login(res.role, res.name ?? '', res.teacherId ?? '')
    showToast(res.message)
    navigate(res.role === 'admin' ? '/admin' : '/teacher')
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center bg-bg dark:bg-slate-900 px-6">
      <div className="mb-6 flex justify-end">
        <button
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm font-medium text-muted dark:text-slate-400"
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>
      {/* Logo centred ONLY on the Login page. On all other pages the
          logo is on the left in the header (see Layout.tsx). */}
      <div className="mb-8 flex flex-col items-center text-center">
        <img src={logoUrl} alt="The Tutor's logo" className="mb-3 h-16 w-16" />
        <p className="text-3xl font-extrabold text-ink dark:text-slate-100">The Tutor's</p>
        <p className="mt-1 text-sm text-muted dark:text-slate-400">Tuition Center Management</p>
      </div>

      <form onSubmit={submit} className="rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-sm">
        <label className="mb-1 block text-sm font-medium text-ink dark:text-slate-100">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@thetutors.in"
          className="mb-3 w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-primary"
        />
        <label className="mb-1 block text-sm font-medium text-ink dark:text-slate-100">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="mb-4 w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-primary"
        />
        <button type="submit" className="w-full rounded-lg bg-primary py-2.5 font-semibold text-white">
          Log in
        </button>
        <button
          type="button"
          onClick={() => showToast('Ask the Admin to reset your password. There is no self-service reset in Version 1.')}
          className="mt-3 w-full text-left text-sm font-medium text-primary"
        >
          Forgot password?
        </button>
        <p className="mt-3 text-xs text-muted dark:text-slate-400">
          Log in with the Email ID and Password given by your Admin. Teachers cannot create their own account.
        </p>
      </form>
    </div>
  )
}

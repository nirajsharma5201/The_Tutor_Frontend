import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getNotifications } from '../services'
import type { NotificationItem } from '../services/types'
import logoUrl from '../assets/logo.svg'

function NavItem({ to, label, icon }: { to: string; label: string; icon: string }) {
  return (
    <NavLink
      to={to}
      end={to.endsWith('/admin') || to.endsWith('/teacher')}
      className={({ isActive }) =>
        `flex flex-col items-center gap-1 py-2 text-xs font-medium ${isActive ? 'text-primary' : 'text-muted dark:text-slate-400'}`
      }
    >
      <span className="text-xl leading-none">{icon}</span>
      {label}
    </NavLink>
  )
}

export default function Layout({ tabs }: { tabs: { to: string; label: string; icon: string }[] }) {
  const { userName, role, teacherId, logout, toast, theme, toggleTheme, unreadCount, markAllRead, refreshUnread } = useApp()
  const navigate = useNavigate()
  const [showBell, setShowBell] = useState(false)
  const [items, setItems] = useState<NotificationItem[]>([])
  const bellRef = useRef<HTMLDivElement>(null)

  // Normal dropdown behaviour (like other websites): click anywhere
  // outside the bell panel, or press Escape, and it closes.
  useEffect(() => {
    if (!showBell) return
    const onDown = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setShowBell(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowBell(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [showBell])

  const openBell = async () => {
    if (!showBell && role) {
      setItems(await getNotifications(role, teacherId))
    }
    setShowBell(!showBell)
  }

  // Bell "Mark all as read": mark only this user's notifications, then reload the list.
  const onBellMarkAll = async () => {
    if (!role) return
    markAllRead()
    setItems(await getNotifications(role, teacherId))
  }

  useEffect(() => { refreshUnread() }, [refreshUnread])

  const onLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md lg:max-w-7xl flex-col bg-bg dark:bg-slate-900">
      {/* Header: logo on the LEFT on all pages after login.
          It is centred only on the Login page.
          Width only: on desktop (lg+) this container is full width.
          No sidebar, no other layout change. */}
      <header className="flex items-center justify-between bg-white dark:bg-slate-800 px-4 py-3 shadow-sm">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <img src={logoUrl} alt="The Tutor's logo" className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <p className="whitespace-nowrap text-base font-bold text-ink dark:text-slate-100 sm:text-lg">The Tutor's</p>
            <p className="whitespace-nowrap text-xs text-muted dark:text-slate-400">{role === 'admin' ? 'Admin' : 'Teacher'} · {userName || 'Demo'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div ref={bellRef} className="relative">
            <button
              onClick={openBell}
              aria-label="Notifications"
              className="relative whitespace-nowrap rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1.5 text-sm font-medium text-muted dark:text-slate-400"
            >
              🔔
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-danger text-[11px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            {showBell && (
              <div className="absolute right-0 top-11 z-20 w-72 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-lg">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Notifications</p>
                  <button onClick={onBellMarkAll} className="text-xs font-medium text-primary">Mark all as read</button>
                </div>
                <div className="mt-3 space-y-2">
                  {items.length === 0 && <p className="text-sm text-muted dark:text-slate-400">No notifications</p>}
                  {items.slice(0, 5).map((n) => (
                    <div key={n.id} className="rounded-lg bg-slate-50 dark:bg-slate-700 p-2.5">
                      <p className="text-sm font-semibold">{n.title}</p>
                      <p className="text-xs text-muted dark:text-slate-400">{n.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
            className="whitespace-nowrap rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1.5 text-sm font-medium text-muted dark:text-slate-400 sm:px-3"
          >
            {theme === 'dark' ? '☀️' : '🌙'} <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <button onClick={onLogout} className="whitespace-nowrap rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1.5 text-sm font-medium text-muted dark:text-slate-400 sm:px-3">
            Logout
          </button>
        </div>
      </header>

      {toast && (
        <div className="mx-4 mt-3 rounded-lg bg-ink px-4 py-2 text-sm text-white shadow dark:bg-slate-100 dark:text-slate-900">{toast}</div>
      )}

      <main className="flex-1 px-4 pb-24 pt-4 lg:px-8">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-1/2 grid w-full max-w-md -translate-x-1/2 grid-cols-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 lg:left-0 lg:max-w-none lg:translate-x-0">
        {tabs.map((t) => (
          <NavItem key={t.to} {...t} />
        ))}
      </nav>
    </div>
  )
}
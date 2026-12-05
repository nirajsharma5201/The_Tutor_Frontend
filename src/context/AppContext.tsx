import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { getPayRate, setPayRate as savePayRate } from '../services/types'
import { getUnreadCount, markAllNotificationsRead } from '../services'

export type Role = 'admin' | 'teacher' | null
export type Theme = 'light' | 'dark'

const THEME_KEY = 'tutors-theme'

function initialTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

interface AppState {
  role: Role
  userName: string
  teacherId: string
  toast: string | null
  payRate: number
  setPayRate: (rate: number) => void
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  login: (role: Exclude<Role, null>, name: string, teacherId?: string) => void
  logout: () => void
  showToast: (msg: string) => void
  unreadCount: number
  refreshUnread: () => void
  markAllRead: () => void
}

const Ctx = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>(null)
  const [userName, setUserName] = useState('')
  const [teacherId, setTeacherId] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [payRate, setPayRateState] = useState<number>(() => getPayRate())
  const [theme, setThemeState] = useState<Theme>(() => initialTheme())
  const [unreadCount, setUnreadCount] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Theme: default Light. Persists in localStorage, and toggles the
  // `dark` class on <html> so Tailwind's `dark:` variants apply.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // localStorage unavailable — theme still applies for this session.
    }
  }, [theme])

  // Unread badge: only THIS user's notifications count. When nobody is
  // logged in (role null) the count is 0. login() passes the new role/id
  // explicitly because state has not updated yet when it calls this.
  const refreshUnread = useCallback((r: Role = role, id: string = teacherId) => {
    if (!r) { setUnreadCount(0); return }
    getUnreadCount(r, id).then(setUnreadCount)
  }, [role, teacherId])

  // Unread badge on login: Admin starts with 1, a teacher with 2.
  useEffect(() => { refreshUnread() }, [refreshUnread])

  const setTheme = useCallback((t: Theme) => setThemeState(t), [])
  const toggleTheme = useCallback(() => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')), [])

  // Toasts auto-hide after 3 seconds.
  const showToast = useCallback((msg: string) => {
    setToast(msg)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 3000)
  }, [])

  // Updates the shared rate store + localStorage + state, so every
  // screen that uses payRate re-renders with the new amounts.
  const setPayRate = useCallback((rate: number) => {
    if (!Number.isFinite(rate) || rate <= 0) return
    savePayRate(rate)
    setPayRateState(rate)
  }, [])

  const login = useCallback((r: Exclude<Role, null>, name: string, id = '') => {
    setRole(r)
    setUserName(name)
    setTeacherId(id)
    refreshUnread(r, id)
  }, [refreshUnread])

  const logout = useCallback(() => {
    setRole(null)
    setUserName('')
    setTeacherId('')
    setUnreadCount(0)
  }, [])

  // Marks read ONLY the logged-in user's own notifications.
  const markAllRead = useCallback((r: Role = role, id: string = teacherId) => {
    if (!r) return
    markAllNotificationsRead(r, id).then(() => setUnreadCount(0))
  }, [role, teacherId])

  return (
    <Ctx.Provider value={{ role, userName, teacherId, toast, payRate, setPayRate, theme, setTheme, toggleTheme, login, logout, showToast, unreadCount, refreshUnread, markAllRead }}>
      {children}
    </Ctx.Provider>
  )
}

export function useApp() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

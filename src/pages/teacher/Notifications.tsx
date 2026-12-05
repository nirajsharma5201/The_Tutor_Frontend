import { useEffect, useState } from 'react'
import { getNotifications, markAllNotificationsRead } from '../../services'
import { useApp } from '../../context/AppContext'
import type { NotificationItem } from '../../services/types'

export default function Notifications() {
  const { role, teacherId, markAllRead, refreshUnread } = useApp()
  const [items, setItems] = useState<NotificationItem[]>([])
  // Only the logged-in teacher's own notifications — never the Admin's or another teacher's.
  useEffect(() => {
    if (!role) return
    getNotifications(role, teacherId).then(setItems)
  }, [role, teacherId])
  const onMarkAll = async () => {
    if (!role) return
    await markAllNotificationsRead(role, teacherId)
    markAllRead()
    refreshUnread()
    setItems(await getNotifications(role, teacherId))
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-xl font-bold">Notifications</h1><button onClick={onMarkAll} className="text-sm font-medium text-primary">Mark all as read</button></div>
      <div className="space-y-3">
        {items.map((n) => (
          <div key={n.id} className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
            <p className="font-semibold">🔔 {n.title}</p>
            <p className="mt-1 text-sm text-muted dark:text-slate-400">{n.body}</p>
            <p className="mt-1 text-xs text-muted dark:text-slate-400">{n.time}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { useApp } from './context/AppContext'
import Login from './pages/Login'
import AdminDashboard from './pages/admin/Dashboard'
import Batches from './pages/admin/Batches'
import Teachers from './pages/admin/Teachers'
import Attendance from './pages/admin/Attendance'
import Salary from './pages/admin/Salary'
import Settings from './pages/admin/Settings'
import TeacherDashboard from './pages/teacher/Dashboard'
import QRScan from './pages/teacher/QRScan'
import MyAttendance from './pages/teacher/MyAttendance'
import MySalary from './pages/teacher/MySalary'
import Notifications from './pages/teacher/Notifications'

const adminTabs = [
  { to: '/admin', label: 'Home', icon: '🏠' },
  { to: '/admin/batches', label: 'Batches', icon: '📚' },
  { to: '/admin/teachers', label: 'Teachers', icon: '👩‍🏫' },
  { to: '/admin/settings', label: 'Settings', icon: '⚙️' },
]

const teacherTabs = [
  { to: '/teacher', label: 'Home', icon: '🏠' },
  { to: '/teacher/attendance', label: 'Attendance', icon: '🗓️' },
  { to: '/teacher/salary', label: 'Salary', icon: '💰' },
  { to: '/teacher/notifications', label: 'Alerts', icon: '🔔' },
]

export default function App() {
  const { role } = useApp()

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/admin" element={role === 'admin' ? <Layout tabs={adminTabs} /> : <Navigate to="/" replace />}>
        <Route index element={<AdminDashboard />} />
        <Route path="batches" element={<Batches />} />
        <Route path="teachers" element={<Teachers />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="attendance/:id" element={<Attendance />} />
        <Route path="salary" element={<Salary />} />
        <Route path="salary/:id" element={<Salary />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="/teacher" element={role === 'teacher' ? <Layout tabs={teacherTabs} /> : <Navigate to="/" replace />}>
        <Route index element={<TeacherDashboard />} />
        <Route path="scan" element={<QRScan />} />
        <Route path="attendance" element={<MyAttendance />} />
        <Route path="salary" element={<MySalary />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

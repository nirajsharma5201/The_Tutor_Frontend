import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { useApp } from '../../context/AppContext'
import { CENTRE_QR_VALUE } from '../../services'

// Admin Settings ONLY — this is the one place the Centre QR lives.
// It is NOT on the Dashboard. The Admin prints it and puts it up at the
// centre; teachers scan it with their Camera to check in and out.
// No footer text at the bottom of this page.
export default function Settings() {
  const { payRate, setPayRate, showToast, theme, toggleTheme } = useApp()
  const [rateInput, setRateInput] = useState(String(payRate))
  const [qrUrl, setQrUrl] = useState('')

  useEffect(() => {
    QRCode.toDataURL(CENTRE_QR_VALUE, { width: 256, margin: 1 })
      .then(setQrUrl)
      .catch(() => setQrUrl(''))
  }, [])

  const saveRate = () => {
    const rate = Number(rateInput)
    if (!Number.isFinite(rate) || rate <= 0) {
      showToast('Enter a valid pay rate greater than 0')
      return
    }
    setPayRate(rate)
    showToast(`Pay rate updated to ₹${rate} per minute. All salaries recalculated.`)
  }

  const downloadQr = () => {
    if (!qrUrl) return
    const a = document.createElement('a')
    a.href = qrUrl
    a.download = 'the-tutors-centre-qr.png'
    a.click()
    showToast('Centre QR downloaded. Print it and put it up at the centre.')
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Settings</h1>
      <div className="space-y-3">
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <p className="font-semibold">Centre</p>
          <p className="text-sm text-muted dark:text-slate-400">The Tutor's — Tuition Center</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <p className="font-semibold">Pay rate</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-lg font-bold">₹{payRate.toFixed(2)}</span>
            <span className="text-sm text-muted dark:text-slate-400">per minute</span>
          </div>
          <label className="mt-3 block text-sm font-medium text-ink dark:text-slate-100">Pay rate (₹ per minute)</label>
          <input
            type="number"
            value={rateInput}
            onChange={(e) => setRateInput(e.target.value)}
            step={0.05}
            min={0.1}
            className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <button onClick={saveRate} className="mt-3 w-full rounded-lg bg-primary py-2.5 font-semibold text-white">
            Save pay rate
          </button>
          <p className="mt-2 text-xs text-muted dark:text-slate-400">Default ₹1.25/min. Change it anytime — Dashboard, Salary, Teacher Salary and live earnings update automatically.</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <p className="font-semibold">Theme</p>
          <p className="text-sm text-muted dark:text-slate-400">Light is the default. Switch to Dark anytime — it works on every screen.</p>
          <button onClick={toggleTheme} className="mt-3 w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2.5 font-semibold">
            {theme === 'dark' ? '☀️ Switch to Light mode' : '🌙 Switch to Dark mode'}
          </button>
          <p className="mt-2 text-xs text-muted dark:text-slate-400">Current theme: {theme === 'dark' ? 'Dark' : 'Light'} (saved on this device)</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <p className="font-semibold">Centre QR</p>
          {qrUrl ? (
            <img src={qrUrl} alt="Centre QR code" className="mt-3 h-40 w-40 rounded-lg border border-slate-200 dark:border-slate-700" />
          ) : (
            <div className="mt-3 flex h-40 w-40 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 text-sm text-muted dark:text-slate-400">
              Loading QR…
            </div>
          )}
          <p className="mt-2 text-sm text-muted dark:text-slate-400">
            Teachers scan this QR at the centre to check in and out. One QR for the whole centre.
          </p>
          <button onClick={downloadQr} className="mt-3 w-full rounded-lg bg-primary py-2.5 font-semibold text-white">
            Download to Print
          </button>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
          <p className="font-semibold">Admin</p>
          <p className="text-sm text-muted dark:text-slate-400">Centre Admin</p>
        </div>
      </div>
    </div>
  )
}

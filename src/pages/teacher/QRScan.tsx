import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { CENTRE_QR_VALUE, fastForwardSession, getActiveSession, scanQR } from '../../services'
import { useApp } from '../../context/AppContext'

// Camera scan screen — REAL camera scan (html5-qrcode).
// Teacher opens the camera, points it at the centre QR printed from
// Admin > Settings, and the scan checks in / out. Only the centre QR
// works: any other QR shows "Wrong QR" and keeps scanning, so a photo
// of a random QR cannot start a lecture.
// The "Simulate scan" button stays as a fallback for a laptop with no
// camera. Camera needs localhost or HTTPS — on a phone, run
// `npm run dev -- --host` and open http://<laptop-IP>:5173.
export default function QRScan() {
  const { showToast, teacherId } = useApp()
  const [, setTick] = useState(0)
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const runningRef = useRef(false)
  const handledRef = useRef(false)
  const session = getActiveSession()
  const id = teacherId || 'niraj'

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  // Stop the camera when leaving this screen.
  useEffect(() => {
    return () => {
      const scanner = scannerRef.current
      if (scanner && runningRef.current) {
        runningRef.current = false
        scanner.stop().catch(() => {})
      }
    }
  }, [])

  const doScan = async () => {
    const res = await scanQR(id, 'Class 10th')
    showToast(res.message)
    setTick((t) => t + 1)
  }

  const stopCamera = async () => {
    const scanner = scannerRef.current
    if (scanner && runningRef.current) {
      runningRef.current = false
      try {
        await scanner.stop()
      } catch {
        // Already stopped — ignore.
      }
    }
    setCameraOn(false)
  }

  const startCamera = async () => {
    setCameraError('')
    handledRef.current = false
    try {
      const scanner = new Html5Qrcode('qr-reader')
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          // One scan only — the callback fires on every frame.
          if (handledRef.current) return
          if (decodedText !== CENTRE_QR_VALUE) {
            showToast('Wrong QR — scan the centre QR from the class')
            return
          }
          handledRef.current = true
          await stopCamera()
          await doScan()
        },
        () => {},
      )
      runningRef.current = true
      setCameraOn(true)
    } catch {
      setCameraError('Camera did not open. Allow camera permission, use localhost or HTTPS, or use Simulate scan below.')
      setCameraOn(false)
    }
  }

  const elapsed = session ? Math.floor((Date.now() - session.checkInAt) / 1000) : 0
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Camera</h1>
      <div className="rounded-2xl bg-white dark:bg-slate-800 p-6 text-center shadow-sm">
        {/* html5-qrcode owns this div — keep it always mounted, no children inside. */}
        <div id="qr-reader" className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl" />
        {!cameraOn && (
          <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600">
            <span className="text-6xl">📷</span>
          </div>
        )}
        <p className="mt-3 text-sm text-muted dark:text-slate-400">Point the camera at the centre QR code</p>
        {cameraError && <p className="mt-2 text-sm text-red-600">{cameraError}</p>}
        {session && (
          <p className="mt-3 text-2xl font-bold text-success dark:text-green-400">● IN CLASS {mm}:{ss}</p>
        )}
        {cameraOn ? (
          <button onClick={stopCamera} className="mt-4 w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2.5 font-semibold">
            Stop camera
          </button>
        ) : (
          <button onClick={startCamera} className="mt-4 w-full rounded-lg bg-primary py-2.5 font-semibold text-white">
            {session ? 'Scan QR — Check Out & End Lecture' : 'Scan QR to Check In & Start Lecture'}
          </button>
        )}
        <button onClick={doScan} className="mt-2 w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2 text-sm font-medium text-muted dark:text-slate-400">
          Demo: simulate scan (no camera)
        </button>
        <p className="mt-2 text-xs text-muted dark:text-slate-400">
          Only the centre QR works. Any other QR is rejected.
        </p>
        {session && (
          <button
            onClick={() => { fastForwardSession(55); showToast('Demo: fast-forwarded 55 minutes') }}
            className="mt-2 w-full rounded-lg border border-slate-200 dark:border-slate-700 py-2 text-sm font-medium text-muted dark:text-slate-400"
          >
            Demo: fast-forward +55 min, then Check out
          </button>
        )}
      </div>
    </div>
  )
}

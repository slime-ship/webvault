import { useEffect, useState } from 'react'
import Logo from './Logo'

function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Don't show if the user dismissed it before
    if (localStorage.getItem('wv-install-dismissed')) return

    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      // Show the banner after a small delay
      setTimeout(() => setVisible(true), 3000)
    }

    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setVisible(false)
    }
    setDeferredPrompt(null)
  }

  const handleDismiss = () => {
    localStorage.setItem('wv-install-dismissed', '1')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-2xl md:left-auto md:right-6">
      <div className="flex items-start gap-3">
        <Logo size={44} />

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white">
            Install WebVault
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Add WebVault to your home screen for faster access and offline browsing.
          </p>

          <div className="mt-3 flex gap-2">
            <button
              onClick={handleInstall}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              Install
            </button>
            <button
              onClick={handleDismiss}
              className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
            >
              Not now
            </button>
          </div>
        </div>

        <button
          onClick={handleDismiss}
          className="text-slate-500 hover:text-white"
          aria-label="Close"
        >
          ✕
        </button>
      </div>
    </div>
  )
}

export default InstallPrompt
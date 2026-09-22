import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary'

// ─────────────────────────────────────────────
// SERVICE WORKER REGISTRATION
// ─────────────────────────────────────────────
// Safe PWA registration:
//   - Updates checked once per hour
//   - No forced reload mid-session
//   - Errors are logged, never thrown
// ─────────────────────────────────────────────
registerSW({
  immediate: true,

  onRegisteredSW(swUrl, registration) {
    console.log('[PWA] Service worker registered:', swUrl)

    // Check for updates every hour (not every 30s like before)
    if (registration) {
      setInterval(() => {
        registration.update()
      }, 60 * 60 * 1000)
    }
  },

  onRegisterError(error) {
    console.error('[PWA] Registration failed:', error)
  },

  onNeedRefresh() {
    console.log('[PWA] New version available — will apply on next reload')
  },

  onOfflineReady() {
    console.log('[PWA] App ready for offline use')
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
)

// Hide the HTML splash once React has mounted
requestAnimationFrame(() => {
  const splash = document.getElementById('wv-splash')
  if (splash) {
    splash.classList.add('wv-hide')
    setTimeout(() => splash.remove(), 500)
  }
})

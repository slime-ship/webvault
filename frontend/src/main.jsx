import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.jsx'

// Register the service worker
registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('New version available — refresh to update.')
  },
  onOfflineReady() {
    console.log('WebVault is ready for offline use.')
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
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
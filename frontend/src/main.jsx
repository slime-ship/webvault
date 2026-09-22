import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary'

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

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { hydrate } from './utils/api.js'

// Load saved data from the server first (fast; skipped if the server is off)
hydrate().finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
  // Show the logo screen for about 1.3 seconds in total, then fade it out
  const splash = document.getElementById('splash')
  setTimeout(() => {
    splash?.classList.add('hide')
    try { sessionStorage.setItem('morphiq-seen', '1') } catch { /* ignore */ }
    setTimeout(() => splash?.remove(), 600)
  }, Math.max(0, 1700 - performance.now()))
})
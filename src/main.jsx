import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { startAnalytics } from './utils/analytics'
import { startComeBack } from './utils/comeBack'

startAnalytics()
startComeBack()

// A hint for anyone poking around in the developer console.
console.info('%c👀 Psst… try the Konami code: ↑ ↑ ↓ ↓ ← → ← → B A (on a phone, tap the RM logo 7 times)', 'color:#8b5cf6;font-weight:bold');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

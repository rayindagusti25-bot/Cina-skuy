import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from '@sentry/react'
import { triggerSentryTest } from './sentry'
import './index.css'
import App from './App.jsx'

const fallback = (
  <main style={{ padding: 24, textAlign: 'center' }}>
    <h1>Halaman gagal dimuat</h1>
    <p>Muat ulang halaman untuk mencoba lagi.</p>
  </main>
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary fallback={fallback}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)

triggerSentryTest()

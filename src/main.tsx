import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// App instalable y usable sin conexión (solo en producción, para no interferir con el servidor de desarrollo).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`))
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// La pantalla de carga de index.html se va cuando la app ya está pintada (y el pájaro ha aterrizado).
requestAnimationFrame(() => (window as Window & { vnSplashDone?: () => void }).vnSplashDone?.())

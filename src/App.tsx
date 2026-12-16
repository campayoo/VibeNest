import { lazy, Suspense, useEffect, useMemo } from 'react'
import Backdrop from './components/Backdrop'
import Crashed from './components/Crashed'
import ConsentGate from './components/legal/ConsentGate'
import ErrorBoundary from './components/ErrorBoundary'
import { I18nProvider } from './lib/I18nProvider'
import { parseHash } from './lib/rooms'
import { track } from './lib/track'
import { useHashRoute } from './lib/useHashRoute'
import { isProfileRoute, isWorldRoute, useProfile, useRecent } from './lib/useProfile'
import Home from './pages/Home'
import Landing from './pages/Landing'
import './sync/auth' // escucha la sesión (y el regreso del enlace mágico) desde el arranque
import './lib/colorScheme' // aplica el modo claro/oscuro elegido en otro dispositivo de tu cuenta

// Pantallas grandes en trozos aparte: la portada y «Tus viajes» cargan primero y rápido.
const Lobby = lazy(() => import('./pages/Lobby'))
const Planner = lazy(() => import('./pages/Planner'))
const Profile = lazy(() => import('./pages/Profile'))
const World = lazy(() => import('./pages/World'))

/**
 * Decide la pantalla según el hash: #/perfil es tu perfil, #/mundo (o el antiguo #/yo) «Mi mundo», #/planificar/DESTINO crea un viaje desde una guía,
 * #/sala/CODIGO un viaje y el resto el inicio.
 * Con perfil, un enlace de viaje lo abre directamente; sin perfil, abre el acceso con el código ya puesto.
 * El inicio es «Tus viajes» si ya tienes alguno en este dispositivo; si no, la portada para empezar.
 */
function Router() {
  const hash = useHashRoute()
  const code = useMemo(() => parseHash(hash), [hash])
  // Perfil y viajes al día: si llegan de tu cuenta (otro dispositivo), el inicio cambia solo.
  const me = useProfile()
  const recent = useRecent()
  // Una visita anónima por pantalla (sin códigos de viaje: ver lib/track.ts).
  const screen = hash.replace(/\/(sala|join)\/[^/?#]+/i, '/$1')
  useEffect(() => track('view'), [screen])
  if (isProfileRoute(hash)) return <Profile />
  if (isWorldRoute(hash)) return <World />
  const planner = hash.match(/^#\/planificar\/([a-z0-9-]+)/)
  if (planner) return <Planner key={planner[1]} destId={planner[1]} />
  if (code && me) return <Lobby key={code} code={code} me={me} />
  return me && !code && recent.length > 0 ? <Home me={me} /> : <Landing invite={code} />
}

export default function App() {
  return (
    <I18nProvider>
      <Backdrop>
        <ErrorBoundary fallback={(retry) => <Crashed retry={retry} />}>
          <Suspense fallback={<div className="grid min-h-[60svh] place-items-center"><img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-12 w-12 animate-pulse" /></div>}>
            <Router />
          </Suspense>
          <ConsentGate />
        </ErrorBoundary>
      </Backdrop>
    </I18nProvider>
  )
}

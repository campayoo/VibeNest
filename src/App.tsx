import { useMemo } from 'react'
import Backdrop from './components/Backdrop'
import { I18nProvider } from './lib/I18nProvider'
import { loadProfile, parseHash } from './lib/rooms'
import { useHashRoute } from './lib/useHashRoute'
import Landing from './pages/Landing'
import Lobby from './pages/Lobby'

/**
 * Decide la pantalla según el hash.
 * Con perfil, un enlace de viaje lo abre directamente; sin perfil, abre el acceso con el código ya puesto.
 */
function Router() {
  const hash = useHashRoute()
  const code = useMemo(() => parseHash(hash), [hash])
  const me = loadProfile() // el router solo se re-renderiza al cambiar de ruta
  return code && me ? <Lobby key={code} code={code} me={me} /> : <Landing invite={code} />
}

export default function App() {
  return (
    <I18nProvider>
      <Backdrop>
        <Router />
      </Backdrop>
    </I18nProvider>
  )
}

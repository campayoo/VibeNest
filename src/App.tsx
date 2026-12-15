import { useMemo } from 'react'
import Backdrop from './components/Backdrop'
import { I18nProvider } from './lib/I18nProvider'
import { joinRoom, loadProfile, parseHash } from './lib/rooms'
import { useHashRoute } from './lib/useHashRoute'
import Landing from './pages/Landing'
import Lobby from './pages/Lobby'

/**
 * Decide la pantalla según el hash.
 * Con perfil, un enlace de sala une directamente; sin perfil, abre el acceso con la invitación.
 */
function Router() {
  const hash = useHashRoute()
  const invite = useMemo(() => parseHash(hash), [hash])
  const room = useMemo(() => {
    const me = loadProfile()
    return invite && me ? joinRoom(invite.code, me, invite) : null
  }, [invite])
  return room ? <Lobby key={room.code} initial={room} /> : <Landing invite={invite} />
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

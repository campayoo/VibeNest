import { ArrowLeft, Check, Images, Paintbrush, Pin, Settings2, Share2 } from 'lucide-react'
import { cx } from '../../lib/cx'
import type { RoomDecor } from '../../lib/decor'
import { useI18n, type TKey } from '../../lib/i18n'
import { useRoomScene } from '../../lib/roomScene'
import { displayName, tripPlace, type Room } from '../../lib/rooms'
import { useTripDates } from '../../lib/useTripDates'
import type { RoomAction } from '../../three/furniture/specs'
import ScenePanel from '../ScenePanel'
import { Avatar } from '../ui'
import { useInvite } from './useInvite'

/**
 * Lo que se puede hacer desde la casa, también como botones (en el móvil los objetos son pequeños).
 * Solo lo que no tiene otro sitio: Plan, Dinero y Maleta están en el menú del viaje, deslizar en el Plan,
 * invitar en el botón de compartir, la ruta justo debajo y las camas al tocarlas o al decorar.
 */
export type HouseAction = RoomAction | 'invite' | 'decorate' | 'board' | 'album' | 'swipe'
const DOCK: Array<[HouseAction, typeof Pin, TKey]> = [['board', Pin, 'tb_open'], ['album', Images, 'dock_album']]

/** Botón redondo flotante (sin `display`: cada uso pone el suyo). */
const ROUND = 'h-11 w-11 shrink-0 place-items-center rounded-full bg-surface/90 text-ink shadow-sm backdrop-blur transition hover:bg-surface'

interface Props {
  room: Room
  decor?: RoomDecor
  board: string[]
  onAction: (a: HouseAction) => void
  onSettings: () => void
}

/**
 * Inicio de un viaje: su casa 3D a lo grande. Cada objeto abre una parte del viaje (la maleta el
 * equipaje, la hucha el dinero, la pizarra el tablero del plan…) y debajo van los mismos accesos como botones.
 * Encima, el nombre del viaje, fechas, grupo, compartir y ajustes.
 */
export default function HouseHero({ room, decor, board, onAction, onSettings }: Props) {
  const { t } = useI18n()
  const dates = useTripDates()
  const { invite, copied } = useInvite(room)
  const { trip } = room
  const { layout, shell, form } = useRoomScene(trip, room.mode, decor)
  const dest = trip.destination
  const name = displayName(room.name, room.code, tripPlace(trip), t('newTrip'))
  const act = (a: HouseAction) => (a === 'invite' ? void invite() : onAction(a))

  return (
    <section className="relative -mx-4 overflow-hidden bg-gradient-to-b from-trip/20 via-page to-page sm:mx-0 sm:rounded-3xl sm:ring-1 sm:ring-line">
      {/* La escena ocupa todo; cabecera y botones flotan encima sin tapar el centro de la habitación. */}
      <ScenePanel interactive mode={room.mode} travelers={trip.travelers} onAction={(a) => act(a === 'plan' ? 'board' : a)} board={board} place={dest}
        layout={layout} shell={shell} form={form} hint={false} margin={0.9}
        className="h-[58svh] min-h-[23rem] w-full rounded-none! border-0! bg-transparent! shadow-none! lg:h-[36rem]" />

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start gap-3 p-3 sm:p-4">
        {/* En el móvil la salida a «Viajes» ya está en la barra inferior: aquí solo en el ordenador. */}
        <a href="#/" className={cx(ROUND, 'pointer-events-auto hidden lg:grid')} aria-label={t('allTrips')} title={t('allTrips')}><ArrowLeft className="h-5 w-5" /></a>
        <div className="min-w-0 flex-1 pt-0.5">
          <h1 className="truncate font-display text-2xl leading-tight font-semibold text-ink sm:text-3xl">{name}</h1>
          {/* Si el viaje se llama como la ciudad, no se repite: solo bandera y fechas. */}
          <p className="truncate text-sm text-ink-2">{dest ? `${dest.flag} ${name === dest.city ? '' : `${dest.city} · `}` : ''}{dates(trip)}</p>
        </div>
        <button type="button" onClick={(e) => void invite(e.currentTarget)} className={cx(ROUND, 'pointer-events-auto grid')} aria-label={t('copyLink')} title={copied ? t('copied') : t('copyLink')}>
          {copied ? <Check className="h-5 w-5" /> : <Share2 className="h-5 w-5" />}
        </button>
        <button type="button" onClick={onSettings} className={cx(ROUND, 'pointer-events-auto grid')} aria-label={t('settings')} title={t('settings')}>
          <Settings2 className="h-5 w-5" />
        </button>
      </header>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 space-y-2 p-3 sm:p-4">
        <div className="flex items-end justify-between gap-2">
          <span className="rounded-full bg-surface/85 px-3 py-1 text-xs text-ink-2 shadow-sm backdrop-blur">{t('tapObjects')}</span>
          {/* El grupo solo se enseña cuando hay grupo: con una persona sería tu propio avatar repetido. */}
          {room.members.length > 1 && (
            <span className="pointer-events-auto flex -space-x-2" title={t('members')}>
              {room.members.slice(0, 5).map((m) => <Avatar key={m.id} {...m} size={30} />)}
            </span>
          )}
        </div>
        <nav aria-label={t('tapObjects')} className="pointer-events-auto -mx-3 flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {DOCK.map(([a, Icon, label]) => (
            <button key={a} type="button" onClick={() => act(a)}
              className="flex shrink-0 items-center gap-1.5 rounded-2xl bg-surface/90 px-3.5 py-2.5 text-sm font-medium text-ink shadow-sm ring-1 ring-line backdrop-blur transition hover:bg-surface active:scale-95">
              <Icon className="h-4 w-4 text-accent" aria-hidden="true" /> {t(label)}
            </button>
          ))}
          <button type="button" onClick={() => act('decorate')}
            className="flex shrink-0 items-center gap-1.5 rounded-2xl bg-nest-solid px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-nest-600 active:scale-95">
            <Paintbrush className="h-4 w-4" /> {t('decorate')}
          </button>
        </nav>
      </div>
    </section>
  )
}

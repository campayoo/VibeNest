import { useMemo, useState } from 'react'
import { Hand } from 'lucide-react'
import { ROOM_D, ROOM_W, type Item } from '../lib/layout'
import { useI18n } from '../lib/i18n'
import { reflectTrip } from '../lib/reflection'
import { pennants, styleFor, styleShell, type RoomStyleId } from '../lib/roomStyle'
import type { Destination } from '../data/destinations'
import type { TripMode } from '../lib/rooms'
import Furniture, { type EditEvents } from '../three/Furniture'
import type { RoomAction } from '../three/furniture/specs'
import { RoomDataContext } from '../three/RoomData'
import HouseShell, { FORM_LOOK_Y, FORM_MARGIN } from '../three/house/HouseShell'
import { formFor, type HouseFormId } from '../lib/houseForm'
import Stage from '../three/Stage'
import type { RoomTheme } from '../three/theme'

export interface RoomPreviewProps {
  mode?: TripMode
  travelers?: number
  /** En la sala se puede girar/zoom; en la landing gira sola. */
  interactive?: boolean
  /** Al tocar un objeto con acción (solo en la sala). */
  onAction?: (action: RoomAction) => void
  /** Planes que se escriben en la pizarra. */
  board?: string[]
  /** Distribución ya decorada (sin ella se genera a partir de modo y viajeros). */
  layout?: Item[]
  /** Colores de paredes y suelo (sin ellos, los del estilo). */
  shell?: RoomTheme
  /** Modo decorar. */
  edit?: EditEvents
  /** Destino: pone su ciudad en el póster y su bandera en los banderines. */
  place?: Pick<Destination, 'city' | 'flag' | 'tags'>
  /** Estilo de la habitación (sin él, el del país del destino). */
  style?: RoomStyleId
  /** Tipo de casa (sin él, el que pide el destino: playa, montaña, ciudad…). */
  form?: HouseFormId
  /** Muestra la pastilla «toca los objetos» (las guías estáticas ponen la suya). */
  hint?: boolean
  /** Margen alrededor de la habitación (m): más = se ve más pequeña. Por defecto depende de `interactive`. */
  margin?: number
}

/** Habitación 3D generada a partir del viaje (cargada en un chunk aparte por ScenePanel). */
export default function RoomPreview({ mode = 'mid', travelers = 4, interactive = false, onAction, board, layout: decorated, shell, edit, place, style, form, hint = true, margin }: RoomPreviewProps) {
  const { t } = useI18n()
  const roomStyle = style ?? styleFor(place)
  const house = form ?? formFor(place, undefined, undefined, roomStyle)
  const generated = useMemo(() => (decorated ? [] : reflectTrip({ travelers, destination: place }, mode, roomStyle)), [decorated, travelers, place, mode, roomStyle])
  const layout = decorated ?? generated
  const data = useMemo(() => ({ board, boardTitle: t('board'), boardEmpty: t('boardEmpty'), city: place?.city, pennants: pennants(place?.flag) }), [board, t, place])
  const [hover, setHover] = useState<RoomAction | null>(null)
  return (
    <div className="relative h-full w-full">
      <Stage fit={Math.max(ROOM_W, ROOM_D) + (margin ?? (interactive ? -0.5 : 0.4)) + FORM_MARGIN[house]} lookY={FORM_LOOK_Y[house]} autoRotate={!interactive}>
        <HouseShell form={house} theme={shell ?? styleShell(roomStyle, mode)} style={roomStyle} />
        <RoomDataContext.Provider value={data}>
          <Furniture layout={layout} onAction={onAction} onHover={onAction ? setHover : undefined} edit={edit} />
        </RoomDataContext.Provider>
      </Stage>
      {hint && onAction && !edit && (
        <p className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
          <span className="flex items-center gap-1.5 rounded-full bg-slate-950/70 px-3 py-1 text-xs text-white ring-1 ring-white/15 backdrop-blur">
            <Hand className="h-3.5 w-3.5 text-nest-300" />
            {hover ? t(`act_${hover}`) : t('tapObjects')}
          </span>
        </p>
      )}
    </div>
  )
}

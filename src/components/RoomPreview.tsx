import { useMemo, useState } from 'react'
import { Hand } from 'lucide-react'
import { ROOM_D, ROOM_W } from '../lib/layout'
import { useI18n } from '../lib/i18n'
import { reflectTrip } from '../lib/reflection'
import type { TripMode } from '../lib/rooms'
import Furniture from '../three/Furniture'
import type { RoomAction } from '../three/furniture/specs'
import { RoomDataContext } from '../three/RoomData'
import RoomShell from '../three/RoomShell'
import Stage from '../three/Stage'
import { THEMES } from '../three/theme'

export interface RoomPreviewProps {
  mode?: TripMode
  travelers?: number
  /** En la sala se puede girar/zoom; en la landing gira sola. */
  interactive?: boolean
  /** Al tocar un objeto con acción (solo en la sala). */
  onAction?: (action: RoomAction) => void
  /** Planes que se escriben en la pizarra. */
  board?: string[]
}

/** Habitación 3D generada a partir del viaje (cargada en un chunk aparte por ScenePanel). */
export default function RoomPreview({ mode = 'mid', travelers = 4, interactive = false, onAction, board }: RoomPreviewProps) {
  const { t } = useI18n()
  const layout = useMemo(() => reflectTrip({ travelers }, mode), [travelers, mode])
  const [hover, setHover] = useState<RoomAction | null>(null)
  return (
    <div className="relative h-full w-full">
      <Stage fit={Math.max(ROOM_W, ROOM_D) + (interactive ? -0.5 : 0.4)} autoRotate={!interactive}>
        <RoomShell width={ROOM_W} depth={ROOM_D} theme={THEMES[mode]} />
        <RoomDataContext.Provider value={board ? { board, boardTitle: t('board'), boardEmpty: t('boardEmpty') } : null}>
          <Furniture layout={layout} onAction={onAction} onHover={onAction ? setHover : undefined} />
        </RoomDataContext.Provider>
      </Stage>
      {onAction && (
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

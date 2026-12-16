import { Footprints, Landmark, MapPin, Martini, Mountain, Snowflake, Umbrella, Utensils, type LucideIcon } from 'lucide-react'
import type { ActCat } from '../../lib/activities'
import { cx } from '../../lib/cx'

/**
 * Icono de cada tipo de plan, del mismo juego de trazos que el resto de la app (nada de emojis sueltos).
 * Lo usan la pizarra, el día de hoy, deslizar y las guías estáticas (estas lo pintan con renderToStaticMarkup).
 */
export const CAT_ICON: Record<ActCat, LucideIcon> = {
  sight: Landmark, tour: Footprints, food: Utensils, night: Martini, nature: Mountain, beach: Umbrella, snow: Snowflake, other: MapPin,
}

/** Insignia redonda con el icono del tipo de plan. */
export default function CatIcon({ cat, className }: { cat: ActCat; className?: string }) {
  const Icon = CAT_ICON[cat]
  return (
    <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/10 text-accent', className)} aria-hidden>
      <Icon className="h-[1.1rem] w-[1.1rem]" />
    </span>
  )
}

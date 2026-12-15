import { useI18n } from './i18n'
import type { RecentTrip } from './rooms'

/** Texto corto de cuándo es un viaje: «14–18 ene» o «Sin fechas». */
export function useTripDates() {
  const { t, lang } = useI18n()
  const fmt = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' })
  return (r: Pick<RecentTrip, 'start' | 'end'>) => {
    if (!r.start || !r.end) return t('noDates')
    const [a, b] = [new Date(r.start), new Date(r.end)]
    return a.getMonth() === b.getMonth() ? `${a.getDate()}–${fmt.format(b)}` : `${fmt.format(a)} – ${fmt.format(b)}`
  }
}

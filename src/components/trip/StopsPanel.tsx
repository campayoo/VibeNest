import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Minus, Plus, Loader2, Route, Search, X } from 'lucide-react'
import { describePlace, type Suggestion } from '../../ai'
import { toSuggestion } from '../../ai/local'
import { cityName, DESTINATIONS } from '../../data/destinations'
import { useI18n } from '../../lib/i18n'
import { itinerary, tripNights, type Stop, type Trip } from '../../lib/rooms'
import { Button, GlassCard } from '../ui'

const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/**
 * Ruta del viaje: paradas en orden con sus noches. La primera es el destino principal y se queda
 * con las noches sobrantes; el resto se añaden, se reordenan y se ajustan aquí.
 */
export default function StopsPanel({ trip, onTrip }: { trip: Trip; onTrip: (p: Partial<Trip>) => void }) {
  const { t, lang } = useI18n()
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const stops = trip.stops ?? []
  const { legs, overbooked } = itinerary(trip)

  const matches = useMemo(() => {
    const q = normalize(query.trim())
    if (!q) return []
    return DESTINATIONS.filter((d) => normalize(`${d.city} ${d.cityEn} ${d.country.es} ${d.country.en}`).includes(q)).slice(0, 5)
  }, [query])

  /**
   * Guarda las paradas. Si ya no caben en las fechas, alarga el viaje lo justo para que la
   * parada principal conserve al menos una noche (añadir una ciudad no debería obligar a recalcular a mano).
   */
  const save = (next: Stop[]) => {
    const used = next.reduce((a, s) => a + s.nights, 0)
    const missing = used + 1 - tripNights(trip)
    const end = missing > 0 ? new Date(Date.parse(trip.end) + missing * 86_400_000).toISOString().slice(0, 10) : trip.end
    onTrip({ stops: next, end, kind: next.length ? 'tour' : trip.kind === 'tour' ? 'getaway' : trip.kind })
  }
  const add = (dest: Suggestion) => {
    save([...stops, { dest, nights: 2 }])
    setQuery('')
  }
  const addCustom = async () => {
    setLoading(true)
    add(await describePlace(query.trim(), lang))
    setLoading(false)
  }
  const move = (i: number, dir: -1 | 1) => {
    const next = [...stops]
    ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
    save(next)
  }
  const setNights = (i: number, n: number) => save(stops.map((s, j) => (j === i ? { ...s, nights: Math.min(Math.max(n, 1), 60) } : s)))

  return (
    <GlassCard className="space-y-3 p-5">
      <p className="flex items-center gap-2 text-xs font-medium tracking-wide text-ink-3 uppercase"><Route className="h-3.5 w-3.5" /> {t('route')}</p>
      <ol className="space-y-2">
        {legs.map((leg, i) => (
          <li key={`${leg.dest.id}-${i}`} className="flex items-center gap-2 rounded-xl bg-ink/5 px-2.5 py-2 sm:px-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-nest-solid text-xs font-bold text-white">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate text-sm text-ink">{leg.dest.flag} {leg.dest.city}</span>
            {i === 0 ? (
              <span className="text-xs text-ink-3">{leg.nights} {leg.nights === 1 ? t('night') : t('nights')}</span>
            ) : (
              <>
                <span className="flex items-center gap-1 text-xs text-ink-2">
                  <button type="button" aria-label="−" onClick={() => setNights(i - 1, leg.nights - 1)} className="grid h-6 w-6 place-items-center rounded-md bg-ink/10 hover:bg-ink/20"><Minus className="h-3 w-3" /></button>
                  <span className="w-6 text-center sm:w-14">{leg.nights}<span className="hidden sm:inline"> {leg.nights === 1 ? t('night') : t('nights')}</span></span>
                  <button type="button" aria-label="+" onClick={() => setNights(i - 1, leg.nights + 1)} className="grid h-6 w-6 place-items-center rounded-md bg-ink/10 hover:bg-ink/20"><Plus className="h-3 w-3" /></button>
                </span>
                <span className="flex">
                  <button type="button" aria-label={t('moveUp')} disabled={i === 1} onClick={() => move(i - 1, -1)} className="p-1 text-ink-3 hover:text-ink disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" aria-label={t('moveDown')} disabled={i === legs.length - 1} onClick={() => move(i - 1, 1)} className="p-1 text-ink-3 hover:text-ink disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" aria-label={t('remove')} onClick={() => save(stops.filter((_, j) => j !== i - 1))} className="p-1 text-ink-4 hover:text-rose-600 dark:hover:text-rose-300"><X className="h-4 w-4" /></button>
                </span>
              </>
            )}
          </li>
        ))}
      </ol>
      {overbooked && <p className="text-xs text-amber-800 dark:text-amber-300">{t('overbooked')}</p>}

      <div className="relative">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('stopSearch')} aria-label={t('addStop')}
          className="w-full rounded-lg border border-ink/10 bg-inset px-3 py-2 text-sm text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none" />
        {query.trim() && (
          <div className="mt-2 space-y-1">
            {matches.map((d) => (
              <button key={d.id} type="button" onClick={() => add(toSuggestion(d, lang))}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm text-ink-2 hover:bg-ink/10">
                <Plus className="h-3.5 w-3.5 text-accent" /> {d.flag} {cityName(d, lang)} <span className="text-xs text-ink-4">{d.country[lang]}</span>
              </button>
            ))}
            <Button variant="ghost" onClick={() => void addCustom()} disabled={loading} className="w-full py-1.5 text-sm">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} {t('otherDest')} «{query.trim()}»
            </Button>
          </div>
        )}
      </div>
    </GlassCard>
  )
}

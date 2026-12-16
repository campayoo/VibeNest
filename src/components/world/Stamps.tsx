import { useState } from 'react'
import { MapPin, X } from 'lucide-react'
import { flagOf } from '../../data/countries'
import { useI18n } from '../../lib/i18n'
import { countryName, groupByCountry, removeVisit, updateVisit, visitDays, type Visit } from '../../lib/world'
import Dialog from '../Dialog'
import { Button } from '../ui'
import CityPicker from './CityPicker'

/** Fecha corta legible («mar 2024»). */
const monthYear = (iso: string, lang: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString(lang, { month: 'short', year: 'numeric' })

/**
 * Pasaporte: un «sello» por país con sus visitas (fechas, días y nota).
 * Cada sello va ligeramente girado y con borde discontinuo, como los de verdad. Van en cuadrícula
 * (dos por fila en el móvil) para que veinte países no sean una lista eterna. Cada visita enseña sus ciudades
 * y al tocarlas se abre el selector para añadir o quitar.
 */
export default function Stamps({ visits, color }: { visits: Visit[]; color: string }) {
  const { t, lang } = useI18n()
  const [editing, setEditing] = useState<string | null>(null)
  const current = visits.find((v) => v.id === editing)
  if (!visits.length) {
    return <p className="rounded-2xl border border-dashed border-ink/15 p-6 text-center text-sm text-ink-3">{t('noVisits')}</p>
  }
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {groupByCountry(visits).map(({ code, visits: vs }, i) => (
        <li key={code} className="glass relative min-w-0 rounded-2xl p-2"
          style={{ transform: `rotate(${(i % 3) - 1}deg)` }}>
          <div className="rounded-xl border-2 border-dashed px-2 py-2.5 text-center" style={{ borderColor: color + '99' }}>
            <span className="block text-3xl leading-none" aria-hidden="true">{flagOf(code)}</span>
            <p className="mt-1.5 truncate text-sm font-semibold tracking-wide text-ink uppercase">{countryName(code, lang)}</p>
          </div>
          <ul className="mt-1.5 space-y-0.5 px-1">
            {vs.map((v) => (
              <li key={v.id} className="group flex items-start gap-1 text-xs text-ink-2">
                <span className="flex-1">
                  {v.start ? monthYear(v.start, lang) : t('noDate')}
                  {visitDays(v) > 0 && <span className="text-ink-4"> · {visitDays(v)} {t('daysShort')}</span>}
                  {v.note && <span className="block text-xs text-ink-3 italic">{v.note}</span>}
                  <button type="button" onClick={() => setEditing(v.id)} title={t('editCities')}
                    className="mt-0.5 flex w-full items-start gap-1 rounded text-left text-ink-3 hover:text-ink">
                    <MapPin className="mt-px h-3 w-3 shrink-0" />
                    <span className="line-clamp-2">{v.cities?.length ? v.cities.map((c) => c.name).join(', ') : `+ ${t('citiesVisited')}`}</span>
                  </button>
                </span>
                <button type="button" onClick={() => removeVisit(v.id)} aria-label={t('remove')}
                  className="rounded p-0.5 text-ink-4 opacity-30 group-hover:opacity-100 focus-visible:opacity-100 hover:text-rose-600 dark:hover:text-rose-300">
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </li>
      ))}
      {current && (
        <Dialog label={t('editCities')} onClose={() => setEditing(null)}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-3 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md space-y-3 rounded-3xl bg-surface p-4 shadow-2xl">
            <p className="font-semibold text-ink">{flagOf(current.country)} {countryName(current.country, lang)} · {t('citiesVisited')}</p>
            <CityPicker country={current.country} value={current.cities ?? []} onChange={(cities) => updateVisit({ ...current, cities })} />
            <Button className="w-full" onClick={() => setEditing(null)}>{t('done')}</Button>
          </div>
        </Dialog>
      )}
    </ul>
  )
}

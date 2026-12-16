import { X } from 'lucide-react'
import { flagOf } from '../../data/countries'
import { useI18n } from '../../lib/i18n'
import { countryName, groupByCountry, removeVisit, visitDays, type Visit } from '../../lib/world'

/** Fecha corta legible («mar 2024»). */
const monthYear = (iso: string, lang: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString(lang, { month: 'short', year: 'numeric' })

/**
 * Pasaporte: un «sello» por país con sus visitas (fechas, días y nota).
 * Cada sello va ligeramente girado y con borde discontinuo, como los de verdad. Van en cuadrícula
 * (dos por fila en el móvil) para que veinte países no sean una lista eterna.
 */
export default function Stamps({ visits, color }: { visits: Visit[]; color: string }) {
  const { t, lang } = useI18n()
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
    </ul>
  )
}

import { X } from 'lucide-react'
import { flagOf } from '../../data/countries'
import { useI18n } from '../../lib/i18n'
import { countryName, groupByCountry, removeVisit, visitDays, type Visit } from '../../lib/world'

/** Fecha corta legible («mar 2024»). */
const monthYear = (iso: string, lang: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString(lang, { month: 'short', year: 'numeric' })

/**
 * Pasaporte: un «sello» por país con sus visitas (fechas, días y nota).
 * Cada sello va ligeramente girado y con borde discontinuo, como los de verdad.
 */
export default function Stamps({ visits, color }: { visits: Visit[]; color: string }) {
  const { t, lang } = useI18n()
  if (!visits.length) {
    return <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-slate-400">{t('noVisits')}</p>
  }
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {groupByCountry(visits).map(({ code, visits: vs }, i) => (
        <li key={code} className="glass relative rounded-2xl p-3"
          style={{ transform: `rotate(${(i % 3) - 1}deg)` }}>
          <div className="flex items-center gap-3 rounded-xl border-2 border-dashed p-2" style={{ borderColor: color + '99' }}>
            <span className="text-4xl leading-none">{flagOf(code)}</span>
            <div className="min-w-0">
              <p className="truncate font-semibold tracking-wide text-white uppercase">{countryName(code, lang)}</p>
              <p className="text-xs text-slate-400">{vs.length} {vs.length === 1 ? t('visit') : t('visitsWord')}</p>
            </div>
          </div>
          <ul className="mt-2 space-y-1">
            {vs.map((v) => (
              <li key={v.id} className="group flex items-start gap-2 text-sm text-slate-300">
                <span className="flex-1">
                  {v.start ? monthYear(v.start, lang) : t('noDate')}
                  {visitDays(v) > 0 && <span className="text-slate-500"> · {visitDays(v)} {t('daysShort')}</span>}
                  {v.note && <span className="block text-xs text-slate-400 italic">{v.note}</span>}
                </span>
                <button type="button" onClick={() => removeVisit(v.id)} aria-label={t('remove')}
                  className="rounded p-0.5 text-slate-500 opacity-60 hover:text-rose-300 group-hover:opacity-100">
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

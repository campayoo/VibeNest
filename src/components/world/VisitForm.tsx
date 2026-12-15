import { useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { COUNTRIES, flagOf } from '../../data/countries'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { addVisit, countryName } from '../../lib/world'
import { Button, GlassCard, TextField } from '../ui'

/** Quita tildes para buscar «japon» y encontrar «Japón». */
const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Formulario para marcar un país visitado: buscador de países, fechas opcionales y una nota. */
export default function VisitForm({ onAdded }: { onAdded?: () => void }) {
  const { t, lang } = useI18n()
  const [query, setQuery] = useState('')
  const [country, setCountry] = useState<string | null>(null)
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [note, setNote] = useState('')

  const matches = useMemo(() => {
    const q = fold(query.trim())
    if (!q || country) return []
    return COUNTRIES.filter((c) => fold(c[2]).includes(q) || fold(c[3]).includes(q) || c[0].toLowerCase() === q).slice(0, 6)
  }, [query, country])

  const valid = !!country && (!start || !end || end >= start)
  const submit = () => {
    if (!valid) return
    addVisit({ country: country!, start: start || undefined, end: end || undefined, note: note.trim().slice(0, 200) || undefined })
    setQuery('')
    setCountry(null)
    setStart('')
    setEnd('')
    setNote('')
    onAdded?.()
  }

  return (
    <GlassCard className="space-y-3 p-4">
      <p className="font-medium text-white">{t('addVisit')}</p>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); submit() }}>
        <div className="relative">
          <label className="block">
            <span className="sr-only">{t('country')}</span>
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-500" />
            <input value={country ? `${flagOf(country)} ${countryName(country, lang)}` : query}
              onChange={(e) => { setCountry(null); setQuery(e.target.value) }}
              placeholder={t('searchCountry')}
              className="w-full rounded-xl border border-white/10 bg-slate-950/50 py-2.5 pr-3 pl-9 text-white placeholder:text-slate-500 focus:border-nest-400 focus:outline-none" />
          </label>
          {matches.length > 0 && (
            <ul className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-white/10 bg-slate-900/95 shadow-xl backdrop-blur">
              {matches.map(([code]) => (
                <li key={code}>
                  <button type="button" onClick={() => setCountry(code)}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-slate-200 hover:bg-white/10">
                    <span className="text-lg">{flagOf(code)}</span> {countryName(code, lang)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <TextField label={t('dateFrom')} type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          <TextField label={t('dateTo')} type="date" value={end} min={start || undefined} onChange={(e) => setEnd(e.target.value)}
            inputClassName={cx(start && end && end < start && 'border-rose-400')} />
        </div>
        <TextField label={t('noteOptional')} value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder={t('notePlaceholder')} />
        <Button type="submit" className="w-full" disabled={!valid}>
          <Plus className="h-4 w-4" /> {t('markVisited')}
        </Button>
      </form>
    </GlassCard>
  )
}

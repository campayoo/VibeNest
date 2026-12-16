import { useMemo, useState } from 'react'
import { MapPin, Plus, X } from 'lucide-react'
import { type CityOption, fold, useCities } from '../../lib/cities'
import { useI18n } from '../../lib/i18n'
import type { VisitCity } from '../../lib/world'

/** Sugerencias que se ven sin escribir nada (las más conocidas del país). */
const QUICK = 8

/**
 * Elegir una o varias ciudades de un país: chips con las más conocidas, buscador con el resto y, si no
 * está en la lista, se añade tal cual la escribes (sin punto en el globo, porque no sabemos dónde cae).
 */
export default function CityPicker({ country, value, onChange }: { country: string; value: VisitCity[]; onChange: (v: VisitCity[]) => void }) {
  const { t, lang } = useI18n()
  const all = useCities(country, lang)
  const [query, setQuery] = useState('')
  const chosen = useMemo(() => new Set(value.map((c) => fold(c.name))), [value])

  const q = fold(query.trim())
  const options = useMemo(() => {
    const free = all.filter((c) => !c.keys.some((k) => chosen.has(k)))
    return q ? free.filter((c) => c.keys.some((k) => k.includes(q))).slice(0, 8) : free.slice(0, QUICK)
  }, [all, chosen, q])
  const exact = all.some((c) => c.keys.includes(q)) || chosen.has(q)

  const add = ({ name, lat, lon }: VisitCity | CityOption) => {
    if (!chosen.has(fold(name))) onChange([...value, lat === undefined ? { name } : { name, lat, lon }])
    setQuery('')
  }
  const addTyped = () => {
    const name = query.trim().slice(0, 60)
    if (name) add(options.find((c) => c.keys.includes(q)) ?? { name })
  }

  return (
    <div className="space-y-2">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={t('citiesVisited')}>
          {value.map((c) => (
            <li key={c.name} className="flex items-center gap-1 rounded-full bg-accent/15 py-1 pr-1 pl-2.5 text-sm font-medium text-ink">
              <MapPin className="h-3.5 w-3.5 text-accent" /> {c.name}
              <button type="button" onClick={() => onChange(value.filter((x) => x !== c))} aria-label={`${t('remove')} ${c.name}`}
                className="rounded-full p-0.5 text-ink-3 hover:bg-ink/10 hover:text-ink">
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('searchCity')}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTyped() } }}
        className="w-full rounded-xl border border-ink/10 bg-inset px-3 py-2 text-sm text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none" />
      <div className="flex flex-wrap gap-1.5">
        {options.map((c) => (
          <button key={c.name} type="button" onClick={() => add(c)}
            className="flex items-center gap-1 rounded-full border border-ink/10 px-2.5 py-1 text-sm text-ink-2 hover:border-accent hover:text-ink">
            <Plus className="h-3 w-3" /> {c.name}
          </button>
        ))}
        {q && !exact && (
          <button type="button" onClick={addTyped}
            className="flex items-center gap-1 rounded-full border border-dashed border-ink/20 px-2.5 py-1 text-sm text-ink-3 hover:text-ink">
            <Plus className="h-3 w-3" /> {t('addTyped')} «{query.trim()}»
          </button>
        )}
      </div>
    </div>
  )
}

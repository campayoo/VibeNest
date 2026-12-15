import { useMemo, useState } from 'react'
import { Bot, ChevronDown, Cpu, Search, Sparkles, Vote, X } from 'lucide-react'
import { describePlace, suggestDestinations, type IdeasResult, type Suggestion } from '../../ai'
import { toSuggestion } from '../../ai/local'
import { airportByIata } from '../../data/airports'
import { DESTINATIONS, REGIONS, type Region } from '../../data/destinations'
import { distanceKm } from '../../lib/geo'
import { useI18n } from '../../lib/i18n'
import { estimate, euros } from '../../lib/budget'
import { cx } from '../../lib/cx'
import { tripDays, type Room, type Trip } from '../../lib/rooms'
import DestinationCard from '../trip/DestinationCard'
import { Button, Chip, GlassCard, Segmented, TextField } from '../ui'

interface Props {
  room: Room
  onTrip: (patch: Partial<Trip>) => void
}

type View = 'list' | 'ai'
const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
/** Por debajo de esta distancia el destino es "tu propia ciudad": se oculta salvo que se busque. */
const HOME_RADIUS_KM = 60
/** Opciones máximas en la votación de destino. */
const MAX_CANDIDATES = 4

/** Paso 2: elegir destino de la lista (buscador + filtros) o pedir ideas a la IA. */
export default function DestinationStep({ room, onTrip }: Props) {
  const { t, lang } = useI18n()
  const { trip } = room
  const [view, setView] = useState<View>('list')
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState<Region | 'all'>('all')
  const [wish, setWish] = useState('')
  const [loading, setLoading] = useState(false)
  const [source, setSource] = useState<IdeasResult['source'] | null>(null)

  const cost = { mode: room.mode, days: tripDays(trip), airport: trip.airport }
  const select = (dest: Suggestion) => onTrip({ destination: dest })
  // Votación de destino: hasta 4 opciones para que decida el grupo.
  const candidates = trip.candidates ?? []
  const inVote = (d: Suggestion) => candidates.some((c) => c.id === d.id)
  const toggleVote = (d: Suggestion) => onTrip({
    candidates: inVote(d) ? candidates.filter((c) => c.id !== d.id) : [...candidates, d].slice(-MAX_CANDIDATES),
  })
  const voteProps = (d: Suggestion) => ({ inVote: inVote(d), onVote: () => toggleVote(d) })

  // Lista filtrada; los intereses del grupo suben arriba los destinos que encajan.
  const list = useMemo(() => {
    const q = normalize(query.trim())
    const home = airportByIata(trip.airport)
    return DESTINATIONS.filter((d) => region === 'all' || d.region === region)
      .filter((d) => q || distanceKm(home, d) > HOME_RADIUS_KM)
      .filter((d) => !q || normalize(`${d.city} ${d.country.es} ${d.country.en}`).includes(q))
      .map((d) => ({ d, score: d.tags.filter((x) => trip.interests.includes(x)).length }))
      .sort((a, b) => b.score - a.score)
      .map(({ d }) => toSuggestion(d, lang))
  }, [query, region, trip.interests, trip.airport, lang])

  // Agrupado por país (en el orden de relevancia del mejor destino de cada uno) con el precio más bajo.
  // (≤ 110 destinos: calcularlo en cada render es despreciable y evita dependencias frágiles)
  const byCountry = new Map<string, Suggestion[]>()
  for (const d of list) byCountry.set(d.country, [...(byCountry.get(d.country) ?? []), d])
  const groups = [...byCountry].map(([country, items]) => ({
    country,
    items,
    from: Math.min(...items.map((d) => estimate(d, { ...cost, people: 1 }).perPerson)),
  }))
  // País abierto: por defecto el del destino elegido. Con búsqueda se abren todos.
  const [openCountry, setOpenCountry] = useState<string | null>(trip.destination?.country ?? null)
  const searching = query.trim() !== ''

  const generate = async () => {
    setLoading(true)
    const res = await suggestDestinations({ ...trip, lang, mode: room.mode, wish: wish.trim() || undefined })
    setSource(res.source)
    onTrip({ ideas: res.suggestions })
    setLoading(false)
  }

  /** Destino que no está en la lista: la IA completa país, coordenadas, coste y planes. */
  const custom = async () => {
    const city = query.trim()
    if (!city) return
    setLoading(true)
    select(await describePlace(city, lang))
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-3">{t('voteHint')}</p>
      {candidates.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-amber-400/15 p-3 text-sm text-ink">
          <Vote className="h-4 w-4 text-amber-600" />
          <span className="font-medium">{t('destVote')}:</span>
          {candidates.map((c) => (
            <button key={c.id} type="button" onClick={() => toggleVote(c)} className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 shadow-sm">
              {c.flag} {c.city} <X className="h-3 w-3 text-ink-3" />
            </button>
          ))}
          {candidates.length < 2 && <span className="text-ink-3">{t('voteNeedTwo')}</span>}
        </div>
      )}
      <Segmented value={view} onChange={setView} options={[
        { value: 'list', label: t('destList') },
        { value: 'ai', label: <span className="inline-flex items-center gap-1"><Sparkles className="h-3.5 w-3.5" />{t('destAi')}</span> },
      ]} />

      {view === 'list' ? (
        <>
          <label className="relative block">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-3" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('searchPh')} type="search"
              className="w-full rounded-xl border border-ink/10 bg-inset py-2.5 pr-3 pl-9 text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none" />
          </label>
          <div className="flex flex-wrap gap-2">
            {(['all', ...REGIONS] as const).map((r) => (
              <Chip key={r} active={region === r} onClick={() => setRegion(r)}>{t(`r_${r}`)}</Chip>
            ))}
          </div>
          <p className="text-xs text-ink-3">
            {groups.length} {t('countries')} · {list.length} {t('destinations')}
          </p>
          <div className="space-y-2">
            {groups.map(({ country, items, from }) => {
              const open = searching || openCountry === country
              return (
                <GlassCard key={country} className="overflow-hidden">
                  <button type="button" aria-expanded={open} onClick={() => setOpenCountry(open ? null : country)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-ink/5">
                    <span className="min-w-0 truncate font-semibold text-ink">
                      <span className="mr-2">{items[0].flag}</span>{country}
                      <span className="ml-2 text-xs font-normal text-ink-3">{items.length} {t('destinations')}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-xs text-ink-3">
                      {t('from')} <span className="font-semibold text-emerald-600 dark:text-emerald-300">{euros(from, lang)}</span>
                      <ChevronDown className={cx('h-4 w-4 transition', open && 'rotate-180')} />
                    </span>
                  </button>
                  {open && (
                    <div className="grid grid-cols-1 gap-3 border-t border-ink/10 p-3 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((d) => (
                        <DestinationCard key={d.id} dest={d} cost={cost} selected={trip.destination?.id === d.id} onSelect={() => select(d)} {...voteProps(d)} />
                      ))}
                    </div>
                  )}
                </GlassCard>
              )
            })}
          </div>
          {query.trim() && (
            <Button variant="ghost" onClick={() => void custom()} disabled={loading} className="w-full">
              {loading ? <Sparkles className="h-4 w-4 animate-spin" /> : null}
              {t('otherDest')} «{query.trim()}»
            </Button>
          )}
        </>
      ) : (
        <>
          <form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={(e) => { e.preventDefault(); void generate() }}>
            <TextField className="flex-1" label={t('wish')} placeholder={t('wishPh')} value={wish} maxLength={240}
              onChange={(e) => setWish(e.target.value)} />
            <Button type="submit" disabled={loading} className="sm:w-48">
              <Sparkles className={loading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
              {loading ? t('generating') : t('generate')}
            </Button>
          </form>
          {source && (
            <p className="flex items-center gap-2 text-xs text-ink-3">
              {source === 'ai' ? <Bot className="h-4 w-4 text-accent" /> : <Cpu className="h-4 w-4" />}
              {source === 'ai' ? t('byAi') : t('byLocal')}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(trip.ideas ?? []).map((d) => (
              <DestinationCard key={d.id} dest={d} cost={cost} detailed selected={trip.destination?.id === d.id} onSelect={() => select(d)} {...voteProps(d)} />
            ))}
          </div>
          {!trip.ideas?.length && !loading && <p className="py-8 text-center text-sm text-ink-3">{t('ideasEmpty')}</p>}
        </>
      )}
    </div>
  )
}

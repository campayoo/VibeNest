import { useMemo, useState } from 'react'
import { CalendarDays, CalendarRange, ChevronRight, Heart, Hourglass, Lightbulb, Plus, Trophy } from 'lucide-react'
import {
  ACT_CATS, autoSchedule, bySlot, isWeekend, organizeTrip, plannedSpend, tripCalendar, tripSuggestions, type ActCat, type ActDraft,
  type Activity,
} from '../../lib/activities'
import { euros, parseEuros } from '../../lib/budget'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import type { Profile, Trip } from '../../lib/rooms'
import { Button, Chip, GlassCard } from '../ui'
import ActivityRow from './ActivityRow'
import CatIcon from './CatIcon'

/** En estancias largas no se listan todos los días vacíos (serían meses): solo los que tienen planes. */
const MAX_LISTED_DAYS = 21

interface Props {
  trip: Trip
  me: Profile
  members: Profile[]
  activities: Activity[]
  votes: Map<string, string[]>
  onPut: (a: Activity) => void
  onRemove: (id: string) => void
  onVote: (id: string) => void
  onTrip: (patch: Partial<Trip>) => void
  /** Abre «Decidir deslizando». */
  onSwipe: () => void
}

/** Ideas visibles de entrada: unas pocas buenas se leen; una lista larga abruma. «Ver más» enseña el resto. */
const IDEAS_SHOWN = 4

/**
 * La pizarra del viaje: ideas por añadir para cada ciudad, planes propios,
 * itinerario por días (mañana/tarde/noche) y votos del grupo. Se sincroniza en tiempo real.
 */
export default function PlanBoard({ trip, me, members, activities, votes, onPut, onRemove, onVote, onTrip, onSwipe }: Props) {
  const { t, lang } = useI18n()
  const [city, setCity] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)

  const calendar = useMemo(() => tripCalendar(trip), [trip])
  const fmt = new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short' })
  const dayLabels = calendar.map((d, i) => `${t('dayN')} ${i + 1} · ${fmt.format(d.date)}`)
  const cities = [...new Set(calendar.map((d) => d.city).filter(Boolean))] as string[]

  const ideas = tripSuggestions(trip, activities, lang).filter((d) => !city || d.city === city)
  const shownIdeas = showAll ? ideas : ideas.slice(0, IDEAS_SHOWN)

  const voteCount = (id: string) => votes.get(id)?.length ?? 0
  const voters = (id: string) => (votes.get(id) ?? []).map((m) => members.find((x) => x.id === m)).filter((x): x is Profile => !!x)
  const unscheduled = activities.filter((a) => a.day === undefined || a.day >= calendar.length)
    .sort((a, b) => voteCount(b.id) - voteCount(a.id) || a.created - b.created)
  const byDay = calendar.map((_, i) => activities.filter((a) => a.day === i).sort(bySlot))
  const listed = calendar.length <= MAX_LISTED_DAYS ? calendar.map((_, i) => i) : calendar.map((_, i) => i).filter((i) => byDay[i].length)

  /** Las ideas entran sin día (para votarlas); con día si se elige al añadir un plan propio. */
  const add = (d: ActDraft, day?: number) =>
    onPut({ ...d, id: crypto.randomUUID(), by: me.id, created: Date.now(), day, slot: d.cat === 'night' ? 'night' : day === undefined ? undefined : 'pm' })

  /** Reparte lo que no tiene día, de más a menos votado, en los días con hueco (y en su ciudad, en las rutas). */
  const autoPlan = () => {
    for (const a of autoSchedule(unscheduled, byDay, calendar)) onPut(a)
  }

  /** «Organízame el viaje»: añade un plan variado ya repartido por días. */
  const organize = () => {
    for (const a of organizeTrip(trip, activities, lang, me.id)) onPut(a)
  }

  // Votación con cierre: pasada la fecha, los votos se congelan y ganan las más votadas.
  const [now] = useState(() => Date.now())
  const closed = !!trip.voteClose && Date.parse(trip.voteClose) <= now
  const winners = unscheduled.filter((a) => voteCount(a.id) > 0)

  const row = (a: Activity) => (
    <ActivityRow key={a.id} a={a} days={dayLabels} voters={voters(a.id)} me={me.id} showCity={cities.length > 1}
      onChange={onPut} onRemove={() => onRemove(a.id)} onVote={closed || members.length < 2 ? undefined : () => onVote(a.id)} />
  )

  const spend = plannedSpend(activities)
  const planned = byDay.filter((d) => d.length).length

  return (
    <div className="space-y-5">
      {/* Resumen en cifras (el título «Plan» ya está arriba): solo cuando hay algo que contar, nada de ceros. */}
      {activities.length > 0 && (
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-3">
          {[[activities.length, t('plansCount')], [`${planned}/${calendar.length}`, t('daysPlanned')], [euros(spend, lang), t('perPersonShort')]].map(([v, l]) => (
            <span key={String(l)}><b className="font-semibold text-ink">{v}</b> {l}</span>
          ))}
        </p>
      )}
      {/* Deslizar sirve para encontrar lo que gusta a todos: a solas no hay «match» posible. */}
      {members.length > 1 && (
        <button type="button" onClick={onSwipe}
          className="flex w-full items-center gap-3 rounded-2xl bg-accent/10 px-4 py-3 text-left ring-1 ring-accent/25 transition hover:bg-accent/15 active:scale-[.99]">
          <Heart className="h-6 w-6 shrink-0 fill-accent/20 text-accent" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-ink">{t('sw_title')}</span>
            <span className="block text-sm text-ink-3">{t('sw_cta')}</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-accent" />
        </button>
      )}

      {/* Organización automática: aparece mientras no haya nada con día */}
      {!planned && ideas.length > 0 && (
        <GlassCard className="flex flex-wrap items-center gap-4 border-accent/30 bg-accent/5 p-5">
          <CalendarRange className="h-8 w-8 shrink-0 text-accent" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">{t('organizeTitle')}</p>
            <p className="text-sm text-ink-3">{t('organizeText')}</p>
          </div>
          <Button className="w-full sm:w-auto" onClick={organize}><CalendarRange className="h-4 w-4" /> {t('organizeBtn')}</Button>
        </GlassCard>
      )}

      {/* Sin día asignado */}
      {unscheduled.length > 0 && (
        <GlassCard className="p-5">
          <p className="mb-1 flex items-center gap-2 font-semibold text-ink"><Lightbulb className="h-4 w-4 text-accent" /> {t('unscheduled')}</p>
          <p className="mb-3 text-xs text-ink-3">{t('unscheduledHint')}</p>
          {members.length > 1 && <VoteDeadline value={trip.voteClose} closed={closed} onChange={(voteClose) => onTrip({ voteClose })} />}
          {closed && winners.length > 0 && (
            <div className="mb-3 rounded-xl bg-accent/10 p-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink"><Trophy className="h-4 w-4 text-accent" /> {t('voteWinners')}</p>
              <p className="mt-1 text-sm text-ink-2">{winners.map((a) => `${a.title} (${voteCount(a.id)})`).join(' · ')}</p>
              <Button className="mt-2 w-full py-2 text-sm" onClick={() => { for (const a of autoSchedule(winners, byDay, calendar)) onPut(a) }}>
                <CalendarRange className="h-4 w-4" /> {t('scheduleWinners')}
              </Button>
            </div>
          )}
          <ul className="space-y-2">{unscheduled.map(row)}</ul>
          <Button variant="ghost" className="mt-3 w-full" onClick={autoPlan}><CalendarRange className="h-4 w-4" /> {t('autoPlan')}</Button>
        </GlassCard>
      )}

      {/* Itinerario: solo cuando ya hay planes (antes lo explica «¿Os organizo el viaje?»). Los días libres, en una línea. */}
      {activities.length > 0 && <div className="space-y-3">
        <p className="flex items-center gap-2 font-semibold text-ink"><CalendarDays className="h-4 w-4 text-accent" /> {t('itinerary')}</p>
        {listed.map((i) => !byDay[i].length ? (
          <p key={i} className="flex flex-wrap items-baseline gap-x-2 rounded-2xl border border-dashed border-line px-4 py-2.5 text-sm">
            <span className="font-medium text-ink-2">{t('dayN')} {i + 1}</span>
            <span className="text-ink-3 first-letter:uppercase">{fmt.format(calendar[i].date)}</span>
            <span className="ml-auto text-ink-4 italic">{t('freeDay')}</span>
          </p>
        ) : (
          <GlassCard key={i} className="p-4">
            <p className="mb-2 flex flex-wrap items-baseline gap-x-2">
              <span className="font-semibold text-ink">{t('dayN')} {i + 1}</span>
              <span className="text-sm text-ink-3 first-letter:uppercase">{fmt.format(calendar[i].date)}</span>
              {isWeekend(calendar[i].date) && <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">{t('weekendTag')}</span>}
              {cities.length > 1 && calendar[i].city && <span className="text-xs text-accent">· {calendar[i].city}</span>}
            </p>
            <ul className="space-y-2">{byDay[i].map(row)}</ul>
          </GlassCard>
        ))}
        {!listed.length && <p className="text-sm text-ink-3">{t('longStayHint')}</p>}
      </div>}
      {/* Ideas por añadir: después de vuestro plan, que es lo importante */}
      <GlassCard className="p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <p className="mr-auto flex items-center gap-2 font-semibold text-ink"><Lightbulb className="h-4 w-4 text-amber-800 dark:text-amber-300" /> {t('ideasToAdd')}</p>
          {cities.length > 1 && (
            <>
              <Chip active={!city} onClick={() => setCity(null)}>{t('all')}</Chip>
              {cities.map((c) => <Chip key={c} active={city === c} onClick={() => setCity(c)}>{c}</Chip>)}
            </>
          )}
        </div>
        {ideas.length ? (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {shownIdeas.map((d) => (
              <li key={`${d.city}-${d.title}`}>
                <button type="button" onClick={() => add(d)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-dashed border-ink/15 p-3 text-left transition hover:border-nest-400 hover:bg-ink/5">
                  <CatIcon cat={d.cat} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{d.title}</span>
                    <span className="text-xs text-ink-3">
                      {[d.price ? `${euros(d.price, lang)} ${t('pp')}` : d.price === 0 ? t('freeEntry') : '', d.hours ? `~${d.hours} h` : '', cities.length > 1 ? d.city : ''].filter(Boolean).join(' · ') || t('mustSee')}
                    </span>
                  </span>
                  <Plus className="h-5 w-5 shrink-0 text-accent transition group-hover:scale-125" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-3">{t('allIdeasAdded')}</p>
        )}
        {ideas.length > 8 && (
          <button type="button" onClick={() => setShowAll(!showAll)} className="mt-3 text-sm text-accent hover:underline">
            {showAll ? t('showLess') : `${t('showMore')} (${ideas.length - IDEAS_SHOWN})`}
          </button>
        )}
        <OwnPlanForm cities={cities} days={dayLabels} onAdd={add} />
      </GlassCard>

    </div>
  )
}

/** Añadir un plan propio: título, tipo, precio y día (todo opcional salvo el título). */
function OwnPlanForm({ cities, days, onAdd }: { cities: string[]; days: string[]; onAdd: (d: ActDraft, day?: number) => void }) {
  const { t } = useI18n()
  /** Plegado hasta que lo pides: cinco campos a la vista cargan la pantalla y casi siempre se usan las ideas. */
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [cat, setCat] = useState<ActCat>('other')
  const [price, setPrice] = useState('')
  const [day, setDay] = useState('')
  const field = 'rounded-lg border border-ink/10 bg-inset px-3 py-2 text-sm text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none'
  const submit = () => {
    if (!title.trim()) return
    onAdd({ title: title.trim().slice(0, 80), cat, price: parseEuros(price) ?? undefined, city: cities.length === 1 ? cities[0] : undefined },
      day === '' ? undefined : Number(day))
    setTitle('')
    setPrice('')
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-4 flex items-center gap-1.5 border-t border-line pt-4 text-sm font-medium text-accent hover:underline">
        <Plus className="h-4 w-4" /> {t('addOwnPlan')}
      </button>
    )
  }
  return (
    <form className="mt-4 grid grid-cols-[7.5rem_4.5rem_minmax(0,1fr)] gap-2 border-t border-ink/10 pt-4 lg:grid-cols-[minmax(0,1fr)_8rem_5rem_10rem_auto]"
      onSubmit={(e) => { e.preventDefault(); submit() }}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('ownPlanPh')} aria-label={t('addPlan')} maxLength={80} autoFocus
        className={cx(field, 'col-span-3 min-w-0 lg:col-span-1')} />
      <select aria-label={t('category')} value={cat} onChange={(e) => setCat(e.target.value as ActCat)} className={cx(field, 'min-w-0 px-2')}>
        {ACT_CATS.map((c) => <option key={c} value={c}>{t(`cat_${c}`)}</option>)}
      </select>
      <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="€" inputMode="decimal" aria-label={t('pricePP')} className={cx(field, 'min-w-0')} />
      <select aria-label={t('day')} value={day} onChange={(e) => setDay(e.target.value)} className={cx(field, 'min-w-0 px-2')}>
        <option value="">{t('noDay')}</option>
        {days.map((d, i) => <option key={i} value={i}>{d}</option>)}
      </select>
      <Button type="submit" className="col-span-3 py-2 lg:col-span-1" disabled={!title.trim()}><Plus className="h-4 w-4" /> {t('addPlan')}</Button>
    </form>
  )
}

/** Fecha límite de la votación: ponerla, verla, quitarla o reabrir cuando ya ha cerrado. */
function VoteDeadline({ value, closed, onChange }: { value?: string; closed: boolean; onChange: (v?: string) => void }) {
  const { t, lang } = useI18n()
  const [draft, setDraft] = useState('')
  const fmt = new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const link = 'text-sm text-accent hover:underline'
  if (value) {
    return (
      <p className="mb-3 flex flex-wrap items-center gap-2 text-sm text-ink-2">
        <Hourglass className="h-4 w-4 text-accent" />
        <span className="mr-auto">{closed ? t('voteClosed') : `${t('voteOpenUntil')} ${fmt.format(new Date(value))}`}</span>
        <button type="button" className={link} onClick={() => onChange(undefined)}>{closed ? t('voteReopen') : t('voteNoLimit')}</button>
      </p>
    )
  }
  return (
    <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (draft) onChange(draft) }}>
      <Hourglass className="h-4 w-4 text-ink-3" />
      <span className="text-sm text-ink-2">{t('voteDeadline')}</span>
      <input type="datetime-local" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={t('voteDeadline')}
        className="min-w-[12rem] flex-1 rounded-lg border border-ink/10 bg-inset px-2 py-1.5 text-sm text-ink focus:border-nest-400 focus:outline-none" />
      <Button type="submit" variant="ghost" className="py-1.5 text-sm" disabled={!draft}>{t('voteSetDeadline')}</Button>
    </form>
  )
}

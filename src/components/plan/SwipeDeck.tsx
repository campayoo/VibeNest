import { useState, type PointerEvent } from 'react'
import { Heart, X } from 'lucide-react'
import { CAT_ICON } from './CatIcon'
import { tripSuggestions, type ActCat, type Activity, type ActDraft } from '../../lib/activities'
import { euros } from '../../lib/budget'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { writePref } from '../../lib/prefs'
import type { Profile, Trip } from '../../lib/rooms'
import { Avatar, Button } from '../ui'
import Dialog from '../Dialog'

/** Fondo de cada carta según el tipo de plan. */
/** Icono grande de la carta (un componente para que el linter no vea un componente creado durante el render). */
function CatGlyph({ cat }: { cat: ActCat }) {
  const Icon = CAT_ICON[cat]
  return <Icon className="h-24 w-24" strokeWidth={1.5} />
}

const CAT_BG: Record<ActCat, string> = {
  sight: 'from-amber-300 to-orange-400', tour: 'from-sky-300 to-indigo-400', food: 'from-rose-300 to-red-400',
  night: 'from-violet-400 to-fuchsia-600', nature: 'from-emerald-300 to-teal-500', beach: 'from-cyan-300 to-sky-500',
  snow: 'from-slate-200 to-sky-400', other: 'from-stone-300 to-stone-500',
}
const SWIPE = 110
const MAX_IDEAS = 30

/** Carta del mazo: un plan ya propuesto por alguien del grupo o una idea nueva. */
type Card = { key: string; act?: Activity; draft: ActDraft }

/** Cartas descartadas por mí en este viaje (un «no» no se comparte con el grupo; con cuenta, sí con tus otros dispositivos). */
const skippedKey = (code: string, me: string) => `vn.swiped.${code}.${me}`
function loadSkipped(code: string, me: string): Set<string> {
  try {
    const v = JSON.parse(localStorage.getItem(skippedKey(code, me)) ?? '[]')
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

interface Props {
  code: string
  trip: Trip
  me: Profile
  members: Profile[]
  activities: Activity[]
  votes: Map<string, string[]>
  onPut: (a: Activity) => void
  onVote: (id: string) => void
  onClose: () => void
}

/**
 * Decidir deslizando: cada uno pasa planes a la derecha (me apetece) o a la izquierda (paso).
 * Primero salen los que ya ha propuesto el grupo y luego ideas nuevas. Cuando a todos os apetece
 * lo mismo, ¡match! El «me apetece» es un voto normal, así que el plan se organiza con lo más votado.
 */
export default function SwipeDeck({ code, trip, me, members, activities, votes, onPut, onVote, onClose }: Props) {
  const { t, lang } = useI18n()
  const [skipped, setSkipped] = useState(() => loadSkipped(code, me.id))
  const [liked, setLiked] = useState<Set<string>>(() => new Set())
  const [drag, setDrag] = useState<{ x: number; y: number; start: [number, number] } | null>(null)
  const [leaving, setLeaving] = useState<{ key: string; dir: 1 | -1 } | null>(null)
  const [match, setMatch] = useState<string | null>(null)

  const mine = (id: string) => votes.get(id)?.includes(me.id)
  const deck: Card[] = [
    ...activities.filter((a) => !mine(a.id)).map((a) => ({ key: a.id, act: a, draft: a })),
    ...tripSuggestions(trip, activities, lang).slice(0, MAX_IDEAS).map((d) => ({ key: `idea:${d.title}`, draft: d })),
  ].filter((c) => !skipped.has(c.key) && !liked.has(c.key))
  const [top, next] = deck
  const others = members.filter((m) => m.id !== me.id)
  const matches = activities.filter((a) => members.length > 1 && (votes.get(a.id)?.length ?? 0) >= members.length)

  /** Decide la carta de arriba: animación de salida y luego voto (o descarte). */
  const decide = (dir: 1 | -1) => {
    if (!top || leaving) return
    setLeaving({ key: top.key, dir })
    setDrag(null)
    setTimeout(() => {
      setLeaving(null)
      if (dir === -1) {
        const s = new Set(skipped).add(top.key)
        writePref(skippedKey(code, me.id), JSON.stringify([...s]))
        return setSkipped(s)
      }
      setLiked((l) => new Set(l).add(top.key))
      let id = top.act?.id
      if (!id) {
        id = crypto.randomUUID()
        onPut({ ...top.draft, id, by: me.id, created: Date.now(), slot: top.draft.cat === 'night' ? 'night' : undefined })
      }
      onVote(id)
      // ¡Match! si ya les apetecía a todos los demás.
      const fans = votes.get(id) ?? []
      if (others.length && others.every((m) => fans.includes(m.id))) setMatch(top.draft.title)
    }, 260)
  }

  const down = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ x: 0, y: 0, start: [e.clientX, e.clientY] })
  }
  const move = (e: PointerEvent) => drag && setDrag({ ...drag, x: e.clientX - drag.start[0], y: e.clientY - drag.start[1] })
  const up = () => {
    if (!drag) return
    if (Math.abs(drag.x) > SWIPE) decide(drag.x > 0 ? 1 : -1)
    else setDrag(null)
  }

  const cardStyle = (c: Card) => {
    if (leaving?.key === c.key) return { transform: `translate(${leaving.dir * 140}%, -4%) rotate(${leaving.dir * 24}deg)`, transition: 'transform .26s ease-in', opacity: 0.9 }
    if (drag) return { transform: `translate(${drag.x}px, ${drag.y * 0.3}px) rotate(${drag.x / 16}deg)`, transition: 'none' }
    return { transform: 'none', transition: 'transform .25s cubic-bezier(.3,1.4,.5,1)' }
  }
  const lean = drag ? Math.max(-1, Math.min(1, drag.x / SWIPE)) : leaving ? leaving.dir : 0

  const face = (c: Card) => {
    const fans = (c.act ? votes.get(c.act.id) ?? [] : []).map((id) => members.find((m) => m.id === id)).filter((m): m is Profile => !!m)
    return (
      <>
        <span className={cx('grid flex-1 place-items-center bg-gradient-to-br text-white/90', CAT_BG[c.draft.cat])}><CatGlyph cat={c.draft.cat} /></span>
        <span className="block space-y-1.5 bg-surface p-5">
          <span className="block font-display text-2xl leading-tight font-semibold text-ink">{c.draft.title}</span>
          <span className="block text-sm text-ink-3">
            {[c.draft.city, c.draft.price ? `≈ ${euros(c.draft.price, lang)} ${t('perPerson')}` : c.draft.price === 0 ? t('sw_free') : null, c.draft.hours ? `${c.draft.hours} h` : null].filter(Boolean).join(' · ')}
          </span>
          {fans.length > 0 && (
            <span className="flex items-center gap-2 pt-1 text-sm text-ink-2">
              <span className="flex -space-x-2">{fans.slice(0, 4).map((m) => <Avatar key={m.id} {...m} size={26} />)}</span>
              {t('sw_wants')}
            </span>
          )}
        </span>
      </>
    )
  }

  // Portal al <body>: tapa toda la app (también la barra inferior).
  return (
    <Dialog className="fixed inset-0 z-50 flex flex-col bg-page" label={t('sw_title')} onClose={onClose}>
      <div className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="font-display text-2xl font-semibold text-ink">{t('sw_title')}</p>
          <p className="text-sm text-ink-3">{t('sw_text')}</p>
        </div>
        <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-ink/10 text-ink hover:bg-ink/15" aria-label={t('done')}>
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative mx-auto w-full max-w-sm flex-1 px-4">
        {top ? (
          <>
            {next && (
              <div key={next.key} className="absolute inset-x-4 inset-y-0 flex scale-95 flex-col overflow-hidden rounded-3xl opacity-80 shadow-lg ring-1 ring-line">
                {face(next)}
              </div>
            )}
            <div key={top.key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}
              className="absolute inset-x-4 inset-y-0 flex cursor-grab touch-none flex-col overflow-hidden rounded-3xl shadow-2xl ring-1 ring-line select-none active:cursor-grabbing"
              style={cardStyle(top)}>
              {face(top)}
              <span className="pointer-events-none absolute top-6 left-6 -rotate-12 rounded-lg border-4 border-emerald-500 px-3 py-1 text-2xl font-black text-emerald-500 uppercase" style={{ opacity: Math.max(0, lean) }}>{t('sw_yes')}</span>
              <span className="pointer-events-none absolute top-6 right-6 rotate-12 rounded-lg border-4 border-rose-500 px-3 py-1 text-2xl font-black text-rose-500 uppercase" style={{ opacity: Math.max(0, -lean) }}>{t('sw_no')}</span>
            </div>
          </>
        ) : (
          <div className="grid h-full place-items-center text-center">
            <div className="space-y-3">
              <p className="text-6xl">🎉</p>
              <p className="font-display text-2xl font-semibold text-ink">{t('sw_done')}</p>
              <p className="text-sm text-ink-3">{matches.length ? `${matches.length} ${t('sw_matchesCount')}` : t('sw_doneText')}</p>
              <Button onClick={onClose}>{t('sw_seePlan')}</Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-8 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <button type="button" onClick={() => decide(-1)} disabled={!top} aria-label={t('sw_no')}
          className="grid h-16 w-16 place-items-center rounded-full bg-surface text-rose-500 shadow-lg ring-1 ring-line transition active:scale-90 disabled:opacity-40">
          <X className="h-8 w-8" strokeWidth={3} />
        </button>
        <span className="text-sm text-ink-3">{matches.length} {t(matches.length === 1 ? 'sw_match1' : 'sw_matches')}</span>
        <button type="button" onClick={() => decide(1)} disabled={!top} aria-label={t('sw_yes')}
          className="grid h-16 w-16 place-items-center rounded-full bg-surface text-emerald-500 shadow-lg ring-1 ring-line transition active:scale-90 disabled:opacity-40">
          <Heart className="h-8 w-8 fill-current" />
        </button>
      </div>

      {match && (
        <button type="button" onClick={() => setMatch(null)} className="sw-match fixed inset-0 z-10 grid place-items-center bg-black/75 p-8 text-center text-white">
          <span className="space-y-3">
            <span className="block font-display text-6xl font-semibold text-nest-300">{t('sw_match')}</span>
            <span className="block text-lg">{t('sw_matchText')}</span>
            <span className="block font-display text-2xl font-semibold">{match}</span>
            <span className="flex justify-center -space-x-2 pt-2">{members.slice(0, 6).map((m) => <Avatar key={m.id} {...m} size={40} />)}</span>
          </span>
        </button>
      )}
    </Dialog>
  )
}

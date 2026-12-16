import { useState } from 'react'
import { Check, ChevronDown, ExternalLink, MapPin, ThumbsUp, Trash2 } from 'lucide-react'
import CatIcon from './CatIcon'
import { mapsUrl, SLOTS, ticketsUrl, type Activity } from '../../lib/activities'
import { euros, parseEuros } from '../../lib/budget'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import type { Profile } from '../../lib/rooms'
import { Avatar, InlineEdit } from '../ui'

const selectCls = 'rounded-lg border border-ink/10 bg-inset px-2 py-1 text-xs text-ink-2 focus:border-nest-400 focus:outline-none'

/**
 * Una actividad de la pizarra: título y precio editables, día y momento, votos del grupo,
 * hecha/no hecha y enlaces a mapa y entradas.
 * Ya colocada en un día se ve limpia (momento del día y votos); los ajustes se abren con la flecha.
 */
export default function ActivityRow({ a, days, voters, me, showCity, onChange, onRemove, onVote }: {
  a: Activity
  /** Etiquetas de los días del viaje para el selector. */
  days: string[]
  voters: Profile[]
  me: string
  onChange: (a: Activity) => void
  onRemove: () => void
  /** Sin él, la votación está cerrada y el botón solo muestra los votos. */
  onVote?: () => void
  /** La ciudad solo se enseña en viajes con varias paradas. */
  showCity?: boolean
}) {
  const { t, lang } = useI18n()
  const voted = voters.some((v) => v.id === me)
  const set = (p: Partial<Activity>) => onChange({ ...a, ...p })
  const [open, setOpen] = useState(false)
  const tools = open || a.day === undefined
  return (
    <li className={cx('rounded-xl bg-ink/5 p-3 transition', a.done && 'opacity-60')}>
      <div className="flex items-start gap-3">
        <button type="button" onClick={() => set({ done: !a.done })} aria-pressed={!!a.done} aria-label={t('markDone')} title={t('markDone')}
          className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg ring-1 transition',
            a.done ? 'bg-emerald-500/30 ring-emerald-400' : 'bg-ink/5 ring-ink/10 hover:ring-ink/30')}>
          {a.done ? <Check className="h-4 w-4 text-emerald-700 dark:text-emerald-300" /> : <CatIcon cat={a.cat} className="h-auto w-auto bg-transparent" />}
        </button>
        <div className="min-w-0 flex-1">
          <InlineEdit quiet label={t('activity')} value={a.title} onCommit={(v) => set({ title: v.slice(0, 80) })}
            className={cx('font-medium text-ink', a.done && 'line-through')} />
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-3">
            <InlineEdit quiet type="number" label={t('pricePP')} value={a.price ?? 0}
              display={<span>{a.price ? `${euros(a.price, lang)} ${t('pp')}` : a.price === 0 ? t('freeEntry') : t('addPrice')}</span>}
              onCommit={(v) => set({ price: Math.min(parseEuros(v) ?? 0, 5000) })} />
            {a.day !== undefined && <span className="rounded-full bg-ink/5 px-1.5 font-medium text-ink-2">{t(`slot_${a.slot ?? 'pm'}`)}</span>}
            {a.hours ? <span>· ~{a.hours} h</span> : null}
            {showCity && a.city && <span>· {a.city}</span>}
          </p>
        </div>
        {/* Votar solo con grupo (o si ya hay votos que enseñar). */}
        {(onVote || voters.length > 0) && <button type="button" onClick={onVote} disabled={!onVote} aria-pressed={voted} title={t('vote')}
          className={cx('flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-sm ring-1 transition',
            voted ? 'bg-nest-500/30 text-ink ring-nest-400' : 'text-ink-2 ring-ink/10 enabled:hover:ring-ink/30')}>
          <ThumbsUp className="h-3.5 w-3.5" /> {voters.length || ''}
        </button>}
        {a.day !== undefined && (
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t('settings')} title={t('settings')}
            className="-mr-1 grid h-8 w-7 shrink-0 place-items-center rounded-md text-ink-3 hover:bg-ink/10 hover:text-ink">
            <ChevronDown className={cx('h-4 w-4 transition', open && 'rotate-180')} />
          </button>
        )}
      </div>
      {tools && <div className="mt-2 flex flex-wrap items-center gap-2 pl-12">
        <select aria-label={t('day')} className={selectCls} value={a.day ?? ''}
          onChange={(e) => set({ day: e.target.value === '' ? undefined : Number(e.target.value) })}>
          <option value="">{t('noDay')}</option>
          {days.map((d, i) => <option key={i} value={i}>{d}</option>)}
        </select>
        {a.day !== undefined && (
          <select aria-label={t('slot')} className={selectCls} value={a.slot ?? 'pm'} onChange={(e) => set({ slot: e.target.value as Activity['slot'] })}>
            {SLOTS.map((s) => <option key={s} value={s}>{t(`slot_${s}`)}</option>)}
          </select>
        )}
        {voters.length > 0 && (
          <span className="flex -space-x-1.5" title={voters.map((v) => v.name).join(', ')}>
            {voters.map((v) => <Avatar key={v.id} {...v} size={20} />)}
          </span>
        )}
        <span className="ml-auto flex items-center gap-1">
          <a href={mapsUrl(a)} target="_blank" rel="noreferrer" title={t('seeMap')} aria-label={t('seeMap')}
            className="rounded-md p-1.5 text-ink-3 hover:bg-ink/10 hover:text-ink"><MapPin className="h-4 w-4" /></a>
          {(a.price ?? 0) > 0 && (
            <a href={a.url || ticketsUrl(a, lang)} target="_blank" rel="noreferrer" title={t('tickets')} aria-label={t('tickets')}
              className="rounded-md p-1.5 text-ink-3 hover:bg-ink/10 hover:text-ink"><ExternalLink className="h-4 w-4" /></a>
          )}
          <button type="button" onClick={onRemove} title={t('remove')} aria-label={t('remove')}
            className="rounded-md p-1.5 text-ink-4 hover:bg-ink/10 hover:text-rose-600 dark:hover:text-rose-300"><Trash2 className="h-4 w-4" /></button>
        </span>
      </div>}
    </li>
  )
}

import { useState } from 'react'
import { Bath, Check, ChevronDown, ClipboardList, FileText, Home, Luggage, Plus, Shirt, Smartphone, Users, X, type LucideIcon } from 'lucide-react'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { PACK_CATEGORIES, packingList, packProgress, type PackCategory } from '../../lib/packing'
import type { Profile, Trip } from '../../lib/rooms'
import { EMPTY_PACK, type PackState } from '../../lib/tripDoc'
import { LuggageTag, Stamp } from '../paper'
import { Button, GlassCard } from '../ui'

const ICONS: Record<PackCategory | 'mine', LucideIcon> = {
  admin: ClipboardList, docs: FileText, home: Home, clothes: Shirt, toiletries: Bath, tech: Smartphone, extras: Luggage, mine: Plus,
}

interface Props {
  trip: Trip
  me: Profile
  members: Profile[]
  packs: ReadonlyMap<string, PackState>
  onPack: (p: PackState) => void
}

/**
 * Maleta de cada miembro: lista generada según destino, época e intereses, en tarjetas por categoría.
 * Se marca tocando; los objetos «del grupo» los lleva quien diga «lo llevo yo»; se puede quitar o añadir lo que quieras.
 */
export default function PackingPanel({ trip, me, members, packs, onPack }: Props) {
  const { t, lang } = useI18n()
  const [draft, setDraft] = useState('')
  /** Categoría abierta: sin tocar nada, la primera con cosas pendientes; `null` = todas plegadas. */
  const [openCat, setOpenCat] = useState<PackCategory | null>()
  const pack = packs.get(me.id) ?? EMPTY_PACK
  const items = packingList(trip).filter((i) => !pack.removed.includes(i.id))
  if (!trip.destination) return <p className="py-16 text-center text-sm text-ink-3">{t('pickFirst')}</p>

  const { done, total } = packProgress(trip, pack)
  const firstPending = PACK_CATEGORIES.find((c) => items.some((i) => i.category === c && !pack.checked.includes(i.id)))
  const toggle = (list: 'checked' | 'claims', id: string) =>
    onPack({ ...pack, [list]: pack[list].includes(id) ? pack[list].filter((x) => x !== id) : [...pack[list], id] })
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? '?'
  const claimers = (id: string) => [...packs].filter(([, p]) => p.claims.includes(id)).map(([mid]) => mid)
  const add = () => {
    const label = draft.trim().slice(0, 60)
    if (!label) return
    onPack({ ...pack, custom: [...pack.custom, { id: `c-${crypto.randomUUID().slice(0, 8)}`, label }] })
    setDraft('')
  }

  const tile = (id: string, label: string, extra: { qty?: number; shared?: boolean; onRemove: () => void }) => {
    const checked = pack.checked.includes(id)
    const who = extra.shared ? claimers(id) : []
    return (
      <li key={id} className="group flex min-h-11 items-center gap-2 border-t border-line py-1.5 first:border-0">
        <button type="button" onClick={() => toggle('checked', id)} aria-pressed={checked} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
          <span className={cx('grid h-5 w-5 shrink-0 place-items-center rounded-md border transition',
            checked ? 'border-nest-solid bg-nest-solid text-white' : 'border-ink-4')}>
            {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
          </span>
          <span className={cx('min-w-0 text-sm break-words', checked ? 'text-ink-3 line-through' : 'text-ink')}>
            {label}
            {extra.qty && extra.qty > 1 && <span className="ml-1.5 rounded bg-ink/10 px-1.5 text-xs text-ink-2">×{extra.qty}</span>}
          </span>
        </button>
        {/* «Lo llevo yo» reparte lo común (botiquín, altavoz…): solo tiene sentido si viaja más gente. */}
        {extra.shared && members.length > 1 && (
          <button type="button" onClick={() => toggle('claims', id)}
            className={cx('flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px]',
              who.length ? 'bg-nest-500/25 text-accent' : 'bg-amber-400/15 text-amber-800 dark:text-amber-300')}>
            <Users className="h-3 w-3" />
            {who.length ? who.map(nameOf).join(', ') : t('iBringIt')}
          </button>
        )}
        <button type="button" aria-label={`${t('remove')}: ${label}`} onClick={extra.onRemove}
          className="shrink-0 text-ink-4 opacity-0 group-hover:opacity-100 max-lg:opacity-40 focus-visible:opacity-100 hover:text-rose-600 dark:hover:text-rose-300"><X className="h-4 w-4" /></button>
      </li>
    )
  }

  return (
    <div className="space-y-4">
      {/* Cabecera como etiqueta de maleta: tu nombre y cuánto llevas hecho. */}
      <LuggageTag className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wider text-[#2b2118]/60 uppercase">{t('myPack')}</p>
          <p className="truncate font-display text-2xl font-semibold">{me.name}</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#2b2118]/15">
            <div className="h-full rounded-full bg-[#2b2118] transition-all" style={{ width: `${(done / Math.max(total, 1)) * 100}%` }} />
          </div>
        </div>
        {done === total && total > 0
          ? <Stamp className="shrink-0 border-[#2b2118]! text-[#2b2118]!">{t('packReady')}</Stamp>
          : <p className="shrink-0 font-mono text-lg font-semibold">{done}/{total}</p>}
      </LuggageTag>

      {/* Una sección por categoría, plegable: abierta solo la primera que aún tiene cosas por meter. */}
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        {PACK_CATEGORIES.map((c) => {
          const list = items.filter((i) => i.category === c)
          if (!list.length) return null
          const Icon = ICONS[c]
          const left = list.filter((i) => !pack.checked.includes(i.id)).length
          const isOpen = openCat === undefined ? c === firstPending : openCat === c
          return (
            <GlassCard key={c} className="px-4 py-1">
              <button type="button" aria-expanded={isOpen} onClick={() => setOpenCat(isOpen ? null : c)}
                className="flex w-full items-center gap-2 py-3 text-left font-semibold text-ink">
                <Icon className="h-4 w-4 text-accent" /> <span className="flex-1">{t(`pk_${c}`)}</span>
                {left ? <span className="text-sm font-normal text-ink-3">{list.length - left}/{list.length}</span> : <Check className="h-4 w-4 text-accent" strokeWidth={3} />}
                <ChevronDown className={cx('h-4 w-4 text-ink-4 transition', isOpen && 'rotate-180')} />
              </button>
              {isOpen && (
                <ul className="pb-2">
                  {list.map((i) => tile(i.id, i.label[lang], { qty: i.qty, shared: i.shared, onRemove: () => onPack({ ...pack, removed: [...pack.removed, i.id] }) }))}
                </ul>
              )}
            </GlassCard>
          )
        })}
        <GlassCard className="p-4">
          <p className="mb-3 flex items-center gap-2 font-semibold text-ink"><Plus className="h-4 w-4 text-accent" /> {t('pk_mine')}</p>
          <ul className="space-y-2">
            {pack.custom.map((c) => tile(c.id, c.label, { onRemove: () => onPack({ ...pack, custom: pack.custom.filter((x) => x.id !== c.id) }) }))}
          </ul>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); add() }}>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('packPh')} aria-label={t('addItem')} maxLength={60}
              className="min-w-0 flex-1 rounded-lg border border-ink/10 bg-inset px-3 py-1.5 text-sm text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none" />
            <Button type="submit" variant="ghost" className="px-2.5 py-1.5" aria-label={t('addItem')}><Plus className="h-4 w-4" /></Button>
          </form>
          {pack.removed.length > 0 && (
            <button type="button" onClick={() => onPack({ ...pack, removed: [] })} className="mt-3 text-xs text-ink-3 hover:text-ink">
              {t('restoreItems')} ({pack.removed.length})
            </button>
          )}
        </GlassCard>
      </div>
    </div>
  )
}

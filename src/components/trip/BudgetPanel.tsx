import { useState } from 'react'
import { Plus, RotateCcw, X } from 'lucide-react'
import { BASE_CATEGORIES, CATEGORIES, estimateTrip, euros, parseEuros, type BaseCategory, type Category } from '../../lib/budget'
import { useI18n } from '../../lib/i18n'
import { tripDays, type Trip, type TripMode } from '../../lib/rooms'
import { Receipt } from '../paper'
import { Button, InlineEdit } from '../ui'

const COLORS: Record<Category, string> = {
  travel: 'bg-sky-400', lodging: 'bg-nest-400', food: 'bg-amber-400', local: 'bg-slate-400', leisure: 'bg-emerald-400', extra: 'bg-pink-400',
}

interface Props {
  trip: Trip
  mode: TripMode
  onTrip: (patch: Partial<Trip>) => void
}

/**
 * Presupuesto del viaje: cifras clave y reparto por categorías.
 * Todo es editable: cada categoría se puede fijar a mano (y volver al cálculo) y se pueden añadir gastos propios.
 */
export default function BudgetPanel({ trip, mode, onTrip }: Props) {
  const { t, lang } = useI18n()
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const est = estimateTrip(trip, mode)
  if (!est) return <p className="py-16 text-center text-sm text-ink-3">{t('pickFirst')}</p>

  const days = tripDays(trip)
  const overrides = trip.overrides ?? {}
  const extras = trip.extras ?? []
  /** Línea de contexto bajo la cifra grande: duración (o coste al mes), personas y total del grupo. */
  const context = [
    est.monthly ? `${euros(est.monthly, lang)} ${t('perMonth').toLowerCase()}` : `${days} ${t('days').toLowerCase()}`,
    `${trip.travelers} ${t('people').toLowerCase()}`,
    `${euros(est.total, lang)} ${t('total').toLowerCase()}`,
  ].join(' · ')

  const setOverride = (c: BaseCategory, value: number | null) => {
    const next = { ...overrides }
    if (value === null) delete next[c]
    else next[c] = value
    onTrip({ overrides: next })
  }
  const addExtra = () => {
    const value = parseEuros(amount)
    if (!label.trim() || value === null) return
    onTrip({ extras: [...extras, { id: crypto.randomUUID().slice(0, 8), label: label.trim().slice(0, 60), amount: value }] })
    setLabel('')
    setAmount('')
  }

  return (
    <div className="space-y-4">
      {/* Presupuesto como ticket de caja: la cifra que importa arriba y cada partida en su línea. */}
      <Receipt className="space-y-3">
        <div className="font-sans">
          <p className="text-xs font-semibold tracking-wider uppercase opacity-60">{t('perPerson')}</p>
          <p className="font-display text-4xl leading-tight font-semibold">{euros(est.perPerson, lang)}</p>
          <p className="text-sm opacity-70">{context}</p>
        </div>
        <div className="flex h-2 overflow-hidden rounded-full bg-ink/5">
          {CATEGORIES.map((c) => (
            <div key={c} className={COLORS[c]} style={{ width: `${(est.breakdown[c] / Math.max(est.perPerson, 1)) * 100}%` }} />
          ))}
        </div>
        <ul className="space-y-2 border-t border-dashed border-(--paper-line) pt-3">
          {BASE_CATEGORIES.map((c) => (
            <li key={c} className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${COLORS[c]}`} /> {t(`c_${c}`)}
                {overrides[c] !== undefined && (
                  <button type="button" onClick={() => setOverride(c, null)} title={t('reset')} aria-label={t('reset')}
                    className="text-[10px] text-amber-800 dark:text-amber-300 hover:text-ink">
                    <RotateCcw className="inline h-3 w-3" /> {t('manual')}
                  </button>
                )}
              </span>
              <InlineEdit type="number" label={`${t('edit')} ${t(`c_${c}`)}`} value={est.breakdown[c]}
                display={<span className="font-semibold">{euros(est.breakdown[c], lang)}</span>}
                onCommit={(v) => { const n = parseEuros(v); if (n !== null) setOverride(c, n) }} />
            </li>
          ))}
        </ul>

        {/* Gastos añadidos por el grupo */}
        <div className="space-y-2 border-t border-dashed border-(--paper-line) pt-3">
          {extras.map((x) => (
            <div key={x.id} className="flex items-center justify-between gap-2 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${COLORS.extra}`} />
                <span className="truncate">{x.label}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="font-semibold">{euros(x.amount, lang)}</span>
                <button type="button" aria-label={t('remove')} onClick={() => onTrip({ extras: extras.filter((e) => e.id !== x.id) })}
                  className="text-ink-4 hover:text-rose-600 dark:hover:text-rose-300"><X className="h-4 w-4" /></button>
              </span>
            </div>
          ))}
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); addExtra() }}>
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t('expensePh')} aria-label={t('addExpense')} maxLength={60}
              className="min-w-0 flex-1 rounded-lg border border-ink/10 bg-inset px-3 py-1.5 text-sm text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none" />
            <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="€" aria-label={t('amount')} inputMode="decimal"
              className="w-20 rounded-lg border border-ink/10 bg-inset px-3 py-1.5 text-right text-sm text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none" />
            <Button type="submit" variant="ghost" className="px-2.5 py-1.5" aria-label={t('addExpense')} title={t('addExpense')}>
              <Plus className="h-4 w-4" />
            </Button>
          </form>
        </div>
        <p className="font-sans text-xs opacity-60">{t('estimateNote')}</p>
      </Receipt>
    </div>
  )
}

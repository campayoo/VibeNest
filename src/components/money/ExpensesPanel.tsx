import { useState } from 'react'
import { ArrowRight, Check, HandCoins, Plus, Receipt, Trash2 } from 'lucide-react'
import { cx } from '../../lib/cx'
import { balances, settle, spent, type Expense } from '../../lib/expenses'
import { useI18n } from '../../lib/i18n'
import type { Profile } from '../../lib/rooms'
import { Avatar, Button, GlassCard } from '../ui'

interface Props {
  me: Profile
  members: Profile[]
  expenses: Expense[]
  onPut: (e: Expense) => void
  onRemove: (id: string) => void
}

const field = 'rounded-lg border border-line bg-inset px-3 py-2 text-sm text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none'

/**
 * Gastos reales del grupo durante el viaje: quién pagó qué y entre quiénes,
 * saldo de cada uno y los pagos mínimos para quedar en paz (con «Hecho» para registrarlos).
 */
export default function ExpensesPanel({ me, members, expenses, onPut, onRemove }: Props) {
  const { t, lang } = useI18n()
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState(me.id)
  const [split, setSplit] = useState<string[]>([])
  const eur = (n: number) => n.toLocaleString(lang, { style: 'currency', currency: 'EUR' })
  const who = (id: string) => members.find((m) => m.id === id)
  const ids = members.map((m) => m.id)

  const bal = balances(expenses, ids)
  const debts = settle(bal)
  const total = spent(expenses)

  const value = Number(amount.replace(',', '.'))
  const valid = !!label.trim() && value > 0 && value < 100_000
  const add = () => {
    if (!valid) return
    onPut({
      id: crypto.randomUUID(), label: label.trim().slice(0, 60), amount: Math.round(value * 100) / 100, paidBy,
      split: split.length === ids.length ? [] : split, created: Date.now(),
    })
    setLabel('')
    setAmount('')
  }
  /** Quita o pone a alguien en el reparto (sin dejarlo vacío). Vacío en el estado = todo el grupo. */
  const toggle = (id: string) => setSplit((s) => {
    const base = s.length ? s : ids
    const next = base.includes(id) ? base.filter((x) => x !== id) : [...base, id]
    return next.length ? next : base
  })
  const inSplit = (id: string) => !split.length || split.includes(id)
  const settleWith = (from: string, to: string, amount: number) =>
    onPut({ id: crypto.randomUUID(), label: t('payment'), amount, paidBy: from, split: [to], transfer: true, created: Date.now() })

  return (
    <GlassCard className="space-y-5 p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-ink"><Receipt className="h-5 w-5 text-accent" /> {t('groupExpenses')}</h2>
        {/* El total aparece con el primer gasto: «0,00 € gastado» no dice nada. */}
        {expenses.length > 0 && <p className="ml-auto flex flex-col items-end">
          <span className="font-display text-2xl font-semibold text-ink">{eur(total)}</span>
          <span className="text-xs text-ink-3">{t('spentSoFar')}</span>
        </p>}
      </div>

      {/* Nuevo gasto */}
      <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); add() }}>
        <div className="grid grid-cols-[minmax(0,1fr)_6.5rem] gap-2">
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t('expenseWhat')} aria-label={t('expenseWhat')} maxLength={60} className={cx(field, 'min-w-0')} />
          <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="€" inputMode="decimal" aria-label={t('amount')} className={cx(field, 'min-w-0 text-right')} />
        </div>
        {/* Quién paga y entre quién solo importa con grupo; a solas todo es tuyo. */}
        {members.length > 1 && <div className="flex flex-wrap items-center gap-2 text-sm text-ink-3">
          {t('paidBy')}
          <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)} aria-label={t('paidBy')} className={cx(field, 'py-1')}>
            {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          {t('splitAmong')}
          {members.map((m) => (
            <button key={m.id} type="button" onClick={() => toggle(m.id)} aria-pressed={inSplit(m.id)}
              className={cx('flex items-center gap-1 rounded-full py-0.5 pr-2.5 pl-0.5 ring-1 transition',
                inSplit(m.id) ? 'bg-nest-500/15 text-ink ring-nest-400' : 'text-ink-4 opacity-60 ring-line')}>
              <Avatar {...m} size={20} /> {m.name}
            </button>
          ))}
        </div>}
        <Button type="submit" className="w-full py-2" disabled={!valid}><Plus className="h-4 w-4" /> {t('addExpenseShared')}</Button>
      </form>

      {/* Quedar en paz */}
      {expenses.length > 0 && (
        <div className="rounded-xl bg-inset p-4">
          <p className="mb-2 flex items-center gap-2 font-semibold text-ink"><HandCoins className="h-4 w-4 text-accent" /> {t('settleUp')}</p>
          {debts.length ? (
            <ul className="space-y-2">
              {debts.map((d) => {
                const from = who(d.from)
                const to = who(d.to)
                return (
                  <li key={`${d.from}-${d.to}`} className="flex flex-wrap items-center gap-2 text-sm">
                    {from && <Avatar {...from} size={22} />} <span className="font-medium text-ink">{from?.name}</span>
                    <ArrowRight className="h-4 w-4 text-ink-4" />
                    {to && <Avatar {...to} size={22} />} <span className="font-medium text-ink">{to?.name}</span>
                    <span className="ml-auto font-semibold text-ink">{eur(d.amount)}</span>
                    <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => settleWith(d.from, d.to, d.amount)}>
                      <Check className="h-3.5 w-3.5" /> {t('markPaid')}
                    </Button>
                  </li>
                )
              })}
            </ul>
          ) : <p className="text-sm text-emerald-700 dark:text-emerald-300">{t('allSettled')}</p>}
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-3">
            {members.map((m) => {
              const c = bal.get(m.id) ?? 0
              return (
                <span key={m.id}>{m.name}:{' '}
                  <span className={cx('font-medium', c > 0 ? 'text-emerald-700 dark:text-emerald-300' : c < 0 ? 'text-rose-600 dark:text-rose-300' : '')}>
                    {c > 0 ? '+' : ''}{eur(c / 100)}
                  </span>
                </span>
              )
            })}
          </p>
        </div>
      )}

      {/* Historial */}
      {expenses.length > 0 ? (
        <ul className="divide-y divide-line">
          {expenses.map((e) => {
            const payer = who(e.paidBy)
            return (
              <li key={e.id} className="group flex items-center gap-3 py-2.5 text-sm">
                {payer && <Avatar {...payer} size={28} />}
                <div className="min-w-0 flex-1">
                  <p className={cx('truncate font-medium text-ink', e.transfer && 'italic')}>{e.label}</p>
                  <p className="text-xs text-ink-3">
                    {payer?.name} {e.transfer ? `→ ${who(e.split[0])?.name ?? ''}` : `· ${e.split.length ? `${t('between')} ${e.split.length}` : t('everyone')}`}
                  </p>
                </div>
                <span className="font-semibold text-ink">{eur(e.amount)}</span>
                <button type="button" onClick={() => onRemove(e.id)} aria-label={t('remove')} title={t('remove')}
                  className="rounded-md p-1 text-ink-4 opacity-60 group-hover:opacity-100 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
              </li>
            )
          })}
        </ul>
      ) : <p className="text-sm text-ink-4">{t('noExpenses')}</p>}
      {members.length < 2 && <p className="text-xs text-ink-3">{t('inviteToSplit')}</p>}
    </GlassCard>
  )
}

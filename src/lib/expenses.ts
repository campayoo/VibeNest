/**
 * Gastos compartidos del grupo (quién pagó qué y entre quiénes) y cómo quedar en paz
 * con el mínimo de pagos. Importes en euros con céntimos.
 */
export interface Expense {
  id: string
  label: string
  /** Importe total (€). */
  amount: number
  /** Quién pagó (id de miembro). */
  paidBy: string
  /** Entre quiénes se reparte; vacío = entre todo el grupo. En un pago entre personas, quién lo recibe. */
  split: string[]
  /** Pago para saldar una deuda (no es un gasto del viaje). */
  transfer?: boolean
  created: number
}

export interface Settlement {
  from: string
  to: string
  amount: number
}

const cents = (n: number) => Math.round(n * 100)

/** Saldo de cada miembro en céntimos: positivo = le deben, negativo = debe. */
export function balances(expenses: Expense[], members: string[]): Map<string, number> {
  const bal = new Map(members.map((m) => [m, 0]))
  const add = (m: string, c: number) => bal.set(m, (bal.get(m) ?? 0) + c)
  for (const e of expenses) {
    const total = cents(e.amount)
    const among = e.split.length ? e.split : members
    if (!among.length) continue
    add(e.paidBy, total)
    // Reparto exacto: los céntimos que sobran van a los primeros.
    const share = Math.floor(total / among.length)
    among.forEach((m, i) => add(m, -(share + (i < total - share * among.length ? 1 : 0))))
  }
  return bal
}

/** Pagos mínimos (voraz: el que más debe paga al que más le deben) para dejar todos los saldos a cero. */
export function settle(bal: Map<string, number>): Settlement[] {
  const debt = [...bal].filter(([, c]) => c < 0).map(([m, c]) => ({ m, c: -c })).sort((a, b) => b.c - a.c)
  const cred = [...bal].filter(([, c]) => c > 0).map(([m, c]) => ({ m, c })).sort((a, b) => b.c - a.c)
  const out: Settlement[] = []
  let i = 0
  let j = 0
  while (i < debt.length && j < cred.length) {
    const c = Math.min(debt[i].c, cred[j].c)
    if (c > 0) out.push({ from: debt[i].m, to: cred[j].m, amount: c / 100 })
    debt[i].c -= c
    cred[j].c -= c
    if (!debt[i].c) i++
    if (!cred[j].c) j++
  }
  return out
}

/** Total gastado en el viaje (sin contar los pagos para saldar). */
export const spent = (expenses: Expense[]) => expenses.filter((e) => !e.transfer).reduce((s, e) => s + e.amount, 0)

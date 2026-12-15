/**
 * Fechas comunes: cada miembro marca los días que puede viajar (elemento sincronizado «avail:<id>»)
 * y la app busca las ventanas de N días en las que coincide más gente, prefiriendo las que empiezan en viernes.
 */
import { plusDays, type Profile } from './rooms'

/** Días que puede cada miembro (ISO yyyy-mm-dd). */
export type Availability = Map<string, Set<string>>

export interface DateWindow {
  start: string
  end: string
  /** Miembros que pueden todos los días de la ventana. */
  who: Profile[]
}

const weekday = (iso: string) => new Date(iso + 'T12:00:00').getDay()

/** Cuántos miembros pueden cada día marcado. */
export function dayCounts(avail: Availability): Map<string, number> {
  const out = new Map<string, number>()
  for (const days of avail.values()) for (const d of days) out.set(d, (out.get(d) ?? 0) + 1)
  return out
}

/**
 * Mejores ventanas de `length` días: más gente disponible primero; a igualdad, las que empiezan
 * en viernes (o en fin de semana) y las más cercanas. Sin solapes entre las propuestas.
 */
export function bestWindows(avail: Availability, members: Profile[], length: number, max = 3): DateWindow[] {
  const days = [...dayCounts(avail).keys()].sort()
  if (!days.length) return []
  const candidates: Array<DateWindow & { score: number }> = []
  for (const start of days) {
    const span = Array.from({ length }, (_, i) => plusDays(start, i))
    const who = members.filter((m) => span.every((d) => avail.get(m.id)?.has(d)))
    if (!who.length) continue
    const wd = weekday(start)
    candidates.push({ start, end: span.at(-1)!, who, score: who.length * 10 + (wd === 5 ? 2 : wd === 6 || wd === 4 ? 1 : 0) })
  }
  candidates.sort((a, b) => b.score - a.score || a.start.localeCompare(b.start))
  const picked: DateWindow[] = []
  for (const c of candidates) {
    if (picked.length >= max) break
    if (picked.some((p) => c.start <= p.end && p.start <= c.end)) continue
    picked.push({ start: c.start, end: c.end, who: c.who })
  }
  return picked
}

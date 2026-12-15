import { Trophy, Vote } from 'lucide-react'
import type { Suggestion } from '../../ai'
import { estimate, euros } from '../../lib/budget'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { tripDays, type Profile, type Room } from '../../lib/rooms'
import { Avatar, Button, GlassCard } from '../ui'

interface Props {
  room: Room
  me: Profile
  votes: Map<string, string[]>
  onVote: (destId: string) => void
  /** Cierra la votación con el destino elegido. */
  onDecide: (dest: Suggestion) => void
}

/**
 * «¿A dónde vamos?»: el grupo vota entre las opciones propuestas (un voto por persona, se puede cambiar).
 * Cualquiera puede cerrar la votación con el más votado; el precio de cada opción ayuda a decidir.
 */
export default function DestinationVote({ room, me, votes, onVote, onDecide }: Props) {
  const { t, lang } = useI18n()
  const { trip } = room
  const options = trip.candidates ?? []
  const count = (id: string) => votes.get(id)?.length ?? 0
  const total = Math.max(options.reduce((s, o) => s + count(o.id), 0), 1)
  const winner = [...options].sort((a, b) => count(b.id) - count(a.id))[0]
  const cost = { mode: room.mode, days: tripDays(trip), airport: trip.airport, people: 1 }

  return (
    <GlassCard className="space-y-3 p-5">
      <p className="flex items-center gap-2 text-xl font-semibold text-ink"><Vote className="h-5 w-5 text-accent" /> {t('whereTo')}</p>
      <p className="text-sm text-ink-3">{t('whereToText')}</p>
      <ul className="space-y-2">
        {options.map((o) => {
          const mine = votes.get(o.id)?.includes(me.id)
          const who = (votes.get(o.id) ?? []).map((id) => room.members.find((m) => m.id === id)).filter((m): m is Profile => !!m)
          return (
            <li key={o.id}>
              <button type="button" onClick={() => onVote(o.id)} aria-pressed={!!mine}
                className={cx('w-full rounded-2xl p-3 text-left transition', mine ? 'bg-accent/10 ring-2 ring-accent' : 'bg-inset hover:bg-ink/5')}>
                <span className="flex items-center gap-3">
                  <span className="text-2xl">{o.flag}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{o.city}</span>
                    <span className="block text-sm text-ink-3">≈ {euros(estimate(o, cost).perPerson, lang)} {t('pp')}</span>
                  </span>
                  <span className="flex -space-x-2">{who.map((m) => <Avatar key={m.id} name={m.name} color={m.color} emoji={m.emoji} size={26} />)}</span>
                  <span className="w-6 text-right font-bold text-ink">{count(o.id)}</span>
                </span>
                <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-ink/10">
                  <span className="block h-full rounded-full bg-nest-500 transition-all" style={{ width: `${(count(o.id) / total) * 100}%` }} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {winner && count(winner.id) > 0 && (
        <Button className="w-full" onClick={() => onDecide(winner)}>
          <Trophy className="h-4 w-4" /> {t('decideDest')} {winner.flag} {winner.city}
        </Button>
      )}
    </GlassCard>
  )
}

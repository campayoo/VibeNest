import { useState } from 'react'
import { Bot, Cpu } from 'lucide-react'
import { suggestDestinations, type IdeasResult } from '../../ai'
import { useI18n } from '../../lib/i18n'
import type { Trip, TripMode } from '../../lib/rooms'
import { GlassCard } from '../ui'
import IdeaCard from './IdeaCard'
import TripForm from './TripForm'

interface Props {
  trip: Trip
  mode: TripMode
  onTrip: (patch: Partial<Trip>) => void
}

/** Pestaña «Ideas»: el grupo describe el viaje y la IA (o el motor local) propone destinos. */
export default function IdeasPanel({ trip, mode, onTrip }: Props) {
  const { t, lang } = useI18n()
  const [wish, setWish] = useState('')
  const [loading, setLoading] = useState(false)
  const [source, setSource] = useState<IdeasResult['source'] | null>(null)

  const generate = async () => {
    setLoading(true)
    const res = await suggestDestinations({ ...trip, lang, mode, wish: wish.trim() || undefined })
    setSource(res.source)
    onTrip({ ideas: res.suggestions })
    setLoading(false)
  }

  const ideas = trip.ideas ?? []
  return (
    <div className="space-y-4">
      <GlassCard className="p-5">
        <TripForm trip={trip} wish={wish} loading={loading} onChange={onTrip} onWish={setWish} onGenerate={generate} />
      </GlassCard>

      {source && (
        <p className="flex items-center gap-2 px-1 text-xs text-slate-400">
          {source === 'ai' ? <Bot className="h-4 w-4 text-nest-300" /> : <Cpu className="h-4 w-4" />}
          {source === 'ai' ? t('byAi') : t('byLocal')}
        </p>
      )}

      {ideas.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {ideas.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} trip={trip} mode={mode}
              selected={trip.destination?.id === idea.id}
              onChoose={() => onTrip({ destination: idea })} />
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-slate-400">{t('ideasEmpty')}</p>
      )}
    </div>
  )
}

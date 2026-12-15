import { useState } from 'react'
import { CalendarDays, Check, LogOut, UserPlus } from 'lucide-react'
import AppHeader from '../components/AppHeader'
import ScenePanel from '../components/ScenePanel'
import TripModePicker from '../components/TripModePicker'
import BudgetPanel from '../components/trip/BudgetPanel'
import IdeasPanel from '../components/trip/IdeasPanel'
import { Avatar, Button, GlassCard, Segmented } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { saveRoom, shareLink, tripDays, type Room, type Trip } from '../lib/rooms'
import { navigate } from '../lib/useHashRoute'

type Tab = 'ideas' | 'budget' | 'room'

/** Panel del viaje: cabecera con destino y grupo, y pestañas Ideas · Presupuesto · Campamento. */
export default function Lobby({ initial }: { initial: Room }) {
  const { t, lang } = useI18n()
  const [room, setRoom] = useState(initial)
  const [tab, setTab] = useState<Tab>(initial.trip.destination ? 'budget' : 'ideas')
  const [copied, setCopied] = useState(false)
  const { trip } = room

  /** Aplica un cambio a la sala y lo persiste. */
  const update = (patch: Partial<Room>) => {
    const next = { ...room, ...patch }
    saveRoom(next)
    setRoom(next)
  }
  const updateTrip = (patch: Partial<Trip>) => update({ trip: { ...trip, ...patch } })

  const invite = async () => {
    await navigator.clipboard.writeText(shareLink(room))
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const dateFmt = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' })
  const dest = trip.destination

  return (
    <>
      <AppHeader>
        <Button variant="ghost" onClick={() => navigate('#/')} className="py-2">
          <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{t('back')}</span>
        </Button>
      </AppHeader>

      <main className="relative z-10 mx-auto max-w-6xl space-y-5 px-6 pb-16">
        <GlassCard className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs tracking-wide text-slate-400 uppercase">
              {room.name} · <span className="font-mono text-nest-300">{room.code}</span>
            </p>
            <h1 className="truncate text-2xl font-bold text-white sm:text-3xl">
              {dest ? `${dest.flag} ${dest.city}, ${dest.country}` : t('noDestination')}
            </h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-slate-300">
              <CalendarDays className="h-4 w-4" />
              {dateFmt.format(new Date(trip.start))} – {dateFmt.format(new Date(trip.end))} · {tripDays(trip)} {t('days')} ·{' '}
              {trip.travelers} {t('people')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex -space-x-2" title={t('members')}>
              {room.members.map((m) => <Avatar key={m.id} {...m} />)}
            </span>
            <Button variant="ghost" onClick={invite} className="py-2">
              {copied ? <Check className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {copied ? t('copied') : t('copyLink')}
            </Button>
            <TripModePicker value={room.mode} onChange={(mode) => update({ mode })} />
          </div>
        </GlassCard>

        <Segmented value={tab} onChange={setTab} className="max-w-md"
          options={[
            { value: 'ideas', label: t('tabIdeas') },
            { value: 'budget', label: t('tabSummary') },
            { value: 'room', label: t('tabRoom') },
          ]} />

        {tab === 'ideas' && <IdeasPanel trip={trip} mode={room.mode} onTrip={updateTrip} />}
        {tab === 'budget' && <BudgetPanel trip={trip} mode={room.mode} />}
        {tab === 'room' && (
          <div className="space-y-2">
            <ScenePanel interactive mode={room.mode} travelers={trip.travelers} className="aspect-[4/3] w-full sm:aspect-[16/9]" />
            <p className="text-center text-xs text-slate-400">{t('roomNote')}</p>
          </div>
        )}

        <p className="px-1 text-xs text-slate-500">{t('localNote')}</p>
      </main>
    </>
  )
}

import { useEffect, useState } from 'react'
import { CalendarDays, Check, CloudOff, LogOut, UserPlus } from 'lucide-react'
import AppHeader from '../components/AppHeader'
import ScenePanel from '../components/ScenePanel'
import TripModePicker from '../components/TripModePicker'
import BudgetPanel from '../components/trip/BudgetPanel'
import IdeasPanel from '../components/trip/IdeasPanel'
import { Avatar, Button, GlassCard, Segmented } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { rememberTrip, shareLink, tripDays, type Profile } from '../lib/rooms'
import { useTripDoc } from '../lib/tripDoc'
import { navigate } from '../lib/useHashRoute'

type Tab = 'ideas' | 'budget' | 'room'

/** Panel del viaje sincronizado: cabecera con destino y grupo, y pestañas Ideas · Presupuesto · Campamento. */
export default function Lobby({ code, me }: { code: string; me: Profile }) {
  const { t, lang } = useI18n()
  const { room, ready, status, isMember, setMeta, setTrip, join } = useTripDoc(code, me)
  const [tab, setTab] = useState<Tab | null>(null)
  const [copied, setCopied] = useState(false)

  // Al abrir el viaje: entrar al grupo si aún no estamos y recordarlo en este dispositivo.
  useEffect(() => {
    if (!room) return
    if (!isMember) join()
    rememberTrip(code, room.name)
  }, [room, isMember, join, code])

  const header = (
    <AppHeader>
      {status === 'offline' && <CloudOff className="h-4 w-4 text-amber-300" aria-label={t('syncOffline')} />}
      <Button variant="ghost" onClick={() => navigate('#/')} className="py-2">
        <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{t('back')}</span>
      </Button>
    </AppHeader>
  )

  if (!room) {
    return (
      <>
        {header}
        <main className="relative z-10 mx-auto grid max-w-md place-items-center gap-4 px-6 py-24 text-center text-slate-300">
          {ready ? (
            <>
              <p>{t('notFound')}</p>
              <Button onClick={() => navigate('#/')}>{t('goHome')}</Button>
            </>
          ) : (
            <p className="animate-pulse">{t('loadingTrip')}</p>
          )}
        </main>
      </>
    )
  }

  const { trip } = room
  const current: Tab = tab ?? (trip.destination ? 'budget' : 'ideas')
  const dest = trip.destination
  const dateFmt = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' })

  const invite = async () => {
    await navigator.clipboard.writeText(shareLink(code))
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <>
      {header}
      <main className="relative z-10 mx-auto max-w-6xl space-y-5 px-4 pb-16 sm:px-6">
        <GlassCard className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs tracking-wide text-slate-400 uppercase">
              {room.name} · <span className="font-mono text-nest-300">{code}</span>
            </p>
            <h1 className="truncate text-2xl font-bold text-white sm:text-3xl">
              {dest ? `${dest.flag} ${dest.city}, ${dest.country}` : t('noDestination')}
            </h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-slate-300">
              <CalendarDays className="h-4 w-4 shrink-0" />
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
            <TripModePicker value={room.mode} onChange={(mode) => setMeta({ mode })} />
          </div>
        </GlassCard>

        <Segmented value={current} onChange={setTab} className="max-w-md"
          options={[
            { value: 'ideas', label: t('tabIdeas') },
            { value: 'budget', label: t('tabSummary') },
            { value: 'room', label: t('tabRoom') },
          ]} />

        {current === 'ideas' && <IdeasPanel trip={trip} mode={room.mode} onTrip={(p) => setTrip(p, true)} />}
        {current === 'budget' && <BudgetPanel trip={trip} mode={room.mode} />}
        {current === 'room' && (
          <div className="space-y-2">
            <ScenePanel interactive mode={room.mode} travelers={trip.travelers} className="aspect-[4/3] w-full sm:aspect-[16/9]" />
            <p className="text-center text-xs text-slate-400">{t('roomNote')}</p>
          </div>
        )}
      </main>
    </>
  )
}

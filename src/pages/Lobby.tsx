import { useEffect, useState } from 'react'
import { CalendarDays, Check, CloudOff, LogOut, Pencil, Plane, UserPlus } from 'lucide-react'
import AppHeader from '../components/AppHeader'
import ScenePanel from '../components/ScenePanel'
import BudgetPanel from '../components/trip/BudgetPanel'
import DestinationPanel from '../components/trip/DestinationPanel'
import RouteCard from '../components/trip/RouteCard'
import TripWizard, { type Step } from '../components/wizard/TripWizard'
import { Avatar, Button, GlassCard, InlineEdit, Segmented } from '../components/ui'
import { stayTitle } from '../data/stays'
import { useI18n } from '../lib/i18n'
import { rememberTrip, shareLink, tripDays, type Profile } from '../lib/rooms'
import { useTripDoc } from '../lib/tripDoc'
import { navigate } from '../lib/useHashRoute'

type Tab = 'overview' | 'room'

/**
 * Página de un viaje sincronizado.
 * Sin destino (viaje nuevo) muestra el asistente de 3 pasos; después, el panel con resumen y campamento.
 */
export default function Lobby({ code, me }: { code: string; me: Profile }) {
  const { t, lang } = useI18n()
  const { room, ready, status, isMember, setMeta, setTrip, join } = useTripDoc(code, me)
  const [editing, setEditing] = useState<Step | null>(null)
  const [tab, setTab] = useState<Tab>('overview')
  const [copied, setCopied] = useState(false)

  // Al abrir el viaje: entrar al grupo si aún no estamos y recordarlo en este dispositivo.
  useEffect(() => {
    if (!room) return
    if (!isMember) join()
    rememberTrip(code, room.name)
  }, [room, isMember, join, code])

  // Viaje sin destino: abrir el asistente una sola vez (así no se cierra solo al elegir destino a mitad).
  const [autoOpened, setAutoOpened] = useState(false)
  if (room && !room.trip.destination && !autoOpened) {
    setAutoOpened(true)
    setEditing('basics')
  }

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
  const dest = trip.destination
  const wizardStep = editing
  const dateFmt = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' })
  const updateTrip = (p: Parameters<typeof setTrip>[0]) => setTrip(p, true)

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
              <InlineEdit label={t('tripName')} value={room.name} onCommit={(name) => setMeta({ name: name.slice(0, 40) })} /> · <span className="font-mono text-nest-300">{code}</span>
            </p>
            <h1 className="truncate text-2xl font-bold text-white sm:text-3xl">
              {dest ? `${dest.flag} ${dest.city}${dest.country ? `, ${dest.country}` : ''}` : t('noDestination')}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-slate-300">
              <CalendarDays className="h-4 w-4 shrink-0" />
              {dateFmt.format(new Date(trip.start))} – {dateFmt.format(new Date(trip.end))} · {tripDays(trip)} {t('days')} ·{' '}
              {trip.travelers} {t('people')}
              <span className="inline-flex items-center gap-1 text-slate-400">
                · <Plane className="h-3.5 w-3.5" /> {trip.airport}{dest?.iata ? ` → ${dest.iata}` : ''}
              </span>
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
          </div>
        </GlassCard>

        {wizardStep ? (
          <TripWizard key={wizardStep} room={room} initial={wizardStep} onTrip={updateTrip}
            onMode={(mode) => setMeta({ mode })} onDone={() => setEditing(null)} />
        ) : (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Segmented value={tab} onChange={setTab} className="sm:w-72"
                options={[{ value: 'overview', label: t('tabSummary') }, { value: 'room', label: t('tabRoom') }]} />
              <div className="flex gap-2 overflow-x-auto">
                {([['basics', 'editBasics'], ['destination', 'changeDest'], ['stay', 'changeStay']] as const).map(([s, k]) => (
                  <Button key={s} variant="ghost" onClick={() => setEditing(s)} className="shrink-0 py-1.5 text-sm">
                    <Pencil className="h-3.5 w-3.5" /> {t(k)}
                  </Button>
                ))}
              </div>
            </div>

            {tab === 'overview' ? (
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                <div className="space-y-5">
                  <RouteCard trip={trip} mode={room.mode} className="aspect-square w-full lg:aspect-auto lg:h-[26rem]" />
                  <DestinationPanel trip={trip} onTrip={updateTrip} />
                </div>
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    {t('tripMode')}: <span className="font-medium text-white">{t(room.mode)}</span>
                    {trip.stay && (
                      <> · {t('stayLabel')}: <span className="font-medium text-white">{stayTitle(trip.stay, trip.customStay, lang)}</span></>
                    )}
                  </p>
                  <BudgetPanel trip={trip} mode={room.mode} onTrip={updateTrip} />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <ScenePanel interactive mode={room.mode} travelers={trip.travelers} className="aspect-[4/3] w-full sm:aspect-[16/9]" />
                <p className="text-center text-xs text-slate-400">{t('roomNote')}</p>
              </div>
            )}
          </>
        )}
      </main>
    </>
  )
}

import { useEffect, useState } from 'react'
import { CalendarDays, Check, CloudOff, MessageCircle, Pencil, Plane, UserPlus } from 'lucide-react'
import AppHeader from '../components/AppHeader'
import BudgetPanel from '../components/trip/BudgetPanel'
import DestinationPanel from '../components/trip/DestinationPanel'
import RouteCard from '../components/trip/RouteCard'
import TripWizard, { type Step } from '../components/wizard/TripWizard'
import LookPanel from '../components/trip/LookPanel'
import HomeSection from '../components/home/HomeSection'
import PlanBoard from '../components/plan/PlanBoard'
import ExpensesPanel from '../components/money/ExpensesPanel'
import TripInfo from '../components/trip/TripInfo'
import PackingPanel from '../components/trip/PackingPanel'
import ProfileEditor from '../components/trip/ProfileEditor'
import StopsPanel from '../components/trip/StopsPanel'
import TripNav, { type Section } from '../components/trip/TripNav'
import { Avatar, Button, GlassCard, InlineEdit } from '../components/ui'
import type { RoomAction } from '../three/furniture/specs'
import { stayTitle } from '../data/stays'
import { useI18n } from '../lib/i18n'
import { cx } from '../lib/cx'
import { usePlacePhoto } from '../lib/photos'
import { rememberTrip, shareLink, tripDays, updateProfile, type Profile } from '../lib/rooms'
import { resolveTheme, useApplyTheme } from '../lib/theme'
import { useTripDoc } from '../lib/tripDoc'
import { navigate } from '../lib/useHashRoute'
import { pushProfile, pushTrip, useSession } from '../sync/auth'


const ROOM_TARGET: Record<Exclude<RoomAction, 'sleep'>, Section> = { pack: 'pack', money: 'money', plan: 'plan', route: 'trip' }

/**
 * Página de un viaje sincronizado.
 * Sin destino (viaje nuevo) muestra el asistente de 3 pasos; después, el panel con resumen y campamento.
 */
export default function Lobby({ code, me: initialMe }: { code: string; me: Profile }) {
  const { t, lang } = useI18n()
  const [me, setMe] = useState(initialMe)
  const [editingProfile, setEditingProfile] = useState(false)
  const { room, packs, activities, votes, expenses, decor, ready, status, isMember, setMeta, setTrip, setPack, putActivity, removeActivity, toggleVote, putExpense, removeExpense, setDecor, join } = useTripDoc(code, me)
  const [editing, setEditing] = useState<Step | null>(null)
  const [section, setSection] = useState<Section>('trip')
  const [copied, setCopied] = useState(false)

  // Al abrir el viaje: entrar al grupo si aún no estamos y recordarlo en este dispositivo.
  useEffect(() => {
    if (!room) return
    if (!isMember) join()
    rememberTrip(code, room.name)
  }, [room, isMember, join, code])
  // En la cuenta solo cuando cambia el nombre (no en cada cambio del viaje).
  const tripName = room?.name
  const session = useSession()
  useEffect(() => {
    if (tripName !== undefined) void pushTrip(code, tripName)
  }, [code, tripName, session])

  // Viaje sin destino: abrir el asistente una sola vez (así no se cierra solo al elegir destino a mitad).
  const [autoOpened, setAutoOpened] = useState(false)
  if (room && !room.trip.destination && !autoOpened) {
    setAutoOpened(true)
    setEditing('basics')
  }

  // Aspecto del viaje: color (bandera o elegido) y foto de portada. Hooks antes de cualquier return.
  useApplyTheme(resolveTheme(room?.trip.theme, room?.trip.destination?.flag))
  const photo = usePlacePhoto(room?.trip.destination?.city, room?.trip.cover, room?.trip.destination?.id)

  const header = (
    <AppHeader>
      {status === 'offline' && <CloudOff className="h-4 w-4 text-amber-600 dark:text-amber-300" aria-label={t('syncOffline')} />}
    </AppHeader>
  )

  if (!room) {
    return (
      <>
        {header}
        <main className="relative z-10 mx-auto grid max-w-md place-items-center gap-4 px-6 py-24 text-center text-ink-2">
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

  /** Cambia de sección y vuelve arriba (en móvil la barra inferior está siempre a mano). */
  const go = (s: Section) => {
    setSection(s)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  /** Tocar un objeto de la habitación abre su parte del viaje (las camas las gestiona la propia casa). */
  const onRoomAction = (action: Exclude<RoomAction, 'sleep'>) => go(ROOM_TARGET[action])

  // Lo que se escribe en la pizarra 3D: primero lo que tiene día, luego lo más votado.
  const board = [...activities]
    .sort((a, b) => (a.day ?? 999) - (b.day ?? 999) || (votes.get(b.id)?.length ?? 0) - (votes.get(a.id)?.length ?? 0))
    .map((a) => a.title)

  const link = shareLink(code)
  const inviteText = `${t('inviteText')} ${dest ? `${dest.flag} ${dest.city}` : room.name}`
  /** En el móvil abre el menú de compartir del sistema; en el ordenador copia el enlace. */
  const invite = async () => {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      return navigator.share({ title: room.name, text: inviteText, url: link }).catch(() => {})
    }
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <>
      {header}
      <main className="relative z-10 mx-auto max-w-6xl space-y-5 px-4 pb-28 sm:px-6 lg:pb-16">
        {/* Con foto de portada la cabecera va en oscuro para que el texto se lea sobre la imagen. */}
        <GlassCard className={cx('relative overflow-hidden', photo && 'dark bg-slate-900!')}>
          {photo && <img src={photo} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} className="absolute inset-0 h-full w-full object-cover" />}
          <div className={cx('absolute inset-0', photo && 'bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-slate-950/10 lg:bg-gradient-to-r')} />
          <div className={cx('relative flex flex-col gap-4 p-5 lg:flex-row lg:items-end lg:justify-between', photo && 'min-h-56 justify-end')}>
          <div className="min-w-0">
            <p className="text-xs tracking-wide text-ink-3 uppercase">
              <InlineEdit label={t('tripName')} value={room.name} onCommit={(name) => setMeta({ name: name.slice(0, 40) })} /> · <span className="font-mono text-accent">{code}</span>
            </p>
            <h1 className="truncate text-2xl font-bold text-ink sm:text-3xl">
              {dest ? `${dest.flag} ${dest.city}${dest.country ? `, ${dest.country}` : ''}` : t('noDestination')}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-ink-2">
              <CalendarDays className="h-4 w-4 shrink-0" />
              {dateFmt.format(new Date(trip.start))} – {dateFmt.format(new Date(trip.end))} · {tripDays(trip)} {t('days')} ·{' '}
              {trip.travelers} {t('people')}
              <span className="inline-flex items-center gap-1 text-ink-3">
                · <Plane className="h-3.5 w-3.5" /> {trip.airport}{dest?.iata ? ` → ${dest.iata}` : ''}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex -space-x-2" title={t('members')}>
              {room.members.map((m) => m.id === me.id
                ? <button key={m.id} type="button" onClick={() => setEditingProfile(true)} title={t('editProfile')} aria-label={t('editProfile')}
                    className="rounded-full ring-2 ring-nest-400 transition hover:scale-110"><Avatar {...m} /></button>
                : <Avatar key={m.id} {...m} />)}
            </span>
            <Button variant="ghost" onClick={invite} className="py-2">
              {copied ? <Check className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {copied ? t('copied') : t('copyLink')}
            </Button>
            <a href={`https://wa.me/?text=${encodeURIComponent(`${inviteText}: ${link}`)}`} target="_blank" rel="noreferrer"
              className="grid h-10 w-10 place-items-center rounded-xl bg-[#25d366] text-white transition hover:brightness-110" title="WhatsApp" aria-label="WhatsApp">
              <MessageCircle className="h-5 w-5" />
            </a>
          </div>
          </div>
        </GlassCard>
        {editingProfile && (
          <ProfileEditor me={me} onClose={() => setEditingProfile(false)}
            onSave={(p) => { setMe(updateProfile(p)); void pushProfile(p); setEditingProfile(false) }} />
        )}

        {wizardStep ? (
          <TripWizard key={wizardStep} room={room} initial={wizardStep} onTrip={updateTrip}
            onMode={(mode) => setMeta({ mode })} onDone={() => setEditing(null)} />
        ) : (
          <div className="lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-6">
            <TripNav value={section} onChange={go} />
            <div className="space-y-5">
              {section === 'trip' && (
                <>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {([['basics', 'editBasics'], ['destination', 'changeDest'], ['stay', 'changeStay']] as const).map(([s, k]) => (
                      <Button key={s} variant="ghost" onClick={() => setEditing(s)} className="shrink-0 py-1.5 text-sm">
                        <Pencil className="h-3.5 w-3.5" /> {t(k)}
                      </Button>
                    ))}
                  </div>
                  <TripInfo trip={trip} />
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                    <RouteCard trip={trip} mode={room.mode} className="aspect-square w-full lg:aspect-auto lg:h-[26rem]" />
                    <div className="space-y-4">
                      <p className="text-sm text-ink-2">
                        {t(`k_${trip.kind ?? 'getaway'}`)} · {t('tripMode')}: <span className="font-medium text-ink">{t(room.mode)}</span>
                        {trip.stay && (
                          <> · {t('stayLabel')}: <span className="font-medium text-ink">{stayTitle(trip.stay, trip.customStay, lang)}</span></>
                        )}
                      </p>
                      {trip.kind !== 'stay' && <StopsPanel trip={trip} onTrip={updateTrip} />}
                      <DestinationPanel trip={trip} onTrip={updateTrip} />
                      <LookPanel trip={trip} onTrip={updateTrip} />
                    </div>
                  </div>
                </>
              )}
              {section === 'plan' && (
                <PlanBoard trip={trip} me={me} members={room.members} activities={activities} votes={votes}
                  onPut={putActivity} onRemove={removeActivity} onVote={toggleVote} />
              )}
              {section === 'money' && (
                <>
                  <ExpensesPanel me={me} members={room.members} expenses={expenses} onPut={putExpense} onRemove={removeExpense} />
                  <BudgetPanel trip={trip} mode={room.mode} onTrip={updateTrip} />
                </>
              )}
              {section === 'pack' && <PackingPanel trip={trip} me={me} members={room.members} packs={packs} onPack={setPack} />}
              {section === 'home' && (
                <HomeSection trip={trip} mode={room.mode} members={room.members} decor={decor} onDecor={setDecor}
                  board={board} onAction={onRoomAction} />
              )}
            </div>
          </div>
        )}
      </main>
    </>
  )
}

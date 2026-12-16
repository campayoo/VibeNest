import { useEffect, useState } from 'react'
import { CloudOff } from 'lucide-react'
import { cx } from '../lib/cx'
import { flyBird } from '../lib/bird'
import { track } from '../lib/track'
import AppHeader from '../components/AppHeader'
import BudgetPanel from '../components/trip/BudgetPanel'
import TripWizard, { type Step } from '../components/wizard/TripWizard'
import HomeSection from '../components/home/HomeSection'
import PlanBoard from '../components/plan/PlanBoard'
import ExpensesPanel from '../components/money/ExpensesPanel'
import SecretBudgetCard from '../components/money/SecretBudgetCard'
import { estimateTrip } from '../lib/budget'
import PackingPanel from '../components/trip/PackingPanel'
import ProfileEditor from '../components/trip/ProfileEditor'
import Summary from '../components/trip/Summary'
import AlbumSection from '../components/album/AlbumSection'
import SwipeDeck from '../components/plan/SwipeDeck'
import StorySheet from '../components/board/StorySheet'
import TripBoard, { type BoardTarget } from '../components/board/TripBoard'
import HouseHero, { type HouseAction } from '../components/trip/HouseHero'
import TripStrip from '../components/trip/TripStrip'
import TripNav, { TripSideNav, type Section } from '../components/trip/TripNav'
import TripSettings from '../components/trip/TripSettings'
import DatesPanel from '../components/trip/DatesPanel'
import { BackHeader, Button, Segmented } from '../components/ui'
import type { RoomAction } from '../three/furniture/specs'
import { useI18n } from '../lib/i18n'
import { displayName, recentDetails, rememberTrip, tripPlace, updateProfile, type Profile } from '../lib/rooms'
import { resolveTheme, useApplyTheme } from '../lib/theme'
import { EMPTY_PACK, useTripDoc } from '../lib/tripDoc'
import { navigate } from '../lib/useHashRoute'
import { useTitle } from '../lib/useTitle'
import { useProfile } from '../lib/useProfile'

/** Secciones que abren los objetos de la casa (las camas y el mapa se tratan aparte). */
const ROOM_TARGET: Record<'pack' | 'money' | 'plan', Section> = { pack: 'pack', money: 'money', plan: 'plan' }

/**
 * Página de un viaje sincronizado.
 * Sin destino (viaje nuevo) abre el asistente. Después, el inicio es la casa 3D del viaje: cada objeto
 * abre su parte (Plan, Dinero, Maleta, camas, ruta, invitar) y debajo va el resumen con «qué falta».
 */
export default function Lobby({ code, me: initialMe }: { code: string; me: Profile }) {
  const { t } = useI18n()
  // Perfil siempre al día (si llega de la cuenta desde otro dispositivo, el viaje lo usa al momento).
  const profile = useProfile() ?? initialMe
  const [editingProfile, setEditingProfile] = useState(false)
  const {
    me, room, packs, activities, votes, expenses, photos, availability, destVotes, decor, ready, status, isMember,
    setMeta, setTrip, setPack, putActivity, removeActivity, toggleVote, putExpense, removeExpense, putPhoto, removePhoto, setAvailability, voteDestination, setDecor, join,
  } = useTripDoc(code, profile)
  useTitle(room ? displayName(room.name, room.code, tripPlace(room.trip), t('newTrip')) : null)
  const [editing, setEditing] = useState<Step | null>(null)
  /** El asistente está creando el viaje (dos pantallas) y no cambiando un dato suelto. */
  const [creating, setCreating] = useState(false)
  const [section, setSection] = useState<Section>('summary')
  const [moneyTab, setMoneyTab] = useState<'expenses' | 'budget'>('expenses')
  /** Cómo se abrió la casa grande: para decorar o para ver las camas. */
  const [homeFocus, setHomeFocus] = useState<'decorate' | 'beds' | null>(null)
  /** Tablero del plan (se abre con la pizarra de la casa). */
  const [boardOpen, setBoardOpen] = useState(false)
  /** Resumen del viaje para compartir (al volver). */
  /** Story abierta: «plan» (Nos vamos) antes del viaje o «wrapped» (resumen) al volver. */
  const [story, setStory] = useState<'plan' | 'wrapped' | null>(null)
  /** Decidir deslizando (planes con «match» del grupo). */
  const [swiping, setSwiping] = useState(false)

  // Al abrir el viaje: entrar al grupo si aún no estamos y recordarlo en este dispositivo.
  useEffect(() => {
    if (!room) return
    if (!isMember) {
      join()
      track('join')
    }
    rememberTrip(code, room.name, recentDetails(room))
  }, [room, isMember, join, code])

  // Viaje sin destino: abrir el asistente una sola vez (así no se cierra solo al elegir destino a mitad).
  const [autoOpened, setAutoOpened] = useState(false)
  if (room && !room.trip.destination && !room.trip.candidates?.length && !autoOpened) {
    setAutoOpened(true)
    setCreating(true)
    setEditing('destination')
  }

  // Color del viaje (bandera o elegido). Hook antes de cualquier return.
  useApplyTheme(resolveTheme(room?.trip.theme, room?.trip.destination?.flag))

  const header = (
    <AppHeader tripNav>
      {status === 'offline' && <CloudOff className="h-4 w-4 text-amber-800 dark:text-amber-300" aria-label={t('syncOffline')} />}
    </AppHeader>
  )

  if (!room) {
    return (
      <>
        {header}
        <main className="relative z-10 mx-auto grid max-w-md place-items-center gap-4 px-6 py-24 text-center text-ink-2">
          {ready ? (
            <>
              <p><span className="mb-1 block font-display text-xl font-semibold text-ink">{t('deadInvite')}</span>{t('deadInviteText')}</p>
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
  const updateTrip = (p: Parameters<typeof setTrip>[0]) => setTrip(p, true)

  /** Cambia de sección y vuelve arriba (en móvil la barra inferior está siempre a mano). */
  const go = (s: Section) => {
    setSection(s)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  /** Desde la casa decorable, los objetos abren su sección; el mapa vuelve al inicio, a la ruta. */
  const onRoomAction = (action: Exclude<RoomAction, 'sleep'>) => (action === 'route' ? showRoute() : go(ROOM_TARGET[action]))
  const showRoute = () => {
    setSection('summary')
    requestAnimationFrame(() => document.getElementById('trip-route')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }
  /** Objetos y botones de la casa de inicio. */
  const onHouse = (a: Exclude<HouseAction, 'invite'>) => {
    if (a === 'board') return setBoardOpen(true)
    if (a === 'album') return go('album')
    if (a === 'swipe') return setSwiping(true)
    if (a === 'route') return showRoute()
    if (a === 'sleep' || a === 'decorate') {
      setHomeFocus(a === 'sleep' ? 'beds' : 'decorate')
      return go('home')
    }
    go(ROOM_TARGET[a])
  }

  // Lo que se escribe en la pizarra 3D: primero lo que tiene día, luego lo más votado.
  const board = [...activities]
    .sort((a, b) => (a.day ?? 999) - (b.day ?? 999) || (votes.get(b.id)?.length ?? 0) - (votes.get(a.id)?.length ?? 0))
    .map((a) => a.title)

  return (
    <>
      {header}
      {/* En el ordenador, las secciones del viaje van en una columna fija a la izquierda desde arriba; en el móvil, en la barra inferior. */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-6">
        {/* Mientras se crea el viaje no hay secciones a las que ir: el asistente ocupa el centro. */}
        {creating ? <div className="hidden lg:block" /> : <TripSideNav value={section} onChange={(s) => { setEditing(null); go(s) }} />}
        <div className={cx('min-w-0 space-y-5', creating && 'lg:mx-auto lg:w-full lg:max-w-2xl')}>
        {editingProfile && (
          <ProfileEditor me={me} onClose={() => setEditingProfile(false)}
            onSave={(p) => { updateProfile({ ...profile, ...p, id: profile.id }); setEditingProfile(false) }} />
        )}

        {swiping && (
          <SwipeDeck code={code} trip={trip} me={me} members={room.members} activities={activities} votes={votes}
            onPut={putActivity} onVote={toggleVote} onClose={() => { setSwiping(false); go('plan') }} />
        )}
        {story && <StorySheet room={room} activities={activities} expenses={expenses} kind={story} onClose={() => setStory(null)} />}
        {boardOpen && (
          <TripBoard room={room} activities={activities} expenses={expenses} photos={photos} pack={packs.get(me.id) ?? EMPTY_PACK} onClose={() => setBoardOpen(false)}
            onOpen={(target: BoardTarget) => {
              setBoardOpen(false)
              if (target === 'stay' || target === 'dest') return setEditing(target === 'dest' ? 'destination' : 'stay')
              if (target === 'route') return showRoute()
              go(target)
            }} />
        )}
        {editing ? (
          <TripWizard key={editing} room={room} create={creating} initial={editing} onTrip={updateTrip}
            onMode={(mode) => setMeta({ mode })} onDone={() => { if (creating) flyBird(); setEditing(null); setCreating(false) }} />
        ) : section === 'settings' ? (
          <TripSettings room={room} me={me} photos={photos} onBack={() => go('summary')} onTrip={updateTrip}
            onRename={(name) => setMeta({ name })} onEdit={setEditing} onEditProfile={() => setEditingProfile(true)} />
        ) : section === 'album' ? (
          <>
            <BackHeader title={t('al_title')} backLabel={t('nav_summary')} onBack={() => go('summary')} />
            <AlbumSection code={code} me={me} members={room.members} photos={photos} onPut={putPhoto} onRemove={removePhoto} />
          </>
        ) : section === 'dates' ? (
          <DatesPanel trip={trip} me={me} members={room.members} availability={availability} onMine={setAvailability}
            onUse={(d) => { setTrip(d); go('summary') }} onBack={() => go('summary')} />
        ) : (
          <>
            {section === 'summary' && (
              <HouseHero room={room} decor={decor} board={board} onSettings={() => go('settings')}
                onAction={(a) => a !== 'invite' && onHouse(a)} />
            )}
            <div className="space-y-5">
                {(section === 'plan' || section === 'money' || section === 'pack') && <TripStrip room={room} title={t(`nav_${section}`)} />}
                {section === 'summary' && (
                  <Summary room={room} activities={activities} pack={packs.get(me.id) ?? EMPTY_PACK} datesMarked={availability.size}
                    me={me} destVotes={destVotes} onVoteDest={voteDestination} onTrip={updateTrip} onEdit={setEditing} go={go} onStory={setStory} />
                )}
                {section === 'plan' && (
                  <PlanBoard trip={trip} me={me} members={room.members} activities={activities} votes={votes}
                    onPut={putActivity} onRemove={removeActivity} onVote={toggleVote} onTrip={updateTrip} onSwipe={() => setSwiping(true)} />
                )}
                {section === 'money' && (
                  <>
                    <Segmented value={moneyTab} onChange={setMoneyTab} className="max-w-md"
                      options={[{ value: 'expenses', label: t('expensesTab') }, { value: 'budget', label: t('budgetTab') }]} />
                    {moneyTab === 'expenses'
                      ? <ExpensesPanel me={me} members={room.members} expenses={expenses} onPut={putExpense} onRemove={removeExpense} />
                      : (
                        <>
                          <SecretBudgetCard code={code} me={me} members={room.members} planned={estimateTrip(trip, room.mode)?.perPerson} />
                          <BudgetPanel trip={trip} mode={room.mode} onTrip={updateTrip} />
                        </>
                      )}
                  </>
                )}
                {section === 'pack' && <PackingPanel trip={trip} me={me} members={room.members} packs={packs} onPack={setPack} />}
                {section === 'home' && (
                  <>
                    <BackHeader title={t('houseCard')} backLabel={t('nav_summary')} onBack={() => go('summary')} />
                    <HomeSection key={homeFocus ?? ''} trip={trip} mode={room.mode} members={room.members} decor={decor} onDecor={setDecor}
                      board={board} onAction={onRoomAction} startEditing={homeFocus === 'decorate'} focusBeds={homeFocus === 'beds'} />
                  </>
                )}
            </div>
          </>
        )}
        </div>
      </main>
      {/* La barra del viaje está en todas sus pantallas (también álbum, ajustes, fechas y decorar), menos en el asistente. */}
      {!editing && <TripNav value={section} onChange={(s) => { setEditing(null); go(s) }} />}
    </>
  )
}

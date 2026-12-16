import { track } from '../../lib/track'
import type { ReactNode } from 'react'
import { Check, ChevronRight, MessageCircle, Trash2, UserPlus } from 'lucide-react'
import { stayTitle } from '../../data/stays'
import type { Photo } from '../../lib/album'
import { useI18n, type TKey } from '../../lib/i18n'
import { displayName, forgetTrip, type Profile, type Room, type Trip } from '../../lib/rooms'
import { navigate } from '../../lib/useHashRoute'
import { Avatar, BackHeader, Button, GlassCard, InlineEdit } from '../ui'
import type { Step } from '../wizard/TripWizard'
import { useTripDates } from '../../lib/useTripDates'
import DestinationPanel from './DestinationPanel'
import LookPanel from './LookPanel'
import StopsPanel from './StopsPanel'
import { useInvite } from './useInvite'

interface Props {
  room: Room
  me: Profile
  onBack: () => void
  onTrip: (p: Partial<Trip>) => void
  onRename: (name: string) => void
  onEdit: (s: Step) => void
  onEditProfile: () => void
  /** Fotos del álbum, para elegir portada. */
  photos: Photo[]
}

/** Título de grupo de ajustes. */
const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-2">
    <h2 className="text-xs font-semibold tracking-wide text-ink-3 uppercase">{title}</h2>
    {children}
  </section>
)

/** Fila tocable de ajustes: etiqueta, valor actual y flecha. */
const Row = ({ label, value, onClick }: { label: string; value: ReactNode; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="flex min-h-14 w-full items-center gap-3 px-4 text-left">
    <span className="flex-1 text-ink">{label}</span>
    <span className="max-w-[55%] truncate text-sm text-ink-3">{value}</span>
    <ChevronRight className="h-4 w-4 shrink-0 text-ink-4" />
  </button>
)

/**
 * Ajustes del viaje en una sola pantalla: datos (con acceso al asistente), ruta y destino,
 * aspecto, grupo e invitaciones. Así el resumen queda limpio y todo lo editable está en un sitio.
 */
export default function TripSettings({ room, me, photos, onBack, onTrip, onRename, onEdit, onEditProfile }: Props) {
  const { t, lang } = useI18n()
  const dates = useTripDates()
  const { invite, copied, whatsapp } = useInvite(room)
  const { trip } = room
  const rows: Array<[TKey, ReactNode, Step]> = [
    ['stepDestination', trip.destination ? `${trip.destination.flag} ${trip.destination.city}` : t('notChosen'), 'destination'],
    ['datesPeople', `${dates(trip)} · ${trip.travelers} ${t('people')} · ${trip.airport}`, 'when'],
    ['stayLabel', trip.stay ? stayTitle(trip.stay, trip.customStay, lang) : t('notChosen'), 'stay'],
  ]
  const leave = () => {
    forgetTrip(room.code)
    navigate('#/')
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <BackHeader title={t('settings')} backLabel={t('backToSummary')} onBack={onBack} />

      <Group title={t('theTrip')}>
        <GlassCard className="overflow-hidden">
          <div className="flex min-h-14 items-center gap-3 px-4">
            <span className="flex-1 text-ink">{t('tripName')}</span>
            <InlineEdit label={t('tripName')} value={displayName(room.name, room.code, trip.destination?.city)}
              onCommit={(n) => onRename(n.slice(0, 40))} className="text-sm text-ink-2" />
          </div>
          {rows.map(([label, value, step]) => (
            <div key={step} className="border-t border-line"><Row label={t(label)} value={value} onClick={() => onEdit(step)} /></div>
          ))}
          <div className="flex min-h-14 items-center gap-3 border-t border-line px-4">
            <span className="flex-1 text-ink">{t('tripCode')}</span>
            <span className="font-mono text-sm text-accent">{room.code}</span>
          </div>
        </GlassCard>
        {trip.kind !== 'stay' && <StopsPanel trip={trip} onTrip={onTrip} />}
        {/* Ciudad, país, bandera y gasto diario a mano: solo para quien lo necesite (destino propio, datos raros). */}
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-1 text-sm text-ink-3 hover:text-ink">
            <ChevronRight className="h-4 w-4 transition group-open:rotate-90" /> {t('advancedDest')}
          </summary>
          <div className="mt-2"><DestinationPanel trip={trip} onTrip={onTrip} /></div>
        </details>
      </Group>

      <Group title={t('members')}>
        <GlassCard className="overflow-hidden">
          {room.members.map((m) => (
            <div key={m.id} className="flex min-h-14 items-center gap-3 border-t border-line px-4 first:border-0">
              <Avatar {...m} size={30} />
              <span className="flex-1 text-ink">{m.name}</span>
              {m.id === me.id && (
                <button type="button" onClick={onEditProfile} className="text-sm font-medium text-accent">{t('editProfile')}</button>
              )}
            </div>
          ))}
          <div className="flex gap-2 border-t border-line p-3">
            <Button variant="ghost" onClick={(e) => void invite(e.currentTarget)} className="flex-1">
              {copied ? <Check className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />} {copied ? t('copied') : t('copyLink')}
            </Button>
            <a href={whatsapp} target="_blank" rel="noreferrer" onClick={() => track('invite_share')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#25d366] px-4 py-2.5 font-medium text-white transition hover:brightness-110">
              <MessageCircle className="h-5 w-5" /> WhatsApp
            </a>
          </div>
        </GlassCard>
      </Group>

      <Group title={t('look')}>
        <LookPanel trip={trip} photos={photos} onTrip={onTrip} />
      </Group>

      <button type="button" onClick={leave}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-rose-300 font-medium text-rose-700 dark:border-rose-400/40 dark:text-rose-300">
        <Trash2 className="h-4 w-4" /> {t('dangerLeave')}
      </button>
    </div>
  )
}

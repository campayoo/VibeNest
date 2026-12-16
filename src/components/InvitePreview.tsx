import { useEffect } from 'react'
import { useI18n } from '../lib/i18n'
import { localizePlace } from '../lib/localize'
import type { Profile } from '../lib/rooms'
import type { TripMeta } from '../lib/tripDoc'
import { useTripSync } from '../sync/useTrip'
import { Avatar } from './ui'

/**
 * Lo primero que ve quien abre una invitación: a qué viaje le invitan y quién va ya.
 * Saber que «Ana y 3 más» esperan en Lisboa convence más que un formulario vacío.
 * Si el enlace no lleva a ningún viaje (código mal copiado o viaje borrado) lo dice ya y avisa con `onMissing`,
 * para que el acceso ofrezca empezar uno nuevo en vez de un «Entrar» que fallaría. Sin conexión no se juzga.
 */
export default function InvitePreview({ code, onMissing }: { code: string; onMissing?: () => void }) {
  const { t, lang } = useI18n()
  const { snap } = useTripSync(code)
  const meta = snap.items.get('meta')?.data as TripMeta | undefined
  const members = [...snap.items.values()]
    .filter((i) => i.kind === 'member' && !i.deleted && typeof (i.data as Profile)?.name === 'string')
    .map((i) => i.data as Profile)
  const missing = snap.ready && snap.status !== 'offline' && !meta
  useEffect(() => {
    if (missing) onMissing?.()
  }, [missing, onMissing])
  if (missing) return <p role="status" className="text-sm text-ink-2"><span className="block font-semibold text-ink">{t('deadInvite')}</span>{t('deadInviteText')}</p>
  if (!meta || typeof meta !== 'object') return <p className="font-semibold text-ink">{t('invitedTitle')}</p>
  const dest = meta.trip?.destination && localizePlace(meta.trip.destination, lang)
  const first = members[0]?.name
  return (
    <div className="space-y-2">
      <p className="text-sm text-ink-3">{t('invitedTitle')}</p>
      <p className="font-display text-2xl font-semibold text-ink">
        {dest ? `${dest.flag} ${dest.city}` : meta.name}
      </p>
      {members.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="flex -space-x-2">{members.slice(0, 5).map((m) => <Avatar key={m.id} {...m} size={28} />)}</span>
          <span className="text-sm text-ink-2">
            {members.length > 1 ? `${first} ${t('andMore').replace('{n}', String(members.length - 1))}` : `${first} ${t('waitsForYou')}`}
          </span>
        </div>
      )}
    </div>
  )
}

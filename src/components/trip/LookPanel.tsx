import { Check, Flag, ImageIcon, Palette } from 'lucide-react'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import type { Trip } from '../../lib/rooms'
import { flagTheme, PRESETS, resolveTheme } from '../../lib/theme'
import { mediaUrl, type Photo } from '../../lib/album'
import { GlassCard } from '../ui'

/**
 * Aspecto del viaje: color (el de la bandera por defecto, uno sugerido o cualquiera) y foto de portada
 * (la del destino o una del álbum del grupo). Lo ve todo el grupo.
 */
export default function LookPanel({ trip, photos, onTrip }: { trip: Trip; photos: Photo[]; onTrip: (p: Partial<Trip>) => void }) {
  const { t } = useI18n()
  const covers = photos.filter((p) => p.type === 'image').slice(-12).reverse()
  const flag = flagTheme(trip.destination?.flag)
  const current = resolveTheme(trip.theme, trip.destination?.flag).accent
  const pick = (accent: string) => onTrip({ theme: { accent, alt: trip.theme?.alt ?? flag?.alt ?? '#10b981' } })

  return (
    <GlassCard className="space-y-4 p-5">
      <div>
        <p className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-ink-3 uppercase"><Palette className="h-3.5 w-3.5" /> {t('tripColor')}</p>
        <div className="flex flex-wrap items-center gap-2">
          {flag && (
            <button type="button" onClick={() => onTrip({ theme: undefined })}
              className={cx('flex h-8 items-center gap-1.5 rounded-full px-3 text-xs ring-2', !trip.theme ? 'bg-ink/15 text-ink ring-ink' : 'bg-ink/5 text-ink-2 ring-transparent')}>
              <Flag className="h-3.5 w-3.5" /> {trip.destination?.flag}
              <span className="h-3 w-3 rounded-full" style={{ background: flag.accent }} />
              <span className="h-3 w-3 rounded-full" style={{ background: flag.alt }} />
            </button>
          )}
          {PRESETS.map((c) => (
            <button key={c} type="button" aria-label={c} onClick={() => pick(c)}
              className={cx('grid h-8 w-8 place-items-center rounded-full ring-2', trip.theme && current === c ? 'ring-ink' : 'ring-transparent')}
              style={{ background: c }}>
              {trip.theme && current === c && <Check className="h-4 w-4 text-slate-950" />}
            </button>
          ))}
          <label className="relative grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-full bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]" title={t('anyColor')}>
            <input type="color" value={current} onChange={(e) => pick(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label={t('anyColor')} />
          </label>
        </div>
      </div>
      {/* Portada: la foto del destino o una del álbum del grupo (nada de pegar enlaces). */}
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-xs font-medium tracking-wide text-ink-3 uppercase"><ImageIcon className="h-3.5 w-3.5" /> {t('coverPhoto')}</p>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button type="button" onClick={() => onTrip({ cover: undefined })}
            className={cx('grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-inset text-2xl ring-2', !trip.cover ? 'ring-ink' : 'ring-transparent')}
            title={t('coverDest')} aria-label={t('coverDest')}>{trip.destination?.flag ?? '🌍'}</button>
          {covers.map((p) => {
            const url = mediaUrl(p.path)
            return (
              <button key={p.id} type="button" onClick={() => onTrip({ cover: url })} aria-label={p.caption || t('coverPhoto')}
                className={cx('h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2', trip.cover === url ? 'ring-ink' : 'ring-transparent')}>
                <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            )
          })}
        </div>
        <p className="text-xs text-ink-4">{covers.length ? t('coverNote') : t('coverNoPhotos')}</p>
      </div>
    </GlassCard>
  )
}

import { useState } from 'react'
import { Check, Flag, ImageIcon, Palette } from 'lucide-react'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import type { Trip } from '../../lib/rooms'
import { flagTheme, PRESETS, resolveTheme } from '../../lib/theme'
import { Button, GlassCard } from '../ui'

/**
 * Aspecto del viaje: color (el de la bandera por defecto, uno sugerido o cualquiera) y foto de portada
 * (la del destino o una URL propia). Lo ve todo el grupo.
 */
export default function LookPanel({ trip, onTrip }: { trip: Trip; onTrip: (p: Partial<Trip>) => void }) {
  const { t } = useI18n()
  const [cover, setCover] = useState(trip.cover ?? '')
  const flag = flagTheme(trip.destination?.flag)
  const current = resolveTheme(trip.theme, trip.destination?.flag).accent
  const pick = (accent: string) => onTrip({ theme: { accent, alt: trip.theme?.alt ?? flag?.alt ?? '#10b981' } })
  const validCover = /^https:\/\/\S+$/i.test(cover.trim())

  return (
    <GlassCard className="space-y-4 p-5">
      <div>
        <p className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wide text-slate-400 uppercase"><Palette className="h-3.5 w-3.5" /> {t('tripColor')}</p>
        <div className="flex flex-wrap items-center gap-2">
          {flag && (
            <button type="button" onClick={() => onTrip({ theme: undefined })}
              className={cx('flex h-8 items-center gap-1.5 rounded-full px-3 text-xs ring-2', !trip.theme ? 'bg-white/15 text-white ring-white' : 'bg-white/5 text-slate-300 ring-transparent')}>
              <Flag className="h-3.5 w-3.5" /> {trip.destination?.flag}
              <span className="h-3 w-3 rounded-full" style={{ background: flag.accent }} />
              <span className="h-3 w-3 rounded-full" style={{ background: flag.alt }} />
            </button>
          )}
          {PRESETS.map((c) => (
            <button key={c} type="button" aria-label={c} onClick={() => pick(c)}
              className={cx('grid h-8 w-8 place-items-center rounded-full ring-2', trip.theme && current === c ? 'ring-white' : 'ring-transparent')}
              style={{ background: c }}>
              {trip.theme && current === c && <Check className="h-4 w-4 text-slate-950" />}
            </button>
          ))}
          <label className="relative grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-full bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]" title={t('anyColor')}>
            <input type="color" value={current} onChange={(e) => pick(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label={t('anyColor')} />
          </label>
        </div>
      </div>
      <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (validCover || !cover.trim()) onTrip({ cover: cover.trim() || undefined }) }}>
        <p className="flex items-center gap-2 text-xs font-medium tracking-wide text-slate-400 uppercase"><ImageIcon className="h-3.5 w-3.5" /> {t('coverPhoto')}</p>
        <div className="flex gap-2">
          <input value={cover} onChange={(e) => setCover(e.target.value)} placeholder={t('coverPh')} type="url" aria-label={t('coverPhoto')}
            className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-950/50 px-3 py-1.5 text-sm text-white placeholder:text-slate-500 focus:border-nest-400 focus:outline-none" />
          <Button type="submit" variant="ghost" className="py-1.5 text-sm" disabled={!!cover.trim() && !validCover}>{t('save')}</Button>
        </div>
        <p className="text-xs text-slate-500">{t('coverNote')}</p>
      </form>
    </GlassCard>
  )
}

import { useState } from 'react'
import { CloudRain, Hourglass, Plug, Sun, Wallet } from 'lucide-react'
import { COUNTRY_INFO, isoFromFlag, needsAdapter } from '../../data/countryInfo'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import type { Trip } from '../../lib/rooms'
import { tripPhase, useRate, useWeather } from '../../lib/tripInfo'
import { GlassCard } from '../ui'

function Tile({ icon: Icon, title, children }: { icon: typeof Sun; title: string; children: React.ReactNode }) {
  return (
    <GlassCard className="p-4">
      <p className="mb-1 flex items-center gap-1.5 text-xs font-medium tracking-wide text-ink-3 uppercase"><Icon className="h-3.5 w-3.5 text-accent" /> {title}</p>
      {children}
    </GlassCard>
  )
}

/**
 * Lo práctico del destino de un vistazo: cuenta atrás, tiempo esperado, cambio de moneda
 * (con conversor rápido) y si hace falta adaptador de enchufe.
 */
export default function TripInfo({ trip, countdown: showCountdown = true }: { trip: Trip; countdown?: boolean }) {
  const { t, lang } = useI18n()
  const dest = trip.destination
  const wx = useWeather(dest?.lat, dest?.lon, trip.start, trip.end)
  const weather = wx === 'error' ? null : wx
  const info = dest ? COUNTRY_INFO[isoFromFlag(dest.flag) ?? ''] : undefined
  const fx = useRate(info?.[0])
  const rate = fx === 'error' ? null : fx
  const [amount, setAmount] = useState('20')
  if (!dest) return null

  const when = tripPhase(trip.start, trip.end)
  const countdown = when.phase === 'before' ? (when.left > 1 ? `${when.left} ${t('days')}` : t('tomorrow'))
    : when.phase === 'during' ? `${t('dayN')} ${when.day}/${when.total}` : t('tripOver')
  const nf = (n: number, d = 2) => n.toLocaleString(lang, { maximumFractionDigits: n >= 100 ? 0 : d })

  return (
    <div className={cx('grid grid-cols-2 gap-3 [&>*:last-child:nth-child(odd)]:col-span-2', showCountdown && 'lg:grid-cols-4 lg:[&>*:last-child:nth-child(odd)]:col-span-1')}>
      {showCountdown && <Tile icon={Hourglass} title={when.phase === 'before' ? t('countdown') : t('onTrip')}>
        <p className="font-display text-2xl font-semibold text-ink">{countdown}</p>
      </Tile>}
      <Tile icon={weather && weather.rainyDays > weather.days / 3 ? CloudRain : Sun} title={weather?.kind === 'forecast' ? t('forecast') : t('typicalWeather')}>
        {weather ? (
          <>
            <p className="font-display text-2xl font-semibold text-ink">{weather.max}° <span className="text-base text-ink-3">/ {weather.min}°</span></p>
            <p className="text-xs text-ink-3">{weather.rainyDays ? `${weather.rainyDays} ${t('rainyDays')}` : t('noRain')}</p>
          </>
        ) : <p className="text-sm text-ink-4">{wx === 'error' ? t('weatherUnavailable') : '…'}</p>}
      </Tile>
      {info && (
        <Tile icon={Wallet} title={t('currency')}>
          {info[0] === 'EUR' ? (
            <p className="font-display text-2xl font-semibold text-ink">€ <span className="text-sm font-normal text-ink-3">{t('sameCurrency')}</span></p>
          ) : rate ? (
            <>
              <p className="text-sm text-ink-2">1 € ≈ <span className="font-semibold text-ink">{nf(rate)} {info[0]}</span></p>
              <label className="mt-1 flex flex-wrap items-center gap-x-1 text-sm whitespace-nowrap text-ink-3">
                <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" aria-label="€"
                  className="w-14 rounded-md bg-inset px-1.5 py-0.5 text-right text-ink focus:outline-none" />
                € = <span className="font-medium text-ink">{nf((Number(amount.replace(',', '.')) || 0) * rate, 0)} {info[0]}</span>
              </label>
            </>
          ) : <p className="text-sm text-ink-4">{info[0]}</p>}
        </Tile>
      )}
      {info && (
        <Tile icon={Plug} title={t('plugs')}>
          <p className="font-display text-2xl font-semibold text-ink">{info[1]}</p>
          <p className="text-xs text-ink-3">{needsAdapter(info[1]) ? t('needAdapter') : t('noAdapter')}</p>
        </Tile>
      )}
    </div>
  )
}

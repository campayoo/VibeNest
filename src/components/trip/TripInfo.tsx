import { useState } from 'react'
import { CloudRain, Plug, Sun, Wallet } from 'lucide-react'
import { COUNTRY_INFO, isoFromFlag, needsAdapter } from '../../data/countryInfo'
import { useI18n } from '../../lib/i18n'
import type { Trip } from '../../lib/rooms'
import { useRate, useWeather } from '../../lib/tripInfo'
import { GlassCard } from '../ui'

/** Una fila de la tarjeta: icono y nombre a la izquierda, el dato a la derecha. */
function Row({ icon: Icon, title, children }: { icon: typeof Sun; title: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-t border-line py-3 first:border-0">
      <Icon className="h-5 w-5 shrink-0 text-accent" />
      <span className="w-24 shrink-0 text-sm text-ink-3">{title}</span>
      <div className="min-w-0 flex-1 text-right">{children}</div>
    </li>
  )
}

/**
 * Lo práctico del destino en una sola tarjeta: tiempo esperado, cambio de moneda
 * (con conversor rápido) y si hace falta adaptador de enchufe. La cuenta atrás va aparte, en el Resumen.
 */
/** `weather={false}` cuando el tiempo ya se ve en otro sitio (el talón del billete en Casa). */
export default function TripInfo({ trip, weather: showWeather = true }: { trip: Trip; weather?: boolean }) {
  const { t, lang } = useI18n()
  const dest = trip.destination
  const wx = useWeather(showWeather ? dest?.lat : undefined, dest?.lon, trip.start, trip.end)
  const weather = wx === 'error' ? null : wx
  const info = dest ? COUNTRY_INFO[isoFromFlag(dest.flag) ?? ''] : undefined
  const fx = useRate(info?.[0])
  const rate = fx === 'error' ? null : fx
  const [amount, setAmount] = useState('20')
  if (!dest) return null

  // Solo lo que cambia respecto a casa: «euro, como en casa» o «enchufes como en España» no aportan nada.
  const showMoney = !!info && info[0] !== 'EUR'
  const showPlugs = !!info && needsAdapter(info[1])
  const showWx = showWeather && wx !== 'error'
  if (!showWx && !showMoney && !showPlugs) return null
  const nf = (n: number, d = 2) => n.toLocaleString(lang, { maximumFractionDigits: n >= 100 ? 0 : d })

  return (
    <GlassCard className="px-4 py-1">
      <ul>
        {/* Sin datos del tiempo (sin conexión o servicio caído) la fila no aparece: mejor nada que un «no disponible». */}
        {showWx && <Row icon={weather && weather.rainyDays > weather.days / 3 ? CloudRain : Sun} title={weather?.kind === 'forecast' ? t('forecast') : t('typicalWeather')}>
          {weather ? (
            <p className="text-ink"><b className="font-semibold">{weather.max}°</b> <span className="text-ink-3">/ {weather.min}°</span>
              <span className="block text-xs text-ink-3">{weather.rainyDays ? `${weather.rainyDays} ${t('rainyDays')}` : t('noRain')}</span></p>
          ) : <p className="text-sm text-ink-4">…</p>}
        </Row>}
        {showMoney && (
          <Row icon={Wallet} title={t('currency')}>
            {rate ? (
              <label className="flex flex-wrap items-center justify-end gap-x-1 text-sm whitespace-nowrap text-ink-3">
                <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" aria-label="€"
                  className="w-14 rounded-md bg-inset px-1.5 py-0.5 text-right text-ink focus:outline-none" />
                € ≈ <span className="font-semibold text-ink">{nf((Number(amount.replace(',', '.')) || 0) * rate, 0)} {info![0]}</span>
              </label>
            ) : <p className="text-sm text-ink-4">{info[0]}</p>}
          </Row>
        )}
        {showPlugs && (
          <Row icon={Plug} title={t('plugs')}>
            <p className="text-ink"><b className="font-semibold">{info[1]}</b>
              <span className="block text-xs text-ink-3">{t('needAdapter')}</span></p>
          </Row>
        )}
      </ul>
    </GlassCard>
  )
}

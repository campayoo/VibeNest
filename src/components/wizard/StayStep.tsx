import { useState } from 'react'
import { BedDouble, Building2, Check, ExternalLink, Gem, Home, MapPinned, type LucideIcon } from 'lucide-react'
import { STAY_FOR_MODE, STAY_TYPES, STAYS, providerUrl, stayNightly, type Provider } from '../../data/stays'
import { euros, monthlyCost, parseEuros } from '../../lib/budget'
import { cx } from '../../lib/cx'
import { useI18n } from '../../lib/i18n'
import { tripDays, type Room, type Trip } from '../../lib/rooms'
import { Button, GlassCard, TextField } from '../ui'

const ICONS: Record<(typeof STAYS)[keyof typeof STAYS]['icon'], LucideIcon> = {
  bunk: BedDouble, home: Home, building: Building2, gem: Gem,
}
const PROVIDER_NAME: Record<Provider, string> = { booking: 'Booking', hostelworld: 'Hostelworld', airbnb: 'Airbnb' }

/** Paso 3: tipo de alojamiento con precio orientativo y enlaces a ofertas reales. */
export default function StayStep({ room, onTrip }: { room: Room; onTrip: (p: Partial<Trip>) => void }) {
  const { t, lang } = useI18n()
  const { trip } = room
  const dest = trip.destination
  if (!dest) return null
  if (trip.kind === 'stay') return <StayHousing room={room} />
  const nights = Math.max(tripDays(trip) - 1, 1)
  const recommended = STAY_FOR_MODE[room.mode]

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {STAY_TYPES.map((type) => {
        const info = STAYS[type]
        const Icon = ICONS[info.icon]
        const nightly = stayNightly(dest.daily, type)
        const selected = trip.stay === type
        return (
          <GlassCard key={type} className={cx('flex flex-col p-4', selected && 'ring-2 ring-nest-400')}>
            <button type="button" onClick={() => onTrip({ stay: type })} aria-pressed={selected} className="text-left">
              <div className="flex items-start justify-between gap-3">
                <p className="flex items-center gap-2 font-semibold text-white">
                  <Icon className="h-5 w-5 text-nest-300" /> {info.title[lang]}
                </p>
                {type === recommended && (
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] text-emerald-300">{t('recommended')}</span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-400">{info.blurb[lang]}</p>
              <p className="mt-3 text-sm text-slate-300">
                <span className="text-xl font-bold text-white">{euros(nightly, lang)}</span> {t('perNight')}
                <span className="block text-xs text-slate-400">
                  ≈ {euros(nightly * nights, lang)} {t('perPerson')} · {nights} {t('nights')}
                </span>
              </p>
              {selected && (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-nest-500 px-2 py-0.5 text-xs text-white">
                  <Check className="h-3 w-3" /> {t('chosen')}
                </span>
              )}
            </button>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              {info.providers.map((p) => (
                <a key={p} href={providerUrl(p, dest.city, trip.start, trip.end, trip.travelers)} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/15 hover:text-white">
                  {PROVIDER_NAME[p]} <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </GlassCard>
        )
      })}
      <CustomStayCard room={room} onTrip={onTrip} nights={nights} />
      <p className="text-xs text-slate-500 sm:col-span-2">{t('stayNote')}</p>
    </div>
  )
}

/** Alojamiento propio: el grupo pega el sitio que ha encontrado con su precio real. */
function CustomStayCard({ room, onTrip, nights }: { room: Room; onTrip: (p: Partial<Trip>) => void; nights: number }) {
  const { t, lang } = useI18n()
  const current = room.trip.customStay
  const [name, setName] = useState(current?.name ?? '')
  const [url, setUrl] = useState(current?.url ?? '')
  const [price, setPrice] = useState(current ? String(current.nightly) : '')
  const selected = room.trip.stay === 'custom'
  const nightly = parseEuros(price)
  const valid = name.trim() !== '' && nightly !== null
  const safeUrl = /^https?:\/\//i.test(url.trim()) ? url.trim().slice(0, 400) : undefined

  const save = () => {
    if (!valid) return
    onTrip({ stay: 'custom', customStay: { name: name.trim().slice(0, 80), url: safeUrl, nightly } })
  }

  return (
    <GlassCard className={cx('p-4 sm:col-span-2', selected && 'ring-2 ring-nest-400')}>
      <p className="flex items-center gap-2 font-semibold text-white">
        <MapPinned className="h-5 w-5 text-nest-300" /> {t('customStay')}
        {selected && (
          <span className="inline-flex items-center gap-1 rounded-full bg-nest-500 px-2 py-0.5 text-xs font-normal text-white">
            <Check className="h-3 w-3" /> {t('chosen')}
          </span>
        )}
      </p>
      <p className="mt-1 text-sm text-slate-400">{t('customStayBlurb')}</p>
      <form className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_10rem_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); save() }}>
        <TextField label={t('stayName')} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Casa Lola" />
        <TextField label={t('stayUrl')} value={url} onChange={(e) => setUrl(e.target.value)} type="url" placeholder="https://…" />
        <TextField label={t('nightlyPp')} value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" placeholder="35" />
        <Button type="submit" disabled={!valid}>{t('save')}</Button>
      </form>
      {valid && (
        <p className="mt-2 text-xs text-slate-400">
          ≈ {euros(nightly * nights, lang)} {t('perPerson')} · {nights} {t('nights')}
          {safeUrl && (
            <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="ml-2 inline-flex items-center gap-1 text-nest-300 hover:text-white">
              {t('stayUrl').split(' ')[0]} <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </p>
      )}
    </GlassCard>
  )
}

/** Buscadores de habitaciones para estancias largas, filtrados por ciudad. */
const LONG_STAY_SITES = [
  ['HousingAnywhere', (c: string) => `https://housinganywhere.com/s/${encodeURIComponent(c)}`],
  ['Spotahome', (c: string) => `https://www.spotahome.com/s/${encodeURIComponent(c.toLowerCase())}`],
  ['Airbnb', (c: string) => `https://www.airbnb.com/s/${encodeURIComponent(c)}/homes?monthly_stay=true`],
] as const

/** Estancia larga: precio orientativo de una habitación en piso compartido y dónde buscarla. */
function StayHousing({ room }: { room: Room }) {
  const { t, lang } = useI18n()
  const dest = room.trip.destination!
  const m = monthlyCost(dest.daily, room.mode)
  return (
    <GlassCard className="space-y-3 p-5">
      <p className="flex items-center gap-2 font-semibold text-white"><Home className="h-5 w-5 text-nest-300" /> {t('sharedFlat')}</p>
      <p className="text-sm text-slate-300">
        <span className="text-2xl font-bold text-white">{euros(m.lodging, lang)}</span> {t('perMonthRoom')}
      </p>
      <p className="text-xs text-slate-400">{t('sharedFlatNote')}</p>
      <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
        {LONG_STAY_SITES.map(([name, url]) => (
          <a key={name} href={url(dest.city)} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/15 hover:text-white">
            {name} <ExternalLink className="h-3 w-3" />
          </a>
        ))}
      </div>
    </GlassCard>
  )
}

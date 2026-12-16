import { useMemo, useState } from 'react'
import { ArrowLeft, Check, MessageCircle, Minus, Plus } from 'lucide-react'
import { toSuggestion } from '../ai/local'
import AppHeader from '../components/AppHeader'
import { Button, Chip, FieldLabel, GlassCard, TextField } from '../components/ui'
import { LegalNote } from '../components/legal/LegalText'
import { cityName, DESTINATIONS } from '../data/destinations'
import { STAY_FOR_MODE, stayTitle } from '../data/stays'
import { organizeTrip } from '../lib/activities'
import { estimateTrip, euros } from '../lib/budget'
import { useI18n } from '../lib/i18n'
import { staticHref } from '../lib/sitePaths'
import { usePlacePhoto } from '../lib/photos'
import { defaultTrip, loadProfile, newCode, saveProfile, shareLink, weekendAfter, type Trip } from '../lib/rooms'
import { createTrip } from '../lib/tripDoc'
import { useTripDates } from '../lib/useTripDates'
import { navigate } from '../lib/useHashRoute'

const WEEKENDS = [['nextWeekend', 1], ['weekendIn2w', 14], ['weekendIn1m', 28]] as const
const MODE = 'mid'

/**
 * De la guía al viaje (#/planificar/<destino>): el viaje sale ya montado (fin de semana, plan por días,
 * presupuesto y alojamiento) y basta con un nombre para crearlo y mandarlo al grupo. Sin registro.
 */
export default function Planner({ destId }: { destId: string }) {
  const { t, lang } = useI18n()
  const dates = useTripDates()
  const dest = DESTINATIONS.find((d) => d.id === destId)
  /** Con perfil ya hecho no se vuelve a pedir el nombre. */
  const [known] = useState(() => !!loadProfile()?.name)
  const [name, setName] = useState(() => loadProfile()?.name ?? '')
  const [photoBroken, setPhotoBroken] = useState(false)
  const [when, setWhen] = useState(() => weekendAfter(28))
  const [people, setPeople] = useState(4)
  const photo = usePlacePhoto(dest?.city, undefined, dest?.id)

  const trip = useMemo<Trip | null>(() => (dest ? {
    ...defaultTrip(), ...when, travelers: people, destination: toSuggestion(dest, lang), stay: STAY_FOR_MODE[MODE], interests: dest.tags,
  } : null), [dest, when, people, lang])
  const plan = useMemo(() => (trip ? organizeTrip(trip, [], lang, '') : []), [trip, lang])
  const cost = trip && estimateTrip(trip, MODE)

  if (!dest || !trip) {
    return (
      <>
        <AppHeader />
        <main className="relative z-10 mx-auto grid max-w-md place-items-center gap-4 px-6 py-24 text-center text-ink-2">
          <p>{t('destNotFound')}</p>
          <Button onClick={() => navigate('#/')}>{t('goHome')}</Button>
        </main>
      </>
    )
  }

  /** Crea el viaje con todo lo propuesto; con `share`, abre WhatsApp con el enlace en el mismo toque. */
  const create = (share: boolean) => {
    const me = saveProfile(name)
    const code = newCode()
    createTrip(code, '', MODE, me, trip, plan.map((a) => ({ ...a, by: me.id })))
    if (share) {
      const text = `${t('inviteText')} ${dest.flag} ${cityName(dest, lang)}: ${shareLink(code, dest, lang)}`
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
    }
    navigate(`#/sala/${code}`)
  }

  const ready = [
    [t('plannerPlan'), `${plan.length} ${t('plannerPlanText')}`],
    [t('plannerBudget'), cost ? `≈ ${euros(cost.perPerson, lang)} ${t('pp')} · ${t('plannerEditable')}` : ''],
    [t('plannerStay'), stayTitle(trip.stay!, undefined, lang)],
  ]

  return (
    <>
      <AppHeader />
      <main className={`relative z-10 mx-auto max-w-xl space-y-5 px-4 sm:px-6 ${known ? 'pb-44' : 'pb-64'}`}>
        <a href={staticHref(lang, 'guides')} className="inline-flex items-center gap-1.5 text-sm text-ink-3 hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> {t('allGuides')}
        </a>
        {/* Sin foto (aún cargando, sin conexión o la imagen falla) no se deja un hueco gris: basta la bandera en el título. */}
        {photo && !photoBroken && (
          <div className="relative h-44 overflow-hidden rounded-3xl bg-inset">
            <img src={photo} alt="" className="h-full w-full object-cover" onError={() => setPhotoBroken(true)} />
            <span className="absolute right-4 bottom-3 text-4xl">{dest.flag}</span>
          </div>
        )}
        <div>
          <p className="text-ink-3">{dest.flag} {cityName(dest, lang)} · {dates(when)} · {people} {t('people')}</p>
          <h1 className="font-display text-3xl font-semibold text-ink">{t('plannerTitle')}</h1>
        </div>

        <GlassCard className="divide-y divide-line px-4">
          {ready.map(([title, text]) => (
            <div key={title} className="flex items-center gap-3 py-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-600 text-white"><Check className="h-4 w-4" strokeWidth={3} /></span>
              <span><span className="block font-medium text-ink">{title}</span><span className="block text-sm text-ink-3">{text}</span></span>
            </div>
          ))}
        </GlassCard>

        <div>
          <FieldLabel>{t('q_when')}</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {WEEKENDS.map(([key, days]) => {
              const w = weekendAfter(days)
              return <Chip key={key} active={when.start === w.start} onClick={() => setWhen(w)}>{t(key)}</Chip>
            })}
          </div>
        </div>
        <div className="flex items-center justify-between gap-4">
          <FieldLabel>{t('travelers')}</FieldLabel>
          <div className="flex items-center gap-3">
            <button type="button" aria-label="−" onClick={() => setPeople(Math.max(1, people - 1))} className="grid h-10 w-10 place-items-center rounded-full bg-surface shadow-sm"><Minus className="h-4 w-4" /></button>
            <span className="w-8 text-center text-xl font-semibold text-ink">{people}</span>
            <button type="button" aria-label="+" onClick={() => setPeople(Math.min(20, people + 1))} className="grid h-10 w-10 place-items-center rounded-full bg-surface shadow-sm"><Plus className="h-4 w-4" /></button>
          </div>
        </div>
        <p className="text-sm text-ink-3">{t('plannerGroup')}</p>
      </main>

      <aside className="fixed inset-x-0 bottom-(--navh) z-20 border-t border-line bg-page/95 p-4 backdrop-blur">
        <div className="mx-auto flex max-w-xl flex-col gap-2">
          {/* El nombre va junto a los botones: sin él no se puede crear, así que tiene que verse a la vez. */}
          {!known && (
            <TextField label={t('plannerName')} value={name} onChange={(e) => setName(e.target.value.slice(0, 24))} placeholder={t('namePh')} autoComplete="nickname" />
          )}
          <Button className="bg-[#128c4a]! py-3" disabled={!name.trim()} onClick={() => create(true)}>
            <MessageCircle className="h-5 w-5" /> {t('plannerWhatsapp')}
          </Button>
          <button type="button" disabled={!name.trim()} onClick={() => create(false)} className="py-1.5 text-sm font-medium text-accent disabled:opacity-40">{t('plannerAlone')}</button>
          <LegalNote />
        </div>
      </aside>
    </>
  )
}

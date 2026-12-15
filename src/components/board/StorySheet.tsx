import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Download, Share2, X } from 'lucide-react'
import { AIRPORTS } from '../../data/airports'
import { bySlot, tripCalendar, type Activity } from '../../lib/activities'
import { euros, estimateTrip } from '../../lib/budget'
import { spent, type Expense } from '../../lib/expenses'
import { distanceKm } from '../../lib/geo'
import { useI18n } from '../../lib/i18n'
import { usePlacePhoto } from '../../lib/photos'
import { displayName, itinerary, tripPlace, type Room } from '../../lib/rooms'
import { renderStory, shareStory, type StoryInput } from '../../lib/story'
import { tripPhase } from '../../lib/tripInfo'
import { useTripDates } from '../../lib/useTripDates'
import { Button } from '../ui'

const WEEKDAY = { es: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }

interface Props {
  room: Room
  activities: Activity[]
  expenses: Expense[]
  /** «plan» antes del viaje; «wrapped» al volver (resumen con cifras). */
  kind: 'plan' | 'wrapped'
  onClose: () => void
}

/**
 * Vista previa de la historia del viaje (imagen vertical para stories) con compartir y descargar.
 * Los textos y cifras se calculan aquí; lib/story.ts solo pinta.
 */
export default function StorySheet({ room, activities, expenses, kind, onClose }: Props) {
  const { t, lang } = useI18n()
  const dates = useTripDates()
  const { trip, members } = room
  const dest = trip.destination
  const photo = usePlacePhoto(dest?.city, trip.cover, dest?.id)
  const [url, setUrl] = useState<string | null>(null)
  const [blob, setBlob] = useState<Blob | null>(null)

  const days = tripCalendar(trip).map((day, i) => ({
    label: `${WEEKDAY[lang][day.date.getDay()]} ${day.date.getDate()}`,
    lines: activities.filter((a) => a.day === i).sort(bySlot).map((a) => a.title),
  })).filter((d) => d.lines.length)

  const input = ((): StoryInput => {
    const base = {
      title: displayName(room.name, room.code, tripPlace(trip)),
      caption: dest ? `${dest.flag} ${dest.city}` : t('ns_dest'),
      flag: dest?.flag ?? '🌍',
      photo,
      crew: members,
      crewLabel: `${t('tb_team')} · ${members.length}`,
      stickies: days.slice(0, 3),
      footer: t('st_footer'),
    }
    if (kind === 'plan') {
      const when = tripPhase(trip.start, trip.end)
      const cost = estimateTrip(trip, room.mode)
      return {
        ...base, kicker: t('tb_title'), stamp: t('tb_target'),
        notes: [
          { label: t('tb_when'), value: dates(trip), sub: when.phase === 'before' ? `${when.left} ${t(when.left === 1 ? 'dayToGo' : 'daysToGo')}` : undefined },
          { label: t('tb_budget'), value: cost ? `≈ ${euros(cost.perPerson, lang)}` : '—', sub: t('perPerson') },
          { label: t('tb_route'), value: `${trip.airport} → ${dest?.iata ?? dest?.city ?? '?'}`, sub: `${trip.travelers} ${t('people')}` },
        ],
      }
    }
    // Resumen al volver: kilómetros (ida y vuelta por todas las paradas), gasto y quién pagó más.
    const from = AIRPORTS.find((a) => a.iata === trip.airport) ?? AIRPORTS[0]
    const legs = itinerary(trip).legs.flatMap((l) => (l.dest.lat !== undefined && l.dest.lon !== undefined ? [{ lat: l.dest.lat, lon: l.dest.lon }] : []))
    const km = Math.round([from, ...legs, from].reduce((s, p, i, all) => (i ? s + distanceKm(all[i - 1], p) : 0), 0))
    const total = spent(expenses)
    const paid = new Map<string, number>()
    for (const e of expenses) if (!e.transfer) paid.set(e.paidBy, (paid.get(e.paidBy) ?? 0) + e.amount)
    const top = [...paid].sort((a, b) => b[1] - a[1])[0]
    const topName = top && members.find((m) => m.id === top[0])?.name
    const done = activities.filter((a) => a.day !== undefined).length
    return {
      ...base, kicker: t('st_kickerWrapped'), stamp: t('st_stampDone'),
      notes: [
        { label: t('st_days'), value: `${tripCalendar(trip).length} · ${km.toLocaleString(lang)} km`, sub: `${done} ${t('st_plansDone')}` },
        { label: t('st_spent'), value: euros(total, lang), sub: members.length ? `${euros(total / members.length, lang)} ${t('perPerson')}` : undefined },
        { label: t('st_topPayer'), value: topName ? `🏆 ${topName}` : '—', sub: top ? euros(top[1], lang) : undefined },
      ],
    }
  })()

  // Se vuelve a pintar si cambia la foto (llega después) o el viaje; la clave evita trabajo de más.
  const key = JSON.stringify(input)
  useEffect(() => {
    let alive = true
    let objectUrl: string | null = null
    void renderStory(JSON.parse(key) as StoryInput).then((b) => {
      if (!alive) return
      objectUrl = URL.createObjectURL(b)
      setBlob(b)
      setUrl(objectUrl)
    })
    return () => {
      alive = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [key])

  const name = `vibenest-${(dest?.city ?? 'viaje').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return createPortal(
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-black/85 p-4 backdrop-blur" role="dialog" aria-modal="true" aria-label={t(kind === 'plan' ? 'st_story' : 'st_wrapped')}>
      <button type="button" onClick={onClose} className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25" aria-label={t('done')}>
        <X className="h-5 w-5" />
      </button>
      <p className="font-mono text-xs tracking-[.25em] text-white/80 uppercase">{t(kind === 'plan' ? 'st_story' : 'st_wrapped')}</p>
      <div className="grid aspect-[9/16] h-[min(70svh,640px)] place-items-center overflow-hidden rounded-2xl bg-[#b07d52] shadow-2xl">
        {url ? <img src={url} alt={t(kind === 'plan' ? 'st_story' : 'st_wrapped')} className="h-full w-full object-cover" />
          : <span className="animate-pulse text-sm text-white/80">{t('st_preparing')}</span>}
      </div>
      <div className="flex w-full max-w-sm gap-2">
        <Button className="flex-1" disabled={!blob} onClick={() => blob && void shareStory(blob, name, t('st_shareText'))}>
          <Share2 className="h-4 w-4" /> {t('st_share')}
        </Button>
        <a href={url ?? undefined} download={`${name}.png`} aria-disabled={!url}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 font-medium text-white hover:bg-white/25">
          <Download className="h-4 w-4" /> {t('st_download')}
        </a>
      </div>
    </div>,
    document.body,
  )
}

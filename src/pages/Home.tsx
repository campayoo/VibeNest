import { useState, type FormEvent } from 'react'
import { DoorOpen, Plus } from 'lucide-react'
import AppHeader from '../components/AppHeader'
import TripCard from '../components/trips/TripCard'
import { Button, TextField } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { staticHref } from '../lib/sitePaths'
import { openByCode } from '../lib/join'
import { newCode, type Profile, type RecentTrip } from '../lib/rooms'
import { createTrip } from '../lib/tripDoc'
import { tripPhase } from '../lib/tripInfo'
import { navigate } from '../lib/useHashRoute'
import { useRecent } from '../lib/useProfile'
import { useTitle } from '../lib/useTitle'

/** Reparte los viajes guardados: próximos o en curso (por fecha), sin fechas y ya hechos (el último primero). */
function groupTrips(trips: RecentTrip[]) {
  const upcoming: RecentTrip[] = []
  const undated: RecentTrip[] = []
  const past: RecentTrip[] = []
  for (const r of trips) {
    if (!r.start || !r.end) undated.push(r)
    else (tripPhase(r.start, r.end).phase === 'after' ? past : upcoming).push(r)
  }
  upcoming.sort((a, b) => a.start!.localeCompare(b.start!))
  past.sort((a, b) => b.start!.localeCompare(a.start!))
  return { next: upcoming[0], more: [...upcoming.slice(1), ...undated], past }
}

/**
 * Inicio para quien ya usa la app: «Tus viajes».
 * Arriba el próximo viaje en grande; debajo el resto y los ya hechos. Abajo, siempre a mano, crear o unirse.
 */
export default function Home({ me }: { me: Profile }) {
  const { t, lang } = useI18n()
  useTitle(t('yourTrips'))
  const [joining, setJoining] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { next, more, past } = groupTrips(useRecent())

  /** Crea el viaje al momento: el asistente se abre solo dentro para elegir destino y fechas. */
  const create = () => {
    const c = newCode()
    createTrip(c, '', 'mid', me)
    navigate(`#/sala/${c}`)
  }
  const join = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const err = await openByCode(code)
    setBusy(false)
    if (err) setError(t(err))
  }

  return (
    <>
      <AppHeader />
      <main className="relative z-10 mx-auto max-w-3xl space-y-7 px-4 pb-10 sm:px-6">
        {/* Crear va junto al título: sin barra fija abajo que se apile con el menú del móvil. Las guías ya están en el menú. */}
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-4xl font-semibold text-ink">{t('yourTrips')}</h1>
          <Button onClick={create} className="shrink-0 rounded-full px-4 py-2.5"><Plus className="h-5 w-5" /> {t('newTrip')}</Button>
        </div>

        {next && <TripCard trip={next} big />}
        {!next && more.length === 0 && <p className="text-ink-2">{t('noTripsYet')}</p>}

        {more.length > 0 && (
          <section className="space-y-2.5">
            {next && <h2 className="text-xs font-semibold tracking-wide text-ink-3 uppercase">{t('moreTrips')}</h2>}
            {more.map((r) => <TripCard key={r.code} trip={r} />)}
          </section>
        )}

        {past.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-xs font-semibold tracking-wide text-ink-3 uppercase">{t('pastTrips')}</h2>
            {past.map((r) => <TripCard key={r.code} trip={r} />)}
          </section>
        )}

        {/* Unirse con código: un enlace discreto al final (casi siempre se entra por el enlace de WhatsApp). */}
        <section className="border-t border-line pt-5">
          {joining ? (
            <form onSubmit={join} className="flex items-end gap-2">
              <TextField label={t('code')} placeholder={t('codePh')} value={code} maxLength={11} autoFocus className="flex-1"
                onChange={(e) => { setCode(e.target.value.toUpperCase()); setError('') }} inputClassName="font-mono tracking-wider" />
              <Button type="submit" disabled={busy || !code.trim()}><DoorOpen className="h-4 w-4" /> {t('join')}</Button>
            </form>
          ) : (
            <button type="button" onClick={() => setJoining(true)} className="flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
              <DoorOpen className="h-4 w-4" /> {t('haveCode')}
            </button>
          )}
          {error && <p role="alert" className="mt-2 text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        </section>
      </main>
    </>
  )
}

import { lazy, useEffect, useMemo, useState } from 'react'
import { CalendarDays, Flag, Globe2, Moon, Pencil, Plane, Sun } from 'lucide-react'
import AppFooter from '../components/AppFooter'
import AppHeader from '../components/AppHeader'
import Panel3D from '../components/Panel3D'
import ProfileEditor from '../components/trip/ProfileEditor'
import { Avatar, Button, GlassCard, Segmented, TextField } from '../components/ui'
import AccountCard from '../components/world/AccountCard'
import Stamps from '../components/world/Stamps'
import VisitForm from '../components/world/VisitForm'
import { setScheme, useScheme } from '../lib/colorScheme'
import { useI18n, type TKey } from '../lib/i18n'
import { loadRecent, saveProfile, updateProfile } from '../lib/rooms'
import { useProfile } from '../lib/useProfile'
import { countryRow, syncVisits, useVisits, worldStats } from '../lib/world'
import { pushProfile, useSession } from '../sync/auth'
import { useTitle } from '../lib/useTitle'

/** Dorado para «tus sitios» (igual que la ruta en el globo del viaje): contrasta con la trama violeta del planeta. */
const VISITED = '#fbbf24'

const WorldGlobe = lazy(() => import('../three/globe/WorldGlobe'))

/**
 * Tu perfil: quién eres en los viajes (apodo, color, avatar), tus cifras y «Mi mundo»
 * (países donde has estado, iluminados en el globo y sellados en tu pasaporte). Abajo, la cuenta para
 * tenerlo todo en cualquier dispositivo. Lo que cambies aquí se ve en tus viajes la próxima vez que entres.
 */
export default function Profile() {
  const { t, lang } = useI18n()
  useTitle(t('profile'))
  const me = useProfile()
  const visits = useVisits()
  const session = useSession()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const color = me?.color ?? '#a78bfa'

  // Al iniciar sesión (o abrir la página ya con sesión) se fusionan las visitas locales con las de la cuenta.
  useEffect(() => {
    if (session) void syncVisits()
  }, [session])

  const stats = worldStats(visits)
  const key = [...new Set(visits.map((v) => v.country))].sort().join(',')
  // Misma referencia mientras no cambien los países, así la textura del globo no se regenera.
  const ids = useMemo(() => (key ? key.split(',') : []).map((c) => countryRow(c)?.[1]).filter((x): x is string => !!x), [key])

  const KPIS: ReadonlyArray<{ icon: typeof Flag; value: string; label: TKey }> = [
    { icon: Plane, value: String(Math.max(stats.trips, loadRecent().length)), label: 'tripsWord' },
    { icon: Flag, value: String(stats.countries), label: 'countries' },
    { icon: Globe2, value: `${stats.percent.toLocaleString(lang)} %`, label: 'ofWorld' },
    { icon: CalendarDays, value: stats.days ? String(stats.days) : '—', label: 'daysAway' },
  ]

  return (
    <>
      <AppHeader />
      <main className="relative z-10 mx-auto max-w-6xl space-y-6 px-4 pb-16 sm:px-6">
        {editing && me && (
          <ProfileEditor me={me} onClose={() => setEditing(false)}
            onSave={(p) => { void pushProfile(updateProfile(p)); setEditing(false) }} />
        )}

        {/* Cabecera del perfil: tú y tus cifras. Sin perfil, se crea aquí mismo con el nombre. */}
        <GlassCard className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          {me ? (
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <Avatar {...me} size={76} />
              <div className="min-w-0">
                <h1 className="truncate text-3xl font-bold text-ink">{me.name}</h1>
                <Button variant="ghost" className="mt-1 -ml-2 py-1.5 text-sm" onClick={() => setEditing(true)}>
                  <Pencil className="h-4 w-4" /> {t('editProfile')}
                </Button>
              </div>
            </div>
          ) : (
            <form className="flex min-w-0 flex-1 flex-col gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { saveProfile(name); setName('') } }}>
              <h1 className="text-2xl font-bold text-ink">{t('profileCreate')}</h1>
              <div className="flex items-end gap-2">
                <TextField className="flex-1" label={t('nickname')} value={name} maxLength={24} onChange={(e) => setName(e.target.value)} />
                <Button type="submit" disabled={!name.trim()}>{t('save')}</Button>
              </div>
            </form>
          )}
          <ul className="grid grid-cols-4 gap-2 sm:w-[26rem] sm:shrink-0">
            {KPIS.map(({ icon: Icon, value, label }) => (
              <li key={label} className="rounded-2xl bg-inset px-1 py-2.5 text-center">
                <Icon className="mx-auto mb-1 h-4 w-4" style={{ color }} />
                <p className="text-xl font-bold text-ink">{value}</p>
                <p className="truncate text-[11px] text-ink-3">{t(label)}</p>
              </li>
            ))}
          </ul>
        </GlassCard>

        {/* Mi mundo: el globo con tus países y, al lado, marcar dónde has estado y el pasaporte. */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr]">
          <section className="space-y-3 lg:sticky lg:top-6 lg:self-start">
            <div>
              <h2 className="text-2xl font-semibold text-ink">{t('myWorld')}</h2>
              <p className="mt-1 text-ink-3">{t('myWorldText')}</p>
            </div>
            <Panel3D className="dark aspect-square w-full bg-[#0d1024]!">
              <WorldGlobe ids={ids} color={VISITED} focus={countryRow(visits[visits.length - 1]?.country ?? '')?.[1]} />
            </Panel3D>
          </section>

          <section className="flex flex-col gap-4">
            <VisitForm />
            <div>
              <h2 className="mb-3 text-lg font-semibold text-ink">{t('passport')}</h2>
              <Stamps visits={visits} color={color} />
            </div>
            <AccountCard />
            <Preferences />
          </section>
        </div>
      </main>
      <AppFooter />
    </>
  )
}

/** Preferencias del dispositivo: tema claro u oscuro e idioma. */
function Preferences() {
  const { t, lang, setLang } = useI18n()
  const scheme = useScheme()
  return (
    <GlassCard className="space-y-3 p-4">
      <p className="font-medium text-ink">{t('preferences')}</p>
      <Segmented value={scheme} onChange={setScheme}
        options={[{ value: 'light', label: <span className="inline-flex items-center gap-1.5"><Sun className="h-4 w-4" /> {t('lightMode')}</span> }, { value: 'dark', label: <span className="inline-flex items-center gap-1.5"><Moon className="h-4 w-4" /> {t('darkMode')}</span> }]} />
      <Segmented value={lang} onChange={setLang} options={[{ value: 'es', label: 'Español' }, { value: 'en', label: 'English' }]} />
    </GlassCard>
  )
}

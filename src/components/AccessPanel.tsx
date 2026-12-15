import { useState, type FormEvent } from 'react'
import { DoorOpen, LogIn, Plus } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { CODE_RE, loadProfile, loadRecent, newCode, saveProfile, type TripMode } from '../lib/rooms'
import { createTrip } from '../lib/tripDoc'
import { tripExists } from '../sync/TripSync'
import { navigate } from '../lib/useHashRoute'
import TripModePicker from './TripModePicker'
import { Button, FieldLabel, GlassCard, Segmented, TextField } from './ui'

type Tab = 'create' | 'join'

/**
 * Panel de acceso: perfil rápido (nombre) + crear sala o unirse por código.
 * Si llega una invitación (enlace de sala sin perfil), abre la pestaña "Unirme" con el código.
 * El login con Google (Supabase) se conectará aquí en un sprint posterior.
 */
export default function AccessPanel({ invite }: { invite?: string | null }) {
  const { t } = useI18n()
  const [name, setName] = useState(() => loadProfile()?.name ?? '')
  const [tab, setTab] = useState<Tab>(invite ? 'join' : 'create')
  const [tripName, setTripName] = useState('')
  const [mode, setMode] = useState<TripMode>('mid')
  const [code, setCode] = useState(invite ?? '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const recent = loadRecent()

  /** Valida el nombre y guarda el perfil; devuelve false si falta. */
  const ensureProfile = () => {
    if (!name.trim()) {
      setError(t('needName'))
      return null
    }
    return saveProfile(name)
  }

  const open = (c: string) => ensureProfile() && navigate(`#/sala/${c}`)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    const me = ensureProfile()
    if (!me) return
    if (tab === 'create') {
      const c = newCode()
      createTrip(c, tripName.trim(), mode, me)
      return navigate(`#/sala/${c}`)
    }
    const c = code.trim().toUpperCase()
    if (!CODE_RE.test(c)) return setError(t('badCode'))
    setBusy(true)
    const exists = await tripExists(c)
    setBusy(false)
    if (!exists) return setError(t('notFound'))
    navigate(`#/sala/${c}`)
  }

  return (
    <GlassCard className="p-5 sm:p-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <h2 className="text-lg font-semibold text-white">{t('profileTitle')}</h2>
        <TextField label={t('yourName')} placeholder={t('namePh')} value={name} maxLength={24}
          onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
        <Button type="button" variant="ghost" disabled className="w-full" title="Supabase">
          <LogIn className="h-4 w-4" /> {t('googleSoon')}
        </Button>

        <Segmented value={tab} onChange={setTab}
          options={[{ value: 'create', label: t('createTab') }, { value: 'join', label: t('joinTab') }]} />

        {tab === 'create' ? (
          <>
            <TextField label={t('roomName')} placeholder={t('roomNamePh')} value={tripName} maxLength={40}
              onChange={(e) => setTripName(e.target.value)} />
            <div>
              <FieldLabel>{t('tripMode')}</FieldLabel>
              <TripModePicker value={mode} onChange={setMode} />
            </div>
          </>
        ) : (
          <TextField label={t('code')} placeholder={t('codePh')} value={code} maxLength={11}
            onChange={(e) => setCode(e.target.value.toUpperCase())} inputClassName="font-mono tracking-wider" />
        )}

        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}

        <Button type="submit" disabled={busy} className="w-full">
          {tab === 'create' ? <Plus className="h-4 w-4" /> : <DoorOpen className="h-4 w-4" />}
          {tab === 'create' ? t('create') : t('join')}
        </Button>
      </form>

      {recent.length > 0 && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="mb-2 text-xs font-medium tracking-wide text-slate-400 uppercase">{t('recent')}</p>
          <ul className="space-y-1.5">
            {recent.slice(0, 4).map((r) => (
              <li key={r.code}>
                <button type="button" onClick={() => open(r.code)}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm hover:bg-white/10">
                  <span className="truncate text-slate-200">{r.name}</span>
                  <span className="font-mono text-xs text-slate-500">{r.code}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </GlassCard>
  )
}

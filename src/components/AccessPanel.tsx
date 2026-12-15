import { useState, type FormEvent } from 'react'
import { DoorOpen, LogIn, Plus } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { CODE_RE, joinRoom, loadProfile, loadRooms, newCode, saveProfile, type Invite, type TripMode } from '../lib/rooms'
import { navigate } from '../lib/useHashRoute'
import TripModePicker from './TripModePicker'
import { Avatar, Button, GlassCard, Segmented, TextField } from './ui'

type Tab = 'create' | 'join'

/**
 * Panel de acceso: perfil rápido (nombre) + crear sala o unirse por código.
 * Si llega una invitación (enlace de sala sin perfil), abre la pestaña "Unirme" con el código.
 * El login con Google (Supabase) se conectará aquí en un sprint posterior.
 */
export default function AccessPanel({ invite }: { invite?: Invite | null }) {
  const { t } = useI18n()
  const [name, setName] = useState(() => loadProfile()?.name ?? '')
  const [tab, setTab] = useState<Tab>(invite ? 'join' : 'create')
  const [tripName, setTripName] = useState('')
  const [mode, setMode] = useState<TripMode>('mid')
  const [code, setCode] = useState(invite?.code ?? '')
  const [error, setError] = useState('')
  const recent = loadRooms()

  /** Valida el nombre, guarda el perfil, une a la sala y navega a ella. */
  const enter = (roomCode: string, hint?: { name?: string; mode?: TripMode }) => {
    if (!name.trim()) return setError(t('needName'))
    joinRoom(roomCode, saveProfile(name), hint)
    navigate(`#/sala/${roomCode}`)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (tab === 'create') return enter(newCode(), { name: tripName.trim(), mode })
    const c = code.trim().toUpperCase()
    if (!CODE_RE.test(c)) return setError(t('badCode'))
    enter(c, c === invite?.code ? invite : undefined)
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
              <span className="mb-1 block text-xs font-medium tracking-wide text-slate-400 uppercase">{t('tripMode')}</span>
              <TripModePicker value={mode} onChange={setMode} />
            </div>
          </>
        ) : (
          <TextField label={t('code')} placeholder={t('codePh')} value={code} maxLength={8}
            onChange={(e) => setCode(e.target.value.toUpperCase())} inputClassName="font-mono tracking-wider" />
        )}

        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}

        <Button type="submit" className="w-full">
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
                <button type="button" onClick={() => enter(r.code)}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm hover:bg-white/10">
                  <span className="truncate text-slate-200">{r.name}</span>
                  <span className="flex -space-x-2">
                    {r.members.slice(0, 3).map((m) => <Avatar key={m.id} {...m} size={22} />)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </GlassCard>
  )
}

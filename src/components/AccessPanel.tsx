import { useCallback, useState, type FormEvent } from 'react'
import { DoorOpen, Plus } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { openByCode } from '../lib/join'
import { newCode, saveProfile } from '../lib/rooms'
import { createTrip } from '../lib/tripDoc'
import { navigate } from '../lib/useHashRoute'
import { useProfile } from '../lib/useProfile'
import InvitePreview from './InvitePreview'
import { LegalNote } from './legal/LegalText'
import { Button, GlassCard, TextField } from './ui'

/**
 * Empezar sin registro: tu nombre (solo la primera vez) y un botón. Crear abre el viaje y dentro el
 * asistente pregunta destino, fechas y grupo, una cosa por pantalla. Con una invitación (enlace sin
 * perfil) el código ya viene puesto y el botón es «Unirme». La cuenta es opcional y vive en el perfil.
 */
export default function AccessPanel({ invite }: { invite?: string | null }) {
  const { t } = useI18n()
  const me = useProfile()
  const [name, setName] = useState('')
  const [joining, setJoining] = useState(!!invite)
  const [code, setCode] = useState(invite ?? '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  /** La invitación no lleva a ningún viaje: se ofrece empezar uno (y escribir otro código). */
  const [dead, setDead] = useState(false)
  const onMissing = useCallback(() => {
    setDead(true)
    setJoining(false)
    setCode('')
  }, [])
  const invited = !!invite && !dead

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    const profile = me ?? (name.trim() ? saveProfile(name) : null)
    if (!profile) return setError(t('needName'))
    if (!joining) {
      const c = newCode()
      createTrip(c, '', 'mid', profile)
      return navigate(`#/sala/${c}`)
    }
    setBusy(true)
    const err = await openByCode(code)
    setBusy(false)
    if (err) setError(t(err))
  }

  return (
    <GlassCard className="p-5 sm:p-6">
      <form onSubmit={onSubmit} className="space-y-3">
        {invite && <InvitePreview code={invite} onMissing={onMissing} />}
        {!me && (
          <TextField label={t('yourName')} placeholder={t('namePh')} value={name} maxLength={24}
            onChange={(e) => { setName(e.target.value); setError('') }} autoComplete="nickname" />
        )}
        {joining && !invited && (
          <TextField label={t('code')} placeholder={t('codePh')} value={code} maxLength={11}
            onChange={(e) => { setCode(e.target.value.toUpperCase()); setError('') }} inputClassName="font-mono tracking-wider" />
        )}
        {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        <Button type="submit" disabled={busy || (joining && !code.trim())} className="w-full py-3 text-base">
          {joining ? <DoorOpen className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          {joining ? t('join') : t('startTrip')}
        </Button>
        {!invited && (
          <button type="button" onClick={() => { setJoining(!joining); setError('') }} className="w-full py-1 text-sm font-medium text-accent hover:underline">
            {joining ? t('startTripInstead') : t('haveCode')}
          </button>
        )}
        <LegalNote />
      </form>
    </GlassCard>
  )
}

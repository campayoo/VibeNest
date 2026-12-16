import { useState } from 'react'
import { Cloud, LogOut, Mail, Trash2 } from 'lucide-react'
import { useI18n } from '../../lib/i18n'
import { rememberAcceptance } from '../../lib/legal'
import { authAvailable, deleteAccount, sendMagicLink, signInWithGoogle, signOut, useSession, verifyCode } from '../../sync/auth'
import { ConsentCheck } from '../legal/LegalText'
import { Button, GlassCard, TextField } from '../ui'

/** La «G» de Google con sus colores oficiales (sus normas de marca piden el logo, no una letra). */
function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  )
}

/**
 * Cuenta opcional: Google con un toque, o correo con enlace mágico (o el código de 6 dígitos del mismo correo).
 * Sin cuenta todo sigue guardándose en este dispositivo.
 * Para entrar hay que marcar la casilla de Términos y Privacidad (queda registrada en la cuenta al volver).
 * Anti-bots: un campo trampa invisible (los bots lo rellenan y entonces no se envía nada; Supabase además limita
 * los correos por hora). Con sesión se puede borrar la cuenta desde aquí (derecho de supresión).
 */
export default function AccountCard() {
  const { t } = useI18n()
  const session = useSession()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [agreed, setAgreed] = useState(false)
  /** Campo trampa: invisible para personas; si llega relleno es un bot y no se envía nada. */
  const [trap, setTrap] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  if (!authAvailable) return null

  const run = (fn: () => Promise<unknown>) => async () => {
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  /** Antes de salir hacia Google o de enviar el correo: se apunta la aceptación para copiarla a la cuenta. */
  const consented = (fn: () => Promise<unknown>) => () => {
    rememberAcceptance()
    return fn()
  }
  const blocked = busy || !agreed

  if (session && confirmDelete) {
    return (
      <GlassCard className="space-y-3 border border-rose-300 p-4 dark:border-rose-800">
        <p className="font-medium text-ink">{t('deleteAccount')}</p>
        <p className="text-sm text-ink-2">{t('deleteAccountText')}</p>
        {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <Button className="bg-rose-700! hover:bg-rose-800!" disabled={busy} onClick={run(async () => { await deleteAccount(); setConfirmDelete(false) })}>
            <Trash2 className="h-4 w-4" /> {t('deleteConfirm')}
          </Button>
          <Button variant="ghost" disabled={busy} onClick={() => setConfirmDelete(false)}>{t('cancel')}</Button>
        </div>
      </GlassCard>
    )
  }

  if (session) {
    return (
      <GlassCard className="flex items-center gap-3 p-4">
        <Cloud className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-300" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink">{t('synced')}</p>
          <p className="truncate text-xs text-ink-3">{session.user.email}</p>
        </div>
        <Button variant="ghost" className="py-2" onClick={() => void signOut()}>
          <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{t('signOut')}</span>
        </Button>
        <Button variant="ghost" className="py-2" aria-label={t('deleteAccount')} title={t('deleteAccount')} onClick={() => setConfirmDelete(true)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </GlassCard>
    )
  }

  return (
    <GlassCard className="space-y-3 p-4">
      <div>
        <p className="font-medium text-ink">{t('accountTitle')}</p>
        <p className="text-sm text-ink-3">{t('accountText')}</p>
      </div>
      <ConsentCheck checked={agreed} onChange={(v) => { setAgreed(v); setError('') }} />
      <Button variant="ghost" className="w-full" disabled={blocked} onClick={run(consented(signInWithGoogle))}>
        <GoogleLogo /> {t('withGoogle')}
      </Button>
      <p className="flex items-center gap-3 text-xs text-ink-3 before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">{t('orEmail')}</p>
      {!sent ? (
        <form className="flex flex-col gap-2 sm:flex-row sm:items-end" onSubmit={(e) => {
          e.preventDefault()
          void run(consented(async () => {
            if (!trap) await sendMagicLink(email.trim())
            setSent(true)
          }))()
        }}>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)}
            className="absolute -left-[9999px] h-px w-px opacity-0" />
          <TextField className="flex-1" label={t('email')} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
          <Button type="submit" disabled={blocked || !email.includes('@')}>
            <Mail className="h-4 w-4" /> {t('sendLink')}
          </Button>
        </form>
      ) : (
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); void run(() => verifyCode(email.trim(), code.trim()))() }}>
          <p className="text-sm text-emerald-700 dark:text-emerald-300">{t('linkSent')}</p>
          <div className="flex items-end gap-2">
            <TextField className="flex-1" label={t('codeFromEmail')} inputMode="numeric" autoComplete="one-time-code" maxLength={10}
              value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
            <Button type="submit" disabled={busy || code.length < 6}>{t('enter')}</Button>
          </div>
          <button type="button" className="text-xs text-ink-3 underline" onClick={() => { setSent(false); setCode('') }}>{t('changeEmail')}</button>
        </form>
      )}
      {error && <p className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
    </GlassCard>
  )
}

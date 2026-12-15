import { useState } from 'react'
import { Cloud, LogOut, Mail } from 'lucide-react'
import { useI18n } from '../../lib/i18n'
import { authAvailable, sendMagicLink, signInWithGoogle, signOut, useSession, verifyCode } from '../../sync/auth'
import { Button, GlassCard, TextField } from '../ui'

/** Google se activa cuando el proveedor esté configurado en Supabase (variable de build VITE_GOOGLE_LOGIN=1). */
const GOOGLE = import.meta.env.VITE_GOOGLE_LOGIN === '1'

/**
 * Cuenta opcional: correo con enlace mágico (o el código de 6 dígitos del mismo correo).
 * Sin cuenta todo sigue guardándose en este dispositivo.
 */
export default function AccountCard() {
  const { t } = useI18n()
  const session = useSession()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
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
      </GlassCard>
    )
  }

  return (
    <GlassCard className="space-y-3 p-4">
      <div>
        <p className="font-medium text-ink">{t('accountTitle')}</p>
        <p className="text-sm text-ink-3">{t('accountText')}</p>
      </div>
      {!sent ? (
        <form className="flex flex-col gap-2 sm:flex-row sm:items-end" onSubmit={(e) => { e.preventDefault(); void run(async () => { await sendMagicLink(email.trim()); setSent(true) })() }}>
          <TextField className="flex-1" label={t('email')} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
          <Button type="submit" disabled={busy || !email.includes('@')}>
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
      {GOOGLE && (
        <Button variant="ghost" className="w-full" disabled={busy} onClick={run(signInWithGoogle)}>
          <span className="font-bold">G</span> {t('withGoogle')}
        </Button>
      )}
      {error && <p className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
    </GlassCard>
  )
}

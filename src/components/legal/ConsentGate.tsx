import { useState } from 'react'
import { useI18n } from '../../lib/i18n'
import { acceptTerms, signOut, useNeedsConsent } from '../../sync/auth'
import Dialog from '../Dialog'
import { Button } from '../ui'
import { ConsentCheck } from './LegalText'

/**
 * Si hay sesión pero la cuenta no ha aceptado la versión vigente de los términos (entró por un enlace en
 * otro navegador, o los términos han cambiado), se pide antes de seguir. Rechazar cierra la sesión.
 */
export default function ConsentGate() {
  const { t } = useI18n()
  const needed = useNeedsConsent()
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (!needed) return null

  const accept = async () => {
    setBusy(true)
    setError('')
    try {
      await acceptTerms()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog label={t('consentTitle')} onClose={() => void signOut()} className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl bg-surface p-6 shadow-2xl">
        <h2 className="font-display text-2xl font-semibold text-ink">{t('consentTitle')}</h2>
        <p className="text-sm text-ink-2">{t('consentText')}</p>
        <ConsentCheck checked={ok} onChange={setOk} />
        {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        <div className="flex flex-col gap-2">
          <Button disabled={!ok || busy} onClick={() => void accept()}>{t('consentAccept')}</Button>
          <button type="button" className="py-1.5 text-sm text-ink-3 underline" onClick={() => void signOut()}>{t('consentDecline')}</button>
        </div>
      </div>
    </Dialog>
  )
}

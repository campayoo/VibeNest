import { RotateCcw } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { navigate } from '../lib/useHashRoute'
import { Button } from './ui'

/** Pantalla amable cuando algo falla de verdad: nunca una página en blanco. */
export default function Crashed({ retry }: { retry: () => void }) {
  const { t } = useI18n()
  return (
    <main className="mx-auto grid min-h-[70svh] max-w-md place-items-center px-6 text-center">
      <div className="space-y-4">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="mx-auto h-14 w-14" />
        <h1 className="text-3xl font-semibold text-ink">{t('crashTitle')}</h1>
        <p className="text-ink-2">{t('crashText')}</p>
        <div className="flex justify-center gap-2">
          <Button onClick={retry}><RotateCcw className="h-4 w-4" /> {t('retry')}</Button>
          <Button variant="ghost" onClick={() => { navigate('#/'); retry() }}>{t('goHome')}</Button>
        </div>
      </div>
    </main>
  )
}

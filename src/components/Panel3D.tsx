import { Suspense, type ReactNode } from 'react'
import { cx } from '../lib/cx'
import { useI18n } from '../lib/i18n'
import ErrorBoundary from './ErrorBoundary'
import { GlassCard } from './ui'

/**
 * Tarjeta translúcida para escenas 3D cargadas de forma diferida (three.js va en un chunk aparte
 * para que la interfaz aparezca al instante). Muestra un aviso mientras llega el chunk.
 */
export default function Panel3D({ className, children }: { className?: string; children: ReactNode }) {
  const { t } = useI18n()
  return (
    <GlassCard className={cx('relative overflow-hidden rounded-3xl', className)}>
      {/* Sin WebGL (móviles viejos, modo ahorro) la escena no se puede pintar: se avisa sin romper la página. */}
      <ErrorBoundary fallback={() => <div className="grid h-full place-items-center p-6 text-center text-sm text-ink-3">{t('no3d')}</div>}>
        <Suspense fallback={<div className="grid h-full place-items-center text-ink-3">{t('loading3d')}</div>}>
          {children}
        </Suspense>
      </ErrorBoundary>
    </GlassCard>
  )
}

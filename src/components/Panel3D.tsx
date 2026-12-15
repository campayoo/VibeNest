import { Suspense, type ReactNode } from 'react'
import { cx } from '../lib/cx'
import { useI18n } from '../lib/i18n'
import { GlassCard } from './ui'

/**
 * Tarjeta translúcida para escenas 3D cargadas de forma diferida (three.js va en un chunk aparte
 * para que la interfaz aparezca al instante). Muestra un aviso mientras llega el chunk.
 */
export default function Panel3D({ className, children }: { className?: string; children: ReactNode }) {
  const { t } = useI18n()
  return (
    <GlassCard className={cx('relative overflow-hidden rounded-3xl', className)}>
      <Suspense fallback={<div className="grid h-full place-items-center text-slate-400">{t('loading3d')}</div>}>
        {children}
      </Suspense>
    </GlassCard>
  )
}

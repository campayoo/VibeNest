import { lazy, Suspense } from 'react'
import { cx } from '../lib/cx'
import { useI18n } from '../lib/i18n'
import type { RoomPreviewProps } from './RoomPreview'
import { GlassCard } from './ui'

// three.js pesa ~1 MB: se carga en un chunk aparte para que la UI aparezca al instante.
const RoomPreview = lazy(() => import('./RoomPreview'))

/** Contenedor translúcido con la habitación 3D cargada de forma diferida. */
export default function ScenePanel({ className, ...scene }: RoomPreviewProps & { className?: string }) {
  const { t } = useI18n()
  return (
    <GlassCard className={cx('relative overflow-hidden rounded-3xl', className)}>
      <Suspense fallback={<div className="grid h-full place-items-center text-slate-400">{t('loading3d')}</div>}>
        <RoomPreview {...scene} />
      </Suspense>
    </GlassCard>
  )
}

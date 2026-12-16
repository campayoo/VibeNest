import { Lock } from 'lucide-react'
import { cx } from '../../lib/cx'
import { euros } from '../../lib/budget'
import { useI18n } from '../../lib/i18n'
import { Avatar } from '../ui'

/*
 * Miniaturas de la portada: en vez de un icono y una frase, cada función se enseña como se ve de verdad en la app
 * (presupuesto secreto, fechas que coinciden y tablero del plan). Son ilustraciones estáticas en CSS, sin datos ni 3D,
 * para que la portada siga cargando rápido.
 */

/** Grupo de ejemplo de las ilustraciones (los colores son los de los perfiles). */
const GROUP = [
  { name: 'Lucía', color: '#f472b6' },
  { name: 'Marco', color: '#60a5fa' },
  { name: 'Sara', color: '#fbbf24' },
]

/** Presupuesto secreto: cada uno con su cifra tapada y, debajo, solo el límite común. */
export function SecretPreview() {
  const { t, lang } = useI18n()
  return (
    <div className="flex h-full flex-col justify-center gap-4 px-5">
      <div className="flex justify-center gap-4">
        {GROUP.map((m) => (
          <div key={m.name} className="flex flex-col items-center gap-1.5">
            <Avatar name={m.name} color={m.color} size={36} />
            <span className="flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-xs text-ink-3 shadow-sm">
              <Lock className="h-3 w-3" /> •••
            </span>
          </div>
        ))}
      </div>
      <div>
        <div className="h-2 overflow-hidden rounded-full bg-ink/10"><div className="h-full w-3/5 rounded-full bg-nest-500" /></div>
        <p className="mt-1.5 flex justify-between text-xs text-ink-3">
          <span>{t('secretLimit')}</span><span className="font-semibold text-ink">{euros(320, lang)}</span>
        </p>
      </div>
    </div>
  )
}

/** Cuántos pueden cada día de dos semanas de ejemplo (0-3); la mejor racha va marcada. */
const FREE = [0, 1, 1, 2, 3, 3, 3, 1, 0, 1, 2, 2, 1, 0]
const BEST = [4, 5, 6]

/** Fechas que cuadran: calendario de calor con la mejor racha recuadrada. */
export function DatesPreview() {
  const { t } = useI18n()
  return (
    <div className="flex h-full flex-col justify-center gap-3 px-5">
      <div className="grid grid-cols-7 gap-1.5">
        {FREE.map((n, d) => (
          <span key={d} className={cx('grid aspect-square place-items-center rounded-lg text-xs tabular-nums',
            n === 0 ? 'bg-ink/5 text-ink-4' : n < 3 ? 'text-ink' : 'font-semibold text-white',
            BEST.includes(d) && 'ring-2 ring-ink ring-offset-1 ring-offset-inset')}
          style={n > 0 ? { background: `color-mix(in srgb, var(--color-nest-500) ${n * 30}%, transparent)` } : undefined}>
            {d + 8}
          </span>
        ))}
      </div>
      <p className="text-xs text-ink-3">
        <span className="font-semibold text-ink">{t('bestDates')}:</span> 12–14 · 3/3 {t('canGo')}
      </p>
    </div>
  )
}

/** Tablero del plan: un trozo del corcho con dos notas, una foto y el hilo rojo entre ellas. */
export function BoardPreview() {
  const { lang } = useI18n()
  /** Día de la semana corto en el idioma de quien mira (sábado y domingo de un finde cualquiera). */
  const day = (d: number) => new Date(2026, 0, d).toLocaleDateString(lang, { weekday: 'short' }).replace('.', '')
  return (
    <div className="board-cork relative h-full overflow-hidden" style={{ boxShadow: 'inset 0 0 0 6px #6b4428' }}>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden>
        <path d="M70 40 Q150 95 228 46" pathLength={1} className="board-thread" />
        <path d="M228 46 Q190 110 140 118" pathLength={1} className="board-thread" style={{ animationDelay: '0.3s' }} />
      </svg>
      <Note className="board-sticky top-6 left-[8%]" r={-4}>Alfama<br /><span className="text-[#6b5a4a]">{day(17)} · 10:00</span></Note>
      <Note className="board-index top-5 right-[8%]" r={3}>Sintra<br /><span className="text-[#6b5a4a]">{day(18)}</span></Note>
      <Note className="board-paper bottom-3 left-[38%]" r={-2}>Belém 🥐</Note>
    </div>
  )
}

function Note({ className, r, children }: { className: string; r: number; children: React.ReactNode }) {
  return (
    <div className={cx('board-note absolute w-24 rounded-sm px-2.5 pt-3 pb-2 text-xs leading-snug font-medium text-[#2b2118] shadow-md', className)}
      style={{ '--r': `${r}deg` } as React.CSSProperties}>
      <span className="board-pin" />
      {children}
    </div>
  )
}

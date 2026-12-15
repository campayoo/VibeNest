/**
 * Primitivas de UI reutilizables de VibeNest.
 * Centralizan estilos (glassmorphism, botones, segmentados) para no repetir clases.
 */
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { cx } from '../../lib/cx'


/** Panel translúcido base. */
export function GlassCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('glass rounded-2xl', className)}>{children}</div>
}

type Variant = 'primary' | 'ghost'

/** Botón con variantes `primary` (relleno) y `ghost` (translúcido). */
export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-medium transition',
        'focus-visible:ring-2 focus-visible:ring-nest-300 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary'
          ? 'bg-nest-500 text-white shadow-lg shadow-nest-600/30 hover:bg-nest-600'
          : 'glass text-slate-200 hover:bg-white/15',
        className,
      )}
    />
  )
}

/** Etiqueta pequeña en mayúsculas usada sobre campos y grupos. */
export function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="mb-1 block text-xs font-medium tracking-wide text-slate-400 uppercase">{children}</span>
}

/** Botón conmutable tipo «píldora» (intereses, filtros). */
export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cx(
        'rounded-full border px-3 py-1 text-sm transition',
        active ? 'border-nest-400 bg-nest-500/25 text-white' : 'border-white/10 text-slate-400 hover:text-white',
      )}
    >
      {children}
    </button>
  )
}

/** Campo de texto con etiqueta accesible. */
export function TextField({
  label,
  className,
  inputClassName,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; inputClassName?: string }) {
  return (
    <label className={cx('block', className)}>
      <FieldLabel>{label}</FieldLabel>
      <input
        {...props}
        className={cx(
          'w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 py-2.5 text-white placeholder:text-slate-500 focus:border-nest-400 focus:outline-none',
          inputClassName,
        )}
      />
    </label>
  )
}

/** Control segmentado genérico (pestañas, modo de viaje, idioma…). */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T
  options: ReadonlyArray<{ value: T; label: ReactNode }>
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div role="radiogroup" className={cx('flex rounded-xl bg-slate-950/50 p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cx(
            'flex-1 rounded-lg px-2 py-1.5 text-sm font-medium whitespace-nowrap transition',
            o.value === value ? 'bg-white/15 text-white shadow' : 'text-slate-400 hover:text-white',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Avatar circular con inicial y color del perfil. */
export function Avatar({ name, color, size = 32 }: { name: string; color: string; size?: number }) {
  return (
    <span
      title={name}
      className="inline-grid place-items-center rounded-full font-semibold text-slate-950 ring-2 ring-slate-900"
      style={{ background: color, width: size, height: size, fontSize: size * 0.42 }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

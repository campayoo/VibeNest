/**
 * Primitivas de UI reutilizables de VibeNest.
 * Centralizan estilos (glassmorphism, botones, segmentados) para no repetir clases.
 */
import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { ArrowLeft, Pencil } from 'lucide-react'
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
          ? 'bg-nest-solid text-white shadow-lg shadow-nest-600/30 hover:bg-nest-600'
          : 'glass text-ink-2 hover:bg-ink/15',
        className,
      )}
    />
  )
}

/** Etiqueta pequeña en mayúsculas usada sobre campos y grupos. */
export function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="mb-1 block text-xs font-medium tracking-wide text-ink-3 uppercase">{children}</span>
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
        active ? 'border-nest-400 bg-nest-500/25 text-ink' : 'border-ink/10 text-ink-3 hover:text-ink',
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
    <label className={cx('block min-w-0', className)}>
      <FieldLabel>{label}</FieldLabel>
      <input
        {...props}
        className={cx(
          // min-w-0 + appearance-none: en iPhone los campos de fecha tienen un ancho mínimo propio y se salen.
          'block w-full min-w-0 appearance-none rounded-xl border border-ink/10 bg-inset px-3 py-2.5 text-ink placeholder:text-ink-4 focus:border-nest-400 focus:outline-none',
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
    <div role="radiogroup" className={cx('flex rounded-xl bg-inset p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cx(
            'flex-1 rounded-lg px-2 py-1.5 text-sm font-medium whitespace-nowrap transition',
            o.value === value ? 'bg-surface text-ink shadow-sm' : 'text-ink-3 hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Avatar circular con inicial y color del perfil. */
export function Avatar({ name, color, emoji, size = 32 }: { name: string; color: string; emoji?: string; size?: number }) {
  return (
    <span
      title={name}
      className="inline-grid place-items-center rounded-full font-semibold text-slate-950 ring-2 ring-surface"
      style={{ background: color, width: size, height: size, fontSize: size * (emoji ? 0.55 : 0.42) }}
    >
      {emoji || name.charAt(0).toUpperCase()}
    </span>
  )
}

/**
 * Texto o número editable en el sitio: se ve como texto con un lápiz y al pulsarlo se convierte en campo.
 * Guarda con Intro o al salir del campo; Escape cancela. Base de «todo personalizable».
 */
export function InlineEdit({
  value,
  onCommit,
  display,
  label,
  type = 'text',
  className,
  quiet,
}: {
  value: string | number
  onCommit: (v: string) => void
  /** Cómo se muestra el valor sin editar (p. ej. formateado en euros). */
  display?: ReactNode
  /** En listas largas el lápiz solo aparece al pasar el ratón o con el foco: se sigue editando al tocar. */
  quiet?: boolean
  /** Nombre accesible del campo. */
  label: string
  type?: 'text' | 'number'
  className?: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft !== null && draft.trim() !== '' && draft !== String(value)) onCommit(draft.trim())
    setDraft(null)
  }
  if (draft === null) {
    return (
      <button type="button" onClick={() => setDraft(String(value))} title={label}
        className={cx('group inline-flex items-center gap-1.5 rounded-md text-left hover:text-accent', className)}>
        {/* El lector dice «Actividad: Museo…»: qué campo es y su valor visible (WCAG 2.5.3). */}
        <span className="sr-only">{label}: </span>
        {display ?? value}
        <Pencil className={cx('h-3 w-3 shrink-0 group-hover:opacity-100', quiet ? 'opacity-0 group-focus-visible:opacity-100' : 'opacity-40')} />
      </button>
    )
  }
  return (
    <input autoFocus aria-label={label} type={type} inputMode={type === 'number' ? 'decimal' : undefined} min={0}
      value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
      onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setDraft(null) }}
      className={cx('rounded-md border border-nest-400 bg-inset px-2 py-0.5 text-ink focus:outline-none',
        type === 'number' ? 'w-24 text-right' : 'w-full', className)} />
  )
}

/** Cabecera de una pantalla secundaria: botón de volver y título. */
export function BackHeader({ title, backLabel, onBack }: { title: string; backLabel: string; onBack: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={onBack} aria-label={backLabel}
        className="grid h-11 w-11 place-items-center rounded-full bg-surface text-ink shadow-sm"><ArrowLeft className="h-5 w-5" /></button>
      <h1 className="text-2xl font-semibold text-ink">{title}</h1>
    </div>
  )
}

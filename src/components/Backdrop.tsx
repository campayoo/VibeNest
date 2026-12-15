import type { ReactNode } from 'react'

/** Fondo degradado con halos de color, compartido por todas las pantallas. */
export default function Backdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-full overflow-hidden bg-gradient-to-br from-slate-950 via-[#1a1040] to-slate-900">
      <div className="pointer-events-none absolute -top-40 -left-32 h-96 w-96 rounded-full bg-nest-600/30 blur-3xl transition-colors duration-700" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-alt-500/20 blur-3xl transition-colors duration-700" />
      {children}
    </div>
  )
}

import type { ReactNode } from 'react'

/** Fondo común de todas las pantallas: color de página liso (claro u oscuro), sin degradados. */
export default function Backdrop({ children }: { children: ReactNode }) {
  return <div className="relative min-h-full overflow-clip bg-page text-ink transition-colors">{children}</div>
}

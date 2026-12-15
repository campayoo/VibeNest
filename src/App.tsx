import { lazy, Suspense } from 'react'
import { Armchair, Backpack, Map, PiggyBank, Sparkles, Users } from 'lucide-react'

const RoomPreview = lazy(() => import('./components/RoomPreview'))

const features = [
  { icon: Armchair, title: 'Estudio 3D', text: 'Diseña tu habitación o alojamiento con muebles modulares.' },
  { icon: PiggyBank, title: 'Hucha del grupo', text: 'Presupuesto compartido y gasto por persona.' },
  { icon: Map, title: 'Pizarra de planes', text: 'Itinerario por días con votaciones.' },
  { icon: Backpack, title: 'Maleta común', text: 'Checklist para no repetir equipaje.' },
]

export default function App() {
  return (
    <div className="relative min-h-full overflow-hidden bg-gradient-to-br from-slate-950 via-[#1a1040] to-slate-900">
      <div className="pointer-events-none absolute -top-40 -left-32 h-96 w-96 rounded-full bg-nest-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-8 w-8" />
          VibeNest
        </div>
        <span className="glass rounded-full px-3 py-1 text-xs text-nest-300">Beta · Sprint 1</span>
      </header>

      <main className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 lg:grid-cols-2">
        <section>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-nest-500/15 px-3 py-1 text-sm text-nest-300">
            <Sparkles className="h-4 w-4" /> Tu campamento base para viajar en grupo
          </p>
          <h1 className="text-4xl leading-tight font-bold text-white sm:text-5xl">
            Diseña tu nido en 3D.
            <br />
            <span className="bg-gradient-to-r from-nest-300 to-emerald-300 bg-clip-text text-transparent">
              Planea el viaje desde dentro.
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-slate-300">
            Crea una sala con tus amigos, elige Low-Cost o High-Cost y usa cada objeto de la habitación para
            gestionar presupuesto, itinerario, maleta y camas.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              disabled
              className="inline-flex items-center gap-2 rounded-xl bg-nest-500 px-5 py-3 font-medium text-white opacity-90 shadow-lg shadow-nest-600/30"
              title="Disponible en el Sprint 2"
            >
              <Users className="h-5 w-5" /> Crear sala (próximamente)
            </button>
          </div>

          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="glass rounded-2xl p-4">
                <Icon className="mb-2 h-5 w-5 text-nest-300" />
                <p className="font-medium text-white">{title}</p>
                <p className="text-sm text-slate-400">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass relative aspect-square w-full overflow-hidden rounded-3xl">
          <Suspense fallback={<div className="grid h-full place-items-center text-slate-400">Cargando escena 3D…</div>}>
            <RoomPreview />
          </Suspense>
        </section>
      </main>
    </div>
  )
}

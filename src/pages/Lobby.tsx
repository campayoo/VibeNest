import { useState } from 'react'
import { Check, Copy, LogOut } from 'lucide-react'
import AppHeader from '../components/AppHeader'
import CatalogPanel from '../components/CatalogPanel'
import ScenePanel from '../components/ScenePanel'
import TripModePicker from '../components/TripModePicker'
import { Avatar, Button, GlassCard } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { addItem } from '../lib/layout'
import { saveRoom, shareLink, type Room, type TripMode } from '../lib/rooms'
import { navigate } from '../lib/useHashRoute'
import type { FurnitureType } from '../three/furniture/specs'

/** Sala del grupo ("campamento base"): código, enlace, miembros y modo de viaje. */
export default function Lobby({ initial }: { initial: Room }) {
  const { t } = useI18n()
  const [room, setRoom] = useState(initial)
  const [copied, setCopied] = useState(false)

  /** Aplica un cambio a la sala y lo persiste. */
  const update = (patch: Partial<Room>) => {
    const next = { ...room, ...patch }
    saveRoom(next)
    setRoom(next)
  }
  const setMode = (mode: TripMode) => update({ mode })
  const add = (type: FurnitureType) => update({ layout: addItem(room.layout, type) })

  const copy = async () => {
    await navigator.clipboard.writeText(shareLink(room))
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <>
      <AppHeader>
        <Button variant="ghost" onClick={() => navigate('#/')} className="py-2">
          <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{t('back')}</span>
        </Button>
      </AppHeader>
      <main className="relative z-10 mx-auto grid max-w-6xl gap-6 px-6 pb-16 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-4">
          <GlassCard className="space-y-4 p-5">
            <div>
              <p className="text-xs tracking-wide text-slate-400 uppercase">{t('lobbyTitle')}</p>
              <h1 className="truncate text-2xl font-bold text-white">{room.name}</h1>
              <p className="mt-1 font-mono text-nest-300">{room.code}</p>
            </div>
            <Button variant="ghost" onClick={copy} className="w-full">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? t('copied') : t('copyLink')}
            </Button>
            <TripModePicker value={room.mode} onChange={setMode} />
          </GlassCard>
          <GlassCard className="p-5">
            <p className="mb-3 text-xs tracking-wide text-slate-400 uppercase">
              {t('members')} · {room.members.length}
            </p>
            <ul className="space-y-2">
              {room.members.map((m) => (
                <li key={m.id} className="flex items-center gap-3 text-slate-200">
                  <Avatar {...m} /> {m.name}
                </li>
              ))}
            </ul>
          </GlassCard>
          <p className="px-1 text-xs text-slate-500">{t('localNote')}</p>
        </aside>
        <section className="space-y-3">
          <ScenePanel interactive layout={room.layout} className="aspect-[4/3] w-full" />
          <p className="text-center text-xs text-slate-400">{t('lobbyNext')}</p>
          <CatalogPanel count={room.layout.length} onAdd={add} />
        </section>
      </main>
    </>
  )
}

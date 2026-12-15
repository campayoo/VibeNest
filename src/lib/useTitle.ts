import { useEffect } from 'react'

const BASE = 'VibeNest'
const HOME = 'VibeNest · El viaje con amigos, sin discutir'

/** Título de la pestaña según la pantalla («Lisboa · VibeNest»); sin texto, el de la portada. */
export function useTitle(text?: string | null) {
  useEffect(() => {
    document.title = text ? `${text} · ${BASE}` : HOME
  }, [text])
}

/**
 * Catálogo de materiales PBR compartidos.
 * Cada combinación (tipo + color) se crea una sola vez y se reutiliza en todas
 * las mallas: menos memoria en GPU y menos cambios de estado al renderizar.
 */
import { MeshStandardMaterial, type Texture } from 'three'
import { concrete, floorTiles, softGrain, tatami, woodPlanks } from './textures'

export type MaterialKind = 'wood' | 'floor' | 'tiles' | 'tatami' | 'concrete' | 'fabric' | 'plaster' | 'metal' | 'ceramic' | 'leaf' | 'plastic' | 'glass'

/** Acabados de suelo posibles (cada estilo de país usa uno). */
export type FloorKind = Extract<MaterialKind, 'floor' | 'tiles' | 'tatami' | 'concrete'>

interface Preset {
  roughness: number
  metalness: number
  map?: () => Texture
  /** Repetición de la textura (las tablas del suelo se repiten más). */
  repeat?: number
  transparent?: boolean
  opacity?: number
}

const PRESETS: Record<MaterialKind, Preset> = {
  wood: { roughness: 0.55, metalness: 0, map: woodPlanks, repeat: 0.5 },
  floor: { roughness: 0.45, metalness: 0, map: woodPlanks, repeat: 1.2 },
  tiles: { roughness: 0.35, metalness: 0, map: floorTiles, repeat: 1.5 },
  tatami: { roughness: 0.85, metalness: 0, map: tatami, repeat: 1.5 },
  concrete: { roughness: 0.6, metalness: 0, map: concrete, repeat: 1.5 },
  fabric: { roughness: 0.95, metalness: 0, map: softGrain, repeat: 2 },
  plaster: { roughness: 0.9, metalness: 0, map: softGrain, repeat: 3 },
  metal: { roughness: 0.3, metalness: 0.85 },
  ceramic: { roughness: 0.25, metalness: 0 },
  leaf: { roughness: 0.6, metalness: 0 },
  plastic: { roughness: 0.4, metalness: 0 },
  glass: { roughness: 0.05, metalness: 0, transparent: true, opacity: 0.25 },
}

const cache = new Map<string, MeshStandardMaterial>()

/** Devuelve el material compartido para `kind` teñido de `color`. */
export function material(kind: MaterialKind, color: string): MeshStandardMaterial {
  const key = `${kind}:${color}`
  let m = cache.get(key)
  if (!m) {
    const p = PRESETS[kind]
    const map = p.map?.().clone()
    if (map && p.repeat) map.repeat.set(p.repeat, p.repeat)
    m = new MeshStandardMaterial({ color, roughness: p.roughness, metalness: p.metalness })
    if (map) m.map = map
    if (p.transparent) Object.assign(m, { transparent: true, opacity: p.opacity ?? 1, depthWrite: false })
    cache.set(key, m)
  }
  return m
}

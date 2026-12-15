/**
 * Datos de cada mueble independientes del 3D (huella, color, si es plano).
 * Los usa la lógica de colocación sin tener que cargar three.js.
 */
export type FurnitureType =
  | 'bed' | 'single' | 'bunk' | 'desk' | 'chair' | 'sofa' | 'plant' | 'lamp' | 'rug' | 'suitcase' | 'whiteboard' | 'piggy' | 'wallmap' | 'shelf' | 'beanbag'

export interface FurnitureSpec {
  /** Huella en planta [ancho x, fondo z] en metros. */
  size: [number, number]
  color: string
  /** Se puede solapar (alfombras). */
  flat?: boolean
}

export const SPECS: Record<FurnitureType, FurnitureSpec> = {
  bed: { size: [1.5, 2.1], color: '#8aa1b8' },
  single: { size: [1, 2.1], color: '#9bb0a0' },
  bunk: { size: [1, 2], color: '#7c9bb5' },
  desk: { size: [1.4, 0.7], color: '#c49a6c' },
  chair: { size: [0.5, 0.5], color: '#334155' },
  sofa: { size: [2, 0.9], color: '#6b7c93' },
  plant: { size: [0.5, 0.5], color: '#4f8a4b' },
  lamp: { size: [0.5, 0.5], color: '#f3e9d8' },
  rug: { size: [1.8, 1.2], color: '#d9c7a7', flat: true },
  suitcase: { size: [0.5, 0.5], color: '#2f8f83' },
  whiteboard: { size: [1.2, 0.5], color: '#f8fafc' },
  piggy: { size: [0.5, 0.5], color: '#f9a8d4' },
  // Cuelga de la pared por encima de los muebles: no ocupa suelo.
  wallmap: { size: [1.6, 0.1], color: '#8b5e3c', flat: true },
  shelf: { size: [1, 0.5], color: '#a47551' },
  beanbag: { size: [0.5, 0.5], color: '#f59e0b' },
}

export const FURNITURE_TYPES = Object.keys(SPECS) as FurnitureType[]

/** Lo que abre cada objeto al tocarlo en la habitación. */
export type RoomAction = 'pack' | 'money' | 'plan' | 'route' | 'sleep'

export const ACTION_OF: Partial<Record<FurnitureType, RoomAction>> = {
  suitcase: 'pack', piggy: 'money', whiteboard: 'plan', wallmap: 'route', bed: 'sleep', single: 'sleep', bunk: 'sleep',
}

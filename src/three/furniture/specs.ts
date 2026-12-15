/**
 * Datos de cada mueble independientes del 3D (huella, color, si es plano).
 * Los usa la lógica de colocación sin tener que cargar three.js.
 */
export type FurnitureType =
  | 'bed' | 'bunk' | 'desk' | 'chair' | 'sofa' | 'plant' | 'lamp' | 'rug' | 'suitcase' | 'whiteboard' | 'piggy'

export interface FurnitureSpec {
  /** Huella en planta [ancho x, fondo z] en metros. */
  size: [number, number]
  color: string
  /** Se puede solapar (alfombras). */
  flat?: boolean
}

export const SPECS: Record<FurnitureType, FurnitureSpec> = {
  bed: { size: [1.5, 2.1], color: '#8aa1b8' },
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
}

export const FURNITURE_TYPES = Object.keys(SPECS) as FurnitureType[]

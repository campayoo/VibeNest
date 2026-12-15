/**
 * Componente 3D de cada tipo de mueble. Añadir un mueble nuevo =
 * su pieza en pieces.tsx + su entrada en specs.ts y aquí + su traducción.
 */
import type { ComponentType } from 'react'
import { Beanbag, Bed, BunkBed, Shelf, SingleBed, Chair, Desk, FloorLamp, PiggyBank, Plant, Rug, Sofa, Suitcase, WallMap, Whiteboard, type PieceProps } from './pieces'
import type { FurnitureType } from './specs'

export const PIECES: Record<FurnitureType, ComponentType<PieceProps>> = {
  bed: Bed, single: SingleBed, bunk: BunkBed, desk: Desk, chair: Chair, sofa: Sofa, plant: Plant,
  lamp: FloorLamp, rug: Rug, suitcase: Suitcase, whiteboard: Whiteboard, piggy: PiggyBank, wallmap: WallMap, shelf: Shelf, beanbag: Beanbag,
}

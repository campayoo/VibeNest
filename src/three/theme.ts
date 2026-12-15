/** Paleta de la carcasa de la habitación (suelo, paredes, molduras). */
export interface RoomTheme {
  floor: string
  wall: string
  accentWall: string
  trim: string
}

export const DEFAULT_THEME: RoomTheme = { floor: '#c8a27a', wall: '#ece6dc', accentWall: '#d9cfc2', trim: '#f7f4ef' }

/**
 * Color de cada viaje. Por defecto sale de la bandera del destino y el grupo lo puede cambiar.
 * Se aplica sobrescribiendo las variables de color de Tailwind (--color-nest-*), así toda la
 * interfaz (botones, resaltados, halos del fondo) adopta el color sin tocar ningún componente.
 */
import { useEffect } from 'react'

export interface TripTheme {
  /** Color principal (botones, resaltados). */
  accent: string
  /** Color secundario (halo del fondo). */
  alt: string
}

export const DEFAULT_THEME: TripTheme = { accent: '#f0603c', alt: '#0ea5a3' }

/** Paleta orientada a fondo oscuro sacada de cada bandera: [principal, secundario]. */
const FLAG_THEMES: Record<string, [string, string]> = {
  '🇦🇩': ['#2563eb', '#facc15'], '🇦🇪': ['#10b981', '#ef4444'], '🇦🇱': ['#ef4444', '#f87171'], '🇦🇷': ['#38bdf8', '#facc15'],
  '🇦🇹': ['#ef4444', '#fca5a5'], '🇦🇺': ['#3b82f6', '#ef4444'], '🇧🇪': ['#facc15', '#ef4444'], '🇧🇬': ['#10b981', '#ef4444'],
  '🇧🇷': ['#22c55e', '#facc15'], '🇨🇭': ['#ef4444', '#fca5a5'], '🇨🇴': ['#facc15', '#3b82f6'], '🇨🇷': ['#3b82f6', '#ef4444'],
  '🇨🇺': ['#3b82f6', '#ef4444'], '🇨🇿': ['#3b82f6', '#ef4444'], '🇩🇪': ['#facc15', '#ef4444'], '🇩🇰': ['#ef4444', '#fca5a5'],
  '🇩🇴': ['#3b82f6', '#ef4444'], '🇪🇪': ['#3b82f6', '#94a3b8'], '🇪🇬': ['#ef4444', '#facc15'], '🇪🇸': ['#ef4444', '#facc15'],
  '🇫🇮': ['#3b82f6', '#bae6fd'], '🇫🇷': ['#3b82f6', '#ef4444'], '🇬🇧': ['#3b82f6', '#ef4444'], '🇬🇷': ['#3b82f6', '#7dd3fc'],
  '🇭🇷': ['#ef4444', '#3b82f6'], '🇭🇺': ['#22c55e', '#ef4444'], '🇮🇩': ['#ef4444', '#fca5a5'], '🇮🇪': ['#22c55e', '#f97316'],
  '🇮🇸': ['#3b82f6', '#ef4444'], '🇮🇹': ['#22c55e', '#ef4444'], '🇯🇴': ['#22c55e', '#ef4444'], '🇯🇵': ['#ef4444', '#fda4af'],
  '🇰🇷': ['#3b82f6', '#ef4444'], '🇱🇻': ['#e11d48', '#fda4af'], '🇲🇦': ['#ef4444', '#22c55e'], '🇲🇪': ['#ef4444', '#facc15'],
  '🇲🇹': ['#ef4444', '#fca5a5'], '🇲🇽': ['#22c55e', '#ef4444'], '🇳🇱': ['#f97316', '#3b82f6'], '🇳🇴': ['#ef4444', '#3b82f6'],
  '🇵🇪': ['#ef4444', '#fca5a5'], '🇵🇱': ['#ef4444', '#fca5a5'], '🇵🇹': ['#22c55e', '#ef4444'], '🇸🇪': ['#3b82f6', '#facc15'],
  '🇸🇮': ['#3b82f6', '#ef4444'], '🇹🇭': ['#3b82f6', '#ef4444'], '🇹🇷': ['#ef4444', '#fca5a5'], '🇺🇸': ['#3b82f6', '#ef4444'],
  '🇻🇳': ['#ef4444', '#facc15'], '🇿🇦': ['#22c55e', '#facc15'],
  '🇱🇹': ['#facc15', '#16a34a'], '🇷🇴': ['#2563eb', '#facc15'], '🇷🇸': ['#ef4444', '#2563eb'], '🇧🇦': ['#2563eb', '#facc15'],
  '🇲🇰': ['#ef4444', '#facc15'], '🇸🇰': ['#2563eb', '#ef4444'], '🇱🇺': ['#38bdf8', '#ef4444'], '🇨🇾': ['#f59e0b', '#16a34a'],
  '🇬🇪': ['#ef4444', '#fca5a5'], '🇨🇦': ['#ef4444', '#fca5a5'], '🇳🇿': ['#2563eb', '#ef4444'], '🇨🇱': ['#2563eb', '#ef4444'],
  '🇺🇾': ['#38bdf8', '#facc15'], '🇪🇨': ['#facc15', '#2563eb'], '🇧🇴': ['#16a34a', '#facc15'], '🇵🇦': ['#2563eb', '#ef4444'],
  '🇬🇹': ['#38bdf8', '#7dd3fc'], '🇮🇳': ['#f97316', '#16a34a'], '🇱🇰': ['#f59e0b', '#b91c1c'], '🇲🇻': ['#16a34a', '#ef4444'],
  '🇵🇭': ['#2563eb', '#ef4444'], '🇸🇬': ['#ef4444', '#fca5a5'], '🇭🇰': ['#ef4444', '#fca5a5'], '🇨🇳': ['#ef4444', '#facc15'],
  '🇹🇼': ['#ef4444', '#2563eb'], '🇲🇾': ['#2563eb', '#facc15'], '🇰🇭': ['#2563eb', '#ef4444'], '🇳🇵': ['#dc2626', '#2563eb'],
  '🇴🇲': ['#ef4444', '#16a34a'], '🇺🇿': ['#0ea5e9', '#16a34a'], '🇹🇿': ['#16a34a', '#38bdf8'], '🇰🇪': ['#16a34a', '#ef4444'],
  '🇹🇳': ['#ef4444', '#fca5a5'], '🇨🇻': ['#2563eb', '#facc15'],
  '🇦🇲': ['#ef4444', '#f59e0b'], '🇦🇿': ['#0ea5e9', '#16a34a'], '🇲🇩': ['#2563eb', '#facc15'], '🇫🇴': ['#2563eb', '#ef4444'],
  '🇬🇮': ['#ef4444', '#facc15'], '🇽🇰': ['#2563eb', '#facc15'], '🇶🇦': ['#9f1239', '#fda4af'], '🇱🇦': ['#2563eb', '#ef4444'],
  '🇲🇺': ['#ef4444', '#2563eb'], '🇸🇨': ['#2563eb', '#facc15'], '🇳🇦': ['#2563eb', '#16a34a'], '🇲🇬': ['#16a34a', '#ef4444'],
  '🇸🇳': ['#16a34a', '#facc15'], '🇵🇷': ['#ef4444', '#2563eb'], '🇯🇲': ['#16a34a', '#facc15'], '🇧🇸': ['#0ea5e9', '#facc15'],
  '🇲🇳': ['#dc2626', '#2563eb'], '🇰🇬': ['#ef4444', '#facc15'], '🇰🇿': ['#0ea5e9', '#facc15'], '🇫🇯': ['#38bdf8', '#ef4444'],
  '🇵🇫': ['#ef4444', '#facc15'], '🇭🇳': ['#2563eb', '#7dd3fc'], '🇧🇿': ['#2563eb', '#ef4444'], '🇳🇮': ['#2563eb', '#7dd3fc'],
}

/** Colores sugeridos para elegir a mano. */
export const PRESETS = ['#f0603c', '#8b5cf6', '#ec4899', '#facc15', '#22c55e', '#14b8a6', '#3b82f6', '#ef4444']

export function flagTheme(flag?: string): TripTheme | undefined {
  const pair = flag ? FLAG_THEMES[flag] : undefined
  return pair && { accent: pair[0], alt: pair[1] }
}

/** Tema efectivo: el elegido por el grupo, si no el de la bandera, si no el morado de VibeNest. */
export function resolveTheme(custom?: TripTheme, flag?: string): TripTheme {
  return custom ?? flagTheme(flag) ?? DEFAULT_THEME
}

const mix = (c: string, other: string, pct: number) => `color-mix(in oklab, ${c} ${pct}%, ${other})`

/** Luminancia relativa WCAG de un color #rrggbb. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Oscurece un color hasta que el blanco se lea encima con el contraste pedido (WCAG: 4,5 para texto normal).
 * Así un viaje con color de bandera amarillo o celeste sigue teniendo botones y textos legibles.
 */
export function readableShade(hex: string, minContrast: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex
  for (let f = 1; f > 0.2; f -= 0.02) {
    const c = '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('')
    if (1.05 / (luminance(c) + 0.05) >= minContrast) return c
  }
  return '#000000'
}

/** Aplica el tema a toda la página mientras el componente esté montado. */
export function useApplyTheme(theme: TripTheme) {
  useEffect(() => {
    const root = document.documentElement.style
    const vars: Record<string, string> = {
      '--color-nest-200': mix(theme.accent, 'white', 35),
      '--color-nest-300': mix(theme.accent, 'white', 55),
      '--color-nest-400': mix(theme.accent, 'white', 78),
      '--color-nest-500': theme.accent,
      // Texto de acento sobre la crema (5,3:1 contra blanco ≈ 4,9:1 sobre la página) y fondo de botones con texto blanco.
      '--color-nest-600': readableShade(theme.accent, 5.3),
      '--color-nest-solid': readableShade(theme.accent, 4.6),
      '--color-alt-500': theme.alt,
    }
    for (const [k, v] of Object.entries(vars)) root.setProperty(k, v)
    return () => { for (const k of Object.keys(vars)) root.removeProperty(k) }
  }, [theme.accent, theme.alt])
}

/** Conversión de coordenadas geográficas a 3D y arcos de círculo máximo sobre el globo. */
import { Vector3 } from 'three'
import type { LatLon } from '../../lib/geo'

const DEG = Math.PI / 180

/**
 * Punto sobre una esfera de radio r. Coincide con el mapeo UV por defecto de SphereGeometry,
 * así que una textura equirectangular (lon -180…180, lat 90…-90) queda alineada.
 */
export function toVec3({ lat, lon }: LatLon, r = 1): Vector3 {
  const phi = (90 - lat) * DEG
  const theta = (lon + 180) * DEG
  return new Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
}

/**
 * Arco de vuelo entre a y b: interpolación esférica (slerp) elevada en el centro.
 * La altura crece con la distancia para que los trayectos largos se lean bien.
 */
export function flightArc(a: LatLon, b: LatLon, segments = 64): { points: Vector3[]; angle: number } {
  const va = toVec3(a)
  const vb = toVec3(b)
  const angle = va.angleTo(vb)
  const lift = Math.min(0.04 + angle * 0.22, 0.45)
  const sin = Math.sin(angle) || 1
  const points = Array.from({ length: segments + 1 }, (_, i) => {
    const t = i / segments
    const p = angle < 1e-6
      ? va.clone()
      : va.clone().multiplyScalar(Math.sin((1 - t) * angle) / sin).add(vb.clone().multiplyScalar(Math.sin(t * angle) / sin))
    return p.normalize().multiplyScalar(1 + lift * Math.sin(Math.PI * t))
  })
  return { points, angle }
}

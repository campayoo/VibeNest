/** Entrar a un viaje con el código que pasa el grupo (lo usan el acceso del inicio y «Tus viajes»). */
import { tripExists } from '../sync/TripSync'
import type { TKey } from './i18n'
import { CODE_RE } from './rooms'
import { navigate } from './useHashRoute'

/** Comprueba el código y abre el viaje; si algo falla devuelve el texto de error a mostrar. */
export async function openByCode(raw: string): Promise<TKey | null> {
  const code = raw.trim().toUpperCase()
  if (!CODE_RE.test(code)) return 'badCode'
  if (!(await tripExists(code))) return 'notFound'
  navigate(`#/sala/${code}`)
  return null
}

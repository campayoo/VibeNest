/**
 * Libreta de sincronización del dispositivo: qué había en la cuenta la última vez que se fusionó.
 *
 * Sirve para distinguir «lo añadí aquí sin conexión» (subirlo) de «lo borré en otro dispositivo»
 * (quitarlo de aquí): si algo local ya estuvo en la cuenta y ahora no está, se borró en otro sitio.
 * Va ligada a la cuenta (`uid`): con otra cuenta empieza vacía y no se borra nada, solo se fusiona.
 */
export interface SyncBook {
  uid: string
  /** Hora (ms) del último cambio de perfil hecho en este dispositivo. */
  profileAt: number
  /** Códigos de viaje que estaban en la cuenta. */
  trips: string[]
  /** Ids de visitas de «Mi mundo» que estaban en la cuenta. */
  visits: string[]
}

const KEY = 'vn.account'

/** Libreta de esta cuenta (vacía si es la primera vez o si el dispositivo era de otra cuenta). */
export function getBook(uid: string): SyncBook {
  try {
    const b = JSON.parse(localStorage.getItem(KEY) ?? 'null') as SyncBook | null
    if (b?.uid === uid) return { uid, profileAt: b.profileAt || 0, trips: b.trips ?? [], visits: b.visits ?? [] }
  } catch { /* corrupta: se empieza de cero */ }
  return { uid, profileAt: 0, trips: [], visits: [] }
}

/** Actualiza parte de la libreta. */
export function patchBook(uid: string, patch: Partial<Omit<SyncBook, 'uid'>>) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...getBook(uid), ...patch })) } catch { /* sin espacio */ }
}

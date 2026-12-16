/**
 * Cuenta opcional (Supabase Auth). La app sigue funcionando como invitado;
 * con sesión, «Mi mundo» y tus viajes se guardan en la nube y se ven en cualquier dispositivo.
 */
import { useSyncExternalStore } from 'react'
import type { Session } from '@supabase/supabase-js'
import { pendingAcceptance, TERMS_VERSION } from '../lib/legal'
import { loadProfile, loadRecent, rememberTrip, updateProfile, type Profile } from '../lib/rooms'
import { supabase } from './supabase'

const RETURN_KEY = 'vn.afterLogin'
const home = () => location.origin + location.pathname
const rememberReturn = () => localStorage.setItem(RETURN_KEY, location.hash || '#/')

let session: Session | null = null
/** ¿La cuenta aceptó la versión vigente de Términos y Privacidad? null = aún no se sabe (cargando). */
let termsOk: boolean | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Al entrar: quita `?code=` de la URL y sincroniza el perfil local con el de la cuenta. */
async function onSignedIn(s: Session) {
  if (location.search.includes('code=')) history.replaceState(null, '', location.pathname + location.hash)
  // El enlace vuelve a la raíz (Supabase no admite #/… al validar la URL): retomamos la pantalla de origen.
  const back = localStorage.getItem(RETURN_KEY)
  if (back) {
    localStorage.removeItem(RETURN_KEY)
    if (!location.hash || location.hash === '#/') location.hash = back
  }
  const local = loadProfile()
  const { data } = await supabase!.from('profiles').select('name,color,emoji,terms_version').eq('id', s.user.id).maybeSingle()
  // Consentimiento: si se aceptó en la casilla antes de entrar, queda registrado ahora en la cuenta.
  if (data?.terms_version === TERMS_VERSION) termsOk = true
  else if (pendingAcceptance()) await acceptTerms().catch(() => { termsOk = false })
  else termsOk = false
  emit()
  if (data?.name && !local) {
    // Dispositivo nuevo: se recupera el perfil de la cuenta.
    updateProfile({ id: crypto.randomUUID(), name: data.name, color: data.color, emoji: data.emoji ?? undefined })
  } else if (local) {
    await pushProfile(local)
  }
  // Viajes: une los de la cuenta con los recientes de este dispositivo (en ambos sentidos).
  const { data: trips } = await supabase!.from('user_trips').select('code,name').order('added_at')
  const known = new Set((trips ?? []).map((t) => t.code))
  for (const t of trips ?? []) if (!loadRecent().some((r) => r.code === t.code)) rememberTrip(t.code, t.name)
  const missing = loadRecent().filter((r) => !known.has(r.code))
  if (missing.length) await supabase!.from('user_trips').upsert(missing)
}

/** Guarda un viaje en la cuenta para encontrarlo desde cualquier dispositivo. */
export async function pushTrip(code: string, name: string) {
  if (!supabase || !session) return
  await supabase.from('user_trips').upsert({ code, name: name.slice(0, 60) })
}

/** Copia el perfil (apodo, color, emoji) a la cuenta, si hay sesión. */
export async function pushProfile(p: Profile) {
  if (!supabase || !session) return
  await supabase.from('profiles').upsert({ id: session.user.id, name: p.name, color: p.color, emoji: p.emoji ?? null })
}

/** Registra en la cuenta qué versión de los términos se aceptó y cuándo (prueba del consentimiento). */
export async function acceptTerms() {
  if (!supabase || !session) return
  const { error } = await supabase.from('profiles').upsert({ id: session.user.id, terms_version: TERMS_VERSION, terms_accepted_at: new Date().toISOString() })
  if (error) throw error
  termsOk = true
  emit()
}

/** Borra la cuenta y todo lo suyo (perfil, «Mi mundo», lista de viajes). Los viajes del grupo siguen para los demás. */
export async function deleteAccount() {
  if (!supabase || !session) return
  const { error } = await supabase.rpc('delete_my_account')
  if (error) throw error
  await supabase.auth.signOut()
}

if (supabase) {
  supabase.auth.onAuthStateChange((event, s) => {
    const wasIn = !!session
    session = s
    if (!s) termsOk = null
    emit()
    if (s && !wasIn && event !== 'TOKEN_REFRESHED') void onSignedIn(s)
  })
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

/** Sesión actual (null si eres invitado). */
export const useSession = () => useSyncExternalStore(subscribe, () => session)
/** true solo si hay sesión y la cuenta aún no ha aceptado la versión vigente de los términos. */
export const useNeedsConsent = () => useSyncExternalStore(subscribe, () => !!session && termsOk === false)
export const currentUserId = () => session?.user.id ?? null
export const authAvailable = !!supabase

/** Envía un correo con enlace mágico y código de 6 dígitos. */
export async function sendMagicLink(email: string) {
  rememberReturn()
  const { error } = await supabase!.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: home(), shouldCreateUser: true },
  })
  if (error) throw error
}

/** Alternativa al enlace: escribir el código del correo (útil si el enlace se abre en otro navegador). */
export async function verifyCode(email: string, token: string) {
  const { error } = await supabase!.auth.verifyOtp({ email, token, type: 'email' })
  if (error) throw error
}

/** Google: requiere activar el proveedor en Supabase con credenciales de Google Cloud. */
export async function signInWithGoogle() {
  rememberReturn()
  const { error } = await supabase!.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: home() },
  })
  if (error) throw error
}

export const signOut = () => supabase?.auth.signOut()

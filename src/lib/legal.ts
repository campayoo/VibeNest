/**
 * Datos legales compartidos por la app y por las páginas estáticas (src/guides/legal.ts).
 * Cambiar TERMS_VERSION hace que todas las cuentas vuelvan a aceptar los términos al entrar.
 */
import { STATIC_PATHS } from './sitePaths'

/** Versión vigente de Términos + Privacidad. Súbela (fecha) cuando cambie algo importante. */
export const TERMS_VERSION = '2026-12-16'

/** Edad mínima para crear cuenta en España (LOPDGDD, art. 7). */
export const MIN_AGE = 14

/** Correo para ejercer derechos (RGPD) y avisos legales. Si se vacía, se usa el formulario de GitHub. */
export const CONTACT_EMAIL = 'pcampayo07@gmail.com'
export const CONTACT_FALLBACK = 'https://github.com/campayoo/VibeNest/issues'

export type LegalPage = 'privacy' | 'terms' | 'cookies'

/** Ruta de cada página legal por idioma (relativa a la base de la web); viven en sitePaths con las guías. */
export const LEGAL_PATHS = STATIC_PATHS

/**
 * Aceptación hecha antes de que exista la cuenta (la casilla del inicio de sesión).
 * Se guarda la versión aquí y, al volver con sesión, se copia a profiles como prueba del consentimiento.
 */
const PENDING_KEY = 'vn.terms'
export const rememberAcceptance = () => localStorage.setItem(PENDING_KEY, TERMS_VERSION)
export const pendingAcceptance = () => localStorage.getItem(PENDING_KEY) === TERMS_VERSION

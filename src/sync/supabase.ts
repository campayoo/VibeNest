/** Cliente único de Supabase. Si faltan las variables, la app funciona solo en local. */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined

/**
 * La sesión se guarda en el navegador y se usa el flujo PKCE: el enlace mágico vuelve con `?code=`
 * en la query, así no choca con el router por hash (#/…).
 */
export const supabase: SupabaseClient | null = url && key
  ? createClient(url, key, {
      auth: { persistSession: true, flowType: 'pkce', detectSessionInUrl: true },
      realtime: { params: { eventsPerSecond: 20 } },
    })
  : null

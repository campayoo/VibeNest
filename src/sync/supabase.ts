/** Cliente único de Supabase. Si faltan las variables, la app funciona solo en local. */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined

export const supabase: SupabaseClient | null = url && key
  ? createClient(url, key, { auth: { persistSession: false }, realtime: { params: { eventsPerSecond: 20 } } })
  : null

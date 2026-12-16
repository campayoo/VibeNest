/**
 * Presupuesto secreto: cada uno guarda en el servidor su máximo por persona, protegido con un token
 * que solo tiene su dispositivo; el grupo solo recibe cuántos han respondido y el límite común
 * (el mínimo, a partir de dos respuestas). La cifra propia se recuerda en local para enseñarla.
 */
import { useEffect, useState } from 'react'
import { writePref } from '../lib/prefs'
import { supabase } from './supabase'

export interface SecretSummary {
  count: number
  /** Límite común por persona (null hasta que respondan dos). */
  limit: number | null
  /** Quién ha respondido (ids), sin cifras. */
  members: string[]
}

interface Mine {
  token: string
  amount?: number
}

const key = (code: string, member: string) => `vn.secret.${code}.${member}`

function loadMine(code: string, member: string): Mine {
  try {
    const raw = localStorage.getItem(key(code, member))
    if (raw) return JSON.parse(raw) as Mine
  } catch { /* dato corrupto: se crea otro token */ }
  return { token: crypto.randomUUID() + crypto.randomUUID() }
}

/** Agregados del viaje (null sin conexión o si falla). */
async function fetchSummary(code: string): Promise<SecretSummary | null> {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('get_secret_budget', { p_code: code })
  return error ? null : (data as SecretSummary)
}

/** Estado del presupuesto secreto de un viaje y acción para guardar (o borrar con null) el mío. */
export function useSecretBudget(code: string, member: string) {
  const [mine, setMine] = useState(() => loadMine(code, member))
  const [summary, setSummary] = useState<SecretSummary | null>(null)
  const [error, setError] = useState(false)

  const refresh = () => fetchSummary(code).then((s) => s && setSummary(s))

  useEffect(() => {
    const load = () => fetchSummary(code).then((s) => s && setSummary(s))
    void load()
    const id = setInterval(load, 30_000) // las cifras no van por el canal en tiempo real del viaje
    return () => clearInterval(id)
  }, [code])

  const save = async (amount: number | null) => {
    if (!supabase) return
    const { error: e } = await supabase.rpc('set_secret_budget', { p_code: code, p_member: member, p_token: mine.token, p_amount: amount })
    setError(!!e)
    if (e) return
    const next = { token: mine.token, amount: amount ?? undefined }
    writePref(key(code, member), JSON.stringify(next))
    setMine(next)
    await refresh()
  }

  return { available: !!supabase, mine: mine.amount, summary, error, save }
}

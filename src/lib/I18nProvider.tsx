import { useEffect, useState, type ReactNode } from 'react'
import { PREFS_REMOTE_EVENT, writePref } from './prefs'
import { dict, I18nContext, initialLang, type Lang } from './i18n'

/** Proveedor de idioma: persiste la elección y actualiza <html lang>. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  useEffect(() => {
    writePref('vn.lang', lang)
    document.documentElement.lang = lang
  }, [lang])
  // Idioma elegido en otro dispositivo de la misma cuenta.
  useEffect(() => {
    const onRemote = () => setLang(initialLang())
    window.addEventListener(PREFS_REMOTE_EVENT, onRemote)
    return () => window.removeEventListener(PREFS_REMOTE_EVENT, onRemote)
  }, [])
  return <I18nContext.Provider value={{ lang, setLang, t: (k) => dict[lang][k] }}>{children}</I18nContext.Provider>
}


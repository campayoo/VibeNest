import { useEffect, useState, type ReactNode } from 'react'
import { dict, I18nContext, initialLang, type Lang } from './i18n'

/** Proveedor de idioma: persiste la elección y actualiza <html lang>. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  useEffect(() => {
    localStorage.setItem('vn.lang', lang)
    document.documentElement.lang = lang
  }, [lang])
  return <I18nContext.Provider value={{ lang, setLang, t: (k) => dict[lang][k] }}>{children}</I18nContext.Provider>
}


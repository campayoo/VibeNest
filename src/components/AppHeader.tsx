import type { ReactNode } from 'react'
import { useI18n, type Lang } from '../lib/i18n'
import { Segmented } from './ui'

const LANGS = [
  { value: 'es', label: 'ES' },
  { value: 'en', label: 'EN' },
] as const satisfies ReadonlyArray<{ value: Lang; label: string }>

/** Cabecera común: logo, contenido contextual opcional y selector de idioma. */
export default function AppHeader({ children }: { children?: ReactNode }) {
  const { lang, setLang } = useI18n()
  return (
    <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
      <a href="#/" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-white">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-8 w-8" />
        VibeNest
      </a>
      <div className="flex items-center gap-3">
        {children}
        <Segmented value={lang} options={LANGS} onChange={setLang} className="w-24" />
      </div>
    </header>
  )
}

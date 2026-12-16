import { Fragment, type ReactNode } from 'react'
import { useI18n, type TKey } from '../../lib/i18n'
import { MIN_AGE } from '../../lib/legal'
import { staticHref } from '../../lib/sitePaths'

/**
 * Pinta un texto con huecos {terms}, {privacy} y {age} convertidos en enlaces a las páginas legales
 * (en el idioma de la app, en pestaña nueva para no perder lo que estabas rellenando).
 */
export default function LegalText({ k }: { k: TKey }) {
  const { t, lang } = useI18n()
  const link = (page: 'terms' | 'privacy', label: TKey) => (
    <a href={staticHref(lang, page)} target="_blank" rel="noopener" className="font-medium text-accent underline underline-offset-2">{t(label)}</a>
  )
  const slots: Record<string, ReactNode> = { terms: link('terms', 'termsWord'), privacy: link('privacy', 'privacyPolicy'), age: MIN_AGE }
  return <>{t(k).split(/\{(\w+)\}/).map((part, i) => <Fragment key={i}>{i % 2 ? slots[part] : part}</Fragment>)}</>
}

/** Casilla obligatoria de consentimiento (RGPD art. 7: activa, sin marcar de serie y demostrable). */
export function ConsentCheck({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink-2">
      <input type="checkbox" required checked={checked} onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-(--color-nest-solid)" />
      <span><LegalText k="consentLabel" /></span>
    </label>
  )
}

/** Aviso discreto bajo los botones que crean datos en el servidor sin cuenta (crear o unirse a un viaje). */
export function LegalNote({ className = '' }: { className?: string }) {
  return <p className={`text-center text-xs text-ink-3 ${className}`}><LegalText k="legalNote" /></p>
}

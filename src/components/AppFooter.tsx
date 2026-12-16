import { useI18n } from '../lib/i18n'
import { staticHref } from '../lib/sitePaths'

/** Pie discreto para la portada y el perfil: guías y páginas legales (en el idioma de la app). */
export default function AppFooter() {
  const { t, lang } = useI18n()
  return (
    <footer className="relative z-10 mx-auto flex max-w-6xl flex-wrap gap-x-4 gap-y-1 px-5 pb-8 text-sm text-ink-3 sm:px-6">
      <span>© VibeNest</span>
      <a href={staticHref(lang, 'guides')} className="hover:text-ink">{t('guidesZone')}</a>
      <a href={staticHref(lang, 'privacy')} className="hover:text-ink">{t('privacy')}</a>
      <a href={staticHref(lang, 'terms')} className="hover:text-ink">{t('termsWord')}</a>
      <a href={staticHref(lang, 'cookies')} className="hover:text-ink">{t('cookiesWord')}</a>
    </footer>
  )
}

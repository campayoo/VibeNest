import { useI18n } from '../lib/i18n'

/** Pie discreto para la portada y el perfil: guías, privacidad y código abierto. */
export default function AppFooter() {
  const { t } = useI18n()
  const base = import.meta.env.BASE_URL
  return (
    <footer className="relative z-10 mx-auto flex max-w-6xl flex-wrap gap-x-4 gap-y-1 px-5 pb-8 text-sm text-ink-3 sm:px-6">
      <span>© VibeNest</span>
      <a href={`${base}guias/`} className="hover:text-ink">{t('guidesZone')}</a>
      <a href={`${base}privacidad/`} className="hover:text-ink">{t('privacy')}</a>
    </footer>
  )
}

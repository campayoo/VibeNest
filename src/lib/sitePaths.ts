/**
 * Páginas estáticas (guías y legales) en cada idioma, relativas a la base de la web. Las usan la app
 * (enlaces del menú y del pie) y el generador de guías, así nunca se salta de un idioma a otro al navegar.
 */
import type { Lang } from './i18n'

export const STATIC_PATHS: Record<Lang, { guides: string; privacy: string }> = {
  es: { guides: 'guias/', privacy: 'privacidad/' },
  en: { guides: 'en/guides/', privacy: 'en/privacy/' },
}

/** Dirección completa de una página estática en el idioma dado. */
export const staticHref = (lang: Lang, page: keyof (typeof STATIC_PATHS)['es']) => `${import.meta.env.BASE_URL}${STATIC_PATHS[lang][page]}`

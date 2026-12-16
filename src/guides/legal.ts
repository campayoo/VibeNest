/**
 * Páginas legales estáticas en español e inglés: Privacidad (RGPD/LOPDGDD), Términos de uso (con la
 * información del titular que pide la LSSI) y Cookies (LSSI art. 22.2). Las pinta el mismo `shell` que las guías.
 * Lo que dicen tiene que coincidir con lo que hace la app: si cambia algo de datos, actualiza aquí y sube TERMS_VERSION.
 */
import type { Lang } from '../lib/i18n'
import { CONTACT_EMAIL, CONTACT_FALLBACK, LEGAL_PATHS, MIN_AGE, TERMS_VERSION, type LegalPage } from '../lib/legal'

export interface LegalShell {
  base: string
  site: string
  path: string
  /** La misma página en el otro idioma. */
  alt: string
  title: string
  description: string
  body: string
  lang: Lang
}

interface Doc { title: string; description: string; body: string }

const UPDATED: Record<Lang, string> = { es: 'Última actualización: 16 de diciembre de 2026', en: 'Last updated: 16 December 2026' }

/** Cómo contactar: el correo si ya hay uno; si no, el formulario público de GitHub. */
const contact = (lang: Lang) => CONTACT_EMAIL
  ? `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>`
  : `<a href="${CONTACT_FALLBACK}">${lang === 'es' ? 'el formulario de contacto en GitHub' : 'the contact form on GitHub'}</a>`

/** Barra superior de cada página legal: enlaces entre ellas y al otro idioma. */
function legalNav(base: string, lang: Lang, page: LegalPage) {
  const names: Record<Lang, Record<LegalPage, string>> = {
    es: { privacy: 'Privacidad', terms: 'Términos', cookies: 'Cookies' },
    en: { privacy: 'Privacy', terms: 'Terms', cookies: 'Cookies' },
  }
  const other: Lang = lang === 'es' ? 'en' : 'es'
  const links = (Object.keys(names[lang]) as LegalPage[])
    .map((p) => (p === page ? `<b>${names[lang][p]}</b>` : `<a href="${base}${LEGAL_PATHS[lang][p]}">${names[lang][p]}</a>`))
    .join(' · ')
  return `<nav class="crumbs"><a href="${base}">VibeNest</a> › ${links} · <a href="${base}${LEGAL_PATHS[other][page]}" hreflang="${other}" lang="${other}">${other === 'en' ? 'English' : 'Español'}</a></nav>`
}

function privacy(lang: Lang, base: string): Doc {
  const c = contact(lang)
  if (lang === 'en') return {
    title: 'Privacy policy | VibeNest',
    description: 'What data VibeNest keeps, why, where, for how long and how to delete it.',
    body: `<h1>Privacy policy</h1>
<p>VibeNest can be used without signing up. Here is everything it keeps, why, and how you control it. Version ${TERMS_VERSION}.</p>
<h2>Who is responsible</h2>
<p>VibeNest, a free, non-commercial personal project. Contact for anything about your data: ${c}.</p>
<h2>What we keep and why</h2>
<ul>
<li><b>On your device</b> (your browser’s local storage): nickname, colour and avatar, trips you opened, your preferences (theme and language) and an offline copy of your trips. No tracking or advertising. See <a href="${base}${LEGAL_PATHS.en.cookies}">Cookies</a>.</li>
<li><b>Inside a trip</b>: what the group writes (destination, dates, plans, votes, expenses, packing list, decoration and album photos) is stored on our server linked to the trip code, so the group can share it. <b>Anyone with the link or code can see and change it</b>: share it only with your group. <i>Legal basis: providing the service you ask for (GDPR art. 6.1.b).</i></li>
<li><b>Album photos and videos</b>: stored in public storage; anyone with a photo’s address can see it. Upload only photos you are allowed to share.</li>
<li><b>Secret budget</b>: your number is stored next to a key only your device has. Nobody in the group sees it; only the shared limit is shown once at least two people answer.</li>
<li><b>Account (optional)</b>: your email (to send the sign-in link) or your Google account’s name and email if you use Google, your profile, the countries in “My world”, your trip list, your settings (language, light or dark mode and your secret budget for each trip, so they match on all your devices) and the date and version of the terms you accepted (to prove consent). Only you can read them. <i>Basis: contract (art. 6.1.b) and legal obligation to prove consent (art. 7.1).</i></li>
<li><b>Anonymous statistics</b>: to know how many people visit and how many end up planning a trip, we count events (a page seen, a trip created, an invite sent, someone joining) with only the screen without trip codes, the website you came from, phone or computer and the language. No cookies, nothing stored on your device, no IP and no identifier of you or your trip, so it can’t be linked to anyone. <i>Basis: legitimate interest in improving the service (art. 6.1.f).</i></li>
<li><b>Abuse protection</b>: when you use the smart suggestions we store a hash of your IP address to cap daily use. <i>Basis: legitimate interest in keeping the service safe (art. 6.1.f).</i></li>
</ul>
<p>We don’t sell data, don’t profile you and don’t make automated decisions about you.</p>
<h2>Who processes it (processors)</h2>
<ul>
<li><b>Supabase</b>: database, accounts and photo storage, on servers in Paris (EU).</li>
<li><b>GitHub Pages</b>: hosts the website; like any web server it receives your IP address.</li>
<li><b>Google</b>: only if you sign in with Google.</li>
<li><b>Anthropic</b>: if you type a destination that is not on the list, that text (with no personal data) is sent to generate its details.</li>
<li>Without personal data: Open-Meteo (weather), ExchangeRate-API (currency) and Wikimedia Commons (destination photos).</li>
</ul>
<p>GitHub, Google and Anthropic may process data in the United States, under the EU-US Data Privacy Framework or the European Commission’s standard contractual clauses.</p>
<h2>How long</h2>
<ul>
<li>Account: until you delete it.</li>
<li>Trips: while the group uses them; we delete a trip when the group asks.</li>
<li>Your device: until you clear the site data in your browser.</li>
</ul>
<h2>Your rights</h2>
<p>You can access, correct, delete, export or restrict your data, object to its use and withdraw consent at any time:</p>
<ul>
<li><b>Delete your account</b>: Profile → account → bin icon. It deletes your account, profile, “My world” and trip list at once.</li>
<li>Remove a trip from your list: trip settings → “Remove from my trips”. A photo you uploaded: open it and tap delete.</li>
<li>Anything else (a copy of your data, deleting a whole trip): write to ${c}. We answer within one month.</li>
</ul>
<p>If you think we are not handling your data properly, you can complain to the Spanish Data Protection Agency (<a href="https://www.aepd.es">aepd.es</a>) or the authority of your country.</p>
<h2>Minors</h2>
<p>You need to be at least ${MIN_AGE} to create an account. If you are younger, ask a parent or guardian.</p>
<h2>Security</h2>
<p>Everything travels over HTTPS and each account can only read its own data (row-level security on the database).</p>
<h2>Changes</h2>
<p>If something important changes we will update this page and ask you to accept it again when you sign in.</p>
<p class="muted small">${UPDATED.en}</p>`,
  }
  return {
    title: 'Política de privacidad | VibeNest',
    description: 'Qué datos guarda VibeNest, para qué, dónde, cuánto tiempo y cómo borrarlos.',
    body: `<h1>Política de privacidad</h1>
<p>VibeNest se puede usar sin registrarse. Esto es todo lo que guarda, para qué y cómo lo controlas. Versión ${TERMS_VERSION}.</p>
<h2>Quién es el responsable</h2>
<p>VibeNest, un proyecto personal gratuito y sin ánimo de lucro. Para cualquier cosa sobre tus datos: ${c}.</p>
<h2>Qué guardamos y para qué</h2>
<ul>
<li><b>En tu dispositivo</b> (almacenamiento local del navegador): apodo, color y avatar, los viajes que has abierto, tus preferencias (tema e idioma) y una copia de los viajes para usarlos sin conexión. Nada de seguimiento ni publicidad. Mira <a href="${base}${LEGAL_PATHS.es.cookies}">Cookies</a>.</li>
<li><b>En el viaje</b>: lo que apunta el grupo (destino, fechas, planes, votos, gastos, maleta, decoración y fotos del álbum) se guarda en nuestro servidor asociado al código del viaje, para que el grupo lo comparta. <b>Lo puede ver y cambiar cualquiera que tenga el enlace o el código</b>: pásalo solo a tu grupo. <i>Base legal: prestarte el servicio que pides (RGPD art. 6.1.b).</i></li>
<li><b>Fotos y vídeos del álbum</b>: en un almacenamiento público; quien tenga la dirección de una foto puede verla. Sube solo fotos que tengas permiso para compartir.</li>
<li><b>Presupuesto secreto</b>: tu cifra se guarda junto a una clave que solo tiene tu dispositivo. Nadie del grupo la ve: solo se muestra el límite común cuando han respondido al menos dos personas.</li>
<li><b>Cuenta (opcional)</b>: tu correo (para enviarte el enlace de acceso) o el nombre y correo de tu cuenta de Google si entras con Google, tu perfil, los países de «Mi mundo», tu lista de viajes, tus preferencias (idioma, modo claro u oscuro y tu presupuesto secreto de cada viaje, para tenerlos igual en todos tus dispositivos) y la fecha y versión de los términos que aceptaste (para demostrar el consentimiento). Solo tú puedes leerlos. <i>Base: contrato (art. 6.1.b) y obligación de acreditar el consentimiento (art. 7.1).</i></li>
<li><b>Estadísticas anónimas</b>: para saber cuánta gente entra y cuánta acaba organizando un viaje, contamos sucesos (una pantalla vista, un viaje creado, una invitación enviada, alguien que se une) solo con la pantalla sin códigos de viaje, la web de la que vienes, móvil u ordenador y el idioma. Sin cookies, sin guardar nada en tu dispositivo, sin IP y sin ningún identificador tuyo ni del viaje, así que no se puede relacionar con nadie. <i>Base: interés legítimo en mejorar el servicio (art. 6.1.f).</i></li>
<li><b>Protección contra abusos</b>: al usar las sugerencias inteligentes guardamos un resumen cifrado (hash) de tu IP para limitar el uso diario. <i>Base: interés legítimo en mantener el servicio seguro (art. 6.1.f).</i></li>
</ul>
<p>No vendemos datos, no hacemos perfiles ni tomamos decisiones automatizadas sobre ti.</p>
<h2>Quién los trata por nosotros (encargados)</h2>
<ul>
<li><b>Supabase</b>: base de datos, cuentas y fotos, en servidores de París (UE).</li>
<li><b>GitHub Pages</b>: aloja la web; como cualquier servidor web, recibe tu dirección IP.</li>
<li><b>Google</b>: solo si entras con Google.</li>
<li><b>Anthropic</b>: si escribes un destino que no está en la lista, se le envía ese texto (sin datos personales) para generar su ficha.</li>
<li>Sin datos personales: Open-Meteo (tiempo), ExchangeRate-API (cambio de moneda) y Wikimedia Commons (fotos de destinos).</li>
</ul>
<p>GitHub, Google y Anthropic pueden tratar datos en Estados Unidos, amparados por el Marco de Privacidad de Datos UE-EE. UU. o las cláusulas contractuales tipo de la Comisión Europea.</p>
<h2>Cuánto tiempo</h2>
<ul>
<li>Cuenta: hasta que la borres.</li>
<li>Viajes: mientras el grupo los use; borramos un viaje cuando el grupo lo pide.</li>
<li>Tu dispositivo: hasta que borres los datos del sitio en el navegador.</li>
</ul>
<h2>Tus derechos</h2>
<p>Puedes acceder, rectificar, suprimir, llevarte o limitar tus datos, oponerte a su uso y retirar el consentimiento cuando quieras:</p>
<ul>
<li><b>Borrar tu cuenta</b>: Perfil → cuenta → icono de papelera. Borra de una vez tu cuenta, tu perfil, «Mi mundo», tu lista de viajes y tus preferencias.</li>
<li>Quitar un viaje de tu lista: Ajustes del viaje → «Quitar de mis viajes». Una foto que subiste: ábrela y pulsa borrar.</li>
<li>Cualquier otra cosa (copia de tus datos, borrar un viaje entero): escribe a ${c}. Respondemos en menos de un mes.</li>
</ul>
<p>Si crees que no tratamos bien tus datos, puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es">aepd.es</a>).</p>
<h2>Menores</h2>
<p>Para crear una cuenta hay que tener al menos ${MIN_AGE} años. Si eres menor, pide a tu madre, padre o tutor que lo haga contigo.</p>
<h2>Seguridad</h2>
<p>Todo viaja cifrado (HTTPS) y cada cuenta solo puede leer sus propios datos (seguridad a nivel de fila en la base de datos).</p>
<h2>Cambios</h2>
<p>Si cambia algo importante, actualizaremos esta página y te pediremos que la aceptes de nuevo al entrar.</p>
<p class="muted small">${UPDATED.es}</p>`,
  }
}

function terms(lang: Lang, base: string): Doc {
  const c = contact(lang)
  const p = `${base}${LEGAL_PATHS[lang].privacy}`
  if (lang === 'en') return {
    title: 'Terms of use | VibeNest',
    description: 'The rules for using VibeNest: what it is, what you can do and who is responsible for what.',
    body: `<h1>Terms of use</h1>
<p>By using VibeNest you accept these terms and the <a href="${p}">privacy policy</a>. Version ${TERMS_VERSION}.</p>
<h2>Owner</h2>
<p>VibeNest is a free, non-commercial personal project. Contact: ${c}.</p>
<h2>What VibeNest is</h2>
<p>A tool to plan trips with friends: choose a destination, vote on dates and plans, share expenses and a packing list. It is free and offered “as is”. <b>We are not a travel agency</b>: we don’t sell or book anything. Prices are estimates and any booking is made directly with third parties (airlines, Booking, Airbnb…) under their own terms. Suggestions, including automatic ones, may contain mistakes: check opening times, prices and entry requirements before you travel.</p>
<h2>Who can use it</h2>
<p>Anyone can use it without an account. To create an account you must be at least ${MIN_AGE}.</p>
<h2>Using it fairly</h2>
<ul>
<li>Don’t upload anything illegal, offensive or that violates someone’s rights. Only upload photos you have taken or have permission to share, and don’t upload photos of people who haven’t agreed.</li>
<li>Don’t use bots, scrape the service or try to access other people’s trips or accounts.</li>
<li>Share a trip’s link only with your group: anyone with it can see and change the trip.</li>
</ul>
<h2>Your content</h2>
<p>What you write and upload is yours and you are responsible for it. You only allow us to store it and show it to the people in your trip so the app works. If someone reports illegal content to ${c}, we will remove it.</p>
<h2>Availability and liability</h2>
<p>We try to keep VibeNest working and your data safe, but we can’t guarantee it will always be available or error-free, and we may change or end features. As far as the law allows, we are not liable for indirect losses or decisions you make based on the information shown. Nothing in these terms limits your rights as a consumer.</p>
<h2>Account</h2>
<p>You can delete your account whenever you want from your profile. We may suspend accounts that break these terms.</p>
<h2>Law</h2>
<p>These terms are governed by Spanish law. If you are a consumer, you keep the protection of the law of your country and can go to your local courts.</p>
<p class="muted small">${UPDATED.en}</p>`,
  }
  return {
    title: 'Términos de uso | VibeNest',
    description: 'Las normas para usar VibeNest: qué es, qué puedes hacer y quién responde de qué.',
    body: `<h1>Términos de uso</h1>
<p>Al usar VibeNest aceptas estos términos y la <a href="${p}">política de privacidad</a>. Versión ${TERMS_VERSION}.</p>
<h2>Titular</h2>
<p>VibeNest es un proyecto personal gratuito y sin ánimo de lucro. Contacto: ${c}.</p>
<h2>Qué es VibeNest</h2>
<p>Una herramienta para organizar viajes con amigos: elegir destino, votar fechas y planes, repartir gastos y la maleta. Es gratis y se ofrece «tal cual». <b>No somos una agencia de viajes</b>: no vendemos ni reservamos nada. Los precios son orientativos y cualquier reserva se hace directamente con terceros (aerolíneas, Booking, Airbnb…) con sus propias condiciones. Las sugerencias, también las automáticas, pueden tener errores: comprueba horarios, precios y requisitos de entrada antes de viajar.</p>
<h2>Quién puede usarlo</h2>
<p>Cualquiera puede usarlo sin cuenta. Para crear una cuenta hay que tener al menos ${MIN_AGE} años.</p>
<h2>Uso correcto</h2>
<ul>
<li>No subas nada ilegal, ofensivo o que vulnere derechos de otros. Sube solo fotos tuyas o que tengas permiso para compartir, y no subas fotos de personas que no estén de acuerdo.</li>
<li>No uses bots, no copies el servicio de forma masiva ni intentes entrar en viajes o cuentas ajenas.</li>
<li>Pasa el enlace de un viaje solo a tu grupo: quien lo tenga puede ver y cambiar el viaje.</li>
</ul>
<h2>Tu contenido</h2>
<p>Lo que escribes y subes es tuyo y eres responsable de ello. Solo nos permites guardarlo y enseñarlo a la gente de tu viaje para que la app funcione. Si alguien nos avisa en ${c} de un contenido ilícito, lo retiraremos.</p>
<h2>Disponibilidad y responsabilidad</h2>
<p>Intentamos que VibeNest funcione y que tus datos estén seguros, pero no podemos garantizar que esté siempre disponible o sin errores, y podemos cambiar o retirar funciones. En lo que permita la ley, no respondemos de daños indirectos ni de decisiones tomadas a partir de la información mostrada. Nada de esto limita tus derechos como consumidor.</p>
<h2>Cuenta</h2>
<p>Puedes borrar tu cuenta cuando quieras desde tu perfil. Podemos suspender cuentas que incumplan estos términos.</p>
<h2>Ley aplicable</h2>
<p>Estos términos se rigen por la ley española. Si eres consumidor, mantienes la protección de la ley de tu país y puedes acudir a los tribunales de tu domicilio.</p>
<p class="muted small">${UPDATED.es}</p>`,
  }
}

/** Lo que la app guarda en el navegador. Todo es estrictamente necesario: no requiere consentimiento (LSSI art. 22.2). */
const STORAGE: Array<[string, string, string]> = [
  ['vn.profile, vn.recent, vn.trip.*', 'Tu perfil y tus viajes en este dispositivo (y copia sin conexión)', 'Your profile and trips on this device (and offline copy)'],
  ['vn.lang, vn.scheme', 'Idioma y tema claro u oscuro', 'Language and light or dark theme'],
  ['sb-*-auth-token, vn.afterLogin, vn.terms', 'Mantener tu sesión si tienes cuenta y la aceptación de los términos', 'Keep you signed in if you have an account, and your acceptance of the terms'],
  ['vn.secret.*, vn.pending.*, vn.swiped.*', 'Tu clave del presupuesto secreto, cambios pendientes de enviar y lo que ya has votado', 'Your secret-budget key, changes waiting to sync and what you have already voted'],
  ['vn.wx.*, vn.rates, vn.photo.*, vn.visits', 'Copias del tiempo, cambio de moneda, fotos y «Mi mundo» para cargar más rápido', 'Cached weather, currency rates, photos and “My world” to load faster'],
  ['vn.splash, vn.reloadedForChunk', 'Solo durante la visita: enseñar la animación de entrada una vez y recuperarse tras una actualización', 'Only during the visit: show the intro animation once and recover after an update'],
]

function cookies(lang: Lang, base: string): Doc {
  const en = lang === 'en'
  const rows = STORAGE.map(([k, es, eng]) => `<li><code>${k}</code>: ${en ? eng : es}</li>`).join('')
  if (en) return {
    title: 'Cookies | VibeNest',
    description: 'VibeNest uses no tracking or advertising cookies. This is what it stores in your browser.',
    body: `<h1>Cookies</h1>
<p><b>VibeNest uses no tracking, analytics or advertising cookies</b> (the anonymous statistics described in the privacy policy use none), so there is no cookie banner. To work, the app saves some data in your browser’s local storage. It is strictly necessary for the service you ask for, so it doesn’t need consent (Spanish LSSI art. 22.2 and ePrivacy Directive):</p>
<ul>${rows}</ul>
<p>The app also keeps a copy of its own files so it opens without a connection. Fonts are served from our own site.</p>
<h2>Third parties</h2>
<p>If you sign in with Google, Google may use its own cookies on its pages under its policy.</p>
<h2>How to delete it</h2>
<p>In your browser settings, clear this site’s data. You will lose the trips saved only on this device; trips are still there for the group, and your account keeps your trip list. More in the <a href="${base}${LEGAL_PATHS.en.privacy}">privacy policy</a>.</p>
<p class="muted small">${UPDATED.en}</p>`,
  }
  return {
    title: 'Cookies | VibeNest',
    description: 'VibeNest no usa cookies de seguimiento ni de publicidad. Esto es lo que guarda en tu navegador.',
    body: `<h1>Cookies</h1>
<p><b>VibeNest no usa cookies de seguimiento, analítica ni publicidad</b> (las estadísticas anónimas de la política de privacidad no usan ninguna), por eso no hay banner de cookies. Para funcionar, la app guarda algunos datos en el almacenamiento local de tu navegador. Son estrictamente necesarios para el servicio que pides, así que no requieren consentimiento (LSSI art. 22.2):</p>
<ul>${rows}</ul>
<p>La app también guarda una copia de sus propios archivos para abrirse sin conexión. Las tipografías se sirven desde nuestra propia web.</p>
<h2>Terceros</h2>
<p>Si entras con Google, Google puede usar sus propias cookies en sus páginas según su política.</p>
<h2>Cómo borrarlo</h2>
<p>En los ajustes del navegador, borra los datos de este sitio. Perderás los viajes guardados solo en este dispositivo; los viajes siguen para el grupo y, si tienes cuenta, tu lista de viajes sigue en ella. Más en la <a href="${base}${LEGAL_PATHS.es.privacy}">política de privacidad</a>.</p>
<p class="muted small">${UPDATED.es}</p>`,
  }
}

const DOCS: Record<LegalPage, (lang: Lang, base: string) => Doc> = { privacy, terms, cookies }

/** Las 6 páginas legales (3 × 2 idiomas), listas para `shell`. */
export function legalPages(base: string, site: string): LegalShell[] {
  return (['es', 'en'] as const).flatMap((lang) => (Object.keys(DOCS) as LegalPage[]).map((page) => {
    const d = DOCS[page](lang, base)
    const path = LEGAL_PATHS[lang][page]
    return { base, site, path, alt: LEGAL_PATHS[lang === 'es' ? 'en' : 'es'][page], lang, title: d.title, description: d.description, body: legalNav(base, lang, page) + d.body }
  }))
}

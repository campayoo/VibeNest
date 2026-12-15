# VibeNest

**El viaje con amigos, sin discutir.** Web app gratuita y sin registro para organizar un viaje en grupo:
votad destino, fechas y planes, cada uno pone su presupuesto en secreto y el viaje se organiza solo.
Cada destino tiene su propia casa 3D, que es la portada del viaje: tocar la maleta, la hucha o la pizarra abre esa parte.

🌍 https://campayoo.github.io/VibeNest/

## Qué hace (y por qué)

Todo responde a una sola promesa: que un grupo decida un viaje sin discusiones ni hojas de cálculo.

| Función | Para qué sirve |
| --- | --- |
| **Guías públicas** (`/guias/…`, 235 páginas) | Atraer visitas desde Google: precios orientativos, planes y la casa 3D de cada destino, con un botón para planificar. |
| **Planificar desde una guía** (`#/planificar/<destino>`) | El viaje sale montado (fechas, plan por días, presupuesto, alojamiento) y se manda por WhatsApp en un toque. |
| **Casa 3D por país** | La portada del viaje. Cada objeto abre su parte: maleta → equipaje, hucha → dinero, pizarra → tablero, camas → quién duerme dónde. |
| **Tablero del plan** | Todo el viaje en un corcho con hilos y notas; se comparte como imagen (story). |
| **Votaciones** | Destino entre varios candidatos, planes con «me gusta», decidir deslizando con *match* y cierre de votación. |
| **Fechas comunes** | Cada uno marca sus días libres; la app propone las mejores fechas. |
| **Presupuesto secreto** | Cada uno dice en privado su máximo; solo se ve el límite común. |
| **Dinero** | Presupuesto por persona editable y gastos compartidos con quién debe a quién. |
| **Maleta** | Lista generada por destino, época y planes; los objetos compartidos se reparten («lo llevo yo»). |
| **Álbum** | Fotos y vídeos del grupo, en muro o álbum de papel; se pueden colgar en el tablero o usar de portada. |
| **Perfil y Mi mundo** | Tu avatar, tus cifras y los países donde has estado en un globo y un pasaporte de sellos. |
| **Resumen final (Wrapped)** | Al acabar el viaje, una imagen con días, kilómetros y gastos para compartir. |

## Stack

Vite 8 · React 19 · TypeScript · Tailwind CSS v4 · three.js (`@react-three/fiber`, `@react-three/drei`) · Supabase · lucide-react.
Se publica como web estática en GitHub Pages y funciona como PWA (instalable, abre sin conexión).

## Desarrollo

```bash
npm install
npm run dev          # servidor de desarrollo
npm run lint         # oxlint
npm run build        # tipos + app + guías estáticas (dist/)
npm run preview      # sirve dist/
```

Variables de compilación (opcionales):

- `BASE_PATH`: subruta donde se publica (en Pages, `/<repo>/`).
- `SITE_URL`: origen público, por defecto `https://campayoo.github.io`. Cambiarlo al usar dominio propio (canonical, vista previa al compartir, sitemap).
- `VITE_GOOGLE_LOGIN=1`: muestra «Entrar con Google» cuando el proveedor esté activo en Supabase.

## Estructura

```
src/
  pages/          Pantallas: Landing, Home («Tus viajes»), Lobby (un viaje), Planner (desde una guía), Profile
  components/
    trip/         Casa de inicio (HouseHero), Resumen, Ajustes, barra del viaje (TripNav), cabecera de sección (TripStrip)
    plan/ money/ album/ board/ home/ wizard/ world/ trips/   Cada parte del viaje
    ui/           Piezas comunes (botones, campos, Segmented, Avatar, InlineEdit…)
    BottomBar     Menú inferior común del móvil (Guías · Viajes · Perfil, o las secciones del viaje)
    ErrorBoundary Red de seguridad: pantalla amable en vez de página en blanco
    Dialog        Pantallas completas (tablero, story, deslizar, foto): foco, Escape y sin scroll detrás
  lib/            Lógica sin interfaz: presupuesto, actividades, maleta, fechas, estilos de casa, i18n (ES/EN)…
  sync/           Tiempo real con Supabase (TripSync), cuenta (auth), presupuesto secreto
  three/          Escenas 3D: habitación, muebles, globo con ruta, globo de Mi mundo (ViewCanvas: no pinta fuera de pantalla)
  guides/         Generador de las guías estáticas (render.ts) y el script que monta la casa 3D en ellas (embed.ts)
  data/           Destinos (211), países, alojamientos, aeropuertos, info práctica por país
scripts/          build-guides (HTML + sitemap), fetch-photos (Wikimedia, en CI), gen-countries, icons, og-image
supabase/         Migraciones SQL y la Edge Function trip-ai
public/           favicon, iconos, manifest, service worker (sw.js), og.jpg
```

## Datos y sincronización

Cada viaje es un código (`NEST-XXXXXX`) y un conjunto de elementos en la tabla `trip_items`, que se leen y escriben
con las RPC `get_trip` / `put_item` y se avisan por *broadcast* (`trip:<código>`). Cada elemento tiene un tipo:

`meta` (nombre, estilo y datos del viaje) · `member` (perfil de cada uno) · `pack:<miembro>` · `act:<id>` (planes) ·
`vote:<miembro>` · `exp:<id>` (gastos) · `decor` · `avail:<miembro>` (días libres) · `dvote:<miembro>` · `photo:<id>`.

Así dos personas pueden cambiar cosas distintas a la vez sin pisarse. Todo lo que llega de la red se valida al leerlo
(`src/lib/tripDoc.ts`): un elemento mal formado se ignora en vez de romper la pantalla. Sin conexión, los cambios se
guardan en el dispositivo y se suben al volver.

Supabase (proyecto `VibeNest`):

- Tablas: `trip_items`, `profiles`, `visits`, `user_trips`, `secret_budgets`, `ai_calls` (todas con RLS).
- Storage: bucket `album` (subida solo a viajes que existen).
- Edge Function `trip-ai`: necesita el secreto `ANTHROPIC_API_KEY` (se pone en el panel de Supabase, nunca en el código).

## Seguridad

- **El código del viaje es la llave.** Las tablas tienen RLS sin políticas públicas: nadie lee ni escribe directamente.
  Todo pasa por funciones (`get_trip`, `put_item`, `set_secret_budget`…) que solo actúan sobre el viaje cuyo código se pasa.
  Los códigos son aleatorios de 6 caracteres (2.000 millones de combinaciones).
- **Límites en la base de datos:** formato del código y del tipo, id ≤ 64 caracteres, cada elemento < 64 KB y como mucho
  2.000 elementos por viaje.
- **Presupuesto secreto:** cada cifra va con un token que solo guarda el dispositivo que la escribió; la función solo devuelve
  el mínimo común y cuántos han respondido, nunca las cifras.
- **Cuenta:** perfil, países y viajes guardados con RLS por usuario (`auth.uid()`).
- **Cliente:** todo lo que llega de la red se valida antes de pintarlo, y un fallo de una pantalla nunca deja la web en blanco.

## Despliegue

Cada push a `main` (o lanzar el workflow a mano) compila y publica en GitHub Pages con `.github/workflows/deploy.yml`:
lint → fotos de destinos → build → `404.html` → Pages. En **Settings → Pages**, la fuente debe ser **GitHub Actions**.

## Normas del código

- Comentarios y documentación en español; textos de la interfaz siempre en `src/lib/i18n.ts` (ES y EN).
- Colores con los tokens de `src/index.css` (`bg-page`, `text-ink`, `text-accent`…), que cambian con el modo oscuro y el color del viaje.
- Sin código repetido: lo común va a `components/ui` o `lib/`.
- Los 3D se cargan aparte (lazy) para que la interfaz aparezca al instante y solo pintan mientras se ven (`three/ViewCanvas`).
- Accesibilidad WCAG AA: contraste ≥ 4,5:1 (botones con `bg-nest-solid`, texto de acento `text-accent`; los colores de cada viaje se oscurecen solos en `lib/theme.ts`), todo usable con teclado y con nombre para lectores de pantalla. Comprobado con axe-core en claro y oscuro.
- El inglés está tipado contra el español en `i18n.ts`: una clave sin traducir no compila.

/**
 * Escribe las guías estáticas en dist/ a partir del bundle SSR de src/guides/render.ts
 * (generado con `vite build --ssr`). Así Google lee HTML de verdad sin cambiar la app.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const base = process.env.BASE_PATH ?? '/'
const site = (process.env.SITE_URL ?? 'https://campayoo.github.io') + base

const { buildSite, EMBED_MARK, CSS_MARK } = await import(pathToFileURL(join('.ssr', 'render.js')).href)

// El script de la casa 3D sale del build de la app con hash en el nombre: lo buscamos en el manifiesto.
const manifest = JSON.parse(await readFile(join('dist', '.vite', 'manifest.json'), 'utf8'))
const embed = manifest['src/guides/embed.ts']
if (!embed) throw new Error('Falta src/guides/embed.ts en el manifiesto de Vite')
const embedTag = `<script type="module" src="${base}${embed.file}"></script>`
// La hoja de estilos de la app (Tailwind, fuentes y colores): las guías se ven igual que la app.
const appCss = manifest['index.html']?.css ?? []
if (!appCss.length) throw new Error('Falta la hoja de estilos de la app en el manifiesto de Vite')
const cssTags = appCss.map((f) => `<link rel="stylesheet" href="${base}${f}">`).join('')

const pages = buildSite(base, site)
for (const p of pages) {
  const file = join('dist', p.path.endsWith('/') ? `${p.path}index.html` : p.path)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, p.html.replace(CSS_MARK, cssTags).replace(EMBED_MARK, p.html.includes('data-room') ? embedTag : ''))
}
await rm('.ssr', { recursive: true, force: true })
await rm(join('dist', '.vite'), { recursive: true, force: true })
console.log(`guías: ${pages.length} páginas en dist/`)

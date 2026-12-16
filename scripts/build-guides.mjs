/**
 * Escribe las guías estáticas en dist/ a partir del bundle SSR de src/guides/render.ts
 * (generado con `vite build --ssr`). Así Google lee HTML de verdad sin cambiar la app.
 */
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const base = process.env.BASE_PATH ?? '/'
const site = (process.env.SITE_URL ?? 'https://campayoo.github.io') + base

const { buildSite, EMBED_MARK } = await import(pathToFileURL(join('.ssr', 'render.js')).href)

// El script de la casa 3D sale del build de la app con hash en el nombre: lo buscamos en el manifiesto.
const manifest = JSON.parse(await readFile(join('dist', '.vite', 'manifest.json'), 'utf8'))
const embed = manifest['src/guides/embed.ts']
if (!embed) throw new Error('Falta src/guides/embed.ts en el manifiesto de Vite')
const embedTag = `<script type="module" src="${base}${embed.file}"></script>`

const pages = buildSite(base, site)
for (const p of pages) {
  const file = join('dist', p.path.endsWith('/') ? `${p.path}index.html` : p.path)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, p.html.replace(EMBED_MARK, p.html.includes('data-room') ? embedTag : ''))
}
// Tipografías de las páginas estáticas servidas desde la propia web (sin Google Fonts: no se cede la IP a terceros).
await mkdir(join('dist', 'fonts'), { recursive: true })
for (const [from, to] of [['inter/files/inter-latin-wght-normal.woff2', 'inter.woff2'], ['fraunces/files/fraunces-latin-wght-normal.woff2', 'fraunces.woff2']]) {
  await copyFile(join('node_modules', '@fontsource-variable', from), join('dist', 'fonts', to))
}
await rm('.ssr', { recursive: true, force: true })
await rm(join('dist', '.vite'), { recursive: true, force: true })
console.log(`guías: ${pages.length} páginas en dist/`)

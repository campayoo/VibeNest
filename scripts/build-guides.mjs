/**
 * Escribe las guías estáticas en dist/ a partir del bundle SSR de src/guides/render.ts
 * (generado con `vite build --ssr`). Así Google lee HTML de verdad sin cambiar la app.
 */
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const base = process.env.BASE_PATH ?? '/'
const site = (process.env.SITE_URL ?? 'https://campayoo.github.io') + base
const { buildSite } = await import(pathToFileURL(join('.ssr', 'render.js')).href)

const pages = buildSite(base, site)
for (const p of pages) {
  const file = join('dist', p.path.endsWith('/') ? `${p.path}index.html` : p.path)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, p.html)
}
await rm('.ssr', { recursive: true, force: true })
console.log(`guías: ${pages.length} páginas en dist/`)

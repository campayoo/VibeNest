import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// En GitHub Pages la app vive en /<nombre-del-repo>/. El workflow pasa BASE_PATH
// con el nombre real del repo; en local se usa la raíz.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1500,
    // Segunda entrada: el script que monta la casa 3D en las guías estáticas. El manifiesto
    // le dice a scripts/build-guides.mjs con qué nombre (con hash) ha salido.
    manifest: true,
    rolldownOptions: { input: { main: 'index.html', embed: 'src/guides/embed.ts' } },
  },
})

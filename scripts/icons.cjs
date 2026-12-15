/**
 * Genera los iconos PNG de la app (192, 512, maskable 512 y apple-touch-icon) a partir de public/favicon.svg.
 * Uso: PW=$(npm root -g)/playwright node scripts/icons.cjs   (desde la raíz del repo)
 */
const { chromium } = require(process.env.PW);
const fs = require('fs');
(async () => {
  const svg = fs.readFileSync('public/favicon.svg', 'utf8');
  const b = await chromium.launch();
  const shot = async (size, file, full) => {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    // Maskable / Apple: fondo a sangre (el sistema recorta la forma); normal: con esquinas redondeadas.
    const body = full ? svg.replace('rx="22.5"', 'rx="0"').replace('viewBox="0 0 100 100"', 'viewBox="-8 -8 116 116"').replace('<rect width="100" height="100"', '<rect x="-8" y="-8" width="116" height="116"') : svg;
    await p.setContent(`<html><body style="margin:0;background:transparent">${body.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    await p.screenshot({ path: file, omitBackground: true }); await p.close();
  };
  await shot(192, 'public/icon-192.png', false);
  await shot(512, 'public/icon-512.png', false);
  await shot(512, 'public/icon-maskable-512.png', true);
  await shot(180, 'public/apple-touch-icon.png', true);
  await b.close();
})();

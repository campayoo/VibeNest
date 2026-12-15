/**
 * Genera public/og.jpg (1200x630), la imagen de vista previa al compartir un enlace de VibeNest.
 * Hace una foto de la casa 3D de la portada y la compone con el logo y la promesa.
 * Uso (con la web servida en local, p. ej. `npx vite preview`):
 *   REPO=$PWD URL=http://localhost:4173/ PW=$(npm root -g)/playwright node scripts/og-image.cjs
 *   y después convertir public/og.png a JPG (calidad ~86).
 */
const { chromium } = require(process.env.PW);
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, locale: 'es-ES' });
  await p.goto(process.env.URL); await p.waitForTimeout(5000);
  await p.addStyleTag({ content: 'main section:nth-of-type(2) .absolute{display:none!important} main section:nth-of-type(2) .glass{background:transparent!important;box-shadow:none!important;border:0!important} body,html,#root,main{background:transparent!important}' });
  await p.waitForTimeout(800);
  const canvas = p.locator('canvas').first();
  await canvas.screenshot({ path: '/tmp/shot/og-house.png', omitBackground: true });
  const house = fs.readFileSync('/tmp/shot/og-house.png').toString('base64');
  const logo = fs.readFileSync(process.env.REPO + '/public/favicon.svg').toString('base64');
  const q = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await q.setContent(`<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,600&family=Inter:wght@500;600&display=swap"></head>
  <body style="margin:0;width:1200px;height:630px;background:#faf6f0;font-family:Inter,sans-serif;display:flex;align-items:center;overflow:hidden">
  <div style="padding:0 0 0 72px;width:540px;flex-shrink:0">
    <div style="display:flex;align-items:center;gap:14px;font-weight:600;font-size:30px;color:#1f1a17"><img src="data:image/svg+xml;base64,${logo}" style="width:56px;height:56px">VibeNest</div>
    <h1 style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:64px;line-height:1.02;color:#1f1a17;margin:34px 0 22px">El viaje con amigos, <i style="color:#f0603c">sin discutir.</i></h1>
    <p style="font-size:24px;line-height:1.4;color:#5c514a;margin:0">Votad destino, fechas y planes. Presupuesto secreto y una casa 3D por país.</p>
  </div>
  <img src="data:image/png;base64,${house}" style="width:600px;margin-left:-10px">
  </body></html>`);
  await q.waitForTimeout(2500);
  await q.screenshot({ path: process.env.REPO + '/public/og.png' });
  await b.close();
})();

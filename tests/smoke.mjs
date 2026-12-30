// Recorrido automático en navegador (lo corre GitHub antes de compilar el APK):
// abre cada pantalla y sus pestañas en español e inglés y falla si aparece cualquier error de JavaScript.
// Ejecutar: node tests/smoke.mjs   (OBI_CHROMIUM=/ruta/a/chrome para usar un navegador ya instalado)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const www = join(dirname(fileURLToPath(import.meta.url)), '..', 'www');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try { const b = await readFile(join(www, p === '/' ? 'index.html' : p)); res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(b); } catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port;
const browser = await chromium.launch({ executablePath: process.env.OBI_CHROMIUM || undefined });
const errors = [];
let steps = 0;
for (const lang of ['es', 'en']) {
  const page = await browser.newPage({ viewport: { width: 360, height: 780 } });
  page.on('pageerror', (e) => errors.push(`[${lang}] ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|ERR_FILE/.test(m.text())) errors.push(`[${lang}] consola: ${m.text()}`); });
  await page.goto(`http://localhost:${port}/index.html`);
  await page.evaluate((l) => { localStorage.clear(); localStorage.setItem('obi.v2', JSON.stringify({ v: 5, onboarded: true, lang: l })); }, lang);
  await page.reload(); await page.waitForTimeout(400);
  const go = async (js) => { await page.evaluate(js); await page.waitForTimeout(250); steps++; };
  for (const v of ['scales', 'chords', 'circles', 'tuner', 'metro', 'practice', 'settings']) await go(`OBI.go('${v}')`);
  await go("OBI.S.chord.mode='det'; OBI.go('chords')");
  await go("OBI.S.circle.tab='thirds'; OBI.go('circles')");
  for (const tab of ['int', 'ear', 'read', 'pocket']) await go(`OBI.S.pr.area='prac'; OBI.S.pr.tab='${tab}'; OBI.go('practice')`);
  for (const im of ['ref', 'det', 'quiz']) await go(`OBI.S.pr.area='prac'; OBI.S.pr.tab='int'; OBI.S.pr.im='${im}'; OBI.go('practice')`);
  // sonido realista: activar, esperar la carga y tocar una nota con muestras
  await go("OBI.S.realSound=true; localStorage.setItem('obi.v2', JSON.stringify(OBI.S)); OBI.go('scales')");
  await page.waitForTimeout(2500);
  const ok = await page.evaluate(() => OBI_AUDIO.Real.progress().ready.length > 0 && OBI_AUDIO.playMidi(64, { dur: 0.3 }).buffer.duration > 10);
  if (!ok) errors.push(`[${lang}] el sonido realista no cargó`);
  await go("OBI.S.realSound=false; localStorage.setItem('obi.v2', JSON.stringify(OBI.S))");
  // abrir un tip y la hoja de favoritos
  await go("OBI.go('scales')");
  const tip = await page.$('[data-tip]'); if (tip) { await tip.click(); await page.waitForTimeout(200); await page.keyboard.press('Escape'); steps++; }
  const fav = await page.$('[data-favs]'); if (fav) { await fav.click(); await page.waitForTimeout(200); await page.keyboard.press('Escape'); steps++; }
  await page.close();
}
await browser.close(); server.close();
if (errors.length) { console.error(`✗ ${errors.length} errores en ${steps} pasos:\n  ${errors.join('\n  ')}`); process.exit(1); }
console.log(`✓ Recorrido sin errores: ${steps} pasos en ES y EN`);

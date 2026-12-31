// Pruebas de interfaz de la 0.3.2.1: capotraste con interruptor, diagramas agrandables y legibles,
// fila Tonalidad / Modo alineada en Progresiones, icono de Ajustes e iconos del manual iguales a los de la app.
// Uso: node tests/ui-checks.mjs   (OBI_CHROMIUM=/ruta/a/chrome)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const www = join(dirname(fileURLToPath(import.meta.url)), '..', 'www');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.md': 'text/markdown', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try { const body = await readFile(join(www, p === '/' ? 'index.html' : p)); res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(body); } catch (e) { res.writeHead(404); res.end(); }
}).listen(0);
const BASE = `http://localhost:${server.address().port}/index.html`;
const b = await chromium.launch({ executablePath: process.env.OBI_CHROMIUM || undefined });
let fails = 0; const bad = (m) => { fails++; console.log('  ✗', m); };
const errs = [];

for (const theme of ['celeste', 'amp', 'hcLight', 'hcDark']) {
  const p = await b.newPage({ viewport: { width: 412, height: 915 } });
  p.on('pageerror', (e) => errs.push(`${theme}: ${e.message}`));
  await p.goto(BASE); await p.evaluate((th) => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false, theme: th, capo: 0 })), theme); await p.reload(); await p.waitForTimeout(400);
  // migración: capo 0 → apagado y traste 2 por defecto
  const mig = await p.evaluate(() => ({ on: OBI.S.capoOn, f: OBI.S.capo }));
  if (mig.on !== false || mig.f !== 2) bad(`${theme}: migración del capotraste ${JSON.stringify(mig)}`);
  for (const tab of ['scales', 'chords']) {
    await p.evaluate((tb) => OBI.go(tb), tab); await p.waitForTimeout(300);
    const sw = await p.$('.capo-ctl.bar [data-capo-sw]');
    if (!sw) { bad(`${theme}/${tab}: no aparece el interruptor del capotraste`); continue; }
    if (await p.$('.fb-capo')) bad(`${theme}/${tab}: rótulo del capotraste con el capotraste apagado`);
    await sw.click(); await p.waitForTimeout(250);
    await p.click('.capo-ctl.bar [data-capo-step="1"]'); await p.waitForTimeout(250);
    const st = await p.evaluate(() => ({ on: OBI.S.capoOn, f: OBI.S.capo, aria: document.querySelector('.capo-ctl.bar [data-capo-sw]').getAttribute('aria-checked'), val: document.querySelector('.capo-ctl.bar .capo-val b').textContent, tag: (document.querySelector('.fb-capo') || {}).textContent || '', view: !!document.querySelector('.capo-ctl.bar [data-capo-flip]') }));
    if (!st.on || st.f !== 3 || st.aria !== 'true' || st.val !== '3' || !/3/.test(st.tag) || !st.view) bad(`${theme}/${tab}: capotraste encendido ${JSON.stringify(st)}`);
    // el rótulo no se sale del dibujo ni tapa otra cosa: dentro del svg
    const inside = await p.evaluate(() => { const t = document.querySelector('.fb-capo'); const s = t.closest('svg').getBoundingClientRect(); const r = t.getBoundingClientRect(); return r.top >= s.top - 1 && r.left >= s.left - 1 && r.right <= s.right + 1; });
    if (!inside) bad(`${theme}/${tab}: el rótulo del capotraste queda fuera del mástil`);
    // vista sonido real: el rótulo sigue
    await p.click('.capo-ctl.bar [data-capo-flip]'); await p.waitForTimeout(250);
    if (!(await p.$('.fb-capo')) || (await p.evaluate(() => OBI.S.capoView)) !== 'real') bad(`${theme}/${tab}: vista sonido real sin rótulo del capotraste`);
    await p.click('.capo-ctl.bar [data-capo-flip]'); await p.waitForTimeout(150);
    // apagarlo recuerda el traste
    await p.click('.capo-ctl.bar [data-capo-sw]'); await p.waitForTimeout(250);
    const off = await p.evaluate(() => ({ on: OBI.S.capoOn, f: OBI.S.capo, tag: !!document.querySelector('.fb-capo'), val: document.querySelector('.capo-ctl.bar .capo-val b').textContent }));
    if (off.on || off.f !== 3 || off.tag || off.val !== '3') bad(`${theme}/${tab}: capotraste apagado ${JSON.stringify(off)}`);
    await p.evaluate(() => { OBI.S.capo = 2; });
  }
  // afinador y aprendizaje: sin control del capotraste
  for (const tab of ['tuner', 'practice']) { await p.evaluate((tb) => OBI.go(tb), tab); await p.waitForTimeout(250); if (await p.$('.capo-ctl.bar')) bad(`${theme}/${tab}: no debería mostrar el capotraste`); }

  // diagramas: dedos legibles (color del número distinto del punto) y tres tamaños
  await p.evaluate(() => { OBI.S.capoOn = true; OBI.S.capo = 2; OBI.go('chords'); }); await p.waitForTimeout(500);
  const fg = await p.evaluate(() => { const t = document.querySelector('#ch-vgrid .cd-fg:not(.on-root)'); if (!t) return null; const c = (el, pr) => getComputedStyle(el).getPropertyValue(pr); const dot = t.previousElementSibling; return { text: c(t, 'fill'), dot: c(dot, 'fill') }; });
  if (!fg || fg.text === fg.dot) bad(`${theme}: número del dedo invisible sobre el punto ${JSON.stringify(fg)}`);
  const cap = await p.evaluate(() => { const t = document.querySelector('#ch-vgrid .cd-capo'); if (!t) return null; const r = t.getBoundingClientRect(); const hits = [...t.closest('svg').querySelectorAll('.cd-open, .cd-mute, .cd-capo-bar, .cd-nut')].filter((e) => { const q = e.getBoundingClientRect(); return !(q.right < r.left || q.left > r.right || q.bottom < r.top || q.top > r.bottom); }); return { h: r.height, hits: hits.length }; });
  if (!cap || cap.hits) bad(`${theme}: el rótulo Capo del diagrama se monta sobre el dibujo ${JSON.stringify(cap)}`);
  const widths = [];
  for (const v of ['1', '1.4', '1.8']) { await p.click(`#ch-dgsize [data-v="${v}"]`); await p.waitForTimeout(200); widths.push(await p.evaluate(() => Math.round(document.querySelector('#ch-vgrid .chord-diagram').getBoundingClientRect().width))); }
  if (!(widths[0] < widths[1] && widths[1] < widths[2]) || widths[2] > 412) bad(`${theme}: tamaños de diagrama ${widths}`);
  if ((await p.evaluate(() => OBI.S.dgSize)) !== 1.8) bad(`${theme}: el tamaño del diagrama no se guarda`);
  await p.evaluate(() => { OBI.S.dgSize = 1; OBI.S.capoOn = false; });
  if (!(await p.$('.dg-how summary'))) bad(`${theme}: falta la explicación de los números de los diagramas`);

  // Progresiones: Tonalidad y Modo a la misma altura, sin montarse
  await p.evaluate(() => { OBI.S.circle.tab = 'prog'; OBI.go('circles'); }); await p.waitForTimeout(400);
  const al = await p.evaluate(() => { const a = document.querySelector('#pg-key').getBoundingClientRect(); const s = document.querySelector('#pg-mode .seg').getBoundingClientRect(); const la = document.querySelector('.pg-keyrow .field span').getBoundingClientRect(); const lb = document.querySelector('#pg-mode-l').getBoundingClientRect(); return { dt: Math.abs(a.top - s.top), dh: Math.abs(a.height - s.height), overlap: a.right > s.left + 1, lbl: Math.abs(la.top - lb.top) }; });
  if (al.dt > 1 || al.dh > 1 || al.overlap || al.lbl > 1) bad(`${theme}: Progresiones desalineado ${JSON.stringify(al)}`);
  await p.close();
}

// Ajustes: engranaje, distinto del icono de Mantener pantalla; iconos del manual = los de la app
{
  const p = await b.newPage({ viewport: { width: 412, height: 915 } });
  await p.goto(BASE); await p.evaluate(() => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false }))); await p.reload(); await p.waitForTimeout(400);
  const gear = await p.evaluate(() => document.querySelector('#btn-settings svg').innerHTML);
  if (!/stroke-linejoin="round"/.test(gear) || /M12 2.5v3/.test(gear)) bad('Ajustes: el icono no es un engranaje');
  await p.evaluate(() => OBI.go('settings')); await p.waitForTimeout(300);
  await p.click('[data-open-manual]'); await p.waitForTimeout(700);
  const ic = await p.evaluate(() => { const g = (id) => { const el = document.querySelector(`#m-${id} .m-ic`); return el ? el.textContent.trim() || el.innerHTML : null; }; return { iv: g('intervalos'), ivs: g('intervalos-escala'), share: g('compartir'), compat: g('escalas-compatibles'), capo: g('capotraste'), noIcon: [...document.querySelectorAll('.m-topic')].filter((t) => !t.querySelector('.m-ic')).map((t) => t.id) }; });
  if (ic.iv !== '📐' || ic.ivs !== '📐' || ic.share !== '📤' || ic.compat !== '🎼' || !/capo-ic/.test(ic.capo) || ic.noIcon.length) bad(`manual: iconos ${JSON.stringify(ic)}`);
  await p.close();
}
// zurdo: el mástil abre por la cejuela; títulos de escala con la tónica en minúscula (castellano e inglés)
{
  const p = await b.newPage({ viewport: { width: 412, height: 915 } });
  p.on('pageerror', (e) => errs.push(`zurdo: ${e.message}`));
  await p.goto(BASE); await p.evaluate(() => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false, lefty: true, lang: 'es', notation: 'lat' }))); await p.reload(); await p.waitForTimeout(400);
  for (const tab of ['scales', 'chords']) {
    await p.evaluate((tb) => OBI.go(tb), tab); await p.waitForTimeout(500);
    const sc = await p.evaluate((tb) => { const el = document.querySelector(tb === 'scales' ? '#sc-board' : '#ch-board'); return { l: el.scrollLeft, max: el.scrollWidth - el.clientWidth }; }, tab);
    if (sc.max > 0 && sc.l < sc.max - 40) bad(`zurdo/${tab}: el mástil no abre por la cejuela ${JSON.stringify(sc)}`);
  }
  const titles = {};
  for (const [lang, notation, id, root] of [['es', 'lat', 'minPent', 9], ['es', 'lat', 'dorian', 2], ['en', 'am', 'minPent', 9], ['en', 'am', 'dorian', 2]]) {
    await p.evaluate(([lg, nt, i, r]) => { OBI.S.lang = lg; OBI.S.notation = nt; OBI.S.lefty = false; const sc = Object.keys(OBI.S.scale ? {} : {}); OBI.S.scale.root = r; localStorage.setItem('obi.v2', JSON.stringify(OBI.S)); }, [lang, notation, id, root]);
    await p.reload(); await p.waitForTimeout(300);
    const ids = await p.evaluate(() => Object.keys(window.OBI_MUSIC.SCALES));
    const want = id === 'minPent' ? ids[0] : ids.find((x) => /dor/i.test(x));
    await p.evaluate((w) => { OBI.S.scale.id = w; OBI.go('scales'); }, want); await p.waitForTimeout(300);
    titles[`${lang}-${id}`] = await p.evaluate(() => document.querySelector('.info h2, #sc-info h2, .card.info h2').textContent.trim());
  }
  const ok = /^La pentatónica menor/.test(titles['es-minPent']) && /^Re dórico/.test(titles['es-dorian']) && /^A minor pentatonic/.test(titles['en-minPent']) && /^D Dorian/.test(titles['en-dorian']);
  if (!ok) bad(`títulos de escala: ${JSON.stringify(titles)}`);
  await p.close();
}
if (errs.length) { fails += errs.length; errs.forEach((e) => console.log('  ✗ JS', e)); }
await b.close(); server.close();
console.log(fails ? `${fails} problemas en la interfaz` : '✓ Interfaz 0.3.2.1: capotraste, diagramas, Progresiones, Ajustes, iconos del manual, zurdo y títulos de escala');
process.exit(fails ? 1 : 0);

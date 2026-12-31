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
// 0.3.3: Simulador — una nota por cuerda, al aire y apagada, nombre en vivo con palabras, otras lecturas, guardar y abrir desde Favoritos
{
  const p = await b.newPage({ viewport: { width: 412, height: 915 } });
  p.on('pageerror', (e) => errs.push(`simulador: ${e.message}`));
  await p.goto(BASE); await p.evaluate(() => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false, lang: 'es', notation: 'lat', chord: { mode: 'det' } }))); await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(() => OBI.go('chords')); await p.waitForTimeout(400);
  const seg = await p.evaluate(() => [...document.querySelectorAll('#ch-mode [data-v]')].map((x) => x.dataset.v + ':' + x.textContent.trim()));
  if (seg.join() !== 'ref:Consulta,sim:Simulador' || (await p.evaluate(() => OBI.S.chord.mode)) !== 'sim') bad(`simulador: selector de modo ${seg}`);
  const tap = async (s, f) => { await p.evaluate(([s2, f2]) => { const h = document.querySelector(`#sim-board .fb-hit[data-s="${s2}"][data-f="${f2}"]`); h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }, [s, f]); await p.waitForTimeout(120); };
  // Em(maj7)(♭9, ♯11) en afinación estándar: 6.ª al aire (Mi), 5.ª traste 1 (La♯), 4.ª traste 1 (Re♯), 3.ª al aire (Sol), 2.ª al aire (Si), 1.ª traste 1 (Fa)
  for (const [s, f] of [[6, 0], [5, 1], [4, 1], [3, 0], [2, 0], [1, 1]]) await tap(s, f);
  const r1 = await p.evaluate(() => ({ name: document.querySelector('.sim-name').textContent, words: [...document.querySelectorAll('.sim-words')].map((x) => x.textContent), notes: [...document.querySelectorAll('.sim-notes li')].map((x) => x.textContent), shape: document.querySelector('.sim-shape b').textContent }));
  if (r1.name !== 'Mim(maj7)(♭9, ♯11)' || r1.words[0] !== 'Mi menor con séptima mayor, novena menor y undécima aumentada' || r1.words[1] !== 'Mi menor con séptima mayor, novena bemol y oncena sostenida' || r1.shape !== '0-1-1-0-0-1' || !r1.notes.some((x) => /La♯/.test(x)) || !r1.notes.some((x) => /Re♯/.test(x))) bad(`simulador: Em(maj7)(♭9, ♯11) ${JSON.stringify(r1)}`);
  const lbls = await p.evaluate(() => [...document.querySelectorAll('#sim-board text')].map((x) => x.textContent));
  if (!lbls.includes('La♯') || !lbls.includes('Re♯') || lbls.includes('Si♭') || lbls.includes('Mi♭')) bad(`simulador: el mástil no escribe las notas como el nombre ${lbls.join(' ')}`);
  // apagar cuerdas: tocar de nuevo la misma casilla
  for (const [s, f] of [[5, 1], [4, 1], [1, 1]]) await tap(s, f);
  // queda Mi Sol Si → Mim, una sola línea de palabras
  const r2 = await p.evaluate(() => ({ name: document.querySelector('.sim-name').textContent, words: [...document.querySelectorAll('.sim-words')].map((x) => x.textContent), shape: document.querySelector('.sim-shape b').textContent, frets: OBI.S.chord.sim.frets.join(',') }));
  if (r2.name !== 'Mim' || r2.words.length !== 1 || r2.words[0] !== 'Mi menor' || r2.shape !== '0-x-x-0-0-x') bad(`simulador: al apagar cuerdas ${JSON.stringify(r2)}`);
  // Do6 / Lam7: otras lecturas y Ver en Consulta
  await p.click('#sim-clear'); await p.waitForTimeout(150);
  for (const [s, f] of [[5, 3], [4, 2], [3, 2], [2, 1]]) await tap(s, f); // x-3-2-2-1-x = Do Mi La Do → falta Sol; agrega 1.ª al aire (Mi)… usamos Do Mi La Do + Sol en 6.ª
  await tap(6, 3);
  const r3 = await p.evaluate(() => ({ name: document.querySelector('.sim-name').textContent, alts: [...document.querySelectorAll('[data-salt]')].map((x) => x.textContent) }));
  // Lam7/Sol y Do6/Sol son las mismas notas: una va como nombre principal y la otra entre las otras lecturas
  const pair = [r3.name, ...r3.alts];
  if (!['Lam7/Sol', 'Do6/Sol'].includes(r3.name) || !pair.includes('Lam7/Sol') || !pair.includes('Do6/Sol')) bad(`simulador: Do6/Sol y Lam7/Sol ${JSON.stringify(r3)}`);
  await p.click('[data-salt]'); await p.waitForTimeout(150);
  if ((await p.evaluate(() => document.querySelector('.sim-name').textContent)) !== r3.alts[0]) bad('simulador: la otra lectura no pasa a ser la principal');
  // guardar y abrir desde Favoritos
  await p.click('#sim-star'); await p.waitForTimeout(150);
  const saved = await p.evaluate(() => OBI.S.favs.ch.find((f) => f.sim));
  if (!saved || saved.frets.join(',') !== '-1,1,2,2,3,3') bad(`simulador: no guarda la forma ${JSON.stringify(saved)}`);
  await p.click('#sim-clear'); await p.waitForTimeout(150);
  await p.click('[data-favs="ch"]'); await p.waitForTimeout(300);
  await p.click('.fav-item'); await p.waitForTimeout(400);
  if ((await p.evaluate(() => OBI.S.chord.sim.frets.join(','))) !== '-1,1,2,2,3,3') bad('simulador: Favoritos no reabre la forma');
  // inglés: una línea en palabras
  await p.evaluate(() => { OBI.S.lang = 'en'; OBI.S.notation = 'am'; OBI.S.chord.sim.frets = [1, 0, 0, 1, 1, 0]; localStorage.setItem('obi.v2', JSON.stringify(OBI.S)); }); await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(() => OBI.go('chords')); await p.waitForTimeout(400);
  const r4 = await p.evaluate(() => ({ name: document.querySelector('.sim-name').textContent, words: [...document.querySelectorAll('.sim-words')].map((x) => x.textContent) }));
  if (r4.name !== 'Em(maj7)(♭9, ♯11)' || r4.words.length !== 1 || r4.words[0] !== 'E minor with a major seventh, flat ninth and sharp eleventh') bad(`simulator: English ${JSON.stringify(r4)}`);
  await p.close();
}
// 0.3.3: guía de primer uso: por sección, se cierra con ✕ y con Atrás, no se repite y se reactiva en Vista
{
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } });
  await ctx.addInitScript(() => { window.OBI_GUIDE_TEST = true; });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(`guía: ${e.message}`));
  await p.goto(BASE); await p.evaluate(() => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false, lang: 'es', tab: 'scales' }))); await p.reload(); await p.waitForTimeout(1200);
  const g1 = await p.evaluate(() => ({ on: !!document.querySelector('.guide-wrap'), n: (document.querySelector('.guide-n') || {}).textContent, txt: (document.querySelector('.guide-txt') || {}).textContent }));
  if (!g1.on || !/^1 \/ 8$/.test(g1.n) || !/cambias de sección/.test(g1.txt)) bad(`guía: no aparece al iniciar en Escalas ${JSON.stringify(g1)}`);
  // el resaltado rodea al elemento y la burbuja no lo tapa
  for (let i = 0; i < 3; i++) {
    await p.waitForTimeout(500);
    const ov = await p.evaluate(() => { const s = document.querySelector('.guide-spot').getBoundingClientRect(); const bb = document.querySelector('.guide-bub').getBoundingClientRect(); return { inter: !(bb.bottom <= s.top + 2 || bb.top >= s.bottom - 2), inView: bb.top >= 0 && bb.bottom <= innerHeight + 1 && bb.left >= 0 && bb.right <= innerWidth + 1 }; });
    if (ov.inter || !ov.inView) bad(`guía: la burbuja tapa el elemento o se sale (paso ${i + 1}) ${JSON.stringify(ov)}`);
    await p.click('.guide-next'); await p.waitForTimeout(350);
  }
  await p.click('.guide-x'); await p.waitForTimeout(200);
  if (await p.$('.guide-wrap')) bad('guía: la ✕ no la cierra');
  // al volver a Escalas no se repite; en Acordes aparecen otras sugerencias (sin los pasos generales)
  await p.evaluate(() => OBI.go('chords')); await p.waitForTimeout(1000);
  const g2 = await p.evaluate(() => ({ n: (document.querySelector('.guide-n') || {}).textContent, txt: (document.querySelector('.guide-txt') || {}).textContent }));
  if (!/^1 \/ 3$/.test(g2.n || '') || !/Simulador/.test(g2.txt || '')) bad(`guía: Acordes ${JSON.stringify(g2)}`);
  // Atrás del navegador la cierra
  await p.goBack(); await p.waitForTimeout(400);
  if (await p.$('.guide-wrap')) bad('guía: Atrás no la cierra');
  await p.evaluate(() => OBI.go('scales')); await p.waitForTimeout(1000);
  if (await p.$('.guide-wrap')) bad('guía: se repite en Escalas');
  // tocar fuera cierra y deja explorar
  await p.evaluate(() => OBI.go('metro')); await p.waitForTimeout(1000);
  if (!(await p.$('.guide-wrap'))) bad('guía: no aparece en el Metrónomo');
  await p.mouse.click(5, 5); await p.waitForTimeout(200);
  if (await p.$('.guide-wrap')) bad('guía: tocar fuera no la cierra');
  // Vista: apagar y volver a encender reinicia las guías
  await p.evaluate(() => OBI.go('settings')); await p.waitForTimeout(1000); await p.evaluate(() => { const x = document.querySelector('.guide-x'); if (x) x.click(); });
  await p.click('[data-open-sheet="show"]'); await p.waitForTimeout(300);
  const title = await p.evaluate(() => document.querySelector('.sheet .sheet-title, .modal .sheet-title').textContent);
  if (!/Vista/.test(title)) bad(`Vista: título ${title}`);
  await p.click('[data-show-guide]'); await p.waitForTimeout(150); await p.click('[data-show-guide]'); await p.waitForTimeout(150);
  const st = await p.evaluate(() => OBI.S.guide);
  if (!st.on || Object.keys(st.seen).length) bad(`guía: Vista no la reactiva ${JSON.stringify(st)}`);
  await ctx.close();
}
if (errs.length) { fails += errs.length; errs.forEach((e) => console.log('  ✗ JS', e)); }
await b.close(); server.close();
console.log(fails ? `${fails} problemas en la interfaz` : '✓ Interfaz 0.3.3: capotraste, diagramas, Progresiones, Ajustes, iconos del manual, zurdo, títulos de escala, Simulador y guía');
process.exit(fails ? 1 : 0);

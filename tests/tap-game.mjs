// Prueba exhaustiva del minijuego "Toca la nota" (0.2.4.11).
// Recorre combinaciones de afinación (6, 7, 8 cuerdas, bajo 4 y 5), mano, tema, orientación, cuerdas, rango de trastes,
// notas, tipo de pregunta y modo. En cada partida acierta y falla a propósito y comprueba:
//   · el mástil NO cambia de tamaño entre preguntas, aciertos y fallas (±1 px)
//   · solo se puede tocar en las cuerdas y trastes elegidos
//   · la respuesta correcta se acepta y la incorrecta se marca (✓ / ✕ en la fila superior)
//   · los modos con reloj terminan solos y guardan el récord; "Hasta fallar" termina en la primera falla
//   · sin errores de JavaScript
// Uso: node tests/tap-game.mjs   (OBI_CHROMIUM=/ruta/a/chrome para usar un navegador ya instalado)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const www = join(dirname(fileURLToPath(import.meta.url)), '..', 'www');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg' };
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try { const body = await readFile(join(www, p === '/' ? 'index.html' : p)); res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); }
}).listen(0);
const BASE = process.env.OBI_URL || `http://localhost:${server.address().port}/index.html`;
const exe = process.env.OBI_CHROMIUM || undefined;
const b = await chromium.launch({ executablePath: exe, args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
let fails = 0; let games = 0;
const errs = [];
const bad = (msg) => { fails++; console.log('  ✗', msg); };

// 0.2.4.14: ninguna pantalla debe mostrar "[object Object]", "undefined" o "NaN" (con y sin cejilla, en ES y EN)
for (const st of [{ lang: 'es' }, { lang: 'en' }, { lang: 'es', capo: 3, capoView: 'shape' }, { lang: 'es', capo: 5, capoView: 'real' }]) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on('pageerror', (e) => errs.push(`pantallas ${JSON.stringify(st)}: ${e.message}`));
  await p.goto(BASE);
  await p.evaluate((c) => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false, ...c })), st);
  await p.reload(); await p.waitForTimeout(600);
  for (const tab of ['scales', 'chords', 'practice', 'circles', 'tuner', 'metro', 'settings']) {
    await p.evaluate((tb) => OBI.go(tb), tab); await p.waitForTimeout(250);
    const hits = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => !e.children.length && /\[object Object\]|\bundefined\b|\bNaN\b/.test(`${e.textContent} ${e.getAttribute('aria-label') || ''} ${e.title || ''}`)).map((e) => e.outerHTML.slice(0, 120)));
    if (hits.length) bad(`${tab} ${JSON.stringify(st)}: texto roto → ${hits.join(' | ')}`);
  }
  await p.close();
}
console.log(fails ? '' : '  ✓ pantallas sin textos rotos (ES, EN, con y sin capotraste)');
// 0.2.6.2: auditoría musical en pantalla (notación americana para leer las letras): círculos y Progresiones en las 12 tonalidades
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on('pageerror', (e) => errs.push(`auditoría: ${e.message}`));
  await p.goto(BASE); await p.evaluate(() => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false, notation: 'us' }))); await p.reload(); await p.waitForTimeout(500);
  const L = 'CDEFGAB';
  const parse = (txt) => { const m = txt.trim().match(/^([A-G])((?:𝄪|𝄫|♯|♭|#|b)*)/); if (!m) return null; const acc = [...m[2]].reduce((a, c) => a + (c === '♯' || c === '#' ? 1 : c === '♭' || c === 'b' ? -1 : c === '𝄪' ? 2 : c === '𝄫' ? -2 : 0), 0); return { L: m[1], pc: ([0, 2, 4, 5, 7, 9, 11][L.indexOf(m[1])] + acc + 120) % 12 }; };
  let checks = 0;
  for (let k = 0; k < 12; k++) {
    // Quintas: los 6 acordes de la ventana con la letra de su grado
    await p.evaluate((kk) => { OBI.S.circle.tab = 'fifths'; OBI.S.circle.key = kk; OBI.go('circles'); }, k); await p.waitForTimeout(60);
    const five = await p.evaluate(() => [...document.querySelectorAll('.circle .cseg[class*="fn-"]')].map((g) => ({ txt: g.querySelector('text').textContent, deg: (g.getAttribute('aria-label').match(/\((\w+°?),/) || [])[1] })));
    const tonic = parse(await p.$eval('.cbig', (e) => e.textContent));
    const DEG = { I: [1, 0], ii: [2, 2], iii: [3, 4], IV: [4, 5], V: [5, 7], vi: [6, 9], 'vii°': [7, 11] };
    five.forEach(({ txt, deg }) => { checks++; const n = parse(txt); const [num, semi] = DEG[deg] || []; if (!n || n.L !== L[(L.indexOf(tonic.L) + num - 1) % 7] || n.pc !== (tonic.pc + semi) % 12) bad(`quintas en ${tonic.L}: ${deg} se escribe "${txt}"`); });
    if (five.length !== 6) bad(`quintas: la ventana tiene ${five.length} acordes`);
    // Terceras: los 7 acordes del arco con la letra de su grado
    await p.evaluate((kk) => { OBI.S.circle.tab = 'thirds'; OBI.S.circle.key = kk; OBI.S.circle.sel3 = 2 * kk; OBI.go('circles'); }, k); await p.waitForTimeout(60);
    const three = await p.evaluate(() => [...document.querySelectorAll('.tw .cseg[class*="fn-"]')].map((g) => ({ txt: g.querySelector('text').textContent, deg: (g.getAttribute('aria-label').match(/\((\w+°?),/) || [])[1] })));
    if (three.length !== 7) bad(`terceras: el arco de la tonalidad tiene ${three.length} acordes`);
    three.forEach(({ txt, deg }) => { checks++; const n = parse(txt); const [num, semi] = DEG[deg] || []; if (!n || n.L !== L[(L.indexOf(tonic.L) + num - 1) % 7] || n.pc !== (tonic.pc + semi) % 12) bad(`terceras en ${tonic.L}: ${deg} se escribe "${txt}"`); if (deg === 'vii°' && !txt.includes('°')) bad(`terceras: el vii° no se escribe disminuido (${txt})`); });
    // Progresiones: cada ficha en mayor y en menor
    for (const mode of ['maj', 'min']) {
      await p.evaluate(([kk, md]) => { OBI.S.circle.tab = 'prog'; OBI.S.circle.key = kk; OBI.S.prog.mode = md; OBI.go('circles'); }, [k, mode]); await p.waitForTimeout(60);
      const sel = await p.$eval('#pg-key', (e) => e.options[e.selectedIndex].textContent);
      const ton = parse(sel);
      const chips = await p.$$eval('.pg-pal:not(.sims) .pg-chip', (x) => x.map((e) => ({ txt: e.querySelector('b').textContent, d: e.dataset.d })));
      const RN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7 };
      const SEMI = { maj: { I: 0, ii: 2, iii: 4, IV: 5, V: 7, vi: 9, 'vii°': 11, V7: 7, Imaj7: 0, ii7: 2, vi7: 9, I7: 0, IV7: 5, '♭VII': 10, iv: 5 }, min: { i: 0, 'ii°': 2, '♭III': 3, iv: 5, v: 7, '♭VI': 8, '♭VII': 10, V: 7, V7: 7, i7: 0, iv7: 5 } }[mode];
      chips.forEach(({ txt, d }) => { checks++; const n = parse(txt); const num = RN[(d.match(/[ivIV]+/) || ['i'])[0].toLowerCase()]; if (!n || n.L !== L[(L.indexOf(ton.L) + num - 1) % 7] || n.pc !== (ton.pc + SEMI[d]) % 12) bad(`progresiones en ${sel}: ${d} se escribe "${txt}"`); });
    }
  }
  // Acordes: título y notas de tipos con alteraciones (Do°, Do°7, Do7♭9) en notación americana
  for (const [root, type, want] of [[0, 'dim', 'C · Eb · Gb'], [0, 'dim7', 'C · Eb · Gb · Bbb'], [0, '7b9', 'C · E · G · Bb · Db'], [6, 'maj', 'F# · A# · C#'], [1, 'maj', 'Db · F · Ab']]) {
    await p.evaluate(([r, ty]) => { Object.assign(OBI.S.chord, { mode: 'ref', root: r, type: ty, bass: 'root' }); OBI.go('chords'); }, [root, type]); await p.waitForTimeout(80);
    const got = await p.$$eval('#ch-info .notes-line .note-pill b', (x) => x.map((e) => e.textContent).join(' · '));
    const norm = (s2) => s2.replace(/♯/g, '#').replace(/♭/g, 'b').replace(/𝄫/g, 'bb');
    checks++; if (norm(got) !== want) bad(`acordes: ${type} en ${root} muestra ${got} (debería ser ${want})`);
  }
  await p.close();
  console.log(`  ✓ auditoría en pantalla: ${checks} nombres revisados en Quintas, Terceras, Progresiones y Acordes`);
}
// 0.2.7: unir posiciones (3NPS y CAGED): colores por posición, puente, recorridos y la última se une con la anterior
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on('pageerror', (e) => errs.push(`unir posiciones: ${e.message}`));
  await p.goto(BASE); await p.evaluate(() => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false, scale: { root: 9, id: 'aeolian', sys: '3nps', pos: 0, join: true, route: 'updown', view: 'notes', over: 'none', dir: 'updown' } }))); await p.reload(); await p.waitForTimeout(500);
  await p.evaluate(() => OBI.go('scales')); await p.waitForTimeout(400);
  const st = await p.evaluate(() => ({ a: document.querySelectorAll('#sc-board .mk.ja').length, b: document.querySelectorAll('#sc-board .mk.jb').length, ab: document.querySelectorAll('#sc-board .mk.jab').length, lbl: document.querySelector('#pg-lbl').textContent }));
  if (!st.a || !st.b || !st.ab || !/1 → .*2/.test(st.lbl)) bad(`unir posiciones: ${JSON.stringify(st)}`);
  // recorrido: subir por la 1 y bajar por la 2 (todas las notas suenan dentro de sus posiciones y sin repetir altura seguida)
  await p.evaluate(() => { OBI.S.metro.bpm = 200; document.querySelector('#sc-play').click(); }); await p.waitForTimeout(1800);
  if (!(await p.evaluate(() => OBI_AUDIO.Seq.playing && !!document.querySelector('#sc-board .mk.on.ja, #sc-board .mk.on.jab')))) bad('unir posiciones: el recorrido no suena o no marca la posición');
  await p.evaluate(() => document.querySelector('#sc-play').click()); await p.waitForTimeout(150);
  // la última posición se une con la anterior
  await p.evaluate(() => { const n = document.querySelector('#sc-pos').options.length - 2; OBI.S.scale.pos = n; OBI.go('scales'); }); await p.waitForTimeout(300);
  const last = await p.evaluate(() => ({ lbl: document.querySelector('#pg-lbl').textContent, n: document.querySelector('#sc-pos').options.length - 1 }));
  if (!new RegExp(`${last.n - 1}.*${last.n}`).test(last.lbl)) bad(`unir posiciones: la última no se une con la anterior (${last.lbl})`);
  // diagonal y CAGED
  await p.evaluate(() => { Object.assign(OBI.S.scale, { sys: 'caged', pos: 1, route: 'diag', root: 7, id: 'ionian' }); OBI.go('scales'); }); await p.waitForTimeout(300);
  const cg = await p.evaluate(() => ({ ab: document.querySelectorAll('#sc-board .mk.jab').length, hint: document.querySelector('#sc-route-hint').textContent }));
  if (!cg.ab || !cg.hint) bad(`unir posiciones: CAGED en diagonal ${JSON.stringify(cg)}`);
  await p.evaluate(() => document.querySelector('#sc-play').click()); await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('#sc-play').click());
  // con "Todo el mástil" no se puede unir
  await p.evaluate(() => { OBI.S.scale.sys = 'all'; OBI.S.scale.pos = -1; OBI.go('scales'); }); await p.waitForTimeout(200);
  if (!(await p.evaluate(() => document.querySelector('#sc-join').disabled && !document.querySelector('#sc-board .mk.ja')))) bad('unir posiciones: con todo el mástil no debería poder unirse');
  await p.close();
  console.log('  ✓ unir posiciones (3NPS y CAGED, puente, subir y bajar, diagonal, última con la anterior)');
}
// 0.2.6.1: manual (enlaces internos válidos, búsqueda sin tildes, Ir a la pantalla)
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on('pageerror', (e) => errs.push(`manual: ${e.message}`));
  await p.goto(BASE); await p.evaluate(() => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false }))); await p.reload(); await p.waitForTimeout(500);
  await p.evaluate(() => OBI.go('settings')); await p.waitForTimeout(300);
  await p.click('[data-open-manual]'); await p.waitForTimeout(800);
  const chk = await p.evaluate(() => {
    const ids = new Set([...document.querySelectorAll('.m-topic, .m-sec')].map((e) => e.id.slice(2)));
    const broken = [...document.querySelectorAll('.m-topic [data-mlink]')].map((a) => a.dataset.mlink).filter((id) => !ids.has(id));
    const routes = [...document.querySelectorAll('[data-mgo]')].map((b) => b.dataset.mgo);
    const okRoutes = /^(scales|chords(:det)?|circles:(fifths|thirds|prog)|practice(:(int|ear|read|pocket))?|tuner|metro(:rec)?|settings)$/;
    return { topics: document.querySelectorAll('.m-topic').length, broken, badRoutes: routes.filter((r) => !okRoutes.test(r)), raw: /\*\*|\]\(#|\{#/.test(document.querySelector('#m-body').textContent) };
  });
  if (chk.topics < 50 || chk.broken.length || chk.badRoutes.length || chk.raw) bad(`manual: ${JSON.stringify(chk)}`);
  await p.fill('#m-q', 'cancion baquetas'); await p.waitForTimeout(300);
  if (!(await p.$('.m-results a[data-mlink="cuenta-inicial"]'))) bad('manual: la búsqueda sin tildes no encuentra "cuenta inicial"');
  await p.fill('#m-q', 'capo'); await p.waitForTimeout(300);
  const first = await p.$eval('.m-results a', (a) => a.dataset.mlink).catch(() => null);
  if (first !== 'capotraste') bad(`manual: "capo" debería mostrar primero Capotraste y mostró ${first}`);
  await p.click('.m-results a'); await p.waitForTimeout(500);
  if (!(await p.$('#m-capotraste'))) bad('manual: el resultado no lleva al tema');
  await p.click('#m-progresiones [data-mgo]'); await p.waitForTimeout(500);
  if (!(await p.evaluate(() => OBI.S.tab === 'circles' && OBI.S.circle.tab === 'prog' && !document.querySelector('.manual-modal')))) bad('manual: "Ir a la pantalla" no abre Progresiones');
  await p.close();
  console.log(`  ✓ manual (${chk.topics} temas, enlaces internos y rutas válidas, búsqueda sin tildes, Ir a la pantalla)`);
}
// 0.2.6: ritmos de batería y grabar práctica
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on('pageerror', (e) => errs.push(`ritmos: ${e.message}`));
  await p.goto(BASE); await p.evaluate(() => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false }))); await p.reload(); await p.waitForTimeout(500);
  const shape = await p.evaluate(() => OBI_AUDIO.RHYTHMS.map((r) => { const n = r.beats * r.sub; const badLane = Object.entries(r.p).filter(([, str]) => str.split('|').some((x) => x.length !== n) || str.split('|').length !== (r.bars || 1)).map(([v]) => v); return { id: r.id, badLane, ev: OBI_AUDIO.rhythmEvents(r, 0).length }; }));
  if (shape.length !== 16) bad(`ritmos: se esperaban 16 y hay ${shape.length}`);
  shape.forEach((r) => { if (r.badLane.length) bad(`ritmos: ${r.id} tiene pistas de largo incorrecto (${r.badLane})`); if (!r.ev) bad(`ritmos: ${r.id} no tiene golpes`); });
  await p.evaluate(() => OBI.go('metro')); await p.waitForTimeout(300);
  for (const id of ['rock', 'waltz', 'salsa', 'reggae']) {
    await p.click('#mt-rhychip'); await p.waitForTimeout(200);
    await p.click(`.rhy-btn[data-rhy="${id}"]`); await p.waitForTimeout(120);
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    const st = await p.evaluate(() => ({ rh: OBI.S.metro.rhythm, bpm: OBI.S.metro.bpm, cols: document.querySelectorAll('#mt-grid .mcol').length, hidden: document.querySelector('#mt-sigchip').hidden }));
    const want = await p.evaluate((i) => OBI_AUDIO.RHYTHMS.find((r) => r.id === i), id);
    if (st.rh !== id || st.bpm !== want.bpm || st.cols !== want.beats || !st.hidden) bad(`metrónomo: elegir ${id} dio ${JSON.stringify(st)}`);
    await p.click('#mt-go'); await p.waitForTimeout(900);
    if (!(await p.evaluate(() => OBI_AUDIO.Metro.running && !!document.querySelector('#mt-grid .mcell.on')))) bad(`metrónomo: ${id} no suena o no marca el tiempo`);
    await p.click('#mt-go'); await p.waitForTimeout(150);
  }
  await p.click('#mt-rhychip'); await p.waitForTimeout(200); await p.click('.rhy-btn[data-rhy=""]'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  if (await p.evaluate(() => OBI.S.metro.rhythm !== '' || document.querySelector('#mt-sigchip').hidden || OBI_AUDIO.Metro.rhythm)) bad('metrónomo: volver a Clic no restaura el metrónomo clásico');
  // 0.2.6.1: búfer de 1 s. Con el teléfono congelado 700 ms (a 300 BPM con semicorcheas y con doble bombo), no se omite ningún golpe
  for (const [rh, bpm, sub] of [['', 300, 's'], ['metal', 200, 'q']]) {
    await p.evaluate(([r, b, sb]) => { Object.assign(OBI.S.metro, { rhythm: r, bpm: b, sub: sb }); OBI.applyMetro(OBI.S.metro); OBI_AUDIO.Metro.start(); }, [rh, bpm, sub]);
    await p.waitForTimeout(400);
    await p.evaluate(() => { const t0 = performance.now(); while (performance.now() - t0 < 700) { /* congelado */ } });
    await p.waitForTimeout(1500);
    const sk = await p.evaluate(() => { const n = OBI_AUDIO.Metro._run.skipped || 0; OBI_AUDIO.Metro.stop(); return n; });
    if (sk) bad(`metrónomo: se omitieron ${sk} golpes con el teléfono congelado (${rh || 'clic'} ${bpm} BPM)`);
  }
  await p.evaluate(() => { Object.assign(OBI.S.metro, { rhythm: '', bpm: 80, sub: 'q' }); OBI.applyMetro(OBI.S.metro); });
  await p.evaluate(() => OBI.go('metro')); await p.waitForTimeout(300);
  // 0.2.6.1: cuenta inicial y cambios al compás siguiente
  await p.evaluate(() => { OBI.S.metro.bpm = 120; OBI.applyMetro(OBI.S.metro); });
  await p.click('#mt-count-chip'); await p.click('#mt-go'); await p.waitForTimeout(250);
  if (!(await p.evaluate(() => /^[1-4]$/.test((document.querySelector('#mt-grid .mcell.cnt') || {}).textContent || '')))) bad('metrónomo: no muestra la cuenta inicial');
  await p.waitForTimeout(2600);
  const before = await p.evaluate(() => OBI_AUDIO.Metro._run.cur.bar);
  await p.click('#mt-grid .mcell[data-b="3"][data-s="0"]'); await p.waitForTimeout(30);
  const nx = await p.evaluate((bb) => { const r = OBI_AUDIO.Metro._run; const q = r.queue; return { pend: !!document.querySelector('.mcell.pend'), keepsCur: q.filter((e) => e.bar === bb && e.b === 3 && e.s === 0).every((e) => e.kind === 'beat'), nextAcc: r.bar > bb + 1 ? true : q.some((e) => e.bar > bb && e.b === 3 && e.s === 0 && e.kind === 'accent') || r.bar === bb + 1 }; }, before);
  if (!nx.pend || !nx.keepsCur) bad(`metrónomo: el cambio no espera al compás siguiente ${JSON.stringify(nx)}`);
  await p.waitForTimeout(2200);
  if (await p.$('.mcell.pend')) bad('metrónomo: la marca de cambio pendiente no se quita en el compás siguiente');
  const accNow = await p.evaluate(() => OBI_AUDIO.Metro.barEvents(0).find((e) => e.b === 3 && e.s === 0).kind);
  if (accNow !== 'accent') bad('metrónomo: el acento nuevo no quedó aplicado');
  await p.click('#mt-go'); await p.click('#mt-count-chip'); await p.waitForTimeout(150);
  // grabar con micrófono simulado: graba ~1,5 s, guarda la toma y la borra
  await p.click('#mt-rec [data-rec-go]'); await p.waitForTimeout(1600);
  if (!(await p.evaluate(() => OBI_AUDIO.Metro.running && !!document.querySelector('#rec-pill:not([hidden])')))) bad('grabar: no arrancó el metrónomo o no aparece la píldora');
  await p.click('#mt-rec [data-rec-go]'); await p.waitForTimeout(800);
  const takes = await p.$$eval('.take', (x) => x.length);
  if (takes !== 1) bad(`grabar: se esperaba 1 toma y hay ${takes}`);
  await p.click('[data-tdel]'); await p.waitForTimeout(150); await p.click('[data-tdel]'); await p.waitForTimeout(300);
  if (await p.$$eval('.take', (x) => x.length)) bad('grabar: no se borró la toma');
  await p.click('#mt-go'); await p.waitForTimeout(100);
  // grabar desde Escalas, seguir grabando al cambiar de pestaña y detener desde la píldora
  await p.evaluate(() => OBI.go('scales')); await p.waitForTimeout(300);
  await p.click('[data-rec-open="scales"]'); await p.waitForTimeout(300);
  await p.click('.modal [data-rec-go]'); await p.waitForTimeout(700);
  await p.evaluate(() => OBI.go('chords')); await p.waitForTimeout(500);
  if (!(await p.$('#rec-pill:not([hidden])'))) bad('grabar: la píldora desaparece al cambiar de pestaña');
  await p.click('.rec-pill-stop'); await p.waitForTimeout(800);
  await p.evaluate(() => OBI.go('scales')); await p.waitForTimeout(300);
  await p.click('[data-rec-open="scales"]'); await p.waitForTimeout(500);
  if ((await p.$$eval('.modal .take', (x) => x.length)) !== 1) bad('grabar: la toma de Escalas no aparece en su sección');
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  // toma de Progresiones que guarda la progresión y la vuelve a abrir
  await p.evaluate(() => { OBI.S.circle.tab = 'prog'; OBI.go('circles'); }); await p.waitForTimeout(300);
  await p.click('[data-tpl="andaluza"]'); await p.waitForTimeout(150);
  const barsA = await p.evaluate(() => JSON.stringify(OBI.S.prog.bars));
  await p.click('[data-rec-open="circles"]'); await p.waitForTimeout(300);
  await p.click('.modal [data-rec-go]'); await p.waitForTimeout(800); await p.click('.rec-pill-stop'); await p.waitForTimeout(800);
  await p.click('[data-tpl="pop"]'); await p.waitForTimeout(150);
  await p.click('[data-rec-open="circles"]'); await p.waitForTimeout(500);
  await p.click('.modal [data-topen]'); await p.waitForTimeout(500);
  if (await p.evaluate(() => JSON.stringify(OBI.S.prog.bars)) !== barsA) bad('grabar: "Abrir progresión" no recupera la progresión de la toma');
  // Progresiones con batería
  await p.evaluate(() => { OBI.S.circle.tab = 'prog'; OBI.go('circles'); }); await p.waitForTimeout(300);
  await p.selectOption('#pg-drum', 'cumbia'); await p.click('#pg-go'); await p.waitForTimeout(1200);
  if (!(await p.evaluate(() => OBI_AUDIO.Prog.playing && OBI.S.prog.drum === 'cumbia'))) bad('progresiones: no suena con batería');
  if (await p.$('#pg-drum option[value="waltz"]')) bad('progresiones: ofrece un ritmo de 3 tiempos en compás de 4');
  await p.click('#pg-go'); await p.waitForTimeout(150);
  await p.close();
  console.log('  ✓ ritmos de batería (16, en Metrónomo y Progresiones) y grabar práctica (grabar, guardar, borrar)');
}
// 0.2.5: Progresiones y círculo que gira
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on('pageerror', (e) => errs.push(`progresiones: ${e.message}`));
  await p.goto(BASE); await p.evaluate(() => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false }))); await p.reload(); await p.waitForTimeout(500);
  await p.evaluate(() => OBI.go('circles')); await p.waitForTimeout(300);
  for (let k = 0; k < 12; k++) { await p.click(`.cseg[data-k="${k}"]`); await p.waitForTimeout(60); const ok = await p.evaluate((kk) => OBI.S.circle.key === kk && document.querySelectorAll('.cseg.fn-rest').length === 3 && document.querySelectorAll('.cseg.fn-away').length === 2 && document.querySelectorAll('.cseg.fn-tense').length === 1, k); if (!ok) bad(`círculo: la ventana no marca bien la tonalidad ${k}`); }
  await p.click('[data-rot="1"]'); await p.waitForTimeout(100);
  if (await p.evaluate(() => OBI.S.circle.key) !== 0) bad('círculo: ↻ no gira a la tonalidad siguiente');
  // 0.2.5.1: Terceras que giran (misma ventana por función) y acordes parecidos
  await p.evaluate(() => { OBI.S.circle.tab = 'thirds'; OBI.go('circles'); }); await p.waitForTimeout(300);
  for (let k = 0; k < 12; k++) { await p.click('[data-rot="1"]'); await p.waitForTimeout(60); const ok = await p.evaluate(() => document.querySelectorAll('.tw .cseg').length === 24 && document.querySelectorAll('.tw .cseg.fn-rest').length === 3 && document.querySelectorAll('.tw .cseg.fn-away').length === 2 && document.querySelectorAll('.tw .cseg.fn-tense').length === 2); if (!ok) bad(`terceras: el arco no marca bien la tonalidad ${k}`); }
  await p.click('.tw .cseg[data-s="5"]'); await p.waitForTimeout(100);
  if (!(await p.evaluate(() => OBI.S.circle.sel3 === 5 && document.querySelectorAll('.tw .cseg.nb').length === 2 && document.querySelectorAll('.ter-sim').length === 2))) bad('terceras: tocar un acorde no marca sus acordes parecidos');
  await p.click('.ter-sim'); await p.waitForTimeout(100);
  if (await p.evaluate(() => OBI.S.circle.sel3) !== 4) bad('terceras: el acorde parecido no se selecciona');
  await p.evaluate(() => { OBI.S.circle.tab = 'prog'; OBI.go('circles'); }); await p.waitForTimeout(300);
  for (const tp of ['pop', 'blues', 'canon', 'andaluza', 'metal']) {
    await p.click(`[data-tpl="${tp}"]`); await p.waitForTimeout(120);
    const n = await p.$$eval('.pg-cell:not(.hold)', (x) => x.length); if (!n) bad(`progresiones: la plantilla ${tp} no cargó acordes`);
  }
  await p.click('#pg-go'); await p.waitForTimeout(1500);
  if (!(await p.evaluate(() => OBI_AUDIO.Prog.playing))) bad('progresiones: no empezó a sonar');
  if (!(await p.$('.pg-cell.now'))) bad('progresiones: no marca la casilla que suena');
  await p.click('#pg-go'); await p.waitForTimeout(200);
  if (await p.evaluate(() => OBI_AUDIO.Prog.playing)) bad('progresiones: no se detuvo');
  await p.click('#pg-clear'); await p.click('.pg-chip[data-d="i"]'); await p.click('.pg-chip[data-d="V7"]');
  const bars = await p.evaluate(() => OBI.S.prog.bars.flat().filter(Boolean));
  if (bars.join(',') !== 'i,V7') bad(`progresiones: agregar acordes dio ${bars}`);
  await p.click('.pg-cell.fn-rest'); await p.waitForTimeout(150);
  const sims = await p.$$eval('.pg-sim', (x) => x.map((e) => e.dataset.pick).join(','));
  if (sims !== '♭VI,♭III') bad(`progresiones: acordes parecidos de i dieron "${sims}"`);
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  await p.click('#pg-save'); await p.waitForTimeout(100);
  if (!(await p.evaluate(() => OBI.S.prog.saved.length))) bad('progresiones: no se guardó');
  await p.close();
  console.log('  ✓ círculo que gira (12 tonalidades) y progresiones (plantillas, tocar, detener, agregar, guardar)');
}

const SETS = [];
const tunings = [['std6', 6], ['std7', 7], ['std8', 8], ['std4b', 4], ['std5b', 5]];
const views = [[844, 390, 'horizontal'], [390, 844, 'vertical (girado)'], [1180, 820, 'tableta']];
for (const [tid, n] of tunings) {
  const low = n; const all = Array.from({ length: n }, (_, i) => i + 1);
  SETS.push({ tid, n, strs: [low], from: 0, to: 5, nat: true, ask: 'string', mode: 'free' });
  SETS.push({ tid, n, strs: [low, low - 1], from: 0, to: 12, nat: false, ask: 'any', mode: 'free', hideOpen: true });
  SETS.push({ tid, n, strs: all, from: 5, to: 12, nat: true, ask: 'string', mode: 'sudden', lefty: true });
  SETS.push({ tid, n, strs: all, from: 12, to: 15, nat: false, ask: 'any', mode: '30' });
}
SETS.push({ tid: 'std6', n: 6, strs: [1], from: 0, to: 0, nat: false, ask: 'string', mode: 'free' }); // un solo traste
SETS.push({ tid: 'std6', n: 6, strs: [3], from: 1, to: 1, nat: true, ask: 'string', mode: 'free' }); // Sol♯: sin naturales → aviso
SETS.push({ tid: 'std6', n: 6, strs: [6, 1], from: 0, to: 24, nat: false, ask: 'string', mode: '60', frets: 24 });
SETS.push({ tid: 'std6', n: 6, strs: [6], from: 0, to: 5, nat: true, ask: 'string', mode: '120', lowTop: true });

for (const cfg of SETS) {
  for (const [vw, vh, vname] of views) {
    if (vname === 'tableta' && cfg.mode !== 'free') continue;
    const theme = ['amp', 'paper', 'celeste', 'hcDark', 'bit8'][games % 5];
    const p = await b.newPage({ viewport: { width: vw, height: vh } });
    p.on('pageerror', (e) => errs.push(`${cfg.tid} ${cfg.mode} ${vname}: ${e.message}`));
    await p.clock.install();
    await p.goto(BASE);
    await p.evaluate((c) => { localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, lang: 'es', theme: c.theme, inst: /b$/.test(c.tid) ? 'bass' : 'guitar', tuningId: c.tid, frets: c.frets || 22, lefty: !!c.lefty, lowTop: !!c.lowTop, realSound: false, pr: { tab: 'read', rd: { mode: 'tap' }, tap: { strs: c.strs, from: c.from, to: c.to, nat: c.nat, ask: c.ask, mode: c.mode, hideOpen: !!c.hideOpen, sound: true, sfx: true } } })); }, { ...cfg, theme });
    await p.reload(); await p.clock.runFor(1200);
    await p.evaluate(() => OBI.go('practice')); await p.clock.runFor(300);
    const label = `${cfg.tid} cuerdas[${cfg.strs.join(',')}] ${cfg.from}–${cfg.to} ${cfg.nat ? 'nat' : 'todas'} ${cfg.ask} ${cfg.mode} · ${vname} · ${theme}`;
    games++;
    const go = await p.$('#tap-go');
    if (!go) { bad(`${label}: no aparece el botón Jugar`); await p.close(); continue; }
    await go.click(); await p.clock.runFor(1500);
    const open = await p.$('.tap-game');
    if (cfg.strs.length === 1 && cfg.from === 1 && cfg.to === 1 && cfg.nat) {
      if (open) bad(`${label}: debía avisar que no hay notas`); else console.log('  ✓', label, '→ aviso sin notas');
      await p.close(); continue;
    }
    if (!open) { bad(`${label}: no se abrió el juego`); await p.close(); continue; }
    const size = () => p.$eval('.tap-game .tg-board svg', (s) => { const r = s.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
    const state = () => p.evaluate(() => {
      const hits = [...document.querySelectorAll('.tap-game .fb-hit')].map((h) => ({ s: +h.dataset.s, f: +h.dataset.f }));
      return { note: document.querySelector('.tg-note').textContent, where: document.querySelector('.tg-where').textContent, hits, marks: document.querySelectorAll('.tg-marks i.ok, .tg-marks i.bad').length, over: !document.querySelector('.tg-marks i.now') };
    });
    const tun = await p.evaluate(() => OBI_MUSIC.tuningById(OBI.S.tuningId).notes.slice());
    const pcName = (pc) => p.evaluate((x) => OBI_MUSIC.show(OBI_MUSIC.nameOf(x)), pc);
    const s0 = await size();
    let st = await state();
    // solo se puede tocar donde corresponde
    const okStr = st.hits.every((h) => cfg.strs.includes(h.s) && h.f >= cfg.from && h.f <= Math.min(cfg.to, cfg.frets || 22));
    if (!okStr) bad(`${label}: hay zonas tocables fuera de las cuerdas o trastes elegidos`);
    let plays = 0; let okN = 0; let badN = 0;
    const plan = cfg.mode === 'sudden' ? ['ok', 'ok', 'ok', 'bad'] : ['ok', 'bad', 'ok', 'bad', 'ok', 'ok', 'bad', 'ok'];
    for (const want of plan) {
      st = await state(); if (st.over) break;
      const sReq = /^(\d)\.ª/.exec(st.where); const sNum = sReq ? +sReq[1] : null;
      const names = {}; for (const h of st.hits) { const pc = ((tun[h.s - 1] + h.f) % 12 + 12) % 12; names[`${h.s}-${h.f}`] = await pcName(pc); }
      const right = st.hits.filter((h) => names[`${h.s}-${h.f}`] === st.note && (!sNum || h.s === sNum));
      const wrong = st.hits.filter((h) => !(names[`${h.s}-${h.f}`] === st.note && (!sNum || h.s === sNum)));
      if (!right.length) { bad(`${label}: la nota pedida (${st.note}, ${st.where}) no está en la zona tocable`); break; }
      const pick = want === 'ok' || !wrong.length ? right[0] : wrong[Math.floor(wrong.length / 2)];
      const el = await p.$(`.tap-game .fb-hit[data-s="${pick.s}"][data-f="${pick.f}"]`);
      const bx = await el.boundingBox();
      await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2);
      plays++; if (want === 'ok' || !wrong.length) okN++; else badN++;
      await p.clock.runFor(150);
      const s1 = await size();
      if (Math.abs(s1[0] - s0[0]) > 1 || Math.abs(s1[1] - s0[1]) > 1) bad(`${label}: el mástil cambió de tamaño tras ${want === 'ok' ? 'acertar' : 'fallar'} (${s0} → ${s1})`);
      await p.clock.runFor(1000);
      const s2 = await p.$('.tap-game .tg-board svg') ? await size() : s0;
      if (!(await p.$('.tg-sum')) && (Math.abs(s2[0] - s0[0]) > 1 || Math.abs(s2[1] - s0[1]) > 1)) bad(`${label}: el mástil cambió de tamaño en la pregunta siguiente (${s0} → ${s2})`);
    }
    st = await p.$('.tg-sum') ? null : await state();
    if (st && st.marks !== Math.min(6, plays)) bad(`${label}: la fila de marcas muestra ${st.marks}, esperaba ${Math.min(6, plays)}`);
    if (cfg.mode === 'sudden') { if (!(await p.$('.tg-sum'))) bad(`${label}: Hasta fallar no terminó en la primera falla`); }
    else if (/^\d+$/.test(cfg.mode)) {
      await p.clock.runFor(+cfg.mode * 1000 + 500);
      if (!(await p.$('.tg-sum'))) bad(`${label}: el modo con reloj no terminó solo`);
      const rec = await p.evaluate(() => Object.values(OBI.S.pr.tapRec));
      if (!rec.length) bad(`${label}: no guardó el récord`);
    } else {
      await p.click('.tap-game [data-x]'); await p.clock.runFor(400);
      if (!(await p.$('.tg-sum'))) bad(`${label}: Libre no mostró el resumen al salir`);
    }
    // cerrar con Atrás (Escape) y volver a la configuración
    await p.keyboard.press('Escape'); await p.clock.runFor(400); await p.waitForTimeout(250);
    if (await p.$('.tap-game')) bad(`${label}: el juego no se cerró`);
    if (!(await p.$('#tap-go'))) bad(`${label}: no volvió a la configuración`);
    console.log(fails ? ' ' : '  ✓', label, `→ ${okN} aciertos, ${badN} fallas, mástil ${s0.join('×')} px estable`);
    await p.close();
  }
}
await b.close();
server.close();
if (errs.length) { console.log('Errores de JavaScript:'); errs.forEach((e) => console.log('  ', e)); }
console.log(`\n${games} partidas · ${fails} problemas · ${errs.length} errores JS`);
process.exit(fails || errs.length ? 1 : 0);

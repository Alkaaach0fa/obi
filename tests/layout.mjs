// Revisión de diseño (QA): en 320, 360 y 412 px de ancho y en horizontal, ES y EN, ninguna pantalla desborda
// y ningún botón corta su texto. Incluye la migración del capotraste desde versiones anteriores.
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
const out = [];
const views = [['scales'], ['chords'], ['chords', 'sim'], ['circles', 'fifths'], ['circles', 'thirds'], ['circles', 'prog'], ['practice', 'learn'], ['practice', 'prac'], ['tuner'], ['metro'], ['settings']];
for (const [w, h] of [[320, 640], [360, 780], [412, 915], [800, 360]]) for (const lang of ['es', 'en']) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', (e) => out.push(`${w} ${lang} JS ${e.message}`));
  await p.goto(BASE); await p.evaluate((lg) => localStorage.setItem('obi.v2', JSON.stringify({ v: 6, onboarded: true, realSound: false, lang: lg, capo: 4, capoView: 'real' })), lang); await p.reload(); await p.waitForTimeout(400);
  if (w === 320 && lang === 'es') { const m = await p.evaluate(() => ({ on: OBI.S.capoOn, f: OBI.S.capo })); if (!m.on || m.f !== 4) out.push(`migración capo 4 → ${JSON.stringify(m)}`); }
  for (const [tab, sub] of views) {
    await p.evaluate(([tb, sb]) => { if (tb === 'circles' && sb) OBI.S.circle.tab = sb; if (tb === 'chords') OBI.S.ch = OBI.S.ch || {}; if (tb === 'practice' && sb) OBI.S.pr.area = sb; OBI.go(tb); }, [tab, sub]); await p.waitForTimeout(250);
    if (tab === 'chords' && sub === 'sim') { const d = await p.$('[data-v="sim"]'); if (d) { await d.click(); await p.waitForTimeout(200); } }
    const r = await p.evaluate(() => {
      const W = document.documentElement.clientWidth; const bad = [];
      if (document.documentElement.scrollWidth > W + 1) bad.push(`página más ancha que la pantalla (${document.documentElement.scrollWidth} > ${W})`);
      document.querySelectorAll('main button, main .seg, main .chip, main label, main h2, main h3, main p, main .capo-ctl, main select, main output').forEach((el) => {
        if (!el.offsetParent || el.closest('.carousel, .chip-scroll, .board-scroll, .fb-wrap, .vgrid, .sheet-src, .wheel-wrap, svg, .scroll-x, [style*="overflow"]')) return;
        const q = el.getBoundingClientRect(); if (q.width && (q.right > W + 1 || q.left < -1)) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} "${(el.textContent || '').trim().slice(0, 30)}" se sale (${Math.round(q.left)}–${Math.round(q.right)})`);
        if (['BUTTON'].includes(el.tagName) && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') bad.push(`texto cortado en botón "${el.textContent.trim().slice(0, 30)}"`);
      });
      return bad.slice(0, 6);
    });
    r.forEach((x) => out.push(`${w}×${h} ${lang} ${tab}${sub ? '/' + sub : ''}: ${x}`));
  }
  await p.close();
}
console.log(out.length ? out.map((x) => `  ✗ ${x}`).join('\n') : '✓ Diseño: sin desbordes ni textos cortados en 320, 360, 412 px y horizontal, ES y EN');
await b.close(); server.close();
process.exit(out.length ? 1 : 0);

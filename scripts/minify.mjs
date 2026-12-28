// Minifica JS y CSS de www/ ANTES de empaquetar el APK (solo en GitHub; el repositorio queda legible).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { minify } from 'terser';
import { execFileSync } from 'node:child_process';
let before = 0; let after = 0;
for (const f of readdirSync('www/js').filter((x) => x.endsWith('.js'))) {
  const p = join('www/js', f); const src = readFileSync(p, 'utf8');
  const out = await minify(src, { compress: { passes: 2 }, mangle: true, format: { comments: false } });
  writeFileSync(p, out.code); before += src.length; after += out.code.length;
}
for (const p of ['www/sw.js']) { const src = readFileSync(p, 'utf8'); const out = await minify(src, { format: { comments: false } }); writeFileSync(p, out.code); before += src.length; after += out.code.length; }
const css = 'www/css/app.css'; const c0 = readFileSync(css, 'utf8').length;
execFileSync('npx', ['csso', css, '--output', css]);
const c1 = readFileSync(css, 'utf8').length; before += c0; after += c1;
console.log(`Minificado: ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB`);

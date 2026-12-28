// Une los módulos de src/app/ (en orden) en www/js/app.js, que es el archivo que usan la web y el APK.
// Edita siempre src/app/*.js y luego corre:  node scripts/build-app.mjs
// Con --check (lo usa `npm test` en GitHub) falla si www/js/app.js no está al día con src/app/.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src', 'app');
const parts = readdirSync(dir).filter((f) => f.endsWith('.js')).sort();
const out = parts.map((f) => readFileSync(join(dir, f), 'utf8')).join('');
const target = join(root, 'www', 'js', 'app.js');
if (process.argv.includes('--check')) {
  const cur = readFileSync(target, 'utf8');
  if (cur !== out) { console.error('www/js/app.js no coincide con src/app/: corre node scripts/build-app.mjs'); process.exit(1); }
  console.log(`app.js al día (${parts.length} módulos)`);
} else {
  writeFileSync(target, out);
  console.log(`app.js generado desde ${parts.length} módulos: ${parts.join(', ')}`);
}

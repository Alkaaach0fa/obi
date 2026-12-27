// Claves de idioma: todo lo que existe en español debe existir en inglés (y al revés). Ejecutar: node tests/i18n.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'www', 'js');
globalThis.window = globalThis; globalThis.document = { documentElement: {} };
new Function(readFileSync(join(root, 'i18n.js'), 'utf8').replace('return { t,', 'return { S, t,'))();
const { S } = globalThis.OBI_I18N;
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
const es = new Set(keys(S.es)); const en = new Set(keys(S.en));
const missEn = [...es].filter((k) => !en.has(k)); const missEs = [...en].filter((k) => !es.has(k));
// tips: máximo 3 viñetas por capa
const tipBad = Object.entries(S.es.tips).concat(Object.entries(S.en.tips)).filter(([, v]) => v.b.length > 3 || (v.a && v.a.length > 3));
console.log(`${es.size} claves ES · ${en.size} claves EN`);
if (missEn.length) console.log('  Faltan en EN:', missEn.join(', '));
if (missEs.length) console.log('  Faltan en ES:', missEs.join(', '));
if (tipBad.length) console.log('  Tips con más de 3 puntos:', tipBad.map(([k]) => k).join(', '));
const fail = missEn.length + tipBad.length;
console.log(fail ? `${fail} problemas` : '0 problemas');
if (fail) process.exit(1);

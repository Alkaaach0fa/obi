// Pruebas unitarias de voicings y ergonomía. Ejecutar: node tests/voicings.test.mjs  (o npm test)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'www', 'js');
globalThis.window = globalThis;
new Function(readFileSync(join(root, 'music.js'), 'utf8'))();
new Function(readFileSync(join(root, 'theory.js'), 'utf8'))();
const M = globalThis.OBI_MUSIC; const T = globalThis.OBI_THEORY;
const mod12 = M.mod12;
let pass = 0; let fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log('  ✓', name); } catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message); } };
const ct = (id) => M.CHORD_TYPES.find((x) => x[0] === id);
const tuningOf = (id) => M.tuningById(id).notes || M.tuningById(id).midi || M.tuningById(id).tuning;

function checkVoicing(tun, rootPc, typeId, v, bassPc) {
  const iv = ct(typeId)[3];
  const chordPcs = new Set(iv.map((x) => mod12(rootPc + x)));
  if (bassPc != null) chordPcs.add(bassPc);
  const played = v.frets.map((f, i) => ({ f, i, m: tun[i] + f })).filter((x) => x.f >= 0);
  for (const x of played) assert.ok(chordPcs.has(mod12(x.m)), `nota ajena ${x.m} en ${v.frets}`);
  const fretted = played.filter((x) => x.f > 0).map((x) => x.f);
  if (fretted.length) assert.ok(Math.max(...fretted) - Math.min(...fretted) <= 3, `span > 3 en ${v.frets}`);
  assert.ok(Math.max(0, ...v.fingers) <= 4, `más de 4 dedos en ${v.frets}`);
  const lowest = Math.min(...played.map((x) => x.m));
  assert.equal(mod12(lowest), mod12(v.bassPc), 'bassPc no coincide con la nota más grave');
  if (v.barre) for (let k = v.barre.from; k <= v.barre.to; k++) assert.ok(v.frets[k] >= v.barre.fret, `cejilla rota en ${v.frets}`);
}

console.log('Voicings y ergonomía');
const TUNS = M.TUNINGS.filter((t) => t.inst === 'guitar');
test('hay afinaciones de 6, 7 y 8 cuerdas', () => { assert.ok([6, 7, 8].every((n) => TUNS.some((t) => t.strings === n))); });

const tunMidi = (t) => t.midi || t.notes;
test('formas abiertas clásicas aparecen en afinación estándar', () => {
  const std = tunMidi(M.TUNINGS.find((t) => t.id === 'std6'));
  const has = (rootName, type, frets) => {
    const vs = T.voicings(std, M.pc(rootName), ct(type)[3], { cat: 'all', typeId: type });
    assert.ok(vs.some((v) => v.frets.join() === frets.join()), `${rootName}${type} sin ${frets}: ${vs.slice(0, 6).map((v) => v.frets.join()).join(' | ')}`);
  };
  has('C', 'maj', [0, 1, 0, 2, 3, -1]); // x32010
  has('A', 'm', [0, 1, 2, 2, 0, -1]); // x02210
  has('E', 'maj', [0, 0, 1, 2, 2, 0]); // 022100
  has('G', 'maj', [3, 0, 0, 0, 2, 3]); // 320003
});
test('cejilla de Fa (133211) se marca como cejilla con 4 dedos', () => {
  const std = tunMidi(M.TUNINGS.find((t) => t.id === 'std6'));
  const v = T.voicings(std, M.pc('F'), ct('maj')[3], { cat: 'barre', typeId: 'maj' }).find((x) => x.frets.join() === '1,1,2,3,3,1');
  assert.ok(v, 'no aparece 133211');
  assert.deepEqual(v.barre, { fret: 1, from: 0, to: 5 });
  assert.ok(Math.max(...v.fingers) === 4);
});
test('formas imposibles se rechazan (span 5, 5 dedos, barro grave)', () => {
  const std = tunMidi(M.TUNINGS.find((t) => t.id === 'std6'));
  assert.equal(T.playability(std, [1, 1, 2, 3, 6, -1]).ok, false);
  assert.equal(T.playability(std, [5, 4, 3, 2, 1, -1]).ok, false);
  assert.equal(T.playability(std, [-1, -1, -1, -1, 0, 3]).ok, false); // Sol2 + La2: segunda mayor en el grave
  assert.equal(T.playability(std, [0, 1, 0, 2, 3, -1]).ok, true);
});
test('todas las afinaciones y cuerdas: cada voicing cumple las reglas', () => {
  const types = ['maj', 'm', '7', 'maj7', 'm7', 'm7b5', 'dim7', 'sus4', '9'];
  let n = 0;
  for (const tdef of M.TUNINGS) {
    const tun = tunMidi(tdef);
    for (const type of types) for (const r of [0, 4, 7, 9]) for (const cat of ['all', 'open', 'barre', 'triad', 'drop2', 'drop3']) {
      const vs = T.voicings(tun, r, ct(type)[3], { cat, typeId: type, frets: 15 });
      vs.forEach((v) => { checkVoicing(tun, r, type, v, null); n++; });
    }
  }
  assert.ok(n > 1000, `muy pocos voicings revisados: ${n}`);
});
test('inversiones: el bajo pedido es la nota más grave', () => {
  const std = tunMidi(M.TUNINGS.find((t) => t.id === 'std6'));
  for (const [type, bassIv, inv] of [['maj', 4, 1], ['maj', 7, 2], ['7', 10, 3]]) {
    const r = M.pc('C'); const bassPc = mod12(r + bassIv);
    const vs = T.voicings(std, r, ct(type)[3], { cat: 'all', typeId: type, bassPc });
    assert.ok(vs.length, `sin voicings para ${type}/${bassIv}`);
    vs.forEach((v) => { checkVoicing(std, r, type, v, bassPc); assert.equal(v.inv, inv); });
  }
});
test('sin bajo pedido en búsqueda libre: la nota más grave es la fundamental', () => {
  const std = tunMidi(M.TUNINGS.find((t) => t.id === 'std6'));
  T.voicings(std, M.pc('D'), ct('m7')[3], { cat: 'all', typeId: 'm7' }).forEach((v) => assert.equal(v.inv, 0));
});
test('cuerdas al aire: 0 = al aire, −1 = apagada, nunca cejilla sobre una cuerda al aire', () => {
  const std = tunMidi(M.TUNINGS.find((t) => t.id === 'std6'));
  T.voicings(std, M.pc('A'), ct('maj')[3], { cat: 'open', typeId: 'maj' }).forEach((v) => {
    assert.ok(v.frets.some((f) => f === 0));
    if (v.barre) for (let k = v.barre.from; k <= v.barre.to; k++) assert.notEqual(v.frets[k], 0);
  });
});
test('el diagrama dibuja círculos al aire, × apagadas y la cejilla', () => {
  const svg = M.chordDiagram([1, 1, 2, 3, 3, 1], ['', '', '', '', '', ''], { fingers: [1, 1, 2, 4, 3, 1], barre: { fret: 1, from: 0, to: 5 } });
  assert.ok(svg.includes('cd-barre'));
  const svg2 = M.chordDiagram([0, 1, 0, 2, 3, -1], null, {});
  assert.equal((svg2.match(/cd-open/g) || []).length, 2);
  assert.equal((svg2.match(/cd-mute/g) || []).length, 1);
});
console.log(`\n${pass} ok, ${fail} con error`);
process.exit(fail ? 1 : 0);

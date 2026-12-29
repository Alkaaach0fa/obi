// Pruebas del estabilizador del afinador y del motor de notación. Ejecutar: node tests/pitch-notation.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'www', 'js');
globalThis.window = globalThis;
new Function(readFileSync(join(root, 'music.js'), 'utf8'))();
new Function(readFileSync(join(root, 'pitchfilter.js'), 'utf8'))();
const M = globalThis.OBI_MUSIC; const P = globalThis.OBI_PITCH;
let pass = 0; let fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log('  ✓', name); } catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message); } };
// generador determinista
let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const feed = (st, n, dt, f) => { let r; let t = st._t || 0; for (let i = 0; i < n; i++) { t += dt; r = st.push({ ...f(i, t), t }); } st._t = t; return r; };

console.log('Afinador (estabilizador)');
test('sin señal → idle, nunca "afinado" en reposo', () => {
  const st = P.createStabilizer('stable');
  const r = feed(st, 30, 16, () => ({ midiF: null, rms: 0.001, clarity: 0 }));
  assert.equal(r.state, 'idle'); assert.equal(r.midiF, null);
});
test('ruido ±8 cents se reduce a < 3 cents (Estable)', () => {
  const st = P.createStabilizer('stable');
  feed(st, 40, 16, () => ({ midiF: 45 + (rnd() - 0.5) * 0.16, rms: 0.05, clarity: 0.9 }));
  let maxDev = 0;
  feed(st, 60, 16, (i) => { return { midiF: 45 + (rnd() - 0.5) * 0.16, rms: 0.05, clarity: 0.9 }; });
  for (let i = 0; i < 60; i++) { const r = feed(st, 1, 16, () => ({ midiF: 45 + (rnd() - 0.5) * 0.16, rms: 0.05, clarity: 0.9 })); maxDev = Math.max(maxDev, Math.abs(r.midiF - 45) * 100); }
  assert.ok(maxDev < 3, `desviación ${maxDev.toFixed(2)} cents`);
});
test('salto aislado (outlier) no mueve la aguja', () => {
  const st = P.createStabilizer('stable');
  feed(st, 40, 16, () => ({ midiF: 45, rms: 0.05, clarity: 0.9 }));
  const r = feed(st, 1, 16, () => ({ midiF: 52, rms: 0.05, clarity: 0.9 }));
  assert.ok(Math.abs(r.midiF - 45) < 0.05, `midi ${r.midiF}`);
});
test('armónico de octava se pliega a la fundamental', () => {
  const st = P.createStabilizer('stable');
  feed(st, 40, 16, () => ({ midiF: 45, rms: 0.05, clarity: 0.9 }));
  const r = feed(st, 3, 16, () => ({ midiF: 57.02, rms: 0.05, clarity: 0.9 }));
  assert.ok(Math.abs(r.midiF - 45) < 0.1, `midi ${r.midiF}`);
});
test('cambio real de cuerda se confirma', () => {
  const st = P.createStabilizer('agile');
  feed(st, 40, 16, () => ({ midiF: 45, rms: 0.05, clarity: 0.9 }));
  const r = feed(st, 40, 16, () => ({ midiF: 50, rms: 0.05, clarity: 0.9 }));
  assert.ok(Math.abs(r.midiF - 50) < 0.05, `midi ${r.midiF}`);
});
test('hold breve y luego idle al soltar la cuerda', () => {
  const st = P.createStabilizer('stable');
  feed(st, 40, 16, () => ({ midiF: 45, rms: 0.05, clarity: 0.9 }));
  const h = feed(st, 5, 16, () => ({ midiF: null, rms: 0.001, clarity: 0 }));
  assert.equal(h.state, 'hold');
  const i = feed(st, 40, 16, () => ({ midiF: null, rms: 0.001, clarity: 0 }));
  assert.equal(i.state, 'idle');
});
test('suavizado independiente de los FPS (30 vs 120 fps)', () => {
  const run = (dt) => { const st = P.createStabilizer('stable'); feed(st, Math.round(800 / dt), dt, () => ({ midiF: 45, rms: 0.05, clarity: 0.9 })); return feed(st, Math.round(150 / dt), dt, () => ({ midiF: 45.3, rms: 0.05, clarity: 0.9 })).midiF; };
  const a = run(33); const b = run(8);
  assert.ok(Math.abs(a - b) < 0.04, `30fps ${a.toFixed(3)} vs 120fps ${b.toFixed(3)}`);
});
test('Suave tiene más inercia que Ágil', () => {
  const run = (m) => { const st = P.createStabilizer(m); feed(st, 50, 16, () => ({ midiF: 45, rms: 0.05, clarity: 0.9 })); return feed(st, 6, 16, () => ({ midiF: 45.3, rms: 0.05, clarity: 0.9 })).midiF; };
  assert.ok(run('agile') > run('smooth'));
});

console.log('Notación');
test('auto: nombres más comunes', () => { M.setPrefs({ enh: 'auto', minFmt: 'join' }); assert.deepEqual([1, 3, 6, 8, 10].map((p) => M.nameOf(p)), ['C#', 'Eb', 'F#', 'Ab', 'Bb']); });
test('preferencia sostenidos / bemoles', () => {
  M.setPrefs({ enh: 'sharp' }); assert.equal(M.nameOf(10), 'A#');
  M.setPrefs({ enh: 'flat' }); assert.equal(M.nameOf(6), 'Gb');
});
test('tonalidades: menos alteraciones (Fa mayor, Si♭ mayor, Mi♭ menor/Re♯ menor empate)', () => {
  M.setPrefs({ enh: 'auto' });
  assert.equal(M.keyRoot(5, false), 'F'); assert.equal(M.keyRoot(10, false), 'Bb'); assert.equal(M.keyRoot(1, false), 'Db');
  assert.ok(['F#', 'Gb'].includes(M.keyRoot(6, false)) && M.keyAlt(6, false));
});
test('formato menor: Lam vs La m', () => {
  M.setNotation('lat');
  M.setPrefs({ minFmt: 'join' }); assert.equal(M.chordName('A', 'm'), `${M.show('A')}m`);
  M.setPrefs({ minFmt: 'space' }); assert.equal(M.chordName('A', 'm'), `${M.show('A')} m`);
  M.setPrefs({ minFmt: 'join', enh: 'auto' });
});
test('cada clase de altura tiene nombre canónico y vuelve a su pc', () => {
  for (const enh of ['auto', 'sharp', 'flat']) { M.setPrefs({ enh }); for (let p = 0; p < 12; p++) assert.equal(M.pc(M.nameOf(p)), p); }
  M.setPrefs({ enh: 'auto' });
});
test('modo sensible (guitarra sin amplificar): lee una señal débil que el modo normal ignora, y no lee el ruido', () => {
  const run = (sensitive, rms, clarity) => { const st = P.createStabilizer('stable', { sensitive }); let t = 0; let out;
    for (let i = 0; i < 40; i++) out = st.push({ midiF: null, rms: 0.0001, clarity: 0.1, t: t += 33 }); // silencio previo: aprende el ruido
    for (let i = 0; i < 12; i++) out = st.push({ midiF: 40.02, rms, clarity, t: t += 33 });
    return out.state; };
  assert.equal(run(false, 0.0007, 0.8), 'idle');
  assert.equal(run(true, 0.0007, 0.8), 'live');
  assert.equal(run(true, 0.0002, 0.8), 'idle');
  assert.equal(run(true, 0.0007, 0.2), 'idle');
});
console.log(`\n${pass} correctas, ${fail} fallidas`);
if (fail) process.exit(1);

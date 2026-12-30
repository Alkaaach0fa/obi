// Auditoría musical de OBI: ortografía de escalas y acordes, tonalidades, armaduras, intervalos, detector y cadena de terceras.
// Se ejecuta con `npm test`. Cada error se lista; el proceso sale con código 1 si hay alguno.
import { readFileSync } from 'node:fs';
globalThis.window = {};
new Function(readFileSync(new URL('../www/js/music.js', import.meta.url), 'utf8'))();
const M = window.OBI_MUSIC;
const errs = [];
const bad = (m) => errs.push(m);
const L = 'CDEFGAB';
const acc = (n) => (n.match(/[#b]/g) || []).length;
const letterIdx = (n) => L.indexOf(n[0]);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 1. Escalas: 103 × 12 tónicas
let nScales = 0;
for (const sc of Object.values(M.SCALES)) {
  for (let r = 0; r < 12; r++) {
    const sp = M.spellBest(r, sc.iv);
    nScales++;
    const pcs = sp.notes.map((n) => M.pc(n));
    if (!eq(pcs, sc.iv.map((v) => (r + v) % 12))) { bad(`escala ${sc.id} en ${r}: notas no suenan como la fórmula (${sp.notes})`); continue; }
    if (sp.notes.some((n) => acc(n) > 2)) bad(`escala ${sc.id} en ${sp.root}: alteración triple (${sp.notes})`);
    if (sc.iv.length === 7) {
      const li = sp.notes.map(letterIdx);
      for (let k = 0; k < 7; k++) if (li[k] !== (li[0] + k) % 7) { bad(`escala ${sc.id} en ${sp.root}: letras no consecutivas (${sp.notes})`); break; }
    }
    // la tónica elegida no debe usar dobles alteraciones si la otra grafía no las usa
    const other = [M.SHARP[r], M.FLAT[r]].find((x) => x !== sp.root);
    if (other) { const o = M.spell(other, sc.iv); if (o && !o.some((n) => acc(n) > 1) && sp.notes.some((n) => acc(n) > 1)) bad(`escala ${sc.id}: ${sp.root} usa dobles alteraciones y ${other} no`); }
  }
}
// grafías de referencia (libro de teoría)
const REF_SC = [
  ['blues', 9, 'A C D Eb E G'], ['pmin', 9, 'A C D E G'], ['pmaj', 7, 'G A B D E'], ['whole', 0, 'C D E F# G# A#'],
  ['dimHW', 0, 'C Db Eb E F# G A Bb'], ['dimWH', 0, 'C D Eb F Gb Ab A B'], ['bebopDom', 7, 'G A B C D E F F#'],
  ['bebopMaj', 0, 'C D E F G Ab A B'], ['chinese', 0, 'C E F# G B'], ['hirajoshi', 9, 'A B C E F'], ['insen', 0, 'C Db F G Bb'],
  ['phrygianDom', 4, 'E F G# A B C D'], ['harmonicMinor', 9, 'A B C D E F G#'], ['altered', 7, 'G Ab Bb Cb Db Eb F'],
  ['lydian', 5, 'F G A B C D E'], ['locrian', 11, 'B C D E F G A'], ['ionian', 6, 'F# G# A# B C# D# E#'], ['aeolian', 3, 'D# E# F# G# A# B C#'], ['aeolian', 5, 'F G Ab Bb C Db Eb'],
  ['manGong', 0, 'C Eb F Ab Bb'], ['egypt', 0, 'C D F G Bb'], ['augmented', 0, 'C Eb E G Ab B'], ['prometheus', 0, 'C D E F# A Bb'],
];
for (const [id, r, want] of REF_SC) { const got = M.spellBest(r, M.SCALES[id].iv).notes.join(' '); if (got !== want) bad(`escala ${id}: se esperaba ${want} y da ${got}`); }

// 2. Tonalidades mayores y menores: grafía, armadura y relativa
for (let i = 0; i < 12; i++) {
  const pc = (i * 7) % 12;
  const maj = M.keyRoot(pc); const notes = M.spell(maj, [0, 2, 4, 5, 7, 9, 11]);
  if (!notes || notes.some((n) => acc(n) > 1)) bad(`tonalidad ${maj} mayor: grafía con dobles alteraciones (${notes})`);
  const sig = notes.reduce((a, n) => a + (n.includes('#') ? 1 : n.includes('b') ? -1 : 0), 0);
  const ks = M.KEY_SIG[i]; const ksAdj = maj.includes('b') && ks > 0 ? ks - 12 : maj.includes('#') && ks < 0 ? ks + 12 : ks;
  if (sig !== ksAdj) bad(`tonalidad ${maj} mayor: armadura ${ksAdj} y la escala tiene ${sig}`);
  const rel = M.keyRoot((pc + 9) % 12, true);
  if (rel !== notes[5]) bad(`relativa menor de ${maj}: ${rel} (debería ser ${notes[5]})`);
}

// 3. Acordes: 37 tipos × 12 tónicas
const CD = { 0: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5, 7: 5, 8: 5, 9: 6, 10: 7, 11: 7, 13: 2, 14: 2, 15: 2, 17: 4, 18: 4, 20: 6, 21: 6 };
let nCh = 0;
for (const [id, , , iv] of M.CHORD_TYPES) {
  for (let r = 0; r < 12; r++) {
    nCh++;
    const sp = M.spellChord(r, iv, id);
    const pcs = sp.names.map((n) => M.pc(n));
    if (!eq(pcs, iv.map((v) => (r + v) % 12))) { bad(`acorde ${sp.root}${id}: notas no suenan como la fórmula (${sp.names})`); continue; }
    iv.forEach((v, k) => { const deg = id === 'dim7' && v === 9 ? 7 : CD[v]; if (letterIdx(sp.names[k]) !== (letterIdx(sp.root) + deg - 1) % 7) bad(`acorde ${sp.root}${id}: ${sp.names[k]} no es la ${deg}.ª (${sp.names})`); });
    if (sp.names.some((n) => acc(n) > 2)) bad(`acorde ${sp.root}${id}: alteración triple`);
  }
}
const REF_CH = [
  [0, 'dim', 'C Eb Gb'], [0, 'dim7', 'C Eb Gb Bbb'], [0, '7b9', 'C E G Bb Db'], [0, 'm7b5', 'C Eb Gb Bb'], [0, 'aug', 'C E G#'],
  [0, '7s9', 'C E G Bb D#'], [8, '7', 'Ab C Eb Gb'], [6, '7', 'F# A# C# E'], [1, 'maj', 'Db F Ab'], [1, 'm', 'C# E G#'],
  [11, 'dim', 'B D F'], [4, '7b5', 'E G# Bb D'], [0, '13b9', 'C E G Bb Db A'], [0, '7alt', 'C E Bb Db D# Ab'], [9, 'm6', 'A C E F#'],
  [0, '7s11', 'C E G Bb F#'], [7, 'sus4', 'G C D'], [2, 'sus2', 'D E A'], [10, 'maj7', 'Bb D F A'],
];
for (const [r, id, want] of REF_CH) { const iv = M.CHORD_TYPES.find((c) => c[0] === id)[3]; const got = M.spellChord(r, iv, id).names.join(' '); if (got !== want) bad(`acorde ${id} en ${r}: se esperaba ${want} y da ${got}`); }

// 4. Intervalos: calidad de cada distancia simple
const IVQ = [[1, 0, 'P'], [2, 1, 'm'], [2, 2, 'M'], [3, 3, 'm'], [3, 4, 'M'], [4, 5, 'P'], [4, 6, 'aug'], [5, 6, 'dim'], [5, 7, 'P'], [5, 8, 'aug'], [6, 8, 'm'], [6, 9, 'M'], [7, 10, 'm'], [7, 11, 'M'], [7, 9, 'dim'], [8, 12, 'P'], [9, 13, 'm'], [9, 14, 'M'], [10, 15, 'm'], [11, 17, 'P'], [13, 21, 'M']];
for (const [num, semi, q] of IVQ) if (M.ivQuality(num, semi) !== q) bad(`intervalo ${num}.ª de ${semi} semitonos: ${M.ivQuality(num, semi)} (debería ser ${q})`);

// 5. Detector de acordes: cada acorde en estado fundamental se reconoce (o un nombre equivalente con la misma fundamental)
let nId = 0;
for (const [id, , , iv] of M.CHORD_TYPES) {
  if (iv.length < 3 || id === '7alt') continue;
  for (const r of [0, 4, 9]) {
    nId++;
    const res = M.identifyChord(iv.map((v) => (r + v) % 12), r);
    const ok = res && res.some((x) => x.type === id && x.root === r);
    if (!ok) bad(`detector: ${id} en ${r} no se reconoce (${res && res.slice(0, 3).map((x) => `${x.root}${x.type}`).join(', ')})`);
  }
}

// 6. Cadena de terceras: cada par de vecinos comparte exactamente dos notas
const triadPcs = (n) => M.triad(n).pcs;
for (let i = 0; i < 24; i++) { const a = triadPcs(M.THIRDS[i]); const b = triadPcs(M.THIRDS[(i + 1) % 24]); const sh = a.filter((x) => b.includes(x)).length; if (sh !== 2) bad(`terceras: ${M.THIRDS[i]} y ${M.THIRDS[(i + 1) % 24]} comparten ${sh} notas`); }

if (errs.length) { console.error(`✗ Auditoría musical: ${errs.length} problemas`); errs.slice(0, 80).forEach((e) => console.error(`  - ${e}`)); process.exit(1); }
console.log(`✓ Auditoría musical: ${nScales} escalas, 24 tonalidades, ${nCh} acordes, ${IVQ.length} intervalos, ${nId} detecciones y la cadena de terceras, sin errores`);

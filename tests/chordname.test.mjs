// Auditoría del motor de nombres de acordes (Simulador, 0.3.3).
// 1) Todas las combinaciones de 3 a 6 notas con cada bajo posible: cada nombre da cuenta de todas las notas, sin repetir
//    papeles, con reglas de teoría (♯9 solo con 3.ª mayor, °7 solo sobre 3.ª menor y ♭5, etc.) y notas bien escritas por grado.
// 2) Cruce con el identificador de tipos de OBI: para cada tipo conocido, cada fundamental y cada inversión,
//    el Simulador elige la misma fundamental y el mismo tipo.
import { readFileSync } from 'node:fs';
globalThis.window = {};
new Function(readFileSync(new URL('../www/js/music.js', import.meta.url), 'utf8'))();
new Function(readFileSync(new URL('../www/js/chordname.js', import.meta.url), 'utf8'))();
const M = window.OBI_MUSIC; const C = window.OBI_CHNAME;
const errs = []; const bad = (m) => { if (errs.length < 60) errs.push(m); else errs.length++; };
const IV = { 1: 0, b3: 3, 3: 4, b5: 6, 5: 7, s5: 8, 6: 9, bb7: 9, b7: 10, 7: 11, b9: 1, 9: 2, s9: 3, 11: 5, s11: 6, b13: 8, 13: 9, sus2: 2, sus4: 5 };
const N = M.SHARP;
let combos = 0; let named = 0; let cands = 0;
for (let mask = 0; mask < 4096; mask++) {
  const set = []; for (let i = 0; i < 12; i++) if (mask & (1 << i)) set.push(i);
  if (set.length < 3 || set.length > 6) continue;
  for (const bass of set) {
    combos++;
    const res = C.name(set, bass);
    if (res.length) named++;
    for (const c of res) {
      cands++;
      const where = `${set.map((p) => N[p]).join(' ')} / ${N[bass]} → ${N[c.root]}${c.sym}`;
      // cada intervalo tiene exactamente un papel y el papel corresponde al intervalo
      const rel = set.map((p) => ((p - c.root) % 12 + 12) % 12);
      const roleOf = rel.map((x) => c.roles[x]);
      if (roleOf.some((r) => r == null)) { bad(`nota sin papel: ${where}`); continue; }
      rel.forEach((x, i) => { if (IV[roleOf[i]] !== x) bad(`papel ${roleOf[i]} no corresponde a ${x} semitonos: ${where}`); });
      if (new Set(roleOf).size !== roleOf.length) bad(`papel repetido: ${where}`);
      const a = c.a;
      if (a.tens.includes('s9') && a.third !== 'maj') bad(`♯9 sin 3.ª mayor: ${where}`);
      if (a.seventh === 'dim7' && !(a.third === 'min' && a.fifth === 'dim')) bad(`°7 mal formado: ${where}`);
      if (a.fifth === 'aug' && a.third !== 'maj') bad(`5.ª aumentada sin 3.ª mayor: ${where}`);
      if (a.six && a.seventh) bad(`sexta con séptima (debería ser 13): ${where}`);
      if (a.sus && a.third) bad(`sus con 3.ª: ${where}`);
      // todas las tensiones aparecen en el símbolo
      const T = { b9: '♭9', 9: '9', s9: '♯9', 11: '11', s11: '♯11', b13: '♭13', 13: '13' };
      // las extensiones apiladas (9, 11, 13) incluyen la 9.ª; m13 incluye también la 11.ª
      const head = (c.sym.match(/^(m|maj)?(7|9|11|13)/) || [])[2];
      const implied = new Set(); const hv = +head || 0; if (hv >= 9) implied.add('9'); if (hv === 11) implied.add('11'); if (hv === 13) implied.add('13'); if (/^m13/.test(c.sym)) implied.add('11');
      a.tens.forEach((x) => { if (!implied.has(x) && !c.sym.replace(/^(m|maj)?(9|11|13)/, '').includes(T[x])) bad(`falta ${T[x]} en el símbolo: ${where}`); });
      if (c.bass !== bass) bad(`bajo cambiado: ${where}`);
    }
    // ortografía por grado de la mejor opción
    const c = res[0]; if (!c) continue;
    const rootName = M.keyRoot(c.root, c.a.third === 'min');
    for (const x of c.rel) {
      const role = c.roles[x]; const nm = M.letterFor(rootName, C.LETTER[role], c.root + x);
      if (!nm || M.pc(nm) !== (c.root + x) % 12) bad(`nota mal escrita (${role}) en ${rootName}${c.sym}: ${nm}`);
    }
  }
}
// 2) Cruce con los tipos conocidos
let cross = 0; let crossMiss = 0;
for (const id of M.ID_TYPES) {
  const ct = M.CHORD_TYPES.find((x) => x[0] === id); if (!ct) continue;
  for (let r = 0; r < 12; r++) {
    const pcs = [...new Set(ct[3].map((v) => (r + v) % 12))];
    for (const bass of pcs) {
      cross++;
      const want = M.identifyChord(pcs, bass).filter((x) => x.kind === 'exact');
      const got = C.name(pcs, bass);
      if (!got.length) { bad(`sin nombre para ${N[r]} ${id} / ${N[bass]}`); crossMiss++; continue; }
      // la mejor opción del Simulador debe ser una de las mejores (mismo puntaje mínimo) del identificador
      const bestW = want.filter((x) => x.score <= want[0].score + 0.3); // nombres casi empatados (C6/E y Am7/E): ambos son correctos
      const g = got[0];
      // en estado fundamental, la mejor opción debe coincidir; en inversiones (nombres ambiguos, como G7sus4/D y Dm7(11)),
      // el nombre de OBI debe estar entre las 3 primeras opciones, que el Simulador muestra todas
      const ok = (id === 'aug' || id === 'dim7') || (bass === r ? bestW.some((w) => w.root === g.root) : got.slice(0, 3).some((x) => x.root === r));
      if (!ok) { crossMiss++; bad(`${N[r]}${ct[1]} / ${N[bass]}: el Simulador dice ${N[g.root]}${g.sym}, OBI dice ${bestW.map((w) => N[w.root] + w.type).join(' o ')}`); }
      // el tipo conocido aparece entre las opciones del Simulador (misma fundamental, mismo tipo)
      if (!got.some((x) => x.root === r && (x.type === id || (id === '7b9' && /7\(♭9\)/.test(x.sym)) || (id === '7s9' && /7\(♯9\)/.test(x.sym)) || (id === '7s11' && /7\(♯11\)/.test(x.sym)) || (id === '13b9' && /^7\(♭9, 13\)$/.test(x.sym)) || (id === '7s9s5' && /7♯5\(♯9\)/.test(x.sym))))) bad(`${N[r]} ${id} / ${N[bass]}: el tipo no aparece entre las opciones (${got.slice(0, 3).map((x) => N[x.root] + x.sym).join(', ')})`);
    }
  }
}
if (errs.length) { console.log(errs.slice(0, 60).join('\n')); console.log(`✗ Motor de nombres: ${errs.length} problemas`); process.exit(1); }
console.log(`✓ Motor de nombres: ${combos} combinaciones de 3 a 6 notas con cada bajo (${named} con nombre, ${cands} opciones revisadas) y ${cross} acordes conocidos en todas sus inversiones, sin errores`);

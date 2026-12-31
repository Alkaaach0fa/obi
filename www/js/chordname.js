/* OBI · 0.3.3: nombre de cualquier acorde por reglas (para el Simulador).
   Entrada: clases de altura (0–11) y la nota más grave. Para cada fundamental posible se reparte CADA intervalo en un
   papel (3.ª, 5.ª, 7.ª, sexta, tensión o suspensión), así el nombre siempre da cuenta de todas las notas, sin inventar
   ni omitir ninguna. Se arma el símbolo (Em(maj7)(♭9, ♯11)) y las palabras; se ordenan los candidatos del más probable
   al menos probable. No conoce nombres de notas: la app los pone (notación, tildes, idioma). */
window.OBI_CHNAME = (() => {
  const mod = (n) => ((n % 12) + 12) % 12;
  // orden de las tensiones en el nombre
  const T_ORDER = ['b9', '9', 's9', '11', 's11', 'b13', '13'];
  // grado (número de letra desde la fundamental) de cada papel, para escribir bien cada nota
  const LETTER = { 1: 1, b3: 3, 3: 3, b5: 5, 5: 5, s5: 5, 6: 6, bb7: 7, b7: 7, 7: 7, b9: 2, 9: 2, s9: 2, 11: 4, s11: 4, b13: 6, 13: 6, sus2: 2, sus4: 4 };
  const DEG_TXT = { 1: '1', b3: '♭3', 3: '3', b5: '♭5', 5: '5', s5: '♯5', 6: '6', bb7: '𝄫7', b7: '♭7', 7: '7', b9: '♭9', 9: '9', s9: '♯9', 11: '11', s11: '♯11', b13: '♭13', 13: '13', sus2: '2', sus4: '4' };
  const TXT = { b9: '♭9', 9: '9', s9: '♯9', 11: '11', s11: '♯11', b13: '♭13', 13: '13' };

  // Reparte los intervalos (respecto de la fundamental) en papeles. Devuelve null si no hay forma razonable.
  function analyze(rel) {
    const has = (x) => rel.has(x);
    const used = new Set([0]);
    const take = (x) => used.add(x);
    const a = { third: null, fifth: null, seventh: null, sus: null, six: false, tens: [], no3: false, clash: false };
    // 3.ª
    if (has(4)) { a.third = 'maj'; take(4); if (has(3)) { a.tens.push('s9'); take(3); } } else if (has(3)) { a.third = 'min'; take(3); }
    // 5.ª
    if (has(7)) { a.fifth = 'p'; take(7); } else if (a.third === 'min' && has(6)) { a.fifth = 'dim'; take(6); } else if (a.third === 'maj' && has(8)) { a.fifth = 'aug'; take(8); } else if (a.third === 'maj' && has(6)) { a.fifth = 'b5'; take(6); }
    // 7.ª
    if (has(10)) { a.seventh = 'b7'; take(10); if (has(11)) a.clash = true; } else if (has(11)) { a.seventh = 'maj7'; take(11); } else if (a.fifth === 'dim' && has(9)) { a.seventh = 'dim7'; take(9); }
    // sin 3.ª: suspensión (4.ª antes que 2.ª, como se nombra 9sus4)
    if (!a.third) { if (has(5)) { a.sus = 'sus4'; take(5); } else if (has(2)) { a.sus = 'sus2'; take(2); } else a.no3 = true; }
    // sexta (sin séptima) o 13.ª (con séptima)
    if (has(9) && !used.has(9)) { if (a.seventh) a.tens.push('13'); else a.six = true; take(9); }
    // el resto, como tensiones
    const map = { 1: 'b9', 2: '9', 3: 's9', 5: '11', 6: 's11', 8: 'b13', 11: '7' };
    for (const x of [1, 2, 3, 5, 6, 8]) if (has(x) && !used.has(x)) { a.tens.push(map[x]); take(x); }
    if (has(11) && !used.has(11)) { a.clash = true; take(11); }
    a.tens = [...new Set(a.tens)].sort((p, q) => T_ORDER.indexOf(p) - T_ORDER.indexOf(q));
    // ♯9 sin 3.ª mayor no existe: sería la 3.ª menor
    if (a.tens.includes('s9') && a.third !== 'maj') return null;
    return a;
  }

  /* Símbolo (sin la fundamental) y tipo base. Las extensiones naturales se apilan (9, 11, 13) solo si la cadena está
     completa; lo demás va entre paréntesis en orden. Sin séptima, las tensiones se agregan con "add". */
  function symbol(a) {
    let tens = a.tens.slice();
    const drop = (x) => { tens = tens.filter((y) => y !== x); };
    let base = ''; let type = null; let paren = [];
    const q = a.third === 'maj' ? 'M' : a.third === 'min' ? 'm' : 'x';
    if (a.no3 && !a.seventh && !a.six && !tens.length && a.fifth === 'p') return { sym: '5', type: '5', parts: [] };
    if (a.seventh) {
      if (a.fifth === 'dim' && a.seventh === 'b7') { base = 'm7♭5'; type = 'm7b5'; }
      else if (a.fifth === 'dim' && a.seventh === 'dim7') { base = '°7'; type = 'dim7'; }
      else if (a.fifth === 'dim' && a.seventh === 'maj7') { base = '°(maj7)'; type = null; }
      else if (a.fifth === 'aug') { base = a.seventh === 'b7' ? '7♯5' : 'maj7♯5'; type = a.seventh === 'b7' ? '7s5' : null; }
      else if (a.fifth === 'b5') { base = a.seventh === 'b7' ? '7♭5' : 'maj7♭5'; type = a.seventh === 'b7' ? '7b5' : null; }
      else if (q === 'm' && a.seventh === 'maj7') { base = 'm(maj7)'; type = 'mMaj7'; }
      else {
        const pre = a.sus ? '' : q === 'm' ? 'm' : '';
        const kind = a.seventh === 'maj7' ? 'maj' : '';
        // apilar extensiones naturales
        let ext = 7;
        if (tens.includes('9')) { ext = 9; drop('9'); if (tens.includes('13')) { ext = 13; drop('13'); if (q === 'm' && tens.includes('11')) drop('11'); } else if (tens.includes('11')) { ext = 11; drop('11'); } }
        base = `${pre}${kind}${ext}${a.sus ? a.sus : ''}`;
        const tmap = { 7: { '': '7', m: 'm7', maj: 'maj7' }, 9: { '': '9', m: 'm9', maj: 'maj9' }, 11: { '': '11', m: 'm11', maj: null }, 13: { '': '13', m: 'm13', maj: 'maj13' } };
        type = a.sus ? (a.sus === 'sus4' && ext === 7 ? '7sus4' : a.sus === 'sus4' && ext === 9 ? '9sus4' : null) : (tmap[ext][pre || kind] || null);
        if (a.no3) { paren.push('no3'); type = null; }
      }
      paren = tens.map((x) => TXT[x]).concat(paren);
      const sym = base + (paren.length ? `(${paren.join(', ')})` : '');
      if (paren.length) type = null;
      if (a.clash) return { sym: `${sym}(+maj7)`, type: null, parts: tens, clash: true };
      return { sym, type, parts: tens };
    }
    // sin séptima
    if (a.fifth === 'dim') { base = '°'; type = 'dim'; }
    else if (a.fifth === 'aug') { base = '+'; type = 'aug'; }
    else if (a.fifth === 'b5') { base = '(♭5)'; type = 'b5'; }
    else if (a.sus) { base = a.sus; type = a.sus; }
    else if (q === 'm') { base = 'm'; type = 'm'; }
    else { base = ''; type = 'maj'; }
    if (a.no3) { paren.push('no3'); type = null; }
    if (a.six) {
      if (tens.includes('9') && !a.sus && a.fifth !== 'dim' && a.fifth !== 'aug') { base = (q === 'm' ? 'm' : '') + '6/9'; drop('9'); type = q === 'm' ? null : '69'; }
      else if (a.fifth === 'p' || a.fifth == null) { base = (a.sus ? '' : q === 'm' ? 'm' : '') + '6' + (a.sus || ''); type = a.sus ? null : q === 'm' ? 'm6' : '6'; }
      else { tens.push('13'); }
    }
    if (tens.length) {
      const lst = tens.map((x) => TXT[x]);
      // un solo add9 / add11 natural en mayor: sin paréntesis (add9); en lo demás, entre paréntesis
      if (lst.length === 1 && !base && !paren.length && (lst[0] === '9' || lst[0] === '11')) { base = `add${lst[0]}`; type = lst[0] === '9' ? 'add9' : 'add11'; }
      else { paren.unshift(`add${lst[0]}`, ...lst.slice(1)); type = q === 'm' && lst.length === 1 && lst[0] === '9' && base === 'm' ? 'madd9' : null; }
    }
    const sym = base + (paren.length ? `(${paren.join(', ')})` : '');
    return { sym, type, parts: tens };
  }

  // Puntaje: menor = más probable. Premia 3.ª, 5.ª y la fundamental en el bajo; castiga tensiones y alteraciones.
  function score(a, rootIsBass, nNotes) {
    let s = 0;
    if (!a.third) s += a.sus ? (a.seventh ? 0.7 : 1.0) : 3.2; // 7sus4 y 9sus4 son nombres de uso común
    if (!a.fifth) s += nNotes <= 3 ? 1.3 : 0.6; else if (a.fifth !== 'p') s += { dim: 0.7, aug: 0.8, b5: 1.2 }[a.fifth]; // con 3 notas, mejor una tríada completa que una cuatríada sin 5.ª
    if (a.fifth && a.fifth !== 'p' && a.seventh !== 'b7' && (a.tens.length || a.six)) s += 0.3; // 5.ª alterada con tensiones, fuera de la familia 7♯5 / 7♭5
    if (a.fifth === 'dim' && a.tens.length) s += 0.8; // disminuidos con tensiones: casi siempre es un 7♭9 u otro acorde
    if (a.fifth === 'p' && a.tens.includes('b13') && !a.seventh) s += 0.5; // 5.ª justa y ♭13 juntas sin séptima: lectura rara // 5.ª alterada y además tensiones: lectura rara
    if (a.six) s += 0.25;
    a.tens.forEach((x) => { s += x.length > 2 || x[0] === 'b' || x[0] === 's' ? 1.6 : 0.65; });
    if (a.sus && (a.six || (a.tens.length && !a.seventh))) s += 0.5; // 6sus4 o sus4(add9): mejor otra lectura
    if (a.tens.includes('s9')) s += 0.2;
    if (a.clash) s += 20;
    if (a.no3) s += 1;
    if (a.no3 && a.fifth === 'p' && !a.seventh && !a.six && !a.tens.length) s = rootIsBass ? 0.3 : 1.5; // acorde de quinta
    if (!rootIsBass) s += 0.9;
    const sym = (a.seventh === 'dim7' && nNotes === 4) || (a.fifth === 'aug' && !a.seventh && nNotes === 3);
    if (sym) s += rootIsBass ? -0.6 : -1; // simétricos (°7 y aumentado): el bajo manda
    return s;
  }

  // Papel de cada intervalo, para escribir las notas por grado
  function roles(a, rel) {
    const r = { 0: '1' };
    if (a.third === 'maj') r[4] = '3'; if (a.third === 'min') r[3] = 'b3';
    if (a.tens.includes('s9')) r[3] = 's9';
    if (a.fifth === 'p') r[7] = '5'; if (a.fifth === 'dim' || a.fifth === 'b5') r[6] = 'b5'; if (a.fifth === 'aug') r[8] = 's5';
    if (a.seventh === 'b7') r[10] = 'b7'; if (a.seventh === 'maj7') r[11] = '7'; if (a.seventh === 'dim7') r[9] = 'bb7';
    if (a.sus === 'sus4') r[5] = 'sus4'; if (a.sus === 'sus2') r[2] = 'sus2';
    if (a.six) r[9] = '6';
    const iv = { b9: 1, 9: 2, s9: 3, 11: 5, s11: 6, b13: 8, 13: 9 };
    a.tens.forEach((x) => { if (r[iv[x]] == null) r[iv[x]] = x; });
    if (a.clash && rel.has(11) && r[11] == null) r[11] = '7';
    return r;
  }

  function name(pcsIn, bassPc = null) {
    const set = [...new Set(pcsIn.map(mod))];
    if (set.length < 2) return [];
    const bass = bassPc == null ? set[0] : mod(bassPc);
    const out = [];
    for (const root of set) {
      const rel = new Set(set.map((p) => mod(p - root)));
      const a = analyze(rel);
      if (!a) continue;
      const sy = symbol(a);
      const ro = roles(a, rel);
      // todas las notas tienen papel (garantía de que el nombre no omite ni inventa notas)
      if (![...rel].every((x) => ro[x] != null)) continue;
      out.push({ root, bass, rel: [...rel].sort((p, q) => p - q), a, sym: sy.sym, type: sy.type, roles: ro, score: score(a, root === bass, set.length) });
    }
    return out.sort((p, q) => p.score - q.score || (p.root === bass ? -1 : 1));
  }

  /* Palabras. names: { root: 'Mi', bass: 'Sol' } ya escritas en la notación de la app; lang 'es' | 'en'.
     En castellano devuelve dos líneas: la teórica (novena menor, undécima aumentada…) y la de los guitarristas
     (novena bemol, oncena sostenida…); la segunda es null si dice lo mismo. */
  const ACC_ES = (n) => n.replace(/𝄪/g, ' doble sostenido').replace(/𝄫/g, ' doble bemol').replace(/♯|#/g, ' sostenido').replace(/♭/g, ' bemol').replace(/^([A-G])b\b/, '$1 bemol');
  const ACC_EN = (n) => n.replace(/𝄪/g, ' double sharp').replace(/𝄫/g, ' double flat').replace(/♯|#/g, ' sharp').replace(/♭/g, ' flat').replace(/^([A-G])b\b/, '$1 flat');
  const list = (xs, and) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${and} ${xs[xs.length - 1]}`);
  const T_ES_T = { b9: 'novena menor', 9: 'novena', s9: 'novena aumentada', 11: 'undécima', s11: 'undécima aumentada', b13: 'decimotercera menor', 13: 'decimotercera' };
  const T_ES_P = { b9: 'novena bemol', 9: 'novena', s9: 'novena sostenida', 11: 'oncena', s11: 'oncena sostenida', b13: 'trecena bemol', 13: 'trecena' };
  const T_EN = { b9: 'flat ninth', 9: 'ninth', s9: 'sharp ninth', 11: 'eleventh', s11: 'sharp eleventh', b13: 'flat thirteenth', 13: 'thirteenth' };
  function wordsEs(c, names, pop) {
    const a = c.a; const T = pop ? T_ES_P : T_ES_T;
    const root = ACC_ES(names.root);
    let head; const w = [];
    if (c.type === '5') head = `${root}, acorde de quinta (sin tercera)`;
    else if (a.fifth === 'dim' && a.seventh === 'b7') head = `${root} semidisminuido`;
    else if (a.fifth === 'dim' && a.seventh === 'dim7') head = `${root} disminuido con séptima disminuida`;
    else if (a.fifth === 'dim') head = `${root} disminuido`;
    else if (a.fifth === 'aug') head = `${root} aumentado`;
    else if (a.sus) head = `${root} suspendido con ${a.sus === 'sus4' ? 'cuarta' : 'segunda'}`;
    else if (a.third === 'min') head = `${root} menor`;
    else if (a.third === 'maj') head = `${root} mayor`;
    else head = `${root}, sin tercera`;
    if (a.fifth === 'b5') w.push(pop ? 'quinta bemol' : 'quinta disminuida');
    if (a.seventh === 'b7' && a.fifth !== 'dim') w.push('séptima menor');
    if (a.seventh === 'maj7') w.push('séptima mayor');
    if (a.six) w.push('sexta');
    c.a.tens.forEach((x) => w.push(T[x]));
    let s = w.length ? `${head} con ${list(w, 'y')}` : head;
    if (a.clash) s += ' (y también séptima mayor)';
    if (c.bass !== c.root) s += ` (${ACC_ES(names.bass)} en el bajo)`;
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function wordsEn(c, names) {
    const a = c.a; const root = ACC_EN(names.root); const w = [];
    let head;
    if (c.type === '5') head = `${root} power chord (no third)`;
    else if (a.fifth === 'dim' && a.seventh === 'b7') head = `${root} half-diminished`;
    else if (a.fifth === 'dim' && a.seventh === 'dim7') head = `${root} diminished seventh`;
    else if (a.fifth === 'dim') head = `${root} diminished`;
    else if (a.fifth === 'aug') head = `${root} augmented`;
    else if (a.sus) head = `${root} suspended ${a.sus === 'sus4' ? 'fourth' : 'second'}`;
    else if (a.third === 'min') head = `${root} minor`;
    else if (a.third === 'maj') head = `${root} major`;
    else head = `${root}, no third`;
    if (a.fifth === 'b5') w.push('a flat fifth');
    if (a.seventh === 'b7' && a.fifth !== 'dim') w.push('a minor seventh');
    if (a.seventh === 'maj7') w.push('a major seventh');
    if (a.six) w.push('a sixth');
    a.tens.forEach((x, i) => w.push(i === 0 && !w.length ? `a ${T_EN[x]}` : T_EN[x]));
    let s = w.length ? `${head} with ${list(w, 'and')}` : head;
    if (a.clash) s += ' (plus a major seventh)';
    if (c.bass !== c.root) s += ` (${ACC_EN(names.bass)} in the bass)`;
    return s;
  }
  function words(c, names, lang) {
    if (lang === 'en') return [wordsEn(c, names)];
    const t1 = wordsEs(c, names, false); const t2 = wordsEs(c, names, true);
    return t2 === t1 ? [t1] : [t1, t2];
  }

  return { name, words, LETTER, DEG_TXT };
})();

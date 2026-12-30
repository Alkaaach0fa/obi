/* OBI 2.1 — teoría aplicada al mástil: posiciones CAGED y 3NPS, notas objetivo/a evitar, detector inverso,
   inversiones, voicings (abiertos, cejilla, tríadas por set de cuerdas, drop 2 / drop 3, Hendrix) y textos "dónde se usa". */
window.OBI_THEORY = (() => {
  const M = window.OBI_MUSIC;
  const mod12 = M.mod12;

  /* ---------- Posiciones ---------- */
  // ¿Las 6 cuerdas agudas siguen el patrón de la afinación estándar (4ª, 4ª, 4ª, 3ª mayor, 4ª)? Sirve también para Mi♭, Re, Si estándar, 7 y 8 cuerdas.
  function standardTop6(tun) {
    if (tun.length < 6) return false;
    const top = tun.slice(0, 6).reverse(); // grave → aguda
    const d = top.slice(1).map((m, i) => m - top[i]);
    return d.join() === '5,5,5,4,5';
  }

  // 3NPS / cajas: notas por cuerda según el tamaño de la escala (7 → 3, pentatónica/hexatónica → 2, 8 → 3, 9+ → 4)
  function npsPositions(tun, rootPc, iv, frets) {
    const N = tun.length;
    const len = iv.length;
    const nps = len <= 6 ? 2 : len <= 8 ? 3 : 4;
    const inScale = (m) => iv.includes(mod12(m - rootPc));
    const nextUp = (m) => { let x = m + 1; while (!inScale(x)) x++; return x; };
    const out = [];
    for (let p = 0; p < len; p++) {
      const low = tun[N - 1];
      let start = low; while (mod12(start - rootPc) !== iv[p]) start++;
      const build = (m0) => {
        const cells = []; let m = m0;
        for (let s = N; s >= 1; s--) {
          for (let k = 0; k < nps; k++) {
            const f = m - tun[s - 1];
            if (f < 0) return null;
            cells.push({ s, f, m });
            m = nextUp(m);
          }
        }
        return cells;
      };
      let cells = build(start);
      if (!cells) cells = build(start + 12);
      if (!cells) continue;
      cells = cells.filter((c) => c.f <= frets);
      if (cells.length < nps * 3) continue;
      const fs = cells.map((c) => c.f);
      out.push({ id: `n${p}`, label: `${p + 1}`, deg: p, cells, a: Math.min(...fs), b: Math.max(...fs) });
    }
    return out.sort((x, y) => x.a - y.a);
  }

  // CAGED: ventana de trastes anclada a la tónica en la cuerda 6, 5 o 4.
  const CAGED = [
    ['C', 5, -3, 1], ['A', 5, -1, 3], ['G', 6, -3, 1], ['E', 6, -1, 3], ['D', 4, -1, 3],
  ];
  function cagedPositions(tun, rootPc, iv, frets) {
    if (!standardTop6(tun)) return null;
    const out = [];
    CAGED.forEach(([shape, str, lo, hi]) => {
      const open = tun[str - 1];
      let r = 0; while (mod12(open + r - rootPc) !== 0) r++;
      if (r + lo < 0) r += 12;
      const a = Math.max(0, r + lo); const b = Math.min(frets, r + hi);
      if (a > frets) return;
      const cells = [];
      tun.forEach((o, i) => { for (let f = a; f <= b; f++) if (iv.includes(mod12(o + f - rootPc))) cells.push({ s: i + 1, f, m: o + f }); });
      out.push({ id: `c${shape}`, label: shape, shape, cells, a, b });
    });
    return out.sort((x, y) => x.a - y.a);
  }

  /* ---------- Acordes diatónicos de una escala de 7 notas (para notas objetivo / a evitar) ---------- */
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  function diatonicChords(iv) {
    if (iv.length !== 7) return [];
    return iv.map((_, d) => {
      const tones = [0, 2, 4, 6].map((k) => iv[(d + k) % 7] + (d + k >= 7 ? 12 : 0) - iv[d]);
      const third = tones[1]; const fifth = tones[2]; const sev = tones[3];
      // 0.2.6.2: calidad según la 3.ª y la 5.ª reales (en escalas exóticas aparecen mayor ♭5 y tríadas con 3.ª disminuida)
      const TQ = { '4,7': ['', 'U'], '3,7': ['', 'l'], '3,6': ['°', 'l'], '4,8': ['+', 'U'], '4,6': ['(♭5)', 'U'], '2,6': ['°(𝄫3)', 'l'] };
      const tq = TQ[`${third},${fifth}`] || ['?', third >= 4 ? 'U' : 'l'];
      const sym = third === 4 ? (fifth === 8 ? (sev === 11 ? 'maj7♯5' : '7♯5') : fifth === 6 ? (sev === 11 ? 'maj7♭5' : '7♭5') : sev === 11 ? 'maj7' : '7')
        : third === 3 ? (fifth === 6 ? (sev === 9 ? '°7' : 'm7♭5') : sev === 11 ? 'm(maj7)' : 'm7') : '';
      const rom = (tq[1] === 'U' ? ROMAN[d] : ROMAN[d].toLowerCase()) + tq[0];
      const named = !!TQ[`${third},${fifth}`] && third !== 2;
      return { d, rel: iv[d], tones, rom, sym, named, triSym: tq[0] };
    });
  }
  // Devuelve pcs objetivo (tonos del acorde) y a evitar (nota de la escala medio tono sobre un tono del acorde)
  function targetAvoid(rootPc, iv, chord) {
    const base = rootPc + chord.rel;
    const tgt = chord.tones.map((t) => mod12(base + t));
    const scalePcs = iv.map((v) => mod12(rootPc + v));
    const avoid = scalePcs.filter((p) => !tgt.includes(p) && tgt.includes(mod12(p - 1)));
    return { tgt, avoid };
  }

  /* ---------- Detector inverso: notas marcadas → escalas y acordes compatibles ---------- */
  function detectChords(pcs) {
    const set = [...new Set(pcs.map(mod12))];
    const out = [];
    for (let r = 0; r < 12; r++) {
      M.CHORD_TYPES.forEach(([id, , , iv]) => {
        const cp = [...new Set(iv.map((v) => mod12(r + v)))];
        const all = set.every((p) => cp.includes(p));
        if (!all) return;
        const exact = cp.length === set.length;
        if (!exact && cp.length > set.length + 2) return;
        out.push({ root: r, type: id, kind: exact ? 'exact' : 'contains', score: (exact ? 0 : 2 + cp.length - set.length) + (set[0] === r ? 0 : 0.5) + (iv.length > 4 ? 0.3 : 0) });
      });
    }
    return out.sort((a, b) => a.score - b.score).slice(0, 18);
  }
  // Escalas que contienen todas las notas de un acorde (con la misma tónica primero)
  function scalesForChord(rootPc, pcs) {
    const set = [...new Set(pcs.map(mod12))];
    const out = [];
    Object.values(M.SCALES).forEach((sc) => {
      if (sc.iv.length > 8) return;
      const sp = sc.iv.map((v) => mod12(rootPc + v));
      if (set.every((p) => sp.includes(p))) out.push({ id: sc.id, root: rootPc, score: (sc.iv.length === 7 ? 0 : sc.iv.length < 7 ? 1 : 2) + (['ionian', 'dorian', 'mixolydian', 'aeolian', 'lydian', 'phrygian', 'pmin', 'pmaj', 'blues', 'locrian', 'altered', 'lydianDom', 'harmonicMinor', 'melodicMinor', 'phrygianDom', 'dimHW', 'whole', 'locrianN2'].includes(sc.id) ? 0 : 0.6) });
    });
    return out.sort((a, b) => a.score - b.score).slice(0, 10);
  }

  /* ---------- Voicings ----------
     Busca formas tocables (máx. 4 trastes de apertura) en la afinación activa.
     cat: all | open | barre | triad | drop2 | drop3 | hendrix. bassPc fuerza la nota más grave (inversiones y slash chords). */
  /* ---------- Ergonomía / "tocabilidad" de un voicing ----------
     frets: índice 0 = cuerda 1 (aguda); -1 = apagada, 0 = al aire.
     Reglas: span ≤ 3 trastes entre el traste más bajo y el más alto pisados (4 trastes de mano),
     ≤ 4 dedos (una cejilla cuenta como 1 dedo), sólo notas del acorde en la afinación activa,
     sin segundas ni terceras menores en el registro grave (barro) y como máximo una cuerda interna apagada. */
  function fingering(fr) {
    const notes = fr.map((f, i) => ({ f, i })).filter((x) => x.f > 0);
    const fingers = fr.map(() => 0);
    if (!notes.length) return { fingers, barre: null, count: 0 };
    const lo = Math.min(...notes.map((x) => x.f));
    const assign = (startNext, skip) => {
      const fg = fr.map(() => 0); let next = startNext;
      notes.filter((x) => !skip.has(x.i)).sort((a, b) => a.f - b.f || b.i - a.i).forEach((x) => { const v = Math.max(next, x.f - lo + 1); fg[x.i] = v; next = v + 1; });
      return fg;
    };
    let fg = assign(1, new Set());
    if (Math.max(...fg) <= 4) return { fingers: fg, barre: null, count: Math.max(...fg) };
    // cejilla con el índice en el traste más bajo: debe cubrir cuerdas contiguas, todas pisadas en ese traste o más arriba
    const atLo = notes.filter((x) => x.f === lo).map((x) => x.i);
    if (atLo.length >= 2) {
      const from = Math.min(...atLo); const to = Math.max(...atLo);
      let ok = true; for (let k = from; k <= to; k++) if (!(fr[k] >= lo)) { ok = false; break; }
      if (ok) {
        const skip = new Set(atLo);
        fg = assign(2, skip); atLo.forEach((i) => { fg[i] = 1; });
        return { fingers: fg, barre: { fret: lo, from, to }, count: Math.max(...fg) };
      }
    }
    return { fingers: fg, barre: null, count: Math.max(...fg) };
  }
  function playability(tun, fr, { allowed = null } = {}) {
    const played = fr.map((f, i) => ({ f, i, m: tun[i] + f })).filter((x) => x.f >= 0);
    if (played.length < 2) return { ok: false, why: 'pocas notas' };
    if (allowed && played.some((x) => !allowed.has(mod12(x.m)))) return { ok: false, why: 'nota ajena' };
    const fretted = played.filter((x) => x.f > 0).map((x) => x.f);
    const span = fretted.length ? Math.max(...fretted) - Math.min(...fretted) : 0;
    if (span > 3) return { ok: false, why: 'span', span };
    const fi = fingering(fr);
    if (fi.count > 4) return { ok: false, why: 'dedos', span };
    const idx = played.map((x) => x.i);
    let gaps = 0; for (let k = Math.min(...idx); k <= Math.max(...idx); k++) if (fr[k] < 0) gaps++;
    if (gaps > 1) return { ok: false, why: 'apagadas internas', span };
    const ms = played.map((x) => x.m).sort((a, b) => a - b);
    const lowThr = Math.max(...tun) < 50 ? 36 : 50; // bajo eléctrico: registro grave más bajo
    if (ms[1] < lowThr && ms[1] - ms[0] > 0 && ms[1] - ms[0] <= 3) return { ok: false, why: 'barro grave', span };
    return { ok: true, span, fingers: fi.fingers, barre: fi.barre, lowest: ms[0] };
  }

  function voicings(tun, rootPc, iv, { bassPc = null, cat = 'all', frets = 15, typeId = '' } = {}) {
    const N = tun.length;
    const bass = bassPc == null ? mod12(rootPc) : mod12(bassPc);
    const tones = iv.map((v) => ({ v, pc: mod12(rootPc + v) }));
    const pcSet = new Set(tones.map((x) => x.pc));
    const optional = new Set();
    if (iv.length >= 4 && iv.includes(7)) optional.add(mod12(rootPc + 7));
    if (iv.includes(17) || iv.includes(21)) optional.add(mod12(rootPc + 14));
    if (iv.includes(21)) optional.add(mod12(rootPc + 17));
    const required = new Set([...pcSet].filter((p) => !optional.has(p)));
    const allowed = new Set(pcSet); allowed.add(bass);
    required.add(bass);
    const degOf = (pc) => { const t = tones.find((x) => x.pc === pc); return t ? M.chordDegree(t.v, typeId) : M.show(M.nameOf(pc)); };
    const results = []; const seen = new Set();
    const push = (fr, extra = 0) => {
      const key = fr.join(',');
      if (seen.has(key)) return;
      seen.add(key);
      const pl = playability(tun, fr, { allowed });
      if (!pl.ok) return;
      const played = fr.filter((f) => f > 0);
      const lo = played.length ? Math.min(...played) : 0;
      const lowPc = mod12(pl.lowest);
      const base4 = tones.filter((x) => x.v < 12).slice(0, 4);
      const ii = base4.findIndex((x) => x.pc === lowPc);
      const inv = ii; // 0 = fundamental, 1 = 1.ª inversión, 2 = 2.ª, 3 = 3.ª, -1 = bajo fuera del acorde (slash)
      results.push({ frets: fr.slice(), score: lo * 1 + extra + (pl.barre ? 0.4 : 0) + pl.span * 0.15, labels: fr.map((f, i) => (f < 0 ? '' : degOf(mod12(tun[i] + f)))), fingers: pl.fingers, barre: pl.barre, inv, bassPc: lowPc });
    };
    const pitchOf = (i, f) => tun[i] + f;

    // a) sets fijos de cuerdas: tríadas, drop 2, drop 3, Hendrix
    const setSearch = (strings, chordPcs, check) => {
      // strings: índices (0 = cuerda 1), de agudo a grave
      for (let w = 0; w <= frets; w++) {
        const cand = strings.map((i) => { const c = []; for (let f = Math.max(0, w); f <= Math.min(frets, w + 4); f++) if (chordPcs.includes(mod12(tun[i] + f))) c.push(f); return c; });
        const rec = (k, acc) => {
          if (k === strings.length) {
            const fs = acc.filter((f) => f > 0); if (fs.length && Math.max(...fs) - Math.min(...fs) > 3) return;
            if (fs.length && Math.min(...acc) !== w && w !== 0) return;
            const pcsUsed = acc.map((f, j) => mod12(tun[strings[j]] + f));
            if (new Set(pcsUsed).size !== strings.length) return;
            if (!chordPcs.every((p) => pcsUsed.includes(p))) return;
            if (check && !check(acc)) return;
            const fr = Array(N).fill(-1); strings.forEach((i, j) => { fr[i] = acc[j]; });
            const lowIdx = Math.max(...strings);
            if (mod12(tun[lowIdx] + fr[lowIdx]) !== bass && bassPc != null) return;
            push(fr);
            return;
          }
          cand[k].forEach((f) => rec(k + 1, [...acc, f]));
        };
        rec(0, []);
      }
    };
    const fourTones = () => {
      const base = tones.filter((x) => x.v < 12).map((x) => x.v);
      let four = [0, base.find((v) => v === 3 || v === 4 || v === 2 || v === 5), base.find((v) => v >= 6 && v <= 8), base.find((v) => v >= 9)];
      if (four.some((x) => x == null)) {
        const ext = tones.filter((x) => x.v > 12).map((x) => x.v - 12);
        four = [0, four[1], four[2] ?? ext[0], four[3] ?? ext[ext.length - 1]].filter((x) => x != null);
      }
      return four.length === 4 ? four : null;
    };
    if (cat === 'triad') {
      const tri = tones.filter((x) => x.v < 12).slice(0, 3).map((x) => x.pc);
      if (tri.length === 3) for (let i = 0; i + 2 < Math.min(N, 6); i++) setSearch([i, i + 1, i + 2], tri);
    }
    if (cat === 'drop2' || cat === 'drop3') {
      const four = fourTones();
      if (four) {
        const pcs4 = four.map((v) => mod12(rootPc + v));
        const order = (acc, strings) => strings.map((i, j) => ({ m: pitchOf(i, acc[j]), k: pcs4.indexOf(mod12(pitchOf(i, acc[j]))) })).sort((a, b) => a.m - b.m).map((x) => x.k);
        const pat = cat === 'drop2' ? [2, 0, 1, 3] : [1, 0, 2, 3];
        const ok = (seq) => [0, 1, 2, 3].some((a) => seq.join() === pat.map((x) => (x + a) % 4).join());
        const sets = [];
        if (cat === 'drop2') for (let i = 0; i + 3 < Math.min(N, 7); i++) sets.push([i, i + 1, i + 2, i + 3]);
        else for (let i = 0; i + 4 < Math.min(N, 7); i++) sets.push([i, i + 1, i + 2, i + 4]);
        sets.forEach((st) => setSearch(st, pcs4, (acc) => ok(order(acc, st))));
      }
    }
    if (cat === 'hendrix') {
      const want = [0, 4, 10, iv.includes(15) ? 15 : 14].map((v) => mod12(rootPc + v));
      for (let i = 1; i + 3 < Math.min(N, 7); i++) {
        const st = [i, i + 1, i + 2, i + 3];
        setSearch(st, want, (acc) => {
          const seq = st.map((s, j) => ({ m: pitchOf(s, acc[j]), pc: mod12(pitchOf(s, acc[j])) })).sort((a, b) => a.m - b.m).map((x) => x.pc);
          return seq.join() === want.join();
        });
      }
    }
    // b) búsqueda libre: abiertos, cejilla y todos. Se recorre de la cuerda más grave a la más aguda.
    if (cat === 'all' || cat === 'open' || cat === 'barre') {
      const minPlayed = Math.min(N, Math.max(3, required.size, cat === 'barre' ? 5 : 4));
      const acc = Array(N).fill(-1);
      const evaluate = (w, gaps) => {
        const played = []; acc.forEach((f, j) => { if (f >= 0) played.push({ f, j }); });
        if (played.length < minPlayed) return;
        const lowJ = Math.max(...played.map((x) => x.j));
        if (mod12(tun[lowJ] + acc[lowJ]) !== bass) return;
        const used = new Set(played.map((x) => mod12(tun[x.j] + x.f)));
        for (const p of required) if (!used.has(p)) return;
        const fretted = played.filter((x) => x.f > 0).map((x) => x.f);
        if (!fretted.length || Math.min(...fretted) !== w) return; // cada forma se cuenta una sola vez (por su traste más bajo)
        const hasOpen = played.some((x) => x.f === 0);
        if (cat === 'open' && (!hasOpen || Math.max(...fretted) > 4)) return;
        if (cat === 'barre' && (hasOpen || fretted.filter((f) => f === w).length < 2)) return;
        push(acc, (N - played.length) * 0.6 + gaps * 1.5 + (hasOpen ? -0.3 : 0));
      };
      for (let w = 1; w <= Math.min(frets, cat === 'open' ? 3 : frets); w++) {
        const cand = tun.map((o) => {
          const c = [-1];
          if (cat !== 'barre' && w <= 4 && allowed.has(mod12(o))) c.push(0);
          for (let f = w; f <= Math.min(frets, w + 3); f++) if (allowed.has(mod12(o + f))) c.push(f);
          return c;
        });
        const rec = (i, started, gaps) => {
          if (i < 0) { evaluate(w, gaps); return; }
          for (const f of cand[i]) {
            if (f === -1 && started) {
              // apagar todas las cuerdas agudas restantes (forma en las graves) …
              const saved = acc.slice(0, i + 1);
              for (let k = i; k >= 0; k--) acc[k] = -1;
              evaluate(w, gaps);
              for (let k = 0; k <= i; k++) acc[k] = saved[k];
              // … o una sola cuerda interna apagada (sólo en "todos")
              if (cat === 'all' && gaps < 1 && i > 0) { acc[i] = -1; rec(i - 1, true, gaps + 1); }
              continue;
            }
            acc[i] = f;
            rec(i - 1, started || f >= 0, gaps);
          }
          acc[i] = -1;
        };
        rec(N - 1, false, 0);
      }
    }
    return results.sort((a, b) => a.score - b.score).slice(0, cat === 'all' ? 18 : 14);
  }

  /* ---------- Textos breves: dónde se usa ---------- */
  const SCALE_USE = {
    pmin: ['La base de solos de rock, blues y metal.', 'The backbone of rock, blues and metal solos.'],
    pmaj: ['Melodías alegres: country, pop y southern rock.', 'Bright melodies: country, pop and southern rock.'],
    blues: ['Pentatónica menor + ♭5: el sonido del blues y el rock clásico.', 'Minor pentatonic + ♭5: the sound of blues and classic rock.'],
    bluesM: ['Blues mayor y country: mezcla dulce y “sucia”.', 'Major blues and country: sweet with a bite.'],
    ionian: ['La escala mayor: pop, folk y melodías de canciones.', 'The major scale: pop, folk and song melodies.'],
    dorian: ['Menor con 6ª luminosa: funk, jazz, Santana y soul.', 'Minor with a bright 6th: funk, jazz, Santana and soul.'],
    phrygian: ['Menor oscura con ♭2: metal, flamenco y riffs pesados.', 'Dark minor with ♭2: metal, flamenco and heavy riffs.'],
    lydian: ['Mayor con ♯4 soñadora: bandas sonoras, Satriani, Vai.', 'Dreamy major with ♯4: film scores, Satriani, Vai.'],
    mixolydian: ['Mayor con ♭7: rock clásico, blues-rock y jam bands.', 'Major with ♭7: classic rock, blues-rock and jams.'],
    aeolian: ['La menor natural: baladas, rock y metal melódico.', 'Natural minor: ballads, rock and melodic metal.'],
    locrian: ['Inestable (♭2 y ♭5): metal extremo y tensión.', 'Unstable (♭2 and ♭5): extreme metal and tension.'],
    harmonicMinor: ['Sonido neoclásico: Malmsteen, metal y música clásica.', 'Neoclassical sound: Malmsteen, metal and classical.'],
    phrygianDom: ['Frigio con 3ª mayor: flamenco, música árabe y metal.', 'Phrygian with a major 3rd: flamenco, Middle Eastern, metal.'],
    melodicMinor: ['Jazz moderno: sobre m(maj7) y como fuente de modos.', 'Modern jazz: over m(maj7) and as a mode source.'],
    altered: ['Jazz: sobre dominantes alterados (7alt) antes de resolver.', 'Jazz: over altered dominants (7alt) before resolving.'],
    lydianDom: ['Dominante con ♯11: jazz, fusión y bandas sonoras.', 'Dominant with ♯11: jazz, fusion and film music.'],
    locrianN2: ['Para acordes m7♭5 en jazz.', 'For m7♭5 chords in jazz.'],
    mixolydianB6: ['Dominante melancólico: metal y rock progresivo.', 'Melancholic dominant: metal and prog rock.'],
    dimWH: ['Sobre acordes dim7: jazz y metal técnico.', 'Over dim7 chords: jazz and technical metal.'],
    dimHW: ['Sobre dominantes 7♭9: jazz y fusión.', 'Over 7♭9 dominants: jazz and fusion.'],
    whole: ['Flotante y ambigua: Debussy, jazz y efectos de suspenso.', 'Floating and ambiguous: Debussy, jazz and suspense.'],
    chromatic: ['Todas las notas: pasajes cromáticos y ejercicios.', 'All notes: chromatic runs and exercises.'],
    hungarianMinor: ['Gitana y dramática: metal sinfónico y folk europeo.', 'Gypsy and dramatic: symphonic metal and Eastern European folk.'],
    doubleHarmonic: ['Exótica: música árabe, surf rock (“Misirlou”) y metal.', 'Exotic: Arabic music, surf rock and metal.'],
    hirajoshi: ['Sabor japonés: ambient, metal y melodías orientales.', 'Japanese flavor: ambient, metal and Eastern melodies.'],
    bebopDom: ['Jazz bebop: la nota de paso cae en los tiempos débiles.', 'Bebop jazz: the passing tone lands on weak beats.'],
    egypt: ['Pentatónica suspendida: folk, celta y riffs abiertos.', 'Suspended pentatonic: folk, Celtic and open riffs.'],
    m6Pent: ['Pentatónica “dórica”: funk y fusión.', '“Dorian” pentatonic: funk and fusion.'],
    domPent: ['Pentatónica mixolidia: blues-rock y country.', 'Mixolydian pentatonic: blues-rock and country.'],
    flamenco: ['Cadencia andaluza y flamenco.', 'Andalusian cadence and flamenco.'],
    persian: ['Muy exótica: música persa y metal oriental.', 'Very exotic: Persian music and Eastern metal.'],
    gypsy: ['Música romaní y jazz manouche.', 'Romani music and gypsy jazz.'],
    pelog: ['Pentatónica oscura con ♭2 y ♭6: riffs de metal y sabor oriental.', 'Dark pentatonic with ♭2 and ♭6: metal riffs and an Eastern flavor.'],
    pminB5: ['Pentatónica menor con ♭5 en vez de 5: riffs tensos de metal y blues oscuro.', 'Minor pentatonic with ♭5 instead of 5: tense metal riffs and dark blues.'],
    hamsadhwani: ['Pentatónica mayor con 7.ª mayor: luminosa, muy usada en fusión.', 'Major pentatonic with a major 7th: bright, common in fusion.'],
    okinawa: ['Música tradicional de Okinawa: mayor y serena, sin 2.ª ni 6.ª.', 'Traditional Okinawan music: calm major, no 2nd or 6th.'],
    bluesMin9: ['Blues menor con 9.ª: líneas más cantables sobre acordes m7 y m9.', 'Minor blues with a 9th: more singable lines over m7 and m9 chords.'],
    compositeBlues: ['Mezcla del blues mayor y menor: pasa de lo dulce a lo áspero en la misma frase.', 'Major and minor blues combined: sweet to gritty within one phrase.'],
    algerian: ['Sonido árabe y del norte de África; también en metal oriental.', 'Arabic and North African sound; also in Eastern-flavored metal.'],
    locrianDom: ['Dominante muy oscuro (♭2, ♭5, ♭6): metal y música de Medio Oriente.', 'Very dark dominant (♭2, ♭5, ♭6): metal and Middle Eastern music.'],
  };
  const GROUP_USE = {
    penta: ['Cinco notas: fácil de improvisar sin chocar.', 'Five notes: easy to improvise without clashes.'],
    hexa: ['Seis notas: colores especiales y simétricos.', 'Six notes: special and symmetric colors.'],
    modes: ['Modos de la escala mayor: cada uno con su color.', 'Major-scale modes: each with its own color.'],
    harmMin: ['Modos de la menor armónica: neoclásico y exótico.', 'Harmonic minor modes: neoclassical and exotic.'],
    melMin: ['Modos de la menor melódica: jazz y fusión.', 'Melodic minor modes: jazz and fusion.'],
    harmMaj: ['Modos de la mayor armónica: colores poco comunes.', 'Harmonic major modes: uncommon colors.'],
    dblHarm: ['Modos de la doble armónica: muy exóticos.', 'Double harmonic modes: very exotic.'],
    symm: ['Escalas simétricas: tensión y jazz moderno.', 'Symmetric scales: tension and modern jazz.'],
    bebop: ['Escalas de 8 notas para líneas de jazz.', '8-note scales for jazz lines.'],
    world: ['Sonidos del mundo y colores exóticos.', 'World sounds and exotic colors.'],
    blues: ['Escalas de blues: la base del rock y del jazz con sabor “sucio”.', 'Blues scales: the root of rock and of jazz with a gritty edge.'],
    neapMaj: ['Modos de la napolitana mayor: colores de jazz moderno y música clásica.', 'Neapolitan major modes: modern jazz and classical colors.'],
    neapMin: ['Modos de la napolitana menor: oscuros y dramáticos.', 'Neapolitan minor modes: dark and dramatic.'],
  };
  const CHORD_USE = {
    5: ['Power chord: riffs de rock y metal con distorsión.', 'Power chord: rock and metal riffs with distortion.'],
    maj: ['El acorde mayor: alegre y estable, base de casi todo.', 'The major chord: bright and stable, the base of almost everything.'],
    m: ['El acorde menor: triste o serio.', 'The minor chord: sad or serious.'],
    dim: ['Tensión que pide resolver (vii° de la tonalidad).', 'Tension that wants to resolve (vii° of the key).'],
    aug: ['Inquietante: transiciones y pasajes cromáticos.', 'Unsettling: transitions and chromatic passages.'],
    sus2: ['Abierto y moderno: pop, rock alternativo y ambient.', 'Open and modern: pop, alt rock and ambient.'],
    sus4: ['Suspendido: suele resolver al acorde mayor.', 'Suspended: usually resolves to the major chord.'],
    6: ['Mayor con 6ª: swing, bossa y rock’n’roll.', 'Major with 6th: swing, bossa and rock’n’roll.'],
    m6: ['Menor con 6ª: tango, jazz gitano y bossa.', 'Minor 6th: tango, gypsy jazz and bossa.'],
    7: ['Dominante: blues y el V que resuelve a la tónica.', 'Dominant: blues and the V that resolves home.'],
    maj7: ['Suave y jazzero: neo-soul, bossa y baladas.', 'Smooth and jazzy: neo-soul, bossa and ballads.'],
    m7: ['Menor relajado: funk, R&B y jazz (ii del ii–V–I).', 'Relaxed minor: funk, R&B and jazz (ii of ii–V–I).'],
    mMaj7: ['Misterioso: cine noir y jazz (“bond chord”).', 'Mysterious: film noir and jazz.'],
    m7b5: ['ii de las tonalidades menores en jazz.', 'The ii chord in minor keys in jazz.'],
    dim7: ['Simétrico: pasajes y acordes de paso.', 'Symmetric: passing chords and runs.'],
    '7sus4': ['Dominante suspendido: soul, gospel y fusión.', 'Suspended dominant: soul, gospel and fusion.'],
    add9: ['Mayor con brillo: pop y rock acústico.', 'Major with sparkle: pop and acoustic rock.'],
    madd9: ['Menor emotivo: baladas y rock alternativo.', 'Emotional minor: ballads and alt rock.'],
    69: ['Final de jazz y bossa nova.', 'Jazz and bossa nova ending chord.'],
    9: ['Dominante con 9ª: funk (“acorde de James Brown”).', 'Dominant 9th: funk (the James Brown chord).'],
    maj9: ['Lujoso: neo-soul, lo-fi y jazz.', 'Lush: neo-soul, lo-fi and jazz.'],
    m9: ['Menor sedoso: R&B, neo-soul y jazz.', 'Silky minor: R&B, neo-soul and jazz.'],
    '9sus4': ['Sonido moderno de jazz y gospel.', 'Modern jazz and gospel sound.'],
    add11: ['Color abierto en rock y folk.', 'Open color in rock and folk.'],
    11: ['Dominante con 11ª: soul y jazz modal.', 'Dominant 11th: soul and modal jazz.'],
    m11: ['Menor amplio: jazz modal y R&B.', 'Wide minor: modal jazz and R&B.'],
    13: ['Dominante completo: blues jazzero y big band.', 'Full dominant: jazzy blues and big band.'],
    maj13: ['Mayor máximo: jazz y neo-soul.', 'Maximal major: jazz and neo-soul.'],
    m13: ['Menor dórico completo: jazz y funk.', 'Full dorian minor: jazz and funk.'],
    '7b5': ['Dominante tenso: jazz y bebop.', 'Tense dominant: jazz and bebop.'],
    '7s5': ['Dominante aumentado: resuelve con fuerza.', 'Augmented dominant: strong resolution.'],
    '7b9': ['Dominante oscuro: jazz y flamenco (V en menor).', 'Dark dominant: jazz and flamenco (V in minor).'],
    '7s9': ['El “acorde Hendrix”: rock, funk y blues sucio.', 'The “Hendrix chord”: rock, funk and dirty blues.'],
    '7s9s5': ['Alterado agresivo: funk, fusión y rock.', 'Aggressive altered: funk, fusion and rock.'],
    '7s11': ['Lidio dominante: jazz y fusión.', 'Lydian dominant: jazz and fusion.'],
    '13b9': ['Dominante rico en jazz antes de resolver.', 'Rich jazz dominant before resolving.'],
    '7alt': ['Máxima tensión del V en jazz: usa la escala alterada.', 'Maximum V tension in jazz: use the altered scale.'],
  };
  const scaleUse = (sc, lang) => { const e = SCALE_USE[sc.id] || GROUP_USE[sc.group]; return e ? e[lang === 'en' ? 1 : 0] : ''; };
  const chordUse = (type, lang) => { const e = CHORD_USE[type]; return e ? e[lang === 'en' ? 1 : 0] : ''; };

  return { standardTop6, npsPositions, cagedPositions, diatonicChords, targetAvoid, detectChords, scalesForChord, voicings, fingering, playability, scaleUse, chordUse };
})();

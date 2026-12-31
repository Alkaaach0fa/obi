
  /* ---------- 0.2.5: Progresiones (Círculos → Progresiones) ----------
     Se arma una progresión en una grilla: cada fila es un compás y cada casilla un tiempo. Los acordes salen de la
     tonalidad elegida (mayor o menor) y se colorean por función: reposo, alejamiento y tensión. Plantillas propias de
     OBI, reproducción con rasgueo (por compás, por tiempo o arpegio), repetición, nombres o grados, y progresiones guardadas. */
  const FN_LBL = () => ({ rest: t('prog.fnRest'), away: t('prog.fnAway'), tense: t('prog.fnTense') });
  // fichas: o = semitonos desde la tónica, q = tipo de acorde (CHORD_TYPES), d = grado, f = función
  const PROG_PAL = {
    maj: [
      { o: 0, q: 'maj', d: 'I', f: 'rest' }, { o: 2, q: 'm', d: 'ii', f: 'away' }, { o: 4, q: 'm', d: 'iii', f: 'rest' }, { o: 5, q: 'maj', d: 'IV', f: 'away' },
      { o: 7, q: 'maj', d: 'V', f: 'tense' }, { o: 9, q: 'm', d: 'vi', f: 'rest' }, { o: 11, q: 'dim', d: 'vii°', f: 'tense' },
      { o: 7, q: '7', d: 'V7', f: 'tense' }, { o: 0, q: 'maj7', d: 'Imaj7', f: 'rest' }, { o: 2, q: 'm7', d: 'ii7', f: 'away' }, { o: 9, q: 'm7', d: 'vi7', f: 'rest' },
      { o: 0, q: '7', d: 'I7', f: 'rest' }, { o: 5, q: '7', d: 'IV7', f: 'away' }, { o: 10, q: 'maj', d: '♭VII', f: 'away' }, { o: 5, q: 'm', d: 'iv', f: 'away' },
    ],
    min: [
      { o: 0, q: 'm', d: 'i', f: 'rest' }, { o: 2, q: 'dim', d: 'ii°', f: 'away' }, { o: 3, q: 'maj', d: '♭III', f: 'rest' }, { o: 5, q: 'm', d: 'iv', f: 'away' },
      { o: 7, q: 'm', d: 'v', f: 'away' }, { o: 8, q: 'maj', d: '♭VI', f: 'away' }, { o: 10, q: 'maj', d: '♭VII', f: 'tense' },
      { o: 7, q: 'maj', d: 'V', f: 'tense' }, { o: 7, q: '7', d: 'V7', f: 'tense' }, { o: 0, q: 'm7', d: 'i7', f: 'rest' }, { o: 5, q: 'm7', d: 'iv7', f: 'away' },
    ],
  };
  const tok = (mode, d) => PROG_PAL[mode].find((x) => x.d === d);
  // plantillas: cada compás es una lista de grados que se reparten los tiempos
  const PROG_TPL = [
    { id: 'pop', mode: 'maj', bars: [['I'], ['V'], ['vi'], ['IV']] },
    { id: 'ballad', mode: 'maj', bars: [['I'], ['vi'], ['IV'], ['V']] },
    { id: 'canon', mode: 'maj', bars: [['I', 'V'], ['vi', 'iii'], ['IV', 'I'], ['IV', 'V']] },
    { id: 'rock', mode: 'maj', bars: [['I'], ['♭VII'], ['IV'], ['I']] },
    { id: 'blues', mode: 'maj', bars: [['I7'], ['I7'], ['I7'], ['I7'], ['IV7'], ['IV7'], ['I7'], ['I7'], ['V7'], ['IV7'], ['I7'], ['V7']] },
    { id: 'jazz', mode: 'maj', bars: [['ii7'], ['V7'], ['Imaj7'], ['Imaj7']] },
    { id: 'bolero', mode: 'maj', bars: [['Imaj7'], ['vi7'], ['ii7'], ['V7']] },
    { id: 'cumbia', mode: 'min', bars: [['i'], ['iv'], ['V'], ['i']] },
    { id: 'andaluza', mode: 'min', bars: [['i'], ['♭VII'], ['♭VI'], ['V']] },
    { id: 'metal', mode: 'min', bars: [['i'], ['♭VI'], ['♭VII'], ['i']] },
  ];
  const progState = () => {
    const P = S.prog;
    if (P.drum == null) P.drum = P.click ? 'click' : '';
    if (!P.bars || !P.bars.length) { P.bars = []; tplApply(PROG_TPL[0], P); }
    return P;
  };
  function tplApply(tp, P = S.prog) {
    P.mode = tp.mode; const b = P.beats;
    P.bars = tp.bars.map((bar) => { const cells = Array(b).fill(null); bar.forEach((d, i) => { cells[Math.floor((i * b) / bar.length)] = d; }); return cells; });
    P.tpl = tp.id; P.end = P.bars.length * b;
  }
  const progKeyPc = () => M.mod12(S.circle.key * 7 + (S.prog.mode === 'min' ? 9 : 0));
  const progFlat = () => { const pc = progKeyPc(); const nm = M.keyRoot(pc, S.prog.mode === 'min'); return nm.includes('b') || nm === 'F' || nm === 'd' || nm === 'g' || nm === 'c' || nm === 'f'; };
  // número de grado del cifrado romano (♭VII → 7, ii° → 2…), para escribir la nota con la letra correcta
  const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7 };
  const degNum = (d) => ROMAN[(d.match(/[ivIV]+/) || ['i'])[0].toLowerCase()];
  // nombre del acorde según la tonalidad: la fundamental se escribe por grado (en Fa♯ mayor el vii° es Mi♯°, no Fa°)
  const progRootName = (tk) => { const minor = S.prog.mode === 'min'; const pc = progKeyPc(); const ton = M.keyRoot(pc, minor); return M.letterFor(ton, degNum(tk.d), pc + tk.o) || M.nameOf(M.mod12(pc + tk.o), progFlat()); };
  const progChordName = (tk) => M.chordName(progRootName(tk), tk.q);
  const progMidis = (tk) => {
    const ty = M.CHORD_TYPES.find((c) => c[0] === tk.q); const root = 48 + M.mod12(progKeyPc() + tk.o);
    return (ty ? ty[3] : [0, 4, 7]).map((v) => root + v);
  };
  // acordes parecidos (vecinos en el círculo de terceras): comparten dos notas con el acorde de la casilla
  const progSimilar = (mode, d) => {
    const tk = d && tok(mode, d); if (!tk) return [];
    const fam = (q) => (['maj', 'maj7', '7'].includes(q) ? 'M' : ['m', 'm7'].includes(q) ? 'm' : null);
    const f = fam(tk.q); if (!f) return [];
    const want = f === 'M' ? [[tk.o + 9, 'm'], [tk.o + 4, 'm']] : [[tk.o + 8, 'M'], [tk.o + 3, 'M']];
    return want.map(([o, fm]) => { const c = PROG_PAL[mode].filter((x) => x.o === o % 12 && fam(x.q) === fm); return c.find((x) => x.q === 'maj' || x.q === 'm') || c[0]; }).filter(Boolean);
  };
  const progKeyName = () => { const pc = progKeyPc(); const nm = M.keyRoot(pc, S.prog.mode === 'min'); return S.prog.mode === 'min' ? M.minorName(nm) : `${M.show(nm)} ${t('major')}`; };

  function progView(box) {
    const P = progState(); const pal = PROG_PAL[P.mode];
    const lbl = (tk) => (P.view === 'deg' ? tk.d : progChordName(tk));
    const FN = FN_LBL();
    const cells = P.bars.map((bar, r) => `<div class="pg-bar"><span class="pg-n">${r + 1}</span>${bar.map((d, i) => {
      const tk = d && tok(P.mode, d);
      const hold = !tk && (i > 0 ? true : r > 0);
      return `<button class="pg-cell ${tk ? `fn-${tk.f}` : 'hold'}" data-r="${r}" data-i="${i}" aria-label="${esc(tk ? `${t('prog.bar')} ${r + 1}, ${t('prog.beat')} ${i + 1}: ${progChordName(tk)} (${tk.d}, ${FN[tk.f]})` : `${t('prog.bar')} ${r + 1}, ${t('prog.beat')} ${i + 1}: ${t('prog.hold')}`)}">${tk ? `<b>${esc(lbl(tk))}</b><small>${esc(P.view === 'deg' ? progChordName(tk) : tk.d)}</small>` : `<span aria-hidden="true">${hold ? '·' : ''}</span>`}</button>`;
    }).join('')}</div>`).join('');
    box.innerHTML = `<section class="card pg-key">
        <div class="pg-keyrow"><label class="field grow"><span>${t('prog.key')}</span><select id="pg-key">${Array.from({ length: 12 }, (_, i) => { const pc = M.mod12(i * 7 + (P.mode === 'min' ? 9 : 0)); const nm = M.keyRoot(pc, P.mode === 'min'); return `<option value="${i}" ${i === S.circle.key ? 'selected' : ''}>${esc(P.mode === 'min' ? M.minorName(nm) : M.show(nm))}</option>`; }).join('')}</select></label>
        <div class="field grow"><span id="pg-mode-l">${t('prog.mode')}</span><div id="pg-mode">${seg([['maj', t('major')], ['min', t('minor')]], P.mode, t('prog.mode'))}</div></div></div>
        <p class="muted small">${t('prog.palHint')}</p>
        <div class="pg-pal" role="group" aria-label="${t('prog.chords')}">${pal.map((tk) => `<button class="pg-chip fn-${tk.f}" data-d="${esc(tk.d)}"><b>${esc(progChordName(tk))}</b><small>${esc(tk.d)}</small></button>`).join('')}</div>
        <p class="pg-legend small"><span class="fn-dot fn-rest"></span>${FN.rest} · <span class="fn-dot fn-away"></span>${FN.away} · <span class="fn-dot fn-tense"></span>${FN.tense}</p>
      </section>
      <section class="card">
        <h3 class="lbl">${t('prog.templates')}</h3>
        <div class="chips pg-tpls">${PROG_TPL.map((tp) => `<button class="chip ${P.tpl === tp.id ? 'on' : ''}" data-tpl="${tp.id}">${esc(t(`prog.tpl.${tp.id}`))}</button>`).join('')}</div>
        <div class="pg-head"><h3 class="lbl">${t('prog.yours', { n: P.bars.length })}</h3><span class="top-spacer"></span>
          <button class="icon-btn small" id="pg-less" aria-label="${t('prog.lessBar')}">−</button><button class="icon-btn small" id="pg-more" aria-label="${t('prog.moreBar')}">+</button></div>
        <div class="pg-grid" style="--beats:${P.beats}">${cells}</div>
        <div class="pg-opts">
          <div id="pg-view">${seg([['names', t('prog.names')], ['deg', t('prog.degrees')]], P.view, t('prog.show'))}</div>
          <label class="field"><span>${t('prog.newLen')}</span><select id="pg-len">${[[1, t('prog.len1')], [2, t('prog.len2')], [P.beats, t('prog.lenBar')]].map(([v, l]) => `<option value="${v}" ${+P.len === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        </div>
        <p class="muted small">${t('prog.gridHint')}</p>
      </section>
      <section class="card pg-play">
        <div class="metro-bpm"><button class="icon-btn" data-pb="-5">−5</button><div class="bpm-big"><b id="pg-bpm">${P.bpm}</b><span>BPM</span></div><button class="icon-btn" data-pb="5">+5</button></div>
        <div id="pg-pat">${seg([['bar', t('prog.patBar')], ['beat', t('prog.patBeat')], ['arp', t('prog.patArp')]], P.pat, t('prog.pattern'))}</div>
        <div class="pg-backrow"><label class="field grow"><span>🥁 ${t('rhy.backing')}</span><select id="pg-drum"><option value="">${t('rhy.none')}</option><option value="click" ${P.drum === 'click' ? 'selected' : ''}>${t('prog.click')}</option>${['basic', 'rock', 'latin', 'groove'].map((g) => `<optgroup label="${esc(t(`rhy.g.${g}`))}">${A.RHYTHMS.filter((r) => r.group === g && P.beats % (r.beats * (r.cut ? 2 : 1)) === 0).map((r) => `<option value="${r.id}" ${P.drum === r.id ? 'selected' : ''}>${esc(t(`rhy.n.${r.id}`))}</option>`).join('')}</optgroup>`).join('')}</select></label>
          <button class="chip ${P.loop ? 'on' : ''}" id="pg-loop" aria-pressed="${!!P.loop}">🔁 ${t('prog.loop')}</button></div>
        <div class="metro-act"><button class="btn ghost" id="pg-save">💾 ${t('prog.save')}</button><button class="play-btn big" id="pg-go" aria-pressed="false" aria-label="${t('play')}"><span aria-hidden="true">▶</span></button><button class="btn ghost" id="pg-clear">${t('prog.clear')}</button></div>
        ${(P.saved || []).length ? `<h3 class="lbl">${t('prog.saved')}</h3><ul class="pg-saved">${P.saved.map((sv, i) => `<li><button class="pg-load" data-load="${i}"><b>${esc(sv.name)}</b><small>${esc(sv.sub || '')}</small></button><button class="icon-btn small" data-del="${i}" aria-label="${t('prog.delete')}: ${esc(sv.name)}">✕</button></li>`).join('')}</ul>` : ''}
      </section>`;
    const re = () => { save(); progView(box); };
    $('#pg-key').onchange = (e) => { S.circle.key = +e.target.value; re(); };
    bindRadios($('#pg-mode'), '[data-v]', (b) => { if (P.mode === b.dataset.v) return; P.mode = b.dataset.v; const keep = new Set(PROG_PAL[P.mode].map((x) => x.d)); P.bars = P.bars.map((bar) => bar.map((d) => (d && keep.has(d) ? d : null))); P.tpl = null; re(); });
    // tocar una ficha: suena y se agrega al final (con la duración elegida) o en la casilla marcada
    $$('.pg-chip', box).forEach((b) => b.onclick = () => {
      const tk = tok(P.mode, b.dataset.d); A.strum(progMidis(tk));
      const len = Math.max(1, Math.min(P.beats, +P.len || P.beats));
      // P.end: casillas ya usadas; el acorde nuevo entra ahí y dura "len" tiempos (crece la grilla si hace falta)
      let flat = P.bars.flat(); const end = Math.min(flat.length, Math.max(0, P.end ?? flat.length));
      while (end + len > flat.length) { P.bars.push(Array(P.beats).fill(null)); flat = P.bars.flat(); }
      flat[end] = tk.d; for (let k = 1; k < len; k++) flat[end + k] = null;
      P.end = end + len;
      P.bars = []; for (let k = 0; k < flat.length; k += P.beats) P.bars.push(flat.slice(k, k + P.beats));
      P.tpl = null; live(`${progChordName(tk)} (${tk.d})`); re();
    });
    $$('[data-tpl]', box).forEach((b) => b.onclick = () => { const tp = PROG_TPL.find((x) => x.id === b.dataset.tpl); tplApply(tp, P); re(); live(t(`prog.tpl.${tp.id}`)); });
    $('#pg-less').onclick = () => { if (P.bars.length > 1) { P.bars.pop(); P.end = Math.min(P.end ?? 0, P.bars.length * P.beats); re(); } };
    $('#pg-more').onclick = () => { if (P.bars.length < 32) { P.bars.push(Array(P.beats).fill(null)); re(); } };
    bindRadios($('#pg-view'), '[data-v]', (b) => { P.view = b.dataset.v; re(); });
    $('#pg-len').onchange = (e) => { P.len = +e.target.value; save(); };
    // casilla: elegir acorde, dejar que siga el anterior o quitar
    $$('.pg-cell', box).forEach((cell) => cell.onclick = () => {
      const r = +cell.dataset.r; const i = +cell.dataset.i; const cur = P.bars[r][i];
      const m = modal(`<h2 class="sheet-title">${t('prog.bar')} ${r + 1} · ${t('prog.beat')} ${i + 1}</h2>
        ${(() => { const sims = progSimilar(P.mode, cur); return sims.length ? `<h3 class="lbl">${t('ter.simHint')}</h3><div class="pg-pal">${sims.map((tk) => `<button class="pg-chip pg-sim fn-${tk.f}" data-pick="${esc(tk.d)}"><b>${esc(progChordName(tk))}</b><small>${esc(tk.d)}</small></button>`).join('')}</div><h3 class="lbl">${t('prog.chords')}</h3>` : ''; })()}
        <div class="pg-pal">${PROG_PAL[P.mode].map((tk) => `<button class="pg-chip fn-${tk.f} ${tk.d === cur ? 'on' : ''}" data-pick="${esc(tk.d)}"><b>${esc(progChordName(tk))}</b><small>${esc(tk.d)}</small></button>`).join('')}</div>
        <div class="row2"><button class="btn ghost" data-hold>${t('prog.holdBtn')}</button>${cur ? `<button class="btn ghost" data-open-ch>${t('prog.openChord')}</button>` : ''}</div>`, { label: t('prog.pick'), cls: 'sheet' });
      $$('[data-pick]', m.el).forEach((b) => b.onclick = () => { const tk = tok(P.mode, b.dataset.pick); A.strum(progMidis(tk)); P.bars[r][i] = tk.d; P.end = Math.max(P.end ?? 0, r * P.beats + i + 1); P.tpl = null; m.close(); re(); });
      m.el.querySelector('[data-hold]').onclick = () => { P.bars[r][i] = null; P.tpl = null; m.close(); re(); };
      const oc = m.el.querySelector('[data-open-ch]');
      if (oc) oc.onclick = () => { const tk = tok(P.mode, cur); m.close(); S.chord.root = M.mod12(progKeyPc() + tk.o); S.chord.type = tk.q; S.chord.bass = 'root'; save(); go('chords'); };
    });
    $$('[data-pb]', box).forEach((b) => b.onclick = () => { P.bpm = Math.max(40, Math.min(220, P.bpm + +b.dataset.pb)); $('#pg-bpm').textContent = P.bpm; save(); if (A.Prog.playing) startPlay(); });
    bindRadios($('#pg-pat'), '[data-v]', (b) => { P.pat = b.dataset.v; save(); $$('#pg-pat [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); if (A.Prog.playing) startPlay(); });
    $('#pg-loop').onclick = (e) => { P.loop = !P.loop; save(); e.currentTarget.classList.toggle('on', P.loop); e.currentTarget.setAttribute('aria-pressed', P.loop); };
    $('#pg-drum').onchange = (e) => { P.drum = e.target.value; P.click = P.drum === 'click'; save(); if (A.Prog.playing) startPlay(); };
    $('#pg-clear').onclick = () => { P.bars = [Array(P.beats).fill(null), Array(P.beats).fill(null), Array(P.beats).fill(null), Array(P.beats).fill(null)]; P.tpl = null; P.end = 0; re(); };
    $('#pg-save').onclick = () => {
      if (!P.bars.flat().some(Boolean)) { toast(t('prog.empty')); return; }
      P.saved = P.saved || [];
      const name = `${progKeyName()} · ${P.bars.flat().filter(Boolean).slice(0, 4).map((d) => d).join('–')}`;
      P.saved.unshift({ name, sub: `${P.bars.length} ${t('prog.barsShort')} · ${P.bpm} BPM`, key: S.circle.key, mode: P.mode, bars: P.bars.map((b) => b.slice()), bpm: P.bpm, pat: P.pat, drum: P.drum || '' });
      P.saved = P.saved.slice(0, 20); re(); toast(t('prog.savedOk'));
    };
    $$('[data-load]', box).forEach((b) => b.onclick = () => { const sv = P.saved[+b.dataset.load]; S.circle.key = sv.key; Object.assign(P, { mode: sv.mode, bars: sv.bars.map((x) => x.slice()), bpm: sv.bpm, pat: sv.pat, tpl: null, end: sv.bars.length * P.beats }); if (sv.drum != null) P.drum = sv.drum; re(); });
    $$('[data-del]', box).forEach((b) => b.onclick = () => { P.saved.splice(+b.dataset.del, 1); re(); });
    // reproducción: la casilla que suena se marca; el botón sigue al estado real del sonido
    const go2 = $('#pg-go');
    const setBtn = (on) => { go2.classList.toggle('on', on); go2.setAttribute('aria-pressed', on); go2.firstElementChild.textContent = on ? '■' : '▶'; if (!on) $$('.pg-cell.now', box).forEach((x) => x.classList.remove('now')); };
    const allCells = $$('.pg-cell', box);
    function startPlay() {
      const flat = P.bars.flat(); if (!flat.some(Boolean)) { toast(t('prog.empty')); return; }
      const steps = flat.map((d) => (d ? { midis: progMidis(tok(P.mode, d)) } : null));
      const drum = P.drum && P.drum !== 'click' ? A.RHYTHMS.find((r) => r.id === P.drum && P.beats % (r.beats * (r.cut ? 2 : 1)) === 0) || null : null;
      A.Prog.play(steps, P.bpm, { beats: P.beats, pat: P.pat, loop: P.loop, click: P.drum === 'click', drum, onStep: (k) => { allCells.forEach((x, j) => x.classList.toggle('now', j === k)); }, onEnd: () => setBtn(false) });
      setBtn(true); Wake.update();
    }
    go2.onclick = tapGuard(() => { if (A.Prog.playing) { A.Prog.stop(); setBtn(false); } else startPlay(); Wake.update(); });
    setBtn(A.Prog.playing);
    cleanup.push(A.onState((st) => { if (go2.isConnected && !st.prog) setBtn(false); }));
    cleanup.push(() => A.Prog.stop());
  }

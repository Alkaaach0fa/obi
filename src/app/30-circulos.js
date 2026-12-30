  /* =========================== Círculos =========================== */
  VIEWS.circles = () => {
    const c = S.circle;
    view.innerHTML = `<header class="page-head row"><h1>${t('circlesTitle')}</h1><span class="top-spacer"></span>${headTools('circles')}</header>
      <div id="circ-tab">${seg([['fifths', t('fifths')], ['thirds', t('thirds')], ['prog', t('prog.title')]], c.tab, t('circlesTitle'))}</div>
      <div id="circ"></div>`;
    bindRadios($('#circ-tab'), '[data-v]', (b) => { c.tab = b.dataset.v; save(); teardown(); VIEWS.circles(); });
    if (c.tab === 'fifths') fifthsView($('#circ')); else if (c.tab === 'prog') progView($('#circ')); else thirdsView($('#circ'));
  };
  // índice del círculo (0 = Do, 1 = Sol…) → clase de altura → grafía de tonalidad según la enarmonía global
  const keyPc = (i) => (i * 7) % 12;
  // dato vivo de la tonalidad activa para el tip de Círculos: armadura y relativa menor
  // armadura coherente con la grafía elegida (Sol♭ mayor = 6 ♭, Fa♯ mayor = 6 ♯)
  const keySig = (k) => { const s0 = M.KEY_SIG[k]; const n = majName(k); return n.includes('b') && s0 > 0 ? s0 - 12 : n.includes('#') && s0 < 0 ? s0 + 12 : s0; };
  const circLive = (k) => { const sg = keySig(k); return t('circlesLive', { key: M.show(majorNotes(k)[0]), sig: sg === 0 ? t('noAcc') : sg > 0 ? t('sharps', { n: sg }) : t('flats', { n: -sg }), rel: M.minorName(majorNotes(k)[5]) }); };
  const majName = (i) => M.keyRoot(keyPc(i));
  const minName = (i) => M.keyRoot((keyPc(i) + 9) % 12, true);
  const majorNotes = (keyIdx) => M.spell(majName(keyIdx), [0, 2, 4, 5, 7, 9, 11]);
  function ringSegments(n, rOut, rIn, cx, cy) {
    const segs = [];
    for (let i = 0; i < n; i++) {
      const a0 = ((i - 0.5) / n) * Math.PI * 2 - Math.PI / 2; const a1 = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2;
      const p = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
      const am = (a0 + a1) / 2;
      segs.push({ d: `M${p(rIn, a0)} L${p(rOut, a0)} A${rOut} ${rOut} 0 0 1 ${p(rOut, a1)} L${p(rIn, a1)} A${rIn} ${rIn} 0 0 0 ${p(rIn, a0)}Z`, lx: cx + ((rOut + rIn) / 2) * Math.cos(am), ly: cy + ((rOut + rIn) / 2) * Math.sin(am) });
    }
    return segs;
  }
  function fifthsView(box) {
    const c = S.circle;
    const k = c.key;
    const outer = ringSegments(12, 170, 112, 180, 180);
    const inner = ringSegments(12, 112, 66, 180, 180);
    const iv = (k + 11) % 12; const v = (k + 1) % 12;
    const sig = keySig(k);
    // 0.2.5: ventana de la tonalidad. El círculo gira para dejar la tonalidad arriba; en la ventana quedan los 6 acordes
    // del tono (IV · I · V afuera, ii · vi · iii adentro) coloreados por función. El vii° se indica bajo la ventana.
    const FNL = { rest: t('prog.fnRest'), away: t('prog.fnAway'), tense: t('prog.fnTense') };
    const fnOf = (i, minor) => { const rel = (i - k + 12) % 12; if (!minor) return rel === 0 ? ['I', 'rest'] : rel === 11 ? ['IV', 'away'] : rel === 1 ? ['V', 'tense'] : null; return rel === 0 ? ['vi', 'rest'] : rel === 11 ? ['ii', 'away'] : rel === 1 ? ['iii', 'rest'] : null; };
    if (c.rot == null || !Number.isFinite(c.rot)) c.rot = -k * 30;
    const prevRot = c.rot;
    // ángulo acumulado: el giro va siempre por el camino más corto
    const want = -k * 30; const dRot = ((want - c.rot) % 360 + 540) % 360 - 180; c.rot += dRot;
    const pt = (r, deg) => { const a = (deg * Math.PI) / 180; return `${(180 + r * Math.cos(a)).toFixed(1)} ${(180 + r * Math.sin(a)).toFixed(1)}`; };
    const winPath = `M${pt(64, -135)} L${pt(172, -135)} A172 172 0 0 1 ${pt(172, -45)} L${pt(64, -45)} A64 64 0 0 0 ${pt(64, -135)}Z`;
    const notes7 = majorNotes(k);
    const winLbls = '';
    // empates enarmónicos (Fa♯/Sol♭, Re♯m/Mi♭m): en tonalidades con bemoles se escriben con bemoles y viceversa
    const ctxName = (pc, minor) => { const base = M.keyRoot(pc, minor); const alt = M.keyAlt(pc, minor); if (!alt) return base; if (sig < 0 && base.includes('#')) return alt; if (sig > 0 && base.includes('b')) return alt; return base; };
    // dentro de la ventana, cada acorde se escribe con la letra de su grado en la tonalidad (en Fa♯ mayor el V es Do♯, no Re♭)
    const inWin = (i, minor) => { const rel = (i - k + 12) % 12; if (!minor) return rel === 0 ? notes7[0] : rel === 11 ? notes7[3] : rel === 1 ? notes7[4] : null; return rel === 0 ? notes7[5] : rel === 11 ? notes7[1] : rel === 1 ? notes7[2] : null; };
    const keyName = (i) => M.show(inWin(i, false) || ctxName(keyPc(i), false));
    const minLbl = (i) => M.minorName(inWin(i, true) || ctxName((keyPc(i) + 9) % 12, true));
    const altOf = (i, minor) => { const a = M.keyAlt(minor ? (keyPc(i) + 9) % 12 : keyPc(i), minor); return a ? (minor ? M.minorName(a) : M.show(a)) : null; };
    box.innerHTML = `<p class="muted">${t('fifthsSub')}</p>
      <div class="circle-wrap"><svg viewBox="0 0 360 360" class="circle wheel-svg" role="group" aria-label="${t('fifths')}">
        <g class="wheel" style="--rot:${prevRot}deg">
        ${outer.map((s, i) => { const f = fnOf(i, false); return `<g class="cseg ${i === k ? 'sel' : ''} ${f ? `fn-${f[1]}` : 'out'}" role="button" tabindex="0" data-k="${i}" aria-pressed="${i === k}" aria-label="${esc(keyName(i))} ${t('major')}${f ? ` (${f[0]}, ${FNL[f[1]]})` : ''}"><path d="${s.d}"/><text x="${s.lx}" y="${s.ly + 6}" class="cmaj">${esc(keyName(i))}</text></g>`; }).join('')}
        ${inner.map((s, i) => { const f = fnOf(i, true); return `<g class="cseg inner ${f ? `fn-${f[1]}` : 'out'}" role="button" tabindex="0" data-k="${i}" aria-label="${esc(minLbl(i))}${f ? ` (${f[0]}, ${FNL[f[1]]})` : ''}"><path d="${s.d}"/><text x="${s.lx}" y="${s.ly + 5}" class="cmin">${esc(minLbl(i))}</text></g>`; }).join('')}
        </g>
        <path d="${winPath}" class="cwindow" aria-hidden="true"/>
        ${winLbls}
        <circle cx="180" cy="180" r="62" class="ccenter"/>
        <text x="180" y="176" class="cbig">${esc(keyName(k))}</text>
        <text x="180" y="200" class="csmall">${sig === 0 ? t('noAcc') : sig > 0 ? t('sharps', { n: sig }) : t('flats', { n: -sig })}</text>
        <text x="180" y="220" class="csmall cvii">vii° ${esc(M.chordName(notes7[6], 'dim'))}</text>
      </svg></div>
      <div class="wheel-ctl"><button class="icon-btn" data-rot="-1" aria-label="${t('prog.rotLeft')}">↺</button><p class="pg-legend small"><span class="fn-dot fn-rest"></span>${FNL.rest} · <span class="fn-dot fn-away"></span>${FNL.away} · <span class="fn-dot fn-tense"></span>${FNL.tense}</p><button class="icon-btn" data-rot="1" aria-label="${t('prog.rotRight')}">↻</button></div>
      <p class="muted small center">${t('prog.wheelHint')}</p>
      <section class="card info" aria-live="polite"></section>`;
    // giro suave: se dibuja en el ángulo anterior y en el cuadro siguiente pasa al nuevo (camino más corto)
    const wheel = $('.wheel', box);
    requestAnimationFrame(() => requestAnimationFrame(() => { wheel.style.setProperty('--rot', `${c.rot}deg`); }));
    // arrastrar para girar: al soltar se fija en la tonalidad más cercana
    const svgEl = $('.wheel-svg', box); let drag = null; let dragged = false;
    const angAt = (e) => { const r = svgEl.getBoundingClientRect(); return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI; };
    svgEl.addEventListener('pointerdown', (e) => { drag = { a0: angAt(e), r0: c.rot }; dragged = false; });
    svgEl.addEventListener('pointermove', (e) => {
      if (!drag) return; let d = angAt(e) - drag.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      if (!dragged && Math.abs(d) > 8) { dragged = true; wheel.classList.add('dragging'); try { svgEl.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } }
      if (dragged) wheel.style.setProperty('--rot', `${drag.r0 + d}deg`);
    });
    const endDrag = (e) => {
      if (!drag) return; const d0 = drag; drag = null;
      if (!dragged) return;
      wheel.classList.remove('dragging');
      let d = angAt(e) - d0.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      const steps = Math.round(d / 30); const nk = (k - steps + 1200) % 12;
      setTimeout(() => { dragged = false; }, 0);
      setKey(nk, d0.r0 + d);
    };
    svgEl.addEventListener('pointerup', endDrag); svgEl.addEventListener('pointercancel', endDrag);
    $$('[data-rot]', box).forEach((b) => b.onclick = () => setKey((k + +b.dataset.rot + 12) % 12));
    function setKey(nk, fromRot) { if (fromRot != null) c.rot = fromRot; c.key = nk; save(); fifthsView(box); live(`${keyName(nk)} ${t('major')}`); }
    const notes = majorNotes(k);
    const QUAL = ['maj', 'm', 'm', 'maj', 'maj', 'm', 'dim'];
    const ROM = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
    TIP_LIVE.circles5 = () => circLive(k);
    const chordMidis = (deg) => { const base = 48 + M.pc(notes[deg]); return [0, 2, 4].map((x) => { const nn = notes[(deg + x) % 7]; let m = 48 + M.pc(nn); while (m < base) m += 12; return m; }); };
    const altMaj = altOf(k, false); const altMin = altOf(k, true);
    $('.info', box).innerHTML = `<h2>${esc(keyName(k))} ${t('major')}${altMaj ? ` <small class="muted">= ${esc(altMaj)} ${t('major')}</small>` : ''}</h2>
      <p>${t('relMinor')}: <b>${esc(M.minorName(minName(k)))}</b>${altMin ? ` <small class="muted">(= ${esc(altMin)})</small>` : ''} · ${t('keySig')}: <b>${sig === 0 ? t('noAcc') : sig > 0 ? t('sharps', { n: sig }) : t('flats', { n: -sig })}</b></p>
      <ul class="notes-line">${notes.map((n, i) => `<li class="note-pill ${i === 0 ? 'is-root' : ''}"><b>${esc(M.show(n))}</b><small>${i + 1}</small></li>`).join('')}</ul>
      <h3>${t('diatonic')}</h3>
      <div class="chord-row">${notes.map((n, i) => `<button class="chord-chip fn-${['rest', 'away', 'rest', 'away', 'tense', 'rest', 'tense'][i]}" data-deg="${i}"><small>${ROM[i]}</small><b>${esc(M.chordName(n, QUAL[i]))}</b></button>`).join('')}</div>
      <p class="small">${t('neighbors')}: <b>${esc(M.show(notes[3]))}</b> (IV) · <b>${esc(M.show(notes[4]))}</b> (V)</p>
      <button class="btn primary" id="c-prog">▶ ${t('playProg')}</button>
      <div class="row2"><button class="btn ghost" id="c-open">${t('openInScales')}: ${esc(keyName(k))} ${t('major')}</button><button class="btn ghost" id="c-open-m">${t('openInScales')}: ${esc(M.minorName(minName(k)))}</button></div>`;
    $$('.chord-chip', box).forEach((b) => b.onclick = () => A.strum(chordMidis(+b.dataset.deg)));
    $('#c-prog').onclick = () => { [0, 3, 4, 0].forEach((d, i) => setTimeout(() => A.strum(chordMidis(d)), i * 800)); };
    // abrir en Escalas conserva la tonalidad (y la notación, la afinación y el instrumento, que son globales)
    $('#c-open').onclick = () => { openScale(keyPc(k), 'ionian'); };
    $('#c-open-m').onclick = () => { openScale((keyPc(k) + 9) % 12, 'aeolian'); };
    $$('.cseg', box).forEach((g) => {
      const pick = () => { if (dragged) return; setKey(+g.dataset.k); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); setKey((c.key + d + 12) % 12); $(`.cseg[data-k="${c.key}"]`, box).focus(); }
      });
    });
  }
  /* 0.2.6.2: Terceras como cadena de acordes (no como mapa de tonalidades, que es Quintas).
     Un solo anillo de 24 casillas que alterna mayor y menor: Do · Mim · Sol · Sim · Re… cada acorde queda pegado a sus dos
     acordes parecidos (comparten dos notas). Los 7 acordes de la tonalidad forman un arco continuo coloreado por función
     (ii · IV · vi · I · iii · V · vii°), con el vii° en su lugar de la cadena. Arriba hay una lupa fija: el acorde elegido
     al centro y sus dos vecinos. Tocar un acorde lo hace sonar y gira el anillo para dejarlo en la lupa; el centro muestra
     el acorde, no la tonalidad. ↺ ↻ cambian de tonalidad. */
  /* 0.3.2: el anillo avanza de a una casilla. La tónica puede ser un acorde mayor (tonalidad mayor) o uno menor
     (tonalidad menor relativa: Re♯m usa los mismos 7 acordes que Fa♯). La tónica queda siempre arriba al centro y la
     ventana de colores se corre: en mayor cubre de −3 a +3 casillas, en menor de −2 a +4 (porque el III, su relativa
     mayor, está una casilla a la derecha). */
  const t3Key = (T) => (T % 2 ? ((T + 1) / 2) % 12 : T / 2);
  const t3Label = (T) => { const n7 = majorNotes(t3Key(T)); return T % 2 ? `${M.show(n7[5])} ${t('minor')}` : `${M.show(n7[0])} ${t('major')}`; };
  function thirdsView(box) {
    const c = S.circle;
    let T = c.t3;
    if (!Number.isInteger(T) || T < 0 || T > 23 || t3Key(T) !== c.key) T = 2 * c.key;
    c.t3 = T;
    const minorT = T % 2 === 1;
    const k = c.key;
    TIP_LIVE.circles3 = () => circLive(k);
    const sig = keySig(k);
    const notes7 = majorNotes(k);
    const FNL = { rest: t('prog.fnRest'), away: t('prog.fnAway'), tense: t('prog.fnTense') };
    const ctxName = (pc, minor) => { const base = M.keyRoot(pc, minor); const alt = M.keyAlt(pc, minor); if (!alt) return base; if (sig < 0 && base.includes('#')) return alt; if (sig > 0 && base.includes('b')) return alt; return base; };
    const I0 = minorT ? (T + 1) % 24 : T; // casilla del I de la mayor (en menor, el III)
    const relOf = (s) => { let r = ((s - I0) % 24 + 24) % 24; if (r > 12) r -= 24; return r; };
    // en la tonalidad: grado de la escala mayor y calidad; el nombre del grado y la función dependen del modo
    const IN = { '-3': [1, 'm'], '-2': [3, 'maj'], '-1': [5, 'm'], 0: [0, 'maj'], 1: [2, 'm'], 2: [4, 'maj'], 3: [6, 'dim'] };
    const ROMJ = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']; const FNJ = ['rest', 'away', 'rest', 'away', 'tense', 'rest', 'tense'];
    const ROMN = ['III', 'iv', 'v', 'VI', 'VII', 'i', 'ii°']; const FNN = ['rest', 'away', 'tense', 'away', 'tense', 'rest', 'away'];
    const ROMx = minorT ? ROMN : ROMJ; const FNx = minorT ? FNN : FNJ;
    const chordAt = (s) => {
      const j = Math.floor(s / 2); const minorSlot = s % 2 === 1; const pc = minorSlot ? (keyPc(j) + 4) % 12 : keyPc(j);
      const inn = IN[relOf(s)];
      if (inn) { const deg = inn[0]; const type = inn[1]; const nm = notes7[deg]; const names = [0, 2, 4].map((x) => notes7[(deg + x) % 7]); return { s, pc, type, nm, deg: ROMx[deg], fn: FNx[deg], label: M.chordName(nm, type), names }; }
      const type = minorSlot ? 'm' : 'maj'; const nm = ctxName(pc, minorSlot);
      const sp = M.spellChord(pc, minorSlot ? [0, 3, 7] : [0, 4, 7], type);
      const names = sp.root === nm ? sp.names : [nm, M.letterFor(nm, 3, pc + (minorSlot ? 3 : 4)), M.letterFor(nm, 5, pc + 7)].map((x, q) => x || sp.names[q]);
      return { s, pc, type, nm, deg: null, fn: null, label: M.chordName(nm, type), names };
    };
    const ivOf = (ch) => (ch.type === 'dim' ? [0, 3, 6] : ch.type === 'm' ? [0, 3, 7] : [0, 4, 7]);
    const pcsOf = (ch) => ivOf(ch).map((v) => (ch.pc + v) % 12);
    let sel = ((c.sel3 | 0) % 24 + 24) % 24;
    const nbA = (sel + 23) % 24; const nbB = (sel + 1) % 24;
    // el anillo gira solo con la tonalidad (su tónica queda arriba al centro); tocar un acorde no lo mueve
    if (c.rot3 == null || !Number.isFinite(c.rot3)) c.rot3 = -T * 15;
    const prevRot = c.rot3;
    const want = -T * 15; c.rot3 += ((want - c.rot3) % 360 + 540) % 360 - 180;
    // la ventana se corre una casilla a la derecha en las tonalidades menores
    const lensOff = minorT ? 15 : 0; const prevLens = Number.isFinite(c.lens3) ? c.lens3 : lensOff; c.lens3 = lensOff;
    const pt = (r, deg) => { const a = (deg * Math.PI) / 180; return `${(180 + r * Math.cos(a)).toFixed(1)} ${(180 + r * Math.sin(a)).toFixed(1)}`; };
    const RO = 172; const RI = 100;
    const seg = (s) => { const cen = s * 15 - 90; const a0 = cen - 7.5; const a1 = cen + 7.5; const lr = (RO + RI) / 2; const la = (cen * Math.PI) / 180; return { d: `M${pt(RI, a0)} L${pt(RO, a0)} A${RO} ${RO} 0 0 1 ${pt(RO, a1)} L${pt(RI, a1)} A${RI} ${RI} 0 0 0 ${pt(RI, a0)}Z`, lx: 180 + lr * Math.cos(la), ly: 180 + lr * Math.sin(la) }; };
    // ventana arriba: los 7 acordes de la tonalidad, 7 casillas de 15° (en mayor centrada en el I; en menor, corrida una casilla)
    const lensPath = `M${pt(RI - 5, -142.5)} L${pt(RO + 4, -142.5)} A${RO + 4} ${RO + 4} 0 0 1 ${pt(RO + 4, -37.5)} L${pt(RI - 5, -37.5)} A${RI - 5} ${RI - 5} 0 0 0 ${pt(RI - 5, -142.5)}Z`;
    const it = chordAt(sel); const a = chordAt(nbA); const b2 = chordAt(nbB);
    const keyLbl = t3Label(T);
    const segs = Array.from({ length: 24 }, (_, s) => { const ch = chordAt(s); const g = seg(s); return `<g class="cseg ${s % 2 ? 'tmin' : 'tmaj'} ${ch.fn ? `fn-${ch.fn}` : 'out'} ${s === sel ? 'pick' : ''} ${s === nbA || s === nbB ? 'nb' : ''}" role="button" tabindex="0" data-s="${s}" aria-pressed="${s === sel}" aria-label="${esc(ch.label)}${ch.fn ? ` (${ch.deg}, ${FNL[ch.fn]})` : ''}"><path d="${g.d}"/><text x="${g.lx.toFixed(1)}" y="${(g.ly + 5).toFixed(1)}" class="${s % 2 ? 'cmin' : 'cmaj'}">${esc(ch.label)}</text></g>`; }).join('');
    const sigTxt = sig === 0 ? t('noAcc') : sig > 0 ? t('sharps', { n: sig }) : t('flats', { n: -sig });
    box.innerHTML = `<p class="muted">${t('ter.sub')}</p>
      <div class="circle-wrap"><svg viewBox="0 0 360 360" class="circle wheel-svg tw" role="group" aria-label="${t('thirds')}">
        <g class="wheel" style="--rot:${prevRot}deg">${segs}</g>
        <g class="lens" style="--lrot:${prevLens}deg"><path d="${lensPath}" class="cwindow" aria-hidden="true"/></g>
        <circle cx="180" cy="180" r="96" class="ccenter"/>
        <text x="180" y="168" class="cbig">${esc(it.label)}</text>
        <text x="180" y="194" class="csmall">${esc(it.names.map((n) => M.show(n)).join(' · '))}</text>
        <text x="180" y="218" class="csmall ${it.fn ? `fn-txt fn-${it.fn}` : ''}">${esc(it.fn ? `${it.deg} · ${keyLbl}` : t('ter.outKey', { key: keyLbl }))}</text>
      </svg></div>
      <div class="wheel-ctl"><button class="icon-btn" data-rot="-1" aria-label="${t('ter.keyPrev')}">↺</button><div class="ter-legend"><p class="small center"><b>${t('ter.key')}: ${esc(keyLbl)}</b> · ${sigTxt}</p><p class="pg-legend small"><span class="fn-dot fn-rest"></span>${FNL.rest} · <span class="fn-dot fn-away"></span>${FNL.away} · <span class="fn-dot fn-tense"></span>${FNL.tense}</p></div><button class="icon-btn" data-rot="1" aria-label="${t('ter.keyNext')}">↻</button></div>
      <p class="muted small center">${t('ter.hint')}</p>
      <section class="card info" aria-live="polite"></section>`;
    const wheel = $('.wheel', box);
    const lensG = $('.lens', box);
    requestAnimationFrame(() => requestAnimationFrame(() => { wheel.style.setProperty('--rot', `${c.rot3}deg`); lensG.style.setProperty('--lrot', `${lensOff}deg`); }));
    function setT(nT, fromRot) { nT = ((nT % 24) + 24) % 24; if (fromRot != null) c.rot3 = fromRot; c.t3 = nT; c.key = t3Key(nT); c.sel3 = nT; save(); thirdsView(box); live(t3Label(nT)); }
    const svgEl = $('.wheel-svg', box); let drag = null; let dragged = false;
    const angAt = (e) => { const r = svgEl.getBoundingClientRect(); return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI; };
    svgEl.addEventListener('pointerdown', (e) => { drag = { a0: angAt(e), r0: c.rot3 }; dragged = false; });
    svgEl.addEventListener('pointermove', (e) => {
      if (!drag) return; let d = angAt(e) - drag.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      if (!dragged && Math.abs(d) > 8) { dragged = true; wheel.classList.add('dragging'); try { svgEl.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } }
      if (dragged) wheel.style.setProperty('--rot', `${drag.r0 + d}deg`);
    });
    const endDrag = (e) => {
      if (!drag) return; const d0 = drag; drag = null;
      if (!dragged) return;
      wheel.classList.remove('dragging');
      let d = angAt(e) - d0.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      setTimeout(() => { dragged = false; }, 0);
      setT(T - Math.round(d / 15), d0.r0 + d);
    };
    svgEl.addEventListener('pointerup', endDrag); svgEl.addEventListener('pointercancel', endDrag);
    // ↺ ↻ avanzan una casilla: la tónica pasa al acorde vecino (mayor ↔ menor)
    $$('[data-rot]', box).forEach((bt) => bt.onclick = () => setT(T + +bt.dataset.rot));
    const midisOf = (ch) => { const r = 48 + ch.pc; return ivOf(ch).map((v) => r + v); };
    const shared = (x, y) => { const py = pcsOf(y); return pcsOf(x).map((q, i) => (py.includes(q) ? M.show(x.names[i]) : null)).filter(Boolean).join(' + '); };
    const QUAL = ['maj', 'm', 'm', 'maj', 'maj', 'm', 'dim'];
    const ORD = minorT ? [5, 6, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6];
    const chordMidis = (deg) => { const base = 48 + M.pc(notes7[deg]); return [0, 2, 4].map((x) => { let m = 48 + M.pc(notes7[(deg + x) % 7]); while (m < base) m += 12; return m; }); };
    $('.info', box).innerHTML = `<h3>${t('ter.similar')}</h3>
      <div class="row2">${[a, b2].map((x, i) => `<button class="chord-chip ter-sim ${x.fn ? `fn-${x.fn}` : ''}" data-s="${x.s}"><b>${i === 0 ? '← ' : ''}${esc(x.label)}${i === 1 ? ' →' : ''}</b><small>${t('ter.sharesW', { notes: shared(it, x) || '—' })}</small></button>`).join('')}</div>
      <div class="row2"><button class="btn primary" id="t-play">🔊 ${t('playChord')}</button><button class="btn ghost" id="t-cmp">⇄ ${t('ter.compare')}</button></div>
      <h3>${t('diatonic')} · ${esc(keyLbl)}</h3>
      <div class="chord-row">${ORD.map((i) => `<button class="chord-chip fn-${FNx[i]}" data-deg="${i}"><small>${ROMx[i]}</small><b>${esc(M.chordName(notes7[i], QUAL[i]))}</b></button>`).join('')}</div>
      ${minorT ? `<p class="small muted">${t('ter.minorNote', { v: esc(M.chordName(notes7[2], 'm')), V: esc(M.chordName(notes7[2], 'maj')) })}</p>` : ''}`;
    $('#t-play').onclick = () => A.strum(midisOf(it));
    $('#t-cmp').onclick = () => { [it, a, it, b2].forEach((x, i) => setTimeout(() => A.strum(midisOf(x)), i * 750)); };
    $$('.info [data-deg]', box).forEach((bt) => bt.onclick = () => A.strum(chordMidis(+bt.dataset.deg)));
    // tocar un acorde: suena y queda elegido en su lugar (el foco solo se mueve con teclado, así no aparece el borde al tocar)
    function pick(s, kb) { c.sel3 = s; save(); A.strum(midisOf(chordAt(s))); thirdsView(box); if (kb) { const g = $(`.cseg[data-s="${s}"]`, box); if (g) g.focus({ preventScroll: true }); } live(chordAt(s).label); }
    $$('.ter-sim', box).forEach((bt) => bt.onclick = () => pick(+bt.dataset.s));
    $$('.cseg', box).forEach((g) => {
      g.addEventListener('click', () => { if (!dragged) pick(+g.dataset.s); });
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(+g.dataset.s, true); }
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); pick((sel + d + 24) % 24, true); }
      });
    });
  }


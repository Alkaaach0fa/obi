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
    const keyName = (i) => M.show(ctxName(keyPc(i), false));
    const minLbl = (i) => M.minorName(ctxName((keyPc(i) + 9) % 12, true));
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
      const pick = () => { if (dragged) return; setKey(+g.dataset.k); $(`.cseg[data-k="${c.key}"]`, box).focus(); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); setKey((c.key + d + 12) % 12); $(`.cseg[data-k="${c.key}"]`, box).focus(); }
      });
    });
  }
  // 0.2.5.1: Terceras con el mismo lenguaje que Quintas. Afuera van los 12 mayores (en orden de quintas) y adentro,
  // corridos media casilla, los 12 menores: la cadena zigzaguea Do → Mim → Sol → Sim… y cada acorde comparte dos notas
  // con los de al lado. El círculo gira; la ventana escalonada encierra los 6 acordes de la tonalidad (IV · I · V afuera,
  // ii · vi · iii adentro) coloreados por función. Tocar un acorde lo hace sonar y marca sus dos acordes parecidos.
  function thirdsView(box) {
    const c = S.circle;
    const k = c.key;
    TIP_LIVE.circles3 = () => circLive(k);
    const sig = keySig(k);
    const FNL = { rest: t('prog.fnRest'), away: t('prog.fnAway'), tense: t('prog.fnTense') };
    const ctxName = (pc, minor) => { const base = M.keyRoot(pc, minor); const alt = M.keyAlt(pc, minor); if (!alt) return base; if (sig < 0 && base.includes('#')) return alt; if (sig > 0 && base.includes('b')) return alt; return base; };
    // índice de la cadena: 2j = mayor j (orden de quintas), 2j+1 = menor que está entre el mayor j y el j+1 (una 3.ª mayor arriba)
    const chordAt = (s) => { const j = Math.floor(s / 2); const minor = s % 2 === 1; const pc = minor ? (keyPc(j) + 4) % 12 : keyPc(j); const nm = ctxName(pc, minor); const tri = M.triad(minor ? nm[0].toLowerCase() + nm.slice(1) : nm); return { s, j, minor, pc, nm, label: minor ? M.minorName(nm) : M.show(nm), tri }; };
    const fnOf = (s) => { const { j, minor } = chordAt(s); const rel = (j - k + 12) % 12; if (!minor) return rel === 11 ? ['IV', 'away'] : rel === 0 ? ['I', 'rest'] : rel === 1 ? ['V', 'tense'] : null; return rel === 10 ? ['ii', 'away'] : rel === 11 ? ['vi', 'rest'] : rel === 0 ? ['iii', 'rest'] : null; };
    const sel = ((c.sel3 | 0) % 24 + 24) % 24; const nbA = (sel + 23) % 24; const nbB = (sel + 1) % 24;
    if (c.rot3 == null || !Number.isFinite(c.rot3)) c.rot3 = -k * 30;
    const prevRot = c.rot3;
    const want = -k * 30; c.rot3 += ((want - c.rot3) % 360 + 540) % 360 - 180;
    const pt = (r, deg) => { const a = (deg * Math.PI) / 180; return `${(180 + r * Math.cos(a)).toFixed(1)} ${(180 + r * Math.sin(a)).toFixed(1)}`; };
    const seg24 = (s) => { const minor = s % 2 === 1; const j = Math.floor(s / 2); const cen = j * 30 - 90 + (minor ? 15 : 0); const ro = minor ? 112 : 170; const ri = minor ? 66 : 112; const a0 = cen - 15; const a1 = cen + 15; const lr = (ro + ri) / 2; const la = (cen * Math.PI) / 180; return { d: `M${pt(ri, a0)} L${pt(ro, a0)} A${ro} ${ro} 0 0 1 ${pt(ro, a1)} L${pt(ri, a1)} A${ri} ${ri} 0 0 0 ${pt(ri, a0)}Z`, lx: 180 + lr * Math.cos(la), ly: 180 + lr * Math.sin(la) }; };
    // ventana escalonada: afuera de −135° a −45°, adentro de −150° a −60°
    const winPath = `M${pt(64, -150)} L${pt(112, -150)} A112 112 0 0 1 ${pt(112, -135)} L${pt(172, -135)} A172 172 0 0 1 ${pt(172, -45)} L${pt(112, -45)} A112 112 0 0 0 ${pt(112, -60)} L${pt(64, -60)} A64 64 0 0 0 ${pt(64, -150)}Z`;
    const notes7 = majorNotes(k);
    const keyName = M.show(ctxName(keyPc(k), false));
    const segs = Array.from({ length: 24 }, (_, s) => { const ch = chordAt(s); const f = fnOf(s); const g = seg24(s); return `<g class="cseg ${ch.minor ? 'inner' : ''} ${f ? `fn-${f[1]}` : 'out'} ${s === sel ? 'pick' : ''} ${s === nbA || s === nbB ? 'nb' : ''}" role="button" tabindex="0" data-s="${s}" aria-pressed="${s === sel}" aria-label="${esc(ch.label)}${f ? ` (${f[0]}, ${FNL[f[1]]})` : ''}"><path d="${g.d}"/><text x="${g.lx.toFixed(1)}" y="${(g.ly + (ch.minor ? 5 : 6)).toFixed(1)}" class="${ch.minor ? 'cmin' : 'cmaj'}">${esc(ch.label)}</text></g>`; }).join('');
    box.innerHTML = `<p class="muted">${t('ter.sub')}</p>
      <div class="circle-wrap"><svg viewBox="0 0 360 360" class="circle wheel-svg tw" role="group" aria-label="${t('thirds')}">
        <g class="wheel" style="--rot:${prevRot}deg">${segs}</g>
        <path d="${winPath}" class="cwindow" aria-hidden="true"/>
        <circle cx="180" cy="180" r="62" class="ccenter"/>
        <text x="180" y="176" class="cbig">${esc(keyName)}</text>
        <text x="180" y="200" class="csmall">${sig === 0 ? t('noAcc') : sig > 0 ? t('sharps', { n: sig }) : t('flats', { n: -sig })}</text>
        <text x="180" y="220" class="csmall cvii">vii° ${esc(M.chordName(notes7[6], 'dim'))}</text>
      </svg></div>
      <div class="wheel-ctl"><button class="icon-btn" data-rot="-1" aria-label="${t('prog.rotLeft')}">↺</button><p class="pg-legend small"><span class="fn-dot fn-rest"></span>${FNL.rest} · <span class="fn-dot fn-away"></span>${FNL.away} · <span class="fn-dot fn-tense"></span>${FNL.tense}</p><button class="icon-btn" data-rot="1" aria-label="${t('prog.rotRight')}">↻</button></div>
      <p class="muted small center">${t('ter.hint')}</p>
      <section class="card info" aria-live="polite"></section>`;
    const wheel = $('.wheel', box);
    requestAnimationFrame(() => requestAnimationFrame(() => { wheel.style.setProperty('--rot', `${c.rot3}deg`); }));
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
      const nk = (k - Math.round(d / 30) + 1200) % 12;
      setTimeout(() => { dragged = false; }, 0);
      setKey(nk, d0.r0 + d);
    };
    svgEl.addEventListener('pointerup', endDrag); svgEl.addEventListener('pointercancel', endDrag);
    $$('[data-rot]', box).forEach((b) => b.onclick = () => setKey((k + +b.dataset.rot + 12) % 12));
    function setKey(nk, fromRot) { if (fromRot != null) c.rot3 = fromRot; c.key = nk; save(); thirdsView(box); live(`${M.show(M.keyRoot(keyPc(nk)))} ${t('major')}`); }
    const midisOf = (ch) => { const r = 48 + ch.pc; return [r, r + (ch.minor ? 3 : 4), r + 7]; };
    const it = chordAt(sel); const a = chordAt(nbA); const b2 = chordAt(nbB);
    const shared = (x, y) => x.tri.pcs.filter((q) => y.tri.pcs.includes(q)).map((q) => M.show(x.tri.notes[x.tri.pcs.indexOf(q)])).join(' + ');
    const f = fnOf(sel);
    const QUAL = ['maj', 'm', 'm', 'maj', 'maj', 'm', 'dim']; const ROM = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
    const chordMidis = (deg) => { const base = 48 + M.pc(notes7[deg]); return [0, 2, 4].map((x) => { let m = 48 + M.pc(notes7[(deg + x) % 7]); while (m < base) m += 12; return m; }); };
    $('.info', box).innerHTML = `<h2>${esc(it.label)} <small class="muted">${it.minor ? t('minor') : t('major')}</small></h2>
      <p class="small ${f ? `fn-txt fn-${f[1]}` : 'muted'}">${f ? t('ter.inKey', { deg: f[0], key: `${keyName} ${t('major')}`, fn: FNL[f[1]] }) : t('ter.outKey', { key: `${keyName} ${t('major')}` })}</p>
      <ul class="notes-line">${it.tri.notes.map((nn, q) => `<li class="note-pill ${q === 0 ? 'is-root' : ''}"><b>${esc(M.show(nn))}</b><small>${['R', it.minor ? '♭3' : '3', '5'][q]}</small></li>`).join('')}</ul>
      <h3>${t('ter.similar')}</h3>
      <div class="row2">${[a, b2].map((x) => { const fx = fnOf(x.s); return `<button class="chord-chip ter-sim ${fx ? `fn-${fx[1]}` : ''}" data-s="${x.s}"><b>${esc(x.label)}</b><small>${t('ter.sharesW', { notes: shared(it, x) })}</small></button>`; }).join('')}</div>
      <div class="row2"><button class="btn primary" id="t-play">🔊 ${t('playChord')}</button><button class="btn ghost" id="t-cmp">⇄ ${t('ter.compare')}</button></div>
      <h3>${t('diatonic')} · ${esc(keyName)} ${t('major')}</h3>
      <div class="chord-row">${notes7.map((n, i) => `<button class="chord-chip fn-${['rest', 'away', 'rest', 'away', 'tense', 'rest', 'tense'][i]}" data-deg="${i}"><small>${ROM[i]}</small><b>${esc(M.chordName(n, QUAL[i]))}</b></button>`).join('')}</div>`;
    $('#t-play').onclick = () => A.strum(midisOf(it));
    $('#t-cmp').onclick = () => { [it, a, it, b2].forEach((x, i) => setTimeout(() => A.strum(midisOf(x)), i * 750)); };
    $$('.info [data-deg]', box).forEach((bt) => bt.onclick = () => A.strum(chordMidis(+bt.dataset.deg)));
    const pick = (s) => { c.sel3 = s; save(); A.strum(midisOf(chordAt(s))); thirdsView(box); const g = $(`.cseg[data-s="${s}"]`, box); if (g) g.focus({ preventScroll: true }); live(chordAt(s).label); };
    $$('.ter-sim', box).forEach((bt) => bt.onclick = () => pick(+bt.dataset.s));
    $$('.cseg', box).forEach((g) => {
      g.addEventListener('click', () => { if (!dragged) pick(+g.dataset.s); });
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(+g.dataset.s); }
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); pick((+g.dataset.s + d + 24) % 24); }
      });
    });
  }


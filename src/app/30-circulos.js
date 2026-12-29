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
  function thirdsView(box) {
    const c = S.circle;
    TIP_LIVE.circles3 = () => circLive(c.key);
    const chain = c.mode3 === 'chain';
    const keyNotes = majorNotes(c.key);
    const keyName0 = M.show(majName(c.key));
    // cadena: cada acorde se nombra como su tonalidad (menos alteraciones; empates según la enarmonía), sin choques Fa♯/Sol♭
    const items = chain ? M.THIRDS.map((n) => { const minor = n[0] === n[0].toLowerCase(); const root = M.keyRoot(M.pc(n[0].toUpperCase() + n.slice(1)), minor); const tri = M.triad(minor ? root[0].toLowerCase() + root.slice(1) : root); return { label: minor ? M.minorName(root) : M.show(root), tri, minor, alt: M.keyAlt(M.pc(root), minor) }; })
      : [0, 2, 4, 6, 1, 3, 5].map((d) => ({ deg: d, label: keyNotes[d], tri: null }));
    const n = items.length;
    const sel = Math.min(c.sel3, n - 1);
    // 2.3: más radio y separación (24 nodos con ~46 px entre centros) para que nada se roce
    const VB = 440; const cx = VB / 2; const cy = VB / 2; const R = chain ? 182 : 160;
    const pos = (i) => ({ x: cx + R * Math.cos((i / n) * Math.PI * 2 - Math.PI / 2), y: cy + R * Math.sin((i / n) * Math.PI * 2 - Math.PI / 2) });
    const prev = (sel + n - 1) % n; const next = (sel + 1) % n;
    box.innerHTML = `<p class="muted">${chain ? t('thirdsSub') : t('diatonicThirds')}</p>
      ${seg([['chain', t('chainMode')], ['diat', t('diatonicMode', { key: keyName0 })]], chain ? 'chain' : 'diat', t('thirds'))}
      <div class="circle-wrap thirds-wrap"><svg viewBox="0 0 ${VB} ${VB}" class="circle thirds ${chain ? 'chain' : 'diat'}" role="group" aria-label="${t('thirds')}">
        <circle cx="${cx}" cy="${cy}" r="${R}" class="cring"/>
        ${items.map((it, i) => { const p = pos(i); const isMin = it.minor; const r = chain ? 21 : 30; const label = chain ? it.label : M.show(it.label); return `<g class="tnode ${i === sel ? 'sel' : ''} ${i === prev || i === next ? 'nb' : ''} ${isMin ? 'min' : ''}" role="button" tabindex="0" data-i="${i}" aria-pressed="${i === sel}" aria-label="${esc(label)}">${isMin ? `<rect x="${p.x - r}" y="${p.y - r}" width="${r * 2}" height="${r * 2}" rx="5"/>` : `<circle cx="${p.x}" cy="${p.y}" r="${r}"/>`}<text x="${p.x}" y="${p.y + (chain ? 5 : 6)}" class="${chain && label.length > 4 ? 'long' : ''}">${esc(label)}</text></g>`; }).join('')}
      </svg></div>
      <section class="card info" aria-live="polite"></section>`;
    bindRadios(box, '.seg [data-v]', (b) => { c.mode3 = b.dataset.v === 'chain' ? 'chain' : 'diat'; c.sel3 = 0; save(); thirdsView(box); });
    const info = $('.info', box);
    if (chain) {
      const it = items[sel]; const a = items[prev]; const b = items[next];
      const shared = (x, y) => x.tri.pcs.filter((p) => y.tri.pcs.includes(p)).map((p) => M.show(x.tri.notes[x.tri.pcs.indexOf(p)]));
      info.innerHTML = `<h2>${esc(it.label)} <small class="muted">${it.minor ? t('minor') : t('major')}${it.alt ? ` · = ${esc(it.minor ? M.minorName(it.alt) : M.show(it.alt))}` : ''}</small></h2>
        <ul class="notes-line">${it.tri.notes.map((nn, k) => `<li class="note-pill ${k === 0 ? 'is-root' : ''}"><b>${esc(M.show(nn))}</b><small>${['R', it.minor ? '♭3' : '3', '5'][k]}</small></li>`).join('')}</ul>
        <p>${t('shared')}: <b>${esc(a.label)}</b> → ${shared(it, a).join(' + ')} · <b>${esc(b.label)}</b> → ${shared(it, b).join(' + ')}</p>
        <button class="btn primary" id="t-play">🔊 ${t('playChord')}</button>`;
      $('#t-play').onclick = () => { const r = 48 + it.tri.pcs[0]; A.strum([r, r + (it.minor ? 3 : 4), r + 7]); };
    } else {
      const ROM = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
      const QUAL = ['maj', 'm', 'm', 'maj', 'maj', 'm', 'dim'];
      const QW = [t('major'), t('minor'), t('minor'), t('major'), t('major'), t('minor'), t('ui.disminuido')];
      const FN = [t('ui.tonica'), t('ui.subdominantePredominante'), t('ui.tonicaSustituto'), t('ui.subdominante'), t('ui.dominante'), t('ui.tonicaRelativa'), t('ui.dominanteSensible')];
      const tri = [0, 1, 2].map((x) => items[(sel + x) % n].label);
      const deg = items[sel].deg;
      info.innerHTML = `<h2>${esc(M.chordName(tri[0], QUAL[deg]))} <small class="muted">${ROM[deg]}</small></h2>
        <p class="small"><b>${esc(QW[deg])}</b> · ${t('ui.funcion')}: <b>${esc(FN[deg])}</b> · ${t('ui.en')} ${esc(keyName0)} ${t('major')}</p>
        <ul class="notes-line">${tri.map((nn, k) => `<li class="note-pill ${k === 0 ? 'is-root' : ''}"><b>${esc(M.show(nn))}</b><small>${['R', '3', '5'][k]}</small></li>`).join('')}</ul>
        <p class="small">${items.map((x) => M.show(x.label)).join(' → ')} → …</p>
        <button class="btn primary" id="t-play">🔊 ${t('playChord')}</button>`;
      $('#t-play').onclick = () => { const r = 48 + M.pc(tri[0]); A.strum(tri.map((nn) => { let m = 48 + M.pc(nn); while (m < r) m += 12; return m; })); };
    }
    $$('.tnode', box).forEach((g) => {
      const pick = (i) => { c.sel3 = i; save(); thirdsView(box); $(`.tnode[data-i="${i}"]`, box).focus(); };
      g.addEventListener('click', () => pick(+g.dataset.i));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(+g.dataset.i); }
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); pick((+g.dataset.i + d + n) % n); }
      });
    });
  }


  /* =========================== Acordes =========================== */
  const VOICING_CATS = [['all', 'vcAll'], ['open', 'vcOpen'], ['barre', 'vcBarre'], ['triad', 'vcTriad'], ['drop2', 'vcDrop2'], ['drop3', 'vcDrop3'], ['hendrix', 'vcHendrix']];
  // Nombres bien escritos de las notas del acorde
  function chordSpelling(rootPc, iv, type = S.chord.type) {
    const sp = M.spellChord(rootPc, iv, type);
    return { root: sp.root, names: sp.names, flat: sp.root.includes('b') || sp.root === 'F' };
  }

  /* ---------- Acordes: Consulta | Simulador (0.3.3: el Simulador reemplaza al Detector) ---------- */
  const chordModeSeg = () => `<div id="ch-mode">${seg([['ref', t('ui.consulta')], ['sim', t('sim.title')]], S.chord.mode === 'sim' ? 'sim' : 'ref', t('ui.modo'))}</div>`;
  const bindChordMode = () => bindRadios($('#ch-mode'), '[data-v]', (b) => { S.chord.mode = b.dataset.v; save(); teardown(); VIEWS.chords(); $(`#ch-mode [data-v="${S.chord.mode}"]`).focus(); });
  /* Nombres de un conjunto de notas: fundamental bien escrita, símbolo (el de OBI si es un tipo conocido; si no, el del motor),
     notas escritas por grado, bajo y palabras (dos líneas en castellano cuando cambian). */
  function simReadings(pcs, bassPc) {
    const known = M.identifyChord(pcs, bassPc).filter((x) => x.kind === 'exact');
    return CN.name(pcs, bassPc).slice(0, 4).map((c) => {
      const k = known.find((x) => x.root === c.root);
      const minorish = c.a.third === 'min' || c.a.fifth === 'dim';
      const rootName = k ? chordRootName(c.root, k.type) : chordRootName(c.root, minorish ? 'm' : 'maj');
      const noteOf = (x) => M.letterFor(rootName, CN.LETTER[c.roles[x]], c.root + x) || M.nameOf(c.root + x);
      const bassRel = M.mod12(c.bass - c.root);
      const bassName = noteOf(bassRel);
      let sym;
      if (k) sym = M.chordName(rootName, k.type);
      else { const raw = c.sym; sym = M.show(rootName) + (raw && M.prefs.minFmt === 'space' && /^m(?!aj)/.test(raw) ? ' ' : '') + raw; }
      const label = sym + (c.bass !== c.root ? `/${M.show(bassName)}` : '');
      const notes = c.rel.map((x) => ({ name: M.show(noteOf(x)), deg: CN.DEG_TXT[c.roles[x]], bass: x === bassRel }));
      const words = CN.words(c, { root: M.show(rootName), bass: M.show(bassName) }, S.lang);
      return { c, k, rootName, label, notes, words, inv: k ? M.CHORD_TYPES.find((x) => x[0] === k.type)[3].map((v) => M.mod12(c.root + v)).indexOf(c.bass) : -1 };
    });
  }
  function chordSimView() {
    const n = nStrings();
    let Sm = S.chord.sim;
    if (!Sm || !Array.isArray(Sm.frets) || Sm.frets.length !== n) Sm = S.chord.sim = { frets: Array(n).fill(-1), alt: 0 };
    const tun = tuning();
    view.innerHTML = `<header class="page-head compact row"><h1>${t('chordsTitle')}</h1><span class="top-spacer"></span>${headTools('chords', 'ch')}</header>
      ${chordModeSeg()}
      <div class="ctx-row">${instrumentBar()}</div>
      <section class="card sim-card">
        <p class="muted small">${t('sim.help')}</p>
        <div class="board-scroll" id="sim-board" tabindex="0"></div>
        <div class="row2 sim-acts"><button class="btn primary" id="sim-strum">🔊 ${t('sim.strum')}</button><button class="btn ghost" id="sim-arp">${t('sim.arp')}</button><button class="btn ghost" id="sim-clear">${t('clear')}</button></div>
      </section>
      <section class="card info" id="sim-res" aria-live="polite"></section>`;
    bindChordMode();
    bindInstrument(view, () => { save(); teardown(); VIEWS.chords(); });
    const played = () => Sm.frets.map((f, i) => (f >= 0 ? { s: i + 1, f, m: tun[i] + f } : null)).filter(Boolean);
    const shapeTxt = () => Sm.frets.slice().reverse().map((f) => (f < 0 ? 'x' : f)).join('-');
    // lectura actual (la misma que se muestra abajo), para escribir las notas del mástil igual que en el nombre
    const reading = () => {
      const ps = played(); const pcs = [...new Set(ps.map((p) => M.mod12(p.m)))];
      if (pcs.length < 2) return null;
      const rs = simReadings(pcs, M.mod12(Math.min(...ps.map((p) => p.m))));
      return rs[Math.min(Sm.alt || 0, rs.length - 1)] || null;
    };
    const drawBoard = () => {
      const marks = []; const rd = reading();
      const spelled = (m) => { if (rd) { const x = rd.c.rel.indexOf(M.mod12(m - rd.c.root)); if (x >= 0) return rd.notes[x].name; } return M.show(M.nameOf(m, flatTuning() || undefined)); };
      Sm.frets.forEach((f, i) => {
        if (f >= 0) marks.push({ s: i + 1, f, kind: 'note', label: spelled(tun[i] + f) });
        else marks.push({ s: i + 1, f: 0, kind: 'ghost', label: '×', dim: true });
      });
      $('#sim-board').innerHTML = M.fretboard(neckOpts({ from: 0, to: S.frets, marks, tappable: true, aria: t('sim.aria', { n }) })).svg;
      $$('#sim-board .fb-hit').forEach((h) => h.addEventListener('pointerdown', () => {
        const s = +h.dataset.s; const f = +h.dataset.f; const i = s - 1;
        if (Sm.frets[i] === f) Sm.frets[i] = -1; // tocar de nuevo la misma casilla apaga la cuerda
        else { Sm.frets[i] = f; A.playMidi(tun[i] + f, { dur: 1.1 }); }
        Sm.alt = 0; save(); drawBoard(); drawRes();
      }));
    };
    const drawRes = () => {
      const res = $('#sim-res'); const ps = played();
      $('#sim-strum').disabled = !ps.length; $('#sim-arp').disabled = !ps.length; $('#sim-clear').disabled = !ps.length;
      const pcs = [...new Set(ps.map((p) => M.mod12(p.m)))];
      const isPower = pcs.length === 2 && [5, 7].includes(M.mod12(pcs[1] - pcs[0]));
      if (pcs.length < 3 && !isPower) { res.innerHTML = `<p class="muted">${ps.length ? t('sim.need', { n: 3 - pcs.length }) : t('sim.empty')}</p>`; return; }
      const bassPc = M.mod12(Math.min(...ps.map((p) => p.m)));
      const reads = simReadings(pcs, bassPc);
      if (!reads.length) { res.innerHTML = `<p class="muted">${t('sim.noName')}</p>`; return; }
      const cur = reads[Math.min(Sm.alt || 0, reads.length - 1)];
      const fr = ps.map((p) => p.f).filter((f) => f > 0); const span = fr.length ? Math.max(...fr) - Math.min(...fr) + 1 : 0;
      const fav = { sim: true, frets: Sm.frets.slice(), tun: tuningKey(), inst: S.inst, name: cur.label, root: cur.c.root, type: cur.k ? cur.k.type : null };
      const sameSim = (a, b) => !!a.sim && !!b.sim && a.frets.join(',') === b.frets.join(',') && (a.tun || '') === (b.tun || '');
      const on = favList('ch').some((x) => sameSim(x, fav));
      res.innerHTML = `<div class="sim-head"><div><p class="pk-lbl">${t('ui.acorde')}</p><h2 class="sim-name">${esc(cur.label)}</h2></div>${starBtn(on, 'id="sim-star"')}</div>
        ${cur.words.map((w, i) => `<p class="sim-words${i ? ' alt' : ''}">${esc(w)}</p>`).join('')}
        ${capoLine(cur.c.root, (pc) => { const r2 = simReadings(pcs.map((p) => M.mod12(p + (S.capoView === 'real' ? -capoN() : capoN()))), M.mod12(bassPc + (S.capoView === 'real' ? -capoN() : capoN())))[Math.min(Sm.alt || 0, 3)]; return r2 ? r2.label : M.show(M.nameOf(pc)); })}
        <ul class="notes-line sim-notes">${cur.notes.map((x) => `<li class="note-pill ${x.deg === '1' ? 'is-root' : ''}"><b>${esc(x.name)}</b><small>${esc(x.deg)}${x.bass ? ` · ${t('ui.bajo')}` : ''}</small></li>`).join('')}</ul>
        <p class="small sim-shape">${t('sim.shape')}: <b>${shapeTxt()}</b>${span > 5 ? ` · <span class="warn-txt">${t('sim.wide', { n: span })}</span>` : ''}</p>
        ${reads.length > 1 ? `<p class="small">${t('ui.tambienPuedeLeerseComo')}:</p><div class="chip-row">${reads.map((r, i) => (i === (Sm.alt || 0) ? '' : `<button class="chip" data-salt="${i}">${esc(r.label)}</button>`)).join('')}</div>` : ''}
        ${cur.k ? `<div class="row2"><button class="btn ghost" id="sim-ref">${t('ui.verEnConsulta')} →</button></div>` : ''}`;
      $$('[data-salt]', res).forEach((b) => b.onclick = () => { Sm.alt = +b.dataset.salt; save(); drawBoard(); drawRes(); live($('.sim-name', res).textContent); });
      $('#sim-star').onclick = () => { favToggle('ch', fav, sameSim); drawRes(); };
      const ref = $('#sim-ref');
      if (ref) ref.onclick = () => {
        const bass = cur.c.bass === cur.c.root ? 'root' : cur.inv > 0 ? `i${cur.inv}` : cur.c.bass;
        Object.assign(S.chord, { root: cur.c.root, type: cur.k.type, bass, mode: 'ref', cat: 'all' });
        save(); teardown(); VIEWS.chords();
      };
    };
    $('#sim-strum').onclick = () => A.strum(played().map((p) => p.m).sort((a, b) => a - b));
    $('#sim-arp').onclick = () => { played().map((p) => p.m).sort((a, b) => a - b).forEach((m, i) => setTimeout(() => A.playMidi(m, { dur: 1.4 }), i * 230)); };
    $('#sim-clear').onclick = () => { Sm.frets = Array(n).fill(-1); Sm.alt = 0; save(); drawBoard(); drawRes(); };
    drawBoard(); drawRes();
    const fs = Sm.frets.filter((f) => f > 0);
    if (fs.length) scrollToFret($('#sim-board'), Math.min(...fs)); else if (S.lefty) scrollToFret($('#sim-board'), 0);
  }

  VIEWS.chords = () => {
    const c0 = S.chord;
    if (c0.mode === 'det') c0.mode = 'sim'; // el Detector pasó a ser el Simulador
    if (c0.mode === 'sim') return chordSimView();
    let selV = -1; let voicingList = [];
    // favorito: el acorde (sin posición) o la posición elegida con la afinación en que se guardó
    const chFav = (v) => ({ root: c0.root, type: c0.type, bass: c0.bass, frets: v ? v.frets.slice() : null, tun: v ? tuningKey() : null, inst: S.inst });
    const updVFav = () => {
      const b = $('#ch-vfav'); if (!b) return;
      const v = selV >= 0 ? voicingList[selV] : null; const on = favHasCh(chFav(v));
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      b.querySelector('.st').textContent = on ? '★' : '☆';
      b.querySelector('.tx').textContent = on ? t('favRemove') : v ? t('favSaveVoicing') : t('favSaveChord');
    };
    const GRP_SHORT = { tri: t('ui.triadas'), sev: t('ui.septimas'), ext: t('ui.extendidos'), alt: t('ui.alterados') };
    view.innerHTML = `
      <header class="page-head compact row"><h1>${t('chordsTitle')}</h1><span class="top-spacer"></span>${headTools('chords', 'ch')}</header>
      ${chordModeSeg()}
      <button class="picker" data-open-sheet="pick" aria-haspopup="dialog"><span class="pk-lbl">${t('ui.acorde')} · ${M.CHORD_TYPES.length} ${t('ui.tipos')}</span><b id="ch-pk-name"></b><small id="ch-pk-notes"></small><span class="caret" aria-hidden="true">▾</span></button>
      <div class="ctx-row">${instrumentBar()}</div>
      <div class="toolbar" role="toolbar" aria-label="${t('chordsTitle')}">
        ${tbBtn('id="ch-play"', '🔊', t('ui.tocar'))}
        ${tbBtn('data-open-sheet="scales" aria-haspopup="dialog"', '🎼', t('ui.escalas2'))}
        ${tbBtn('id="ch-share"', '📤', t('ui.compartir'))}
        ${tbBtn(`id="ch-land" aria-label="${t('landscape')}"`, icon('expand', 18), t('ui.horizontal'))}
        ${tbBtn('data-open-sheet="more" aria-haspopup="dialog" aria-label="' + t('ui.masOpciones') + '"', '⋯', t('ui.mas'))}
      </div>
      <section class="card info" id="ch-info" aria-live="polite"></section>
      <section class="card" id="ch-vbox">
        <h2>${t('voicings')}</h2>
        <div class="chip-scroll" role="radiogroup" aria-label="${t('voicings')}" id="ch-cats"></div>
        <p class="muted small" id="ch-vmsg"></p>
        <div class="dg-tools" id="ch-dgtools"><span class="ctx-lbl">${t('dg.size')}</span><div id="ch-dgsize">${seg([['1', t('dg.s1')], ['1.4', t('dg.s2')], ['1.8', t('dg.s3')]], String(S.dgSize || 1), t('dg.size'))}</div></div>
        <div class="vwrap"><div class="vgrid carousel" id="ch-vgrid" role="list" style="--dg:${S.dgSize || 1}"></div></div>
        <div class="vcount" id="ch-vcount" hidden><div class="vbar" aria-hidden="true"><i></i></div><span aria-live="polite"></span></div>
        <div class="fav-row"><button class="btn ghost small star-cta" id="ch-vfav" aria-pressed="false"><span class="st" aria-hidden="true">☆</span> <span class="tx"></span></button></div>
        <details class="dg-how"><summary>${t('dg.how')}</summary><ul class="small">${['dg.h1', 'dg.h2', 'dg.h3', 'dg.h4', 'dg.h5'].map((k) => `<li>${t(k)}</li>`).join('')}</ul></details>
      </section>
      <p class="muted small">${t('chordLegend')}</p>
      <div class="board-scroll" id="ch-board" tabindex="0"></div>
      ${sheetSrc('pick', t('ui.elegirAcorde'), `
        <h3 class="lbl">${t('root')}</h3><div id="ch-roots">${rootGrid(c0.root, t('root'))}</div>
        <h3 class="lbl">${t('chordType')}</h3>
        <div id="ch-grp">${seg(M.CHORD_GROUPS.map(([g]) => [g, GRP_SHORT[g]]), (M.CHORD_TYPES.find((x) => x[0] === c0.type) || M.CHORD_TYPES[1])[4], t('chordType'))}</div>
        <div class="res-chips" id="ch-types" role="radiogroup" aria-label="${t('chordType')}"></div>
        <label class="field"><span>${t('bassInv')}</span><select id="ch-bass"></select></label>
        <button class="btn primary big" data-close-sheet>${t('ui.listo')}</button>`)}
      ${sheetSrc('scales', t('compatScales'), '<section id="ch-scales"></section>')}
      ${sheetSrc('more', t('ui.masOpciones'), `
        <div class="menu-list">
          <button class="menu-item" id="ch-copy">📋 <span>${t('copyText')}</span></button>
          <button class="menu-item" data-go-int>🎯 <span>${t('ui.intervalosConsultaYPractica')}</span></button>
        </div>
        ${fretSelect('ch-frets')}
        <div id="ch-list"></div>`)}`;
    let grp = (M.CHORD_TYPES.find((x) => x[0] === c0.type) || M.CHORD_TYPES[1])[4];
    const drawTypes = () => {
      const box = $('#ch-types');
      box.innerHTML = M.CHORD_TYPES.filter((x) => x[4] === grp).map(([id, es, en]) => `<button class="chip ${id === c0.type ? 'on' : ''}" role="radio" aria-checked="${id === c0.type}" data-type="${id}">${esc(S.lang === 'en' ? en : es)}</button>`).join('');
      bindRadios(box, '[data-type]', (b) => { c0.type = b.dataset.type; selV = -1; drawTypes(); draw(); $(`#ch-types [data-type="${c0.type}"]`).focus(); });
    };
    bindRadios($('#ch-grp'), '[data-v]', (b) => { grp = b.dataset.v; $$('#ch-grp [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); drawTypes(); });
    drawTypes();
    const curType = () => M.CHORD_TYPES.find((x) => x[0] === c0.type) || M.CHORD_TYPES[1];
    const bassPcOf = (iv) => {
      if (c0.bass === 'root') return null;
      const inv = { i1: 1, i2: 2, i3: 3 }[c0.bass];
      if (inv) { const base = iv.filter((v) => v < 12); return base[inv] != null ? M.mod12(c0.root + base[inv]) : null; }
      return +c0.bass;
    };
    const fillBass = (iv, names) => {
      const base = iv.filter((v) => v < 12);
      const opts = [['root', t('invRoot')]];
      if (base.length >= 3) { opts.push(['i1', `${t('inv1')} (/${M.show(names[1])})`]); opts.push(['i2', `${t('inv2')} (/${M.show(names[2])})`]); }
      if (base.length >= 4) opts.push(['i3', `${t('inv3')} (/${M.show(names[3])})`]);
      const sel = $('#ch-bass');
      sel.innerHTML = opts.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('') + `<optgroup label="${t('slashBass')}">${M.SHARP.map((_, p) => `<option value="${p}">/${esc(rootLabel(p))}</option>`).join('')}</optgroup>`;
      if (!opts.some((o) => o[0] === c0.bass) && !/^\d+$/.test(String(c0.bass))) c0.bass = 'root';
      sel.value = String(c0.bass);
    };
    const draw = () => {
      const ty = curType();
      const iv = ty[3];
      const { root: rootName, names, flat } = chordSpelling(c0.root, iv, c0.type);
      fillBass(iv, names);
      const bassPc = bassPcOf(iv);
      const pcs = iv.map((v) => M.mod12(c0.root + v));
      const tun = tuning();
      const sym = M.chordSymbol(c0.type);
      const bassName = bassPc == null ? '' : M.show(pcs.includes(bassPc) ? names[pcs.indexOf(bassPc)] : M.nameOf(bassPc, flat));
      const title = `${M.chordName(rootName, c0.type)}${bassName ? `/${bassName}` : ''}`;
      // mástil: todas las notas del acorde (y la del bajo si es slash)
      const marks = [];
      tun.forEach((open, i) => {
        for (let f = 0; f <= S.frets; f++) {
          const pc = M.mod12(open + f);
          const k = pcs.indexOf(pc);
          if (k < 0) { if (bassPc === pc) marks.push({ s: i + 1, f, kind: 'alt', label: '/', name: bassName }); continue; }
          const v = iv[k];
          marks.push({ s: i + 1, f, kind: v === 0 ? 'root' : v >= 13 || (v === 2 && c0.type !== 'sus2') ? 'alt' : 'note', label: M.chordDegree(v, c0.type), name: M.show(names[k]) });
        }
      });
      const use = TH.chordUse(c0.type, S.lang);
      $('#ch-pk-name').textContent = `${title} · ${S.lang === 'en' ? ty[2] : ty[1]}`;
      $('#ch-pk-notes').textContent = names.map((n) => M.show(n)).join(' · ');
      $('#ch-info').innerHTML = `<h2>${esc(title)} <small class="muted">${esc(S.lang === 'en' ? ty[2] : ty[1])}</small></h2>${capoLine(c0.root, (pc) => chordLabel(pc, c0.type))}
        <ul class="notes-line">${iv.map((v, k) => `<li class="note-pill ${v === 0 ? 'is-root' : ''}"><b>${esc(M.show(names[k]))}</b><small>${M.chordDegree(v, c0.type)}</small></li>`).join('')}${bassName && !pcs.includes(bassPc) ? `<li class="note-pill"><b>${esc(bassName)}</b><small>${t('bassNote')}</small></li>` : ''}</ul>
        ${use ? `<details class="use-d"><summary>💡 ${t('ui.dondeSeUsa')}</summary><p class="use small"><span>${esc(use)}</span></p></details>` : ''}`;
      // voicings
      const cats = VOICING_CATS.filter(([id]) => id !== 'hendrix' || iv.includes(15));
      if (!cats.some(([id]) => id === c0.cat)) c0.cat = 'all';
      $('#ch-cats').innerHTML = cats.map(([id, k]) => `<button role="radio" aria-checked="${id === c0.cat}" data-v="${id}" class="chip ${id === c0.cat ? 'on' : ''}">${t(k)}</button>`).join('');
      bindRadios($('#ch-cats'), '[data-v]', (b) => { c0.cat = b.dataset.v; selV = -1; draw(); });
      // 0.3.2.1: tamaño de los diagramas (baja visión): agranda tarjeta, dibujo, dedos y rótulo del capotraste
      bindRadios($('#ch-dgsize'), '[data-v]', (b) => { S.dgSize = +b.dataset.v; save(); $('#ch-vgrid').style.setProperty('--dg', S.dgSize); $('#ch-vgrid').dispatchEvent(new Event('scroll')); live(b.textContent); });
      const vbox = $('#ch-vbox');
      if (isBass()) {
        vbox.querySelector('#ch-cats').hidden = true; $('#ch-dgtools').hidden = true;
        $('#ch-vmsg').textContent = t('bassArp');
        $('#ch-vgrid').innerHTML = '';
        voicingList = [];
        $('#ch-vcount').hidden = true;
      } else {
        vbox.querySelector('#ch-cats').hidden = false; $('#ch-dgtools').hidden = false;
        voicingList = TH.voicings(tun, c0.root, iv, { bassPc, cat: c0.cat, frets: S.frets, typeId: c0.type });
        if (favPending) { const k = voicingList.findIndex((v) => v.frets.join(',') === favPending); if (k >= 0) selV = k; favPending = null; }
        $('#ch-vmsg').textContent = voicingList.length ? t('vcHelp') : t('vcNone');
        $('#ch-vgrid').innerHTML = voicingList.map((v, i) => {
          const roots = v.frets.map((f, j) => (f >= 0 && M.mod12(tun[j] + f) === M.mod12(c0.root) ? j + 1 : 0)).filter(Boolean);
          const desc = v.frets.slice().reverse().map((f) => (f < 0 ? 'x' : f)).join('-');
          const INV = [t('ui.fundamental'), t('ui.n1AInv'), t('ui.n2AInv'), t('ui.n3AInv')];
          const invTxt = v.inv >= 0 ? INV[v.inv] : `/${M.show(M.nameOf(v.bassPc, flat))}`;
          const extra = `${invTxt}${v.barre ? ` · ${t('ui.cejilla')} ${v.barre.fret}` : ''}`;
          // 2.4.1: solo se dibujan de inmediato los primeros diagramas; el resto al acercarse al deslizar
          const dia = i < VC_EAGER ? M.chordDiagram(v.frets, v.labels, { lefty: S.lefty, title: desc, rootStrings: roots, fingers: v.fingers, barre: v.barre, capo: capoN(), capoLbl: t('capo.diag', { n: capoN() }) }) : '<span class="cd-ph" aria-hidden="true"></span>';
          const fv = favHasCh(chFav(v));
          return `<button class="vcard ${i === selV ? 'on' : ''}" role="listitem" data-vi="${i}" aria-pressed="${i === selV}" aria-label="${esc(title)}: ${desc}, ${esc(extra)}, ${i + 1} ${t('ui.de')} ${voicingList.length}${fv ? `, ${esc(t('fav'))}` : ''}">${fv ? '<span class="v-star" aria-hidden="true">★</span>' : ''}${dia}<small>${desc}</small><small class="v-extra">${esc(extra)}</small></button>`;
        }).join('');
        // indicador de scroll del carrusel: contador + barra de progreso
        const grid = $('#ch-vgrid'); const cnt = $('#ch-vcount');
        const updCount = () => {
          if (!voicingList.length) { cnt.hidden = true; return; }
          cnt.hidden = false;
          const cards = $$('.vcard', grid); const cw = cards[0] ? cards[0].offsetWidth + 8 : 140;
          const first = Math.min(voicingList.length, Math.round(grid.scrollLeft / cw) + 1);
          const vis = Math.max(1, Math.floor(grid.clientWidth / cw));
          const last = Math.min(voicingList.length, first + vis - 1);
          cnt.querySelector('span').textContent = `${first}${last > first ? `–${last}` : ''} / ${voicingList.length}`;
          const max = grid.scrollWidth - grid.clientWidth;
          cnt.querySelector('i').style.width = `${max > 0 ? Math.max(8, (grid.clientWidth / grid.scrollWidth) * 100) : 100}%`;
          cnt.querySelector('i').style.marginLeft = `${max > 0 ? (grid.scrollLeft / grid.scrollWidth) * 100 : 0}%`;
          grid.classList.toggle('more-r', grid.scrollLeft < max - 4); grid.classList.toggle('more-l', grid.scrollLeft > 4);
        };
        const fillLazy = () => {
          const lim = grid.scrollLeft + grid.clientWidth * 2.2;
          $$('.cd-ph', grid).forEach((ph) => {
            const b = ph.parentElement; if (b.offsetLeft > lim) return;
            const v = voicingList[+b.dataset.vi]; const desc = v.frets.slice().reverse().map((f) => (f < 0 ? 'x' : f)).join('-');
            const roots = v.frets.map((f, j) => (f >= 0 && M.mod12(tun[j] + f) === M.mod12(c0.root) ? j + 1 : 0)).filter(Boolean);
            ph.outerHTML = M.chordDiagram(v.frets, v.labels, { lefty: S.lefty, title: desc, rootStrings: roots, fingers: v.fingers, barre: v.barre, capo: capoN(), capoLbl: t('capo.diag', { n: capoN() }) });
          });
        };
        grid.onscroll = () => requestAnimationFrame(() => { updCount(); fillLazy(); });
        requestAnimationFrame(() => { updCount(); fillLazy(); });
        $$('.vcard', vbox).forEach((b) => b.onclick = () => {
          selV = +b.dataset.vi === selV ? -1 : +b.dataset.vi;
          const v = voicingList[+b.dataset.vi];
          A.strum(v.frets.map((f, j) => (f < 0 ? null : tun[j] + f)).filter((x) => x != null).sort((x, y) => x - y));
          drawBoard(); $$('.vcard', vbox).forEach((x) => { x.classList.toggle('on', +x.dataset.vi === selV); x.setAttribute('aria-pressed', +x.dataset.vi === selV); });
          updVFav();
        });
        if (selV >= 0) requestAnimationFrame(() => { const el = $(`.vcard[data-vi="${selV}"]`, vbox); if (el) grid.scrollLeft = Math.max(0, el.offsetLeft - 8); fillLazy(); });
      }
      const drawBoard = () => {
        let mk = marks;
        if (selV >= 0 && voicingList[selV]) { const v = voicingList[selV]; mk = marks.map((m) => ({ ...m, dim: v.frets[m.s - 1] !== m.f })); }
        $('#ch-board').innerHTML = board(mk, { what: title }).svg;
        bindBoardTaps($('#ch-board'));
        if (selV >= 0 && voicingList[selV]) { const fs = voicingList[selV].frets.filter((f) => f > 0); if (fs.length) scrollToFret($('#ch-board'), Math.min(...fs)); else if (S.lefty) scrollToFret($('#ch-board'), 0); } else if (S.lefty) scrollToFret($('#ch-board'), 0);
      };
      drawBoard();
      updVFav();
      $('#ch-vfav').onclick = () => {
        const v = selV >= 0 ? voicingList[selV] : null;
        favToggle('ch', chFav(v), sameCh); updVFav();
        if (v) { const card = $(`.vcard[data-vi="${selV}"]`); if (card) { const st = card.querySelector('.v-star'); if (favHasCh(chFav(v))) { if (!st) card.insertAdjacentHTML('afterbegin', '<span class="v-star" aria-hidden="true">★</span>'); } else if (st) st.remove(); } }
      };
      $('#ch-list').innerHTML = positionsList(marks);
      // escalas y modos compatibles
      const scs = TH.scalesForChord(c0.root, bassPc == null ? pcs : [...pcs, bassPc]);
      $('#ch-scales').innerHTML = `<p class="muted small">${t('compatHelp')}</p><div class="res-chips">${scs.map((r, i) => `<button class="chip res" data-sci="${i}">${esc(M.scaleTitle(M.show(M.spellBest(r.root, M.SCALES[r.id].iv).root), M.SCALES[r.id], S.lang))}</button>`).join('') || `<span class="muted small">${t('noResults')}</span>`}</div>`;
      $$('[data-sci]').forEach((b) => b.onclick = () => { closeSheet(); const r = scs[+b.dataset.sci]; openScale(r.root, r.id); });
      $('#ch-play').onclick = () => {
        if (selV >= 0 && voicingList[selV]) { const v = voicingList[selV]; A.strum(v.frets.map((f, j) => (f < 0 ? null : tun[j] + f)).filter((x) => x != null).sort((x, y) => x - y)); return; }
        const low = Math.min(...tun);
        let base = low; while (M.mod12(base) !== c0.root) base++;
        if (base - low > 7 && base - 12 >= low) base -= 12;
        const notes = iv.map((v) => base + v + (v < 12 && iv.length > 3 && v > 0 ? 12 : 0)).sort((x, y) => x - y);
        if (bassPc != null) { let bm = base - 12; while (M.mod12(bm) !== bassPc) bm++; if (bm < low) bm += 12; A.strum([bm, ...notes.filter((n) => n > bm)]); } else A.strum(notes);
      };
      const lines = [names.map((n) => M.show(n)).join(' · '), iv.map((v) => M.chordDegree(v, c0.type)).join(' '), `${t('tuning')}: ${tuningText()}`];
      $('#ch-share').onclick = () => { const v = selV >= 0 ? voicingList[selV] : null; SH.shareCard({ title, lines: v ? [...lines, `${t('voicing')}: ${v.frets.slice().reverse().map((f) => (f < 0 ? 'x' : f)).join('-')}`] : lines, svg: $('#ch-board svg'), file: `OBI ${title}`, t }); };
      $('#ch-copy').onclick = () => SH.copyText(`${title}\n${t('notes')}: ${names.map((n) => M.show(n)).join(' ')}\n${t('degrees')}: ${iv.map((v) => M.chordDegree(v, c0.type)).join(' ')}\n${selV >= 0 && voicingList[selV] ? `${t('voicing')}: ${voicingList[selV].frets.slice().reverse().map((f) => (f < 0 ? 'x' : f)).join('-')}\n` : ''}${t('tuning')}: ${tuningText()}${use ? `\n${use}` : ''}\n— OBI`, t);
      save();
    };
    bindRadios(view, '#ch-roots .root-btn', (btn) => { c0.root = +btn.dataset.root; selV = -1; $$('#ch-roots .root-btn').forEach((x) => { x.classList.toggle('on', x === btn); x.setAttribute('aria-checked', x === btn); }); draw(); });
    $('#ch-bass').onchange = (e) => { c0.bass = e.target.value; selV = -1; draw(); };
    $('#ch-frets').onchange = (e) => { S.frets = +e.target.value; save(); selV = -1; draw(); };
    $('#ch-land').onclick = () => landscape(() => ({ marks: currentMarks() }), $('#ch-info h2').firstChild.textContent.trim());
    const currentMarks = () => {
      const ty = curType(); const pcs = ty[3].map((v) => M.mod12(c0.root + v)); const out = [];
      tuning().forEach((o, i) => { for (let f = 0; f <= S.frets; f++) { const k = pcs.indexOf(M.mod12(o + f)); if (k >= 0) out.push({ s: i + 1, f, kind: ty[3][k] === 0 ? 'root' : 'note', label: M.chordDegree(ty[3][k], c0.type) }); } });
      return out;
    };
    bindChordMode();
    bindInstrument(view, () => { teardown(); VIEWS.chords(); });
    draw();
  };


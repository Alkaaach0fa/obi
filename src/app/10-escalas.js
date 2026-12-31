  /* =========================== Escalas =========================== */
  const ZONES = [['z0', 0, 4], ['z3', 3, 7], ['z5', 5, 9], ['z7', 7, 11], ['z9', 9, 13], ['z12', 12, 16], ['z15', 15, 19], ['z19', 19, 24]];

  function scaleMarks(rootPc, sc, view) {
    const sp = M.spellBest(rootPc, sc.iv);
    const tun = tuning();
    const marks = [];
    tun.forEach((open, i) => {
      for (let f = 0; f <= S.frets; f++) {
        const rel = M.mod12(open + f - rootPc);
        const k = sc.iv.indexOf(rel);
        if (k < 0) continue;
        const name = M.show(sp.notes[k]);
        const label = view === 'degrees' ? String(k + 1) : view === 'intervals' ? M.INTERVALS[rel] : view === 'none' ? '' : name;
        marks.push({ s: i + 1, f, m: open + f, pc: M.mod12(open + f), kind: rel === 0 ? 'root' : 'note', label, name, deg: k });
      }
    });
    return { marks, sp };
  }
  // Posiciones según el sistema elegido: zonas, CAGED o 3NPS
  function scalePositions(sys, rootPc, sc) {
    const tun = tuning();
    if (sys === 'zones') {
      return ZONES.filter((z) => z[1] < S.frets).map(([id, a, b]) => {
        const bb = Math.min(b, S.frets); const cells = [];
        tun.forEach((o, i) => { for (let f = a; f <= bb; f++) if (sc.iv.includes(M.mod12(o + f - rootPc))) cells.push({ s: i + 1, f, m: o + f }); });
        return { id, label: t('fretsRange', { a, b: bb }), cells, a, b: bb };
      });
    }
    if (sys === 'caged') {
      if (isBass()) return null;
      const ps = TH.cagedPositions(tun, rootPc, sc.iv, S.frets);
      return ps && ps.map((p) => ({ ...p, label: `${p.shape} · ${t('fretsRange', { a: p.a, b: p.b })}` }));
    }
    if (sys === '3nps') {
      return TH.npsPositions(tun, rootPc, sc.iv, S.frets).map((p, i) => ({ ...p, label: `${t('posN', { n: i + 1 })} (${t('fromDeg', { d: p.deg + 1 })}) · ${t('fretsRange', { a: p.a, b: p.b })}` }));
    }
    return [];
  }

  // Buscador: nombres (ES/EN y alias), tónica + nombre, notas (C D Eb…), grados (1 b3 5…) o pasos (T S T / W H W / 2 1 2)
  const DEG_SEMI = { 1: 0, b2: 1, 2: 2, '#2': 3, b3: 3, 3: 4, 4: 5, '#4': 6, b5: 6, 5: 7, '#5': 8, b6: 8, 6: 9, bb7: 9, b7: 10, 7: 11, b9: 1, 9: 2, '#9': 3, 11: 5, '#11': 6, b13: 8, 13: 9 };
  function searchScales(q) {
    const raw = q.trim();
    if (!raw) return [];
    const toks = raw.replace(/[,;]/g, ' ').split(/\s+/).filter(Boolean);
    const all = Object.values(M.SCALES);
    const setKey = (arr) => [...new Set(arr.map(M.mod12))].sort((a, b) => a - b).join(',');
    const out = [];
    // 1) notas
    const notes = toks.map(M.parseNote);
    if (toks.length >= 3 && notes.every(Boolean)) {
      const pcs = notes.map(M.pc);
      const qk = setKey(pcs);
      const qs = new Set(pcs);
      for (let r = 0; r < 12; r++) {
        all.forEach((sc) => {
          const set = sc.iv.map((v) => M.mod12(v + r));
          const k = setKey(set);
          if (k === qk) out.push({ root: r, id: sc.id, kind: 'exact', score: r === pcs[0] ? 0 : 1 });
          else if ([...qs].every((x) => set.includes(x)) && set.length <= 9) out.push({ root: r, id: sc.id, kind: 'contains', score: 2 + set.length - qs.size + (r === pcs[0] ? 0 : 0.5) });
        });
      }
      return out.sort((a, b) => a.score - b.score).slice(0, 40);
    }
    // 2) grados
    const degs = toks.map((x) => x.replace('♭', 'b').replace('♯', '#'));
    if (toks.length >= 2 && degs.every((d) => d in DEG_SEMI)) {
      const qs = degs.map((d) => DEG_SEMI[d]);
      const qk = setKey([0, ...qs]);
      all.forEach((sc) => {
        const k = setKey(sc.iv);
        if (k === qk) out.push({ root: null, id: sc.id, kind: 'exact', score: 0 });
        else if (qs.every((v) => sc.iv.includes(v))) out.push({ root: null, id: sc.id, kind: 'contains', score: 1 + sc.iv.length });
      });
      return out.sort((a, b) => a.score - b.score).slice(0, 40);
    }
    // 3) pasos
    const STEP = { t: 2, w: 2, s: 1, h: 1, 't½': 3, 'w½': 3, '2t': 4, '2w': 4 };
    let steps = toks.flatMap((x) => (/^[tswh]{3,}$/i.test(x) ? x.split('') : [x])).map((x) => norm(x).replace('-', ''));
    steps = steps.filter((x) => x !== '–' && x !== '');
    if (steps.length >= 3 && steps.every((x) => x in STEP || /^[1-4]$/.test(x))) {
      const vals = steps.map((x) => STEP[x] ?? +x);
      const iv = [0]; vals.forEach((v) => iv.push(iv[iv.length - 1] + v));
      if (iv[iv.length - 1] === 12) iv.pop();
      const qk = setKey(iv);
      all.forEach((sc) => {
        if (setKey(sc.iv) === qk) out.push({ root: null, id: sc.id, kind: 'exact', score: 0 });
        else if (sc.iv.slice(0, iv.length).join() === iv.join()) out.push({ root: null, id: sc.id, kind: 'contains', score: 1 });
      });
      if (out.length) return out.sort((a, b) => a.score - b.score).slice(0, 40);
    }
    // 4) texto (con tónica opcional: "Mi frigio", "C# dorian")
    let root = null;
    let words = toks.slice();
    if (words.length > 1) {
      const first = M.parseNote(words[0]); const last = M.parseNote(words[words.length - 1]);
      if (first) { root = M.pc(first); words = words.slice(1); } else if (last) { root = M.pc(last); words = words.slice(0, -1); }
    } else if (words.length === 1 && M.parseNote(words[0]) && words[0].length <= 3) {
      root = M.pc(M.parseNote(words[0])); words = [];
    }
    const ws = words.map(norm).filter((w) => !['escala', 'scale', 'de', 'en', 'in', 'modo', 'mode'].includes(w));
    all.forEach((sc) => {
      const sty = sc.styles.map((k) => `${M.styleName(k, 'es')} ${M.styleName(k, 'en')}`).join(' ');
      const hay = norm(`${sc.es} ${sc.en} ${sc.alias} ${sty} ${M.groupName(sc.group, 'es')} ${M.groupName(sc.group, 'en')}`);
      if (ws.length && !ws.every((w) => hay.includes(w))) return;
      const nm = norm(S.lang === 'en' ? sc.en : sc.es);
      // un estilo ("metal", "jazz"): primero las escalas donde ese estilo es el uso principal
      const si = ws.length ? sc.styles.findIndex((k) => norm(M.styleName(k, 'es')).startsWith(ws[0]) || norm(M.styleName(k, 'en')).startsWith(ws[0])) : -1;
      const ci = COMMON_SCALES.indexOf(sc.id); // en un estilo, las escalas de uso común van primero
      const score = ws.length ? (nm.startsWith(ws[0]) ? 0 : si >= 0 ? 1 + si * 0.3 + (ci >= 0 ? ci * 0.01 - 1 : 0) : nm.includes(ws[0]) ? 2 : 3) : 4;
      out.push({ root, id: sc.id, kind: 'name', score, style: si >= 0 });
    });
    return out.sort((a, b) => a.score - b.score).slice(0, 60);
  }

  // Detector: escalas que contienen todas las notas marcadas. Primero las de uso común, luego el resto.
  const COMMON_SCALES = ['ionian', 'aeolian', 'pmin', 'pmaj', 'dorian', 'mixolydian', 'harmonicMinor', 'blues', 'melodicMinor', 'phrygian', 'lydian', 'bluesM', 'phrygianDom', 'locrian'];
  function detectScales(pcs, bassPc, all) {
    const out = [];
    Object.entries(M.SCALES).forEach(([id, sc]) => {
      const ci = COMMON_SCALES.indexOf(id);
      if (!all && ci < 0) return;
      if (id === 'chromatic') return;
      for (let r = 0; r < 12; r++) {
        const set = new Set(sc.iv.map((v) => M.mod12(r + v)));
        if (!pcs.every((p) => set.has(p))) continue;
        const exact = set.size === pcs.length;
        const score = (ci >= 0 ? ci : 40) * 2.5 + (set.size - pcs.length) * 3 + (r === bassPc ? -6 : 0) + (exact ? -8 : 0);
        out.push({ id, root: r, common: ci >= 0, exact, score });
      }
    });
    return out.sort((a, b) => a.score - b.score);
  }

  VIEWS.scales = () => {
    const sc0 = S.scale;
    const det = { on: false, picks: [] };
    const VIEWS_OPTS = [['notes', t('viewNotes')], ['intervals', t('ui.intervalos')], ['degrees', t('ui.grados')], ['none', t('ui.puntos')]];
    view.innerHTML = `
      <header class="page-head compact row"><h1>${t('scalesTitle')}</h1><span class="top-spacer"></span>${headTools('scales', 'sc')}</header>
      <button class="picker" data-open-sheet="pick" aria-haspopup="dialog" id="sc-picker"><span class="pk-lbl">${t('scale')} · ${Object.keys(M.SCALES).length} ${t('ui.escalas')}</span><b id="sc-pk-name"></b><small id="sc-pk-notes"></small><span class="caret" aria-hidden="true">▾</span></button>
      <div class="ctx-row">${instrumentBar()}</div>
      <div class="ctx-row"><span class="ctx-lbl">${t('show')}</span><div id="sc-viewseg" class="grow">${seg(VIEWS_OPTS, ['degrees', 'intervals', 'none'].includes(sc0.view) ? sc0.view : 'notes', t('show'))}</div></div>
      <div class="toolbar" role="toolbar" aria-label="${t('scalesTitle')}">
        ${tbBtn('data-open-sheet="play" aria-haspopup="dialog"', '▶', t('ui.tocar'))}
        ${tbBtn('data-open-sheet="pos" aria-haspopup="dialog"', '◎', t('ui.posicion'))}
        ${tbBtn(`id="sc-det" aria-pressed="false" aria-label="${t('detector')}"`, '🔍', t('ui.detector'))}
        ${tbBtn(`id="sc-land" aria-label="${t('landscape')}"`, icon('expand', 18), t('ui.horizontal'))}
        ${tbBtn('data-open-sheet="more" aria-haspopup="dialog" aria-label="' + t('ui.masOpciones') + '"', '⋯', t('ui.mas'))}
      </div>
      <div class="pager" id="sc-pager" hidden><button class="icon-btn" id="pg-prev" aria-label="${t('ui.posicionAnterior')}">‹</button><span id="pg-lbl" aria-live="polite"></span><button class="icon-btn" id="pg-next" aria-label="${t('ui.posicionSiguiente')}">›</button></div>
      <p class="muted small" id="sc-hint">${t('tapHint')}</p>
      <div class="board-scroll" id="sc-board" tabindex="0" aria-label="${t('scalesTitle')}"></div>
      <p class="legend small" id="sc-legend"></p>
      <section class="card det" id="sc-detbox" hidden aria-live="polite"></section>
      <section class="card info" id="sc-info" aria-live="polite"></section>
      ${sheetSrc('pick', t('ui.elegirEscala'), `
        <div class="search" role="search">
          <label for="sc-q" class="sr-only">${t('searchLabel')}</label>
          <span class="search-ic">${icon('search', 20)}</span>
          <input id="sc-q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(t('searchPh'))}" aria-describedby="sc-q-help" aria-controls="sc-res">
          <span id="sc-q-help" class="sr-only">${esc(t('searchPh'))}</span>
          <ul id="sc-res" class="results" role="listbox" aria-label="${t('searchLabel')}" hidden></ul>
        </div>
        <h3 class="lbl">${t('ui2.byStyle')}</h3>
        <div class="chips sty-chips" role="group" aria-label="${t('ui2.byStyle')}">${Object.keys(M.STYLES).map((k) => `<button class="chip" data-sty="${k}">${esc(M.styleName(k, S.lang))}</button>`).join('')}</div>
        <h3 class="lbl">${t('root')}</h3><div id="sc-roots">${rootGrid(sc0.root, t('root'))}</div>
        <label class="field"><span>${t('scale')}</span><select id="sc-sel">${M.SCALE_GROUPS.map((g) => `<optgroup label="${esc(S.lang === 'en' ? g.en : g.es)}">${g.list.map(([id, es, en]) => `<option value="${id}" ${id === sc0.id ? 'selected' : ''}>${esc(S.lang === 'en' ? en : es)}</option>`).join('')}</optgroup>`).join('')}</select></label>
        <button class="btn primary big" data-close-sheet>${t('ui.listo')}</button>`)}
      ${sheetSrc('pos', t('ui.posicionYCapas'), `
        <label class="field"><span>${t('system')}</span><select id="sc-sys"><option value="all">${t('allNeck')}</option><option value="zones">${t('sysZones')}</option><option value="caged">CAGED</option><option value="3nps">${t('sys3nps')}</option></select></label>
        <label class="field"><span>${t('position')}</span><select id="sc-pos"></select></label>
        <p class="muted small" id="sc-sysmsg" role="status"></p>
        <label class="field check switch"><input type="checkbox" role="switch" id="sc-join" ${sc0.join ? 'checked' : ''}><span>${t('join.toggle')}</span></label>
        <div id="sc-route-box"><h3 class="lbl">${t('join.route')}</h3><div id="sc-route">${seg([['updown', t('join.updown')], ['diag', t('join.diag')]], sc0.route || 'updown', t('join.route'))}</div><p class="muted small" id="sc-route-hint"></p></div>
        <label class="field"><span>${t('overChord')}</span><select id="sc-over"></select></label>
        ${fretSelect('sc-frets')}`)}
      ${sheetSrc('play', t('ui.reproducir'), `
        <div class="pc-row">
          <div class="bpm-box"><button class="icon-btn" data-b="-5" aria-label="−5 ${t('bpm')}">−</button><output class="bpm-val" id="sc-bpm" aria-label="${t('bpmLabel')}"><b>${S.metro.bpm}</b><span>${t('bpm')}</span></output><button class="icon-btn" data-b="5" aria-label="+5 ${t('bpm')}">+</button></div>
          <button class="play-btn" id="sc-play" aria-pressed="false" aria-label="${t('playScale')}"><span aria-hidden="true">▶</span></button>
        </div>
        <label class="field"><span>${t('playMode')}</span><select id="sc-dir"><option value="up">${t('dirUp')}</option><option value="down">${t('dirDown')}</option><option value="updown">${t('dirUpDown')}</option><option value="arp">${t('dirArp')}</option></select></label>
        <div class="chips"><button class="chip" id="sc-loop" aria-pressed="${!!sc0.loop}">🔁 ${t('loop')}</button><button class="chip${A.Metro.running ? ' on' : ''}" id="sc-metro" aria-pressed="${A.Metro.running}">🥁 ${t('freeMetro')}</button><button class="chip${A.droneOn ? ' on' : ''}" id="sc-drone" aria-pressed="${A.droneOn}">🎵 ${t('drone')}</button></div>`)}
      ${sheetSrc('more', t('ui.masOpciones'), `
        <div class="menu-list">
          <button class="menu-item" id="sc-hf">🎼 <span>${t('ui.verCampoArmonico')}</span></button>
          <button class="menu-item" id="sc-share">📤 <span>${t('shareImg')}</span></button>
          <button class="menu-item" id="sc-copy">📋 <span>${t('copyText')}</span></button>
          <button class="menu-item" data-go-int>🎯 <span>${t('ui.intervalosConsultaYPractica')}</span></button>
        </div>
        <div id="sc-list"></div>`)}`;
    $('#sc-sys').value = sc0.sys;
    $('#sc-dir').value = sc0.dir;
    let current = null;
    const fillPos = (positions) => {
      const sel = $('#sc-pos');
      sel.innerHTML = `<option value="-1">${t('allPositions')}</option>${(positions || []).map((p, i) => `<option value="${i}">${esc(p.label)}</option>`).join('')}`;
      sel.disabled = !positions || !positions.length;
      if (sc0.pos >= (positions || []).length) sc0.pos = positions && positions.length ? 0 : -1;
      sel.value = String(positions && positions.length ? sc0.pos : -1);
    };
    const fillOver = (sc, sp) => {
      const sel = $('#sc-over');
      const chords = sc.id === 'bluesMin9' ? [] : TH.diatonicChords(sc.iv);
      sel.innerHTML = `<option value="none">${t('overNone')}</option>${chords.map((c) => `<option value="${c.d}">${c.rom} · ${esc(M.show(sp.notes[c.d]))}${esc(c.sym.replace('maj7', 'maj7').replace('°7', '°7'))}</option>`).join('')}`;
      sel.disabled = !chords.length;
      sel.value = chords.length && sc0.over !== 'none' && chords[+sc0.over] ? String(sc0.over) : 'none';
      return chords;
    };
    const draw = () => {
      const sc = M.SCALES[sc0.id] || M.SCALES.pmin;
      const { marks, sp } = scaleMarks(sc0.root, sc, sc0.view);
      const positions = scalePositions(sc0.sys, sc0.root, sc);
      const msg = $('#sc-sysmsg');
      msg.textContent = sc0.sys === 'caged' && !positions ? (isBass() ? t('cagedBass') : t('cagedNeedsStd')) : sc0.sys === '3nps' ? t('npsHint') : sc0.sys === 'caged' ? t('cagedHint') : '';
      fillPos(positions);
      const pos = positions && sc0.pos >= 0 ? positions[sc0.pos] : null;
      // 0.2.7: unir posiciones. Se muestran dos posiciones contiguas (la elegida y la siguiente; la última se une con la
      // anterior). Las notas que comparten son el "puente": ahí se cambia de una a otra sin saltos.
      const canJoin = !!(pos && positions.length > 1);
      const pair = canJoin && sc0.join ? (sc0.pos < positions.length - 1 ? [sc0.pos, sc0.pos + 1] : [sc0.pos - 1, sc0.pos]) : null;
      const joinA = pair ? positions[pair[0]] : null; const joinB = pair ? positions[pair[1]] : null;
      $('#sc-join').disabled = !canJoin; $('#sc-join').checked = !!sc0.join && canJoin;
      $('#sc-route-box').hidden = !pair;
      // nombre de cada posición: la forma en CAGED (Forma E), el número en las demás (Posición 2)
      const pName = (i) => (positions[i].shape ? t('join.shapeN', { s: positions[i].shape }) : t('join.posN', { n: i + 1 }));
      if (pair) $('#sc-route-hint').textContent = t(sc0.route === 'diag' ? 'join.diagHint' : 'join.updownHint', { a: pName(pair[0]), b: pName(pair[1]) });
      const chords = fillOver(sc, sp);
      const over = sc0.over !== 'none' && chords[+sc0.over] ? chords[+sc0.over] : null;
      const ta = over ? TH.targetAvoid(sc0.root, sc.iv, over) : null;
      if (pair) {
        const ka = new Set(joinA.cells.map((c) => `${c.s}-${c.f}`)); const kb = new Set(joinB.cells.map((c) => `${c.s}-${c.f}`));
        marks.forEach((m) => { const k = `${m.s}-${m.f}`; const a = ka.has(k); const b = kb.has(k); m.dim = !a && !b; m.cls = a && b ? 'jab' : a ? 'ja' : b ? 'jb' : ''; });
      } else if (pos) { const keys = new Set(pos.cells.map((c) => `${c.s}-${c.f}`)); marks.forEach((m) => { m.dim = !keys.has(`${m.s}-${m.f}`); }); }
      if (ta) marks.forEach((m) => { m.tgt = ta.tgt.includes(m.pc); m.avoid = ta.avoid.includes(m.pc); });
      current = { sc, marks, sp, pos, joinA, joinB };
      const name = `${M.scaleTitle(M.show(sp.root), sc, S.lang)}`;
      const use = TH.scaleUse(sc, S.lang);
      $('#sc-pk-name').textContent = name;
      $('#sc-pk-notes').textContent = sp.notes.map((n) => M.show(n)).join(' · ');
      $('#sc-info').innerHTML = `<h2 class="with-star"><span>${esc(name)}</span>${starBtn(favHasSc(sc0.root, sc0.id), 'id="sc-star"')}</h2><p class="muted">${esc(M.groupName(sc.group, S.lang))} · ${sc.iv.length} ${S.lang === 'en' ? 'notes' : 'notas'}</p>
        ${capoLine(M.pc(sp.root), (pc) => `${M.scaleTitle(M.show(M.spellBest(pc, sc.iv).root), sc, S.lang)}`)}
        ${sc.styles.length && S.show.styles !== false ? `<div class="sty-tags" aria-label="${t('ui2.styles')}">${sc.styles.map((k) => `<button class="sty-tag" data-sty-open="${k}" aria-label="${esc(`${t('ui2.searchStyle')}: ${M.styleName(k, S.lang)}`)}">${esc(M.styleName(k, S.lang))}</button>`).join('')}</div>` : ''}
        <ul class="notes-line" aria-label="${t('notes')}">${sc.iv.map((v, k) => `<li class="note-pill ${v === 0 ? 'is-root' : ''}"><b>${esc(M.show(sp.notes[k]))}</b><small>${M.INTERVALS[v]}</small></li>`).join('')}</ul>
        <p class="small">${t('formula')}: <b>${M.formula(sc.iv, S.lang)}</b></p>
        <div class="share-row"><button class="btn primary small" data-hf>🎼 ${t('ui.verCampoArmonico')}</button><button class="btn ghost small" id="sc-ivs">📐 ${t('ui.intervalos')}</button></div>
        ${use && S.show.use !== false ? `<details class="use-d"><summary>💡 ${t('ui.dondeSeUsa')}</summary><p class="use small"><span>${esc(use)}</span></p></details>` : ''}`;
      $$('[data-hf]', view).forEach((b) => { b.onclick = () => harmonicField(sc0.root, sc, sp); });
      $('#sc-ivs').onclick = () => scaleIntervals(sc, sp);
      $$('[data-sty-open]', view).forEach((b) => { b.onclick = () => styleSearch(b.dataset.styOpen); });
      $('#sc-star').onclick = () => { favToggle('sc', { root: sc0.root, id: sc0.id, pos: sc0.pos, sys: sc0.sys, tun: tuningKey() }, (a, b) => a.root === b.root && a.id === b.id); setStar($('#sc-star'), favHasSc(sc0.root, sc0.id)); };
      $('#sc-hf').onclick = () => { closeSheet(); harmonicField(sc0.root, sc, sp); };
      const pg = $('#sc-pager');
      pg.hidden = !positions || !positions.length;
      if (!pg.hidden) $('#pg-lbl').textContent = pair ? `${pName(pair[0])} → ${pName(pair[1])}` : pos ? pos.label : t('allPositions');
      if (!det.on) {
        const fb = board(marks, { what: name });
        $('#sc-board').innerHTML = fb.svg;
        $('#sc-board').dataset.tapmode = '';
        bindBoardTaps($('#sc-board'));
        if (pos) scrollToFret($('#sc-board'), pair ? Math.min(joinA.a, joinB.a) : pos.a)
        else if (S.lefty) scrollToFret($('#sc-board'), 0); // zurdo: el mástil abre por la cejuela (a la derecha)
      }
      $('#sc-legend').innerHTML = pair ? `<span class="lg-ja">● ${esc(pName(pair[0]))}</span> · <span class="lg-jb">● ${esc(pName(pair[1]))}</span> · <span class="lg-jab">◎ ${t('join.bridge')}</span>` : ta ? `<span class="lg-tgt">◎ ${t('legendTarget', { chord: esc(`${M.show(sp.notes[over.d])}${over.sym}`) })}</span> · <span class="lg-avoid">⊘ ${t('legendAvoid')}</span>` : '';
      $('#sc-list').innerHTML = positionsList(pos ? marks.filter((m) => !m.dim) : marks);
      $('#sc-share').onclick = () => SH.shareCard({ title: name, lines: [sp.notes.map((n) => M.show(n)).join(' · '), `${t('formula')}: ${M.formula(sc.iv, S.lang)}`, `${t('tuning')}: ${tuningText()}${pos ? ` · ${pos.label}` : ''}`], svg: $('#sc-board svg'), file: `OBI ${name}`, t });
      $('#sc-copy').onclick = () => SH.copyText(`${name}\n${t('notes')}: ${sp.notes.map((n) => M.show(n)).join(' ')}\n${t('degrees')}: ${sc.iv.map((v) => M.INTERVALS[v]).join(' ')}\n${t('formula')}: ${M.formula(sc.iv, S.lang)}\n${t('tuning')}: ${tuningText()}${pos ? `\n${t('position')}: ${pos.label}` : ''}${use ? `\n${use}` : ''}\n— OBI`, t);
      if (A.droneOn) A.droneStart(rootMidi());
      save();
    };
    const rootMidi = () => { const low = Math.min(...tuning()); let m = low; while (M.mod12(m) !== sc0.root) m++; return m; };
    bindRadios(view, '#sc-roots .root-btn', (btn) => { sc0.root = +btn.dataset.root; $$('#sc-roots .root-btn').forEach((x) => { x.classList.toggle('on', x === btn); x.setAttribute('aria-checked', x === btn); }); stopPlay(); draw(); });
    $('#sc-sel').onchange = (e) => { sc0.id = e.target.value; sc0.over = 'none'; stopPlay(); draw(); };
    bindRadios($('#sc-viewseg'), '[data-v]', (b) => { sc0.view = b.dataset.v; $$('#sc-viewseg [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); draw(); });
    const stepPos = (d) => { const n = $('#sc-pos').options.length - 1; if (n <= 0) return; let i = sc0.pos + d; if (i < -1) i = n - 1; if (i >= n) i = -1; sc0.pos = i; stopPlay(); draw(); live($('#pg-lbl').textContent); };
    $('#pg-prev').onclick = () => stepPos(-1);
    $('#pg-next').onclick = () => stepPos(1);
    $('#sc-sys').onchange = (e) => { sc0.sys = e.target.value; sc0.pos = e.target.value === 'all' ? -1 : 0; stopPlay(); draw(); };
    $('#sc-pos').onchange = (e) => { sc0.pos = +e.target.value; stopPlay(); draw(); };
    $('#sc-join').onchange = (e) => { sc0.join = e.target.checked; stopPlay(); draw(); live(sc0.join ? $('#pg-lbl').textContent : t('join.off')); };
    bindRadios($('#sc-route'), '[data-v]', (b) => { sc0.route = b.dataset.v; $$('#sc-route [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); stopPlay(); draw(); });
    $('#sc-over').onchange = (e) => { sc0.over = e.target.value; draw(); };
    $('#sc-dir').onchange = (e) => { sc0.dir = e.target.value; save(); };
    $('#sc-frets').onchange = (e) => { S.frets = +e.target.value; save(); stopPlay(); draw(); };
    bindInstrument(view, () => { teardown(); VIEWS.scales(); });

    // detector inverso: marca 3–6 notas en el mástil → escalas y acordes compatibles
    const detBtn = $('#sc-det'); const detBox = $('#sc-detbox');
    const drawDet = () => {
      const tun = tuning();
      const marks = det.picks.map((p) => { const m = tun[p.s - 1] + p.f; return { s: p.s, f: p.f, kind: 'note', label: M.show(M.nameOf(m)) }; });
      $('#sc-board').innerHTML = board(marks, { what: t('detector') }).svg;
      $('#sc-board').dataset.tapmode = 'pick';
      $$('#sc-board .fb-hit').forEach((h) => h.addEventListener('pointerdown', () => {
        const s = +h.dataset.s; const f = +h.dataset.f;
        const i = det.picks.findIndex((p) => p.s === s && p.f === f);
        if (i >= 0) det.picks.splice(i, 1); else if (det.picks.length < 6) { det.picks.push({ s, f }); A.playMidi(tun[s - 1] + f, { dur: 1 }); } else toast(t('detMax'));
        drawDet();
      }));
      const pcs = [...new Set(det.picks.map((p) => M.mod12(tun[p.s - 1] + p.f)))];
      const need = 3;
      const status = pcs.length >= need ? t('ui2.detMarked', { n: pcs.length }) : t('ui2.detMarkedOf', { n: pcs.length, need });
      let html = `<h2>🔍 ${t('detector')}</h2>
        <p class="det-status ${pcs.length >= need ? 'ok' : ''}" role="status"><span class="det-count">${status}</span>${pcs.length < need ? ` <span class="muted small">${t('ui2.detMarkMore', { n: need - pcs.length })}</span>` : ''}</p>
        <p><b>${pcs.length ? pcs.map((p) => M.show(M.nameOf(p))).join(' · ') : '—'}</b> <button class="btn ghost small" id="det-clear" ${det.picks.length ? '' : 'disabled'}>${t('clear')}</button> <button class="btn ghost small" id="det-play" ${det.picks.length ? '' : 'disabled'}>🔊 ${t('play')}</button></p>`;
      if (pcs.length >= need) {
        const all = S.scale.detAll === true;
        const bassPc = M.mod12(Math.min(...det.picks.map((p) => tun[p.s - 1] + p.f)));
        const scs = detectScales(pcs, bassPc, all).slice(0, all ? 16 : 10);
        const chs = TH.detectChords(pcs).slice(0, 10);
        const chordTones = (c) => { const ct = M.CHORD_TYPES.find((x) => x[0] === c.type); return ct ? new Set(ct[3].map((v) => M.mod12(c.root + v))).size : pcs.length; };
        html += `<div class="det-head"><h3>${t('detScales')}</h3>${seg([['common', t('ui.masComunes')], ['all', t('ui.todas')]], all ? 'all' : 'common', t('ui.filtroDeEscalas'))}</div>
          <div class="res-chips">${scs.map((r, i) => { const sc = M.SCALES[r.id]; return `<button class="chip res" data-sc="${i}" aria-label="${esc(`${M.scaleTitle(M.show(M.spellBest(r.root, sc.iv).root), sc, S.lang)}: ${sc.iv.length} ${t('ui.notas')}, ${pcs.length}/${pcs.length} ${t('ui.coinciden')}`)}">${r.common ? '<span class="star" aria-hidden="true">★</span> ' : ''}${esc(M.scaleTitle(M.show(M.spellBest(r.root, sc.iv).root), sc, S.lang))}<small>${sc.iv.length} ${t('ui.notas')} · ${pcs.length}/${pcs.length} ✓${r.exact ? ` · ${t('ui.exacta')}` : ''}</small></button>`; }).join('') || `<span class="muted small">${t('noResults')}</span>`}</div>
          <h3>${t('detChords')}</h3><div class="res-chips">${chs.map((c, i) => { const n = chordTones(c); const hit = pcs.filter((p) => { const ct = M.CHORD_TYPES.find((x) => x[0] === c.type); return ct && ct[3].some((v) => M.mod12(c.root + v) === p); }).length; return `<button class="chip res" data-ch="${i}">${esc(chordLabel(c.root, c.type))}<small>${n} ${t('ui.notas')} · ${hit}/${pcs.length} ✓${c.kind === 'exact' ? ` · ${t('ui.exacto')}` : ''}</small></button>`; }).join('') || `<span class="muted small">${t('noResults')}</span>`}</div>`;
        detBox.innerHTML = html;
        bindRadios($('.det-head', detBox), '[data-v]', (b) => { S.scale.detAll = b.dataset.v === 'all'; save(); drawDet(); $(`.det-head [data-v="${b.dataset.v}"]`, detBox).focus(); });
        // al tocar una tarjeta se sale del detector y se carga la escala / el acorde en el mástil
        $$('[data-sc]', detBox).forEach((b) => b.onclick = () => { const r = scs[+b.dataset.sc]; det.on = false; det.picks = []; sc0.id = r.id; sc0.root = r.root; sc0.over = 'none'; sc0.pos = -1; sc0.sys = 'all'; save(); teardown(); VIEWS.scales(); live(`${M.scaleTitle(M.show(M.nameOf(r.root)), M.SCALES[r.id], S.lang)}`); });
        $$('[data-ch]', detBox).forEach((b) => b.onclick = () => { const c = chs[+b.dataset.ch]; det.on = false; det.picks = []; S.chord.root = c.root; S.chord.type = c.type; S.chord.bass = 'root'; S.chord.cat = 'all'; save(); go('chords'); });
      } else {
        detBox.innerHTML = html;
      }
      const clr = $('#det-clear', detBox); if (clr) clr.onclick = () => { det.picks = []; drawDet(); };
      const pl = $('#det-play', detBox); if (pl) pl.onclick = () => A.strum(det.picks.map((p) => tun[p.s - 1] + p.f).sort((x, y) => x - y), { spread: 0.12 });
    };
    detBtn.onclick = () => {
      det.on = !det.on;
      detBtn.setAttribute('aria-pressed', det.on); detBtn.classList.toggle('on', det.on);
      detBox.hidden = !det.on;
      $('#sc-hint').textContent = det.on ? t('detTapHint') : t('tapHint');
      stopPlay();
      if (det.on) drawDet(); else draw();
    };

    // buscador
    const q = $('#sc-q'); const res = $('#sc-res');
    let results = [];
    const showResults = () => {
      results = searchScales(q.value);
      if (!q.value.trim()) { res.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
      res.hidden = false; q.setAttribute('aria-expanded', 'true');
      res.innerHTML = results.length ? results.map((r, i) => {
        const sc = M.SCALES[r.id];
        const rp = r.root == null ? sc0.root : r.root;
        const rn = M.spellBest(rp, sc.iv).root;
        const tag = r.kind === 'exact' ? t('resExact') : r.kind === 'contains' ? t('resContains') : esc(M.groupName(sc.group, S.lang));
        return `<li role="option" id="opt-${i}" tabindex="-1" data-i="${i}" aria-selected="false"><b>${r.root == null && r.kind !== 'name' ? esc(M.scaleName(sc, S.lang)) : esc(M.scaleTitle(M.show(rn), sc, S.lang))}</b><small>${tag} · ${M.formula(sc.iv, S.lang)}</small><small class="sty-line">${esc(sc.styles.map((k) => M.styleName(k, S.lang)).join(' · '))}</small></li>`;
      }).join('') : `<li class="empty">${t('noResults')}</li>`;
    };
    const pickResult = (i) => {
      const r = results[i]; if (!r) return;
      sc0.id = r.id; if (r.root != null) sc0.root = r.root; sc0.over = 'none';
      q.value = ''; res.hidden = true;
      closeSheet(); stopPlay(); teardown(); VIEWS.scales();
      live(`${M.scaleTitle(M.show(M.spellBest(sc0.root, M.SCALES[sc0.id].iv).root), M.SCALES[sc0.id], S.lang)}`);
    };
    const styleSearch = (k) => {
      if (!$('#sc-q').closest('.sheet')) openSheet('pick');
      q.value = M.styleName(k, S.lang); active = -1; showResults();
      setTimeout(() => q.focus({ preventScroll: true }), 0);
    };
    $$('[data-sty]', view).forEach((b) => { b.onclick = () => styleSearch(b.dataset.sty); });
    let active = -1;
    q.addEventListener('input', () => { active = -1; showResults(); });
    q.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!results.length) return;
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
        $$('[role=option]', res).forEach((o, i) => o.setAttribute('aria-selected', i === active));
        q.setAttribute('aria-activedescendant', `opt-${active}`);
        $(`#opt-${active}`).scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') { e.preventDefault(); pickResult(active >= 0 ? active : 0); } else if (e.key === 'Escape') { q.value = ''; res.hidden = true; }
    });
    res.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) pickResult(+li.dataset.i); });

    // reproducción: ascendente, descendente, ida y vuelta o arpegio; por posición y en bucle
    let bpm = S.metro.bpm;
    const playBtn = $('#sc-play');
    function stopPlay() { A.Seq.stop(); playBtn.setAttribute('aria-pressed', 'false'); playBtn.classList.remove('on'); playBtn.firstElementChild.textContent = '▶'; $$('#sc-board .mk.on').forEach((m) => m.classList.remove('on')); Wake.update(); }
    // recorrido de dos posiciones unidas: "Subir en una y bajar en la otra" o "Diagonal" (sube cambiando de posición en el puente)
    function joinPath() {
      const { joinA: A1, joinB: B1 } = current;
      const uniq = (cells) => { const seen = new Set(); return cells.slice().sort((x, y) => x.m - y.m).filter((c) => (seen.has(c.m) ? false : seen.add(c.m))); };
      const ua = uniq(A1.cells); const ub = uniq(B1.cells);
      if (sc0.route !== 'diag') return [...ua, ...ub.slice().reverse()];
      // diagonal: del grave de la primera al agudo de la segunda; cambia de posición en la nota puente del medio
      const shared = ua.filter((c) => ub.some((d) => d.m === c.m)).map((c) => c.m);
      const pivot = shared.length ? shared[Math.floor(shared.length / 2)] : Infinity;
      const lo = Math.min(ua[0].m, ub[0].m); const hi = Math.max(ua[ua.length - 1].m, ub[ub.length - 1].m);
      const up = [];
      for (let m = lo; m <= hi; m++) { const a = ua.find((c) => c.m === m); const b = ub.find((c) => c.m === m); const pick = m < pivot ? (a || b) : (b || a); if (pick) up.push(pick); }
      return [...up, ...up.slice(0, -1).reverse()];
    }
    function scalePath() {
      const { sc, pos } = current;
      const tun = tuning();
      if (current.joinA && sc0.dir !== 'arp') return joinPath();
      let notes;
      if (pos) {
        const seen = new Set(); notes = [];
        pos.cells.slice().sort((x, y) => x.m - y.m).forEach((c) => { if (!seen.has(c.m)) { seen.add(c.m); notes.push({ s: c.s, f: c.f, m: c.m }); } });
      } else {
        const lo = 0; const hi = Math.min(S.frets, 5);
        const all = []; const seen = new Set();
        for (let s = tun.length; s >= 1; s--) for (let f = lo; f <= hi; f++) { const m = tun[s - 1] + f; if (sc.iv.includes(M.mod12(m - sc0.root)) && !seen.has(m)) { seen.add(m); all.push({ s, f, m }); } }
        all.sort((x, y) => x.m - y.m);
        const st = Math.max(0, all.findIndex((p) => M.mod12(p.m - sc0.root) === 0));
        notes = all.slice(st, st + sc.iv.length * 2 + 1);
      }
      if (sc0.dir === 'arp') {
        const want = sc.iv.length >= 7 ? [0, 2, 4, 6] : [0, 2, 4];
        const tones = new Set(want.map((k) => M.mod12(sc0.root + sc.iv[k % sc.iv.length])));
        notes = notes.filter((n) => tones.has(M.mod12(n.m)));
        return [...notes, ...notes.slice(0, -1).reverse()];
      }
      if (sc0.dir === 'up') return notes;
      if (sc0.dir === 'down') return notes.slice().reverse();
      return [...notes, ...notes.slice(0, -1).reverse()];
    }
    const loopBtn = $('#sc-loop');
    loopBtn.onclick = () => { sc0.loop = !sc0.loop; loopBtn.setAttribute('aria-pressed', sc0.loop); save(); };
    playBtn.onclick = tapGuard(() => {
      if (A.Seq.playing) { stopPlay(); return; }
      const path = scalePath();
      if (!path.length) return;
      playBtn.setAttribute('aria-pressed', 'true'); playBtn.classList.add('on'); playBtn.firstElementChild.textContent = '■';
      const run = (countIn) => {
        const svg = $('#sc-board svg');
        A.Seq.play(path.map((p) => p.m), bpm, {
          countIn,
          onStep: (i) => { $$('.mk.on', svg).forEach((m) => m.classList.remove('on')); const mk = svg.querySelector(`#${svg.dataset.id}-${path[i].s}-${path[i].f}`); if (mk) mk.classList.add('on'); },
          onEnd: () => { if (sc0.loop && playBtn.classList.contains('on')) run(0); else stopPlay(); },
        });
        Wake.update();
      };
      run(2);
    });
    $$('[data-b]', view).forEach((b) => b.onclick = () => {
      bpm = Math.max(30, Math.min(240, bpm + +b.dataset.b)); S.metro.bpm = bpm; save();
      $('#sc-bpm b').textContent = bpm; A.Metro.bpm = bpm; A.Metro.refresh();
    });
    // 0.2.4.9: los botones muestran siempre el estado real del sonido (un solo estado compartido) y no aceptan doble toque
    const syncPlayBtns = (st = A.playState()) => {
      [['#sc-metro', st.metro], ['#sc-drone', st.drone]].forEach(([sel, on]) => $$(sel).forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
      if (!st.seq && playBtn.classList.contains('on')) { playBtn.setAttribute('aria-pressed', 'false'); playBtn.classList.remove('on'); playBtn.firstElementChild.textContent = '▶'; $$('#sc-board .mk.on').forEach((m) => m.classList.remove('on')); }
    };
    cleanup.push(A.onState(syncPlayBtns));
    $('#sc-metro').onclick = tapGuard(() => {
      if (A.Metro.running) A.Metro.stop(); else { applyMetro({ ...S.metro, bpm, trainer: { on: false } }); A.Metro.start(); }
      syncPlayBtns(); Wake.update();
    });
    $('#sc-drone').onclick = tapGuard(() => {
      if (A.droneOn) A.droneStop(); else A.droneStart(rootMidi());
      syncPlayBtns();
    });
    $('#sc-land').onclick = () => landscape(() => current, `${M.scaleTitle(M.show(current.sp.root), current.sc, S.lang)}`);
    cleanup.push(stopPlay);
    draw();
  };

  /* ---------- Vista horizontal (ancho completo) ---------- */
  async function landscape(getCur, title) {
    const w = document.createElement('div');
    w.className = 'land';
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', `${t('landscape')}: ${title}`);
    w.innerHTML = `<div class="land-in"><div class="land-top"><b>${esc(title)}</b><button class="btn ghost small" data-x>${icon('close', 18)} ${t('exitLandscape')}</button></div><div class="land-board"></div></div>`;
    document.body.appendChild(w);
    const cur = getCur();
    $('.land-board', w).innerHTML = board(cur.marks, { what: title }).svg;
    bindBoardTaps(w);
    let locked = false;
    const fit = () => { w.classList.toggle('rot', window.innerHeight > window.innerWidth); };
    fit();
    window.addEventListener('resize', fit);
    locked = await Orient.landscape(w); fit();
    const close = async () => {
      window.removeEventListener('resize', fit);
      w.remove();
      Orient.release();
      const back = $('#sc-land') || $('#ch-land'); if (back) back.focus();
    };
    $('[data-x]', w).onclick = close;
    w.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    $('[data-x]', w).focus();
  }

  /* ---------- Campo armónico desde Escalas ---------- */
  const setKey12 = (arr) => [...new Set(arr.map(M.mod12))].sort((a, b) => a - b).join(',');
  function chordTypeFor(tones) {
    const k = setKey12(tones);
    const hit = M.CHORD_TYPES.find((ct) => ct[3].length === tones.length && setKey12(ct[3]) === k);
    return hit ? hit[0] : null;
  }
  // Intervalos de la escala: cada nota con su intervalo desde la tónica, sus semitonos y los pasos entre notas.
  // nombre del intervalo según cómo está escrita la nota (♯4 = 4.ª aumentada, ♭5 = 5.ª disminuida)
  const scIvName = (semi, n1, n2) => { const iv = M.intervalBetween(n1, n2, semi, 'up'); return iv && iv.q ? M.ivText(iv.num, iv.q, S.lang) : M.INTERVALS[semi]; };
  function scaleIntervals(sc, sp) {
    const name = `${M.scaleTitle(M.show(sp.root), sc, S.lang)}`;
    const steps = M.formula(sc.iv, S.lang).split(' – ');
    const rows = sc.iv.map((v, k) => `<tr><th scope="row"><b>${esc(M.show(sp.notes[k]))}</b></th><td><b>${M.INTERVALS[v]}</b></td><td>${esc(v === 0 ? t('ui2.ivRoot') : scIvName(v, sp.notes[0], sp.notes[k]))}</td><td class="num">${v}</td><td class="num">${esc(steps[k])}</td></tr>`).join('');
    const m = modal(`<h2 class="sheet-title">${t('ui2.scaleIvTitle')}</h2><p class="muted small">${esc(name)}</p>
      <table class="iv-table"><thead><tr><th scope="col">${t('notes')}</th><th scope="col">${t('ui2.ivDeg')}</th><th scope="col">${t('ui2.ivName')}</th><th scope="col">${t('ui2.ivSemi')}</th><th scope="col">${t('ui2.ivStep')}</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="small">${t('formula')}: <b>${M.formula(sc.iv, S.lang)}</b></p>
      <p class="muted small">${t('ui2.ivStepHint')}</p>
      <div class="share-row"><button class="btn ghost small" id="iv-play">🔊 ${t('playScale')}</button><button class="btn primary small" data-go-int>🎯 ${t('ui2.practiceIvs')}</button></div>`, { label: t('ui2.scaleIvTitle'), cls: 'sheet' });
    m.el.querySelector('#iv-play').onclick = () => { const base = 48 + M.pc(sp.root); A.Seq.play([...sc.iv, 12].map((v) => base + v), 100, { countIn: 0 }); };
    m.el.querySelector('[data-go-int]').addEventListener('click', () => m.close());
  }

  function harmonicField(rootPc, sc, sp) {
    const name = `${M.scaleTitle(M.show(sp.root), sc, S.lang)}`;
    const chords = sc.id === 'bluesMin9' ? [] : TH.diatonicChords(sc.iv); // la blues con 9.ª no es diatónica (♭5 y 5)
    const m = modal(`<h2 class="sheet-title">${t('ui.campoArmonico')}</h2><p class="muted small">${esc(name)} · ${esc(tuningName())}</p><div class="hf-seg"></div><div class="hf-list" role="list"></div>`, { label: t('ui.campoArmonico'), cls: 'sheet' });
    const list = m.el.querySelector('.hf-list');
    if (!chords.length) {
      m.el.querySelector('.hf-seg').remove();
      list.innerHTML = `<p class="note-card">${t('ui2.hfNeeds7', { n: sc.iv.length })}</p>`;
      return;
    }
    const draw = () => {
      const tet = S.scale.hf === 'tet';
      const segBox = m.el.querySelector('.hf-seg');
      segBox.innerHTML = seg([['tri', t('ui.triadas')], ['tet', t('ui.tetradas7A')]], tet ? 'tet' : 'tri', t('ui.tipoDeAcorde'));
      bindRadios(segBox, '[data-v]', (b) => { S.scale.hf = b.dataset.v; save(); draw(); $(`.hf-seg [data-v="${S.scale.hf}"]`, m.el).focus(); });
      const items = chords.map((c) => {
        const tones = tet ? c.tones : c.tones.slice(0, 3);
        const pcRoot = M.mod12(rootPc + c.rel);
        const type = chordTypeFor(tones);
        const names = tones.map((_, k) => M.show(sp.notes[(c.d + 2 * k) % 7]));
        // un solo cifrado para tríadas y tétradas (el mismo de la pantalla Acordes)
        const sym = type ? M.chordSymbol(type) : (tet ? c.sym : c.triSym);
        const romBase = c.rom.replace(/°\(𝄫3\)|\(♭5\)|[°+?]/g, '');
        const rom = sym ? `${romBase} ${sym}` : romBase;
        // sin cifrado común (p. ej. 3.ª disminuida y 5.ª disminuida): se muestran sus notas y no se abre en Acordes
        const title = type ? M.chordName(sp.notes[c.d], type) : `${M.show(sp.notes[c.d])}${sym || ''}${c.named ? '' : ` (${t('ui2.noCommonName')})`}`;
        return { c, tones, pcRoot, type, names, title, rom };
      });
      list.innerHTML = items.map((it, i) => `<div class="hf-item" role="listitem">
          <b class="hf-rom" aria-label="${t('ui.grado')} ${esc(it.rom)}">${esc(it.rom)}</b>
          <div class="hf-txt"><b>${esc(it.title)}</b><small>${esc(it.names.join(' · '))}</small></div>
          <button class="icon-btn" data-hp="${i}" aria-label="${t('play')} ${esc(it.title)}">🔊</button>
          <button class="btn small ${it.type ? 'primary' : 'ghost'}" data-ho="${i}" ${it.type ? '' : 'disabled'} aria-label="${t('ui.abrirEnAcordes')}: ${esc(it.title)}">${t('ui.abrirEnAcordes')}</button>
        </div>`).join('') + `<p class="muted small">${t('ui.seAbreConLaTonica')}</p>`;
      $$('[data-hp]', list).forEach((b) => b.onclick = () => {
        const it = items[+b.dataset.hp];
        const base = 48 + it.pcRoot;
        A.strum(it.tones.map((x) => base + x));
      });
      $$('[data-ho]', list).forEach((b) => b.onclick = () => {
        const it = items[+b.dataset.ho];
        if (!it.type) return;
        Object.assign(S.chord, { root: it.pcRoot, type: it.type, bass: 'root', cat: 'all', grp: null });
        save(); m.close(); go('chords');
        live(`${it.title}`);
      });
    };
    draw();
  }


  /* =========================== Metrónomo =========================== */
  const SIGS = ['2/4', '3/4', '4/4', '5/4', '6/4', '7/4', '5/8:3+2', '5/8:2+3', '6/8:3+3', '7/8:2+2+3', '7/8:3+2+2', '7/8:2+3+2', '9/8:3+3+3', '9/8:2+2+2+3', '12/8:3+3+3+3'];
  function parseSig(sig) {
    const [main, grp] = String(sig || '4/4').split(':');
    const [n, den] = main.split('/').map(Number);
    return { beats: n || 4, den: den || 4, groups: grp ? grp.split('+').map(Number) : null };
  }
  const sigLabel = (sig) => { const [main, grp] = sig.split(':'); return grp ? `${main} (${grp})` : main; };
  const SUB_GROUPS = [['basic', 'subgBasic', ['q', 'e', 's', 't32']], ['comp', 'subgComp', ['tri', 'swing', 'shuffle', 'triOpen', 'sext']], ['irr', 'subgIrr', ['quint', 'sept']], ['pat', 'subgPat', ['gallop', 'revGallop', 'dotted']]];
  const POLYS = ['', '3:2', '2:3', '4:3', '3:4', '5:4', '5:3', '7:4'];
  // Mini patrón visual: barra = pulso, puntos = golpes, hueco = golpe suave
  function miniPat(id, swing = 2 / 3) {
    const p = A.SUBS[id] || A.SUBS.q; const span = p.span || 1;
    const offs = A.subOffs(id, swing);
    const W = 46; const H = 16; const x = (o) => 4 + (o / span) * (W - 8);
    let g = `<line x1="2" y1="${H - 3}" x2="${W - 2}" y2="${H - 3}" class="mp-base"/>`;
    for (let b = 0; b < span; b++) g += `<line x1="${x(b)}" y1="1" x2="${x(b)}" y2="${H - 3}" class="mp-beat"/>`;
    offs.forEach((o, k) => { if (o === 0) return; g += (p.ghost || []).includes(k) ? `<circle cx="${x(o)}" cy="${H - 7}" r="2.6" class="mp-ghost"/>` : `<circle cx="${x(o)}" cy="${H - 7}" r="2.8" class="mp-dot"/>`; });
    return `<svg class="minipat" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${g}</svg>`;
  }
  const gridKey = (ms) => `${parseSig(ms.sig).beats}|${ms.sub}`;
  // Pasa los ajustes guardados al motor del metrónomo
  const rhythmOf = (id) => (id ? A.RHYTHMS.find((r) => r.id === id) || null : null);
  const RHY_GROUPS = ['basic', 'rock', 'latin', 'groove'];
  function applyMetro(ms) {
    const MT = A.Metro; const sg = parseSig(ms.sig);
    MT.bpm = ms.bpm; MT.beats = sg.beats; MT.groups = sg.groups; MT.sub = ms.sub; MT.swing = ms.swing || 2 / 3; MT.accent = ms.accent !== false;
    MT.grid = (ms.grids || {})[gridKey(ms)] || null;
    MT.poly = ms.poly ? ms.poly.split(':').map(Number) : null;
    MT.mute = ms.mute && ms.mute[1] > 0 ? { play: Math.max(1, ms.mute[0] || 1), mute: ms.mute[1] } : null;
    MT.drop = ms.drop || 0;
    const tr = ms.trainer || {};
    MT.trainer = tr.on ? { mode: tr.mode || 'bars', every: +tr.every || 4, add: +tr.add || 5, max: +tr.max || 160 } : null;
    MT.vol = { beat: (ms.vol || [0.85, 0.6])[0], sub: (ms.vol || [0.85, 0.6])[1] };
    // 0.2.6: con un ritmo de batería, el compás lo define el ritmo (sin matriz de acentos ni polirritmia)
    const rh = rhythmOf(ms.rhythm); MT.rhythm = rh;
    if (rh) { MT.beats = rh.beats; MT.groups = null; MT.poly = null; MT.grid = null; MT.sub = 'q'; }
  }
  VIEWS.metro = () => {
    const MT = A.Metro; const ms = S.metro;
    applyMetro(ms);
    const sg = () => parseSig(ms.sig);
    const tempoName = (b) => t(`tempo.${b < 60 ? 'largo' : b < 76 ? 'adagio' : b < 108 ? 'andante' : b < 120 ? 'moderato' : b < 168 ? 'allegro' : 'presto'}`);
    const isAndroidApp = window.Capacitor?.getPlatform?.() === 'android';
    const tr = ms.trainer;
    view.innerHTML = `<header class="page-head row"><h1>${t('metroTitle')}</h1><span class="top-spacer"></span>${headTools('metro')}</header>
      <section class="card metro">
        <div class="grid-wrap"><div class="mgrid" id="mt-grid" role="group" aria-label="${t('accentGrid')}"></div><span class="poly-dot" id="mt-poly" aria-hidden="true" hidden></span></div>
        <div class="metro-bpm">
          <button class="icon-btn" data-d="-5" aria-label="−5 ${t('bpm')}">−5</button><button class="icon-btn" data-d="-1" aria-label="−1 ${t('bpm')}">−</button>
          <div class="bpm-big"><b id="mt-bpm">${ms.bpm}</b><span id="mt-name">${tempoName(ms.bpm)}</span><small id="mt-unit"></small></div>
          <button class="icon-btn" data-d="1" aria-label="+1 ${t('bpm')}">+</button><button class="icon-btn" data-d="5" aria-label="+5 ${t('bpm')}">+5</button>
        </div>
        <label class="sr-only" for="mt-range">${t('bpmLabel')}</label>
        <input type="range" id="mt-range" min="30" max="300" value="${ms.bpm}" aria-valuetext="${ms.bpm} ${t('bpm')}">
        <div class="chip-row center">
          <button class="chip big-chip" data-open-sheet="rhy" aria-haspopup="dialog" id="mt-rhychip"></button>
          <button class="chip big-chip" data-open-sheet="sig" aria-haspopup="dialog" id="mt-sigchip"></button>
          <button class="chip big-chip" data-open-sheet="sub" aria-haspopup="dialog" id="mt-subchip"></button>
          <button class="chip big-chip" data-open-sheet="prac" aria-haspopup="dialog">🎯 ${t('ui.practica')}</button>
        </div>
        <div class="chip-row center" id="mt-status" aria-live="polite"></div>
        <div class="metro-act"><button class="btn ghost" id="mt-tap">👆 ${t('tap')}</button><button class="play-btn big" id="mt-go" aria-pressed="false" aria-label="${t('play')}"><span aria-hidden="true">▶</span></button><button class="btn ghost" data-open-sheet="pre" aria-haspopup="dialog">💾 ${t('presets')}</button></div>
      </section>
      ${sheetSrc('rhy', t('rhy.title'), `
        <p class="muted small">${t('rhy.hint')}</p>
        <div class="rhy-pick" id="mt-rhys" role="radiogroup" aria-label="${t('rhy.title')}">
          <div class="subgroup"><div class="rhy-row"><button role="radio" class="rhy-btn ${!ms.rhythm ? 'on' : ''}" aria-checked="${!ms.rhythm}" data-rhy=""><b>${t('rhy.click')}</b><small>${t('rhy.clickSub')}</small></button></div></div>
          ${RHY_GROUPS.map((g) => `<div class="subgroup"><h4>${t(`rhy.g.${g}`)}</h4><div class="rhy-row">${A.RHYTHMS.filter((r) => r.group === g).map((r) => `<button role="radio" class="rhy-btn ${r.id === ms.rhythm ? 'on' : ''}" aria-checked="${r.id === ms.rhythm}" data-rhy="${r.id}"><b>${esc(t(`rhy.n.${r.id}`))}</b><small>${t('rhy.suggested', { n: r.bpm })}${r.beats !== 4 ? ` · ${r.beats}/4` : ''}</small></button>`).join('')}</div></div>`).join('')}
        </div>`)}
      ${sheetSrc('sig', `${t('timeSig')} · ${t('poly')}`, `
        <label class="field"><span>${t('timeSig')}</span><select id="mt-sig">${SIGS.map((x) => `<option value="${x}" ${x === ms.sig ? 'selected' : ''}>${sigLabel(x)}</option>`).join('')}</select></label>
        <label class="field"><span>${t('poly')}</span><select id="mt-polysel">${POLYS.map((x) => `<option value="${x}" ${x === (ms.poly || '') ? 'selected' : ''}>${x ? `${x} (${t('polyDesc', { a: x.split(':')[0], b: x.split(':')[1] })})` : t('none')}</option>`).join('')}</select></label>`)}
      ${sheetSrc('sub', t('subdivision'), `
        <div class="subpick" id="mt-subs" role="radiogroup" aria-label="${t('subdivision')}">${SUB_GROUPS.map(([g, k, ids]) => `<div class="subgroup"><h4>${t(k)}</h4><div class="subrow" data-n="${ids.length}">${ids.map((id) => `<button role="radio" class="subbtn ${id === ms.sub ? 'on' : ''}" aria-checked="${id === ms.sub}" data-sub="${id}">${miniPat(id, ms.swing)}<span>${t(`sub.${id}`)}</span></button>`).join('')}</div></div>`).join('')}</div>
        <label class="field" id="mt-swingbox" ${ms.sub === 'swing' ? '' : 'hidden'}><span>${t('swingAmt')}: <b id="mt-swv">${Math.round((ms.swing || 0.67) * 100)}%</b></span><input type="range" id="mt-swing" min="0.5" max="0.75" step="0.01" value="${ms.swing || 0.67}" aria-valuetext="${Math.round((ms.swing || 0.67) * 100)}%"></label>
        <label class="field"><span>${t('volSub')}: <b id="mt-vsv">${Math.round(ms.vol[1] * 100)}%</b></span><input type="range" id="mt-vs" min="0" max="1" step="0.05" value="${ms.vol[1]}"></label>`)}
      ${sheetSrc('prac', t('ui.practicaYSonido'), `
        <details class="trainer"><summary>🚀 ${t('trainer')}</summary>
          <div class="row2">
            <label class="field"><span>${t('trMode')}</span><select id="tr-mode"><option value="bars" ${tr.mode !== 'min' ? 'selected' : ''}>${t('trBars')}</option><option value="min" ${tr.mode === 'min' ? 'selected' : ''}>${t('trMin')}</option></select></label>
            <label class="field"><span>${t('every')}</span><select id="tr-every"></select></label>
          </div>
          <div class="row2">
            <label class="field"><span>${t('add')}</span><select id="tr-add">${[1, 2, 3, 5, 10].map((v) => `<option value="${v}" ${v === +tr.add ? 'selected' : ''}>+${v} ${t('bpm')}</option>`).join('')}</select></label>
            <label class="field"><span>${t('upTo')}</span><input type="number" id="tr-max" min="40" max="300" value="${tr.max}"></label>
          </div>
          <label class="field check"><input type="checkbox" id="tr-on" ${tr.on ? 'checked' : ''}><span>${t('enable')}</span></label>
        </details>
        <details class="trainer"><summary>🤫 ${t('muting')}</summary>
          <p class="muted small">${t('mutingHelp')}</p>
          <div class="row2">
            <label class="field"><span>${t('playBars')}</span><select id="mu-play">${[1, 2, 3, 4, 6, 8].map((v) => `<option value="${v}" ${v === (ms.mute[0] || 2) ? 'selected' : ''}>${t('bars', { n: v })}</option>`).join('')}</select></label>
            <label class="field"><span>${t('muteBars')}</span><select id="mu-mute">${[0, 1, 2, 3, 4].map((v) => `<option value="${v}" ${v === ms.mute[1] ? 'selected' : ''}>${v ? t('bars', { n: v }) : t('none')}</option>`).join('')}</select></label>
          </div>
          <label class="field"><span>${t('dropBeat')}</span><select id="mu-drop">${[0, 0.1, 0.2, 0.3, 0.5].map((v) => `<option value="${v}" ${v === ms.drop ? 'selected' : ''}>${v ? `${v * 100}%` : t('none')}</option>`).join('')}</select></label>
        </details>
        <details class="trainer"><summary>🔊 ${t('ui.sonidoYVolumen')}</summary>
          <label class="field"><span>${t('sound')}</span><select id="mt-snd">${[['click', 'sndClick'], ['wood', 'sndWood'], ['hat', 'sndHat']].map(([v, k]) => `<option value="${v}" ${v === S.click ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></label>
          <label class="field check"><input type="checkbox" id="mt-acc" ${ms.accent ? 'checked' : ''}><span>${t('accent')}</span></label>
          <label class="field"><span>${t('volBeat')}: <b id="mt-vbv">${Math.round(ms.vol[0] * 100)}%</b></span><input type="range" id="mt-vb" min="0" max="1" step="0.05" value="${ms.vol[0]}"></label>
        </details>
        <p class="muted small">${t('gridHelp')}</p>`)}
      ${sheetSrc('pre', t('presets'), `
          <div class="res-chips" id="mt-presets"></div>
          <button class="btn ghost small" id="mt-psave">＋ ${t('savePreset')}</button>`)}
      <section class="card rec-card" id="mt-rec"></section>
      <div id="mt-notes"></div>
      <p class="muted small ${isAndroidApp ? '' : 'hint-web'}">${t('widgetHint')}</p>`;
    const gridEl = $('#mt-grid');
    // Matriz de acentos: una columna por pulso, una celda por golpe (normal ● / acento ■ / silencio ○)
    const drawGrid = () => {
      const rh = rhythmOf(ms.rhythm);
      gridEl.classList.toggle('rhy', !!rh);
      if (rh) {
        gridEl.style.setProperty('--slots', 1);
        gridEl.innerHTML = Array.from({ length: rh.beats }, (_, b) => `<div class="mcol"><button class="mcell ${b === 0 ? 'acc' : 'beat'}" data-b="${b}" data-s="0" tabindex="-1" aria-label="${t('beatN', { n: b + 1 })}"></button></div>`).join('');
        $('#mt-unit').textContent = '';
        return;
      }
      const g = sg(); const p = A.SUBS[ms.sub] || A.SUBS.q;
      const slots = (p.span || 1) === 1 ? A.subOffs(ms.sub, ms.swing).length : 1;
      const key = gridKey(ms);
      const grid = (ms.grids || {})[key] || null;
      const starts = new Set(); if (g.groups) { let acc = 0; g.groups.forEach((x) => { starts.add(acc); acc += x; }); }
      gridEl.style.setProperty('--slots', slots);
      gridEl.innerHTML = Array.from({ length: g.beats }, (_, b) => `<div class="mcol ${g.groups && starts.has(b) ? 'gstart' : ''}">${Array.from({ length: slots }, (__, k) => {
        const st = grid && grid[b] ? grid[b][k] ?? 1 : 1;
        const def = k === 0 ? (b === 0 && ms.accent ? 'acc' : 'beat') : 'sub';
        // 1 = como viene (acento en el 1 si "Acentuar el primer tiempo" está activo) · 2 = acento · 3 = normal sin acento · 0 = silencio
        const cls = st === 0 ? 'st0' : st === 2 ? 'st2' : st === 3 ? (k === 0 ? 'beat' : 'sub') : def;
        const isAcc = st === 2 || (st === 1 && def === 'acc');
        const lbl = `${t('beatN', { n: b + 1 })}${slots > 1 ? `, ${t('hitN', { n: k + 1 })}` : ''}: ${st === 0 ? t('stRest') : isAcc ? t('stAccent') : t('stNormal')}`;
        return `<button class="mcell ${cls}" data-b="${b}" data-s="${k}" aria-label="${lbl}"></button>`;
      }).join('')}</div>`).join('');
      $$('.mcell', gridEl).forEach((c) => c.onclick = () => {
        const b = +c.dataset.b; const k = +c.dataset.s;
        ms.grids = ms.grids || {};
        const gr = ms.grids[key] || Array.from({ length: g.beats }, () => Array(slots).fill(1));
        const cur = gr[b][k] ?? 1;
        // ciclo siempre de 3 estados visibles: normal → acento → silencio → normal
        const accDef = b === 0 && k === 0 && ms.accent;
        const shown = cur === 0 ? 'rest' : cur === 2 || (cur === 1 && accDef) ? 'acc' : 'norm';
        const next = shown === 'norm' ? 'acc' : shown === 'acc' ? 'rest' : 'norm';
        gr[b][k] = next === 'rest' ? 0 : next === 'acc' ? (accDef ? 1 : 2) : (accDef ? 3 : 1);
        ms.grids[key] = gr; save();
        MT.grid = gr; MT.refresh(); drawGrid();
        const nb = gridEl.querySelector(`[data-b="${b}"][data-s="${k}"]`); if (nb) nb.focus();
      });
      $('#mt-unit').textContent = g.den === 8 ? t('unitEighth') : '';
    };
    drawGrid();
    const setBpm = (b) => {
      b = Math.max(30, Math.min(300, Math.round(b)));
      MT.bpm = b; ms.bpm = b; save(); MT.refresh();
      $('#mt-bpm').textContent = b; $('#mt-name').textContent = tempoName(b);
      const r = $('#mt-range'); r.value = b; r.setAttribute('aria-valuetext', `${b} ${t('bpm')}`);
    };
    const updChips = () => {
      const sc = $('#mt-sigchip'); if (!sc) return;
      const rh = rhythmOf(ms.rhythm);
      const rc = $('#mt-rhychip');
      rc.innerHTML = `🥁 ${esc(rh ? t(`rhy.n.${rh.id}`) : t('rhy.click'))} <span aria-hidden="true">▾</span>`;
      rc.setAttribute('aria-label', `${t('rhy.title')}: ${rh ? t(`rhy.n.${rh.id}`) : t('rhy.click')}`);
      sc.hidden = !!rh; $('#mt-subchip').hidden = !!rh;
      sc.innerHTML = `${esc(sigLabel(ms.sig))}${ms.poly ? ` · ${ms.poly}` : ''} <span aria-hidden="true">▾</span>`;
      sc.setAttribute('aria-label', `${t('timeSig')}: ${sigLabel(ms.sig)}${ms.poly ? `, ${t('poly')} ${ms.poly}` : ''}`);
      const su = $('#mt-subchip');
      su.innerHTML = `${miniPat(ms.sub, ms.swing)} ${esc(t(`sub.${ms.sub}`))} <span aria-hidden="true">▾</span>`;
      su.setAttribute('aria-label', `${t('subdivision')}: ${t(`sub.${ms.sub}`)}`);
      const st = [];
      if (ms.trainer.on) st.push(`🚀 ${t('trainer')}: +${ms.trainer.add} → ${ms.trainer.max}`);
      if (ms.mute[1] > 0) st.push(`🤫 ${ms.mute[0] || 2}/${ms.mute[1]}`);
      if (ms.drop) st.push(`🎲 ${Math.round(ms.drop * 100)}%`);
      $('#mt-status').innerHTML = st.map((x) => `<span class="chip status">${esc(x)}</span>`).join('');
    };
    const reapply = () => { applyMetro(ms); MT.refresh(); save(); updChips(); };
    updChips();
    $$('[data-d]', view).forEach((x) => x.onclick = () => setBpm(MT.bpm + +x.dataset.d));
    $('#mt-range').oninput = (e) => setBpm(+e.target.value);
    $('#mt-sig').onchange = (e) => { ms.sig = e.target.value; reapply(); drawGrid(); markSubs(); };
    $('#mt-polysel').onchange = (e) => { ms.poly = e.target.value; reapply(); };
    const markSubs = () => { $$('#mt-subs .subbtn').forEach((x) => { const on = x.dataset.sub === ms.sub; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); $('#mt-swingbox').hidden = ms.sub !== 'swing'; };
    bindRadios($('#mt-rhys'), '.rhy-btn', (b) => {
      ms.rhythm = b.dataset.rhy; const rh = rhythmOf(ms.rhythm);
      $$('#mt-rhys .rhy-btn').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
      reapply(); if (rh) setBpm(rh.bpm); drawGrid();
      live(rh ? `${t(`rhy.n.${rh.id}`)} · ${rh.bpm} ${t('bpm')}` : t('rhy.click'));
    });
    bindRadios($('#mt-subs'), '.subbtn', (b) => { ms.sub = b.dataset.sub; reapply(); drawGrid(); markSubs(); live(t(`sub.${ms.sub}`)); });
    $('#mt-swing').oninput = (e) => { ms.swing = +e.target.value; $('#mt-swv').textContent = `${Math.round(ms.swing * 100)}%`; e.target.setAttribute('aria-valuetext', `${Math.round(ms.swing * 100)}%`); reapply(); $$('#mt-subs .subbtn[data-sub="swing"] .minipat').forEach((x) => { x.outerHTML = miniPat('swing', ms.swing); }); };
    $('#mt-vb').oninput = (e) => { ms.vol[0] = +e.target.value; $('#mt-vbv').textContent = `${Math.round(ms.vol[0] * 100)}%`; MT.setVol(ms.vol[0], ms.vol[1]); save(); };
    $('#mt-vs').oninput = (e) => { ms.vol[1] = +e.target.value; $('#mt-vsv').textContent = `${Math.round(ms.vol[1] * 100)}%`; MT.setVol(ms.vol[0], ms.vol[1]); save(); };
    $('#mt-snd').onchange = (e) => { S.click = e.target.value; A.clickSound = S.click; save(); };
    $('#mt-acc').onchange = (e) => { ms.accent = e.target.checked; reapply(); drawGrid(); };
    // entrenador
    const fillEvery = () => { const mode = $('#tr-mode').value; const opts = mode === 'min' ? [0.5, 1, 2, 3, 5] : [1, 2, 4, 8, 16]; $('#tr-every').innerHTML = opts.map((v) => `<option value="${v}" ${v === +tr.every ? 'selected' : ''}>${mode === 'min' ? t('minutes', { n: v }) : t('bars', { n: v })}</option>`).join(''); if (!opts.includes(+tr.every)) { tr.every = mode === 'min' ? 1 : 4; $('#tr-every').value = String(tr.every); } };
    fillEvery();
    const syncTrainer = () => { tr.mode = $('#tr-mode').value; tr.every = +$('#tr-every').value; tr.add = +$('#tr-add').value; tr.max = +$('#tr-max').value; tr.on = $('#tr-on').checked; reapply(); };
    $('#tr-mode').onchange = () => { tr.mode = $('#tr-mode').value; fillEvery(); syncTrainer(); };
    ['#tr-every', '#tr-add', '#tr-max', '#tr-on'].forEach((id) => { $(id).onchange = syncTrainer; });
    // silencios programados
    $('#mu-play').onchange = (e) => { ms.mute[0] = +e.target.value; reapply(); };
    $('#mu-mute').onchange = (e) => { ms.mute[1] = +e.target.value; if (!ms.mute[0]) ms.mute[0] = 2; reapply(); };
    $('#mu-drop').onchange = (e) => { ms.drop = +e.target.value; reapply(); };
    // presets por sesión
    const drawPresets = () => {
      const box = $('#mt-presets');
      box.innerHTML = ms.presets.length ? ms.presets.map((p, i) => `<span class="preset"><button class="chip" data-p="${i}">${p.rhythm ? `${p.bpm} · 🥁 ${esc(t(`rhy.n.${p.rhythm}`))}` : `${p.bpm} · ${sigLabel(p.sig)} · ${esc(t(`sub.${p.sub}`))}${p.poly ? ` · ${p.poly}` : ''}`}</button><button class="icon-btn ghost" data-pdel="${i}" aria-label="${t('deletePreset')} ${i + 1}">×</button></span>`).join('') : `<span class="muted small">${t('noPresets')}</span>`;
      $$('[data-p]', box).forEach((b) => b.onclick = () => { const p = ms.presets[+b.dataset.p]; Object.assign(ms, { bpm: p.bpm, sig: p.sig, sub: p.sub, swing: p.swing || ms.swing, poly: p.poly || '', rhythm: p.rhythm || '' }); save(); const was = MT.running; closeSheet(); MT.stop(); VIEWS.metro(); if (was) $('#mt-go').click(); live(b.textContent); });
      $$('[data-pdel]', box).forEach((b) => b.onclick = () => { ms.presets.splice(+b.dataset.pdel, 1); save(); drawPresets(); });
    };
    drawPresets();
    $('#mt-psave').onclick = () => { ms.presets.unshift({ bpm: ms.bpm, sig: ms.sig, sub: ms.sub, swing: ms.swing, poly: ms.poly, rhythm: ms.rhythm || '' }); ms.presets = ms.presets.slice(0, 12); save(); drawPresets(); toast(t('presetSaved')); };
    const taps = [];
    $('#mt-tap').onclick = () => {
      const now = performance.now();
      if (taps.length && now - taps[taps.length - 1] > 2000) taps.length = 0;
      taps.push(now); if (taps.length > 5) taps.shift();
      if (taps.length >= 2) setBpm(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1)));
      A._scheduleClick(null, 'beat');
    };
    MT.listeners.clear();
    const polyDot = $('#mt-poly');
    MT.listeners.add((b, k, bar, info) => {
      if (b < 0) { setBpm(MT.bpm); return; }
      if (k === -1) { polyDot.hidden = false; polyDot.classList.remove('flash'); void polyDot.offsetWidth; polyDot.classList.add('flash'); return; }
      gridEl.classList.toggle('muted', !!(info && info.muted && k === 0));
      $$('.mcell.on', gridEl).forEach((c) => c.classList.remove('on'));
      const c = gridEl.querySelector(`[data-b="${b}"][data-s="${(A.SUBS[MT.sub] || {}).span > 1 ? 0 : k}"]`);
      if (c) c.classList.add('on');
    });
    const goBtn = $('#mt-go');
    const setUi = (on) => { goBtn.classList.toggle('on', on); goBtn.setAttribute('aria-pressed', on); goBtn.setAttribute('aria-label', on ? t('stop') : t('play')); goBtn.firstElementChild.textContent = on ? '■' : '▶'; if (!on) { $$('.mcell.on', gridEl).forEach((c) => c.classList.remove('on')); gridEl.classList.remove('muted'); } };
    goBtn.onclick = tapGuard(() => {
      if (MT.running) { MT.stop(); setUi(false); } else { applyMetro(ms); MT.start(); setUi(true); setTimeout(checkNotes, 400); }
      Wake.update();
    });
    // 0.2.4.9: el botón sigue al estado real (si algo lo detiene desde fuera, vuelve a ▶)
    setUi(MT.running);
    cleanup.push(A.onState((st) => { if (goBtn.isConnected) setUi(st.metro); }));
    // avisos: retardo de audio (Bluetooth) y ahorro de energía
    const checkNotes = async () => {
      const box = $('#mt-notes'); if (!box) return;
      const notes = [];
      const lat = Math.round(A.outLatency() * 1000);
      if (lat >= 80) notes.push(`🎧 ${t('latencyWarn', { ms: lat })}`);
      try { if (navigator.getBattery) { const bt = await navigator.getBattery(); if (!bt.charging && bt.level <= 0.2) notes.push(`🔋 ${t('batteryWarn', { p: Math.round(bt.level * 100) })}`); } } catch (e) { /* sin API de batería */ }
      if (MT.bpm >= 160 && ms.sub !== 'q' && ms.vol[1] > 0.7) notes.push(`👂 ${t('fatigueWarn')}`);
      box.innerHTML = notes.map((n) => `<p class="note-card" role="status">${esc(n)}</p>`).join('');
    };
    recView($('#mt-rec'), () => { if (!MT.running) goBtn.click(); });
    document.addEventListener('keydown', onSpace);
    function onSpace(e) { if (e.code === 'Space' && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); goBtn.click(); } }
    cleanup.push(() => { document.removeEventListener('keydown', onSpace); MT.stop(); Wake.update(); });
  };

  /* ---------- 0.2.6: Grabar práctica ----------
     Graba el micrófono (sin procesar: sin cancelación de eco ni control de volumen, para que suene natural). Si se incluye
     el metrónomo, su sonido se mezcla dentro de la toma con un retardo igual a la latencia del equipo (salida + entrada),
     así el pulso y lo que tocas quedan alineados. Las tomas se guardan solo en este dispositivo (IndexedDB). */
  const Takes = (() => {
    let dbp = null;
    const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('obi-takes', 1); r.onupgradeneeded = () => r.result.createObjectStore('takes', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
    const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const x = d.transaction('takes', mode); const st = x.objectStore('takes'); const out = fn(st); x.oncomplete = () => res(out && out.result !== undefined ? out.result : out); x.onerror = () => rej(x.error); }); };
    return {
      all: async () => { try { return ((await tx('readonly', (st) => st.getAll())) || []).sort((a, b) => b.id - a.id); } catch (e) { return []; } },
      put: (o) => tx('readwrite', (st) => st.put(o)),
      del: (id) => tx('readwrite', (st) => st.delete(id)),
    };
  })();
  const Rec = { on: false, mr: null, stream: null, nodes: [], t0: 0, timer: 0 };
  const fmtDur = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const recMime = () => { if (!window.MediaRecorder) return null; for (const m of ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus']) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) { /* nada */ } } return ''; };
  function recStopAll() {
    clearInterval(Rec.timer);
    if (Rec.mr && Rec.mr.state !== 'inactive') { try { Rec.mr.stop(); } catch (e) { /* nada */ } }
    Rec.nodes.forEach((n) => { try { n.disconnect(); } catch (e) { /* nada */ } }); Rec.nodes = [];
    if (Rec.stream) Rec.stream.getTracks().forEach((tr) => tr.stop());
    Rec.stream = null; Rec.on = false;
  }
  function recView(box, startMetro) {
    const ms = S.metro; let playing = null; let audio = null; let armDel = null;
    const ok = recMime() !== null && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const draw = async () => {
      const list = await Takes.all();
      if (!box.isConnected) return;
      box.innerHTML = `<div class="rec-head"><h2>🎙 ${t('rec.title')}</h2><span class="top-spacer"></span><span class="rec-time" id="rec-time" aria-live="off">${Rec.on ? fmtDur((performance.now() - Rec.t0) / 1000) : ''}</span></div>
        ${ok ? `<button class="btn rec-btn ${Rec.on ? 'on' : ''}" id="rec-go" aria-pressed="${Rec.on}"><span class="rec-dot" aria-hidden="true"></span>${Rec.on ? t('rec.stop') : t('rec.start')}</button>
        <label class="field check switch"><input type="checkbox" id="rec-metro" ${ms.recMetro !== false ? 'checked' : ''} ${Rec.on ? 'disabled' : ''}><span>${t('rec.withMetro')}</span></label>
        <p class="muted small">${t('rec.hint')}</p>` : `<p class="note-card small">${t('rec.unsupported')}</p>`}
        ${list.length ? `<ul class="take-list">${list.map((tk, i) => `<li class="take"><button class="icon-btn" data-tplay="${tk.id}" aria-label="${t('rec.play')}: ${esc(t('rec.take', { n: list.length - i }))}">${playing === tk.id ? '■' : '▶'}</button>
          <div class="take-info"><b>${esc(t('rec.take', { n: list.length - i }))}</b><small>${esc([`${tk.bpm} ${t('bpm')}`, tk.rhythm ? t(`rhy.n.${tk.rhythm}`) : null, fmtDur(tk.dur || 0), new Date(tk.id).toLocaleDateString(S.lang === 'en' ? 'en' : 'es', { day: 'numeric', month: 'short' })].filter(Boolean).join(' · '))}</small></div>
          <button class="icon-btn" data-tshare="${tk.id}" aria-label="${t('rec.share')}">⤴</button>
          <button class="icon-btn ${armDel === tk.id ? 'danger' : ''}" data-tdel="${tk.id}" aria-label="${armDel === tk.id ? t('rec.confirmDel') : t('rec.del')}">${armDel === tk.id ? t('rec.confirmDel') : '✕'}</button></li>`).join('')}</ul>` : `<p class="muted small">${t('rec.empty')}</p>`}`;
      const go = $('#rec-go', box); if (go) go.onclick = tapGuard(() => (Rec.on ? stop() : start()));
      const cb = $('#rec-metro', box); if (cb) cb.onchange = (e) => { ms.recMetro = e.target.checked; save(); };
      $$('[data-tplay]', box).forEach((b) => b.onclick = () => { const id = +b.dataset.tplay; const tk = list.find((x) => x.id === id); if (playing === id) { stopPlay(); draw(); return; } stopPlay(); audio = new Audio(URL.createObjectURL(tk.blob)); audio.onended = () => { stopPlay(); draw(); }; audio.play().catch(() => {}); playing = id; draw(); });
      $$('[data-tshare]', box).forEach((b) => b.onclick = async () => { const tk = list.find((x) => x.id === +b.dataset.tshare); const ext = /mp4/.test(tk.mime) ? 'm4a' : /ogg/.test(tk.mime) ? 'ogg' : 'webm'; const n = list.length - list.indexOf(tk); await window.OBI_SHARE.shareBlob(tk.blob, `OBI ${window.OBI_SHARE.safeName(t('rec.take', { n }))}.${ext}`, t('rec.title')); });
      $$('[data-tdel]', box).forEach((b) => b.onclick = async () => { const id = +b.dataset.tdel; if (armDel !== id) { armDel = id; draw(); return; } if (playing === id) stopPlay(); armDel = null; await Takes.del(id); draw(); });
    };
    const stopPlay = () => { if (audio) { audio.pause(); URL.revokeObjectURL(audio.src); } audio = null; playing = null; };
    async function start() {
      try {
        A.ensure(); const ac = A.ctx; if (ac.state === 'suspended') await ac.resume();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        const dest = ac.createMediaStreamDestination(); const mic = ac.createMediaStreamSource(stream);
        mic.connect(dest); Rec.nodes = [mic, dest];
        if (ms.recMetro !== false) {
          const inLat = (stream.getAudioTracks()[0]?.getSettings?.().latency) || 0.03;
          const dl = ac.createDelay(1.5); dl.delayTime.value = Math.min(1.4, A.outLatency() + inLat);
          const g = ac.createGain(); g.gain.value = 0.6;
          A.master.connect(dl); dl.connect(g); g.connect(dest); Rec.nodes.push(dl, g);
          startMetro();
        }
        const mime = recMime(); const mr = new MediaRecorder(dest.stream, mime ? { mimeType: mime } : undefined);
        const chunks = []; mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        const meta = { bpm: A.Metro.bpm || ms.bpm, rhythm: ms.rhythm || '' };
        mr.onstop = async () => { const dur = (performance.now() - Rec.t0) / 1000; const blob = new Blob(chunks, { type: mr.mimeType || mime || 'audio/webm' }); if (blob.size > 0 && dur >= 0.5) { await Takes.put({ id: Date.now(), dur, mime: blob.type, blob, ...meta }); toast(t('rec.saved')); } draw(); };
        Rec.stream = stream; Rec.mr = mr; Rec.on = true; Rec.t0 = performance.now();
        mr.start(1000);
        Rec.timer = setInterval(() => { const el = $('#rec-time'); const s = (performance.now() - Rec.t0) / 1000; if (el) el.textContent = fmtDur(s); if (s > 600) stop(); }, 250);
        stopPlay(); draw(); Wake.update();
      } catch (e) { recStopAll(); toast(t('rec.noMic')); draw(); }
    }
    function stop() { recStopAll(); draw(); Wake.update(); }
    draw();
    cleanup.push(() => { stopPlay(); if (Rec.on) recStopAll(); });
  }

  /* ---------- Métricas de práctica y refuerzo dirigido ----------
     Todo se guarda sólo en el dispositivo (S.pr.stats). Claves canónicas: nota = clase de altura (0–11),
     posición = "<afinación>:<cuerda>-<traste>" (la mano no cambia la clave, sólo el dibujo), intervalo = semitonos.
     "Reforzar debilidades" mezcla ~65 % de preguntas sobre puntos débiles recientes y ~35 % de repaso. */
  const WEAK_SHARE = 0.65; const MIN_SAMPLES = 20;
  const tuningKey = () => (S.custom && S.custom.length ? `c${S.custom.join('.')}` : S.tuningId);
  const Stats = {
    rec(kind, key, ok, ms) {
      const st = S.pr.stats[kind] || (S.pr.stats[kind] = {});
      const e = st[key] || (st[key] = { n: 0, ok: 0, t: [], r: [], last: 0 });
      e.n++; if (ok) e.ok++;
      if (ok && ms != null) { e.t.push(ms); e.t = e.t.slice(-10); }
      e.r = [...(e.r || []), ok ? 1 : 0].slice(-8); e.last = Date.now();
      saveStats();
    },
    get(kind, key) { return (S.pr.stats[kind] || {})[key]; },
    // 0 = dominado · 1 = muy débil. Pesa más lo reciente; en lectura también cuenta el tiempo.
    weakness(e, slowMs) {
      if (!e || !e.n) return null;
      const r = e.r && e.r.length ? e.r.reduce((a, b) => a + b, 0) / e.r.length : e.ok / e.n;
      const slow = slowMs && e.t && e.t.length ? Math.min(1, median(e.t) / (slowMs * 2)) : 0;
      return Math.min(1, (1 - r) * (slowMs ? 0.7 : 1) + slow * (slowMs ? 0.3 : 0));
    },
    samples(kind, keys) { return keys.reduce((a, k) => a + ((this.get(kind, k) || {}).n || 0), 0); },
    // elige una opción: en modo refuerzo, mezcla ponderada; si faltan muestras, todo al azar
    pick(kind, cands, keyOf, weak, slowMs) {
      const rnd = () => cands[Math.floor(Math.random() * cands.length)];
      if (!weak || this.samples(kind, cands.map(keyOf)) < MIN_SAMPLES || Math.random() >= WEAK_SHARE) return rnd();
      const ws = cands.map((c) => { const w = this.weakness(this.get(kind, keyOf(c)), slowMs); return w == null ? 0.15 : 0.05 + w * w; });
      let x = Math.random() * ws.reduce((a, b) => a + b, 0);
      for (let i = 0; i < cands.length; i++) { x -= ws[i]; if (x <= 0) return cands[i]; }
      return rnd();
    },
    // los 3 puntos más débiles con al menos 3 intentos
    top(kind, label, filter = () => true, slowMs) {
      return Object.entries(S.pr.stats[kind] || {}).filter(([k, e]) => e.n >= 3 && filter(k))
        .map(([k, e]) => ({ k, w: this.weakness(e, slowMs), e })).filter((x) => x.w > 0.2).sort((a, b) => b.w - a.w).slice(0, 3).map((x) => label(x.k, x.e));
    },
  };
  const weakToggle = (id, on, kind, keys) => {
    const n = Stats.samples(kind, keys);
    return `<label class="field check switch"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span>${t('ui.reforzarDebilidades')}</span></label>
      ${on && n < MIN_SAMPLES ? `<p class="note-card small">${t('ui2.fewSamples', { n, min: MIN_SAMPLES })}</p>` : on ? `<p class="muted small">${t('ui.mezclaDePractica65Puntos')}</p>` : ''}`;
  };
  const weakList = (items) => (items.length ? `<p class="small weak-line">🎯 ${t('ui.paraReforzar')}: <b>${items.map(esc).join(' · ')}</b></p>` : '');


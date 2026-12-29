
  /* ---------- 0.2.4.9: "Toca la nota" (Práctica → Lectura). Minijuego directo al grano ----------
     Se pide una nota y se toca en el mástil, en horizontal y a pantalla completa. Respeta la afinación, la madera,
     la mano y la notación elegidas. A la medida: cuerdas, rango de trastes, naturales o todas, pregunta en una cuerda
     o en cualquiera, y modo (libre, 30 s, 1 min, 2 min o hasta fallar). Sin botón Continuar: ✓/✗ arriba y sigue solo.
     Refuerza lo fallado (en la sesión y entre sesiones) y guarda récords por modo y dificultad. */
  const TAP_MODES = [['free', () => t('tap.mFree')], ['30', () => '30 s'], ['60', () => '1 min'], ['120', () => '2 min'], ['sudden', () => t('tap.mSudden')]];
  const TAP_OK_MS = 300; const TAP_BAD_MS = 850;
  const tapCfg = () => {
    const T = S.pr.tap; const n = tuning().length;
    let strs = (T.strs || []).filter((x) => x >= 1 && x <= n);
    if (!strs.length) strs = [n];
    const to = Math.min(T.to, S.frets); const from = Math.min(T.from, to);
    return { strs: strs.sort((a, b) => a - b), from, to, nat: T.nat, ask: strs.length > 1 ? T.ask : 'string', mode: T.mode, sound: T.sound, sfx: T.sfx !== false, hideOpen: !!T.hideOpen };
  };
  const tapKey = (c) => `${c.mode}|${tuningKey()}|${c.strs.join('.')}|${c.from}-${c.to}|${c.nat ? 'n' : 'a'}|${c.ask}`;
  const tapModeName = (m) => (TAP_MODES.find((x) => x[0] === m) || TAP_MODES[0])[1]();
  const tapDesc = (c) => `${t('strings')} ${c.strs.slice().reverse().join(', ')} · ${t('tap.frets')} ${c.from}–${c.to} · ${c.nat ? t('tap.natShort') : t('tap.allShort')}${c.strs.length > 1 ? ` · ${c.ask === 'any' ? t('tap.askAnyShort') : t('tap.askStrShort')}` : ''}`;
  const isNat = (pc) => M.SHARP[M.mod12(pc)].length === 1;
  const strLabel = (s) => (S.pr.tap.hideOpen ? t('tap.strOrd', { n: s }) : `${t('tap.strOrd', { n: s })} (${tn(tuning()[s - 1])})`);
  // tip breve para una posición: referencias fijas del mástil (al aire, traste 12, cuerda siguiente al aire, marcas, octavas)
  function tapTip(s, f) {
    const tun = tuning(); const open = tun[s - 1]; const m = open + f; const nm = M.show(M.nameOf(m));
    const nmOpen = tn(open);
    if (f === 0) return t('tap.tipOpen', { n: nm, s });
    if (f === 12) return t('tap.tip12', { n: nm, o: nmOpen });
    if (f > 12) return t('tap.tipHigh', { f, f2: f - 12, n: nm });
    const up = tun[s - 2]; // cuerda siguiente, más aguda
    if (up != null && up - open === f) return t('tap.tipNext', { f, s, n: nm, s2: s - 1 });
    const marks = [0, 3, 5, 7, 9, 12].filter((x) => x <= f);
    const base = marks[marks.length - 1];
    const path = []; for (let k = base; k <= f; k++) path.push(M.show(M.nameOf(open + k)));
    if (base === 0) return t('tap.tipCount', { o: nmOpen, path: path.join(' → ') });
    if (base === f) return t('tap.tipOnMark', { n: nm, b: f });
    return t('tap.tipMark', { b: base, bn: path[0], path: path.join(' → ') });
  }
  // configuración (dentro de Lectura)
  function tapView(box) {
    const T = S.pr.tap; const tun = tuning(); const n = tun.length;
    const c = tapCfg();
    const rec = S.pr.tapRec[tapKey(c)];
    const quick = [[0, 5], [0, 12], [5, 12], [12, 24]].filter(([a, b]) => b <= S.frets || (a < S.frets && b === 24 && S.frets > 12)).map(([a, b]) => [a, Math.min(b, S.frets)]);
    box.insertAdjacentHTML('beforeend', `<section class="card" id="tap-setup">
        <p class="small">${t('tap.intro')}</p>
        <h3 class="lbl">${t('strings')}</h3>
        <div class="chips" id="tap-strs" role="group" aria-label="${t('strings')}">${tun.map((m, i) => i + 1).reverse().map((s) => `<button class="chip ${c.strs.includes(s) ? 'on' : ''}" data-s="${s}" aria-pressed="${c.strs.includes(s)}">${s} · ${esc(tn(tun[s - 1]))}</button>`).join('')}</div>
        <div class="chips"><button class="chip ghost-chip" data-sq="low">${t('tap.onlyLow')}</button><button class="chip ghost-chip" data-sq="low2">${t('tap.low2')}</button><button class="chip ghost-chip" data-sq="all">${t('tap.allStr')}</button></div>
        <h3 class="lbl">${t('tap.frets')}</h3>
        <div class="row2"><label class="field"><span>${t('tap.from')}</span><select id="tap-from">${Array.from({ length: S.frets + 1 }, (_, i) => `<option ${i === c.from ? 'selected' : ''}>${i}</option>`).join('')}</select></label>
        <label class="field"><span>${t('tap.to')}</span><select id="tap-to">${Array.from({ length: S.frets + 1 }, (_, i) => `<option ${i === c.to ? 'selected' : ''}>${i}</option>`).join('')}</select></label></div>
        <div class="chips">${quick.map(([a, b]) => `<button class="chip ghost-chip ${a === c.from && b === c.to ? 'on' : ''}" data-fq="${a}-${b}">${a}–${b}</button>`).join('')}</div>
        <h3 class="lbl">${t('tap.notes')}</h3>
        <div id="tap-nat">${seg([['n', t('tap.nat')], ['a', t('tap.all')]], c.nat ? 'n' : 'a', t('tap.notes'))}</div>
        ${c.strs.length > 1 ? `<h3 class="lbl">${t('tap.ask')}</h3><div id="tap-ask">${seg([['string', t('tap.askStr')], ['any', t('tap.askAny')]], c.ask, t('tap.ask'))}</div>` : ''}
        <h3 class="lbl">${t('tap.mode')}</h3>
        <div id="tap-mode" class="tap-mode">${seg(TAP_MODES.map(([v, l]) => [v, l()]), c.mode, t('tap.mode'))}</div>
        <p class="muted small">${t(`tap.mHint.${c.mode}`)}</p>
        <label class="field check switch"><input type="checkbox" role="switch" id="tap-open" ${c.hideOpen ? 'checked' : ''}><span>${t('tap.hideOpen')}</span></label>
        <label class="field check switch"><input type="checkbox" role="switch" id="tap-snd" ${c.sound ? 'checked' : ''}><span>${t('tap.sound')}</span></label>
        <label class="field check switch"><input type="checkbox" role="switch" id="tap-sfx" ${c.sfx ? 'checked' : ''}><span>${t('tap.sfx')}</span></label>
        ${c.mode !== 'free' ? `<p class="small tap-rec">🏆 ${rec ? t('tap.recIs', { n: rec.n }) : t('tap.recNone')}</p>` : ''}
        ${weakList(Stats.top('tap', (k) => { const [, rest] = k.split(':'); const [s, pc] = rest.split('-'); return s === 'pc' ? M.show(M.nameOf(+pc)) : `${M.show(M.nameOf(+pc))} · ${t('tap.strOrd', { n: s })}`; }, (k) => k.startsWith(`${tuningKey()}:`)))}
        <button class="btn primary big" id="tap-go">▶ ${t('tap.play')}</button>
      </section>`);
    const re = () => { save(); VIEWS.practice(); };
    $$('#tap-strs [data-s]').forEach((b) => b.onclick = () => { const s = +b.dataset.s; let L = tapCfg().strs; L = L.includes(s) ? L.filter((x) => x !== s) : [...L, s]; if (!L.length) return; T.strs = L; re(); });
    $$('[data-sq]').forEach((b) => b.onclick = () => { const q = b.dataset.sq; T.strs = q === 'low' ? [n] : q === 'low2' ? [n, n - 1] : tun.map((_, i) => i + 1); re(); });
    $('#tap-from').onchange = (e) => { T.from = +e.target.value; if (T.to < T.from) T.to = T.from; re(); };
    $('#tap-to').onchange = (e) => { T.to = +e.target.value; if (T.from > T.to) T.from = T.to; re(); };
    $$('[data-fq]').forEach((b) => b.onclick = () => { const [a, z] = b.dataset.fq.split('-').map(Number); T.from = a; T.to = z; re(); });
    bindRadios($('#tap-nat'), '[data-v]', (b) => { T.nat = b.dataset.v === 'n'; re(); });
    if ($('#tap-ask')) bindRadios($('#tap-ask'), '[data-v]', (b) => { T.ask = b.dataset.v; re(); });
    bindRadios($('#tap-mode'), '[data-v]', (b) => { T.mode = b.dataset.v; re(); $(`#tap-mode [data-v="${T.mode}"]`).focus(); });
    $('#tap-snd').onchange = (e) => { T.sound = e.target.checked; save(); };
    $('#tap-open').onchange = (e) => { T.hideOpen = e.target.checked; save(); };
    $('#tap-sfx').onchange = (e) => { T.sfx = e.target.checked; save(); if (T.sfx) A.sfx('ok'); };
    $('#tap-go').onclick = () => tapGame();
  }

  // el juego: capa horizontal a pantalla completa (Atrás de Android la cierra igual que la vista horizontal)
  async function tapGame() {
    const c = tapCfg(); const tun = tuning(); const tk = tuningKey();
    const pos = []; c.strs.forEach((s) => { for (let f = c.from; f <= c.to; f++) { const pc = M.mod12(tun[s - 1] + f); if (!c.nat || isNat(pc)) pos.push({ s, f, pc }); } });
    if (!pos.length) { toast(t('tap.empty')); return; }
    const pcs = [...new Set(pos.map((p) => p.pc))];
    const w = document.createElement('div');
    w.className = `land tap-game${c.mode === 'free' ? '' : ' no-tip'}`;
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', t('tap.title'));
    w.innerHTML = `<div class="land-in"><div class="tg-top">
        <div class="tg-left"><button class="btn ghost small tg-x" data-x aria-label="${t('tap.exit')}">${icon('close', 18)}</button><div class="tg-meta"><span class="tg-time"></span><span class="tg-score"></span></div></div>
        <div class="tg-q" aria-live="assertive"><b class="tg-note"></b><span class="tg-where"></span><p class="tg-tip" aria-live="polite"></p></div>
        <div class="tg-right"><div class="tg-marks" aria-hidden="true"></div><button class="btn ghost small tg-mute" aria-pressed="${!c.sfx}" aria-label="${t('tap.sfx')}"></button></div>
      </div>
      <div class="land-board tg-board"></div></div>`;
    document.body.appendChild(w);
    const timers = []; const later2 = (fn, ms) => timers.push(setTimeout(fn, ms));
    let clock = 0;
    const g = { ok: 0, n: 0, streak: 0, best: 0, marks: [], fails: new Map(), queue: [], last: [], cur: null, busy: false, t0: 0, times: [], end: 0, over: false };
    const timed = /^\d+$/.test(c.mode);
    const $w = (sel) => w.querySelector(sel);
    // ---------- tablero a la medida del espacio ----------
    let sh = tun.length > 6 ? 22 : 25;
    const draw = (marks = []) => {
      const bd = $w('.tg-board');
      const opts = neckOpts({ from: c.from, to: c.to, marks, tappable: true, names: !c.hideOpen, numbers: 'guide', stringH: sh, aria: t('tap.title') });
      let fb = M.fretboard(opts);
      const r = bd.getBoundingClientRect(); const rot = w.classList.contains('rot');
      const aw = rot ? r.height : r.width; const ah = rot ? r.width : r.height;
      if (aw > 50 && ah > 50) { const want = (fb.W * ah) / aw; const sh2 = Math.max(22, Math.min(64, sh + (want - fb.H) / Math.max(1, tun.length - 1))); if (Math.abs(sh2 - sh) > 1) { sh = sh2; fb = M.fretboard({ ...opts, stringH: sh }); } }
      bd.innerHTML = fb.svg;
      const svg = bd.querySelector('svg');
      // franja de las cuerdas en juego
      const first = svg.querySelector('.mk, .fb-hit');
      c.strs.forEach((s) => {
        const hs = [...svg.querySelectorAll(`.fb-hit[data-s="${s}"]`)]; if (!hs.length) return;
        const x0 = Math.min(...hs.map((h) => +h.getAttribute('x'))); const x1 = Math.max(...hs.map((h) => +h.getAttribute('x') + +h.getAttribute('width')));
        const band = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        band.setAttribute('class', `tg-band${g.cur && g.cur.s === s ? ' cur' : ''}`); band.setAttribute('x', x0); band.setAttribute('y', hs[0].getAttribute('y')); band.setAttribute('width', x1 - x0); band.setAttribute('height', hs[0].getAttribute('height')); band.setAttribute('rx', 8);
        svg.insertBefore(band, first);
      });
      svg.querySelectorAll('.fb-hit').forEach((h) => { if (!c.strs.includes(+h.dataset.s)) h.remove(); else h.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(+h.dataset.s, +h.dataset.f); }); });
      marks.forEach((mk) => { const el = svg.querySelector(`#${svg.dataset.id}-${mk.s}-${mk.f}`); if (el) el.classList.add(mk.cls); });
    };
    const muteBtn = $w('.tg-mute');
    const drawMute = () => { muteBtn.textContent = c.sfx ? '🔊' : '🔇'; muteBtn.setAttribute('aria-pressed', String(!c.sfx)); muteBtn.title = t('tap.sfx'); };
    drawMute();
    muteBtn.onclick = () => { c.sfx = !c.sfx; S.pr.tap.sfx = c.sfx; save(); drawMute(); };
    const drawMarks = () => {
      const last = g.marks.slice(-6);
      $w('.tg-marks').innerHTML = last.map((k) => `<i class="${k}">${k === 'ok' ? '<svg viewBox="0 0 12 12" width="11" height="11"><path d="M2.2 6.4l2.4 2.4 5.2-5.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 12 12" width="10" height="10"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'}</i>`).join('') + (g.over ? '' : '<i class="now"></i>');
    };
    const drawMeta = () => {
      if (timed) { const left = Math.max(0, Math.ceil((g.end - performance.now()) / 1000)); $w('.tg-time').textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; }
      else $w('.tg-time').textContent = `🔥 ${g.streak}`;
      $w('.tg-score').textContent = c.mode === 'sudden' ? '' : `✓ ${g.ok}`;
    };
    // ---------- preguntas: primero lo fallado hace poco (vuelve a las 2–3 preguntas), si no, mezcla con refuerzo ----------
    const keyOf = (q) => (q.s ? `${tk}:${q.s}-${q.pc}` : `${tk}:pc-${q.pc}`);
    const ask = () => {
      let q = null;
      const due = g.queue.findIndex((x) => x.due <= g.n && !g.last.includes(keyOf(x)));
      if (due >= 0) { q = g.queue[due]; g.queue.splice(due, 1); q = { s: q.s, pc: q.pc }; }
      if (!q) {
        if (c.ask === 'any') { const cands = pcs.filter((p) => !g.last.includes(`${tk}:pc-${p}`)); const pc = Stats.pick('tap', cands.length ? cands : pcs, (p) => `${tk}:pc-${p}`, true); q = { s: null, pc }; }
        else {
          const seen = new Set(); const cands = pos.filter((p) => { const k = `${p.s}-${p.pc}`; if (seen.has(k)) return false; seen.add(k); return !g.last.includes(`${tk}:${k}`); });
          const p = Stats.pick('tap', cands.length ? cands : pos, (x) => `${tk}:${x.s}-${x.pc}`, true); q = { s: p.s, pc: p.pc };
        }
      }
      g.last.push(keyOf(q)); if (g.last.length > Math.min(3, (c.ask === 'any' ? pcs.length : pos.length) - 1)) g.last.shift();
      g.cur = q; g.busy = false;
      $w('.tg-note').textContent = M.show(M.nameOf(q.pc));
      $w('.tg-where').textContent = q.s ? strLabel(q.s) : t('tap.anyWhere');
      draw(); drawMarks(); drawMeta();
      g.t0 = performance.now();
    };
    const targets = (q) => pos.filter((p) => p.pc === q.pc && (!q.s || p.s === q.s));
    function tap(s, f) {
      if (!g.cur || g.busy || g.over) return;
      const q = g.cur; const pc = M.mod12(tun[s - 1] + f); const ok = pc === q.pc && (!q.s || s === q.s);
      const ms = Math.round(performance.now() - g.t0);
      g.busy = true; g.n++;
      if (c.sound) A.playMidi(tun[s - 1] + f, { dur: 1.1 });
      if (c.sfx) A.sfx(ok ? 'ok' : 'bad', c.sound ? 0.08 : 0);
      Stats.rec('tap', keyOf(q), ok, ms);
      if (ok) { g.ok++; g.streak++; g.best = Math.max(g.best, g.streak); g.times.push(ms); g.marks.push('ok'); }
      else {
        g.streak = 0; g.marks.push('bad');
        g.queue.push({ ...q, due: g.n + 2 + Math.floor(Math.random() * 2) });
        const tg = targets(q); const show = tg.slice().sort((a, b) => Math.abs(a.f - f) - Math.abs(b.f - f))[0];
        const k = keyOf(q); const prev = g.fails.get(k); g.fails.set(k, { s: show.s, f: show.f, pc: q.pc, n: (prev ? prev.n : 0) + 1, q });
        if (c.mode === 'free') $w('.tg-tip').textContent = tapTip(show.s, show.f);
      }
      const marks = ok ? [{ s, f, kind: 'note', label: M.show(M.nameOf(pc)), cls: 'tg-ok' }]
        : [{ s, f, kind: 'note', label: M.show(M.nameOf(pc)), cls: 'tg-bad' }, ...targets(q).map((p) => ({ s: p.s, f: p.f, kind: 'note', label: M.show(M.nameOf(p.pc)), cls: 'tg-ok' }))];
      draw(marks); drawMarks(); drawMeta();
      live(ok ? `✓ ${M.show(M.nameOf(q.pc))}` : `✕ ${M.show(M.nameOf(pc))}`);
      if (!ok && c.mode === 'sudden') { later2(finish, TAP_BAD_MS); return; }
      if (ok && c.mode === 'free') $w('.tg-tip').textContent = '';
      later2(() => { if (!g.over) ask(); }, ok ? TAP_OK_MS : TAP_BAD_MS);
    }
    // ---------- fin y resumen ----------
    function finish() {
      if (g.over) return;
      g.over = true; clearInterval(clock); timers.forEach(clearTimeout);
      const score = c.mode === 'sudden' ? g.best : g.ok;
      let isRec = false; let prevRec = null;
      if (c.mode !== 'free' && g.n) {
        const key = tapKey(c); prevRec = S.pr.tapRec[key];
        if (!prevRec || score > prevRec.n) { isRec = score > 0; if (isRec) S.pr.tapRec[key] = { n: score, d: Date.now(), mode: c.mode, desc: tapDesc(c) }; }
        save();
      }
      Stats.rec('qt', 'toca', g.n ? g.ok / g.n >= 0.6 : false, null);
      if (c.sfx && g.n) A.sfx(isRec ? 'record' : 'end', 0.25);
      const fails = [...g.fails.values()].sort((a, b) => b.n - a.n).slice(0, 6);
      const prec = g.n ? Math.round((g.ok / g.n) * 100) : 0;
      const avg = g.times.length ? (g.times.reduce((a, b) => a + b, 0) / g.times.length / 1000) : 0;
      const big = c.mode === 'sudden' ? t('tap.sumStreak', { n: g.best }) : c.mode === 'free' ? `${g.ok}/${g.n}` : t('tap.sumHits', { n: g.ok });
      $w('.tg-q').innerHTML = `<b class="tg-note">${esc(big)}</b><span class="tg-where">${esc(tapModeName(c.mode))}</span>`;
      drawMarks();
      $w('.tg-time').textContent = ''; $w('.tg-score').textContent = '';
      $w('.tg-board').innerHTML = `<div class="tg-sum">
          <p class="stats"><span>🎯 ${t('ui.precision')} <b>${prec}%</b></span><span>🔥 ${t('tap.bestStreak')} <b>${g.best}</b></span>${avg ? `<span>⏱ <b>${(S.lang === 'en' ? avg.toFixed(1) : avg.toFixed(1).replace('.', ','))} s</b></span>` : ''}</p>
          ${c.mode !== 'free' ? `<p class="tg-rec">🏆 ${isRec ? (prevRec ? t('tap.newRecPrev', { p: prevRec.n }) : t('tap.newRec')) : prevRec ? t('tap.recIs', { n: prevRec.n }) : t('tap.recNone')}</p>` : ''}
          ${fails.length ? `<h3 class="lbl">${t('tap.toReview')}</h3><ul class="tg-fails">${fails.map((x) => `<li><b>${esc(M.show(M.nameOf(x.pc)))}</b> · ${esc(t('tap.strOrd', { n: x.s }))}, ${t('fretAbbr')} ${x.f}${x.n > 1 ? ` <small>×${x.n}</small>` : ''}<br><span class="muted small">${esc(tapTip(x.s, x.f))}</span></li>`).join('')}</ul>` : g.n ? `<p class="muted">${t('tap.noFails')}</p>` : ''}
          <div class="row2"><button class="btn primary" data-again>↻ ${t('tap.again')}</button><button class="btn ghost" data-cfg>${t('tap.settings')}</button></div>
        </div>`;
      $w('[data-again]').onclick = () => { close(true); tapGame(); };
      $w('[data-cfg]').onclick = () => close();
      $w('[data-again]').focus();
    }
    // ---------- abrir / cerrar ----------
    let fitT = 0;
    const fit = () => { w.classList.toggle('rot', window.innerHeight > window.innerWidth); clearTimeout(fitT); fitT = setTimeout(() => { if (!g.over && g.cur) { const keep = g.busy; draw(); g.busy = keep; } }, 120); };
    fit();
    window.addEventListener('resize', fit);
    const tout = (p) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 900))]);
    try {
      if (w.requestFullscreen) await tout(w.requestFullscreen({ navigationUI: 'hide' }));
      if (screen.orientation && screen.orientation.lock) { await tout(screen.orientation.lock('landscape')); fit(); }
    } catch (e) { /* sin bloqueo de orientación: se gira con CSS */ }
    let closed = false;
    async function close(silent) {
      if (closed) return; closed = true;
      g.over = true; clearInterval(clock); timers.forEach(clearTimeout);
      window.removeEventListener('resize', fit);
      document.removeEventListener('keydown', onKey);
      // primero se quita la capa (Atrás responde al instante); la salida de pantalla completa sigue sola
      w.remove();
      if (!silent && S.tab === 'practice') { VIEWS.practice(); const b = $('#tap-go'); if (b) b.focus(); }
      try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { /* nada */ }
      try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (e) { /* nada */ }
    }
    // ✕ durante el juego: en Libre muestra el resumen; con reloj se abandona (sin récord)
    $w('[data-x]').onclick = () => { if (!g.over && c.mode === 'free' && g.n) finish(); else close(); };
    // Escape (y Atrás en el navegador) cierra aunque el foco no esté dentro de la capa
    const onKey = (e) => { if (e.key === 'Escape' && w.isConnected) { e.preventDefault(); $w('[data-x]').click(); } };
    document.addEventListener('keydown', onKey);
    cleanup.push(() => close(true));
    ask();
    if (timed) { g.end = performance.now() + +c.mode * 1000; clock = setInterval(() => { drawMeta(); if (performance.now() >= g.end) finish(); }, 200); }
    $w('[data-x]').focus({ preventScroll: true });
  }

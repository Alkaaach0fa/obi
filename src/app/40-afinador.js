  /* =========================== Afinador =========================== */
  const A4_OPTS = [415, 430, 432, 435, 438, 440, 441, 442, 443, 444, 445, 446];
  VIEWS.tuner = () => {
    const tun = baseTuning();
    const low = Math.min(...tun);
    const strOrder = tun.map((m, i) => ({ m, i })).reverse(); // grave → aguda (diestro)
    if (S.lefty) strOrder.reverse(); // zurdo: aguda → grave, como se ve la guitarra desde el músico
    view.innerHTML = `<header class="page-head compact row"><h1>${t('tunerTitle')}</h1><span class="top-spacer"></span>${tipBtn('tuner')}<button class="btn ghost small tn-opt" data-open-sheet="tset" aria-haspopup="dialog" aria-label="${t('ui.opcionesDelAfinador')}">${icon('sliders', 20)} ${t('ui.opciones')}</button></header>
      <div class="ctx-row">${instrumentBar({ noCapo: true })}</div>
      <p class="muted small tn-mode-line" id="tn-modeline">A4 = ${S.a4} Hz · ${S.tunerMode === 'chrom' ? t('modeCents') : t('modeTemper')}${S.tunerMute ? ` · ${t('muteMode')}` : ''}${S.refHold ? ` · ${t('holdMode')}` : ''}${S.tunerSens ? ` · ${t('ui2.unpluggedShort')}` : ''}</p>
      ${sheetSrc('tset', t('ui.ajustesDelAfinador'), `
        <label class="field"><span>${t('refFreq')}</span><select id="tn-a4">${A4_OPTS.map((hz) => `<option value="${hz}" ${hz === S.a4 ? 'selected' : ''}>A4 = ${hz} Hz${hz === 440 ? ` (${t('def')})` : ''}</option>`).join('')}</select></label>
        <h3 class="lbl">${t('tunerMode')}</h3>
        <div id="tn-mode">${seg([['strings', t('modeTemper')], ['chrom', t('modeCents')]], S.tunerMode, t('tunerMode')).replace('class="seg"', 'class="seg stack"')}</div>
        <h3 class="lbl">${t('ui.estabilidadDeLaAguja')}</h3>
        <div id="tn-smooth">${seg([['agile', t('ui.agil')], ['stable', t('ui.estable')], ['smooth', t('ui.suave')]], S.tunerSmooth, t('ui.estabilidadDeLaAguja'))}</div>
        <p class="muted small">${t('ui.agilReaccionaAlInstanteSuave')}</p>
        <h3 class="lbl">${t('ui.cuerdasDeReferencia')}</h3>
        <div class="chips"><button class="chip" id="tn-mute" aria-pressed="${!!S.tunerMute}">🔇 ${t('muteMode')}</button><button class="chip" id="tn-hold" aria-pressed="${!!S.refHold}">🎼 ${t('holdMode')}</button></div>
        <p class="muted small" id="tn-sethelp">${t('muteHelp')} · ${t('holdHelp')}</p>`)}
      <section class="card tuner" id="tn">
        <div class="gauge">
          <svg viewBox="0 0 300 170" aria-hidden="true">
            <path d="M30 150 A120 120 0 0 1 270 150" class="g-arc"/>
            <path d="M138 31 A120 120 0 0 1 162 31" class="g-ok"/>
            ${Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1 - i / 10); return `<line x1="${150 + Math.cos(a) * 120}" y1="${150 - Math.sin(a) * 120}" x2="${150 + Math.cos(a) * (i % 5 ? 108 : 98)}" y2="${150 - Math.sin(a) * (i % 5 ? 108 : 98)}" class="g-tick"/>`; }).join('')}
            <text x="26" y="168" class="g-lbl">−50</text><text x="274" y="168" class="g-lbl" text-anchor="end">+50</text>
            <g class="needle"><line x1="150" y1="150" x2="150" y2="40"/><circle cx="150" cy="150" r="8"/></g>
          </svg>
        </div>
        <div class="g-note"><span class="g-icon" aria-hidden="true"></span><b id="tn-note">—</b><span id="tn-sub">${t('pluck')}</span></div>
        <p class="tn-status" id="tn-status">${t('micOn')}</p>
        <div class="tn-level" title="${t('ui2.micLevel')}"><i class="tn-lvl"></i><b class="tn-gate"></b></div>
        <p class="muted small center tn-level-lbl">${t('ui2.micLevelHint')}</p>
        <label class="field check switch tn-sens"><input type="checkbox" role="switch" id="tn-sens" ${S.tunerSens ? 'checked' : ''} aria-describedby="tn-sens-h"><span>${t('ui2.unplugged')}</span></label>
        <p class="muted small" id="tn-sens-h" ${S.tunerSens ? '' : 'hidden'}>${t('ui2.unpluggedHint')}</p>
        <div class="tn-suggest" id="tn-suggest" role="status" hidden><span>${t('ui2.sensSuggest')}</span><button class="btn small primary" id="tn-suggest-on">${t('ui2.activate')}</button></div>
        <div class="strings" style="--n:${tun.length}" role="group" aria-label="${t('refTone')}">${strOrder.map(({ m, i }) => `<button class="str-btn" data-m="${m}" data-i="${i}" aria-pressed="false" aria-label="${t('stringN', { n: i + 1 })}: ${esc(tn(m))}"><small>${i + 1}</small>${esc(tn(m))}</button>`).join('')}</div>
        <p class="muted small center" id="tn-strhelp">${S.tunerMute ? t('muteHelp') : S.refHold ? t('holdHelp') : t('refTone')}</p>
        <button class="btn primary big" id="tn-go">🎤 ${t('ui.escuchar')}</button>
      </section>`;
    bindInstrument(view, () => { teardown(); VIEWS.tuner(); });
    const SMOOTH_LBL = { agile: t('ui.agil'), stable: t('ui.estable'), smooth: t('ui.suave') };
    const modeLine = () => { $('#tn-modeline').textContent = `A4 = ${S.a4} Hz · ${S.tunerMode === 'chrom' ? t('modeCents') : t('modeTemper')} · ${SMOOTH_LBL[S.tunerSmooth] || ''}${S.tunerMute ? ` · ${t('muteMode')}` : ''}${S.refHold ? ` · ${t('holdMode')}` : ''}${S.tunerSens ? ` · ${t('ui2.unpluggedShort')}` : ''}`; };
    $('#tn-a4').onchange = (e) => { S.a4 = +e.target.value; save(); apply(); keepSheet(() => { teardown(); VIEWS.tuner(); }); live(`A4 = ${S.a4} Hz`); };
    bindRadios($('#tn-mode'), '[data-v]', (b) => { S.tunerMode = b.dataset.v; save(); $$('#tn-mode [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); locked = null; modeLine(); });
    let locked = null; // cuerda fijada a mano (modo mute)
    const strBtns = $$('.str-btn', view);
    strBtns.forEach((b) => b.onclick = () => {
      const m = +b.dataset.m;
      if (S.tunerMute) { locked = locked === m ? null : m; strBtns.forEach((x) => x.setAttribute('aria-pressed', +x.dataset.m === locked)); live(locked == null ? t('autoString') : t('lockedString', { note: tn(m) })); return; }
      if (S.refHold) {
        if (A.held === m) { A.refStop(); strBtns.forEach((x) => x.setAttribute('aria-pressed', 'false')); } else { A.refHold(m); strBtns.forEach((x) => x.setAttribute('aria-pressed', +x.dataset.m === m)); }
        return;
      }
      A.refTone(m);
    });
    $('#tn-mute').onclick = (e) => { S.tunerMute = !S.tunerMute; if (S.tunerMute) { A.refStop(); S.refHold = false; $('#tn-hold').setAttribute('aria-pressed', 'false'); } save(); e.currentTarget.setAttribute('aria-pressed', S.tunerMute); locked = null; strBtns.forEach((x) => x.setAttribute('aria-pressed', 'false')); $('#tn-strhelp').textContent = S.tunerMute ? t('muteHelp') : t('refTone'); modeLine(); };
    $('#tn-hold').onclick = (e) => { S.refHold = !S.refHold; if (!S.refHold) A.refStop(); if (S.refHold) { S.tunerMute = false; $('#tn-mute').setAttribute('aria-pressed', 'false'); } save(); e.currentTarget.setAttribute('aria-pressed', S.refHold); strBtns.forEach((x) => x.setAttribute('aria-pressed', 'false')); $('#tn-strhelp').textContent = S.refHold ? t('holdHelp') : t('refTone'); modeLine(); };
    const box = $('#tn'); const needle = $('.needle', box); const note = $('#tn-note'); const sub = $('#tn-sub'); const status = $('#tn-status'); const ico = $('.g-icon', box);
    const btn = $('#tn-go');
    let lastSeen = 0; let lastLive = 0;
    // histéresis anti-temblor: la nota objetivo sólo cambia si la desviación supera ±65 cents durante 3 lecturas;
    // la aguja se suaviza (media exponencial) y "afinada" entra a ±5 cents y sale recién a ±9.
    // 2.4: aguja estable con identidad propia. OBI_PITCH filtra (puerta RMS/claridad, armónicos, atípicos,
    // mediana corta, EMA por tiempo y retención). Aquí: histéresis de cuerda, zona muerta central e histéresis de "afinada".
    const ST = window.OBI_PITCH.createStabilizer(S.tunerSmooth, { sensitive: S.tunerSens });
    // 0.2.4.13: medidor de señal (cuánto escucha el micrófono) con una marca en el umbral para empezar a leer,
    // y sugerencia del modo sensible cuando llega un tono claro pero demasiado débil
    const lvl = $('.tn-lvl', view); const gateMk = $('.tn-gate', view);
    const toX = (rms) => Math.max(0, Math.min(1, (20 * Math.log10(Math.max(rms, 1e-6)) + 80) / 60));
    let quiet = []; let lastValid = 0; let suggested = false;
    const meter = (d, out) => {
      lvl.style.transform = `scaleX(${toX(d.rms).toFixed(3)})`;
      gateMk.style.left = `${(toX(ST.openLevel) * 100).toFixed(1)}%`;
      const now = d.t || performance.now();
      if (out.state !== 'idle') lastValid = now;
      if (S.tunerSens || suggested) return;
      if (d.freq > 0 && d.clarity >= 0.6 && d.rms >= 0.00012 && d.rms < ST.openLevel) quiet.push(now);
      quiet = quiet.filter((x) => now - x < 4000);
      if (quiet.length >= 15 && now - lastValid > 4000) { suggested = true; $('#tn-suggest').hidden = false; }
    };
    let target = null; let pending = null; let pendN = 0; let okState = false;
    const setIdle = () => {
      target = null; pending = null; pendN = 0; okState = false;
      box.classList.remove('ok', 'hi', 'lo'); box.classList.add('idle');
      needle.style.transform = 'rotate(0deg)';
      note.textContent = '–'; sub.textContent = t('ui.sinSenal'); ico.textContent = '';
      status.textContent = TU.active ? t('listening') : '';
      strBtns.forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-current', 'false'); });
    };
    const onData = (d) => {
      const out = ST.push({ midiF: d.freq > 0 ? d.midiF : null, rms: d.rms, clarity: d.clarity, t: d.t || performance.now() });
      meter(d, out);
      if (out.state === 'idle') { if (!box.classList.contains('idle')) setIdle(); return; }
      box.classList.remove('idle');
      const mf = out.midiF;
      lastSeen = performance.now();
      let cand;
      if (locked != null) cand = locked;
      else if (S.tunerMode === 'chrom') cand = Math.round(mf);
      else { cand = tun[0]; tun.forEach((m) => { if (Math.abs(m - mf) < Math.abs(cand - mf)) cand = m; }); }
      // histéresis de cuerda: sólo cambia si se aleja > 0,65 semitonos del objetivo durante 3 lecturas en vivo
      if (target == null || locked != null) target = cand;
      else if (cand !== target && out.state === 'live') {
        if (Math.abs(mf - target) > 0.65) { if (pending === cand) pendN++; else { pending = cand; pendN = 1; } if (pendN >= 3) { target = cand; pendN = 0; } } else pendN = 0;
      }
      const raw = (mf - target) * 100;
      const db = ST.mode.deadband;
      const centsShown = Math.abs(raw) <= db ? 0 : raw; // zona muerta central
      const cents = Math.round(centsShown);
      const shown = Math.max(-50, Math.min(50, centsShown));
      note.textContent = S.tunerMode === 'chrom' && locked == null ? M.show(M.nameOf(target)) : tn(target);
      sub.textContent = `${(M.a4 * Math.pow(2, (mf - 69) / 12)).toFixed(1)} Hz · ${cents > 0 ? '+' : ''}${cents} cents${out.state === 'hold' ? ' · ⏸' : ''}`;
      needle.style.transform = `rotate(${shown * 1.6}deg)`;
      strBtns.forEach((b) => { const on = +b.dataset.m === target; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'true' : 'false'); });
      const tname = S.tunerMode === 'chrom' ? M.show(M.nameOf(target)) : tn(target);
      okState = okState ? Math.abs(raw) <= db + 4 : Math.abs(raw) <= db + 1.5;
      const ok = okState;
      box.classList.toggle('ok', ok); box.classList.toggle('hi', !ok && cents > 0); box.classList.toggle('lo', !ok && cents < 0);
      ico.textContent = ok ? '✓' : cents > 0 ? '▼' : '▲';
      const diff = mf - target;
      status.textContent = Math.abs(diff) > 2.5 ? t('far', { note: tname, dir: diff > 0 ? t('loosen') : t('tighten') }) : ok ? `✓ ${t('inTune', { note: tname })}` : cents > 0 ? `▼ ${t('tooHigh')}` : `▲ ${t('tooLow')}`;
      if (performance.now() - lastLive > 1800) {
        lastLive = performance.now();
        live(t('tunerLive', { note: tname, state: ok ? t('stateOk') : cents > 0 ? t('stateHigh', { c: Math.abs(cents) }) : t('stateLow', { c: Math.abs(cents) }) }));
      }
    };
    setIdle();
    bindRadios($('#tn-smooth'), '[data-v]', (b) => { S.tunerSmooth = b.dataset.v; save(); ST.setMode(S.tunerSmooth); $$('#tn-smooth [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); modeLine(); });
    const setSens = async (on) => {
      S.tunerSens = on; save(); ST.setSensitive(on);
      $('#tn-sens').checked = on; $('#tn-sens-h').hidden = !on; $('#tn-suggest').hidden = true; modeLine();
      live(on ? t('ui2.sensOn') : t('ui2.sensOff'));
      // la ganancia automática del micrófono se pide al abrirlo: si está escuchando, se reabre
      if (TU.active) { TU.stop(); try { await TU.start(onData, low, { sensitive: on }); } catch (e) { VIEWS.tuner(); } }
    };
    $('#tn-sens').onchange = (e) => setSens(e.target.checked);
    $('#tn-suggest-on').onclick = () => setSens(true);
    const startMic = async () => {
      btn.disabled = true; status.textContent = t('askingMic');
      A.refStop();
      try {
        await TU.start(onData, low, { sensitive: S.tunerSens });
        btn.disabled = false; btn.textContent = `⏹ ${t('micOff')}`; btn.classList.replace('primary', 'ghost');
        status.textContent = t('listening');
        btn.onclick = () => { TU.stop(); Wake.update(); VIEWS.tuner(); };
        Wake.update();
      } catch (e) {
        btn.disabled = false;
        const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
        const msg = e.name === 'NotAllowedError' || e.name === 'SecurityError' ? (ios ? t('errDeniedIos') : t('errDenied')) : e.name === 'NotFoundError' ? t('errNone') : e.name === 'InsecureContext' ? t('errInsecure') : e.name === 'NotReadableError' ? t('errBusy') : t('errOther');
        status.innerHTML = `<span class="err" role="alert">${esc(msg)}</span>`;
      }
    };
    btn.onclick = async () => {
      if (await TU.permissionState() === 'granted') return startMic();
      const m = modal(`<div class="center-col">${obi(72)}<h2>${t('permTitle')}</h2><p>${t('permTxt')}</p><button class="btn primary big" data-ok data-autofocus>${t('allow')}</button><button class="link-btn" data-no>${t('notNow')}</button></div>`, { label: t('permTitle') });
      m.el.querySelector('[data-ok]').onclick = () => { m.close(); startMic(); };
      m.el.querySelector('[data-no]').onclick = () => m.close();
    };
    cleanup.push(() => { TU.stop(); A.refStop(); Wake.update(); });
  };


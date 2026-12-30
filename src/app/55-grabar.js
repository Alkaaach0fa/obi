  /* ---------- 0.2.6.1: Grabar práctica, desde cualquier sección ----------
     Una sola grabadora para toda la app. Se abre con 🎙 en Escalas, Acordes y Círculos (y con la tarjeta del Metrónomo).
     Mientras graba, una píldora flotante muestra el tiempo y detiene; la toma sigue aunque se cambie de pestaña.
     Graba el micrófono sin procesar y, si se quiere, mezcla el sonido de la app (escala, progresión, metrónomo) con un
     retardo igual a la latencia del equipo (salida + entrada), así lo que suena y lo que tocas quedan alineados.
     Cada toma recuerda de dónde viene: escala, acorde, progresión completa (para volver a abrirla) o metrónomo.
     Las tomas se guardan solo en este dispositivo (IndexedDB); cada una dura como máximo 10 minutos. */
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
  const REC_MAX = 600; // s
  const Rec = { on: false, mr: null, stream: null, nodes: [], t0: 0, timer: 0, origin: null, listeners: new Set() };
  const fmtDur = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const recMime = () => { if (!window.MediaRecorder) return null; for (const m of ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus']) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) { /* nada */ } } return ''; };
  const recSupported = () => recMime() !== null && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const recEmit = () => { Rec.listeners.forEach((f) => { try { f(); } catch (e) { /* nada */ } }); syncRecPill(); $$('.rec-head').forEach((b) => b.classList.toggle('on', Rec.on)); };

  // ¿Salida por Bluetooth? Por el nombre del dispositivo (si el sistema lo informa) o por una latencia de salida alta
  async function btLikely() {
    try {
      const devs = await navigator.mediaDevices.enumerateDevices();
      if (devs.some((d) => d.kind === 'audiooutput' && /bluetooth|a2dp|airpods|buds|headset|jbl|bose|sony wh|bt\b/i.test(d.label || ''))) return true;
    } catch (e) { /* nada */ }
    return A.ctx ? A.outLatency() > 0.1 : false;
  }

  // De dónde viene la toma (según la pestaña)
  function recOrigin(tab) {
    try {
      if (tab === 'scales') { const sc = M.SCALES[S.scale.id]; const sp = M.spellBest(S.scale.root, sc.iv); return { from: 'scales', title: `${M.show(sp.root)} ${M.scaleName(sc, S.lang)}` }; }
      if (tab === 'chords') return { from: 'chords', title: M.chordName(M.nameOf(S.chord.root), S.chord.type) };
      if (tab === 'circles' && S.circle.tab === 'prog') { const P = S.prog; return { from: 'prog', title: progKeyName(), prog: { key: S.circle.key, mode: P.mode, bars: P.bars.map((b) => b.slice()), bpm: P.bpm, pat: P.pat, drum: P.drum || '' } }; }
      if (tab === 'circles') return { from: 'circles', title: t('tabCircles') };
    } catch (e) { /* nada */ }
    return { from: 'metro', title: t('tabMetro') };
  }

  async function recStart(origin, { onMetro } = {}) {
    const ms = S.metro;
    try {
      A.ensure(); const ac = A.ctx; if (ac.state === 'suspended') await ac.resume();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const dest = ac.createMediaStreamDestination(); const mic = ac.createMediaStreamSource(stream);
      mic.connect(dest); Rec.nodes = [mic, dest];
      if (ms.recMetro !== false) {
        const inLat = (stream.getAudioTracks()[0]?.getSettings?.().latency) || 0.03;
        const dl = ac.createDelay(1.5); dl.delayTime.value = Math.min(1.4, A.outLatency() + inLat);
        const g = ac.createGain(); g.gain.value = 0.6;
        A.master.connect(dl); dl.connect(g); g.connect(dest); Rec.nodes.push(dl, g); Rec.tap = dl;
        if (onMetro) onMetro();
      }
      const mime = recMime(); const mr = new MediaRecorder(dest.stream, mime ? { mimeType: mime } : undefined);
      const chunks = []; mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      const meta = { bpm: origin.from === 'prog' ? origin.prog.bpm : (A.Metro.bpm || ms.bpm), rhythm: origin.from === 'metro' ? (ms.rhythm || '') : '', from: origin.from, title: origin.title, prog: origin.prog || null };
      if (origin.from !== 'metro' && origin.from !== 'prog') meta.bpm = A.Metro.running ? A.Metro.bpm : null;
      mr.onstop = async () => {
        const dur = (performance.now() - Rec.t0) / 1000;
        const blob = new Blob(chunks, { type: mr.mimeType || mime || 'audio/webm' });
        if (blob.size > 0 && dur >= 0.5) { await Takes.put({ id: Date.now(), dur, mime: blob.type, blob, ...meta }); toast(t('rec.saved')); }
        recEmit();
      };
      Object.assign(Rec, { stream, mr, on: true, t0: performance.now(), origin });
      mr.start(1000);
      Rec.timer = setInterval(() => { const s = (performance.now() - Rec.t0) / 1000; const el = $('#rec-pill-t'); if (el) el.textContent = fmtDur(s); const el2 = $('#rec-time'); if (el2) el2.textContent = fmtDur(s); if (s > REC_MAX) recStop(); }, 250);
      if (await btLikely()) toast(t('rec.btWarn'));
      recEmit(); Wake.update();
      live(t('rec.recording'));
    } catch (e) { recCleanup(); toast(t('rec.noMic')); recEmit(); }
  }
  function recCleanup() {
    clearInterval(Rec.timer);
    Rec.nodes.forEach((n) => { try { n.disconnect(); } catch (e) { /* nada */ } }); Rec.nodes = [];
    if (Rec.tap) { try { A.master.disconnect(Rec.tap); } catch (e) { /* nada */ } Rec.tap = null; }
    if (Rec.stream) Rec.stream.getTracks().forEach((tr) => tr.stop());
    Rec.stream = null; Rec.on = false; Rec.origin = null;
  }
  function recStop() {
    const mr = Rec.mr;
    if (mr && mr.state !== 'inactive') { try { mr.stop(); } catch (e) { /* nada */ } }
    recCleanup(); recEmit(); Wake.update();
  }

  // Píldora flotante: solo existe mientras se graba
  function syncRecPill() {
    let el = $('#rec-pill');
    if (!Rec.on) { if (el) el.hidden = true; return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'rec-pill'; el.setAttribute('role', 'status');
      el.innerHTML = `<span class="rec-dot" aria-hidden="true"></span><span id="rec-pill-t">0:00</span><button class="rec-pill-stop" aria-label="${esc(t('rec.stop'))}">■ ${t('rec.stop')}</button>`;
      document.body.appendChild(el);
      $('.rec-pill-stop', el).onclick = tapGuard(() => recStop());
    }
    $('.rec-pill-stop', el).lastChild.textContent = ` ${t('rec.stop')}`;
    el.hidden = false;
  }

  // Lista de tomas (todas o solo las de una sección)
  const FROM_LABEL = { scales: 'tabScales', chords: 'tabChords', prog: 'prog.title', circles: 'tabCircles', metro: 'tabMetro' };
  function takesList(box, list, { all, onChange }) {
    let playing = null; let audio = null; let armDel = null;
    const stopPlay = () => { if (audio) { audio.pause(); URL.revokeObjectURL(audio.src); } audio = null; playing = null; };
    const draw = () => {
      if (!box.isConnected) { stopPlay(); return; }
      box.innerHTML = list.length ? `<ul class="take-list">${list.map((tk, i) => {
        const n = list.length - i;
        const sub = [all && tk.from ? t(FROM_LABEL[tk.from] || 'tabMetro') : null, tk.title && tk.from !== 'metro' ? tk.title : null, tk.bpm ? `${tk.bpm} ${t('bpm')}` : null, tk.rhythm ? t(`rhy.n.${tk.rhythm}`) : null, fmtDur(tk.dur || 0), new Date(tk.id).toLocaleDateString(S.lang === 'en' ? 'en' : 'es', { day: 'numeric', month: 'short' })].filter(Boolean).join(' · ');
        return `<li class="take"><button class="icon-btn" data-tplay="${tk.id}" aria-label="${t('rec.play')}: ${esc(t('rec.take', { n }))}">${playing === tk.id ? '■' : '▶'}</button>
          <div class="take-info"><b>${esc(t('rec.take', { n }))}</b><small>${esc(sub)}</small>${tk.prog ? `<button class="link-btn" data-topen="${tk.id}">↗ ${t('rec.openProg')}</button>` : ''}</div>
          <button class="icon-btn" data-tshare="${tk.id}" aria-label="${t('rec.share')}">⤴</button>
          <button class="icon-btn ${armDel === tk.id ? 'danger' : ''}" data-tdel="${tk.id}" aria-label="${armDel === tk.id ? t('rec.confirmDel') : t('rec.del')}">${armDel === tk.id ? t('rec.confirmDel') : '✕'}</button></li>`;
      }).join('')}</ul>` : `<p class="muted small">${t('rec.empty')}</p>`;
      $$('[data-tplay]', box).forEach((b) => b.onclick = () => { const id = +b.dataset.tplay; const tk = list.find((x) => x.id === id); if (playing === id) { stopPlay(); draw(); return; } stopPlay(); audio = new Audio(URL.createObjectURL(tk.blob)); audio.onended = () => { stopPlay(); draw(); }; audio.play().catch(() => {}); playing = id; draw(); });
      $$('[data-tshare]', box).forEach((b) => b.onclick = async () => { const tk = list.find((x) => x.id === +b.dataset.tshare); const ext = /mp4/.test(tk.mime) ? 'm4a' : /ogg/.test(tk.mime) ? 'ogg' : 'webm'; const n = list.length - list.indexOf(tk); await window.OBI_SHARE.shareBlob(tk.blob, `OBI ${window.OBI_SHARE.safeName(`${t('rec.take', { n })} ${tk.title || ''}`)}.${ext}`, t('rec.title')); });
      $$('[data-tdel]', box).forEach((b) => b.onclick = async () => { const id = +b.dataset.tdel; if (armDel !== id) { armDel = id; draw(); return; } if (playing === id) stopPlay(); armDel = null; await Takes.del(id); list = list.filter((x) => x.id !== id); draw(); if (onChange) onChange(); });
      $$('[data-topen]', box).forEach((b) => b.onclick = () => { const tk = list.find((x) => x.id === +b.dataset.topen); stopPlay(); openTakeProg(tk.prog); });
    };
    draw();
    return { stop: stopPlay };
  }
  function openTakeProg(pg) {
    if (!pg) return;
    const P = S.prog; S.circle.key = pg.key;
    Object.assign(P, { mode: pg.mode, bars: pg.bars.map((x) => x.slice()), bpm: pg.bpm, pat: pg.pat, tpl: null, end: pg.bars.length * P.beats, drum: pg.drum || '' });
    S.circle.tab = 'prog'; save(); closeSheet(); $$('.modal-wrap').forEach((w) => w.remove()); go('circles');
  }

  const recControls = (ms) => `
    <button class="btn rec-btn ${Rec.on ? 'on' : ''}" data-rec-go aria-pressed="${Rec.on}"><span class="rec-dot" aria-hidden="true"></span>${Rec.on ? t('rec.stop') : t('rec.start')}</button>
    <label class="field check switch"><input type="checkbox" role="switch" data-rec-mix ${ms.recMetro !== false ? 'checked' : ''} ${Rec.on ? 'disabled' : ''}><span>${t('rec.withSound')}</span></label>
    <p class="muted small">${t('rec.hint')}</p><p class="note-card small" data-rec-bt hidden>${t('rec.btWarn')}</p>`;
  const bindRecControls = (box, onStart) => {
    const go0 = $('[data-rec-go]', box); if (go0) go0.onclick = tapGuard(() => (Rec.on ? recStop() : onStart()));
    const cb = $('[data-rec-mix]', box); if (cb) cb.onchange = (e) => { S.metro.recMetro = e.target.checked; save(); };
    btLikely().then((bt) => { const n = $('[data-rec-bt]', box); if (n) n.hidden = !bt; });
  };

  // Tarjeta del Metrónomo: todas las tomas
  function recView(box, startMetro) {
    const ms = S.metro; let lst = null;
    const ok = recSupported();
    const draw = async () => {
      const list = await Takes.all();
      if (!box.isConnected) return;
      if (lst) lst.stop();
      box.innerHTML = `<div class="rec-head"><h2>🎙 ${t('rec.title')}</h2><span class="top-spacer"></span><span class="rec-time" id="rec-time">${Rec.on ? fmtDur((performance.now() - Rec.t0) / 1000) : ''}</span></div>
        ${ok ? recControls(ms) : `<p class="note-card small">${t('rec.unsupported')}</p>`}
        <div class="rec-list"></div>`;
      bindRecControls(box, () => recStart(recOrigin('metro'), { onMetro: startMetro }));
      lst = takesList($('.rec-list', box), list, { all: true });
    };
    draw();
    Rec.listeners.add(draw);
    cleanup.push(() => { Rec.listeners.delete(draw); if (lst) lst.stop(); });
  }

  // Hoja de grabación de una sección (Escalas, Acordes, Círculos/Progresiones)
  async function openRecSheet(tab) {
    const origin = recOrigin(tab);
    const ms = S.metro; let lst = null;
    const from = origin.from;
    const m = modal(`<h2 class="sheet-title">🎙 ${t('rec.title')}</h2><p class="small"><b>${esc(origin.title)}</b></p>
      ${recSupported() ? recControls(ms) : `<p class="note-card small">${t('rec.unsupported')}</p>`}
      <h3 class="lbl">${t('rec.takesHere')}</h3><div class="rec-list"></div>
      <button class="link-btn" data-rec-all>${t('rec.seeAll')}</button>`, { label: t('rec.title'), onClose: () => { if (lst) lst.stop(); } });
    const box = m.el;
    const fill = async () => { const list = (await Takes.all()).filter((x) => (from === 'circles' ? x.from === 'circles' : x.from === from)); if (lst) lst.stop(); lst = takesList($('.rec-list', box), list, { all: false }); };
    bindRecControls(box, () => { recStart(origin); m.close(); });
    if (Rec.on) { const b0 = $('[data-rec-go]', box); if (b0) b0.onclick = tapGuard(() => { recStop(); m.close(); }); }
    $('[data-rec-all]', box).onclick = () => { m.close(); go('metro'); setTimeout(() => { const c = $('#mt-rec'); if (c) c.scrollIntoView({ block: 'start' }); }, 300); };
    fill();
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-rec-open]'); if (b) { e.preventDefault(); openRecSheet(b.dataset.recOpen); } });


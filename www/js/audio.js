/* OBI 2.4.4 — audio: guitarra/bajo sintetizados (Karplus-Strong) o, si se activa, con muestras reales (FluidR3) incluidas en la app;
   metrónomo con subdivisiones avanzadas, secuencias y bordón. Todo funciona sin conexión. */
window.OBI_AUDIO = (() => {
  const M = window.OBI_MUSIC;
  let ctx = null;
  let master = null;
  let synthBus = null;
  const cache = new Map();

  function setSession(type) {
    // iOS 17+: 'playback' suena aunque el iPhone esté en silencio; 'play-and-record' para el afinador.
    try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* sin soporte */ }
  }
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC({ latencyHint: 'interactive' });
      master = ctx.createDynamicsCompressor();
      master.threshold.value = -10;
      master.ratio.value = 4;
      master.connect(ctx.destination);
      synthBus = ctx.createGain();
      synthBus.gain.value = 0.8;
      synthBus.connect(master);
      requestAnimationFrame(pump);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  let unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    setSession('playback');
    ensure();
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b; s.connect(ctx.destination); s.start(0);
  }
  ['pointerdown', 'keydown', 'touchend'].forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));

  /* ---------- 0.2.4.10: efectos de juego ("Toca la nota"), estilo consola retro ----------
     Ondas cuadradas y triangulares cortas, a volumen bajo. Acierto: dos notas ascendentes. Falla: dos descendentes.
     Final: campana suave; con récord, la campana sube un tono más. delay: segundos para no pisar la nota tocada. */
  function sfx(kind, delay = 0) {
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + 0.01 + delay;
    const blip = (f, at, dur, type = 'square', vol = 0.07) => {
      const o = c.createOscillator(); const g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, at);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.005); g.gain.setValueAtTime(vol, at + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + dur + 0.02);
    };
    const bell = (f, at, vol = 0.16) => {
      [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(([k, v]) => {
        const o = c.createOscillator(); const g = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f * k, at);
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol * v, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + 1.6 / k);
        o.connect(g); g.connect(master); o.start(at); o.stop(at + 1.7);
      });
    };
    if (kind === 'ok') { blip(1319, t0, 0.06, 'square', 0.06); blip(1760, t0 + 0.065, 0.08, 'square', 0.06); }
    else if (kind === 'bad') { blip(622, t0, 0.08, 'square', 0.055); blip(415, t0 + 0.085, 0.14, 'square', 0.055); }
    else if (kind === 'end') bell(880, t0);
    else if (kind === 'record') { bell(880, t0); bell(1175, t0 + 0.22, 0.15); }
  }

  /* ---------- 0.2.4.9: estado de reproducción compartido ----------
     Toda la app consulta y escucha un solo estado (metrónomo, secuencia, bordón), así ningún botón
     queda mostrando "apagado" mientras algo suena, ni al revés. */
  const stateSubs = new Set();
  let stateTimer = 0;
  function emitState() { clearTimeout(stateTimer); stateTimer = setTimeout(() => { const st = playState(); stateSubs.forEach((f) => { try { f(st); } catch (e) { /* nada */ } }); }, 0); }
  function playState() { return { metro: Metro.running, seq: Seq.playing || Prog.playing, prog: Prog.playing, drone: !!drone, any: Metro.running || Seq.playing || Prog.playing || !!drone }; }
  function onState(fn) { stateSubs.add(fn); return () => stateSubs.delete(fn); }

  /* ---------- Cola visual sincronizada con el reloj de audio ---------- */
  let queue = [];
  function at(time, fn, tag) { queue.push({ time, fn, tag }); queue.sort((a, b) => a.time - b.time); }
  function clearQueue(tag) { queue = tag ? queue.filter((q) => q.tag !== tag) : []; }
  // Retardo visual: latencia de salida del dispositivo (Bluetooth, etc.) + compensación manual
  let userLagMs = 0;
  const outLatency = () => (ctx ? (ctx.outputLatency || 0) + (ctx.baseLatency || 0) : 0);
  // 2.4.6: instante que realmente está sonando. getOutputTimestamp() incluye la latencia real del dispositivo
  // (en Android suele no informarse en outputLatency, y por eso las luces se adelantaban al sonido).
  function audibleTime() {
    if (ctx.getOutputTimestamp) {
      try {
        const ts = ctx.getOutputTimestamp();
        if (ts && ts.contextTime > 0 && ts.performanceTime > 0) return ts.contextTime + Math.max(0, (performance.now() - ts.performanceTime) / 1000);
      } catch (e) { /* sin marca de salida */ }
    }
    return ctx.currentTime - outLatency();
  }
  function pump() {
    if (ctx) {
      const t = audibleTime() - userLagMs / 1000;
      while (queue.length && queue[0].time <= t + 0.008) { const q = queue.shift(); try { q.fn(); } catch (e) { console.error(e); } }
    }
    requestAnimationFrame(pump);
  }

  /* ---------- Cuerda sintetizada ---------- */
  function ksBuffer(midi) {
    const key = `${midi}@${M.a4}`;
    if (cache.has(key)) return cache.get(key);
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 2.4);
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    const N = Math.max(2, Math.round(sr / M.freq(midi)));
    let last = 0;
    for (let i = 0; i < N; i++) { last = last * 0.45 + (Math.random() * 2 - 1) * 0.55; d[i] = last; }
    const decay = midi < 30 ? 0.9985 : midi < 40 ? 0.9972 : midi < 50 ? 0.9965 : midi < 60 ? 0.9958 : 0.9945;
    for (let i = N; i < len; i++) d[i] = decay * 0.5 * (d[i - N] + d[i - N + 1]);
    let mean = 0; let mx = 0;
    for (let i = 0; i < len; i++) mean += d[i];
    mean /= len;
    for (let i = 0; i < len; i++) { d[i] -= mean; mx = Math.max(mx, Math.abs(d[i])); }
    const g = 0.9 / (mx || 1);
    for (let i = 0; i < len; i++) d[i] *= g;
    cache.set(key, buf);
    return buf;
  }
  const voices = new Set();

  /* ---------- 2.4.4: sonido realista (muestras FluidR3 incluidas en la app, sin conexión) ----------
     Un archivo por instrumento (audio/*.ogg) con una nota cada 2 semitonos en espacios fijos; se carga una sola vez
     por instrumento y se libera al apagar la opción. Mientras carga, o si falla, suena el sintetizado. */
  const Real = (() => {
    let meta = null; let on = false; let want = [];
    const packs = {}; const loading = {}; const subs = new Set();
    const emit = (e) => subs.forEach((f) => { try { f(e); } catch (er) { /* nada */ } });
    const getMeta = async () => { if (!meta) meta = await (await fetch('audio/sounds.json')).json(); return meta; };
    async function load(id) {
      if (packs[id]) return packs[id];
      if (loading[id]) return loading[id];
      loading[id] = (async () => {
        const m = await getMeta(); const info = m.inst[id]; ensure();
        emit({ id, phase: 'load', p: 0 });
        const res = await fetch(info.file);
        const total = +res.headers.get('content-length') || info.bytes || 1;
        let ab;
        if (res.body && res.body.getReader) {
          const rd = res.body.getReader(); const chunks = []; let got = 0;
          for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); got += value.length; emit({ id, phase: 'load', p: Math.min(0.85, (got / total) * 0.85) }); }
          const u = new Uint8Array(got); let o = 0; chunks.forEach((c) => { u.set(c, o); o += c.length; }); ab = u.buffer;
        } else ab = await res.arrayBuffer();
        emit({ id, phase: 'decode', p: 0.9 });
        const buf = await new Promise((ok, ko) => ctx.decodeAudioData(ab, ok, ko));
        if (!want.includes(id)) { delete loading[id]; return null; } // se apagó mientras cargaba
        packs[id] = { buf, notes: info.notes, slot: m.slot };
        delete loading[id];
        emit({ id, phase: 'done', p: 1 });
        return packs[id];
      })();
      try { return await loading[id]; } catch (e) { delete loading[id]; emit({ id, phase: 'error', p: 0 }); return null; }
    }
    // on: activado · ids: paquetes que necesita el instrumento actual (p. ej. ['nylon', 'clean'] en 8 cuerdas)
    async function configure(o) {
      on = !!o.on; want = on ? o.ids.slice() : [];
      Object.keys(packs).forEach((id) => { if (!want.includes(id)) delete packs[id]; }); // libera memoria
      for (const id of want) await load(id); // de a uno: menos memoria al mismo tiempo en teléfonos modestos
      emit({ phase: 'idle' });
    }
    const ready = (id) => !!packs[id];
    const progress = () => ({ on, want: want.slice(), ready: want.filter((id) => packs[id]), loading: Object.keys(loading) });
    return { configure, ready, progress, subscribe: (f) => { subs.add(f); return () => subs.delete(f); }, get on() { return on; }, packs};
  })();
  let route = null; // (midi) => id del paquete a usar, o null para sintetizado; la define la app
  function samplePluck(pk, midi, t, vel, dur) {
    let k = 0; let best = 99;
    pk.notes.forEach((n, i) => { const d = Math.abs(n - midi); if (d < best) { best = d; k = i; } });
    if (best > 1.5) return null; // fuera de rango: sintetizado
    const src = ctx.createBufferSource();
    src.buffer = pk.buf;
    const rate = 2 ** ((midi - pk.notes[k]) / 12) * (M.a4 / 440);
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    const play = Math.min(dur, (pk.slot - 0.25) / rate);
    g.gain.setValueAtTime(vel, t);
    g.gain.setValueAtTime(vel, t + Math.max(0.02, play - 0.12));
    g.gain.linearRampToValueAtTime(0, t + play);
    src.connect(g).connect(synthBus);
    src.start(t, k * pk.slot, play * rate + 0.02);
    voices.add(src);
    src.onended = () => { voices.delete(src); try { g.disconnect(); } catch (e) { /* ya desconectado */ } };
    return src;
  }
  let transpose = 0; // 0.2.4.14: semitonos de la cejilla en la vista "formas"
  function pluck(midi, when, opts = {}) {
    ensure();
    if (!opts.raw) midi += transpose;
    const t = Math.max(when ?? ctx.currentTime, ctx.currentTime);
    const vel = opts.vel ?? 0.8;
    const dur = opts.dur ?? 1.6;
    if (Real.on && route) { const id = route(midi); const pk = id && Real.packs[id]; if (pk) { const v = samplePluck(pk, midi, t, vel * 1.15, dur); if (v) return v; } }
    const src = ctx.createBufferSource();
    src.buffer = ksBuffer(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.004);
    g.gain.setValueAtTime(vel, t + Math.max(0.01, dur - 0.08));
    g.gain.linearRampToValueAtTime(0, t + dur);
    src.connect(g).connect(synthBus);
    src.start(t);
    src.stop(t + dur + 0.05);
    voices.add(src);
    src.onended = () => { voices.delete(src); try { g.disconnect(); } catch (e) { /* ya desconectado */ } };
    return src;
  }
  const playMidi = (m, opts) => pluck(m, null, opts);
  function strum(midis, opts = {}) {
    ensure();
    const t = ctx.currentTime + 0.02;
    midis.forEach((m, i) => pluck(m, t + i * (opts.spread ?? 0.025), { dur: 2, vel: 0.6, ...opts }));
  }
  function stopVoices() { voices.forEach((v) => { try { v.stop(); } catch (e) { /* nada */ } }); voices.clear(); }

  // 2.4.6: la nota de referencia del afinador suena como cuerda (guitarra o bajo, sintetizada o realista), no como teclado.
  let held = null;
  function refStop() {
    if (!held) return;
    clearInterval(held.timer);
    const n = ctx.currentTime;
    held.voices.forEach((v) => { try { v.stop(n + 0.15); } catch (e) { /* ya terminó */ } });
    held = null;
  }
  // Nota sostenida: la cuerda se vuelve a pulsar cada 1,6 s hasta que se toca otra vez
  function refHold(midi) {
    ensure(); refStop();
    held = { midi, voices: [], timer: 0 };
    const hit = () => { if (!held) return; const v = pluck(midi, null, { dur: 1.9, vel: 0.85, raw: true }); if (v) { held.voices.push(v); if (held.voices.length > 3) held.voices.shift(); } };
    hit(); held.timer = setInterval(hit, 1600);
  }
  function refTone(midi, dur = 2.2) { ensure(); return pluck(midi, null, { dur, vel: 0.9, raw: true }); }

  /* ---------- Metrónomo ----------
     Cada arranque crea su propio bus (pulso y subdivisión con volumen independiente). Al detener: se cancela el planificador,
     se borran los avisos pendientes, se paran los osciladores ya programados y se desconecta el bus: no queda ningún click residual.
     El compás se arma por adelantado: eventos {t (en pulsos), kind, b (pulso), s (golpe dentro del pulso)}. */
  let clickSound = 'click';
  // kind: accent | beat | weak (pulso débil en compases /8) | sub | ghost | poly
  function scheduleClick(bus, nodes, when, kind, gap = 0.5) {
    const g = ctx.createGain();
    g.connect(bus);
    let src;
    const isSub = kind === 'sub' || kind === 'ghost';
    const dec = Math.max(0.012, Math.min(kind === 'accent' ? 0.05 : 0.035, gap * 0.45)); // a tempos altos el click se acorta: menos fatiga
    const lvl = { accent: 1, beat: 0.72, weak: 0.5, sub: 0.55, ghost: 0.22, poly: 0.75 }[kind] ?? 0.7;
    if (kind === 'poly') {
      src = ctx.createOscillator(); src.type = 'triangle';
      src.frequency.value = 520;
      g.gain.setValueAtTime(0.5 * lvl, when); g.gain.exponentialRampToValueAtTime(0.001, when + dec * 1.6);
      src.connect(g); src.start(when); src.stop(when + dec * 1.6 + 0.01);
    } else if (clickSound === 'wood') {
      src = ctx.createOscillator();
      src.type = 'sine';
      src.frequency.setValueAtTime(kind === 'accent' ? 1250 : isSub ? 700 : kind === 'weak' ? 820 : 900, when);
      src.frequency.exponentialRampToValueAtTime(300, when + dec * 1.4);
      g.gain.setValueAtTime(0.9 * lvl, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + dec * 2);
      src.connect(g); src.start(when); src.stop(when + dec * 2 + 0.01);
    } else if (clickSound === 'hat') {
      const len = Math.floor(ctx.sampleRate * Math.min(0.05, dec * 1.5));
      const b = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      src = ctx.createBufferSource();
      src.buffer = b;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = kind === 'accent' ? 5000 : 7000;
      g.gain.value = lvl;
      src.connect(hp).connect(g); src.start(when);
    } else {
      src = ctx.createOscillator();
      src.type = 'square';
      src.frequency.value = kind === 'accent' ? 1760 : isSub ? 880 : kind === 'weak' ? 1100 : 1320;
      g.gain.setValueAtTime(0.4 * lvl, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + dec);
      src.connect(g); src.start(when); src.stop(when + dec + 0.01);
    }
    const item = { src, g };
    nodes.add(item);
    src.onended = () => { nodes.delete(item); try { g.disconnect(); } catch (e) { /* nada */ } };
  }

  // Subdivisiones: offs = posiciones dentro del pulso (0–1), span = pulsos que abarca el patrón, ghost = índices suaves
  const SUBS = {
    q: { group: 'basic', offs: [0] },
    e: { group: 'basic', offs: [0, 1 / 2] },
    s: { group: 'basic', offs: [0, 1 / 4, 2 / 4, 3 / 4] },
    t32: { group: 'basic', offs: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => k / 8) },
    tri: { group: 'comp', offs: [0, 1 / 3, 2 / 3] },
    swing: { group: 'comp', offs: [0, 2 / 3], swing: true },
    shuffle: { group: 'comp', offs: [0, 1 / 3, 2 / 3], ghost: [1] },
    triOpen: { group: 'comp', offs: [0, 2 / 3, 4 / 3], span: 2 },
    sext: { group: 'comp', offs: [0, 1, 2, 3, 4, 5].map((k) => k / 6) },
    quint: { group: 'irr', offs: [0, 1, 2, 3, 4].map((k) => k / 5) },
    sept: { group: 'irr', offs: [0, 1, 2, 3, 4, 5, 6].map((k) => k / 7) },
    gallop: { group: 'pat', offs: [0, 1 / 2, 3 / 4] },
    revGallop: { group: 'pat', offs: [0, 1 / 4, 1 / 2] },
    dotted: { group: 'pat', offs: [0, 3 / 4] },
  };
  const subOffs = (id, swing = 2 / 3) => { const p = SUBS[id] || SUBS.q; return p.swing ? [0, swing] : p.offs; };

  const Metro = {
    bpm: 80, beats: 4, groups: null, sub: 'q', swing: 2 / 3, accent: true, grid: null, poly: null,
    mute: null, drop: 0, trainer: null, vol: { beat: 0.85, sub: 0.6 }, running: false,
    listeners: new Set(),
    _run: null,
    // Eventos de un compás (en pulsos). barIdx sirve para polirritmia continua y silencios programados.
    barEvents(barIdx = 0) {
      const ev = [];
      const n = this.beats; const p = SUBS[this.sub] || SUBS.q;
      const span = p.span || 1;
      const groupStarts = new Set(); if (this.groups) { let acc = 0; this.groups.forEach((g) => { groupStarts.add(acc); acc += g; }); }
      for (let b = 0; b < n; b++) {
        const row = this.grid && this.grid[b];
        const base = b === 0 && this.accent ? 'accent' : this.groups ? (groupStarts.has(b) ? 'beat' : 'weak') : 'beat';
        const st0 = row ? row[0] : 1;
        if (st0 !== 0) ev.push({ t: b, kind: st0 === 2 ? 'accent' : st0 === 3 ? (base === 'accent' ? 'beat' : base) : base, b, s: 0 });
        else ev.push({ t: b, kind: 'rest', b, s: 0 });
        if (span === 1) {
          const offs = subOffs(this.sub, this.swing);
          offs.forEach((o, k) => {
            if (k === 0) return;
            const st = row ? row[k] ?? 1 : 1;
            if (st === 0) { ev.push({ t: b + o, kind: 'rest', b, s: k }); return; }
            ev.push({ t: b + o, kind: st === 2 ? 'beat' : (p.ghost || []).includes(k) ? 'ghost' : 'sub', b, s: k });
          });
        } else if (b % span === 0) {
          p.offs.forEach((o, k) => { if (o > 0 && b + o < n) ev.push({ t: b + o, kind: 'sub', b: b + Math.floor(o), s: k }); });
        }
      }
      if (this.poly) { // a:b → a golpes repartidos en b pulsos, continuo entre compases
        const [pa, pb] = this.poly; const B0 = barIdx * n;
        const g0 = Math.floor(B0 / pb);
        for (let g = g0; g * pb < B0 + n; g++) {
          for (let k = 0; k < pa; k++) { const tg = g * pb + (k * pb) / pa; if (tg >= B0 - 1e-9 && tg < B0 + n - 1e-9) ev.push({ t: tg - B0, kind: 'poly', b: Math.floor(tg - B0), s: -1 }); }
        }
      }
      return ev.sort((x, y) => x.t - y.t);
    },
    start() {
      ensure();
      this.stop();
      const run = { bus: ctx.createGain(), beatBus: ctx.createGain(), subBus: ctx.createGain(), nodes: new Set(), barStart: ctx.currentTime + 0.12, bar: 0, queue: [], timer: 0, alive: true, t0: ctx.currentTime, lastStep: ctx.currentTime };
      run.bus.gain.value = 0.9;
      run.beatBus.gain.value = this.vol.beat; run.subBus.gain.value = this.vol.sub;
      run.beatBus.connect(run.bus); run.subBus.connect(run.bus); run.bus.connect(master);
      this._run = run;
      this.running = true;
      emitState();
      const loadBar = () => {
        const spb = 60 / this.bpm;
        const muted = this.mute && this.mute.mute > 0 && (run.bar % (this.mute.play + this.mute.mute)) >= this.mute.play;
        const evs = this.barEvents(run.bar);
        const dropped = new Set();
        if (this.drop > 0 && !muted) for (let b = 1; b < this.beats; b++) if (Math.random() < this.drop) dropped.add(b);
        evs.forEach((e) => run.queue.push({ ...e, when: run.barStart + e.t * spb, gap: spb / Math.max(1, subOffs(this.sub, this.swing).length), bar: run.bar, muted: muted || (dropped.has(e.b) && e.s === 0) }));
        run.muted = muted;
        run.barStart += this.beats * spb;
        run.bar++;
        // entrenador de velocidad: por compases o por minutos
        const tr = this.trainer;
        if (tr && this.bpm < tr.max) {
          let up = false;
          if (tr.mode === 'min') { if (ctx.currentTime - run.lastStep >= tr.every * 60) { run.lastStep = ctx.currentTime; up = true; } } else if (run.bar % tr.every === 0) up = true;
          if (up) { this.bpm = Math.min(tr.max, this.bpm + tr.add); const when = run.barStart; at(when, () => { if (run.alive) this.listeners.forEach((l) => l(-1, 0, run.bar, {})); }, 'metro'); }
        }
      };
      const tick = () => {
        if (!run.alive) return;
        while (!run.queue.length || run.barStart < ctx.currentTime + 0.25) { loadBar(); if (run.queue.length > 400) break; }
        while (run.queue.length && run.queue[0].when < ctx.currentTime + 0.12) {
          const e = run.queue.shift();
          run.cur = { bar: e.bar, t: e.t, when: e.when };
          if (e.kind !== 'rest' && !e.muted && e.when >= ctx.currentTime - 0.01) {
            const isSub = e.kind === 'sub' || e.kind === 'ghost';
            scheduleClick(isSub ? run.subBus : run.beatBus, run.nodes, e.when, e.kind, e.gap);
          }
          const info = { kind: e.kind, muted: e.muted, t: e.t };
          at(e.when, () => { if (run.alive) this.listeners.forEach((l) => l(e.b, e.s, e.bar, info)); }, 'metro');
        }
      };
      run.timer = setInterval(tick, 25);
      tick();
    },
    setVol(beat, sub) {
      this.vol = { beat, sub };
      const r = this._run; if (!r) return;
      try { r.beatBus.gain.setTargetAtTime(beat, ctx.currentTime, 0.02); r.subBus.gain.setTargetAtTime(sub, ctx.currentTime, 0.02); } catch (e) { /* nada */ }
    },
    // Cambios en marcha (tempo, compás, subdivisión, acentos): se rehace lo que falta desde el último golpe enviado
    refresh() {
      const r = this._run; if (!r) return;
      r.queue = [];
      const spb = 60 / this.bpm;
      if (!r.cur) { r.bar = 0; r.barStart = Math.max(ctx.currentTime + 0.05, r.t0 + 0.12); return; }
      const { bar, t, when } = r.cur;
      const evs = this.barEvents(bar).filter((e) => e.t > t + 1e-6);
      evs.forEach((e) => r.queue.push({ ...e, when: when + (e.t - t) * spb, gap: spb / Math.max(1, subOffs(this.sub, this.swing).length), bar, muted: !!r.muted }));
      r.barStart = when + Math.max(0, this.beats - t) * spb;
      r.bar = bar + 1;
    },
    stop() {
      const run = this._run;
      const was = this.running;
      this.running = false;
      this._run = null;
      clearQueue('metro');
      if (was) emitState();
      if (!run) return;
      run.alive = false;
      clearInterval(run.timer);
      run.queue = [];
      const now = ctx.currentTime;
      try { run.bus.gain.cancelScheduledValues(now); run.bus.gain.setValueAtTime(0, now); } catch (e) { /* nada */ }
      run.nodes.forEach(({ src, g }) => {
        try { src.onended = null; src.stop(0); } catch (e) { /* ya parado */ }
        try { src.disconnect(); g.disconnect(); } catch (e) { /* nada */ }
      });
      run.nodes.clear();
      [run.beatBus, run.subBus, run.bus].forEach((n) => { try { n.disconnect(); } catch (e) { /* nada */ } });
    },
  };

  /* ---------- Secuencia simple (tocar una escala) ---------- */
  const Seq = {
    playing: false,
    play(midis, bpm, { onStep, onEnd, countIn = 2, div = 2 } = {}) {
      ensure();
      this.stop();
      this.playing = true;
      emitState();
      const spb = 60 / bpm / div; // corcheas por defecto
      let t = ctx.currentTime + 0.12;
      const bus = ctx.createGain(); bus.connect(master);
      const nodes = new Set();
      for (let i = 0; i < countIn; i++) scheduleClick(bus, nodes, t + i * spb * 2, i === 0 ? 'accent' : 'beat');
      t += countIn * spb * 2;
      midis.forEach((m, i) => {
        pluck(m, t + i * spb, { dur: Math.max(0.4, spb * 1.6), vel: 0.75 });
        at(t + i * spb, () => onStep && onStep(i), 'seq');
      });
      at(t + midis.length * spb + 0.2, () => { this.playing = false; if (onEnd) onEnd(); if (!this.playing) emitState(); }, 'seq');
      this._bus = { bus, nodes };
    },
    stop() {
      const was = this.playing;
      this.playing = false;
      clearQueue('seq');
      if (was) emitState();
      stopVoices();
      if (this._bus) {
        this._bus.nodes.forEach(({ src }) => { try { src.stop(0); } catch (e) { /* nada */ } });
        try { this._bus.bus.disconnect(); } catch (e) { /* nada */ }
        this._bus = null;
      }
    },
  };

  /* ---------- Bordón ---------- */
  let drone = null;
  function droneStart(midi) {
    ensure();
    droneStop();
    midi += transpose;
    const o = ctx.createOscillator(); const o2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter(); const g = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'sawtooth';
    o.frequency.value = M.freq(midi); o2.frequency.value = M.freq(midi + 7); o2.detune.value = 4;
    lp.type = 'lowpass'; lp.frequency.value = 600;
    g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.6);
    o.connect(lp); o2.connect(lp); lp.connect(g).connect(master);
    o.start(); o2.start();
    drone = { o, o2, g };
    emitState();
  }
  function droneStop() {
    if (!drone) return;
    const { o, o2, g } = drone;
    const n = ctx.currentTime;
    g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, 0.08);
    o.stop(n + 0.5); o2.stop(n + 0.5);
    setTimeout(() => { try { g.disconnect(); } catch (e) { /* nada */ } }, 600);
    drone = null;
    emitState();
  }

  /* ---------- 0.2.5: reproductor de progresiones ----------
     steps: [{ midis | null, accent }] uno por tiempo (null = sigue sonando el acorde anterior / silencio).
     pat: 'bar' (un rasgueo por compás o al cambiar de acorde), 'beat' (rasgueo en cada tiempo), 'arp' (arpegio en corcheas).
     Planifica con anticipación sobre el reloj de audio; con loop vuelve a empezar sin cortes. */
  const Prog = {
    playing: false, _timer: 0,
    play(steps, bpm, { beats = 4, pat = 'beat', loop = true, click = false, onStep, onEnd } = {}) {
      ensure(); this.stop();
      if (!steps.length) return;
      this.playing = true; emitState();
      const spb = 60 / bpm; let i = 0; let t = ctx.currentTime + 0.12; let last = null; let lastChord = null;
      const tick = () => {
        if (!this.playing) return;
        while (t < ctx.currentTime + 0.35) {
          const k = i % steps.length; const st = steps[k];
          if (k === 0 && i > 0 && !loop) { const endT = t; at(endT, () => { if (this.playing) { this.stop(); if (onEnd) onEnd(); } }, 'prog'); clearInterval(this._timer); return; }
          const ch = st && st.midis ? st.midis : null;
          const changed = ch && ch !== lastChord;
          if (ch) lastChord = ch;
          const cur = lastChord;
          if (cur) {
            const downBeat = k % beats === 0;
            if (pat === 'beat' || changed || (pat === 'bar' && downBeat)) {
              cur.forEach((m, j) => pluck(m, t + j * 0.022, { dur: Math.max(0.5, spb * (pat === 'beat' ? 1.05 : beats * 0.95)), vel: downBeat ? 0.62 : 0.48 }));
            } else if (pat === 'arp') {
              const seq = [cur[0], cur[1] ?? cur[0], cur[2] ?? cur[1], cur[1] ?? cur[0]];
              pluck(seq[0], t, { dur: spb, vel: 0.5 }); pluck(seq[2], t + spb / 2, { dur: spb * 0.6, vel: 0.42 });
            }
          }
          if (click) scheduleClick(masterClickBus(), [], t, k % beats === 0 ? 'accent' : 'beat', spb);
          if (onStep) { const kk = k; at(t, () => onStep(kk), 'prog'); }
          last = t; t += spb; i++;
        }
      };
      tick(); this._timer = setInterval(tick, 40);
    },
    stop() {
      const was = this.playing;
      this.playing = false; clearInterval(this._timer); clearQueue('prog');
      if (was) { stopVoices(); emitState(); }
    },
  };
  let clickBus = null;
  const masterClickBus = () => { if (!clickBus) { clickBus = ctx.createGain(); clickBus.gain.value = 0.55; clickBus.connect(master); } return clickBus; };
  function stopAll() { Metro.stop(); Seq.stop(); Prog.stop(); droneStop(); stopVoices(); refStop(); }

  return {
    Real, set route(fn) { route = fn; },
    ensure, setSession, at, clearQueue, onState, playState, sfx, setTranspose: (n) => { transpose = n | 0; }, pluck, playMidi, strum, refTone, refHold, refStop, Metro, Seq, Prog, SUBS, subOffs, droneStart, droneStop, stopAll,
    get ctx() { return ctx; }, get droneOn() { return !!drone; }, get held() { return held ? held.midi : null; },
    outLatency, set userLagMs(v) { userLagMs = +v || 0; }, get userLagMs() { return userLagMs; },
    set clickSound(v) { clickSound = v; }, get clickSound() { return clickSound; },
    _scheduleClick: (when, kind) => { ensure(); const b = ctx.createGain(); b.connect(master); scheduleClick(b, new Set(), when ?? ctx.currentTime + 0.01, kind || 'beat'); },
  };
})();

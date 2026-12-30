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
  function scheduleClick(bus, nodes, when, kind, gap = 0.5, bar) {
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
    const item = { src, g, bar };
    nodes.add(item);
    src.onended = () => { nodes.delete(item); try { g.disconnect(); } catch (e) { /* nada */ } };
  }

  /* ---------- 0.2.6: batería sintetizada ----------
     Sin muestras: cada golpe se genera en el momento (oscilador + ruido + filtros), así no pesa y suena sin retraso.
     Un solo búfer de ruido blanco se reutiliza para platillos, caja y guacharaca. */
  let noiseBuf = null;
  const noise = () => { if (!noiseBuf) { const n = ctx.sampleRate; noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } return noiseBuf; };
  function drumHit(bus, nodes, v, when, vel = 0.8, bar) {
    const out = ctx.createGain(); out.gain.value = vel * 0.85; out.connect(bus);
    const add = (src, end) => { src.start(when, src.buffer ? Math.random() * 0.5 : undefined); src.stop(when + end); const it = { src, g: out, bar }; if (nodes) nodes.add(it); src.onended = () => { if (nodes) nodes.delete(it); }; };
    const env = (node, peak, dec, a = 0.001) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(peak, when + a); g.gain.exponentialRampToValueAtTime(0.0001, when + dec); node.connect(g); g.connect(out); return g; };
    const osc = (type, f0, f1, dec, peak) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, when); if (f1) o.frequency.exponentialRampToValueAtTime(f1, when + dec * 0.6); env(o, peak, dec); add(o, dec + 0.02); };
    const nz = (type, freq, q, dec, peak) => { const b = ctx.createBufferSource(); b.buffer = noise(); const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; b.connect(f); env(f, peak, dec); add(b, dec + 0.02); };
    switch (v) {
      case 'k': osc('sine', 150, 42, 0.34, 1.1); osc('triangle', 900, 120, 0.02, 0.25); break; // bombo
      case 'w': osc('triangle', 2100, 1500, 0.035, 0.55); nz('bandpass', 3800, 3, 0.04, 0.5); break; // baquetas (cuenta inicial)
      case 'K': osc('sine', 140, 55, 0.13, 0.85); osc('triangle', 1400, 200, 0.015, 0.3); break; // bombo corto (doble bombo)
      case 's': osc('triangle', 210, 160, 0.09, 0.45); nz('bandpass', 2600, 0.7, 0.17, 0.75); break; // caja
      case 'x': osc('square', 1650, 0, 0.025, 0.25); nz('bandpass', 3000, 2, 0.03, 0.35); break; // aro (rim)
      case 'h': nz('highpass', 7500, 0.8, 0.045, 0.5); break; // contratiempo cerrado
      case 'H': nz('highpass', 7000, 0.8, 0.26, 0.42); break; // contratiempo abierto
      case 'r': nz('bandpass', 6500, 1.2, 0.38, 0.32); osc('square', 2350, 0, 0.3, 0.035); break; // ride
      case 'c': nz('highpass', 4500, 0.6, 1.1, 0.5); break; // crash
      case 't': osc('sine', 240, 150, 0.25, 0.8); break; // tom agudo
      case 'T': osc('sine', 130, 80, 0.32, 0.9); break; // tom grave
      case 'b': { const a = ctx.createOscillator(); const c2 = ctx.createOscillator(); const f = ctx.createBiquadFilter(); a.type = 'square'; c2.type = 'square'; a.frequency.value = 562; c2.frequency.value = 845; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2; a.connect(f); c2.connect(f); env(f, 0.35, 0.2); add(a, 0.22); add(c2, 0.22); break; } // campana (cencerro)
      case 'v': osc('sine', 2500, 0, 0.06, 0.6); break; // clave
      case 'g': osc('sine', 330, 300, 0.16, 0.7); break; // conga abierta
      case 'G': osc('sine', 210, 190, 0.22, 0.75); break; // tumba
      case 'm': nz('highpass', 5200, 1, 0.05, 0.38); break; // maracas / guacharaca
      default: break;
    }
  }
  /* Ritmos: beats = tiempos del compás, sub = golpes por tiempo (4 = semicorcheas, 3 = tresillos), bars = compases del patrón,
     bpm = tempo sugerido. Cada pista es una cadena: X fuerte · x normal · o suave · . silencio ( | solo separa compases). */
  const RHYTHMS = [
    { id: 'ballad', group: 'basic', beats: 4, sub: 4, bars: 1, bpm: 70, p: { h: 'x.o.x.o.x.o.x.o.', k: 'x.......x.x.....', x: '....x.......x...' } },
    { id: 'pop', group: 'basic', beats: 4, sub: 4, bars: 1, bpm: 100, p: { h: 'X.x.X.x.X.x.X.x.', k: 'x.....x.x.......', s: '....x.......x...' } },
    { id: 'waltz', group: 'basic', sig: '3/4', beats: 3, sub: 4, bars: 1, bpm: 120, p: { k: 'x...........', h: '....x...x...', s: '....o...o...' } },
    { id: 'rock', group: 'rock', beats: 4, sub: 4, bars: 1, bpm: 110, p: { h: 'x.x.x.x.x.x.x.x.', k: 'x.......x.x.....', s: '....X.......X...' } },
    { id: 'punk', group: 'rock', beats: 4, sub: 4, bars: 1, bpm: 180, p: { h: 'x.x.x.x.x.x.x.x.', k: 'x.......x.x.....', s: '....X.......X...' } },
    { id: 'metal', group: 'rock', beats: 4, sub: 4, bars: 1, bpm: 140, p: { K: 'xoxoxoxoxoxoxoxo', s: '....X.......X...', r: 'x...x...x...x...', c: 'o...............' } },
    { id: 'thrash', group: 'rock', beats: 4, sub: 4, bars: 1, bpm: 190, p: { k: 'x...x...x...x...', s: '..X...X...X...X.', c: 'o.o.o.o.o.o.o.o.' } },
    { id: 'doom', group: 'rock', beats: 4, sub: 4, bars: 1, bpm: 60, p: { k: 'x.......x.....x.', s: '........X.......', r: 'x...x...x...x...', c: 'o...............' } },
    { id: 'cumbia', group: 'latin', sig: '2/4', beats: 2, sub: 4, bars: 1, bpm: 95, p: { m: 'X.xxX.xx', k: 'x.......', x: '....x...', g: '..o...o.' } },
    { id: 'bolero', group: 'latin', beats: 4, sub: 4, bars: 1, bpm: 90, p: { m: 'x.o.x.o.x.o.x.o.', x: '....x.......x...', g: '..o.....o.o.....', G: '............x.x.', k: 'x.......x.......' } },
    { id: 'bossa', group: 'latin', sig: '2/4', beats: 2, sub: 4, bars: 2, bpm: 120, p: { k: 'x..xx..x|x..xx..x', h: 'o.o.o.o.|o.o.o.o.', x: 'x..x..x.|..x..x..' } },
    { id: 'salsa', group: 'latin', sig: '2/2', cut: true, beats: 2, sub: 8, bars: 2, bpm: 90, p: { v: 'x.....x.....x...|....x...x.......', b: 'X...x...X...x...|X...x...X...x...', g: '............x.x.|............x.x.', G: '....o...........|....o...........', k: '......x.....x...|......x.....x...' } },
    { id: 'funk', group: 'groove', beats: 4, sub: 4, bars: 1, bpm: 100, p: { k: 'x..x..x...x..x..', s: '....X..o.o..X..o', h: 'XoxoXoxoXoxoXoxo' } },
    { id: 'shuffle', group: 'groove', sig: '12/8', beats: 4, sub: 3, bars: 1, bpm: 100, p: { h: 'x.xx.xx.xx.x', k: 'x.....x.....', s: '...X.....X..' } },
    { id: 'reggae', group: 'groove', sig: '12/8', beats: 4, sub: 3, bars: 1, bpm: 75, p: { h: 'x.ox.ox.ox.o', k: '......x.....', x: '......X.....' } },
    { id: 'ska', group: 'groove', sig: '2/2', cut: true, beats: 2, sub: 8, bars: 1, bpm: 80, p: { k: 'x.......x.......', s: '....x.......x...', H: '..x...x...x...x.', h: 'x...x...x...x...' } },
  ];
  RHYTHMS.forEach((r) => { if (!r.sig) r.sig = `${r.beats}/4`; });
  const VEL = { X: 1, x: 0.75, o: 0.4 };
  // eventos de un compás del ritmo, en pulsos: [{ t, v, vel }]
  function rhythmEvents(rh, bar = 0) {
    const ev = []; const n = rh.beats * rh.sub; const bi = bar % (rh.bars || 1);
    Object.entries(rh.p).forEach(([v, str]) => { const bars = str.split('|'); const seg = bars[bi % bars.length]; for (let i = 0; i < Math.min(n, seg.length); i++) { const c = seg[i]; if (VEL[c]) ev.push({ t: i / rh.sub, v, vel: VEL[c] }); } });
    return ev.sort((a, b) => a.t - b.t);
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
    mute: null, drop: 0, trainer: null, vol: { beat: 0.85, sub: 0.6 }, running: false, rhythm: null, countIn: false, AHEAD: 1.0,
    listeners: new Set(),
    _run: null,
    // Eventos de un compás (en pulsos). barIdx sirve para polirritmia continua y silencios programados.
    barEvents(barIdx = 0) {
      if (this.rhythm) { // 0.2.6: con ritmo, el compás son los golpes de batería y una marca sin sonido en cada tiempo
        const rh = this.rhythm; const ev = rhythmEvents(rh, barIdx).map((e) => ({ t: e.t, kind: 'drum', v: e.v, vel: e.vel, b: Math.floor(e.t), s: -2 }));
        for (let b = 0; b < rh.beats; b++) ev.push({ t: b, kind: 'rest', b, s: 0 });
        return ev.sort((x, y) => x.t - y.t || (x.kind === 'rest' ? -1 : 1));
      }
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
    start(opts = {}) {
      ensure();
      this.stop();
      const run = { bus: ctx.createGain(), beatBus: ctx.createGain(), subBus: ctx.createGain(), nodes: new Set(), barStart: ctx.currentTime + 0.12, bar: 0, queue: [], timer: 0, alive: true, t0: ctx.currentTime, lastStep: ctx.currentTime, starts: new Map() };
      // 0.2.6.1: cuenta inicial con baquetas (un compás) antes del primer compás
      const count = opts.countIn ?? this.countIn;
      if (count) {
        const spb0 = 60 / this.bpm; const nb = this.rhythm ? this.rhythm.beats : this.beats;
        for (let b = 0; b < nb; b++) run.queue.push({ t: b, kind: 'stick', b, s: 0, when: run.barStart + b * spb0, bar: -1, gap: spb0, count: nb - b });
        run.barStart += nb * spb0;
      }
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
        run.starts.set(run.bar, run.barStart);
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
      /* 0.2.6.1: búfer de 1 s. Los golpes se dejan listos en el reloj de audio con 1 s de anticipación, así un tirón del
         teléfono (Bluetooth, grabación, otra app) no alcanza a atrasarlos. Regla estricta: un golpe que no alcanzó a
         prepararse antes de su momento se omite (nunca suena corrido). Cada golpe se calcula contra el reloj, no contra el
         anterior: aunque se omita uno, el pulso no se corre. */
      const tick = () => {
        if (!run.alive) return;
        const now = ctx.currentTime; const ahead = this.AHEAD;
        while (!run.queue.length || run.barStart < now + ahead + 0.2) { loadBar(); if (run.queue.length > 2000) break; }
        while (run.queue.length && run.queue[0].when < now + ahead) {
          const e = run.queue.shift();
          if (e.bar >= 0) run.cur = { bar: e.bar, t: e.t, when: e.when };
          const late = e.when < ctx.currentTime;
          if (late && e.kind !== 'rest') run.skipped = (run.skipped || 0) + 1;
          if (e.kind === 'stick') { if (!late) drumHit(run.beatBus, run.nodes, 'w', e.when, e.b === 0 ? 1 : 0.8); const c = e.count; at(e.when, () => { if (run.alive) this.listeners.forEach((l) => l(e.b, 0, -1, { kind: 'count', count: c })); }, 'metro'); continue; }
          if (e.kind === 'drum') { if (!e.muted && !late) drumHit(run.beatBus, run.nodes, e.v, e.when, e.vel, e.bar); continue; }
          if (e.kind !== 'rest' && !e.muted && !late) {
            const isSub = e.kind === 'sub' || e.kind === 'ghost';
            scheduleClick(isSub ? run.subBus : run.beatBus, run.nodes, e.when, e.kind, e.gap, e.bar);
          }
          const info = { kind: e.kind, muted: e.muted, t: e.t };
          const gen = run.gen || 0;
          at(e.when, () => { if (run.alive && (e.bar < (run.cutFrom ?? Infinity) || gen === (run.gen || 0))) this.listeners.forEach((l) => l(e.b, e.s, e.bar, info)); }, 'metro');
        }
      };
      run.timer = setInterval(tick, 50);
      tick();
    },
    setVol(beat, sub) {
      this.vol = { beat, sub };
      const r = this._run; if (!r) return;
      try { r.beatBus.gain.setTargetAtTime(beat, ctx.currentTime, 0.02); r.subBus.gain.setTargetAtTime(sub, ctx.currentTime, 0.02); } catch (e) { /* nada */ }
    },
    /* 0.2.6.1: los cambios en marcha (tempo, compás, subdivisión, acentos, ritmo) entran en el compás siguiente al que suena:
       ese compás termina como estaba y desde el siguiente se rehace todo lo ya preparado. */
    refresh() {
      const r = this._run; if (!r) return;
      const now = ctx.currentTime;
      let curBar = -1; r.starts.forEach((st, b) => { if (st <= now + 1e-4 && b > curBar) curBar = b; });
      const next = curBar + 1;
      const nextStart = r.starts.get(next);
      if (nextStart == null) return; // el compás siguiente aún no se prepara: tomará los cambios solo
      r.queue = r.queue.filter((e) => e.bar <= curBar);
      r.nodes.forEach((it) => { if (it.bar != null && it.bar >= next) { try { it.src.stop(); } catch (e) { /* nada */ } try { it.g.disconnect(); } catch (e) { /* nada */ } r.nodes.delete(it); } });
      [...r.starts.keys()].forEach((b) => { if (b >= next) r.starts.delete(b); });
      r.bar = next; r.barStart = nextStart;
      // los avisos visuales ya programados para compases rehechos quedan sin efecto
      r.gen = (r.gen || 0) + 1; r.cutFrom = next;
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
    play(steps, bpm, { beats = 4, pat = 'beat', loop = true, click = false, drum = null, onStep, onEnd } = {}) {
      ensure(); this.stop();
      if (!steps.length) return;
      this.playing = true; emitState();
      const spb = 60 / bpm; let i = 0; let t = ctx.currentTime + 0.12; let last = null; let lastChord = null;
      const tick = () => {
        if (!this.playing) return;
        while (t < ctx.currentTime + 1.0) {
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
          if (drum) { // batería del tiempo i: los golpes del ritmo que caen dentro de este pulso (2/2 cuenta la blanca = 2 tiempos)
            const f = drum.cut ? 2 : 1; const L = drum.beats * f; const bar = Math.floor(i / L); const w = i % L;
            rhythmEvents(drum, bar).forEach((e) => { const tt = e.t * f; if (tt >= w && tt < w + 1) drumHit(progBus(), this._nodes, e.v, t + (tt - w) * spb, e.vel * 0.85); });
          } else if (click) scheduleClick(masterClickBus(), [], t, k % beats === 0 ? 'accent' : 'beat', spb);
          if (onStep) { const kk = k; at(t, () => onStep(kk), 'prog'); }
          last = t; t += spb; i++;
        }
      };
      tick(); this._timer = setInterval(tick, 40);
    },
    _nodes: new Set(),
    stop() {
      const was = this.playing;
      this.playing = false; clearInterval(this._timer); clearQueue('prog');
      this._nodes.forEach(({ src }) => { try { src.stop(); } catch (e) { /* nada */ } }); this._nodes.clear();
      if (was) { stopVoices(); emitState(); }
    },
  };
  let progDrumBus = null;
  const progBus = () => { if (!progDrumBus) { progDrumBus = ctx.createGain(); progDrumBus.gain.value = 0.7; progDrumBus.connect(master); } return progDrumBus; };
  let clickBus = null;
  const masterClickBus = () => { if (!clickBus) { clickBus = ctx.createGain(); clickBus.gain.value = 0.55; clickBus.connect(master); } return clickBus; };
  function stopAll() { Metro.stop(); Seq.stop(); Prog.stop(); droneStop(); stopVoices(); refStop(); }

  return {
    Real, set route(fn) { route = fn; },
    ensure, setSession, at, clearQueue, onState, playState, sfx, setTranspose: (n) => { transpose = n | 0; }, pluck, playMidi, strum, refTone, refHold, refStop, Metro, Seq, Prog, SUBS, subOffs, droneStart, droneStop, stopAll,
    get ctx() { return ctx; }, get droneOn() { return !!drone; }, get held() { return held ? held.midi : null; },
    RHYTHMS, rhythmEvents, drumHit: (v, when, vel) => { ensure(); drumHit(master, null, v, when ?? ctx.currentTime + 0.02, vel); }, get master() { ensure(); return master; },
    outLatency, set userLagMs(v) { userLagMs = +v || 0; }, get userLagMs() { return userLagMs; },
    set clickSound(v) { clickSound = v; }, get clickSound() { return clickSound; },
    _scheduleClick: (when, kind) => { ensure(); const b = ctx.createGain(); b.connect(master); scheduleClick(b, new Set(), when ?? ctx.currentTime + 0.01, kind || 'beat'); },
  };
})();

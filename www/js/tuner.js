/* OBI 2.1 — afinador por micrófono. NSDF (autocorrelación normalizada de McLeod) con interpolación parabólica.
   El rango se adapta a la afinación: para 7/8 cuerdas y bajo baja hasta ~18 Hz (Fa♯0 del bajo de 6) usando más muestras y diezmado x4.
   La nota se calcula con la referencia A4 configurable (440 Hz por defecto). */
window.OBI_TUNER = (() => {
  const A = window.OBI_AUDIO;
  const M = window.OBI_MUSIC;
  let stream = null; let source = null; let analyser = null; let hp = null; let raf = 0;
  let cfg = { minHz: 60, maxHz: 1100, decim: 2 };
  const hist = [];
  let gateLevel = 0.0005; // puerta mínima del detector (más baja en modo sensible)

  const supported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false;
  async function permissionState() {
    try { const p = await navigator.permissions.query({ name: 'microphone' }); return p.state; } catch (e) { return 'unknown'; }
  }

  // lowestMidi: nota más grave de la afinación activa
  function configure(lowestMidi) {
    const lowHz = M.freq(lowestMidi);
    const minHz = Math.max(16, lowHz * 0.8);
    cfg = minHz < 26 ? { minHz, maxHz: 900, decim: 8, fft: 16384 } : minHz < 50 ? { minHz, maxHz: 1100, decim: 4, fft: 8192 } : { minHz, maxHz: 1100, decim: 2, fft: 4096 };
    if (analyser) { analyser.fftSize = cfg.fft; }
    if (hp) hp.frequency.value = Math.max(20, minHz * 0.7);
  }

  // 0.2.4.8: NSDF (McLeod). La claridad no depende del volumen, así que una nota suave o que se apaga
  // se sigue leyendo; la puerta de volumen real (con piso de ruido adaptable) la aplica OBI_PITCH.
  function detect(raw, srRaw) {
    const k = cfg.decim;
    const n0 = Math.floor(raw.length / k);
    const b = new Float32Array(n0);
    for (let i = 0; i < n0; i++) { let s = 0; for (let j = 0; j < k; j++) s += raw[i * k + j]; b[i] = s / k; }
    const sr = srRaw / k;
    let e0 = 0;
    for (let i = 0; i < n0; i++) e0 += b[i] * b[i];
    const rms = Math.sqrt(e0 / n0);
    if (rms < gateLevel) return { f: -1, rms, clarity: 0 };
    const minLag = Math.max(2, Math.floor(sr / cfg.maxHz));
    const maxLag = Math.min(n0 >> 1, Math.ceil(sr / cfg.minHz) + 2);
    const nsdf = new Float32Array(maxLag + 2);
    let m = 2 * e0;
    for (let lag = 0; lag <= maxLag + 1; lag++) {
      if (lag > 0) m -= b[lag - 1] * b[lag - 1] + b[n0 - lag] * b[n0 - lag];
      let r = 0;
      for (let i = 0; i < n0 - lag; i++) r += b[i] * b[i + lag];
      nsdf[lag] = m > 0 ? (2 * r) / m : 0;
    }
    // picos positivos después del primer cruce por cero
    let lag = 1;
    while (lag < maxLag && nsdf[lag] > 0) lag++;
    lag = Math.max(lag, minLag);
    const peaks = []; let best = -1; let bestV = 0;
    while (lag <= maxLag) {
      while (lag <= maxLag && nsdf[lag] <= 0) lag++;
      let pk = -1; let pv = 0;
      while (lag <= maxLag && nsdf[lag] > 0) { if (nsdf[lag] > pv && nsdf[lag] >= nsdf[lag - 1] && nsdf[lag] >= nsdf[lag + 1]) { pv = nsdf[lag]; pk = lag; } lag++; }
      if (pk > 0) { peaks.push([pk, pv]); if (pv > bestV) { bestV = pv; best = pk; } }
    }
    if (best < 0 || bestV < 0.3) return { f: -1, rms, clarity: bestV };
    // el primer pico casi tan alto como el mayor es el periodo real (evita errores de octava)
    let T0 = best;
    for (const [pk, pv] of peaks) if (pv >= bestV * 0.88) { T0 = pk; break; }
    const x1 = nsdf[T0 - 1]; const x2 = nsdf[T0]; const x3 = nsdf[T0 + 1];
    const a = (x1 + x3 - 2 * x2) / 2; const bb = (x3 - x1) / 2;
    const T = a ? T0 - bb / (2 * a) : T0;
    return { f: sr / T, rms, clarity: Math.min(1, a ? x2 - (bb * bb) / (4 * a) : x2) };
  }

  // opts.sensitive (0.2.4.13, "guitarra sin amplificar"): se pide al micrófono la ganancia automática del sistema
  // (en Android sube mucho el nivel; no cambia la afinación) y la puerta mínima del detector baja 4 veces.
  async function start(onData, lowestMidi = 40, opts = {}) {
    gateLevel = opts.sensitive ? 0.00012 : 0.0005;
    if (!supported()) { const e = new Error('mic'); e.name = window.isSecureContext === false ? 'InsecureContext' : 'NotSupported'; throw e; }
    A.setSession('play-and-record');
    const ctx = A.ensure();
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: !!opts.sensitive } });
    if (ctx.state !== 'running') await ctx.resume();
    source = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    configure(lowestMidi);
    analyser.fftSize = cfg.fft;
    source.connect(hp).connect(analyser);
    hist.length = 0;
    let frame = 0;
    let buf = new Float32Array(analyser.fftSize);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (frame++ % 2) return;
      if (buf.length !== analyser.fftSize) buf = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(buf);
      const { f, rms, clarity } = detect(buf, ctx.sampleRate);
      const t = performance.now();
      // la estabilización (mediana, atípicos, EMA por tiempo, retención) la hace OBI_PITCH en la vista
      if (f > 0) onData({ freq: f, midiF: 69 + 12 * Math.log2(f / M.a4), rms, clarity, t });
      else onData({ freq: -1, midiF: null, rms, clarity: clarity || 0, t });
    };
    loop();
  }
  function stop() {
    cancelAnimationFrame(raf);
    try { if (source) source.disconnect(); if (hp) hp.disconnect(); } catch (e) { /* nada */ }
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null; source = null; analyser = null; hp = null;
    A.setSession('playback');
  }
  const setSensitive = (v) => { gateLevel = v ? 0.00012 : 0.0005; };
  return { start, stop, configure, supported, permissionState, detect, setSensitive, _cfg: () => cfg, get active() { return !!stream; } };
})();

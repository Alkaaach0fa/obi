/* OBI 2.1 — afinador por micrófono. Autocorrelación con interpolación parabólica.
   El rango se adapta a la afinación: para 7/8 cuerdas y bajo baja hasta ~18 Hz (Fa♯0 del bajo de 6) usando más muestras y diezmado x4.
   La nota se calcula con la referencia A4 configurable (440 Hz por defecto). */
window.OBI_TUNER = (() => {
  const A = window.OBI_AUDIO;
  const M = window.OBI_MUSIC;
  let stream = null; let source = null; let analyser = null; let hp = null; let raf = 0;
  let cfg = { minHz: 60, maxHz: 1100, decim: 2 };
  const hist = [];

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

  function detect(raw, srRaw) {
    const k = cfg.decim;
    const n0 = Math.floor(raw.length / k);
    const b = new Float32Array(n0);
    for (let i = 0; i < n0; i++) { let s = 0; for (let j = 0; j < k; j++) s += raw[i * k + j]; b[i] = s / k; }
    const sr = srRaw / k;
    let rms = 0;
    for (let i = 0; i < n0; i++) rms += b[i] * b[i];
    rms = Math.sqrt(rms / n0);
    if (rms < 0.004) return { f: -1, rms, clarity: 0 };
    const minLag = Math.max(2, Math.floor(sr / cfg.maxHz));
    const maxLag = Math.min(n0 - 1, Math.ceil(sr / cfg.minHz));
    const c = new Float32Array(maxLag + 2);
    for (let lag = 0; lag <= maxLag + 1; lag++) {
      let s = 0;
      for (let i = 0; i < n0 - lag; i++) s += b[i] * b[i + lag];
      c[lag] = s * (n0 / (n0 - lag)); // compensa la ventana que se acorta
    }
    let d = 0;
    while (d < maxLag && c[d] > c[d + 1]) d++;
    d = Math.max(d, minLag);
    let maxv = -Infinity; let T0 = -1;
    for (let i = d; i <= maxLag; i++) if (c[i] > maxv) { maxv = c[i]; T0 = i; }
    const clarity = c[0] > 0 ? maxv / c[0] : 0;
    if (T0 <= 0 || maxv < c[0] * 0.3) return { f: -1, rms, clarity };
    // el primer pico casi tan fuerte como el mayor es el periodo real (evita errores de octava)
    for (let i = d + 1; i < maxLag; i++) {
      if (c[i] >= c[i - 1] && c[i] >= c[i + 1] && c[i] >= maxv * 0.86) { T0 = i; break; }
    }
    const x1 = c[T0 - 1]; const x2 = c[T0]; const x3 = c[T0 + 1];
    const a = (x1 + x3 - 2 * x2) / 2; const bb = (x3 - x1) / 2;
    const T = a ? T0 - bb / (2 * a) : T0;
    return { f: sr / T, rms, clarity };
  }

  async function start(onData, lowestMidi = 40) {
    if (!supported()) { const e = new Error('mic'); e.name = window.isSecureContext === false ? 'InsecureContext' : 'NotSupported'; throw e; }
    A.setSession('play-and-record');
    const ctx = A.ensure();
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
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
  return { start, stop, configure, supported, permissionState, detect, _cfg: () => cfg, get active() { return !!stream; } };
})();

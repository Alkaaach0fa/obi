/* OBI — estabilizador de afinación (2.4)
   Recibe lecturas crudas del detector (frecuencia, nivel RMS, claridad de la autocorrelación) y entrega
   una altura estable para la aguja. Es puro (sin DOM ni audio) para poder probarlo con node.

   Etapas:
   1. Puerta de señal: se descarta lo que está bajo el umbral de RMS o de claridad (ruido, cola del ataque).
   2. Corrección de armónicos: saltos de ±12 / ±19 / ±24 semitonos respecto de la mediana se pliegan
      a la fundamental (errores típicos de octava y de 3.er armónico).
   3. Rechazo de valores atípicos: un salto > 0,8 semitonos sólo se acepta si se repite 3 lecturas seguidas
      (cambio real de nota); si no, se ignora.
   4. Mediana móvil corta (5 lecturas).
   5. Suavizado exponencial (EMA) con constante de tiempo en milisegundos: independiente de los FPS,
      igual en web y APK. alfa = 1 − e^(−dt/τ).
   6. Retención (hold) breve al cortar la nota: se mantiene la última lectura ~320 ms y luego pasa a reposo.
      En reposo no hay altura válida (nunca se simula "afinado").
   La zona muerta central (±deadband cents) y la histéresis de cuerda se aplican en la vista. */
(function (root) {
  'use strict';
  const MODES = {
    agile: { tau: 70, hold: 450, deadband: 2 }, // Ágil
    stable: { tau: 160, hold: 650, deadband: 2.5 }, // Estable (predeterminado)
    smooth: { tau: 320, hold: 900, deadband: 3 }, // Suave
  };
  // 0.2.4.8: puerta con histéresis y piso de ruido adaptable. Para EMPEZAR a leer, la señal debe superar
  // RMS_MIN y 2,5 × el ruido ambiente; una vez dentro, la nota se sigue mientras supere RMS_KEEP y 1,4 × el ruido,
  // así una cuerda tocada suave o que se va apagando no se corta (antes: umbral fijo 0,008).
  const RMS_MIN = 0.002;
  const RMS_KEEP = 0.0007;
  const CLARITY_MIN = 0.6;
  const CLARITY_KEEP = 0.55;
  const JUMP = 0.8; // semitonos
  const CONFIRM = 3;
  const HARMONICS = [12, -12, 19, -19, 24, -24];

  function createStabilizer(modeName = 'stable') {
    let mode = MODES[modeName] || MODES.stable;
    let win = []; // últimas alturas aceptadas (en semitonos MIDI, fraccionarios)
    let ema = null; let lastT = null; let lastValidT = null;
    let cand = null; let candN = 0;
    let floor = 0.001; // ruido ambiente estimado (RMS)
    const med = () => { const b = win.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
    const reset = () => { win = []; ema = null; lastT = null; lastValidT = null; cand = null; candN = 0; };
    function push({ midiF = null, rms = 0, clarity = 1, t = 0 }) {
      const tracking = ema != null;
      const okPitch = midiF != null && Number.isFinite(midiF);
      const valid = okPitch && (tracking
        ? rms >= Math.max(RMS_KEEP, floor * 1.4) && clarity >= CLARITY_KEEP
        : rms >= Math.max(RMS_MIN, floor * 2.5) && clarity >= CLARITY_MIN);
      // el piso de ruido sólo aprende del silencio (sin nota en curso ni tono claro)
      if (!tracking && !valid && rms > 0 && (!okPitch || clarity < CLARITY_KEEP)) floor = Math.min(0.02, Math.max(0.0003, floor * 0.95 + rms * 0.05));
      if (!valid) {
        // retención: mantiene la última lectura un instante; luego reposo (sin altura)
        if (ema != null && lastValidT != null && t - lastValidT <= mode.hold) return { state: 'hold', midiF: ema };
        reset();
        return { state: 'idle', midiF: null };
      }
      let m = midiF;
      if (win.length) {
        const ref = med();
        // plegar armónicos / errores de octava hacia la fundamental
        for (const h of HARMONICS) if (Math.abs(m - h - ref) < 0.35) { m -= h; break; }
        if (Math.abs(m - ref) > JUMP) {
          if (cand != null && Math.abs(m - cand) < JUMP) candN++; else { cand = m; candN = 1; }
          if (candN < CONFIRM) { lastValidT = t; return { state: ema == null ? 'idle' : 'hold', midiF: ema }; }
          // cambio real de nota: se reinicia la ventana
          win = []; ema = null; cand = null; candN = 0;
        } else { cand = null; candN = 0; }
      }
      win.push(m); if (win.length > 5) win.shift();
      const x = med();
      if (ema == null || lastT == null) ema = x;
      else {
        // en la cola de la nota (señal débil) la aguja se mueve 3 veces más lento: manda la lectura del ataque, más confiable
        const weak = rms < Math.max(RMS_MIN, floor * 2.5);
        const dt = Math.max(1, Math.min(200, t - lastT)); ema += (1 - Math.exp(-dt / (mode.tau * (weak ? 3 : 1)))) * (x - ema);
      }
      lastT = t; lastValidT = t;
      return { state: 'live', midiF: ema };
    }
    return {
      push, reset,
      setMode(name) { mode = MODES[name] || MODES.stable; },
      get mode() { return mode; },
    };
  }
  const api = { createStabilizer, MODES, RMS_MIN, RMS_KEEP, CLARITY_MIN, CLARITY_KEEP };
  root.OBI_PITCH = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

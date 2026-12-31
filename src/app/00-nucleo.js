/* OBI 0.3.3 — app: estado, navegación y pantallas. ARCHIVO GENERADO desde src/app/*.js con node scripts/build-app.mjs: no lo edites a mano. */
(() => {
  const M = window.OBI_MUSIC;
  const A = window.OBI_AUDIO;
  const TU = window.OBI_TUNER;
  const I = window.OBI_I18N;
  const TH = window.OBI_THEORY;
  const CN = window.OBI_CHNAME;
  const SH = window.OBI_SHARE;
  const t = I.t;
  const VERSION = '0.3.3';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  /* =========================== Estado =========================== */
  const KEY = 'obi.v2';
  /* =============== Estado único persistente (localStorage 'obi.v2') ===============
     Todas las preferencias (idioma, notación, enarmonía, formato de menores, tema, mano, afinación,
     A4, estabilidad del afinador…) y las métricas de práctica viven aquí. Versión del esquema: S.v.
     migrate() lleva cualquier versión anterior (2.0 → 2.3 = v3) a la actual (2.4 = v4) sin perder datos. */
  const SCHEMA = 6;
  const DEF = {
    v: SCHEMA, onboarded: false, lang: 'es', notation: 'lat',
    enh: 'auto', minFmt: 'join', // notación global: enarmonía y formato de acordes menores
    theme: 'amp', wood: 'rosewood', textScale: 1, calm: false, frets: 15, inst: 'guitar', tuningId: 'std6', custom: null, favTunings: [],
    lefty: false, lowTop: false, a4: 440, wake: 'active', latency: 0, tunerMode: 'strings', tunerMute: false, refHold: false, tunerSmooth: 'stable', tunerSens: false, capo: 2, capoOn: false, capoView: 'shape', dgSize: 1, show: { numbers: true, inlays: true, names: true, styles: true, use: true, stopBtn: true }, hiddenTabs: [], realSound: true, realGuitar: 'nylon',
    scale: { root: 9, id: 'pmin', view: 'notes', sys: 'all', pos: 0, over: 'none', dir: 'updown', loop: false, join: false, route: 'updown' },
    chord: { root: 0, type: 'maj', bass: 'root', cat: 'all' },
    tips: true, favs: { sc: [], ch: [] }, // 2.4.2: tips con ampolleta y favoritos por sección
    circle: { tab: 'fifths', key: 0, sel3: 0, t3: 0, mode3: 'chain', rot: 0 },
    prog: { mode: 'maj', beats: 4, bars: [], bpm: 90, pat: 'bar', loop: true, click: false, view: 'names', len: 4, saved: [], tpl: 'pop', end: 16 },
    metro: { bpm: 80, sig: '4/4', sub: 'q', swing: 0.67, accent: true, grids: {}, poly: '', mute: [0, 0], drop: 0, vol: [0.85, 0.6], trainer: { mode: 'bars', every: 4, add: 5, max: 140, on: false }, presets: [], rhythm: '', recMetro: true, countIn: false, recCount: true },
    click: 'click', tab: 'scales',
    pr: {
      tab: 'int', im: 'ref', ir: 0, is: 7, idir: 'up',
      iq: { mode: 'both', set: 'simple', dir: 'up', streak: 0, best: 0, ok: 0, n: 0, weak: false },
      ear: { diff: 'easy', ref: 'a4', sF: 1, sT: 6, fF: 0, fT: 5, nat: false, oct: 3, streak: 0, best: 0, ok: 0, n: 0, hist: [], errs: { 1: 0, 2: 0, 3: 0, o: 0 }, errsNat: { 1: 0, 2: 0, 3: 0, o: 0 }, weak: false },
      rd: { hideStr: false, hideFret: false, zone: 'all', len: 20, pos: {}, weak: false, mode: 'name' },
      tap: { strs: null, from: 0, to: 5, nat: true, ask: 'string', mode: 'free', sound: true, sfx: true, hideOpen: false },
      tapRec: {},
      // métricas de diagnóstico (sólo en este dispositivo). Claves canónicas:
      //   note: clase de altura 0–11 · pos: "cuerda-traste" (por afinación: tid) · iv: semitonos · qt: tipo de pregunta
      stats: { note: {}, pos: {}, iv: {}, qt: {}, ch: {} },
    },
  };
  const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
  const deepMerge = (base, over) => { const out = Array.isArray(base) ? base.slice() : { ...base }; if (!isObj(over)) return out; Object.keys(over).forEach((k) => { out[k] = isObj(base[k]) && isObj(over[k]) ? deepMerge(base[k], over[k]) : over[k]; }); return out; };
  function migrate(raw) {
    const r = isObj(raw) ? JSON.parse(JSON.stringify(raw)) : {};
    const from = +r.v || (Object.keys(r).length ? 2 : SCHEMA);
    // 2.0 → v3
    if (r.metro && typeof r.metro.sub === 'number') r.metro.sub = { 1: 'q', 2: 'e', 3: 'tri', 4: 's' }[r.metro.sub] || 'q';
    if (r.metro && r.metro.beats && !r.metro.sig) { const b = r.metro.beats; r.metro.sig = b === 9 ? '9/8:3+3+3' : b === 12 ? '12/8:3+3+3+3' : `${b}/4`; }
    if (r.metro && (!r.metro.trainer || typeof r.metro.trainer !== 'object')) delete r.metro.trainer;
    if (r.scale && r.scale.zone && r.scale.sys === 'all' && r.scale.zone !== 'all') r.scale.sys = 'all';
    // v3 (2.1–2.3) → v4 (2.4): notación/enarmonía, estabilidad del afinador, favoritas y métricas por nota/posición/intervalo
    if (from < 4) {
      if (!r.lang) r.lang = 'es';
      r.pr = r.pr || {};
      r.pr.stats = r.pr.stats || { note: {}, pos: {}, iv: {}, qt: {} };
      // los tiempos de lectura de 2.3 se conservan como métricas por posición (afinación desconocida → 'any')
      const old = (r.pr.rd && r.pr.rd.pos) || {};
      Object.entries(old).forEach(([k, v]) => { r.pr.stats.pos[`any:${k}`] = { n: v.n || 0, ok: v.ok || 0, t: (v.t || []).slice(-10), last: 0 }; });
    }
    // v5 → v6 (0.2.4.7): sonido realista por defecto (el básico queda para equipos antiguos); Melocotón → Celeste pastel
    if (from < 6) { r.realSound = true; if (r.theme === 'melocoton') r.theme = 'celeste'; }
    // 0.3.2.1: el capotraste se enciende y apaga con un interruptor y recuerda su traste
    if (r.capoOn == null && r.capo != null) r.capoOn = (r.capo | 0) > 0;
    const out = deepMerge(DEF, r);
    if (!(out.capo >= 1 && out.capo <= 12)) out.capo = 2;
    out.v = SCHEMA;
    return out;
  }
  let S;
  try { S = migrate(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = JSON.parse(JSON.stringify(DEF)); }
  /* v5 (2.4.1): las métricas de práctica viven en su propia clave y se guardan en un momento libre,
     así guardar una preferencia no vuelve a serializar todo el historial. */
  const KEY_ST = `${KEY}.stats`; const STATS_CAP = 1500;
  const emptyStats = () => ({ note: {}, pos: {}, iv: {}, qt: {}, ch: {} });
  try { const st = JSON.parse(localStorage.getItem(KEY_ST) || 'null'); if (isObj(st)) S.pr.stats = deepMerge(emptyStats(), st); else S.pr.stats = deepMerge(emptyStats(), S.pr.stats || {}); } catch (e) { S.pr.stats = emptyStats(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S, function (k, v) { return k === 'stats' && v === S.pr.stats ? undefined : v; })); } catch (e) { /* almacenamiento bloqueado */ } if (window.OBI_REAL_SYNC) window.OBI_REAL_SYNC(); };
  const capStats = () => {
    const all = [];
    Object.entries(S.pr.stats).forEach(([kind, m]) => Object.entries(m).forEach(([k, e]) => all.push([kind, k, (e.last || 0) + Math.min(e.n, 20) * 864e5])));
    if (all.length <= STATS_CAP) return;
    all.sort((a, b) => a[2] - b[2]).slice(0, all.length - STATS_CAP).forEach(([kind, k]) => { delete S.pr.stats[kind][k]; });
  };
  let stTimer = 0;
  const saveStatsNow = () => { clearTimeout(stTimer); stTimer = 0; capStats(); try { localStorage.setItem(KEY_ST, JSON.stringify(S.pr.stats)); } catch (e) { /* almacenamiento bloqueado */ } };
  const saveStats = () => { if (stTimer) return; stTimer = setTimeout(() => { if (window.requestIdleCallback) requestIdleCallback(saveStatsNow, { timeout: 1500 }); else saveStatsNow(); }, 800); };
  window.addEventListener('pagehide', () => { if (stTimer) saveStatsNow(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && stTimer) saveStatsNow(); });
  if (!localStorage.getItem(KEY_ST)) { saveStatsNow(); save(); }
  const preset = () => { const tt = M.tuningById(S.tuningId); return tt.inst === (S.inst || 'guitar') ? tt : M.TUNINGS.find((x) => x.inst === S.inst) || M.TUNINGS[0]; };
  // 0.2.4.14: cejilla. baseTuning = el instrumento sin cejilla (afinador, práctica, estadísticas).
  // Con "Ver sonido real", tuning() sube las cuerdas al aire hasta la cejilla: los trastes se cuentan desde ella.
  // Con "Ver formas", tuning() no cambia y el sonido se transpone (lo que digitas suena con la cejilla).
  const baseTuning = () => (S.custom && S.custom.length ? S.custom : preset().notes);
  const capoN = () => (isBass() || !S.capoOn ? 0 : Math.max(1, Math.min(12, S.capo | 0)));
  const tuning = () => { const b = baseTuning(); const c = capoN(); return c && S.capoView === 'real' ? b.map((m) => m + c) : b; };
  const nStrings = () => tuning().length;
  const isBass = () => S.inst === 'bass';
  const flatTuning = () => !!M.tuningById(S.tuningId).flat;
  // opciones comunes de todo mástil: afinación activa, mano, orden de cuerdas, madera y nombres
  // 0.2.4.14: "Qué mostrar" (números, marcas, nombres de las cuerdas) y la cejilla dibujada en el mástil (vista sonido real)
  const neckOpts = (o = {}) => {
    const sh = S.show || {}; const base = o.tuning ? 0 : (S.capoView === 'real' ? capoN() : 0);
    const r = { tuning: tuning(), wood: S.wood, names: true, flatNames: flatTuning(), lefty: S.lefty, lowTop: S.lowTop, capo: base, capoMark: !o.tuning && S.capoView !== 'real' && capoN() ? capoN() : 0, capoTag: !o.tuning && capoN() ? t('capo.diag', { n: capoN() }) : '', ...o };
    if (sh.names === false) r.names = false;
    if (sh.numbers === false) r.numbers = false;
    if (sh.inlays === false) r.inlays = false;
    return r;
  };
  // 0.2.6.2: nombre de acorde con la fundamental bien escrita para su tipo (Re♭ mayor, Do♯ menor, Sol♭7…)
  const chordRootName = (pc, type) => { const ct = M.CHORD_TYPES.find((x) => x[0] === type); return ct ? M.spellChord(pc, ct[3], type).root : M.nameOf(pc); };
  const chordLabel = (pc, type) => M.chordName(chordRootName(pc, type), type);
  const tn = (m) => M.show(M.nameOf(m, flatTuning() ? true : undefined));
  // línea de cejilla bajo el nombre (Escalas, Acordes): en "formas" dice cómo suena; en "sonido real", qué forma se digita
  const capoLine = (pc, nameOf) => {
    const c = capoN(); if (!c) return '';
    const real = S.capoView === 'real';
    return `<p class="capo-line"><span class="capo-ic" aria-hidden="true">▮</span> ${esc(t('capo.short', { n: c }))} · ${esc(real ? t('capo.shapeIs') : t('capo.soundsAs'))} <b>${esc(nameOf(M.mod12(pc + (real ? -c : c))))}</b></p>`;
  };
  const tuningText = () => baseTuning().slice().reverse().map(tn).join(' ');

  /* ---------- Mantener pantalla encendida (opcional) ---------- */
  const Wake = {
    lock: null,
    async update() {
      const want = !document.hidden && (S.wake === 'always' || (S.wake === 'active' && (A.Metro.running || A.Seq.playing || A.Prog.playing || TU.active || Rec.on)));
      try {
        if (want && !this.lock && 'wakeLock' in navigator) { this.lock = await navigator.wakeLock.request('screen'); this.lock.addEventListener('release', () => { this.lock = null; }); }
        if (!want && this.lock) { await this.lock.release(); this.lock = null; }
      } catch (e) { /* sin wake lock */ }
    },
  };

  // color de la barra del sistema por tema (evita leer estilos calculados al cambiar de tema)
  const THEME_BG = {'amp': '#14100d', 'vapor': '#1b0b33', 'metal': '#0d0e10', 'paper': '#f6f4ef', 'hcDark': '#000', 'hcLight': '#fff', 'lakers': '#1a0f2b', 'celtics': '#04190f', 'bulls': '#0b0b0c', 'warriors': '#071833', 'y2k': '#e9eef7', 'steampunk': '#1c140d', 'retro': '#f3e6cc', 'bit8': '#0f0f1b', 'salvia': '#edf3ee', 'lavanda': '#f0eef8', 'rosa': '#ffd1dc', 'celeste': '#d6ecfa'};
  // la práctica y el afinador suenan siempre sin cejilla (son ejercicios sobre el instrumento)
  const syncTranspose = () => { if (A.setTranspose) A.setTranspose(capoN() && S.capoView !== 'real' && !['practice', 'tuner'].includes(S.tab) ? capoN() : 0); };
  function apply() {
    // con cejilla y "Ver formas" lo que se toca suena transpuesto, como en la guitarra con la cejilla puesta
    syncTranspose();
    I.setLang(S.lang);
    M.setNotation(S.notation);
    M.setPrefs({ enh: S.enh, minFmt: S.minFmt });
    M.setA4(S.a4);
    A.clickSound = S.click;
    A.userLagMs = S.latency;
    const root = document.documentElement;
    root.dataset.theme = S.theme;
    root.style.fontSize = `${Math.round(16 * S.textScale)}px`;
    root.classList.toggle('calm', !!S.calm);
    const meta = $('meta[name=theme-color]');
    if (meta) meta.content = THEME_BG[S.theme] || '#14100d';
  }

  const live = (msg) => { const l = $('#live'); if (l) { l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 30); } };

  /* =========================== Piezas de UI =========================== */
  /* Logo OBI: uñeta con doble contorno y letras OBI. Vectorial y limpio (sin bordes de escaneo);
     los colores salen del tema activo (--logo-edge, --logo-light, --logo-fill). */
  const PICK_PATH = 'M31 15C36 7 46 7 55 12C72 22 88 38 91 50C93 58 89 63 82 68C66 79 40 88 22 89C12 90 9 84 11 76C14 58 22 30 31 15Z';
  const OBI_LETTERS = 'M30.5 30C36.3 30 41 34.7 41 40.5V60.5C41 66.3 36.3 71 30.5 71S20 66.3 20 60.5V40.5C20 34.7 24.7 30 30.5 30ZM30.5 37C28.3 37 26.5 38.8 26.5 41V60C26.5 62.2 28.3 64 30.5 64S34.5 62.2 34.5 60V41C34.5 38.8 32.7 37 30.5 37Z'
    + 'M45 30H58C64 30 67 34 67 40C67 44 65 47 62 49C66 51 68 55 68 60C68 67 64 71 57 71H45ZM51.5 36.5V46H56C59 46 60.5 44.2 60.5 41.2S59 36.5 56 36.5ZM51.5 52V64.5H57C60 64.5 61.5 62.3 61.5 58.3S60 52 57 52Z'
    + 'M71 30H78V71H71Z';
  function obi(size = 48) {
    return `<svg class="obi" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d="${PICK_PATH}" fill="none" stroke="var(--logo-edge)" stroke-width="10" stroke-linejoin="round"/>
      <path d="${PICK_PATH}" fill="var(--logo-fill)"/>
      <path d="${PICK_PATH}" fill="none" stroke="var(--logo-light)" stroke-width="5" stroke-linejoin="round"/>
      <path d="${OBI_LETTERS}" fill="var(--logo-light)" fill-rule="evenodd" stroke="var(--logo-edge)" stroke-width="1.8" stroke-linejoin="round" paint-order="stroke"/>
    </svg>`;
  }
  const ICON = {
    scales: '<path d="M3 7h18M3 12h18M3 17h18" stroke="currentColor" stroke-width="1.6"/><circle cx="7" cy="7" r="2.2" fill="currentColor"/><path d="M14 9.6l2.4 2.4-2.4 2.4-2.4-2.4z" fill="currentColor"/><circle cx="10" cy="17" r="2.2" fill="currentColor"/>',
    chords: '<rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 8h16M9 3v18M15 3v18" stroke="currentColor" stroke-width="1.2"/><circle cx="9" cy="11" r="2" fill="currentColor"/><circle cx="15" cy="15" r="2" fill="currentColor"/>',
    circles: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="3" r="2" fill="currentColor"/>',
    tuner: '<path d="M4 16a8 8 0 0 1 16 0" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 16l4-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16" r="1.8" fill="currentColor"/>',
    metro: '<path d="M8 21h8l-3-18h-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 15l5-7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    gear: '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    edit: '<path d="M4 20l4-1 11-11-3-3L5 16z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    practice: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
    a11y: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="6.6" r="1.7" fill="currentColor"/><path d="M6.8 9.6l5.2 1.2 5.2-1.2M12 10.8v3.6l-2.6 4.6M12 14.4l2.6 4.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  };
  const icon = (n, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON[n]}</svg>`;

  function modal(html, { label = '', onClose, cls = '' } = {}) {
    const prev = document.activeElement;
    const w = document.createElement('div');
    w.className = 'modal-wrap';
    w.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true" aria-label="${esc(label)}"><button class="icon-btn modal-x" aria-label="${t('close')}">${icon('close')}</button>${html}</div>`;
    document.body.appendChild(w);
    requestAnimationFrame(() => w.classList.add('show'));
    const close = () => { w.classList.remove('show'); setTimeout(() => w.remove(), 200); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); if (onClose) onClose(); };
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { // mantener el foco dentro del diálogo
        const f = $$('button, [href], input, select, [tabindex]:not([tabindex="-1"])', w).filter((x) => !x.disabled);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    w.addEventListener('click', (e) => { if (e.target === w || e.target.closest('.modal-x')) close(); });
    setTimeout(() => { const f = w.querySelector('.modal [data-autofocus]') || w.querySelector('.modal button:not(.modal-x), .modal input, .modal select'); if (f) f.focus(); }, 60);
    return { el: w.querySelector('.modal'), close };
  }
  function toast(msg) {
    let el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2200);
  }
  window.OBI_TOAST = toast;
  const seg = (items, active, name) => `<div class="seg" role="radiogroup" aria-label="${esc(name)}">${items.map(([v, l]) => `<button role="radio" aria-checked="${v === active}" data-v="${v}" class="${v === active ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const rootLabel = (p) => { const s = M.SHARP[p]; const f = M.FLAT[p]; return s === f ? M.show(s) : `${M.show(s)}/${M.show(f)}`; };
  const rootGrid = (sel, name) => `<div class="roots" role="radiogroup" aria-label="${esc(name)}">${M.SHARP.map((_, p) => `<button role="radio" aria-checked="${p === sel}" class="root-btn ${p === sel ? 'on' : ''}" data-root="${p}">${rootLabel(p)}</button>`).join('')}</div>`;
  function bindRadios(container, sel, fn) {
    const btns = $$(sel, container);
    btns.forEach((b, i) => {
      b.addEventListener('click', () => fn(b));
      b.addEventListener('keydown', (e) => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!k) return;
        e.preventDefault();
        const n = btns[(i + k + btns.length) % btns.length];
        n.focus(); fn(n);
      });
    });
  }

  /* ---------- Hojas inferiores (divulgación progresiva) ----------
     Cada pantalla deja sus controles avanzados en <div class="sheet-src" data-sheet="…">.
     Al abrir la hoja, esos nodos (ya enlazados) se mueven al panel y vuelven al cerrarla. */
  let curSheet = null;
  function openSheet(key) {
    const src = document.querySelector(`.sheet-src[data-sheet="${key}"]`);
    if (!src) return;
    closeSheet();
    const title = src.dataset.title || '';
    let body = null;
    const restore = () => { if (body) while (body.firstChild) src.appendChild(body.firstChild); if (curSheet && curSheet.key === key) curSheet = null; };
    const m = modal(`<h2 class="sheet-title">${esc(title)}</h2><div class="sheet-body"></div>`, { label: title, cls: 'sheet', onClose: restore });
    body = m.el.querySelector('.sheet-body');
    while (src.firstChild) body.appendChild(src.firstChild);
    curSheet = { key, close: m.close };
    if (src._onOpen) src._onOpen();
  }
  function closeSheet() { if (!curSheet) return null; const k = curSheet.key; curSheet.close(); return k; }
  // Re-dibuja la pantalla manteniendo abierta la hoja actual
  function keepSheet(fn) { const k = closeSheet(); fn(); if (k) setTimeout(() => openSheet(k), 0); }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open-sheet]');
    if (b) { e.preventDefault(); openSheet(b.dataset.openSheet); return; }
    if (e.target.closest('[data-close-sheet]')) { closeSheet(); return; }
    if (e.target.closest('[data-go-int]')) { closeSheet(); S.pr.tab = 'int'; S.pr.im = 'ref'; save(); go('practice'); }
  });
  const sheetSrc = (key, title, html) => `<div class="sheet-src" data-sheet="${key}" data-title="${esc(title)}" hidden>${html}</div>`;
  const tbBtn = (attrs, ic, label) => `<button class="tb" ${attrs}><span class="tb-ic" aria-hidden="true">${ic}</span><span>${label}</span></button>`;

  /* ---------- Instrumento (guitarra/bajo + cuerdas + afinación) ---------- */
  const STRING_OPTS = { guitar: [6, 7, 8], bass: [4, 5, 6] };
  const tuningName = () => (S.custom ? t('custom') : (S.lang === 'en' ? preset().en : preset().es));
  // catálogo agrupado: estándar y descensos · drop · abiertas · otras
  const TUNING_GROUPS = [['std'], ['drop'], ['open'], ['other']];
  const tuningGroup = (x) => (/^drop/.test(x.id) ? 'drop' : /^open/.test(x.id) ? 'open' : /dadgad|tenor|bead/.test(x.id) ? 'other' : 'std');
  /* 0.3.2.1: control del capotraste. Interruptor para ponerlo o quitarlo (recuerda el traste), traste con − +
     y, si está puesto, la vista (formas / sonido real). Va en Escalas y Acordes junto a la barra del instrumento, y en la hoja Instrumento. */
  function capoCtl(where) {
    const on = !!capoN(); const f = Math.max(1, Math.min(12, S.capo | 0));
    return `<div class="capo-ctl ${where} ${on ? 'on' : ''}" role="group" aria-label="${esc(t('capo.title'))}">
      <button class="capo-sw" role="switch" aria-checked="${on}" data-capo-sw><span class="sw-track" aria-hidden="true"><span class="sw-knob"></span></span><span class="cb-t">${esc(t('capo.title'))}</span></button>
      <div class="cb-pos"><button class="icon-btn sm" data-capo-step="-1" aria-label="${esc(t('capo.less'))}" ${f <= 1 ? 'disabled' : ''}>−</button><output class="capo-val" aria-live="polite"><b>${f}</b><small>${esc(t('capo.fret'))}</small></output><button class="icon-btn sm" data-capo-step="1" aria-label="${esc(t('capo.more'))}" ${f >= 12 ? 'disabled' : ''}>+</button></div>
      ${on && where === 'bar' ? `<button class="capo-view" data-capo-flip aria-label="${esc(t('capo.flipTo', { v: S.capoView === 'real' ? t('capo.viewShape') : t('capo.viewReal') }))}">${esc(S.capoView === 'real' ? t('capo.viewReal') : t('capo.viewShape'))} <span aria-hidden="true">⇄</span></button>` : ''}
    </div>`;
  }
  function instrumentBar(opts = {}) {
    const n = nStrings();
    const list = M.TUNINGS.filter((x) => x.strings === n && x.inst === S.inst);
    const cur = S.custom ? 'custom' : preset().id;
    const favs = S.favTunings.map((id) => M.TUNINGS.find((x) => x.id === id)).filter((x) => x && x.inst === S.inst);
    const notes = tuningText();
    const lbl = `${isBass() ? '🎵' : '🎸'} ${n} · ${tuningName()}`;
    const extra = `${capoN() ? ` · ${t('capo.short', { n: capoN() })}` : ''}${S.a4 !== 440 ? ` · A4 = ${S.a4} Hz` : ''}${S.lefty ? ` · ${t('leftyShort')}` : ''}`;
    const capoChip = !opts.noCapo && !isBass() ? capoCtl('bar') : '';
    return `${capoChip}<button class="inst-chip" data-open-sheet="inst" aria-haspopup="dialog" aria-label="${esc(`${t('instrument')}: ${lbl}. ${t('tuning')}: ${notes}${extra}`)}"><span class="ic-main">${esc(lbl)}</span><small>${esc(notes + extra)}</small><span class="caret" aria-hidden="true">▾</span></button>
      ${sheetSrc('inst', t('instrument'), `<div class="inst" role="group" aria-label="${t('instrument')}">
        ${seg([['guitar', `🎸 ${t('guitar')}`], ['bass', `🎵 ${t('bass')}`]], S.inst, t('instrument'))}
        <h3 class="lbl">${t('strings')}</h3>
        ${seg(STRING_OPTS[S.inst].map((v) => [String(v), String(v)]), String(n), t('strings'))}
        ${favs.length ? `<h3 class="lbl">★ ${t('ui.favoritas')}</h3><div class="chips fav-chips">${favs.map((x) => `<button class="chip ${x.id === cur ? 'on' : ''}" data-fav-pick="${x.id}" aria-pressed="${x.id === cur}">${esc(S.lang === 'en' ? x.en : x.es)}</button>`).join('')}</div>` : ''}
        <div class="tun-row"><label class="field grow"><span>${t('tuning')}</span><select data-tuning>${TUNING_GROUPS.map(([g]) => { const items = list.filter((x) => tuningGroup(x) === g); return items.length ? `<optgroup label="${esc(t(`tunGroups.${g}`))}">${items.map((x) => `<option value="${x.id}" ${x.id === cur ? 'selected' : ''}>${S.favTunings.includes(x.id) ? '★ ' : ''}${esc(S.lang === 'en' ? x.en : x.es)}</option>`).join('')}</optgroup>` : ''; }).join('')}${S.custom ? `<option value="custom" selected>${t('custom')}</option>` : ''}</select></label>
          ${S.custom ? '' : `<button class="icon-btn fav-btn" data-fav-toggle aria-pressed="${S.favTunings.includes(cur)}" aria-label="${S.favTunings.includes(cur) ? t('ui.quitarDeFavoritas') : t('ui.marcarComoFavorita')}">${S.favTunings.includes(cur) ? '★' : '☆'}</button>`}</div>
        <p class="inst-notes">${esc(notes)}${esc(extra)}</p>
        <button class="btn ghost small" data-edit-tuning>${icon('edit', 18)} ${t('editTuning')}</button>
        ${isBass() ? '' : `<h3 class="lbl">${t('capo.title')}</h3>
        ${capoCtl('sheet')}
        ${capoN() ? `<div data-capo-view>${seg([['shape', t('capo.viewShape')], ['real', t('capo.viewReal')]], S.capoView, t('capo.title'))}</div><p class="muted small">${t(S.capoView === 'real' ? 'capo.helpReal' : 'capo.helpShape', { n: capoN() })}</p>` : `<p class="muted small">${t('capo.helpNone')}</p>`}`}
        <h3 class="lbl">${t('hand')}</h3>
        ${seg([['right', `✋ ${t('rightHanded')}`], ['left', `🤚 ${t('leftHanded')}`]], S.lefty ? 'left' : 'right', t('hand'))}
      </div>`)}`;
  }
  function bindInstrument(root, rerender) {
    const box = $('.inst', root);
    if (!box) return;
    const rr = () => keepSheet(rerender);
    const segs = $$('.seg', box);
    bindRadios(segs[0], '[data-v]', (b) => {
      if (b.dataset.v === S.inst) return;
      S.inst = b.dataset.v; S.custom = null; S.tuningId = S.inst === 'bass' ? 'std4b' : 'std6'; save(); rr();
    });
    bindRadios(segs[1], '[data-v]', (b) => {
      const n = +b.dataset.v;
      if (n === nStrings()) return;
      S.custom = null; S.tuningId = M.TUNINGS.find((x) => x.strings === n && x.inst === S.inst).id; save(); rr();
    });
    bindRadios(segs[2], '[data-v]', (b) => { const left = b.dataset.v === 'left'; if (left === S.lefty) return; S.lefty = left; save(); rr(); live(S.lefty ? t('leftHanded') : t('rightHanded')); });
    $('[data-tuning]', box).addEventListener('change', (e) => { if (e.target.value === 'custom') return; S.custom = null; S.tuningId = e.target.value; save(); rr(); });
    $$('[data-fav-pick]', box).forEach((b) => b.addEventListener('click', () => { S.custom = null; S.tuningId = b.dataset.favPick; save(); rr(); }));
    const fv = $('[data-fav-toggle]', box);
    if (fv) fv.addEventListener('click', () => { const id = preset().id; S.favTunings = S.favTunings.includes(id) ? S.favTunings.filter((x) => x !== id) : [...S.favTunings, id]; save(); rr(); live(S.favTunings.includes(id) ? t('ui.anadidaAFavoritas') : t('ui.quitadaDeFavoritas')); });
    $('[data-edit-tuning]', box).addEventListener('click', () => editTuning(rr));
    // capotraste: el chip junto a la barra cambia de vista con un toque (0.2.5)
    $$('[data-capo-flip]', root).forEach((b) => b.addEventListener('click', () => { S.capoView = S.capoView === 'real' ? 'shape' : 'real'; save(); apply(); live(S.capoView === 'real' ? t('capo.viewReal') : t('capo.viewShape')); rerender(); }));
    // capotraste (0.3.2.1): interruptor y traste, en la barra y en la hoja
    const capoDone = (el) => { save(); apply(); live(capoN() ? t('capo.short', { n: capoN() }) : t('capo.offAt', { n: S.capo })); if (el.closest('.inst')) rr(); else rerender(); };
    $$('[data-capo-sw]', root).forEach((b) => b.addEventListener('click', () => { S.capoOn = !S.capoOn; capoDone(b); }));
    $$('[data-capo-step]', root).forEach((b) => b.addEventListener('click', () => { S.capo = Math.max(1, Math.min(12, (S.capo | 0) + +b.dataset.capoStep)); capoDone(b); }));
    const cv = $('[data-capo-view]', box);
    if (cv) bindRadios(cv, '[data-v]', (b) => { S.capoView = b.dataset.v; save(); apply(); rr(); });
  }
  function editTuning(rerender) {
    let notes = tuning().slice();
    const draw = (m) => {
      m.el.querySelector('.tune-list').innerHTML = notes.map((x, i) => `<div class="tune-row"><span>${t('stringN', { n: i + 1 })}</span>
        <button class="icon-btn" data-d="-1" data-i="${i}" aria-label="${t('stringN', { n: i + 1 })}: ${t('semitoneDown')}">−</button>
        <b aria-live="polite">${esc(tn(x))}<small>${Math.floor(x / 12) - 1}</small></b>
        <button class="icon-btn" data-d="1" data-i="${i}" aria-label="${t('stringN', { n: i + 1 })}: ${t('semitoneUp')}">+</button>
        <button class="icon-btn ghost" data-ref="${x}" aria-label="${t('play')} ${esc(tn(x))}">♪</button></div>`).join('');
    };
    const m = modal(`<h2>${t('editTuning')}</h2><div class="tune-list"></div><div class="row2"><button class="btn ghost" data-reset>${t('resetTuning')}</button><button class="btn primary" data-ok>OK</button></div>`, { label: t('editTuning') });
    draw(m);
    m.el.addEventListener('click', (e) => {
      const d = e.target.closest('[data-d]');
      if (d) { const i = +d.dataset.i; notes[i] = Math.max(16, Math.min(76, notes[i] + +d.dataset.d)); draw(m); A.playMidi(notes[i], { dur: 1 }); }
      const r = e.target.closest('[data-ref]');
      if (r) A.playMidi(+r.dataset.ref, { dur: 1.2 });
      if (e.target.closest('[data-reset]')) { notes = preset().notes.slice(); draw(m); }
      if (e.target.closest('[data-ok]')) {
        const pre = preset().notes;
        S.custom = notes.join() === pre.join() ? null : notes; save(); m.close(); rerender();
      }
    });
  }

  /* ---------- Mástil reutilizable ---------- */
  function board(marks, { from = 0, to = S.frets, dim, tappable = true, what = '' } = {}) {
    return M.fretboard(neckOpts({ from, to, marks, tappable, dimOutside: dim, aria: t('fbAria', { n: nStrings(), what }) }));
  }
  // Selector rápido de trastes visibles
  const FRET_OPTS = [12, 15, 19, 21, 22, 24];
  const fretSelect = (id) => `<label class="field inline"><span>${t('frets')}</span><select id="${id}">${FRET_OPTS.map((n) => `<option value="${n}" ${n === S.frets ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
  // Scroll del mástil hacia un traste (respeta el espejo de zurdo)
  function scrollToFret(scr, f) {
    const frac = f / (S.frets + 1);
    const max = scr.scrollWidth - scr.clientWidth;
    scr.scrollLeft = S.lefty ? Math.max(0, max - frac * scr.scrollWidth + 30) : Math.max(0, frac * scr.scrollWidth - 30);
  }
  function positionsList(marks) {
    const tun = tuning();
    const rows = tun.map((m, i) => {
      const list = marks.filter((k) => k.s === i + 1).sort((a, b) => a.f - b.f).map((k) => `${t('fretAbbr')} ${k.f}: ${esc(k.name || k.label)}${k.kind === 'root' ? ' ◆' : ''}`).join(' · ');
      return `<tr><th scope="row">${t('stringN', { n: i + 1 })} (${esc(tn(m))})</th><td>${list}</td></tr>`;
    }).join('');
    return `<details class="pos-list"><summary>${t('positionsList')}</summary><table>${rows}</table></details>`;
  }
  function bindBoardTaps(root) {
    $$('.fb-hit', root).forEach((h) => h.addEventListener('pointerdown', () => {
      const s = +h.dataset.s; const f = +h.dataset.f;
      if (root.dataset.tapmode === 'pick') return; // el detector inverso maneja sus toques
      A.playMidi(tuning()[s - 1] + f, { dur: 1.3 });
      const svg = h.closest('svg');
      const mk = svg && svg.querySelector(`#${svg.dataset.id}-${s}-${f}`);
      if (mk) { mk.classList.remove('hit'); void mk.getBoundingClientRect(); mk.classList.add('hit'); }
    }));
  }

  /* =========================== Navegación =========================== */
  const view = $('#view');
  let cleanup = [];
  const TABS = ['scales', 'chords', 'practice', 'circles', 'tuner', 'metro'];
  // 0.2.4.14: pestañas que el usuario ocultó en Ajustes → Qué mostrar (siempre queda al menos una)
  const visibleTabs = () => { const v = TABS.filter((x) => !(S.hiddenTabs || []).includes(x)); return v.length ? v : TABS; };
  const TAB_LABEL = { scales: 'tabScales', chords: 'tabChords', circles: 'tabCircles', tuner: 'tabTuner', metro: 'tabMetro' };
  const tabLabel = (id) => (id === 'practice' ? t('learn.title') : id === 'metro' ? t('ui.metronomo') : t(TAB_LABEL[id]));
  function teardown() { cleanup.forEach((f) => { try { f(); } catch (e) { /* nada */ } }); cleanup = []; A.stopAll(); A.Metro.listeners.clear(); if (TU.active) TU.stop(); }
  const NAV = []; // pantallas visitadas, para el botón/gesto Atrás de Android
  function go(tab, push = true) {
    guideClose();
    closeSheet();
    teardown();
    const prevTab = S.tab;
    S.tab = visibleTabs().includes(tab) || tab === 'settings' ? tab : visibleTabs()[0];
    syncTranspose();
    if (push && prevTab && prevTab !== S.tab) { NAV.push(prevTab); if (NAV.length > 30) NAV.shift(); }
    save();
    if (push) history.pushState({ tab: S.tab }, '', `#${S.tab}`);
    render();
  }
  /* 2.4.5: Atrás de Android. Cierra primero lo que esté encima (hoja, aviso, vista horizontal), después vuelve a la
     pantalla anterior; en la pantalla de inicio, dos veces seguidas preguntan si cerrar la app. */
  (() => {
    const cap = window.Capacitor;
    const AppP = cap && cap.isNativePlatform && cap.isNativePlatform() && (cap.Plugins.App || (cap.registerPlugin && cap.registerPlugin('App')));
    if (!AppP || !AppP.addListener) return;
    let lastBack = 0; let asking = false;
    AppP.addListener('backButton', () => {
      const land = $('.land [data-x]'); if (land) { land.click(); return; }
      if (guideClose()) return;
      const ms = $$('.modal-wrap.show'); if (ms.length) { const x = ms[ms.length - 1].querySelector('.modal-x'); if (x) x.click(); return; }
      if (manBackTry()) return;
      if (NAV.length) { const prev = NAV.pop(); go(prev, false); history.replaceState({ tab: S.tab }, '', `#${S.tab}`); return; }
      if (S.tab !== 'scales') { go('scales', false); return; }
      const now = Date.now();
      if (now - lastBack > 1600) { lastBack = now; toast(t('exitAgain')); return; }
      if (asking) return; asking = true;
      const m = modal(`<h2 class="sheet-title">${esc(t('exitTitle'))}</h2><p class="muted">${esc(t('exitBody'))}</p><div class="row2"><button class="btn ghost" data-no data-autofocus>${esc(t('exitNo'))}</button><button class="btn primary" data-yes>${esc(t('exitYes'))}</button></div>`, { label: t('exitTitle'), onClose: () => { asking = false; } });
      m.el.querySelector('[data-no]').onclick = () => m.close();
      m.el.querySelector('[data-yes]').onclick = () => { m.close(); try { AppP.exitApp(); } catch (e) { /* nada */ } };
    });
  })();
  window.addEventListener('popstate', (e) => { guideClose(); const was = S.tab; closeSheet(); teardown(); S.tab = (e.state && e.state.tab) || 'scales'; render(); manPopTry(was); });
  function renderChrome() {
    $('#top').innerHTML = `<div class="brand" title="${esc(t('appTagline'))}">${obi(38)}<span class="sr-only">OBI</span></div><span class="sr-only">${t('appTagline')}</span><span class="top-spacer"></span>
      <button class="icon-btn ghost" id="btn-settings" aria-label="${t('settings')}" title="${t('settings')}">${icon('gear', 24)}</button>`;
    $('#btn-settings').onclick = () => go('settings');
    const nav = $('#nav');
    nav.setAttribute('aria-label', 'OBI');
    nav.innerHTML = `<div role="tablist" aria-orientation="horizontal" style="--ntabs:${visibleTabs().length}">${visibleTabs().map((id) => `<button role="tab" id="tab-${id}" aria-controls="view" aria-selected="${S.tab === id}" tabindex="${S.tab === id ? 0 : -1}" data-tab="${id}" title="${esc(tabLabel(id))}">${icon(id, 24)}<span>${tabLabel(id)}</span></button>`).join('')}</div>`;
    const tabs = $$('[role=tab]', nav);
    tabs.forEach((b, i) => {
      b.onclick = () => { if (b.dataset.tab !== S.tab) go(b.dataset.tab); };
      b.onkeydown = (e) => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -99, End: 99 }[e.key];
        if (!k) return;
        e.preventDefault();
        const n = k === -99 ? tabs[0] : k === 99 ? tabs[tabs.length - 1] : tabs[(i + k + tabs.length) % tabs.length];
        n.focus(); go(n.dataset.tab);
      };
    });
    $('#skip').textContent = t('skip');
  }
  /* 0.2.4.9: protección del sonido.
     - tapGuard: ignora un segundo toque en menos de 0,3 s (en Android un toque a veces llega dos veces).
     - Botón flotante "■ Detener sonido": aparece mientras suene el metrónomo, una escala o el bordón
       (salvo en Metrónomo, que ya tiene su botón grande) y lo apaga todo, pase lo que pase.
     - Al minimizar la app (Android: pausa) se detiene todo el sonido. */
  /* 0.2.4.12: girar a horizontal. En la app de Android se usa el giro nativo (plugin ScreenOrientation): la pantalla
     gira de verdad y el sistema acomoda la barra de estado. En la web se intenta pantalla completa + bloqueo; si el
     navegador no lo permite, la capa se gira con CSS (clase .rot). */
  const Orient = (() => {
    const cap = window.Capacitor;
    const nat = cap && cap.isNativePlatform && cap.isNativePlatform();
    const SO = nat && (cap.Plugins.ScreenOrientation || (cap.registerPlugin && cap.registerPlugin('ScreenOrientation')));
    const tout = (pr, ms = 900) => Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
    return {
      async landscape(el) {
        if (SO && SO.lock) { try { await tout(SO.lock({ orientation: 'landscape' }), 1500); return true; } catch (e) { /* sigue con la web */ } }
        try {
          if (!nat && el.requestFullscreen) await tout(el.requestFullscreen({ navigationUI: 'hide' }));
          if (screen.orientation && screen.orientation.lock) { await tout(screen.orientation.lock('landscape')); return true; }
        } catch (e) { /* sin bloqueo: se gira con CSS */ }
        return false;
      },
      async release() {
        if (SO && SO.unlock) { try { await SO.unlock(); } catch (e) { /* nada */ } }
        try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { /* nada */ }
        try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (e) { /* nada */ }
      },
    };
  })();
  const tapGuard = (fn, ms = 300) => { let last = 0; return function (e) { const now = performance.now(); if (now - last < ms) return; last = now; return fn.call(this, e); }; };
  const stopAllBtn = document.createElement('button');
  stopAllBtn.className = 'stop-all'; stopAllBtn.type = 'button'; stopAllBtn.hidden = true;
  document.body.appendChild(stopAllBtn);
  const syncStopAll = (st = A.playState()) => {
    stopAllBtn.textContent = `■ ${t('ui2.stopSound')}`;
    // en Metrónomo y en Progresiones ya hay un botón grande de detener
    stopAllBtn.hidden = !(st.any && S.tab !== 'metro' && !(S.tab === 'circles' && S.circle.tab === 'prog') && !(S.show && S.show.stopBtn === false));
  };
  stopAllBtn.onclick = () => { A.stopAll(); Wake.update(); live(t('ui2.soundStopped')); };
  A.onState((st) => { syncStopAll(st); Wake.update(); });
  (() => {
    const cap = window.Capacitor;
    const AppP = cap && cap.isNativePlatform && cap.isNativePlatform() && (cap.Plugins.App || (cap.registerPlugin && cap.registerPlugin('App')));
    if (AppP && AppP.addListener) AppP.addListener('pause', () => { if (Rec.on) recStop(); if (A.playState().any) { A.stopAll(); render(); } });
  })();
  function render() {
    renderChrome();
    syncStopAll();
    view.setAttribute('aria-labelledby', S.tab === 'settings' ? '' : `tab-${S.tab}`);
    window.scrollTo(0, 0);
    (VIEWS[S.tab] || VIEWS.scales)();
    const tb = S.tab; setTimeout(() => guideMaybe(tb), 650); // guía de primer uso (0.3.3)
  }
  const VIEWS = {};
  // acceso único a Escalas: misma tónica y escala, con posición/sistema/superposición reiniciados; notación, afinación y mano se mantienen
  const openScale = (root, id, keep) => { Object.assign(S.scale, { root: M.mod12(root), id, over: 'none', pos: -1, sys: 'all' }, keep || {}); save(); closeSheet(); go('scales'); };
  const VC_EAGER = 4;

  /* ---------- 2.4.2: tips con ampolleta (💡), una sola hoja con Básico / Avanzado ---------- */
  const TIP_LIVE = {}; // línea con el dato vivo de la vista (la llena cada vista al dibujarse)
  const isTetrad = () => { const ct = M.CHORD_TYPES.find((x) => x[0] === S.chord.type); return !!ct && ct[3].length === 4 && S.chord.mode !== 'sim'; };
  const tipKeyOf = (k) => (k === 'circles' ? (S.circle.tab === 'thirds' ? 'circles3' : 'circles5') : k === 'chords' ? (S.chord.mode === 'sim' ? 'chdet' : isTetrad() ? 'tetrads' : 'chords') : k === 'practice' ? (S.pr.tab === 'int' ? (S.pr.im === 'det' ? 'ivdet' : 'intervals') : 'practice') : k);
  const tipBtn = (k) => (S.tips === false ? '' : `<button class="tip-btn" data-tip="${k}" aria-haspopup="dialog" aria-label="${esc(t('tipsBtn'))}" title="${esc(t('tipsBtn'))}"><span aria-hidden="true">💡</span></button>`);
  const tipText = (x) => x.replace(/\{n:([A-G][#b]?)\}/g, (_, n) => M.show(n)).replace(/\{m:([A-G][#b]?)\}/g, (_, n) => M.minorName(n));
  function openTip(k) {
    const key = tipKeyOf(k); const tip = t(`tips.${key}`);
    if (!tip || typeof tip !== 'object') return;
    closeSheet();
    let lvl = 'b';
    const liveTxt = TIP_LIVE[key] ? TIP_LIVE[key]() : '';
    const hasAdv = Array.isArray(tip.a) && tip.a.length > 0; // sin matiz avanzado real → sin pestaña Avanzado
    const m = modal(`<h2 class="sheet-title"><span aria-hidden="true">💡</span> ${esc(tip.t)}</h2>
      ${liveTxt ? `<p class="tip-live">${esc(liveTxt)}</p>` : ''}
      ${hasAdv ? `<div id="tip-lvl">${seg([['b', t('tipsBasic')], ['a', t('tipsAdv')]], 'b', t('tipsBtn'))}</div>` : ''}
      <ul class="tip-list" id="tip-list" aria-live="polite"></ul>`, { label: tip.t, cls: 'sheet', onClose: () => { if (curSheet && curSheet.key === 'tip') curSheet = null; } });
    curSheet = { key: 'tip', close: m.close }; // el gesto atrás la cierra como cualquier hoja
    const draw = () => { m.el.querySelector('#tip-list').innerHTML = tip[lvl].map((x) => `<li>${esc(tipText(x))}</li>`).join(''); };
    const lv = m.el.querySelector('#tip-lvl');
    if (lv) bindRadios(lv, '[data-v]', (b) => { lvl = b.dataset.v; $$('[data-v]', lv).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); draw(); });
    draw();
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-tip]'); if (b) { e.preventDefault(); openTip(b.dataset.tip); } });

  /* ---------- 2.4.2: favoritos por sección (Escalas y Acordes) ----------
     S.favs.sc = [{ root, id }] · S.favs.ch = [{ root, type, bass, frets|null, tun|null, inst }] */
  const FAV_MAX = 60;
  const favList = (k) => { if (!S.favs) S.favs = { sc: [], ch: [] }; if (!Array.isArray(S.favs[k])) S.favs[k] = []; return S.favs[k]; };
  const sameCh = (a, b) => a.root === b.root && a.type === b.type && String(a.bass) === String(b.bass) && (a.frets || []).join(',') === (b.frets || []).join(',') && (a.tun || '') === (b.tun || '');
  const favHasSc = (root, id) => favList('sc').some((f) => f.root === root && f.id === id);
  const favHasCh = (f) => favList('ch').some((x) => sameCh(x, f));
  const favToggle = (k, item, same) => {
    const L0 = favList(k); const i = L0.findIndex((x) => same(x, item));
    if (i >= 0) { L0.splice(i, 1); toast(t('favRemoved')); } else { if (L0.length >= FAV_MAX) { toast(t('favFull', { n: FAV_MAX })); return false; } L0.unshift(item); toast(t('favSaved')); }
    save(); $$(`[data-favs="${k}"] small`).forEach((x) => { x.textContent = L0.length || ''; });
    return i < 0;
  };
  const starBtn = (on, attrs) => `<button class="star-btn ${on ? 'on' : ''}" ${attrs} aria-pressed="${on}" aria-label="${esc(on ? t('favRemove') : t('favAdd'))}" title="${esc(on ? t('favRemove') : t('favAdd'))}"><span aria-hidden="true">${on ? '★' : '☆'}</span></button>`;
  const setStar = (b, on) => { if (!b) return; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? t('favRemove') : t('favAdd')); b.title = b.getAttribute('aria-label'); const sp = b.querySelector('span'); if (sp) sp.textContent = on ? '★' : '☆'; };
  const favChip = (k) => `<button class="chip fav-chip" data-favs="${k}" aria-haspopup="dialog" aria-label="${esc(t('fav'))}"><span aria-hidden="true">★</span> <span class="fc-txt">${t('fav')}</span> <small>${favList(k).length || ''}</small></button>`;
  const recHeadBtn = (k) => (['scales', 'chords', 'circles'].includes(k) && S.show.rec !== false ? `<button class="tip-btn rec-head ${typeof Rec !== 'undefined' && Rec.on ? 'on' : ''}" data-rec-open="${k}" aria-haspopup="dialog" aria-label="${esc(t('rec.title'))}" title="${esc(t('rec.title'))}"><span aria-hidden="true">🎙</span></button>` : '');
  const headTools = (k, fav) => `<div class="head-tools">${fav ? favChip(fav) : ''}${recHeadBtn(k)}${tipBtn(k)}</div>`;
  const moveBtns = (i, n) => `<span class="mv-btns"><button class="mv-btn" data-mv="${i}:-1" ${i === 0 ? 'disabled' : ''} aria-label="${esc(t('fav2.up'))}">▲</button><button class="mv-btn" data-mv="${i}:1" ${i === n - 1 ? 'disabled' : ''} aria-label="${esc(t('fav2.down'))}">▼</button></span>`;
  let favPending = null; // posición guardada que hay que marcar al abrir Acordes
  function openFavs(k) {
    closeSheet();
    const draw = () => {
      const L0 = favList(k);
      let body = '';
      if (k === 'sc') {
        body = L0.length ? `<ul class="fav-list">${L0.map((f, i) => { const sc = M.SCALES[f.id]; if (!sc) return ''; const sp = M.spellBest(f.root, sc.iv); return `<li><button class="fav-item" data-open="${i}"><b>${esc(M.scaleTitle(M.show(sp.root), sc, S.lang))}</b><small>${esc(sp.notes.map((n) => M.show(n)).join(' · '))}${f.pos != null && f.pos >= 0 ? ` · ${esc(t('fav2.posN', { n: f.pos + 1 }))}` : ''}</small></button>${moveBtns(i, L0.length)}${starBtn(true, `data-del="${i}"`)}</li>`; }).join('')}</ul>`
          : `<p class="muted">${t('favEmptySc')}</p><button class="btn primary" data-pick>${t('favPickSc')}</button>`;
      } else {
        const groups = [];
        L0.forEach((f, i) => { const name = f.sim ? `${f.name} · ${t('sim.title')}` : `${chordLabel(f.root, f.type)}${f.bass !== 'root' && typeof f.bass === 'number' ? `/${M.show(M.nameOf(f.bass))}` : ''}`; let g = groups.find((x) => x.name === name); if (!g) groups.push(g = { name, items: [] }); g.items.push({ f, i }); });
        body = L0.length ? groups.map((g) => `<h3 class="lbl">${esc(g.name)}</h3><ul class="fav-list">${g.items.map(({ f, i }) => `<li><button class="fav-item" data-open="${i}"><b>${f.frets ? esc(f.frets.slice().reverse().map((x) => (x < 0 ? 'x' : x)).join('-')) : esc(t('favChordOnly'))}</b>${f.frets && f.tun !== tuningKey() ? `<small>⚠ ${esc(t('favOtherTag'))}</small>` : f.bass && String(f.bass).startsWith('i') ? `<small>${esc(['', t('ui.n1AInversion'), t('ui.n2AInversion'), t('ui.n3AInversion')][+String(f.bass).slice(1)] || '')}</small>` : ''}</button>${moveBtns(i, L0.length)}${starBtn(true, `data-del="${i}"`)}</li>`).join('')}</ul>`).join('')
          : `<p class="muted">${t('favEmptyCh')}</p><button class="btn primary" data-pick>${t('favPickCh')}</button>`;
      }
      return body;
    };
    const title = k === 'sc' ? t('favScales') : t('favChords');
    const m = modal(`<h2 class="sheet-title"><span aria-hidden="true">★</span> ${esc(title)}</h2><div class="fav-body"></div>`, { label: title, cls: 'sheet', onClose: () => { if (curSheet && curSheet.key === 'favs') curSheet = null; } });
    curSheet = { key: 'favs', close: m.close };
    const box = m.el.querySelector('.fav-body');
    const bind = () => {
      box.innerHTML = draw();
      $$('[data-mv]', box).forEach((b) => b.onclick = () => { const L0 = favList(k); const [i, d] = b.dataset.mv.split(':').map(Number); const j = i + d; if (j < 0 || j >= L0.length) return; [L0[i], L0[j]] = [L0[j], L0[i]]; save(); bind(); const nb = $(`[data-mv="${j}:${d}"]`, box) || $(`[data-mv="${j}:${-d}"]`, box); if (nb) nb.focus(); });
      $$('[data-del]', box).forEach((b) => b.onclick = () => { favList(k).splice(+b.dataset.del, 1); save(); toast(t('favRemoved')); $$(`[data-favs="${k}"] small`).forEach((x) => { x.textContent = favList(k).length || ''; }); bind(); });
      $$('[data-open]', box).forEach((b) => b.onclick = () => {
        const f = favList(k)[+b.dataset.open]; m.close();
        if (k === 'sc') { openScale(f.root, f.id, f.tun && f.tun === tuningKey() && f.pos != null ? { pos: f.pos, sys: f.sys || 'all' } : null); return; }
        if (f.sim) { // acorde armado en el Simulador: vuelve al Simulador con su forma
          S.chord.mode = 'sim';
          if (f.frets.length === nStrings()) { S.chord.sim = { frets: f.frets.slice(), alt: 0 }; if (f.tun !== tuningKey()) setTimeout(() => toast(t('sim.otherTuning')), 300); } else setTimeout(() => toast(t('sim.otherStrings')), 300);
          save(); teardown(); if (S.tab === 'chords') VIEWS.chords(); else go('chords'); return;
        }
        Object.assign(S.chord, { root: f.root, type: f.type, bass: f.bass, mode: 'ref', cat: 'all' });
        if (f.frets) { if (f.tun === tuningKey()) favPending = f.frets.join(','); else setTimeout(() => toast(t('favOtherTuning')), 300); }
        save(); teardown(); if (S.tab === 'chords') VIEWS.chords(); else go('chords');
      });
      const pk = $('[data-pick]', box); if (pk) pk.onclick = () => { m.close(); setTimeout(() => openSheet('pick'), 220); };
    };
    bind();
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-favs]'); if (b) { e.preventDefault(); openFavs(b.dataset.favs); } });



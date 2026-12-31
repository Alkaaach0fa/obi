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


  /* =========================== Escalas =========================== */
  const ZONES = [['z0', 0, 4], ['z3', 3, 7], ['z5', 5, 9], ['z7', 7, 11], ['z9', 9, 13], ['z12', 12, 16], ['z15', 15, 19], ['z19', 19, 24]];

  function scaleMarks(rootPc, sc, view) {
    const sp = M.spellBest(rootPc, sc.iv);
    const tun = tuning();
    const marks = [];
    tun.forEach((open, i) => {
      for (let f = 0; f <= S.frets; f++) {
        const rel = M.mod12(open + f - rootPc);
        const k = sc.iv.indexOf(rel);
        if (k < 0) continue;
        const name = M.show(sp.notes[k]);
        const label = view === 'degrees' ? String(k + 1) : view === 'intervals' ? M.INTERVALS[rel] : view === 'none' ? '' : name;
        marks.push({ s: i + 1, f, m: open + f, pc: M.mod12(open + f), kind: rel === 0 ? 'root' : 'note', label, name, deg: k });
      }
    });
    return { marks, sp };
  }
  // Posiciones según el sistema elegido: zonas, CAGED o 3NPS
  function scalePositions(sys, rootPc, sc) {
    const tun = tuning();
    if (sys === 'zones') {
      return ZONES.filter((z) => z[1] < S.frets).map(([id, a, b]) => {
        const bb = Math.min(b, S.frets); const cells = [];
        tun.forEach((o, i) => { for (let f = a; f <= bb; f++) if (sc.iv.includes(M.mod12(o + f - rootPc))) cells.push({ s: i + 1, f, m: o + f }); });
        return { id, label: t('fretsRange', { a, b: bb }), cells, a, b: bb };
      });
    }
    if (sys === 'caged') {
      if (isBass()) return null;
      const ps = TH.cagedPositions(tun, rootPc, sc.iv, S.frets);
      return ps && ps.map((p) => ({ ...p, label: `${p.shape} · ${t('fretsRange', { a: p.a, b: p.b })}` }));
    }
    if (sys === '3nps') {
      return TH.npsPositions(tun, rootPc, sc.iv, S.frets).map((p, i) => ({ ...p, label: `${t('posN', { n: i + 1 })} (${t('fromDeg', { d: p.deg + 1 })}) · ${t('fretsRange', { a: p.a, b: p.b })}` }));
    }
    return [];
  }

  // Buscador: nombres (ES/EN y alias), tónica + nombre, notas (C D Eb…), grados (1 b3 5…) o pasos (T S T / W H W / 2 1 2)
  const DEG_SEMI = { 1: 0, b2: 1, 2: 2, '#2': 3, b3: 3, 3: 4, 4: 5, '#4': 6, b5: 6, 5: 7, '#5': 8, b6: 8, 6: 9, bb7: 9, b7: 10, 7: 11, b9: 1, 9: 2, '#9': 3, 11: 5, '#11': 6, b13: 8, 13: 9 };
  function searchScales(q) {
    const raw = q.trim();
    if (!raw) return [];
    const toks = raw.replace(/[,;]/g, ' ').split(/\s+/).filter(Boolean);
    const all = Object.values(M.SCALES);
    const setKey = (arr) => [...new Set(arr.map(M.mod12))].sort((a, b) => a - b).join(',');
    const out = [];
    // 1) notas
    const notes = toks.map(M.parseNote);
    if (toks.length >= 3 && notes.every(Boolean)) {
      const pcs = notes.map(M.pc);
      const qk = setKey(pcs);
      const qs = new Set(pcs);
      for (let r = 0; r < 12; r++) {
        all.forEach((sc) => {
          const set = sc.iv.map((v) => M.mod12(v + r));
          const k = setKey(set);
          if (k === qk) out.push({ root: r, id: sc.id, kind: 'exact', score: r === pcs[0] ? 0 : 1 });
          else if ([...qs].every((x) => set.includes(x)) && set.length <= 9) out.push({ root: r, id: sc.id, kind: 'contains', score: 2 + set.length - qs.size + (r === pcs[0] ? 0 : 0.5) });
        });
      }
      return out.sort((a, b) => a.score - b.score).slice(0, 40);
    }
    // 2) grados
    const degs = toks.map((x) => x.replace('♭', 'b').replace('♯', '#'));
    if (toks.length >= 2 && degs.every((d) => d in DEG_SEMI)) {
      const qs = degs.map((d) => DEG_SEMI[d]);
      const qk = setKey([0, ...qs]);
      all.forEach((sc) => {
        const k = setKey(sc.iv);
        if (k === qk) out.push({ root: null, id: sc.id, kind: 'exact', score: 0 });
        else if (qs.every((v) => sc.iv.includes(v))) out.push({ root: null, id: sc.id, kind: 'contains', score: 1 + sc.iv.length });
      });
      return out.sort((a, b) => a.score - b.score).slice(0, 40);
    }
    // 3) pasos
    const STEP = { t: 2, w: 2, s: 1, h: 1, 't½': 3, 'w½': 3, '2t': 4, '2w': 4 };
    let steps = toks.flatMap((x) => (/^[tswh]{3,}$/i.test(x) ? x.split('') : [x])).map((x) => norm(x).replace('-', ''));
    steps = steps.filter((x) => x !== '–' && x !== '');
    if (steps.length >= 3 && steps.every((x) => x in STEP || /^[1-4]$/.test(x))) {
      const vals = steps.map((x) => STEP[x] ?? +x);
      const iv = [0]; vals.forEach((v) => iv.push(iv[iv.length - 1] + v));
      if (iv[iv.length - 1] === 12) iv.pop();
      const qk = setKey(iv);
      all.forEach((sc) => {
        if (setKey(sc.iv) === qk) out.push({ root: null, id: sc.id, kind: 'exact', score: 0 });
        else if (sc.iv.slice(0, iv.length).join() === iv.join()) out.push({ root: null, id: sc.id, kind: 'contains', score: 1 });
      });
      if (out.length) return out.sort((a, b) => a.score - b.score).slice(0, 40);
    }
    // 4) texto (con tónica opcional: "Mi frigio", "C# dorian")
    let root = null;
    let words = toks.slice();
    if (words.length > 1) {
      const first = M.parseNote(words[0]); const last = M.parseNote(words[words.length - 1]);
      if (first) { root = M.pc(first); words = words.slice(1); } else if (last) { root = M.pc(last); words = words.slice(0, -1); }
    } else if (words.length === 1 && M.parseNote(words[0]) && words[0].length <= 3) {
      root = M.pc(M.parseNote(words[0])); words = [];
    }
    const ws = words.map(norm).filter((w) => !['escala', 'scale', 'de', 'en', 'in', 'modo', 'mode'].includes(w));
    all.forEach((sc) => {
      const sty = sc.styles.map((k) => `${M.styleName(k, 'es')} ${M.styleName(k, 'en')}`).join(' ');
      const hay = norm(`${sc.es} ${sc.en} ${sc.alias} ${sty} ${M.groupName(sc.group, 'es')} ${M.groupName(sc.group, 'en')}`);
      if (ws.length && !ws.every((w) => hay.includes(w))) return;
      const nm = norm(S.lang === 'en' ? sc.en : sc.es);
      // un estilo ("metal", "jazz"): primero las escalas donde ese estilo es el uso principal
      const si = ws.length ? sc.styles.findIndex((k) => norm(M.styleName(k, 'es')).startsWith(ws[0]) || norm(M.styleName(k, 'en')).startsWith(ws[0])) : -1;
      const ci = COMMON_SCALES.indexOf(sc.id); // en un estilo, las escalas de uso común van primero
      const score = ws.length ? (nm.startsWith(ws[0]) ? 0 : si >= 0 ? 1 + si * 0.3 + (ci >= 0 ? ci * 0.01 - 1 : 0) : nm.includes(ws[0]) ? 2 : 3) : 4;
      out.push({ root, id: sc.id, kind: 'name', score, style: si >= 0 });
    });
    return out.sort((a, b) => a.score - b.score).slice(0, 60);
  }

  // Detector: escalas que contienen todas las notas marcadas. Primero las de uso común, luego el resto.
  const COMMON_SCALES = ['ionian', 'aeolian', 'pmin', 'pmaj', 'dorian', 'mixolydian', 'harmonicMinor', 'blues', 'melodicMinor', 'phrygian', 'lydian', 'bluesM', 'phrygianDom', 'locrian'];
  function detectScales(pcs, bassPc, all) {
    const out = [];
    Object.entries(M.SCALES).forEach(([id, sc]) => {
      const ci = COMMON_SCALES.indexOf(id);
      if (!all && ci < 0) return;
      if (id === 'chromatic') return;
      for (let r = 0; r < 12; r++) {
        const set = new Set(sc.iv.map((v) => M.mod12(r + v)));
        if (!pcs.every((p) => set.has(p))) continue;
        const exact = set.size === pcs.length;
        const score = (ci >= 0 ? ci : 40) * 2.5 + (set.size - pcs.length) * 3 + (r === bassPc ? -6 : 0) + (exact ? -8 : 0);
        out.push({ id, root: r, common: ci >= 0, exact, score });
      }
    });
    return out.sort((a, b) => a.score - b.score);
  }

  VIEWS.scales = () => {
    const sc0 = S.scale;
    const det = { on: false, picks: [] };
    const VIEWS_OPTS = [['notes', t('viewNotes')], ['intervals', t('ui.intervalos')], ['degrees', t('ui.grados')], ['none', t('ui.puntos')]];
    view.innerHTML = `
      <header class="page-head compact row"><h1>${t('scalesTitle')}</h1><span class="top-spacer"></span>${headTools('scales', 'sc')}</header>
      <button class="picker" data-open-sheet="pick" aria-haspopup="dialog" id="sc-picker"><span class="pk-lbl">${t('scale')} · ${Object.keys(M.SCALES).length} ${t('ui.escalas')}</span><b id="sc-pk-name"></b><small id="sc-pk-notes"></small><span class="caret" aria-hidden="true">▾</span></button>
      <div class="ctx-row">${instrumentBar()}</div>
      <div class="ctx-row"><span class="ctx-lbl">${t('show')}</span><div id="sc-viewseg" class="grow">${seg(VIEWS_OPTS, ['degrees', 'intervals', 'none'].includes(sc0.view) ? sc0.view : 'notes', t('show'))}</div></div>
      <div class="toolbar" role="toolbar" aria-label="${t('scalesTitle')}">
        ${tbBtn('data-open-sheet="play" aria-haspopup="dialog"', '▶', t('ui.tocar'))}
        ${tbBtn('data-open-sheet="pos" aria-haspopup="dialog"', '◎', t('ui.posicion'))}
        ${tbBtn(`id="sc-det" aria-pressed="false" aria-label="${t('detector')}"`, '🔍', t('ui.detector'))}
        ${tbBtn(`id="sc-land" aria-label="${t('landscape')}"`, icon('expand', 18), t('ui.horizontal'))}
        ${tbBtn('data-open-sheet="more" aria-haspopup="dialog" aria-label="' + t('ui.masOpciones') + '"', '⋯', t('ui.mas'))}
      </div>
      <div class="pager" id="sc-pager" hidden><button class="icon-btn" id="pg-prev" aria-label="${t('ui.posicionAnterior')}">‹</button><span id="pg-lbl" aria-live="polite"></span><button class="icon-btn" id="pg-next" aria-label="${t('ui.posicionSiguiente')}">›</button></div>
      <p class="muted small" id="sc-hint">${t('tapHint')}</p>
      <div class="board-scroll" id="sc-board" tabindex="0" aria-label="${t('scalesTitle')}"></div>
      <p class="legend small" id="sc-legend"></p>
      <section class="card det" id="sc-detbox" hidden aria-live="polite"></section>
      <section class="card info" id="sc-info" aria-live="polite"></section>
      ${sheetSrc('pick', t('ui.elegirEscala'), `
        <div class="search" role="search">
          <label for="sc-q" class="sr-only">${t('searchLabel')}</label>
          <span class="search-ic">${icon('search', 20)}</span>
          <input id="sc-q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(t('searchPh'))}" aria-describedby="sc-q-help" aria-controls="sc-res">
          <span id="sc-q-help" class="sr-only">${esc(t('searchPh'))}</span>
          <ul id="sc-res" class="results" role="listbox" aria-label="${t('searchLabel')}" hidden></ul>
        </div>
        <h3 class="lbl">${t('ui2.byStyle')}</h3>
        <div class="chips sty-chips" role="group" aria-label="${t('ui2.byStyle')}">${Object.keys(M.STYLES).map((k) => `<button class="chip" data-sty="${k}">${esc(M.styleName(k, S.lang))}</button>`).join('')}</div>
        <h3 class="lbl">${t('root')}</h3><div id="sc-roots">${rootGrid(sc0.root, t('root'))}</div>
        <label class="field"><span>${t('scale')}</span><select id="sc-sel">${M.SCALE_GROUPS.map((g) => `<optgroup label="${esc(S.lang === 'en' ? g.en : g.es)}">${g.list.map(([id, es, en]) => `<option value="${id}" ${id === sc0.id ? 'selected' : ''}>${esc(S.lang === 'en' ? en : es)}</option>`).join('')}</optgroup>`).join('')}</select></label>
        <button class="btn primary big" data-close-sheet>${t('ui.listo')}</button>`)}
      ${sheetSrc('pos', t('ui.posicionYCapas'), `
        <label class="field"><span>${t('system')}</span><select id="sc-sys"><option value="all">${t('allNeck')}</option><option value="zones">${t('sysZones')}</option><option value="caged">CAGED</option><option value="3nps">${t('sys3nps')}</option></select></label>
        <label class="field"><span>${t('position')}</span><select id="sc-pos"></select></label>
        <p class="muted small" id="sc-sysmsg" role="status"></p>
        <label class="field check switch"><input type="checkbox" role="switch" id="sc-join" ${sc0.join ? 'checked' : ''}><span>${t('join.toggle')}</span></label>
        <div id="sc-route-box"><h3 class="lbl">${t('join.route')}</h3><div id="sc-route">${seg([['updown', t('join.updown')], ['diag', t('join.diag')]], sc0.route || 'updown', t('join.route'))}</div><p class="muted small" id="sc-route-hint"></p></div>
        <label class="field"><span>${t('overChord')}</span><select id="sc-over"></select></label>
        ${fretSelect('sc-frets')}`)}
      ${sheetSrc('play', t('ui.reproducir'), `
        <div class="pc-row">
          <div class="bpm-box"><button class="icon-btn" data-b="-5" aria-label="−5 ${t('bpm')}">−</button><output class="bpm-val" id="sc-bpm" aria-label="${t('bpmLabel')}"><b>${S.metro.bpm}</b><span>${t('bpm')}</span></output><button class="icon-btn" data-b="5" aria-label="+5 ${t('bpm')}">+</button></div>
          <button class="play-btn" id="sc-play" aria-pressed="false" aria-label="${t('playScale')}"><span aria-hidden="true">▶</span></button>
        </div>
        <label class="field"><span>${t('playMode')}</span><select id="sc-dir"><option value="up">${t('dirUp')}</option><option value="down">${t('dirDown')}</option><option value="updown">${t('dirUpDown')}</option><option value="arp">${t('dirArp')}</option></select></label>
        <div class="chips"><button class="chip" id="sc-loop" aria-pressed="${!!sc0.loop}">🔁 ${t('loop')}</button><button class="chip${A.Metro.running ? ' on' : ''}" id="sc-metro" aria-pressed="${A.Metro.running}">🥁 ${t('freeMetro')}</button><button class="chip${A.droneOn ? ' on' : ''}" id="sc-drone" aria-pressed="${A.droneOn}">🎵 ${t('drone')}</button></div>`)}
      ${sheetSrc('more', t('ui.masOpciones'), `
        <div class="menu-list">
          <button class="menu-item" id="sc-hf">🎼 <span>${t('ui.verCampoArmonico')}</span></button>
          <button class="menu-item" id="sc-share">📤 <span>${t('shareImg')}</span></button>
          <button class="menu-item" id="sc-copy">📋 <span>${t('copyText')}</span></button>
          <button class="menu-item" data-go-int>🎯 <span>${t('ui.intervalosConsultaYPractica')}</span></button>
        </div>
        <div id="sc-list"></div>`)}`;
    $('#sc-sys').value = sc0.sys;
    $('#sc-dir').value = sc0.dir;
    let current = null;
    const fillPos = (positions) => {
      const sel = $('#sc-pos');
      sel.innerHTML = `<option value="-1">${t('allPositions')}</option>${(positions || []).map((p, i) => `<option value="${i}">${esc(p.label)}</option>`).join('')}`;
      sel.disabled = !positions || !positions.length;
      if (sc0.pos >= (positions || []).length) sc0.pos = positions && positions.length ? 0 : -1;
      sel.value = String(positions && positions.length ? sc0.pos : -1);
    };
    const fillOver = (sc, sp) => {
      const sel = $('#sc-over');
      const chords = sc.id === 'bluesMin9' ? [] : TH.diatonicChords(sc.iv);
      sel.innerHTML = `<option value="none">${t('overNone')}</option>${chords.map((c) => `<option value="${c.d}">${c.rom} · ${esc(M.show(sp.notes[c.d]))}${esc(c.sym.replace('maj7', 'maj7').replace('°7', '°7'))}</option>`).join('')}`;
      sel.disabled = !chords.length;
      sel.value = chords.length && sc0.over !== 'none' && chords[+sc0.over] ? String(sc0.over) : 'none';
      return chords;
    };
    const draw = () => {
      const sc = M.SCALES[sc0.id] || M.SCALES.pmin;
      const { marks, sp } = scaleMarks(sc0.root, sc, sc0.view);
      const positions = scalePositions(sc0.sys, sc0.root, sc);
      const msg = $('#sc-sysmsg');
      msg.textContent = sc0.sys === 'caged' && !positions ? (isBass() ? t('cagedBass') : t('cagedNeedsStd')) : sc0.sys === '3nps' ? t('npsHint') : sc0.sys === 'caged' ? t('cagedHint') : '';
      fillPos(positions);
      const pos = positions && sc0.pos >= 0 ? positions[sc0.pos] : null;
      // 0.2.7: unir posiciones. Se muestran dos posiciones contiguas (la elegida y la siguiente; la última se une con la
      // anterior). Las notas que comparten son el "puente": ahí se cambia de una a otra sin saltos.
      const canJoin = !!(pos && positions.length > 1);
      const pair = canJoin && sc0.join ? (sc0.pos < positions.length - 1 ? [sc0.pos, sc0.pos + 1] : [sc0.pos - 1, sc0.pos]) : null;
      const joinA = pair ? positions[pair[0]] : null; const joinB = pair ? positions[pair[1]] : null;
      $('#sc-join').disabled = !canJoin; $('#sc-join').checked = !!sc0.join && canJoin;
      $('#sc-route-box').hidden = !pair;
      // nombre de cada posición: la forma en CAGED (Forma E), el número en las demás (Posición 2)
      const pName = (i) => (positions[i].shape ? t('join.shapeN', { s: positions[i].shape }) : t('join.posN', { n: i + 1 }));
      if (pair) $('#sc-route-hint').textContent = t(sc0.route === 'diag' ? 'join.diagHint' : 'join.updownHint', { a: pName(pair[0]), b: pName(pair[1]) });
      const chords = fillOver(sc, sp);
      const over = sc0.over !== 'none' && chords[+sc0.over] ? chords[+sc0.over] : null;
      const ta = over ? TH.targetAvoid(sc0.root, sc.iv, over) : null;
      if (pair) {
        const ka = new Set(joinA.cells.map((c) => `${c.s}-${c.f}`)); const kb = new Set(joinB.cells.map((c) => `${c.s}-${c.f}`));
        marks.forEach((m) => { const k = `${m.s}-${m.f}`; const a = ka.has(k); const b = kb.has(k); m.dim = !a && !b; m.cls = a && b ? 'jab' : a ? 'ja' : b ? 'jb' : ''; });
      } else if (pos) { const keys = new Set(pos.cells.map((c) => `${c.s}-${c.f}`)); marks.forEach((m) => { m.dim = !keys.has(`${m.s}-${m.f}`); }); }
      if (ta) marks.forEach((m) => { m.tgt = ta.tgt.includes(m.pc); m.avoid = ta.avoid.includes(m.pc); });
      current = { sc, marks, sp, pos, joinA, joinB };
      const name = `${M.scaleTitle(M.show(sp.root), sc, S.lang)}`;
      const use = TH.scaleUse(sc, S.lang);
      $('#sc-pk-name').textContent = name;
      $('#sc-pk-notes').textContent = sp.notes.map((n) => M.show(n)).join(' · ');
      $('#sc-info').innerHTML = `<h2 class="with-star"><span>${esc(name)}</span>${starBtn(favHasSc(sc0.root, sc0.id), 'id="sc-star"')}</h2><p class="muted">${esc(M.groupName(sc.group, S.lang))} · ${sc.iv.length} ${S.lang === 'en' ? 'notes' : 'notas'}</p>
        ${capoLine(M.pc(sp.root), (pc) => `${M.scaleTitle(M.show(M.spellBest(pc, sc.iv).root), sc, S.lang)}`)}
        ${sc.styles.length && S.show.styles !== false ? `<div class="sty-tags" aria-label="${t('ui2.styles')}">${sc.styles.map((k) => `<button class="sty-tag" data-sty-open="${k}" aria-label="${esc(`${t('ui2.searchStyle')}: ${M.styleName(k, S.lang)}`)}">${esc(M.styleName(k, S.lang))}</button>`).join('')}</div>` : ''}
        <ul class="notes-line" aria-label="${t('notes')}">${sc.iv.map((v, k) => `<li class="note-pill ${v === 0 ? 'is-root' : ''}"><b>${esc(M.show(sp.notes[k]))}</b><small>${M.INTERVALS[v]}</small></li>`).join('')}</ul>
        <p class="small">${t('formula')}: <b>${M.formula(sc.iv, S.lang)}</b></p>
        <div class="share-row"><button class="btn primary small" data-hf>🎼 ${t('ui.verCampoArmonico')}</button><button class="btn ghost small" id="sc-ivs">📐 ${t('ui.intervalos')}</button></div>
        ${use && S.show.use !== false ? `<details class="use-d"><summary>💡 ${t('ui.dondeSeUsa')}</summary><p class="use small"><span>${esc(use)}</span></p></details>` : ''}`;
      $$('[data-hf]', view).forEach((b) => { b.onclick = () => harmonicField(sc0.root, sc, sp); });
      $('#sc-ivs').onclick = () => scaleIntervals(sc, sp);
      $$('[data-sty-open]', view).forEach((b) => { b.onclick = () => styleSearch(b.dataset.styOpen); });
      $('#sc-star').onclick = () => { favToggle('sc', { root: sc0.root, id: sc0.id, pos: sc0.pos, sys: sc0.sys, tun: tuningKey() }, (a, b) => a.root === b.root && a.id === b.id); setStar($('#sc-star'), favHasSc(sc0.root, sc0.id)); };
      $('#sc-hf').onclick = () => { closeSheet(); harmonicField(sc0.root, sc, sp); };
      const pg = $('#sc-pager');
      pg.hidden = !positions || !positions.length;
      if (!pg.hidden) $('#pg-lbl').textContent = pair ? `${pName(pair[0])} → ${pName(pair[1])}` : pos ? pos.label : t('allPositions');
      if (!det.on) {
        const fb = board(marks, { what: name });
        $('#sc-board').innerHTML = fb.svg;
        $('#sc-board').dataset.tapmode = '';
        bindBoardTaps($('#sc-board'));
        if (pos) scrollToFret($('#sc-board'), pair ? Math.min(joinA.a, joinB.a) : pos.a)
        else if (S.lefty) scrollToFret($('#sc-board'), 0); // zurdo: el mástil abre por la cejuela (a la derecha)
      }
      $('#sc-legend').innerHTML = pair ? `<span class="lg-ja">● ${esc(pName(pair[0]))}</span> · <span class="lg-jb">● ${esc(pName(pair[1]))}</span> · <span class="lg-jab">◎ ${t('join.bridge')}</span>` : ta ? `<span class="lg-tgt">◎ ${t('legendTarget', { chord: esc(`${M.show(sp.notes[over.d])}${over.sym}`) })}</span> · <span class="lg-avoid">⊘ ${t('legendAvoid')}</span>` : '';
      $('#sc-list').innerHTML = positionsList(pos ? marks.filter((m) => !m.dim) : marks);
      $('#sc-share').onclick = () => SH.shareCard({ title: name, lines: [sp.notes.map((n) => M.show(n)).join(' · '), `${t('formula')}: ${M.formula(sc.iv, S.lang)}`, `${t('tuning')}: ${tuningText()}${pos ? ` · ${pos.label}` : ''}`], svg: $('#sc-board svg'), file: `OBI ${name}`, t });
      $('#sc-copy').onclick = () => SH.copyText(`${name}\n${t('notes')}: ${sp.notes.map((n) => M.show(n)).join(' ')}\n${t('degrees')}: ${sc.iv.map((v) => M.INTERVALS[v]).join(' ')}\n${t('formula')}: ${M.formula(sc.iv, S.lang)}\n${t('tuning')}: ${tuningText()}${pos ? `\n${t('position')}: ${pos.label}` : ''}${use ? `\n${use}` : ''}\n— OBI`, t);
      if (A.droneOn) A.droneStart(rootMidi());
      save();
    };
    const rootMidi = () => { const low = Math.min(...tuning()); let m = low; while (M.mod12(m) !== sc0.root) m++; return m; };
    bindRadios(view, '#sc-roots .root-btn', (btn) => { sc0.root = +btn.dataset.root; $$('#sc-roots .root-btn').forEach((x) => { x.classList.toggle('on', x === btn); x.setAttribute('aria-checked', x === btn); }); stopPlay(); draw(); });
    $('#sc-sel').onchange = (e) => { sc0.id = e.target.value; sc0.over = 'none'; stopPlay(); draw(); };
    bindRadios($('#sc-viewseg'), '[data-v]', (b) => { sc0.view = b.dataset.v; $$('#sc-viewseg [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); draw(); });
    const stepPos = (d) => { const n = $('#sc-pos').options.length - 1; if (n <= 0) return; let i = sc0.pos + d; if (i < -1) i = n - 1; if (i >= n) i = -1; sc0.pos = i; stopPlay(); draw(); live($('#pg-lbl').textContent); };
    $('#pg-prev').onclick = () => stepPos(-1);
    $('#pg-next').onclick = () => stepPos(1);
    $('#sc-sys').onchange = (e) => { sc0.sys = e.target.value; sc0.pos = e.target.value === 'all' ? -1 : 0; stopPlay(); draw(); };
    $('#sc-pos').onchange = (e) => { sc0.pos = +e.target.value; stopPlay(); draw(); };
    $('#sc-join').onchange = (e) => { sc0.join = e.target.checked; stopPlay(); draw(); live(sc0.join ? $('#pg-lbl').textContent : t('join.off')); };
    bindRadios($('#sc-route'), '[data-v]', (b) => { sc0.route = b.dataset.v; $$('#sc-route [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); stopPlay(); draw(); });
    $('#sc-over').onchange = (e) => { sc0.over = e.target.value; draw(); };
    $('#sc-dir').onchange = (e) => { sc0.dir = e.target.value; save(); };
    $('#sc-frets').onchange = (e) => { S.frets = +e.target.value; save(); stopPlay(); draw(); };
    bindInstrument(view, () => { teardown(); VIEWS.scales(); });

    // detector inverso: marca 3–6 notas en el mástil → escalas y acordes compatibles
    const detBtn = $('#sc-det'); const detBox = $('#sc-detbox');
    const drawDet = () => {
      const tun = tuning();
      const marks = det.picks.map((p) => { const m = tun[p.s - 1] + p.f; return { s: p.s, f: p.f, kind: 'note', label: M.show(M.nameOf(m)) }; });
      $('#sc-board').innerHTML = board(marks, { what: t('detector') }).svg;
      $('#sc-board').dataset.tapmode = 'pick';
      $$('#sc-board .fb-hit').forEach((h) => h.addEventListener('pointerdown', () => {
        const s = +h.dataset.s; const f = +h.dataset.f;
        const i = det.picks.findIndex((p) => p.s === s && p.f === f);
        if (i >= 0) det.picks.splice(i, 1); else if (det.picks.length < 6) { det.picks.push({ s, f }); A.playMidi(tun[s - 1] + f, { dur: 1 }); } else toast(t('detMax'));
        drawDet();
      }));
      const pcs = [...new Set(det.picks.map((p) => M.mod12(tun[p.s - 1] + p.f)))];
      const need = 3;
      const status = pcs.length >= need ? t('ui2.detMarked', { n: pcs.length }) : t('ui2.detMarkedOf', { n: pcs.length, need });
      let html = `<h2>🔍 ${t('detector')}</h2>
        <p class="det-status ${pcs.length >= need ? 'ok' : ''}" role="status"><span class="det-count">${status}</span>${pcs.length < need ? ` <span class="muted small">${t('ui2.detMarkMore', { n: need - pcs.length })}</span>` : ''}</p>
        <p><b>${pcs.length ? pcs.map((p) => M.show(M.nameOf(p))).join(' · ') : '—'}</b> <button class="btn ghost small" id="det-clear" ${det.picks.length ? '' : 'disabled'}>${t('clear')}</button> <button class="btn ghost small" id="det-play" ${det.picks.length ? '' : 'disabled'}>🔊 ${t('play')}</button></p>`;
      if (pcs.length >= need) {
        const all = S.scale.detAll === true;
        const bassPc = M.mod12(Math.min(...det.picks.map((p) => tun[p.s - 1] + p.f)));
        const scs = detectScales(pcs, bassPc, all).slice(0, all ? 16 : 10);
        const chs = TH.detectChords(pcs).slice(0, 10);
        const chordTones = (c) => { const ct = M.CHORD_TYPES.find((x) => x[0] === c.type); return ct ? new Set(ct[3].map((v) => M.mod12(c.root + v))).size : pcs.length; };
        html += `<div class="det-head"><h3>${t('detScales')}</h3>${seg([['common', t('ui.masComunes')], ['all', t('ui.todas')]], all ? 'all' : 'common', t('ui.filtroDeEscalas'))}</div>
          <div class="res-chips">${scs.map((r, i) => { const sc = M.SCALES[r.id]; return `<button class="chip res" data-sc="${i}" aria-label="${esc(`${M.scaleTitle(M.show(M.spellBest(r.root, sc.iv).root), sc, S.lang)}: ${sc.iv.length} ${t('ui.notas')}, ${pcs.length}/${pcs.length} ${t('ui.coinciden')}`)}">${r.common ? '<span class="star" aria-hidden="true">★</span> ' : ''}${esc(M.scaleTitle(M.show(M.spellBest(r.root, sc.iv).root), sc, S.lang))}<small>${sc.iv.length} ${t('ui.notas')} · ${pcs.length}/${pcs.length} ✓${r.exact ? ` · ${t('ui.exacta')}` : ''}</small></button>`; }).join('') || `<span class="muted small">${t('noResults')}</span>`}</div>
          <h3>${t('detChords')}</h3><div class="res-chips">${chs.map((c, i) => { const n = chordTones(c); const hit = pcs.filter((p) => { const ct = M.CHORD_TYPES.find((x) => x[0] === c.type); return ct && ct[3].some((v) => M.mod12(c.root + v) === p); }).length; return `<button class="chip res" data-ch="${i}">${esc(chordLabel(c.root, c.type))}<small>${n} ${t('ui.notas')} · ${hit}/${pcs.length} ✓${c.kind === 'exact' ? ` · ${t('ui.exacto')}` : ''}</small></button>`; }).join('') || `<span class="muted small">${t('noResults')}</span>`}</div>`;
        detBox.innerHTML = html;
        bindRadios($('.det-head', detBox), '[data-v]', (b) => { S.scale.detAll = b.dataset.v === 'all'; save(); drawDet(); $(`.det-head [data-v="${b.dataset.v}"]`, detBox).focus(); });
        // al tocar una tarjeta se sale del detector y se carga la escala / el acorde en el mástil
        $$('[data-sc]', detBox).forEach((b) => b.onclick = () => { const r = scs[+b.dataset.sc]; det.on = false; det.picks = []; sc0.id = r.id; sc0.root = r.root; sc0.over = 'none'; sc0.pos = -1; sc0.sys = 'all'; save(); teardown(); VIEWS.scales(); live(`${M.scaleTitle(M.show(M.nameOf(r.root)), M.SCALES[r.id], S.lang)}`); });
        $$('[data-ch]', detBox).forEach((b) => b.onclick = () => { const c = chs[+b.dataset.ch]; det.on = false; det.picks = []; S.chord.root = c.root; S.chord.type = c.type; S.chord.bass = 'root'; S.chord.cat = 'all'; save(); go('chords'); });
      } else {
        detBox.innerHTML = html;
      }
      const clr = $('#det-clear', detBox); if (clr) clr.onclick = () => { det.picks = []; drawDet(); };
      const pl = $('#det-play', detBox); if (pl) pl.onclick = () => A.strum(det.picks.map((p) => tun[p.s - 1] + p.f).sort((x, y) => x - y), { spread: 0.12 });
    };
    detBtn.onclick = () => {
      det.on = !det.on;
      detBtn.setAttribute('aria-pressed', det.on); detBtn.classList.toggle('on', det.on);
      detBox.hidden = !det.on;
      $('#sc-hint').textContent = det.on ? t('detTapHint') : t('tapHint');
      stopPlay();
      if (det.on) drawDet(); else draw();
    };

    // buscador
    const q = $('#sc-q'); const res = $('#sc-res');
    let results = [];
    const showResults = () => {
      results = searchScales(q.value);
      if (!q.value.trim()) { res.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
      res.hidden = false; q.setAttribute('aria-expanded', 'true');
      res.innerHTML = results.length ? results.map((r, i) => {
        const sc = M.SCALES[r.id];
        const rp = r.root == null ? sc0.root : r.root;
        const rn = M.spellBest(rp, sc.iv).root;
        const tag = r.kind === 'exact' ? t('resExact') : r.kind === 'contains' ? t('resContains') : esc(M.groupName(sc.group, S.lang));
        return `<li role="option" id="opt-${i}" tabindex="-1" data-i="${i}" aria-selected="false"><b>${r.root == null && r.kind !== 'name' ? esc(M.scaleName(sc, S.lang)) : esc(M.scaleTitle(M.show(rn), sc, S.lang))}</b><small>${tag} · ${M.formula(sc.iv, S.lang)}</small><small class="sty-line">${esc(sc.styles.map((k) => M.styleName(k, S.lang)).join(' · '))}</small></li>`;
      }).join('') : `<li class="empty">${t('noResults')}</li>`;
    };
    const pickResult = (i) => {
      const r = results[i]; if (!r) return;
      sc0.id = r.id; if (r.root != null) sc0.root = r.root; sc0.over = 'none';
      q.value = ''; res.hidden = true;
      closeSheet(); stopPlay(); teardown(); VIEWS.scales();
      live(`${M.scaleTitle(M.show(M.spellBest(sc0.root, M.SCALES[sc0.id].iv).root), M.SCALES[sc0.id], S.lang)}`);
    };
    const styleSearch = (k) => {
      if (!$('#sc-q').closest('.sheet')) openSheet('pick');
      q.value = M.styleName(k, S.lang); active = -1; showResults();
      setTimeout(() => q.focus({ preventScroll: true }), 0);
    };
    $$('[data-sty]', view).forEach((b) => { b.onclick = () => styleSearch(b.dataset.sty); });
    let active = -1;
    q.addEventListener('input', () => { active = -1; showResults(); });
    q.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!results.length) return;
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
        $$('[role=option]', res).forEach((o, i) => o.setAttribute('aria-selected', i === active));
        q.setAttribute('aria-activedescendant', `opt-${active}`);
        $(`#opt-${active}`).scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') { e.preventDefault(); pickResult(active >= 0 ? active : 0); } else if (e.key === 'Escape') { q.value = ''; res.hidden = true; }
    });
    res.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) pickResult(+li.dataset.i); });

    // reproducción: ascendente, descendente, ida y vuelta o arpegio; por posición y en bucle
    let bpm = S.metro.bpm;
    const playBtn = $('#sc-play');
    function stopPlay() { A.Seq.stop(); playBtn.setAttribute('aria-pressed', 'false'); playBtn.classList.remove('on'); playBtn.firstElementChild.textContent = '▶'; $$('#sc-board .mk.on').forEach((m) => m.classList.remove('on')); Wake.update(); }
    // recorrido de dos posiciones unidas: "Subir en una y bajar en la otra" o "Diagonal" (sube cambiando de posición en el puente)
    function joinPath() {
      const { joinA: A1, joinB: B1 } = current;
      const uniq = (cells) => { const seen = new Set(); return cells.slice().sort((x, y) => x.m - y.m).filter((c) => (seen.has(c.m) ? false : seen.add(c.m))); };
      const ua = uniq(A1.cells); const ub = uniq(B1.cells);
      if (sc0.route !== 'diag') return [...ua, ...ub.slice().reverse()];
      // diagonal: del grave de la primera al agudo de la segunda; cambia de posición en la nota puente del medio
      const shared = ua.filter((c) => ub.some((d) => d.m === c.m)).map((c) => c.m);
      const pivot = shared.length ? shared[Math.floor(shared.length / 2)] : Infinity;
      const lo = Math.min(ua[0].m, ub[0].m); const hi = Math.max(ua[ua.length - 1].m, ub[ub.length - 1].m);
      const up = [];
      for (let m = lo; m <= hi; m++) { const a = ua.find((c) => c.m === m); const b = ub.find((c) => c.m === m); const pick = m < pivot ? (a || b) : (b || a); if (pick) up.push(pick); }
      return [...up, ...up.slice(0, -1).reverse()];
    }
    function scalePath() {
      const { sc, pos } = current;
      const tun = tuning();
      if (current.joinA && sc0.dir !== 'arp') return joinPath();
      let notes;
      if (pos) {
        const seen = new Set(); notes = [];
        pos.cells.slice().sort((x, y) => x.m - y.m).forEach((c) => { if (!seen.has(c.m)) { seen.add(c.m); notes.push({ s: c.s, f: c.f, m: c.m }); } });
      } else {
        const lo = 0; const hi = Math.min(S.frets, 5);
        const all = []; const seen = new Set();
        for (let s = tun.length; s >= 1; s--) for (let f = lo; f <= hi; f++) { const m = tun[s - 1] + f; if (sc.iv.includes(M.mod12(m - sc0.root)) && !seen.has(m)) { seen.add(m); all.push({ s, f, m }); } }
        all.sort((x, y) => x.m - y.m);
        const st = Math.max(0, all.findIndex((p) => M.mod12(p.m - sc0.root) === 0));
        notes = all.slice(st, st + sc.iv.length * 2 + 1);
      }
      if (sc0.dir === 'arp') {
        const want = sc.iv.length >= 7 ? [0, 2, 4, 6] : [0, 2, 4];
        const tones = new Set(want.map((k) => M.mod12(sc0.root + sc.iv[k % sc.iv.length])));
        notes = notes.filter((n) => tones.has(M.mod12(n.m)));
        return [...notes, ...notes.slice(0, -1).reverse()];
      }
      if (sc0.dir === 'up') return notes;
      if (sc0.dir === 'down') return notes.slice().reverse();
      return [...notes, ...notes.slice(0, -1).reverse()];
    }
    const loopBtn = $('#sc-loop');
    loopBtn.onclick = () => { sc0.loop = !sc0.loop; loopBtn.setAttribute('aria-pressed', sc0.loop); save(); };
    playBtn.onclick = tapGuard(() => {
      if (A.Seq.playing) { stopPlay(); return; }
      const path = scalePath();
      if (!path.length) return;
      playBtn.setAttribute('aria-pressed', 'true'); playBtn.classList.add('on'); playBtn.firstElementChild.textContent = '■';
      const run = (countIn) => {
        const svg = $('#sc-board svg');
        A.Seq.play(path.map((p) => p.m), bpm, {
          countIn,
          onStep: (i) => { $$('.mk.on', svg).forEach((m) => m.classList.remove('on')); const mk = svg.querySelector(`#${svg.dataset.id}-${path[i].s}-${path[i].f}`); if (mk) mk.classList.add('on'); },
          onEnd: () => { if (sc0.loop && playBtn.classList.contains('on')) run(0); else stopPlay(); },
        });
        Wake.update();
      };
      run(2);
    });
    $$('[data-b]', view).forEach((b) => b.onclick = () => {
      bpm = Math.max(30, Math.min(240, bpm + +b.dataset.b)); S.metro.bpm = bpm; save();
      $('#sc-bpm b').textContent = bpm; A.Metro.bpm = bpm; A.Metro.refresh();
    });
    // 0.2.4.9: los botones muestran siempre el estado real del sonido (un solo estado compartido) y no aceptan doble toque
    const syncPlayBtns = (st = A.playState()) => {
      [['#sc-metro', st.metro], ['#sc-drone', st.drone]].forEach(([sel, on]) => $$(sel).forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
      if (!st.seq && playBtn.classList.contains('on')) { playBtn.setAttribute('aria-pressed', 'false'); playBtn.classList.remove('on'); playBtn.firstElementChild.textContent = '▶'; $$('#sc-board .mk.on').forEach((m) => m.classList.remove('on')); }
    };
    cleanup.push(A.onState(syncPlayBtns));
    $('#sc-metro').onclick = tapGuard(() => {
      if (A.Metro.running) A.Metro.stop(); else { applyMetro({ ...S.metro, bpm, trainer: { on: false } }); A.Metro.start(); }
      syncPlayBtns(); Wake.update();
    });
    $('#sc-drone').onclick = tapGuard(() => {
      if (A.droneOn) A.droneStop(); else A.droneStart(rootMidi());
      syncPlayBtns();
    });
    $('#sc-land').onclick = () => landscape(() => current, `${M.scaleTitle(M.show(current.sp.root), current.sc, S.lang)}`);
    cleanup.push(stopPlay);
    draw();
  };

  /* ---------- Vista horizontal (ancho completo) ---------- */
  async function landscape(getCur, title) {
    const w = document.createElement('div');
    w.className = 'land';
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', `${t('landscape')}: ${title}`);
    w.innerHTML = `<div class="land-in"><div class="land-top"><b>${esc(title)}</b><button class="btn ghost small" data-x>${icon('close', 18)} ${t('exitLandscape')}</button></div><div class="land-board"></div></div>`;
    document.body.appendChild(w);
    const cur = getCur();
    $('.land-board', w).innerHTML = board(cur.marks, { what: title }).svg;
    bindBoardTaps(w);
    let locked = false;
    const fit = () => { w.classList.toggle('rot', window.innerHeight > window.innerWidth); };
    fit();
    window.addEventListener('resize', fit);
    locked = await Orient.landscape(w); fit();
    const close = async () => {
      window.removeEventListener('resize', fit);
      w.remove();
      Orient.release();
      const back = $('#sc-land') || $('#ch-land'); if (back) back.focus();
    };
    $('[data-x]', w).onclick = close;
    w.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    $('[data-x]', w).focus();
  }

  /* ---------- Campo armónico desde Escalas ---------- */
  const setKey12 = (arr) => [...new Set(arr.map(M.mod12))].sort((a, b) => a - b).join(',');
  function chordTypeFor(tones) {
    const k = setKey12(tones);
    const hit = M.CHORD_TYPES.find((ct) => ct[3].length === tones.length && setKey12(ct[3]) === k);
    return hit ? hit[0] : null;
  }
  // Intervalos de la escala: cada nota con su intervalo desde la tónica, sus semitonos y los pasos entre notas.
  // nombre del intervalo según cómo está escrita la nota (♯4 = 4.ª aumentada, ♭5 = 5.ª disminuida)
  const scIvName = (semi, n1, n2) => { const iv = M.intervalBetween(n1, n2, semi, 'up'); return iv && iv.q ? M.ivText(iv.num, iv.q, S.lang) : M.INTERVALS[semi]; };
  function scaleIntervals(sc, sp) {
    const name = `${M.scaleTitle(M.show(sp.root), sc, S.lang)}`;
    const steps = M.formula(sc.iv, S.lang).split(' – ');
    const rows = sc.iv.map((v, k) => `<tr><th scope="row"><b>${esc(M.show(sp.notes[k]))}</b></th><td><b>${M.INTERVALS[v]}</b></td><td>${esc(v === 0 ? t('ui2.ivRoot') : scIvName(v, sp.notes[0], sp.notes[k]))}</td><td class="num">${v}</td><td class="num">${esc(steps[k])}</td></tr>`).join('');
    const m = modal(`<h2 class="sheet-title">${t('ui2.scaleIvTitle')}</h2><p class="muted small">${esc(name)}</p>
      <table class="iv-table"><thead><tr><th scope="col">${t('notes')}</th><th scope="col">${t('ui2.ivDeg')}</th><th scope="col">${t('ui2.ivName')}</th><th scope="col">${t('ui2.ivSemi')}</th><th scope="col">${t('ui2.ivStep')}</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="small">${t('formula')}: <b>${M.formula(sc.iv, S.lang)}</b></p>
      <p class="muted small">${t('ui2.ivStepHint')}</p>
      <div class="share-row"><button class="btn ghost small" id="iv-play">🔊 ${t('playScale')}</button><button class="btn primary small" data-go-int>🎯 ${t('ui2.practiceIvs')}</button></div>`, { label: t('ui2.scaleIvTitle'), cls: 'sheet' });
    m.el.querySelector('#iv-play').onclick = () => { const base = 48 + M.pc(sp.root); A.Seq.play([...sc.iv, 12].map((v) => base + v), 100, { countIn: 0 }); };
    m.el.querySelector('[data-go-int]').addEventListener('click', () => m.close());
  }

  function harmonicField(rootPc, sc, sp) {
    const name = `${M.scaleTitle(M.show(sp.root), sc, S.lang)}`;
    const chords = sc.id === 'bluesMin9' ? [] : TH.diatonicChords(sc.iv); // la blues con 9.ª no es diatónica (♭5 y 5)
    const m = modal(`<h2 class="sheet-title">${t('ui.campoArmonico')}</h2><p class="muted small">${esc(name)} · ${esc(tuningName())}</p><div class="hf-seg"></div><div class="hf-list" role="list"></div>`, { label: t('ui.campoArmonico'), cls: 'sheet' });
    const list = m.el.querySelector('.hf-list');
    if (!chords.length) {
      m.el.querySelector('.hf-seg').remove();
      list.innerHTML = `<p class="note-card">${t('ui2.hfNeeds7', { n: sc.iv.length })}</p>`;
      return;
    }
    const draw = () => {
      const tet = S.scale.hf === 'tet';
      const segBox = m.el.querySelector('.hf-seg');
      segBox.innerHTML = seg([['tri', t('ui.triadas')], ['tet', t('ui.tetradas7A')]], tet ? 'tet' : 'tri', t('ui.tipoDeAcorde'));
      bindRadios(segBox, '[data-v]', (b) => { S.scale.hf = b.dataset.v; save(); draw(); $(`.hf-seg [data-v="${S.scale.hf}"]`, m.el).focus(); });
      const items = chords.map((c) => {
        const tones = tet ? c.tones : c.tones.slice(0, 3);
        const pcRoot = M.mod12(rootPc + c.rel);
        const type = chordTypeFor(tones);
        const names = tones.map((_, k) => M.show(sp.notes[(c.d + 2 * k) % 7]));
        // un solo cifrado para tríadas y tétradas (el mismo de la pantalla Acordes)
        const sym = type ? M.chordSymbol(type) : (tet ? c.sym : c.triSym);
        const romBase = c.rom.replace(/°\(𝄫3\)|\(♭5\)|[°+?]/g, '');
        const rom = sym ? `${romBase} ${sym}` : romBase;
        // sin cifrado común (p. ej. 3.ª disminuida y 5.ª disminuida): se muestran sus notas y no se abre en Acordes
        const title = type ? M.chordName(sp.notes[c.d], type) : `${M.show(sp.notes[c.d])}${sym || ''}${c.named ? '' : ` (${t('ui2.noCommonName')})`}`;
        return { c, tones, pcRoot, type, names, title, rom };
      });
      list.innerHTML = items.map((it, i) => `<div class="hf-item" role="listitem">
          <b class="hf-rom" aria-label="${t('ui.grado')} ${esc(it.rom)}">${esc(it.rom)}</b>
          <div class="hf-txt"><b>${esc(it.title)}</b><small>${esc(it.names.join(' · '))}</small></div>
          <button class="icon-btn" data-hp="${i}" aria-label="${t('play')} ${esc(it.title)}">🔊</button>
          <button class="btn small ${it.type ? 'primary' : 'ghost'}" data-ho="${i}" ${it.type ? '' : 'disabled'} aria-label="${t('ui.abrirEnAcordes')}: ${esc(it.title)}">${t('ui.abrirEnAcordes')}</button>
        </div>`).join('') + `<p class="muted small">${t('ui.seAbreConLaTonica')}</p>`;
      $$('[data-hp]', list).forEach((b) => b.onclick = () => {
        const it = items[+b.dataset.hp];
        const base = 48 + it.pcRoot;
        A.strum(it.tones.map((x) => base + x));
      });
      $$('[data-ho]', list).forEach((b) => b.onclick = () => {
        const it = items[+b.dataset.ho];
        if (!it.type) return;
        Object.assign(S.chord, { root: it.pcRoot, type: it.type, bass: 'root', cat: 'all', grp: null });
        save(); m.close(); go('chords');
        live(`${it.title}`);
      });
    };
    draw();
  }

  /* =========================== Acordes =========================== */
  const VOICING_CATS = [['all', 'vcAll'], ['open', 'vcOpen'], ['barre', 'vcBarre'], ['triad', 'vcTriad'], ['drop2', 'vcDrop2'], ['drop3', 'vcDrop3'], ['hendrix', 'vcHendrix']];
  // Nombres bien escritos de las notas del acorde
  function chordSpelling(rootPc, iv, type = S.chord.type) {
    const sp = M.spellChord(rootPc, iv, type);
    return { root: sp.root, names: sp.names, flat: sp.root.includes('b') || sp.root === 'F' };
  }

  /* ---------- Acordes: Consulta | Simulador (0.3.3: el Simulador reemplaza al Detector) ---------- */
  const chordModeSeg = () => `<div id="ch-mode">${seg([['ref', t('ui.consulta')], ['sim', t('sim.title')]], S.chord.mode === 'sim' ? 'sim' : 'ref', t('ui.modo'))}</div>`;
  const bindChordMode = () => bindRadios($('#ch-mode'), '[data-v]', (b) => { S.chord.mode = b.dataset.v; save(); teardown(); VIEWS.chords(); $(`#ch-mode [data-v="${S.chord.mode}"]`).focus(); });
  /* Nombres de un conjunto de notas: fundamental bien escrita, símbolo (el de OBI si es un tipo conocido; si no, el del motor),
     notas escritas por grado, bajo y palabras (dos líneas en castellano cuando cambian). */
  function simReadings(pcs, bassPc) {
    const known = M.identifyChord(pcs, bassPc).filter((x) => x.kind === 'exact');
    return CN.name(pcs, bassPc).slice(0, 4).map((c) => {
      const k = known.find((x) => x.root === c.root);
      const minorish = c.a.third === 'min' || c.a.fifth === 'dim';
      const rootName = k ? chordRootName(c.root, k.type) : chordRootName(c.root, minorish ? 'm' : 'maj');
      const noteOf = (x) => M.letterFor(rootName, CN.LETTER[c.roles[x]], c.root + x) || M.nameOf(c.root + x);
      const bassRel = M.mod12(c.bass - c.root);
      const bassName = noteOf(bassRel);
      let sym;
      if (k) sym = M.chordName(rootName, k.type);
      else { const raw = c.sym; sym = M.show(rootName) + (raw && M.prefs.minFmt === 'space' && /^m(?!aj)/.test(raw) ? ' ' : '') + raw; }
      const label = sym + (c.bass !== c.root ? `/${M.show(bassName)}` : '');
      const notes = c.rel.map((x) => ({ name: M.show(noteOf(x)), deg: CN.DEG_TXT[c.roles[x]], bass: x === bassRel }));
      const words = CN.words(c, { root: M.show(rootName), bass: M.show(bassName) }, S.lang);
      return { c, k, rootName, label, notes, words, inv: k ? M.CHORD_TYPES.find((x) => x[0] === k.type)[3].map((v) => M.mod12(c.root + v)).indexOf(c.bass) : -1 };
    });
  }
  function chordSimView() {
    const n = nStrings();
    let Sm = S.chord.sim;
    if (!Sm || !Array.isArray(Sm.frets) || Sm.frets.length !== n) Sm = S.chord.sim = { frets: Array(n).fill(-1), alt: 0 };
    const tun = tuning();
    view.innerHTML = `<header class="page-head compact row"><h1>${t('chordsTitle')}</h1><span class="top-spacer"></span>${headTools('chords', 'ch')}</header>
      ${chordModeSeg()}
      <div class="ctx-row">${instrumentBar()}</div>
      <section class="card sim-card">
        <p class="muted small">${t('sim.help')}</p>
        <div class="board-scroll" id="sim-board" tabindex="0"></div>
        <div class="row2 sim-acts"><button class="btn primary" id="sim-strum">🔊 ${t('sim.strum')}</button><button class="btn ghost" id="sim-arp">${t('sim.arp')}</button><button class="btn ghost" id="sim-clear">${t('clear')}</button></div>
      </section>
      <section class="card info" id="sim-res" aria-live="polite"></section>`;
    bindChordMode();
    bindInstrument(view, () => { save(); teardown(); VIEWS.chords(); });
    const played = () => Sm.frets.map((f, i) => (f >= 0 ? { s: i + 1, f, m: tun[i] + f } : null)).filter(Boolean);
    const shapeTxt = () => Sm.frets.slice().reverse().map((f) => (f < 0 ? 'x' : f)).join('-');
    // lectura actual (la misma que se muestra abajo), para escribir las notas del mástil igual que en el nombre
    const reading = () => {
      const ps = played(); const pcs = [...new Set(ps.map((p) => M.mod12(p.m)))];
      if (pcs.length < 2) return null;
      const rs = simReadings(pcs, M.mod12(Math.min(...ps.map((p) => p.m))));
      return rs[Math.min(Sm.alt || 0, rs.length - 1)] || null;
    };
    const drawBoard = () => {
      const marks = []; const rd = reading();
      const spelled = (m) => { if (rd) { const x = rd.c.rel.indexOf(M.mod12(m - rd.c.root)); if (x >= 0) return rd.notes[x].name; } return M.show(M.nameOf(m, flatTuning() || undefined)); };
      Sm.frets.forEach((f, i) => {
        if (f >= 0) marks.push({ s: i + 1, f, kind: 'note', label: spelled(tun[i] + f) });
        else marks.push({ s: i + 1, f: 0, kind: 'ghost', label: '×', dim: true });
      });
      $('#sim-board').innerHTML = M.fretboard(neckOpts({ from: 0, to: S.frets, marks, tappable: true, aria: t('sim.aria', { n }) })).svg;
      $$('#sim-board .fb-hit').forEach((h) => h.addEventListener('pointerdown', () => {
        const s = +h.dataset.s; const f = +h.dataset.f; const i = s - 1;
        if (Sm.frets[i] === f) Sm.frets[i] = -1; // tocar de nuevo la misma casilla apaga la cuerda
        else { Sm.frets[i] = f; A.playMidi(tun[i] + f, { dur: 1.1 }); }
        Sm.alt = 0; save(); drawBoard(); drawRes();
      }));
    };
    const drawRes = () => {
      const res = $('#sim-res'); const ps = played();
      $('#sim-strum').disabled = !ps.length; $('#sim-arp').disabled = !ps.length; $('#sim-clear').disabled = !ps.length;
      const pcs = [...new Set(ps.map((p) => M.mod12(p.m)))];
      const isPower = pcs.length === 2 && [5, 7].includes(M.mod12(pcs[1] - pcs[0]));
      if (pcs.length < 3 && !isPower) { res.innerHTML = `<p class="muted">${ps.length ? t('sim.need', { n: 3 - pcs.length }) : t('sim.empty')}</p>`; return; }
      const bassPc = M.mod12(Math.min(...ps.map((p) => p.m)));
      const reads = simReadings(pcs, bassPc);
      if (!reads.length) { res.innerHTML = `<p class="muted">${t('sim.noName')}</p>`; return; }
      const cur = reads[Math.min(Sm.alt || 0, reads.length - 1)];
      const fr = ps.map((p) => p.f).filter((f) => f > 0); const span = fr.length ? Math.max(...fr) - Math.min(...fr) + 1 : 0;
      const fav = { sim: true, frets: Sm.frets.slice(), tun: tuningKey(), inst: S.inst, name: cur.label, root: cur.c.root, type: cur.k ? cur.k.type : null };
      const sameSim = (a, b) => !!a.sim && !!b.sim && a.frets.join(',') === b.frets.join(',') && (a.tun || '') === (b.tun || '');
      const on = favList('ch').some((x) => sameSim(x, fav));
      res.innerHTML = `<div class="sim-head"><div><p class="pk-lbl">${t('ui.acorde')}</p><h2 class="sim-name">${esc(cur.label)}</h2></div>${starBtn(on, 'id="sim-star"')}</div>
        ${cur.words.map((w, i) => `<p class="sim-words${i ? ' alt' : ''}">${esc(w)}</p>`).join('')}
        ${capoLine(cur.c.root, (pc) => { const r2 = simReadings(pcs.map((p) => M.mod12(p + (S.capoView === 'real' ? -capoN() : capoN()))), M.mod12(bassPc + (S.capoView === 'real' ? -capoN() : capoN())))[Math.min(Sm.alt || 0, 3)]; return r2 ? r2.label : M.show(M.nameOf(pc)); })}
        <ul class="notes-line sim-notes">${cur.notes.map((x) => `<li class="note-pill ${x.deg === '1' ? 'is-root' : ''}"><b>${esc(x.name)}</b><small>${esc(x.deg)}${x.bass ? ` · ${t('ui.bajo')}` : ''}</small></li>`).join('')}</ul>
        <p class="small sim-shape">${t('sim.shape')}: <b>${shapeTxt()}</b>${span > 5 ? ` · <span class="warn-txt">${t('sim.wide', { n: span })}</span>` : ''}</p>
        ${reads.length > 1 ? `<p class="small">${t('ui.tambienPuedeLeerseComo')}:</p><div class="chip-row">${reads.map((r, i) => (i === (Sm.alt || 0) ? '' : `<button class="chip" data-salt="${i}">${esc(r.label)}</button>`)).join('')}</div>` : ''}
        ${cur.k ? `<div class="row2"><button class="btn ghost" id="sim-ref">${t('ui.verEnConsulta')} →</button></div>` : ''}`;
      $$('[data-salt]', res).forEach((b) => b.onclick = () => { Sm.alt = +b.dataset.salt; save(); drawBoard(); drawRes(); live($('.sim-name', res).textContent); });
      $('#sim-star').onclick = () => { favToggle('ch', fav, sameSim); drawRes(); };
      const ref = $('#sim-ref');
      if (ref) ref.onclick = () => {
        const bass = cur.c.bass === cur.c.root ? 'root' : cur.inv > 0 ? `i${cur.inv}` : cur.c.bass;
        Object.assign(S.chord, { root: cur.c.root, type: cur.k.type, bass, mode: 'ref', cat: 'all' });
        save(); teardown(); VIEWS.chords();
      };
    };
    $('#sim-strum').onclick = () => A.strum(played().map((p) => p.m).sort((a, b) => a - b));
    $('#sim-arp').onclick = () => { played().map((p) => p.m).sort((a, b) => a - b).forEach((m, i) => setTimeout(() => A.playMidi(m, { dur: 1.4 }), i * 230)); };
    $('#sim-clear').onclick = () => { Sm.frets = Array(n).fill(-1); Sm.alt = 0; save(); drawBoard(); drawRes(); };
    drawBoard(); drawRes();
    const fs = Sm.frets.filter((f) => f > 0);
    if (fs.length) scrollToFret($('#sim-board'), Math.min(...fs)); else if (S.lefty) scrollToFret($('#sim-board'), 0);
  }

  VIEWS.chords = () => {
    const c0 = S.chord;
    if (c0.mode === 'det') c0.mode = 'sim'; // el Detector pasó a ser el Simulador
    if (c0.mode === 'sim') return chordSimView();
    let selV = -1; let voicingList = [];
    // favorito: el acorde (sin posición) o la posición elegida con la afinación en que se guardó
    const chFav = (v) => ({ root: c0.root, type: c0.type, bass: c0.bass, frets: v ? v.frets.slice() : null, tun: v ? tuningKey() : null, inst: S.inst });
    const updVFav = () => {
      const b = $('#ch-vfav'); if (!b) return;
      const v = selV >= 0 ? voicingList[selV] : null; const on = favHasCh(chFav(v));
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      b.querySelector('.st').textContent = on ? '★' : '☆';
      b.querySelector('.tx').textContent = on ? t('favRemove') : v ? t('favSaveVoicing') : t('favSaveChord');
    };
    const GRP_SHORT = { tri: t('ui.triadas'), sev: t('ui.septimas'), ext: t('ui.extendidos'), alt: t('ui.alterados') };
    view.innerHTML = `
      <header class="page-head compact row"><h1>${t('chordsTitle')}</h1><span class="top-spacer"></span>${headTools('chords', 'ch')}</header>
      ${chordModeSeg()}
      <button class="picker" data-open-sheet="pick" aria-haspopup="dialog"><span class="pk-lbl">${t('ui.acorde')} · ${M.CHORD_TYPES.length} ${t('ui.tipos')}</span><b id="ch-pk-name"></b><small id="ch-pk-notes"></small><span class="caret" aria-hidden="true">▾</span></button>
      <div class="ctx-row">${instrumentBar()}</div>
      <div class="toolbar" role="toolbar" aria-label="${t('chordsTitle')}">
        ${tbBtn('id="ch-play"', '🔊', t('ui.tocar'))}
        ${tbBtn('data-open-sheet="scales" aria-haspopup="dialog"', '🎼', t('ui.escalas2'))}
        ${tbBtn('id="ch-share"', '📤', t('ui.compartir'))}
        ${tbBtn(`id="ch-land" aria-label="${t('landscape')}"`, icon('expand', 18), t('ui.horizontal'))}
        ${tbBtn('data-open-sheet="more" aria-haspopup="dialog" aria-label="' + t('ui.masOpciones') + '"', '⋯', t('ui.mas'))}
      </div>
      <section class="card info" id="ch-info" aria-live="polite"></section>
      <section class="card" id="ch-vbox">
        <h2>${t('voicings')}</h2>
        <div class="chip-scroll" role="radiogroup" aria-label="${t('voicings')}" id="ch-cats"></div>
        <p class="muted small" id="ch-vmsg"></p>
        <div class="dg-tools" id="ch-dgtools"><span class="ctx-lbl">${t('dg.size')}</span><div id="ch-dgsize">${seg([['1', t('dg.s1')], ['1.4', t('dg.s2')], ['1.8', t('dg.s3')]], String(S.dgSize || 1), t('dg.size'))}</div></div>
        <div class="vwrap"><div class="vgrid carousel" id="ch-vgrid" role="list" style="--dg:${S.dgSize || 1}"></div></div>
        <div class="vcount" id="ch-vcount" hidden><div class="vbar" aria-hidden="true"><i></i></div><span aria-live="polite"></span></div>
        <div class="fav-row"><button class="btn ghost small star-cta" id="ch-vfav" aria-pressed="false"><span class="st" aria-hidden="true">☆</span> <span class="tx"></span></button></div>
        <details class="dg-how"><summary>${t('dg.how')}</summary><ul class="small">${['dg.h1', 'dg.h2', 'dg.h3', 'dg.h4', 'dg.h5'].map((k) => `<li>${t(k)}</li>`).join('')}</ul></details>
      </section>
      <p class="muted small">${t('chordLegend')}</p>
      <div class="board-scroll" id="ch-board" tabindex="0"></div>
      ${sheetSrc('pick', t('ui.elegirAcorde'), `
        <h3 class="lbl">${t('root')}</h3><div id="ch-roots">${rootGrid(c0.root, t('root'))}</div>
        <h3 class="lbl">${t('chordType')}</h3>
        <div id="ch-grp">${seg(M.CHORD_GROUPS.map(([g]) => [g, GRP_SHORT[g]]), (M.CHORD_TYPES.find((x) => x[0] === c0.type) || M.CHORD_TYPES[1])[4], t('chordType'))}</div>
        <div class="res-chips" id="ch-types" role="radiogroup" aria-label="${t('chordType')}"></div>
        <label class="field"><span>${t('bassInv')}</span><select id="ch-bass"></select></label>
        <button class="btn primary big" data-close-sheet>${t('ui.listo')}</button>`)}
      ${sheetSrc('scales', t('compatScales'), '<section id="ch-scales"></section>')}
      ${sheetSrc('more', t('ui.masOpciones'), `
        <div class="menu-list">
          <button class="menu-item" id="ch-copy">📋 <span>${t('copyText')}</span></button>
          <button class="menu-item" data-go-int>🎯 <span>${t('ui.intervalosConsultaYPractica')}</span></button>
        </div>
        ${fretSelect('ch-frets')}
        <div id="ch-list"></div>`)}`;
    let grp = (M.CHORD_TYPES.find((x) => x[0] === c0.type) || M.CHORD_TYPES[1])[4];
    const drawTypes = () => {
      const box = $('#ch-types');
      box.innerHTML = M.CHORD_TYPES.filter((x) => x[4] === grp).map(([id, es, en]) => `<button class="chip ${id === c0.type ? 'on' : ''}" role="radio" aria-checked="${id === c0.type}" data-type="${id}">${esc(S.lang === 'en' ? en : es)}</button>`).join('');
      bindRadios(box, '[data-type]', (b) => { c0.type = b.dataset.type; selV = -1; drawTypes(); draw(); $(`#ch-types [data-type="${c0.type}"]`).focus(); });
    };
    bindRadios($('#ch-grp'), '[data-v]', (b) => { grp = b.dataset.v; $$('#ch-grp [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); drawTypes(); });
    drawTypes();
    const curType = () => M.CHORD_TYPES.find((x) => x[0] === c0.type) || M.CHORD_TYPES[1];
    const bassPcOf = (iv) => {
      if (c0.bass === 'root') return null;
      const inv = { i1: 1, i2: 2, i3: 3 }[c0.bass];
      if (inv) { const base = iv.filter((v) => v < 12); return base[inv] != null ? M.mod12(c0.root + base[inv]) : null; }
      return +c0.bass;
    };
    const fillBass = (iv, names) => {
      const base = iv.filter((v) => v < 12);
      const opts = [['root', t('invRoot')]];
      if (base.length >= 3) { opts.push(['i1', `${t('inv1')} (/${M.show(names[1])})`]); opts.push(['i2', `${t('inv2')} (/${M.show(names[2])})`]); }
      if (base.length >= 4) opts.push(['i3', `${t('inv3')} (/${M.show(names[3])})`]);
      const sel = $('#ch-bass');
      sel.innerHTML = opts.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('') + `<optgroup label="${t('slashBass')}">${M.SHARP.map((_, p) => `<option value="${p}">/${esc(rootLabel(p))}</option>`).join('')}</optgroup>`;
      if (!opts.some((o) => o[0] === c0.bass) && !/^\d+$/.test(String(c0.bass))) c0.bass = 'root';
      sel.value = String(c0.bass);
    };
    const draw = () => {
      const ty = curType();
      const iv = ty[3];
      const { root: rootName, names, flat } = chordSpelling(c0.root, iv, c0.type);
      fillBass(iv, names);
      const bassPc = bassPcOf(iv);
      const pcs = iv.map((v) => M.mod12(c0.root + v));
      const tun = tuning();
      const sym = M.chordSymbol(c0.type);
      const bassName = bassPc == null ? '' : M.show(pcs.includes(bassPc) ? names[pcs.indexOf(bassPc)] : M.nameOf(bassPc, flat));
      const title = `${M.chordName(rootName, c0.type)}${bassName ? `/${bassName}` : ''}`;
      // mástil: todas las notas del acorde (y la del bajo si es slash)
      const marks = [];
      tun.forEach((open, i) => {
        for (let f = 0; f <= S.frets; f++) {
          const pc = M.mod12(open + f);
          const k = pcs.indexOf(pc);
          if (k < 0) { if (bassPc === pc) marks.push({ s: i + 1, f, kind: 'alt', label: '/', name: bassName }); continue; }
          const v = iv[k];
          marks.push({ s: i + 1, f, kind: v === 0 ? 'root' : v >= 13 || (v === 2 && c0.type !== 'sus2') ? 'alt' : 'note', label: M.chordDegree(v, c0.type), name: M.show(names[k]) });
        }
      });
      const use = TH.chordUse(c0.type, S.lang);
      $('#ch-pk-name').textContent = `${title} · ${S.lang === 'en' ? ty[2] : ty[1]}`;
      $('#ch-pk-notes').textContent = names.map((n) => M.show(n)).join(' · ');
      $('#ch-info').innerHTML = `<h2>${esc(title)} <small class="muted">${esc(S.lang === 'en' ? ty[2] : ty[1])}</small></h2>${capoLine(c0.root, (pc) => chordLabel(pc, c0.type))}
        <ul class="notes-line">${iv.map((v, k) => `<li class="note-pill ${v === 0 ? 'is-root' : ''}"><b>${esc(M.show(names[k]))}</b><small>${M.chordDegree(v, c0.type)}</small></li>`).join('')}${bassName && !pcs.includes(bassPc) ? `<li class="note-pill"><b>${esc(bassName)}</b><small>${t('bassNote')}</small></li>` : ''}</ul>
        ${use ? `<details class="use-d"><summary>💡 ${t('ui.dondeSeUsa')}</summary><p class="use small"><span>${esc(use)}</span></p></details>` : ''}`;
      // voicings
      const cats = VOICING_CATS.filter(([id]) => id !== 'hendrix' || iv.includes(15));
      if (!cats.some(([id]) => id === c0.cat)) c0.cat = 'all';
      $('#ch-cats').innerHTML = cats.map(([id, k]) => `<button role="radio" aria-checked="${id === c0.cat}" data-v="${id}" class="chip ${id === c0.cat ? 'on' : ''}">${t(k)}</button>`).join('');
      bindRadios($('#ch-cats'), '[data-v]', (b) => { c0.cat = b.dataset.v; selV = -1; draw(); });
      // 0.3.2.1: tamaño de los diagramas (baja visión): agranda tarjeta, dibujo, dedos y rótulo del capotraste
      bindRadios($('#ch-dgsize'), '[data-v]', (b) => { S.dgSize = +b.dataset.v; save(); $('#ch-vgrid').style.setProperty('--dg', S.dgSize); $('#ch-vgrid').dispatchEvent(new Event('scroll')); live(b.textContent); });
      const vbox = $('#ch-vbox');
      if (isBass()) {
        vbox.querySelector('#ch-cats').hidden = true; $('#ch-dgtools').hidden = true;
        $('#ch-vmsg').textContent = t('bassArp');
        $('#ch-vgrid').innerHTML = '';
        voicingList = [];
        $('#ch-vcount').hidden = true;
      } else {
        vbox.querySelector('#ch-cats').hidden = false; $('#ch-dgtools').hidden = false;
        voicingList = TH.voicings(tun, c0.root, iv, { bassPc, cat: c0.cat, frets: S.frets, typeId: c0.type });
        if (favPending) { const k = voicingList.findIndex((v) => v.frets.join(',') === favPending); if (k >= 0) selV = k; favPending = null; }
        $('#ch-vmsg').textContent = voicingList.length ? t('vcHelp') : t('vcNone');
        $('#ch-vgrid').innerHTML = voicingList.map((v, i) => {
          const roots = v.frets.map((f, j) => (f >= 0 && M.mod12(tun[j] + f) === M.mod12(c0.root) ? j + 1 : 0)).filter(Boolean);
          const desc = v.frets.slice().reverse().map((f) => (f < 0 ? 'x' : f)).join('-');
          const INV = [t('ui.fundamental'), t('ui.n1AInv'), t('ui.n2AInv'), t('ui.n3AInv')];
          const invTxt = v.inv >= 0 ? INV[v.inv] : `/${M.show(M.nameOf(v.bassPc, flat))}`;
          const extra = `${invTxt}${v.barre ? ` · ${t('ui.cejilla')} ${v.barre.fret}` : ''}`;
          // 2.4.1: solo se dibujan de inmediato los primeros diagramas; el resto al acercarse al deslizar
          const dia = i < VC_EAGER ? M.chordDiagram(v.frets, v.labels, { lefty: S.lefty, title: desc, rootStrings: roots, fingers: v.fingers, barre: v.barre, capo: capoN(), capoLbl: t('capo.diag', { n: capoN() }) }) : '<span class="cd-ph" aria-hidden="true"></span>';
          const fv = favHasCh(chFav(v));
          return `<button class="vcard ${i === selV ? 'on' : ''}" role="listitem" data-vi="${i}" aria-pressed="${i === selV}" aria-label="${esc(title)}: ${desc}, ${esc(extra)}, ${i + 1} ${t('ui.de')} ${voicingList.length}${fv ? `, ${esc(t('fav'))}` : ''}">${fv ? '<span class="v-star" aria-hidden="true">★</span>' : ''}${dia}<small>${desc}</small><small class="v-extra">${esc(extra)}</small></button>`;
        }).join('');
        // indicador de scroll del carrusel: contador + barra de progreso
        const grid = $('#ch-vgrid'); const cnt = $('#ch-vcount');
        const updCount = () => {
          if (!voicingList.length) { cnt.hidden = true; return; }
          cnt.hidden = false;
          const cards = $$('.vcard', grid); const cw = cards[0] ? cards[0].offsetWidth + 8 : 140;
          const first = Math.min(voicingList.length, Math.round(grid.scrollLeft / cw) + 1);
          const vis = Math.max(1, Math.floor(grid.clientWidth / cw));
          const last = Math.min(voicingList.length, first + vis - 1);
          cnt.querySelector('span').textContent = `${first}${last > first ? `–${last}` : ''} / ${voicingList.length}`;
          const max = grid.scrollWidth - grid.clientWidth;
          cnt.querySelector('i').style.width = `${max > 0 ? Math.max(8, (grid.clientWidth / grid.scrollWidth) * 100) : 100}%`;
          cnt.querySelector('i').style.marginLeft = `${max > 0 ? (grid.scrollLeft / grid.scrollWidth) * 100 : 0}%`;
          grid.classList.toggle('more-r', grid.scrollLeft < max - 4); grid.classList.toggle('more-l', grid.scrollLeft > 4);
        };
        const fillLazy = () => {
          const lim = grid.scrollLeft + grid.clientWidth * 2.2;
          $$('.cd-ph', grid).forEach((ph) => {
            const b = ph.parentElement; if (b.offsetLeft > lim) return;
            const v = voicingList[+b.dataset.vi]; const desc = v.frets.slice().reverse().map((f) => (f < 0 ? 'x' : f)).join('-');
            const roots = v.frets.map((f, j) => (f >= 0 && M.mod12(tun[j] + f) === M.mod12(c0.root) ? j + 1 : 0)).filter(Boolean);
            ph.outerHTML = M.chordDiagram(v.frets, v.labels, { lefty: S.lefty, title: desc, rootStrings: roots, fingers: v.fingers, barre: v.barre, capo: capoN(), capoLbl: t('capo.diag', { n: capoN() }) });
          });
        };
        grid.onscroll = () => requestAnimationFrame(() => { updCount(); fillLazy(); });
        requestAnimationFrame(() => { updCount(); fillLazy(); });
        $$('.vcard', vbox).forEach((b) => b.onclick = () => {
          selV = +b.dataset.vi === selV ? -1 : +b.dataset.vi;
          const v = voicingList[+b.dataset.vi];
          A.strum(v.frets.map((f, j) => (f < 0 ? null : tun[j] + f)).filter((x) => x != null).sort((x, y) => x - y));
          drawBoard(); $$('.vcard', vbox).forEach((x) => { x.classList.toggle('on', +x.dataset.vi === selV); x.setAttribute('aria-pressed', +x.dataset.vi === selV); });
          updVFav();
        });
        if (selV >= 0) requestAnimationFrame(() => { const el = $(`.vcard[data-vi="${selV}"]`, vbox); if (el) grid.scrollLeft = Math.max(0, el.offsetLeft - 8); fillLazy(); });
      }
      const drawBoard = () => {
        let mk = marks;
        if (selV >= 0 && voicingList[selV]) { const v = voicingList[selV]; mk = marks.map((m) => ({ ...m, dim: v.frets[m.s - 1] !== m.f })); }
        $('#ch-board').innerHTML = board(mk, { what: title }).svg;
        bindBoardTaps($('#ch-board'));
        if (selV >= 0 && voicingList[selV]) { const fs = voicingList[selV].frets.filter((f) => f > 0); if (fs.length) scrollToFret($('#ch-board'), Math.min(...fs)); else if (S.lefty) scrollToFret($('#ch-board'), 0); } else if (S.lefty) scrollToFret($('#ch-board'), 0);
      };
      drawBoard();
      updVFav();
      $('#ch-vfav').onclick = () => {
        const v = selV >= 0 ? voicingList[selV] : null;
        favToggle('ch', chFav(v), sameCh); updVFav();
        if (v) { const card = $(`.vcard[data-vi="${selV}"]`); if (card) { const st = card.querySelector('.v-star'); if (favHasCh(chFav(v))) { if (!st) card.insertAdjacentHTML('afterbegin', '<span class="v-star" aria-hidden="true">★</span>'); } else if (st) st.remove(); } }
      };
      $('#ch-list').innerHTML = positionsList(marks);
      // escalas y modos compatibles
      const scs = TH.scalesForChord(c0.root, bassPc == null ? pcs : [...pcs, bassPc]);
      $('#ch-scales').innerHTML = `<p class="muted small">${t('compatHelp')}</p><div class="res-chips">${scs.map((r, i) => `<button class="chip res" data-sci="${i}">${esc(M.scaleTitle(M.show(M.spellBest(r.root, M.SCALES[r.id].iv).root), M.SCALES[r.id], S.lang))}</button>`).join('') || `<span class="muted small">${t('noResults')}</span>`}</div>`;
      $$('[data-sci]').forEach((b) => b.onclick = () => { closeSheet(); const r = scs[+b.dataset.sci]; openScale(r.root, r.id); });
      $('#ch-play').onclick = () => {
        if (selV >= 0 && voicingList[selV]) { const v = voicingList[selV]; A.strum(v.frets.map((f, j) => (f < 0 ? null : tun[j] + f)).filter((x) => x != null).sort((x, y) => x - y)); return; }
        const low = Math.min(...tun);
        let base = low; while (M.mod12(base) !== c0.root) base++;
        if (base - low > 7 && base - 12 >= low) base -= 12;
        const notes = iv.map((v) => base + v + (v < 12 && iv.length > 3 && v > 0 ? 12 : 0)).sort((x, y) => x - y);
        if (bassPc != null) { let bm = base - 12; while (M.mod12(bm) !== bassPc) bm++; if (bm < low) bm += 12; A.strum([bm, ...notes.filter((n) => n > bm)]); } else A.strum(notes);
      };
      const lines = [names.map((n) => M.show(n)).join(' · '), iv.map((v) => M.chordDegree(v, c0.type)).join(' '), `${t('tuning')}: ${tuningText()}`];
      $('#ch-share').onclick = () => { const v = selV >= 0 ? voicingList[selV] : null; SH.shareCard({ title, lines: v ? [...lines, `${t('voicing')}: ${v.frets.slice().reverse().map((f) => (f < 0 ? 'x' : f)).join('-')}`] : lines, svg: $('#ch-board svg'), file: `OBI ${title}`, t }); };
      $('#ch-copy').onclick = () => SH.copyText(`${title}\n${t('notes')}: ${names.map((n) => M.show(n)).join(' ')}\n${t('degrees')}: ${iv.map((v) => M.chordDegree(v, c0.type)).join(' ')}\n${selV >= 0 && voicingList[selV] ? `${t('voicing')}: ${voicingList[selV].frets.slice().reverse().map((f) => (f < 0 ? 'x' : f)).join('-')}\n` : ''}${t('tuning')}: ${tuningText()}${use ? `\n${use}` : ''}\n— OBI`, t);
      save();
    };
    bindRadios(view, '#ch-roots .root-btn', (btn) => { c0.root = +btn.dataset.root; selV = -1; $$('#ch-roots .root-btn').forEach((x) => { x.classList.toggle('on', x === btn); x.setAttribute('aria-checked', x === btn); }); draw(); });
    $('#ch-bass').onchange = (e) => { c0.bass = e.target.value; selV = -1; draw(); };
    $('#ch-frets').onchange = (e) => { S.frets = +e.target.value; save(); selV = -1; draw(); };
    $('#ch-land').onclick = () => landscape(() => ({ marks: currentMarks() }), $('#ch-info h2').firstChild.textContent.trim());
    const currentMarks = () => {
      const ty = curType(); const pcs = ty[3].map((v) => M.mod12(c0.root + v)); const out = [];
      tuning().forEach((o, i) => { for (let f = 0; f <= S.frets; f++) { const k = pcs.indexOf(M.mod12(o + f)); if (k >= 0) out.push({ s: i + 1, f, kind: ty[3][k] === 0 ? 'root' : 'note', label: M.chordDegree(ty[3][k], c0.type) }); } });
      return out;
    };
    bindChordMode();
    bindInstrument(view, () => { teardown(); VIEWS.chords(); });
    draw();
  };

  /* =========================== Círculos =========================== */
  VIEWS.circles = () => {
    const c = S.circle;
    view.innerHTML = `<header class="page-head row"><h1>${t('circlesTitle')}</h1><span class="top-spacer"></span>${headTools('circles')}</header>
      <div id="circ-tab">${seg([['fifths', t('fifths')], ['thirds', t('thirds')], ['prog', t('prog.title')]], c.tab, t('circlesTitle'))}</div>
      <div id="circ"></div>`;
    bindRadios($('#circ-tab'), '[data-v]', (b) => { c.tab = b.dataset.v; save(); teardown(); VIEWS.circles(); });
    if (c.tab === 'fifths') fifthsView($('#circ')); else if (c.tab === 'prog') progView($('#circ')); else thirdsView($('#circ'));
  };
  // índice del círculo (0 = Do, 1 = Sol…) → clase de altura → grafía de tonalidad según la enarmonía global
  const keyPc = (i) => (i * 7) % 12;
  // dato vivo de la tonalidad activa para el tip de Círculos: armadura y relativa menor
  // armadura coherente con la grafía elegida (Sol♭ mayor = 6 ♭, Fa♯ mayor = 6 ♯)
  const keySig = (k) => { const s0 = M.KEY_SIG[k]; const n = majName(k); return n.includes('b') && s0 > 0 ? s0 - 12 : n.includes('#') && s0 < 0 ? s0 + 12 : s0; };
  const circLive = (k) => { const sg = keySig(k); return t('circlesLive', { key: M.show(majorNotes(k)[0]), sig: sg === 0 ? t('noAcc') : sg > 0 ? t('sharps', { n: sg }) : t('flats', { n: -sg }), rel: M.minorName(majorNotes(k)[5]) }); };
  const majName = (i) => M.keyRoot(keyPc(i));
  const minName = (i) => M.keyRoot((keyPc(i) + 9) % 12, true);
  const majorNotes = (keyIdx) => M.spell(majName(keyIdx), [0, 2, 4, 5, 7, 9, 11]);
  function ringSegments(n, rOut, rIn, cx, cy) {
    const segs = [];
    for (let i = 0; i < n; i++) {
      const a0 = ((i - 0.5) / n) * Math.PI * 2 - Math.PI / 2; const a1 = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2;
      const p = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
      const am = (a0 + a1) / 2;
      segs.push({ d: `M${p(rIn, a0)} L${p(rOut, a0)} A${rOut} ${rOut} 0 0 1 ${p(rOut, a1)} L${p(rIn, a1)} A${rIn} ${rIn} 0 0 0 ${p(rIn, a0)}Z`, lx: cx + ((rOut + rIn) / 2) * Math.cos(am), ly: cy + ((rOut + rIn) / 2) * Math.sin(am) });
    }
    return segs;
  }
  function fifthsView(box) {
    const c = S.circle;
    const k = c.key;
    const outer = ringSegments(12, 170, 112, 180, 180);
    const inner = ringSegments(12, 112, 66, 180, 180);
    const iv = (k + 11) % 12; const v = (k + 1) % 12;
    const sig = keySig(k);
    // 0.2.5: ventana de la tonalidad. El círculo gira para dejar la tonalidad arriba; en la ventana quedan los 6 acordes
    // del tono (IV · I · V afuera, ii · vi · iii adentro) coloreados por función. El vii° se indica bajo la ventana.
    const FNL = { rest: t('prog.fnRest'), away: t('prog.fnAway'), tense: t('prog.fnTense') };
    const fnOf = (i, minor) => { const rel = (i - k + 12) % 12; if (!minor) return rel === 0 ? ['I', 'rest'] : rel === 11 ? ['IV', 'away'] : rel === 1 ? ['V', 'tense'] : null; return rel === 0 ? ['vi', 'rest'] : rel === 11 ? ['ii', 'away'] : rel === 1 ? ['iii', 'rest'] : null; };
    if (c.rot == null || !Number.isFinite(c.rot)) c.rot = -k * 30;
    const prevRot = c.rot;
    // ángulo acumulado: el giro va siempre por el camino más corto
    const want = -k * 30; const dRot = ((want - c.rot) % 360 + 540) % 360 - 180; c.rot += dRot;
    const pt = (r, deg) => { const a = (deg * Math.PI) / 180; return `${(180 + r * Math.cos(a)).toFixed(1)} ${(180 + r * Math.sin(a)).toFixed(1)}`; };
    const winPath = `M${pt(64, -135)} L${pt(172, -135)} A172 172 0 0 1 ${pt(172, -45)} L${pt(64, -45)} A64 64 0 0 0 ${pt(64, -135)}Z`;
    const notes7 = majorNotes(k);
    const winLbls = '';
    // empates enarmónicos (Fa♯/Sol♭, Re♯m/Mi♭m): en tonalidades con bemoles se escriben con bemoles y viceversa
    const ctxName = (pc, minor) => { const base = M.keyRoot(pc, minor); const alt = M.keyAlt(pc, minor); if (!alt) return base; if (sig < 0 && base.includes('#')) return alt; if (sig > 0 && base.includes('b')) return alt; return base; };
    // dentro de la ventana, cada acorde se escribe con la letra de su grado en la tonalidad (en Fa♯ mayor el V es Do♯, no Re♭)
    const inWin = (i, minor) => { const rel = (i - k + 12) % 12; if (!minor) return rel === 0 ? notes7[0] : rel === 11 ? notes7[3] : rel === 1 ? notes7[4] : null; return rel === 0 ? notes7[5] : rel === 11 ? notes7[1] : rel === 1 ? notes7[2] : null; };
    const keyName = (i) => M.show(inWin(i, false) || ctxName(keyPc(i), false));
    const minLbl = (i) => M.minorName(inWin(i, true) || ctxName((keyPc(i) + 9) % 12, true));
    const altOf = (i, minor) => { const a = M.keyAlt(minor ? (keyPc(i) + 9) % 12 : keyPc(i), minor); return a ? (minor ? M.minorName(a) : M.show(a)) : null; };
    box.innerHTML = `<p class="muted">${t('fifthsSub')}</p>
      <div class="circle-wrap"><svg viewBox="0 0 360 360" class="circle wheel-svg" role="group" aria-label="${t('fifths')}">
        <g class="wheel" style="--rot:${prevRot}deg">
        ${outer.map((s, i) => { const f = fnOf(i, false); return `<g class="cseg ${i === k ? 'sel' : ''} ${f ? `fn-${f[1]}` : 'out'}" role="button" tabindex="0" data-k="${i}" aria-pressed="${i === k}" aria-label="${esc(keyName(i))} ${t('major')}${f ? ` (${f[0]}, ${FNL[f[1]]})` : ''}"><path d="${s.d}"/><text x="${s.lx}" y="${s.ly + 6}" class="cmaj">${esc(keyName(i))}</text></g>`; }).join('')}
        ${inner.map((s, i) => { const f = fnOf(i, true); return `<g class="cseg inner ${f ? `fn-${f[1]}` : 'out'}" role="button" tabindex="0" data-k="${i}" aria-label="${esc(minLbl(i))}${f ? ` (${f[0]}, ${FNL[f[1]]})` : ''}"><path d="${s.d}"/><text x="${s.lx}" y="${s.ly + 5}" class="cmin">${esc(minLbl(i))}</text></g>`; }).join('')}
        </g>
        <path d="${winPath}" class="cwindow" aria-hidden="true"/>
        ${winLbls}
        <circle cx="180" cy="180" r="62" class="ccenter"/>
        <text x="180" y="176" class="cbig">${esc(keyName(k))}</text>
        <text x="180" y="200" class="csmall">${sig === 0 ? t('noAcc') : sig > 0 ? t('sharps', { n: sig }) : t('flats', { n: -sig })}</text>
        <text x="180" y="220" class="csmall cvii">vii° ${esc(M.chordName(notes7[6], 'dim'))}</text>
      </svg></div>
      <div class="wheel-ctl"><button class="icon-btn" data-rot="-1" aria-label="${t('prog.rotLeft')}">↺</button><p class="pg-legend small"><span class="fn-dot fn-rest"></span>${FNL.rest} · <span class="fn-dot fn-away"></span>${FNL.away} · <span class="fn-dot fn-tense"></span>${FNL.tense}</p><button class="icon-btn" data-rot="1" aria-label="${t('prog.rotRight')}">↻</button></div>
      <p class="muted small center">${t('prog.wheelHint')}</p>
      <section class="card info" aria-live="polite"></section>`;
    // giro suave: se dibuja en el ángulo anterior y en el cuadro siguiente pasa al nuevo (camino más corto)
    const wheel = $('.wheel', box);
    requestAnimationFrame(() => requestAnimationFrame(() => { wheel.style.setProperty('--rot', `${c.rot}deg`); }));
    // arrastrar para girar: al soltar se fija en la tonalidad más cercana
    const svgEl = $('.wheel-svg', box); let drag = null; let dragged = false;
    const angAt = (e) => { const r = svgEl.getBoundingClientRect(); return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI; };
    svgEl.addEventListener('pointerdown', (e) => { drag = { a0: angAt(e), r0: c.rot }; dragged = false; });
    svgEl.addEventListener('pointermove', (e) => {
      if (!drag) return; let d = angAt(e) - drag.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      if (!dragged && Math.abs(d) > 8) { dragged = true; wheel.classList.add('dragging'); try { svgEl.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } }
      if (dragged) wheel.style.setProperty('--rot', `${drag.r0 + d}deg`);
    });
    const endDrag = (e) => {
      if (!drag) return; const d0 = drag; drag = null;
      if (!dragged) return;
      wheel.classList.remove('dragging');
      let d = angAt(e) - d0.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      const steps = Math.round(d / 30); const nk = (k - steps + 1200) % 12;
      setTimeout(() => { dragged = false; }, 0);
      setKey(nk, d0.r0 + d);
    };
    svgEl.addEventListener('pointerup', endDrag); svgEl.addEventListener('pointercancel', endDrag);
    $$('[data-rot]', box).forEach((b) => b.onclick = () => setKey((k + +b.dataset.rot + 12) % 12));
    function setKey(nk, fromRot) { if (fromRot != null) c.rot = fromRot; c.key = nk; save(); fifthsView(box); live(`${keyName(nk)} ${t('major')}`); }
    const notes = majorNotes(k);
    const QUAL = ['maj', 'm', 'm', 'maj', 'maj', 'm', 'dim'];
    const ROM = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
    TIP_LIVE.circles5 = () => circLive(k);
    const chordMidis = (deg) => { const base = 48 + M.pc(notes[deg]); return [0, 2, 4].map((x) => { const nn = notes[(deg + x) % 7]; let m = 48 + M.pc(nn); while (m < base) m += 12; return m; }); };
    const altMaj = altOf(k, false); const altMin = altOf(k, true);
    $('.info', box).innerHTML = `<h2>${esc(keyName(k))} ${t('major')}${altMaj ? ` <small class="muted">= ${esc(altMaj)} ${t('major')}</small>` : ''}</h2>
      <p>${t('relMinor')}: <b>${esc(M.minorName(minName(k)))}</b>${altMin ? ` <small class="muted">(= ${esc(altMin)})</small>` : ''} · ${t('keySig')}: <b>${sig === 0 ? t('noAcc') : sig > 0 ? t('sharps', { n: sig }) : t('flats', { n: -sig })}</b></p>
      <ul class="notes-line">${notes.map((n, i) => `<li class="note-pill ${i === 0 ? 'is-root' : ''}"><b>${esc(M.show(n))}</b><small>${i + 1}</small></li>`).join('')}</ul>
      <h3>${t('diatonic')}</h3>
      <div class="chord-row">${notes.map((n, i) => `<button class="chord-chip fn-${['rest', 'away', 'rest', 'away', 'tense', 'rest', 'tense'][i]}" data-deg="${i}"><small>${ROM[i]}</small><b>${esc(M.chordName(n, QUAL[i]))}</b></button>`).join('')}</div>
      <p class="small">${t('neighbors')}: <b>${esc(M.show(notes[3]))}</b> (IV) · <b>${esc(M.show(notes[4]))}</b> (V)</p>
      <button class="btn primary" id="c-prog">▶ ${t('playProg')}</button>
      <div class="row2"><button class="btn ghost" id="c-open">${t('openInScales')}: ${esc(keyName(k))} ${t('major')}</button><button class="btn ghost" id="c-open-m">${t('openInScales')}: ${esc(M.minorName(minName(k)))}</button></div>`;
    $$('.chord-chip', box).forEach((b) => b.onclick = () => A.strum(chordMidis(+b.dataset.deg)));
    $('#c-prog').onclick = () => { [0, 3, 4, 0].forEach((d, i) => setTimeout(() => A.strum(chordMidis(d)), i * 800)); };
    // abrir en Escalas conserva la tonalidad (y la notación, la afinación y el instrumento, que son globales)
    $('#c-open').onclick = () => { openScale(keyPc(k), 'ionian'); };
    $('#c-open-m').onclick = () => { openScale((keyPc(k) + 9) % 12, 'aeolian'); };
    $$('.cseg', box).forEach((g) => {
      const pick = () => { if (dragged) return; setKey(+g.dataset.k); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); setKey((c.key + d + 12) % 12); $(`.cseg[data-k="${c.key}"]`, box).focus(); }
      });
    });
  }
  /* 0.2.6.2: Terceras como cadena de acordes (no como mapa de tonalidades, que es Quintas).
     Un solo anillo de 24 casillas que alterna mayor y menor: Do · Mim · Sol · Sim · Re… cada acorde queda pegado a sus dos
     acordes parecidos (comparten dos notas). Los 7 acordes de la tonalidad forman un arco continuo coloreado por función
     (ii · IV · vi · I · iii · V · vii°), con el vii° en su lugar de la cadena. Arriba hay una lupa fija: el acorde elegido
     al centro y sus dos vecinos. Tocar un acorde lo hace sonar y gira el anillo para dejarlo en la lupa; el centro muestra
     el acorde, no la tonalidad. ↺ ↻ cambian de tonalidad. */
  /* 0.3.2: el anillo avanza de a una casilla. La tónica puede ser un acorde mayor (tonalidad mayor) o uno menor
     (tonalidad menor relativa: Re♯m usa los mismos 7 acordes que Fa♯). La tónica queda siempre arriba al centro y la
     ventana de colores se corre: en mayor cubre de −3 a +3 casillas, en menor de −2 a +4 (porque el III, su relativa
     mayor, está una casilla a la derecha). */
  const t3Key = (T) => (T % 2 ? ((T + 1) / 2) % 12 : T / 2);
  const t3Label = (T) => { const n7 = majorNotes(t3Key(T)); return T % 2 ? `${M.show(n7[5])} ${t('minor')}` : `${M.show(n7[0])} ${t('major')}`; };
  function thirdsView(box) {
    const c = S.circle;
    let T = c.t3;
    if (!Number.isInteger(T) || T < 0 || T > 23 || t3Key(T) !== c.key) T = 2 * c.key;
    c.t3 = T;
    const minorT = T % 2 === 1;
    const k = c.key;
    TIP_LIVE.circles3 = () => circLive(k);
    const sig = keySig(k);
    const notes7 = majorNotes(k);
    const FNL = { rest: t('prog.fnRest'), away: t('prog.fnAway'), tense: t('prog.fnTense') };
    const ctxName = (pc, minor) => { const base = M.keyRoot(pc, minor); const alt = M.keyAlt(pc, minor); if (!alt) return base; if (sig < 0 && base.includes('#')) return alt; if (sig > 0 && base.includes('b')) return alt; return base; };
    const I0 = minorT ? (T + 1) % 24 : T; // casilla del I de la mayor (en menor, el III)
    const relOf = (s) => { let r = ((s - I0) % 24 + 24) % 24; if (r > 12) r -= 24; return r; };
    // en la tonalidad: grado de la escala mayor y calidad; el nombre del grado y la función dependen del modo
    const IN = { '-3': [1, 'm'], '-2': [3, 'maj'], '-1': [5, 'm'], 0: [0, 'maj'], 1: [2, 'm'], 2: [4, 'maj'], 3: [6, 'dim'] };
    const ROMJ = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']; const FNJ = ['rest', 'away', 'rest', 'away', 'tense', 'rest', 'tense'];
    const ROMN = ['III', 'iv', 'v', 'VI', 'VII', 'i', 'ii°']; const FNN = ['rest', 'away', 'tense', 'away', 'tense', 'rest', 'away'];
    const ROMx = minorT ? ROMN : ROMJ; const FNx = minorT ? FNN : FNJ;
    const chordAt = (s) => {
      const j = Math.floor(s / 2); const minorSlot = s % 2 === 1; const pc = minorSlot ? (keyPc(j) + 4) % 12 : keyPc(j);
      const inn = IN[relOf(s)];
      if (inn) { const deg = inn[0]; const type = inn[1]; const nm = notes7[deg]; const names = [0, 2, 4].map((x) => notes7[(deg + x) % 7]); return { s, pc, type, nm, deg: ROMx[deg], fn: FNx[deg], label: M.chordName(nm, type), names }; }
      const type = minorSlot ? 'm' : 'maj'; const nm = ctxName(pc, minorSlot);
      const sp = M.spellChord(pc, minorSlot ? [0, 3, 7] : [0, 4, 7], type);
      const names = sp.root === nm ? sp.names : [nm, M.letterFor(nm, 3, pc + (minorSlot ? 3 : 4)), M.letterFor(nm, 5, pc + 7)].map((x, q) => x || sp.names[q]);
      return { s, pc, type, nm, deg: null, fn: null, label: M.chordName(nm, type), names };
    };
    const ivOf = (ch) => (ch.type === 'dim' ? [0, 3, 6] : ch.type === 'm' ? [0, 3, 7] : [0, 4, 7]);
    const pcsOf = (ch) => ivOf(ch).map((v) => (ch.pc + v) % 12);
    let sel = ((c.sel3 | 0) % 24 + 24) % 24;
    const nbA = (sel + 23) % 24; const nbB = (sel + 1) % 24;
    // el anillo gira solo con la tonalidad (su tónica queda arriba al centro); tocar un acorde no lo mueve
    if (c.rot3 == null || !Number.isFinite(c.rot3)) c.rot3 = -T * 15;
    const prevRot = c.rot3;
    const want = -T * 15; c.rot3 += ((want - c.rot3) % 360 + 540) % 360 - 180;
    // la ventana se corre una casilla a la derecha en las tonalidades menores
    const lensOff = minorT ? 15 : 0; const prevLens = Number.isFinite(c.lens3) ? c.lens3 : lensOff; c.lens3 = lensOff;
    const pt = (r, deg) => { const a = (deg * Math.PI) / 180; return `${(180 + r * Math.cos(a)).toFixed(1)} ${(180 + r * Math.sin(a)).toFixed(1)}`; };
    const RO = 172; const RI = 100;
    const seg = (s) => { const cen = s * 15 - 90; const a0 = cen - 7.5; const a1 = cen + 7.5; const lr = (RO + RI) / 2; const la = (cen * Math.PI) / 180; return { d: `M${pt(RI, a0)} L${pt(RO, a0)} A${RO} ${RO} 0 0 1 ${pt(RO, a1)} L${pt(RI, a1)} A${RI} ${RI} 0 0 0 ${pt(RI, a0)}Z`, lx: 180 + lr * Math.cos(la), ly: 180 + lr * Math.sin(la) }; };
    // ventana arriba: los 7 acordes de la tonalidad, 7 casillas de 15° (en mayor centrada en el I; en menor, corrida una casilla)
    const lensPath = `M${pt(RI - 5, -142.5)} L${pt(RO + 4, -142.5)} A${RO + 4} ${RO + 4} 0 0 1 ${pt(RO + 4, -37.5)} L${pt(RI - 5, -37.5)} A${RI - 5} ${RI - 5} 0 0 0 ${pt(RI - 5, -142.5)}Z`;
    const it = chordAt(sel); const a = chordAt(nbA); const b2 = chordAt(nbB);
    const keyLbl = t3Label(T);
    const segs = Array.from({ length: 24 }, (_, s) => { const ch = chordAt(s); const g = seg(s); return `<g class="cseg ${s % 2 ? 'tmin' : 'tmaj'} ${ch.fn ? `fn-${ch.fn}` : 'out'} ${s === sel ? 'pick' : ''} ${s === nbA || s === nbB ? 'nb' : ''}" role="button" tabindex="0" data-s="${s}" aria-pressed="${s === sel}" aria-label="${esc(ch.label)}${ch.fn ? ` (${ch.deg}, ${FNL[ch.fn]})` : ''}"><path d="${g.d}"/><text x="${g.lx.toFixed(1)}" y="${(g.ly + 5).toFixed(1)}" class="${s % 2 ? 'cmin' : 'cmaj'}">${esc(ch.label)}</text></g>`; }).join('');
    const sigTxt = sig === 0 ? t('noAcc') : sig > 0 ? t('sharps', { n: sig }) : t('flats', { n: -sig });
    box.innerHTML = `<p class="muted">${t('ter.sub')}</p>
      <div class="circle-wrap"><svg viewBox="0 0 360 360" class="circle wheel-svg tw" role="group" aria-label="${t('thirds')}">
        <g class="wheel" style="--rot:${prevRot}deg">${segs}</g>
        <g class="lens" style="--lrot:${prevLens}deg"><path d="${lensPath}" class="cwindow" aria-hidden="true"/></g>
        <circle cx="180" cy="180" r="96" class="ccenter"/>
        <text x="180" y="168" class="cbig">${esc(it.label)}</text>
        <text x="180" y="194" class="csmall">${esc(it.names.map((n) => M.show(n)).join(' · '))}</text>
        <text x="180" y="218" class="csmall ${it.fn ? `fn-txt fn-${it.fn}` : ''}">${esc(it.fn ? `${it.deg} · ${keyLbl}` : t('ter.outKey', { key: keyLbl }))}</text>
      </svg></div>
      <div class="wheel-ctl"><button class="icon-btn" data-rot="-1" aria-label="${t('ter.keyPrev')}">↺</button><div class="ter-legend"><p class="small center"><b>${t('ter.key')}: ${esc(keyLbl)}</b> · ${sigTxt}</p><p class="pg-legend small"><span class="fn-dot fn-rest"></span>${FNL.rest} · <span class="fn-dot fn-away"></span>${FNL.away} · <span class="fn-dot fn-tense"></span>${FNL.tense}</p></div><button class="icon-btn" data-rot="1" aria-label="${t('ter.keyNext')}">↻</button></div>
      <p class="muted small center">${t('ter.hint')}</p>
      <section class="card info" aria-live="polite"></section>`;
    const wheel = $('.wheel', box);
    const lensG = $('.lens', box);
    requestAnimationFrame(() => requestAnimationFrame(() => { wheel.style.setProperty('--rot', `${c.rot3}deg`); lensG.style.setProperty('--lrot', `${lensOff}deg`); }));
    function setT(nT, fromRot) { nT = ((nT % 24) + 24) % 24; if (fromRot != null) c.rot3 = fromRot; c.t3 = nT; c.key = t3Key(nT); c.sel3 = nT; save(); thirdsView(box); live(t3Label(nT)); }
    const svgEl = $('.wheel-svg', box); let drag = null; let dragged = false;
    const angAt = (e) => { const r = svgEl.getBoundingClientRect(); return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI; };
    svgEl.addEventListener('pointerdown', (e) => { drag = { a0: angAt(e), r0: c.rot3 }; dragged = false; });
    svgEl.addEventListener('pointermove', (e) => {
      if (!drag) return; let d = angAt(e) - drag.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      if (!dragged && Math.abs(d) > 8) { dragged = true; wheel.classList.add('dragging'); try { svgEl.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } }
      if (dragged) wheel.style.setProperty('--rot', `${drag.r0 + d}deg`);
    });
    const endDrag = (e) => {
      if (!drag) return; const d0 = drag; drag = null;
      if (!dragged) return;
      wheel.classList.remove('dragging');
      let d = angAt(e) - d0.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      setTimeout(() => { dragged = false; }, 0);
      setT(T - Math.round(d / 15), d0.r0 + d);
    };
    svgEl.addEventListener('pointerup', endDrag); svgEl.addEventListener('pointercancel', endDrag);
    // ↺ ↻ avanzan una casilla: la tónica pasa al acorde vecino (mayor ↔ menor)
    $$('[data-rot]', box).forEach((bt) => bt.onclick = () => setT(T + +bt.dataset.rot));
    const midisOf = (ch) => { const r = 48 + ch.pc; return ivOf(ch).map((v) => r + v); };
    const shared = (x, y) => { const py = pcsOf(y); return pcsOf(x).map((q, i) => (py.includes(q) ? M.show(x.names[i]) : null)).filter(Boolean).join(' + '); };
    const QUAL = ['maj', 'm', 'm', 'maj', 'maj', 'm', 'dim'];
    const ORD = minorT ? [5, 6, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6];
    const chordMidis = (deg) => { const base = 48 + M.pc(notes7[deg]); return [0, 2, 4].map((x) => { let m = 48 + M.pc(notes7[(deg + x) % 7]); while (m < base) m += 12; return m; }); };
    $('.info', box).innerHTML = `<h3>${t('ter.similar')}</h3>
      <div class="row2">${[a, b2].map((x, i) => `<button class="chord-chip ter-sim ${x.fn ? `fn-${x.fn}` : ''}" data-s="${x.s}"><b>${i === 0 ? '← ' : ''}${esc(x.label)}${i === 1 ? ' →' : ''}</b><small>${t('ter.sharesW', { notes: shared(it, x) || '—' })}</small></button>`).join('')}</div>
      <div class="row2"><button class="btn primary" id="t-play">🔊 ${t('playChord')}</button><button class="btn ghost" id="t-cmp">⇄ ${t('ter.compare')}</button></div>
      <h3>${t('diatonic')} · ${esc(keyLbl)}</h3>
      <div class="chord-row">${ORD.map((i) => `<button class="chord-chip fn-${FNx[i]}" data-deg="${i}"><small>${ROMx[i]}</small><b>${esc(M.chordName(notes7[i], QUAL[i]))}</b></button>`).join('')}</div>
      ${minorT ? `<p class="small muted">${t('ter.minorNote', { v: esc(M.chordName(notes7[2], 'm')), V: esc(M.chordName(notes7[2], 'maj')) })}</p>` : ''}`;
    $('#t-play').onclick = () => A.strum(midisOf(it));
    $('#t-cmp').onclick = () => { [it, a, it, b2].forEach((x, i) => setTimeout(() => A.strum(midisOf(x)), i * 750)); };
    $$('.info [data-deg]', box).forEach((bt) => bt.onclick = () => A.strum(chordMidis(+bt.dataset.deg)));
    // tocar un acorde: suena y queda elegido en su lugar (el foco solo se mueve con teclado, así no aparece el borde al tocar)
    function pick(s, kb) { c.sel3 = s; save(); A.strum(midisOf(chordAt(s))); thirdsView(box); if (kb) { const g = $(`.cseg[data-s="${s}"]`, box); if (g) g.focus({ preventScroll: true }); } live(chordAt(s).label); }
    $$('.ter-sim', box).forEach((bt) => bt.onclick = () => pick(+bt.dataset.s));
    $$('.cseg', box).forEach((g) => {
      g.addEventListener('click', () => { if (!dragged) pick(+g.dataset.s); });
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(+g.dataset.s, true); }
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); pick((sel + d + 24) % 24, true); }
      });
    });
  }


  /* ---------- 0.2.5: Progresiones (Círculos → Progresiones) ----------
     Se arma una progresión en una grilla: cada fila es un compás y cada casilla un tiempo. Los acordes salen de la
     tonalidad elegida (mayor o menor) y se colorean por función: reposo, alejamiento y tensión. Plantillas propias de
     OBI, reproducción con rasgueo (por compás, por tiempo o arpegio), repetición, nombres o grados, y progresiones guardadas. */
  const FN_LBL = () => ({ rest: t('prog.fnRest'), away: t('prog.fnAway'), tense: t('prog.fnTense') });
  // fichas: o = semitonos desde la tónica, q = tipo de acorde (CHORD_TYPES), d = grado, f = función
  const PROG_PAL = {
    maj: [
      { o: 0, q: 'maj', d: 'I', f: 'rest' }, { o: 2, q: 'm', d: 'ii', f: 'away' }, { o: 4, q: 'm', d: 'iii', f: 'rest' }, { o: 5, q: 'maj', d: 'IV', f: 'away' },
      { o: 7, q: 'maj', d: 'V', f: 'tense' }, { o: 9, q: 'm', d: 'vi', f: 'rest' }, { o: 11, q: 'dim', d: 'vii°', f: 'tense' },
      { o: 7, q: '7', d: 'V7', f: 'tense' }, { o: 0, q: 'maj7', d: 'Imaj7', f: 'rest' }, { o: 2, q: 'm7', d: 'ii7', f: 'away' }, { o: 9, q: 'm7', d: 'vi7', f: 'rest' },
      { o: 0, q: '7', d: 'I7', f: 'rest' }, { o: 5, q: '7', d: 'IV7', f: 'away' }, { o: 10, q: 'maj', d: '♭VII', f: 'away' }, { o: 5, q: 'm', d: 'iv', f: 'away' },
    ],
    min: [
      { o: 0, q: 'm', d: 'i', f: 'rest' }, { o: 2, q: 'dim', d: 'ii°', f: 'away' }, { o: 3, q: 'maj', d: '♭III', f: 'rest' }, { o: 5, q: 'm', d: 'iv', f: 'away' },
      { o: 7, q: 'm', d: 'v', f: 'away' }, { o: 8, q: 'maj', d: '♭VI', f: 'away' }, { o: 10, q: 'maj', d: '♭VII', f: 'tense' },
      { o: 7, q: 'maj', d: 'V', f: 'tense' }, { o: 7, q: '7', d: 'V7', f: 'tense' }, { o: 0, q: 'm7', d: 'i7', f: 'rest' }, { o: 5, q: 'm7', d: 'iv7', f: 'away' },
    ],
  };
  const tok = (mode, d) => PROG_PAL[mode].find((x) => x.d === d);
  // plantillas: cada compás es una lista de grados que se reparten los tiempos
  const PROG_TPL = [
    { id: 'pop', mode: 'maj', bars: [['I'], ['V'], ['vi'], ['IV']] },
    { id: 'ballad', mode: 'maj', bars: [['I'], ['vi'], ['IV'], ['V']] },
    { id: 'canon', mode: 'maj', bars: [['I', 'V'], ['vi', 'iii'], ['IV', 'I'], ['IV', 'V']] },
    { id: 'rock', mode: 'maj', bars: [['I'], ['♭VII'], ['IV'], ['I']] },
    { id: 'blues', mode: 'maj', bars: [['I7'], ['I7'], ['I7'], ['I7'], ['IV7'], ['IV7'], ['I7'], ['I7'], ['V7'], ['IV7'], ['I7'], ['V7']] },
    { id: 'jazz', mode: 'maj', bars: [['ii7'], ['V7'], ['Imaj7'], ['Imaj7']] },
    { id: 'bolero', mode: 'maj', bars: [['Imaj7'], ['vi7'], ['ii7'], ['V7']] },
    { id: 'cumbia', mode: 'min', bars: [['i'], ['iv'], ['V'], ['i']] },
    { id: 'andaluza', mode: 'min', bars: [['i'], ['♭VII'], ['♭VI'], ['V']] },
    { id: 'metal', mode: 'min', bars: [['i'], ['♭VI'], ['♭VII'], ['i']] },
  ];
  const progState = () => {
    const P = S.prog;
    if (P.drum == null) P.drum = P.click ? 'click' : '';
    if (!P.bars || !P.bars.length) { P.bars = []; tplApply(PROG_TPL[0], P); }
    return P;
  };
  function tplApply(tp, P = S.prog) {
    P.mode = tp.mode; const b = P.beats;
    P.bars = tp.bars.map((bar) => { const cells = Array(b).fill(null); bar.forEach((d, i) => { cells[Math.floor((i * b) / bar.length)] = d; }); return cells; });
    P.tpl = tp.id; P.end = P.bars.length * b;
  }
  const progKeyPc = () => M.mod12(S.circle.key * 7 + (S.prog.mode === 'min' ? 9 : 0));
  const progFlat = () => { const pc = progKeyPc(); const nm = M.keyRoot(pc, S.prog.mode === 'min'); return nm.includes('b') || nm === 'F' || nm === 'd' || nm === 'g' || nm === 'c' || nm === 'f'; };
  // número de grado del cifrado romano (♭VII → 7, ii° → 2…), para escribir la nota con la letra correcta
  const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7 };
  const degNum = (d) => ROMAN[(d.match(/[ivIV]+/) || ['i'])[0].toLowerCase()];
  // nombre del acorde según la tonalidad: la fundamental se escribe por grado (en Fa♯ mayor el vii° es Mi♯°, no Fa°)
  const progRootName = (tk) => { const minor = S.prog.mode === 'min'; const pc = progKeyPc(); const ton = M.keyRoot(pc, minor); return M.letterFor(ton, degNum(tk.d), pc + tk.o) || M.nameOf(M.mod12(pc + tk.o), progFlat()); };
  const progChordName = (tk) => M.chordName(progRootName(tk), tk.q);
  const progMidis = (tk) => {
    const ty = M.CHORD_TYPES.find((c) => c[0] === tk.q); const root = 48 + M.mod12(progKeyPc() + tk.o);
    return (ty ? ty[3] : [0, 4, 7]).map((v) => root + v);
  };
  // acordes parecidos (vecinos en el círculo de terceras): comparten dos notas con el acorde de la casilla
  const progSimilar = (mode, d) => {
    const tk = d && tok(mode, d); if (!tk) return [];
    const fam = (q) => (['maj', 'maj7', '7'].includes(q) ? 'M' : ['m', 'm7'].includes(q) ? 'm' : null);
    const f = fam(tk.q); if (!f) return [];
    const want = f === 'M' ? [[tk.o + 9, 'm'], [tk.o + 4, 'm']] : [[tk.o + 8, 'M'], [tk.o + 3, 'M']];
    return want.map(([o, fm]) => { const c = PROG_PAL[mode].filter((x) => x.o === o % 12 && fam(x.q) === fm); return c.find((x) => x.q === 'maj' || x.q === 'm') || c[0]; }).filter(Boolean);
  };
  const progKeyName = () => { const pc = progKeyPc(); const nm = M.keyRoot(pc, S.prog.mode === 'min'); return S.prog.mode === 'min' ? M.minorName(nm) : `${M.show(nm)} ${t('major')}`; };

  function progView(box) {
    const P = progState(); const pal = PROG_PAL[P.mode];
    const lbl = (tk) => (P.view === 'deg' ? tk.d : progChordName(tk));
    const FN = FN_LBL();
    const cells = P.bars.map((bar, r) => `<div class="pg-bar"><span class="pg-n">${r + 1}</span>${bar.map((d, i) => {
      const tk = d && tok(P.mode, d);
      const hold = !tk && (i > 0 ? true : r > 0);
      return `<button class="pg-cell ${tk ? `fn-${tk.f}` : 'hold'}" data-r="${r}" data-i="${i}" aria-label="${esc(tk ? `${t('prog.bar')} ${r + 1}, ${t('prog.beat')} ${i + 1}: ${progChordName(tk)} (${tk.d}, ${FN[tk.f]})` : `${t('prog.bar')} ${r + 1}, ${t('prog.beat')} ${i + 1}: ${t('prog.hold')}`)}">${tk ? `<b>${esc(lbl(tk))}</b><small>${esc(P.view === 'deg' ? progChordName(tk) : tk.d)}</small>` : `<span aria-hidden="true">${hold ? '·' : ''}</span>`}</button>`;
    }).join('')}</div>`).join('');
    box.innerHTML = `<section class="card pg-key">
        <div class="pg-keyrow"><label class="field grow"><span>${t('prog.key')}</span><select id="pg-key">${Array.from({ length: 12 }, (_, i) => { const pc = M.mod12(i * 7 + (P.mode === 'min' ? 9 : 0)); const nm = M.keyRoot(pc, P.mode === 'min'); return `<option value="${i}" ${i === S.circle.key ? 'selected' : ''}>${esc(P.mode === 'min' ? M.minorName(nm) : M.show(nm))}</option>`; }).join('')}</select></label>
        <div class="field grow"><span id="pg-mode-l">${t('prog.mode')}</span><div id="pg-mode">${seg([['maj', t('major')], ['min', t('minor')]], P.mode, t('prog.mode'))}</div></div></div>
        <p class="muted small">${t('prog.palHint')}</p>
        <div class="pg-pal" role="group" aria-label="${t('prog.chords')}">${pal.map((tk) => `<button class="pg-chip fn-${tk.f}" data-d="${esc(tk.d)}"><b>${esc(progChordName(tk))}</b><small>${esc(tk.d)}</small></button>`).join('')}</div>
        <p class="pg-legend small"><span class="fn-dot fn-rest"></span>${FN.rest} · <span class="fn-dot fn-away"></span>${FN.away} · <span class="fn-dot fn-tense"></span>${FN.tense}</p>
      </section>
      <section class="card">
        <h3 class="lbl">${t('prog.templates')}</h3>
        <div class="chips pg-tpls">${PROG_TPL.map((tp) => `<button class="chip ${P.tpl === tp.id ? 'on' : ''}" data-tpl="${tp.id}">${esc(t(`prog.tpl.${tp.id}`))}</button>`).join('')}</div>
        <div class="pg-head"><h3 class="lbl">${t('prog.yours', { n: P.bars.length })}</h3><span class="top-spacer"></span>
          <button class="icon-btn small" id="pg-less" aria-label="${t('prog.lessBar')}">−</button><button class="icon-btn small" id="pg-more" aria-label="${t('prog.moreBar')}">+</button></div>
        <div class="pg-grid" style="--beats:${P.beats}">${cells}</div>
        <div class="pg-opts">
          <div id="pg-view">${seg([['names', t('prog.names')], ['deg', t('prog.degrees')]], P.view, t('prog.show'))}</div>
          <label class="field"><span>${t('prog.newLen')}</span><select id="pg-len">${[[1, t('prog.len1')], [2, t('prog.len2')], [P.beats, t('prog.lenBar')]].map(([v, l]) => `<option value="${v}" ${+P.len === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        </div>
        <p class="muted small">${t('prog.gridHint')}</p>
      </section>
      <section class="card pg-play">
        <div class="metro-bpm"><button class="icon-btn" data-pb="-5">−5</button><div class="bpm-big"><b id="pg-bpm">${P.bpm}</b><span>BPM</span></div><button class="icon-btn" data-pb="5">+5</button></div>
        <div id="pg-pat">${seg([['bar', t('prog.patBar')], ['beat', t('prog.patBeat')], ['arp', t('prog.patArp')]], P.pat, t('prog.pattern'))}</div>
        <div class="pg-backrow"><label class="field grow"><span>🥁 ${t('rhy.backing')}</span><select id="pg-drum"><option value="">${t('rhy.none')}</option><option value="click" ${P.drum === 'click' ? 'selected' : ''}>${t('prog.click')}</option>${['basic', 'rock', 'latin', 'groove'].map((g) => `<optgroup label="${esc(t(`rhy.g.${g}`))}">${A.RHYTHMS.filter((r) => r.group === g && P.beats % (r.beats * (r.cut ? 2 : 1)) === 0).map((r) => `<option value="${r.id}" ${P.drum === r.id ? 'selected' : ''}>${esc(t(`rhy.n.${r.id}`))}</option>`).join('')}</optgroup>`).join('')}</select></label>
          <button class="chip ${P.loop ? 'on' : ''}" id="pg-loop" aria-pressed="${!!P.loop}">🔁 ${t('prog.loop')}</button></div>
        <div class="metro-act"><button class="btn ghost" id="pg-save">💾 ${t('prog.save')}</button><button class="play-btn big" id="pg-go" aria-pressed="false" aria-label="${t('play')}"><span aria-hidden="true">▶</span></button><button class="btn ghost" id="pg-clear">${t('prog.clear')}</button></div>
        ${(P.saved || []).length ? `<h3 class="lbl">${t('prog.saved')}</h3><ul class="pg-saved">${P.saved.map((sv, i) => `<li><button class="pg-load" data-load="${i}"><b>${esc(sv.name)}</b><small>${esc(sv.sub || '')}</small></button><button class="icon-btn small" data-del="${i}" aria-label="${t('prog.delete')}: ${esc(sv.name)}">✕</button></li>`).join('')}</ul>` : ''}
      </section>`;
    const re = () => { save(); progView(box); };
    $('#pg-key').onchange = (e) => { S.circle.key = +e.target.value; re(); };
    bindRadios($('#pg-mode'), '[data-v]', (b) => { if (P.mode === b.dataset.v) return; P.mode = b.dataset.v; const keep = new Set(PROG_PAL[P.mode].map((x) => x.d)); P.bars = P.bars.map((bar) => bar.map((d) => (d && keep.has(d) ? d : null))); P.tpl = null; re(); });
    // tocar una ficha: suena y se agrega al final (con la duración elegida) o en la casilla marcada
    $$('.pg-chip', box).forEach((b) => b.onclick = () => {
      const tk = tok(P.mode, b.dataset.d); A.strum(progMidis(tk));
      const len = Math.max(1, Math.min(P.beats, +P.len || P.beats));
      // P.end: casillas ya usadas; el acorde nuevo entra ahí y dura "len" tiempos (crece la grilla si hace falta)
      let flat = P.bars.flat(); const end = Math.min(flat.length, Math.max(0, P.end ?? flat.length));
      while (end + len > flat.length) { P.bars.push(Array(P.beats).fill(null)); flat = P.bars.flat(); }
      flat[end] = tk.d; for (let k = 1; k < len; k++) flat[end + k] = null;
      P.end = end + len;
      P.bars = []; for (let k = 0; k < flat.length; k += P.beats) P.bars.push(flat.slice(k, k + P.beats));
      P.tpl = null; live(`${progChordName(tk)} (${tk.d})`); re();
    });
    $$('[data-tpl]', box).forEach((b) => b.onclick = () => { const tp = PROG_TPL.find((x) => x.id === b.dataset.tpl); tplApply(tp, P); re(); live(t(`prog.tpl.${tp.id}`)); });
    $('#pg-less').onclick = () => { if (P.bars.length > 1) { P.bars.pop(); P.end = Math.min(P.end ?? 0, P.bars.length * P.beats); re(); } };
    $('#pg-more').onclick = () => { if (P.bars.length < 32) { P.bars.push(Array(P.beats).fill(null)); re(); } };
    bindRadios($('#pg-view'), '[data-v]', (b) => { P.view = b.dataset.v; re(); });
    $('#pg-len').onchange = (e) => { P.len = +e.target.value; save(); };
    // casilla: elegir acorde, dejar que siga el anterior o quitar
    $$('.pg-cell', box).forEach((cell) => cell.onclick = () => {
      const r = +cell.dataset.r; const i = +cell.dataset.i; const cur = P.bars[r][i];
      const m = modal(`<h2 class="sheet-title">${t('prog.bar')} ${r + 1} · ${t('prog.beat')} ${i + 1}</h2>
        ${(() => { const sims = progSimilar(P.mode, cur); return sims.length ? `<h3 class="lbl">${t('ter.simHint')}</h3><div class="pg-pal">${sims.map((tk) => `<button class="pg-chip pg-sim fn-${tk.f}" data-pick="${esc(tk.d)}"><b>${esc(progChordName(tk))}</b><small>${esc(tk.d)}</small></button>`).join('')}</div><h3 class="lbl">${t('prog.chords')}</h3>` : ''; })()}
        <div class="pg-pal">${PROG_PAL[P.mode].map((tk) => `<button class="pg-chip fn-${tk.f} ${tk.d === cur ? 'on' : ''}" data-pick="${esc(tk.d)}"><b>${esc(progChordName(tk))}</b><small>${esc(tk.d)}</small></button>`).join('')}</div>
        <div class="row2"><button class="btn ghost" data-hold>${t('prog.holdBtn')}</button>${cur ? `<button class="btn ghost" data-open-ch>${t('prog.openChord')}</button>` : ''}</div>`, { label: t('prog.pick'), cls: 'sheet' });
      $$('[data-pick]', m.el).forEach((b) => b.onclick = () => { const tk = tok(P.mode, b.dataset.pick); A.strum(progMidis(tk)); P.bars[r][i] = tk.d; P.end = Math.max(P.end ?? 0, r * P.beats + i + 1); P.tpl = null; m.close(); re(); });
      m.el.querySelector('[data-hold]').onclick = () => { P.bars[r][i] = null; P.tpl = null; m.close(); re(); };
      const oc = m.el.querySelector('[data-open-ch]');
      if (oc) oc.onclick = () => { const tk = tok(P.mode, cur); m.close(); S.chord.root = M.mod12(progKeyPc() + tk.o); S.chord.type = tk.q; S.chord.bass = 'root'; save(); go('chords'); };
    });
    $$('[data-pb]', box).forEach((b) => b.onclick = () => { P.bpm = Math.max(40, Math.min(220, P.bpm + +b.dataset.pb)); $('#pg-bpm').textContent = P.bpm; save(); if (A.Prog.playing) startPlay(); });
    bindRadios($('#pg-pat'), '[data-v]', (b) => { P.pat = b.dataset.v; save(); $$('#pg-pat [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); if (A.Prog.playing) startPlay(); });
    $('#pg-loop').onclick = (e) => { P.loop = !P.loop; save(); e.currentTarget.classList.toggle('on', P.loop); e.currentTarget.setAttribute('aria-pressed', P.loop); };
    $('#pg-drum').onchange = (e) => { P.drum = e.target.value; P.click = P.drum === 'click'; save(); if (A.Prog.playing) startPlay(); };
    $('#pg-clear').onclick = () => { P.bars = [Array(P.beats).fill(null), Array(P.beats).fill(null), Array(P.beats).fill(null), Array(P.beats).fill(null)]; P.tpl = null; P.end = 0; re(); };
    $('#pg-save').onclick = () => {
      if (!P.bars.flat().some(Boolean)) { toast(t('prog.empty')); return; }
      P.saved = P.saved || [];
      const name = `${progKeyName()} · ${P.bars.flat().filter(Boolean).slice(0, 4).map((d) => d).join('–')}`;
      P.saved.unshift({ name, sub: `${P.bars.length} ${t('prog.barsShort')} · ${P.bpm} BPM`, key: S.circle.key, mode: P.mode, bars: P.bars.map((b) => b.slice()), bpm: P.bpm, pat: P.pat, drum: P.drum || '' });
      P.saved = P.saved.slice(0, 20); re(); toast(t('prog.savedOk'));
    };
    $$('[data-load]', box).forEach((b) => b.onclick = () => { const sv = P.saved[+b.dataset.load]; S.circle.key = sv.key; Object.assign(P, { mode: sv.mode, bars: sv.bars.map((x) => x.slice()), bpm: sv.bpm, pat: sv.pat, tpl: null, end: sv.bars.length * P.beats }); if (sv.drum != null) P.drum = sv.drum; re(); });
    $$('[data-del]', box).forEach((b) => b.onclick = () => { P.saved.splice(+b.dataset.del, 1); re(); });
    // reproducción: la casilla que suena se marca; el botón sigue al estado real del sonido
    const go2 = $('#pg-go');
    const setBtn = (on) => { go2.classList.toggle('on', on); go2.setAttribute('aria-pressed', on); go2.firstElementChild.textContent = on ? '■' : '▶'; if (!on) $$('.pg-cell.now', box).forEach((x) => x.classList.remove('now')); };
    const allCells = $$('.pg-cell', box);
    function startPlay() {
      const flat = P.bars.flat(); if (!flat.some(Boolean)) { toast(t('prog.empty')); return; }
      const steps = flat.map((d) => (d ? { midis: progMidis(tok(P.mode, d)) } : null));
      const drum = P.drum && P.drum !== 'click' ? A.RHYTHMS.find((r) => r.id === P.drum && P.beats % (r.beats * (r.cut ? 2 : 1)) === 0) || null : null;
      A.Prog.play(steps, P.bpm, { beats: P.beats, pat: P.pat, loop: P.loop, click: P.drum === 'click', drum, onStep: (k) => { allCells.forEach((x, j) => x.classList.toggle('now', j === k)); }, onEnd: () => setBtn(false) });
      setBtn(true); Wake.update();
    }
    go2.onclick = tapGuard(() => { if (A.Prog.playing) { A.Prog.stop(); setBtn(false); } else startPlay(); Wake.update(); });
    setBtn(A.Prog.playing);
    cleanup.push(A.onState((st) => { if (go2.isConnected && !st.prog) setBtn(false); }));
    cleanup.push(() => A.Prog.stop());
  }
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
          <button class="chip big-chip ${ms.countIn ? 'on' : ''}" id="mt-count-chip" aria-pressed="${!!ms.countIn}">🥢 ${t('rhy.countIn')}</button>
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
          ${RHY_GROUPS.map((g) => `<div class="subgroup"><h4>${t(`rhy.g.${g}`)}</h4><div class="rhy-row">${A.RHYTHMS.filter((r) => r.group === g).map((r) => `<button role="radio" class="rhy-btn ${r.id === ms.rhythm ? 'on' : ''}" aria-checked="${r.id === ms.rhythm}" data-rhy="${r.id}"><b>${esc(t(`rhy.n.${r.id}`))}</b><small>${r.sig} · ${t('rhy.suggested', { n: r.bpm })}${r.cut ? ` ${t('rhy.half')}` : ''}</small></button>`).join('')}</div></div>`).join('')}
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
        const nb = gridEl.querySelector(`[data-b="${b}"][data-s="${k}"]`); if (nb) { nb.focus(); if (MT.running) nb.classList.add('pend'); }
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
      rc.innerHTML = `🥁 ${esc(rh ? `${t(`rhy.n.${rh.id}`)} · ${rh.sig}` : t('rhy.click'))} <span aria-hidden="true">▾</span>`;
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
      // cuenta inicial: el número de la cuenta aparece dentro de la casilla de cada tiempo
      if (info && info.kind === 'count') { $$('.mcell.on, .mcell.cnt', gridEl).forEach((c) => { c.classList.remove('on', 'cnt'); c.textContent = ''; }); const c = gridEl.querySelector(`[data-b="${b}"][data-s="0"]`); if (c) { c.classList.add('on', 'cnt'); c.textContent = info.count; } return; }
      $$('.mcell.cnt', gridEl).forEach((c) => { c.classList.remove('cnt'); c.textContent = ''; });
      if (b === 0 && k === 0) $$('.mcell.pend', gridEl).forEach((c) => c.classList.remove('pend'));
      if (k === -1) { polyDot.hidden = false; polyDot.classList.remove('flash'); void polyDot.offsetWidth; polyDot.classList.add('flash'); return; }
      gridEl.classList.toggle('muted', !!(info && info.muted && k === 0));
      $$('.mcell.on', gridEl).forEach((c) => c.classList.remove('on'));
      const c = gridEl.querySelector(`[data-b="${b}"][data-s="${(A.SUBS[MT.sub] || {}).span > 1 ? 0 : k}"]`);
      if (c) c.classList.add('on');
    });
    const goBtn = $('#mt-go');
    const setUi = (on) => { goBtn.classList.toggle('on', on); goBtn.setAttribute('aria-pressed', on); goBtn.setAttribute('aria-label', on ? t('stop') : t('play')); goBtn.firstElementChild.textContent = on ? '■' : '▶'; if (!on) { $$('.mcell.on', gridEl).forEach((c) => c.classList.remove('on')); gridEl.classList.remove('muted'); } };
    goBtn.onclick = tapGuard(() => {
      if (MT.running) { MT.stop(); setUi(false); $$('.mcell.cnt', gridEl).forEach((c) => { c.classList.remove('cnt'); c.textContent = ''; }); } else { applyMetro(ms); MT.start({ countIn: !!ms.countIn }); setUi(true); setTimeout(checkNotes, 400); }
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
    $('#mt-count-chip').onclick = (e) => { ms.countIn = !ms.countIn; save(); e.currentTarget.classList.toggle('on', ms.countIn); e.currentTarget.setAttribute('aria-pressed', ms.countIn); };
    recView($('#mt-rec'), () => { if (!MT.running) { applyMetro(ms); MT.start({ countIn: ms.recCount !== false }); setUi(true); Wake.update(); } });
    document.addEventListener('keydown', onSpace);
    function onSpace(e) { if (e.code === 'Space' && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); goBtn.click(); } }
    cleanup.push(() => { document.removeEventListener('keydown', onSpace); MT.stop(); Wake.update(); });
  };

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
      if (tab === 'scales') { const sc = M.SCALES[S.scale.id]; const sp = M.spellBest(S.scale.root, sc.iv); return { from: 'scales', title: `${M.scaleTitle(M.show(sp.root), sc, S.lang)}` }; }
      if (tab === 'chords') return { from: 'chords', title: chordLabel(S.chord.root, S.chord.type) };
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
          <button class="icon-btn" data-tshare="${tk.id}" aria-label="${t('rec.share')}">📤</button>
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

  /* =========================== Práctica =========================== */
  // [ES, EN, corto, número de intervalo]
  const IVS = [null,
    ['2.ª menor', 'minor 2nd', '♭2', 2], ['2.ª mayor', 'major 2nd', '2', 2], ['3.ª menor', 'minor 3rd', '♭3', 3], ['3.ª mayor', 'major 3rd', '3', 3],
    ['4.ª justa', 'perfect 4th', '4', 4], ['4.ª aumentada (tritono)', 'augmented 4th (tritone)', '♯4', 4], ['5.ª justa', 'perfect 5th', '5', 5], ['6.ª menor', 'minor 6th', '♭6', 6],
    ['6.ª mayor', 'major 6th', '6', 6], ['7.ª menor', 'minor 7th', '♭7', 7], ['7.ª mayor', 'major 7th', '7', 7], ['8.ª justa (octava)', 'perfect octave', '8', 8],
    ['9.ª menor', 'minor 9th', '♭9', 9], ['9.ª mayor', 'major 9th', '9', 9], ['10.ª menor', 'minor 10th', '♭10', 10], ['10.ª mayor', 'major 10th', '10', 10],
    ['11.ª justa', 'perfect 11th', '11', 11], ['11.ª aumentada', 'augmented 11th', '♯11', 11], ['12.ª justa', 'perfect 12th', '12', 12], ['13.ª menor', 'minor 13th', '♭13', 13],
    ['13.ª mayor', 'major 13th', '13', 13], ['14.ª menor', 'minor 14th', '♭14', 14], ['14.ª mayor', 'major 14th', '14', 14], ['15.ª justa (doble octava)', 'double octave', '15', 15]];
  const ivName = (n) => (S.lang === 'en' ? IVS[n][1] : IVS[n][0]);
  // rótulo sin ambigüedad: nombre · semitonos · grado (cifra corta)
  const ivLabel = (n) => `${ivName(n)}: ${n} ${n === 1 ? t('ui.semitono') : t('ui.semitonos')} / ${t('ui.grado2')} ${IVS[n][2]}`;
  const ROOT_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B']; const LPC = [0, 2, 4, 5, 7, 9, 11];
  function spellIv(rootName, semi, num, down) {
    const l0 = LET.indexOf(rootName[0]); const rp = M.pc(rootName);
    const steps = (num - 1) % 7; const li = (((l0 + (down ? -steps : steps)) % 7) + 7) % 7;
    const want = M.mod12(rp + (down ? -semi : semi));
    let acc = M.mod12(want - LPC[li]); if (acc > 6) acc -= 12;
    if (Math.abs(acc) > 2) return M.nameOf(want);
    return LET[li] + (acc > 0 ? '#'.repeat(acc) : 'b'.repeat(-acc));
  }
  const ivFormula = (n) => { const tt = Math.floor(n / 2); const h = n % 2; return `${t('ui2.semis', { n })} = ${[tt ? t(tt > 1 ? 'ui2.tonesN' : 'ui2.tone1', { n: tt }) : '', h ? t('ui2.halfTone') : ''].filter(Boolean).join(' + ')}`; };
  const midiRange = () => { const tun = baseTuning(); return [Math.min(...tun), Math.max(...tun) + S.frets]; };
  // posición (cuerda/traste) de una nota; cerca de un traste de referencia si se da
  function posOf(m, near = null) {
    const tun = baseTuning(); let best = null;
    tun.forEach((o, i) => { const f = m - o; if (f < 0 || f > S.frets) return; const cost = near == null ? f + (f > 12 ? 20 : 0) : Math.abs(f - near) + (Math.abs(f - near) > 4 ? 10 : 0) + i * 0.01; if (!best || cost < best.cost) best = { s: i + 1, f, cost }; });
    return best;
  }
  function ivPair(rootPc, semi, dir, rootMidi = null) {
    const [lo, hi] = midiRange();
    let r = rootMidi;
    if (r == null) { r = lo + (dir === 'down' ? semi : 0); while (M.mod12(r) !== rootPc) r++; }
    const tgt = dir === 'down' ? r - semi : r + semi;
    if (tgt > hi || tgt < lo) return null;
    const pr = posOf(r); const pt = posOf(tgt, pr ? pr.f : null);
    return pr && pt ? { r, tgt, pr, pt } : null;
  }
  const pTimers = [];
  const later = (fn, ms) => { pTimers.push(setTimeout(fn, ms)); };
  function playPair(a, b, dir) {
    if (dir === 'harm') { A.playMidi(a, { dur: 1.6 }); A.playMidi(b, { dur: 1.6 }); return; }
    A.playMidi(a, { dur: 1.1 }); later(() => A.playMidi(b, { dur: 1.3 }), 650);
  }
  const noteGrid = (id, naturals = false) => `<div class="note-grid ${naturals ? 'nat' : ''}" id="${id}" role="group" aria-label="${t('ui.responderNota')}">${M.SHARP.map((_, p) => (naturals && M.SHARP[p].length > 1 ? '' : `<button class="root-btn" data-pc="${p}">${rootLabel(p)}</button>`)).join('')}</div>`;
  const statLine = (o) => `<div class="stats" aria-live="polite"><span>🔥 ${t('ui.racha')} <b>${o.streak}</b></span><span>🏆 ${t('ui.mejor')} <b>${o.best}</b></span><span>🎯 ${t('ui.precision')} <b>${o.n ? Math.round((o.ok / o.n) * 100) : 0}%</b> <small>(${o.ok}/${o.n})</small></span></div>`;
  const scoreOf = (o, ok) => { o.n++; if (ok) { o.ok++; o.streak++; o.best = Math.max(o.best, o.streak); } else o.streak = 0; save(); };
  const fbBoard = (marks, opts = {}) => M.fretboard(neckOpts({ tuning: baseTuning(), from: 0, to: S.frets, marks, tappable: false, names: opts.names !== false, numbers: opts.numbers !== false, aria: t('fbAria', { n: nStrings(), what: opts.what || '' }) })).svg;

  VIEWS.practice = () => {
    const P = S.pr;
    // 0.3.1: la pestaña es Aprendizaje, con dos apartados: Lecciones y Práctica (Intervalos, Oído, Lectura y Reto)
    if (P.tab === 'learn') { P.area = 'learn'; P.tab = 'int'; }
    if (!P.area) P.area = 'learn';
    const learnA = P.area === 'learn';
    const doneN = Object.keys((S.learn && S.learn.done) || {}).length;
    view.innerHTML = `<header class="page-head compact row"><h1>${t('learn.title')}</h1><span class="top-spacer"></span>${headTools('practice')}</header>
      <div id="pr-area" class="area-seg">${seg([['learn', `📘 ${t('learn.lessons')} · ${doneN}/${LESSONS.length}`], ['prac', `🎯 ${t('ui.practica')}`]], P.area, t('learn.title'))}</div>
      ${learnA ? '' : `<div id="pr-tabs" class="tabs4">${seg([['int', t('ui.intervalos')], ['ear', t('ui.oido')], ['read', t('ui.lectura')], ['pocket', `⚡ ${t('blitz')}`]], P.tab, t('ui.practica'))}</div>`}
      <div class="ctx-row">${instrumentBar({ noCapo: true })}</div>
      <div id="pr-box"></div>`;
    bindRadios($('#pr-area'), '[data-v]', (b) => { P.area = b.dataset.v; save(); teardown(); VIEWS.practice(); $(`#pr-area [data-v="${P.area}"]`).focus(); });
    if (!learnA) bindRadios($('#pr-tabs'), '[data-v]', (b) => { P.tab = b.dataset.v; save(); teardown(); VIEWS.practice(); $(`#pr-tabs [data-v="${P.tab}"]`).focus(); });
    bindInstrument(view, () => { teardown(); VIEWS.practice(); });
    cleanup.push(() => { pTimers.forEach(clearTimeout); pTimers.length = 0; });
    const box = $('#pr-box');
    if (learnA) learnView(box); else if (P.tab === 'int') intervalsView(box); else if (P.tab === 'ear') earView(box); else if (P.tab === 'pocket') pocketView(box); else readView(box);
  };


  /* ---------- Cuestionario Blitz (clave interna 'pocket'): rondas de 5 preguntas con 4 opciones cercanas ---------- */
  const PK_LENS = [5, 10, 15, 20]; const PK_FAST = 3000;
  const PK_CH = ['maj', 'm', '7', 'maj7', 'm7', 'dim', 'aug', 'sus2', 'sus4'];
  // distractores musicalmente cercanos (misma fundamental, otra cualidad)
  const PK_NEAR = { maj: ['m', '7', 'sus4', 'aug', 'maj7'], m: ['maj', 'm7', 'dim', 'sus2'], 7: ['maj7', 'maj', 'm7', 'sus4'], maj7: ['7', 'maj', 'm7'], m7: ['m', '7', 'm7b5', 'maj7'], dim: ['m', 'm7b5', 'aug'], aug: ['maj', 'dim', 'sus4'], sus2: ['sus4', 'maj', 'm'], sus4: ['sus2', 'maj', '7'] };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // vecinos en semitonos, sin salir de [lo, hi]
  const nearNums = (n, lo, hi, k) => { const out = []; for (let d = 1; out.length < k && d < 12; d++) { [n - d, n + d].forEach((x) => { if (x >= lo && x <= hi && out.length < k) out.push(x); }); } return out; };
  function pkQuestion(kinds) {
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const [lo, hi] = midiRange();
    if (kind === 'int') {
      const n = Stats.pick('iv', Array.from({ length: 12 }, (_, i) => i + 1), String, true);
      const r = Math.max(lo, Math.min(hi - n, 48 + Math.floor(Math.random() * 12)));
      const opts = shuffle([n, ...nearNums(n, 1, 12, 3)]);
      return { kind, key: String(n), ans: n, opts: opts.map((x) => ({ v: x, label: ivName(x) })), play: () => playPair(r, r + n, 'up'), prompt: t('blitzQInt'), name: ivName(n) };
    }
    if (kind === 'ch') {
      const type = Stats.pick('ch', PK_CH, (x) => x, true);
      const root = Math.floor(Math.random() * 12); const ct = M.CHORD_TYPES.find((x) => x[0] === type);
      const base = 48 + root; const ms = ct[3].map((v) => base + v);
      const opts = shuffle([type, ...shuffle(PK_NEAR[type].slice()).slice(0, 3)]);
      const nm = (ty) => M.chordName(M.nameOf(root), ty);
      return { kind, key: type, ans: type, opts: opts.map((x) => ({ v: x, label: nm(x) })), play: () => A.strum(ms), prompt: t('blitzQCh'), name: nm(type) };
    }
    // oído: referencia Do y luego la nota; opciones a 1–2 semitonos
    const pc = Stats.pick('note', Array.from({ length: 12 }, (_, i) => i), String, true);
    const ref = 60; const m = 60 + pc;
    const opts = shuffle([pc, ...nearNums(pc + 12, 12, 23, 3).map((x) => x - 12)]);
    return { kind: 'ear', key: String(pc), ans: pc, opts: opts.map((x) => ({ v: x, label: M.show(M.nameOf(x)) })), play: () => { A.playMidi(ref, { dur: 0.8 }); later(() => A.playMidi(m, { dur: 1.2 }), 750); }, prompt: t('blitzQEar', { ref: M.show('C') }), name: M.show(M.nameOf(pc)) };
  }
  function pocketView(box) {
    const P = S.pr; const K = P.pk || (P.pk = { f: ['int', 'ch', 'ear'] });
    if (!PK_LENS.includes(K.len)) K.len = 5;
    const PK_LEN_ = () => K.len;
    const KINDS = [['int', `🎯 ${t('blitzKinds.int')}`], ['ch', `🎸 ${t('blitzKinds.ch')}`], ['ear', `👂 ${t('blitzKinds.ear')}`]];
    let run = null;
    box.innerHTML = `<section class="card pk">
        <h2 class="pk-title">⚡ ${t('blitz')}</h2>
        <div class="chip-row" id="pk-f" role="group" aria-label="${t('blitzWhat')}">${KINDS.map(([v, l]) => `<button class="chip ${K.f.includes(v) ? 'on' : ''}" data-k="${v}" aria-pressed="${K.f.includes(v)}">${l}</button>`).join('')}</div>
        <div id="pk-body"></div>
      </section>`;
    const intro = () => {
      run = null;
      const weak = [...Stats.top('iv', (k) => ivName(+k)), ...Stats.top('ch', (k) => (S.lang === 'en' ? QUAL_EN : QUAL_ES)[k] || k), ...Stats.top('note', (k) => M.show(M.nameOf(+k)))].slice(0, 4);
      $('#pk-body').innerHTML = `<p class="lbl small">${t('blitzCount')}</p><div id="pk-len">${seg(PK_LENS.map((n) => [String(n), String(n)]), String(K.len), t('blitzCount'))}</div>
        <p class="muted">${t('blitzIntro', { n: K.len })}</p>
        ${weakList(weak)}
        <button class="btn primary big" id="pk-go" ${K.f.length ? '' : 'disabled'}>⚡ ${t('blitzStart')}</button>`;
      $('#pk-go').onclick = start;
      bindRadios($('#pk-len'), '[data-v]', (b) => { K.len = +b.dataset.v; save(); intro(); $(`#pk-len [data-v="${K.len}"]`).focus(); });
    };
    const start = () => { run = { i: 0, ok: 0, fast: 0, miss: [] }; ask(); };
    const ask = () => {
      pTimers.forEach(clearTimeout); pTimers.length = 0;
      const q = pkQuestion(K.f); run.q = q; run.t0 = performance.now(); run.done = false;
      $('#pk-body').innerHTML = `<div class="pk-top"><span class="pk-prog" aria-label="${esc(t('blitzQ', { i: run.i + 1, n: PK_LEN_() }))}">${Array.from({ length: PK_LEN_() }, (_, i) => `<i class="${i < run.i ? 'done' : i === run.i ? 'now' : ''}"></i>`).join('')}</span><span class="muted small">${run.i + 1}/${PK_LEN_()}</span></div>
        <p class="q-prompt">${esc(q.prompt)}</p>
        <button class="btn ghost" id="pk-rep">🔁 ${t('blitzRepeat')}</button>
        <div class="pk-ans" id="pk-ans">${q.opts.map((o) => `<button class="pk-btn" data-v="${esc(String(o.v))}">${esc(o.label)}</button>`).join('')}</div>
        <p class="feedback" id="pk-fb" role="status"></p>`;
      $('#pk-rep').onclick = () => q.play();
      later(() => q.play(), 150);
      $$('#pk-ans .pk-btn').forEach((b) => b.onclick = () => answer(b));
    };
    const answer = (b) => {
      if (run.done) return; run.done = true;
      const q = run.q; const ms = performance.now() - run.t0;
      const ok = String(q.ans) === b.dataset.v; const fast = ok && ms < PK_FAST;
      Stats.rec(q.kind === 'int' ? 'iv' : q.kind === 'ch' ? 'ch' : 'note', q.key, ok, ms);
      Stats.rec('qt', `pk-${q.kind}`, ok, ms);
      if (ok) { run.ok++; if (fast) run.fast++; } else run.miss.push(q.name);
      $$('#pk-ans .pk-btn').forEach((x) => { x.disabled = true; if (x.dataset.v === String(q.ans)) x.classList.add('good'); else if (x === b) x.classList.add('bad'); });
      $('#pk-fb').className = `feedback ${ok ? 'ok' : 'ko'}`;
      $('#pk-fb').textContent = ok ? `✓ ${fast ? t('blitzExcellent') : t('blitzBuena')}` : t('blitzAlmost', { x: q.name });
      run.i++;
      later(() => (run.i >= PK_LEN_() ? summary() : ask()), ok ? 900 : 1700);
    };
    const summary = () => {
      const msg = run.ok === PK_LEN_() ? t('blitzPerfect') : run.ok >= Math.ceil(PK_LEN_() * 0.6) ? t('blitzGood') : t('blitzRetry');
      $('#pk-body').innerHTML = `<h2>${t('blitzOf', { ok: run.ok, n: PK_LEN_() })} ✓</h2>
        <p><span class="tag fast">${run.fast} ${t('excellent')}</span> <span class="tag slow">${run.ok - run.fast} ${t('good')}</span></p>
        <p>${msg}</p>
        ${run.miss.length ? `<p class="small weak-line">🎯 ${t('blitzReinforce')}: <b>${run.miss.map(esc).join(' · ')}</b></p>` : ''}
        <div class="row2"><button class="btn primary" id="pk-again">⚡ ${t('blitzAgain')}</button><button class="btn ghost" id="pk-end">${t('blitzDone')}</button></div>`;
      $('#pk-again').onclick = start; $('#pk-end').onclick = intro;
      save();
    };
    $$('#pk-f [data-k]').forEach((b) => b.onclick = () => {
      const k = b.dataset.k; const i = K.f.indexOf(k);
      if (i >= 0) { if (K.f.length === 1) return toast(t('blitzKeepOne')); K.f.splice(i, 1); } else K.f.push(k);
      b.classList.toggle('on', K.f.includes(k)); b.setAttribute('aria-pressed', K.f.includes(k)); save();
      if (!run) intro();
    });
    intro();
  }

  /* ---------- Intervalos: consulta y práctica ---------- */
  function intervalsView(box) {
    const P = S.pr;
    box.innerHTML = `<div id="iv-mode">${seg([['ref', t('ui.consulta')], ['det', t('ui.detector')], ['quiz', t('ui.practica2')]], P.im, t('ui.modo'))}</div><div id="iv-body"></div>`;
    bindRadios($('#iv-mode'), '[data-v]', (b) => { P.im = b.dataset.v; save(); pTimers.forEach(clearTimeout); intervalsView(box); $(`#iv-mode [data-v="${P.im}"]`).focus(); });
    const body = $('#iv-body');
    if (P.im === 'ref') ivRef(body); else if (P.im === 'det') ivDet(body); else ivQuiz(body);
  }
  function ivRef(body) {
    const P = S.pr;
    body.innerHTML = `<section class="card">
        <h3 class="lbl">${t('ui.notaRaiz')}</h3>${rootGrid(P.ir, t('ui.notaRaiz'))}
        <label class="field"><span>${t('ui.distancia')}</span><select id="iv-sel"><optgroup label="${t('ui.simples')}">${IVS.slice(1, 13).map((x, i) => `<option value="${i + 1}" ${i + 1 === P.is ? 'selected' : ''}>${esc(ivLabel(i + 1))}</option>`).join('')}</optgroup><optgroup label="${t('ui.compuestos')}">${IVS.slice(13).map((x, i) => `<option value="${i + 13}" ${i + 13 === P.is ? 'selected' : ''}>${esc(ivLabel(i + 13))}</option>`).join('')}</optgroup></select></label>
        <h3 class="lbl">${t('ui.direccion')}</h3>
        <div id="iv-dir">${seg([['up', `↑ ${t('ui.ascendente')}`], ['down', `↓ ${t('ui.descendente')}`], ['harm', `≡ ${t('ui.armonico')}`]], P.idir, t('ui.direccion'))}</div>
      </section>
      <section class="card info" id="iv-info" aria-live="polite"></section>
      <div class="board-scroll" id="iv-board" tabindex="0"></div>`;
    const draw = () => {
      const n = P.is; const down = P.idir === 'down';
      const rn = ROOT_NAMES[P.ir]; const tnm = spellIv(rn, n, IVS[n][3], down);
      const pair = ivPair(P.ir, n, down ? 'down' : 'up');
      $('#iv-info').innerHTML = `<h2>${esc(M.show(rn))} ${down ? '↘' : P.idir === 'harm' ? '+' : '↗'} ${esc(M.show(tnm))}</h2>
        <p><b>${esc(ivName(n))}</b> · ${n} ${t('ui.semitonos')} · ${t('ui.grado2')} ${IVS[n][2]}${n > 12 ? ` <small class="muted">(${t('ui.octava')} + ${esc(ivName(n - 12))})</small>` : ''}</p>
        <p class="small">${t('formula')}: <b>${ivFormula(n)}</b></p>
        <p class="small muted">${n <= 12 ? t('ui2.oneStringFrets', { n }) : t('ui.compuestoSumaUnaOctavaAl')}</p>
        <button class="btn primary" id="iv-play">🔊 ${t('play')}</button>`;
      $('#iv-play').onclick = () => { if (pair) playPair(pair.r, pair.tgt, P.idir); };
      if (pair) {
        const marks = [{ s: pair.pr.s, f: pair.pr.f, kind: 'root', label: M.show(rn) }, { s: pair.pt.s, f: pair.pt.f, kind: 'note', label: IVS[n][2] }];
        $('#iv-board').innerHTML = fbBoard(marks, { what: ivName(n) });
        scrollToFret($('#iv-board'), Math.min(pair.pr.f, pair.pt.f));
      } else $('#iv-board').innerHTML = `<p class="muted small">${t('ui.fueraDelRangoDeEste')}</p>`;
      save();
    };
    bindRadios(body, '.roots .root-btn', (b) => { P.ir = +b.dataset.root; $$('.roots .root-btn', body).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); draw(); });
    $('#iv-sel').onchange = (e) => { P.is = +e.target.value; draw(); };
    bindRadios($('#iv-dir'), '[data-v]', (b) => { P.idir = b.dataset.v; $$('#iv-dir [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); draw(); });
    draw();
  }

  /* ---------- Intervalos: detector inverso (Nota 1 → Nota 2) ---------- */
  // grado corto a partir de número y calidad: 3 · ♭3 · ♯4 · ♭♭7
  const gradeOf = (num, q) => `${{ m: '♭', aug: '♯', dim: [0, 3, 4].includes((num - 1) % 7) ? '♭' : '♭♭' }[q] || ''}${num}`;
  const ivTxt = (num, q) => M.ivText(num, q, S.lang);
  function ivDet(body) {
    const P = S.pr; const D = P.idt || (P.idt = { src: 'grid', comp: false, a: null, b: null });
    const tun = baseTuning();
    const midiOf = (x) => (x == null ? null : D.src === 'neck' ? tun[x.s - 1] + x.f : x.m);
    const nm = (m) => M.nameOf(m, D.src === 'neck' && flatTuning() ? true : undefined);
    body.innerHTML = `<section class="card">
        <div id="ivd-src">${seg([['grid', t('ui.botones')], ['neck', t('ui.mastil')]], D.src, t('ui.entrada'))}</div>
        <p class="det-step" id="ivd-step" role="status"></p>
        <div id="ivd-in"></div>
        <h3 class="lbl">${t('ui.direccion')}</h3>
        <div id="ivd-dir">${seg([['up', `↑ ${t('ui.ascendente')}`], ['down', `↓ ${t('ui.descendente')}`], ['harm', `≡ ${t('ui.armonico')}`]], P.idir, t('ui.direccion'))}</div>
        <label class="field check"><input type="checkbox" id="ivd-comp" ${D.comp ? 'checked' : ''}><span>${t('ui.intervalosCompuestosMasDeUna')}</span></label>
        <button class="btn ghost small" id="ivd-clear">${t('clear')}</button>
      </section>
      <section class="card info" id="ivd-res" aria-live="polite"></section>`;
    const step = () => {
      $('#ivd-step').innerHTML = D.a == null ? `<b>1</b> · ${t('ui.eligeLaNota1')}` : D.b == null ? `<b>2</b> · ${t('ui.eligeLaNota2')} <span class="muted small">(${esc(M.show(nm(midiOf(D.a))))} = ${t('ui.nota1')})</span>` : `✓ ${t('ui.tocaOtraNotaParaEmpezar')}`;
    };
    const tapNote = (x) => {
      if (D.a == null || D.b != null) { D.a = x; D.b = null; } else D.b = x;
      const m = midiOf(x); if (m != null) A.playMidi(m, { dur: 0.9 });
      save(); drawIn(); drawRes();
    };
    const drawIn = () => {
      step();
      const box = $('#ivd-in');
      if (D.src === 'grid') {
        const pa = D.a ? M.mod12(D.a.m) : null; const pb = D.b ? M.mod12(D.b.m) : null;
        box.innerHTML = `<div class="roots" role="group" aria-label="${t('ui.notas2')}">${M.SHARP.map((_, p) => `<button class="root-btn ${p === pa ? 'on' : ''} ${p === pb ? 'on2' : ''}" data-pc="${p}" aria-pressed="${p === pa || p === pb}">${rootLabel(p)}${p === pa ? '<sup>1</sup>' : ''}${p === pb ? '<sup>2</sup>' : ''}</button>`).join('')}</div>`;
        $$('[data-pc]', box).forEach((b) => b.onclick = () => {
          const pc = +b.dataset.pc;
          if (D.a == null || D.b != null) return tapNote({ m: 60 + pc });
          // la Nota 2 se ubica según la dirección (en botones no hay octava real)
          const a = D.a.m; let semi = P.idir === 'down' ? M.mod12(a - pc) : M.mod12(pc - a); if (!semi) semi = 12;
          if (D.comp) semi += 12;
          tapNote({ m: P.idir === 'down' ? a - semi : a + semi });
        });
      } else {
        const marks = [];
        if (D.a) marks.push({ s: D.a.s, f: D.a.f, kind: 'root', label: '1' });
        if (D.b) marks.push({ s: D.b.s, f: D.b.f, kind: 'note', label: '2' });
        box.innerHTML = `<div class="board-scroll" tabindex="0">${M.fretboard(neckOpts({ tuning: baseTuning(), from: 0, to: S.frets, marks, tappable: true, aria: t('ui.mastilTocaDosNotas') })).svg}</div>`;
        $$('.fb-hit', box).forEach((h) => h.addEventListener('pointerdown', () => tapNote({ s: +h.dataset.s, f: +h.dataset.f })));
        if (D.a) scrollToFret($('.board-scroll', box), Math.max(0, Math.min(D.a.f, D.b ? D.b.f : D.a.f) - 1));
      }
    };
    const drawRes = () => {
      const res = $('#ivd-res');
      const m1 = midiOf(D.a); const m2 = midiOf(D.b);
      if (m1 == null || m2 == null) { res.innerHTML = `<p class="muted">${t('ui.eligeDosNotasParaVer')}</p>`; return; }
      const d = m2 - m1; const realDir = d < 0 ? 'down' : 'up';
      const semi = Math.abs(d);
      let shown = semi; let reduced = 0;
      if (!D.comp && semi > 12) { shown = ((semi - 1) % 12) + 1; reduced = semi - shown; } else if (semi > 24) { shown = ((semi - 1) % 12) + 13; reduced = semi - shown; }
      const n1 = nm(m1); const n2 = nm(m2);
      const lo = P.idir === 'harm' ? (d < 0 ? n2 : n1) : n1; const hi = P.idir === 'harm' ? (d < 0 ? n1 : n2) : n2;
      const iv = M.intervalBetween(lo, hi, shown, P.idir === 'harm' ? 'up' : realDir);
      const enh = M.ivEnharmonics(iv.num, shown).filter((e) => e.num <= (D.comp ? 15 : 8));
      const arrow = P.idir === 'harm' ? '+' : realDir === 'down' ? '↘' : '↗';
      const clash = P.idir !== 'harm' && d !== 0 && realDir !== P.idir;
      res.innerHTML = `<h2>${esc(M.show(n1))} ${arrow} ${esc(M.show(n2))}</h2>
        <p class="big-iv"><b>${esc(ivTxt(iv.num, iv.q))}</b></p>
        <p>${shown} ${shown === 1 ? t('ui.semitono') : t('ui.semitonos')} · ${t('ui.grado2')} <b>${gradeOf(iv.num, iv.q)}</b> · ${P.idir === 'harm' ? t('ui.armonico2') : realDir === 'down' ? t('ui.descendente2') : t('ui.ascendente2')}</p>
        ${enh.length ? `<p class="small">${t('ui.enarmonias')}: <b>${enh.map((e) => esc(ivTxt(e.num, e.q))).join(' · ')}</b></p>` : ''}
        ${iv.num > 8 ? `<p class="small muted">${t('ui.compuesto')}: ${t('ui.octava')} + ${esc(ivTxt(iv.num - 7, iv.q))}</p>` : ''}
        ${reduced ? `<p class="small muted">${t(reduced > 12 ? 'ui2.shownSimpleN' : 'ui2.shownSimple1', { n: reduced / 12 })}</p>` : ''}
        ${clash ? `<p class="small weak-line">${realDir === 'down' ? t('ui.laNota2QuedoMas') : t('ui.laNota2QuedoMas2')}</p>` : ''}
        <p class="small">${ivFormula(shown)}</p>
        <button class="btn primary" id="ivd-play">🔊 ${t('play')}</button>`;
      $('#ivd-play').onclick = () => playPair(m1, m2, P.idir);
    };
    bindRadios($('#ivd-src'), '[data-v]', (b) => { D.src = b.dataset.v; D.a = null; D.b = null; save(); ivDet(body); $(`#ivd-src [data-v="${D.src}"]`).focus(); });
    bindRadios($('#ivd-dir'), '[data-v]', (b) => {
      P.idir = b.dataset.v; $$('#ivd-dir [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
      if (D.src === 'grid' && D.a && D.b) { const pc = M.mod12(D.b.m); D.b = null; D.a = { m: D.a.m }; const a = D.a.m; let semi = P.idir === 'down' ? M.mod12(a - pc) : M.mod12(pc - a); if (!semi) semi = 12; if (D.comp) semi += 12; D.b = { m: P.idir === 'down' ? a - semi : a + semi }; }
      save(); drawIn(); drawRes();
    });
    $('#ivd-comp').onchange = (e) => {
      D.comp = e.target.checked;
      if (D.src === 'grid' && D.a && D.b) { const dd = D.b.m - D.a.m; const sg = Math.sign(dd) || 1; let semi = Math.abs(dd); semi = D.comp ? (semi <= 12 ? semi + 12 : semi) : (semi > 12 ? semi - 12 : semi); D.b = { m: D.a.m + sg * semi }; }
      save(); drawRes();
    };
    $('#ivd-clear').onclick = () => { D.a = null; D.b = null; save(); drawIn(); drawRes(); };
    drawIn(); drawRes();
  }
  function ivQuiz(body) {
    const Q = S.pr.iq;
    body.innerHTML = `<section class="card">
        <div class="row2"><label class="field"><span>${t('ui.preguntaPor')}</span><select id="iq-mode"><option value="both">${t('ui.audioMastil')}</option><option value="audio">${t('ui.soloAudio')}</option><option value="neck">${t('ui.soloMastil')}</option></select></label>
        <label class="field"><span>${t('ui.intervalos')}</span><select id="iq-set"><option value="simple">${t('ui.simplesHasta8A')}</option><option value="comp">${t('ui.conCompuestosHasta15A')}</option></select></label></div>
        <label class="field"><span>${t('ui.direccion')}</span><select id="iq-dir"><option value="up">${t('ui.ascendente')}</option><option value="down">${t('ui.descendente')}</option><option value="harm">${t('ui.armonico')}</option><option value="mix">${t('ui.mezcla')}</option></select></label>
        <div id="iq-weakbox"></div>
        <div id="iq-stats"></div>
      </section>
      <section class="card quiz">
        <p class="q-prompt" id="iq-q">${t('ui.queIntervaloEs')}</p>
        <div class="board-scroll" id="iq-board"></div>
        <div class="row2"><button class="btn ghost" id="iq-rep">🔁 ${t('ui.repetir')}</button><button class="btn primary" id="iq-next">${t('ui.siguiente')} →</button></div>
        <div class="ans-grid" id="iq-ans"></div>
        <p class="feedback" id="iq-fb" role="status"></p>
      </section>`;
    $('#iq-mode').value = Q.mode; $('#iq-set').value = Q.set; $('#iq-dir').value = Q.dir;
    let cur = null;
    const ivKeys = () => Array.from({ length: Q.set === 'comp' ? 24 : 12 }, (_, i) => String(i + 1));
    const stats = () => {
      $('#iq-stats').innerHTML = statLine(Q) + weakList(Stats.top('iv', (k) => ivName(+k)));
      $('#iq-weakbox').innerHTML = weakToggle('iq-weak', Q.weak, 'iv', ivKeys());
      $('#iq-weak').onchange = (e) => { Q.weak = e.target.checked; save(); stats(); };
    };
    const ask = () => {
      pTimers.forEach(clearTimeout);
      const max = Q.set === 'comp' ? 24 : 12;
      const [lo, hi] = midiRange();
      let tries = 0; let pair = null; let n; let dir;
      do {
        n = Stats.pick('iv', Array.from({ length: max }, (_, i) => i + 1), (k) => String(k), Q.weak);
        dir = Q.dir === 'mix' ? ['up', 'down', 'harm'][Math.floor(Math.random() * 3)] : Q.dir;
        const r = lo + Math.floor(Math.random() * Math.max(1, hi - lo - 4));
        pair = ivPair(M.mod12(r), n, dir === 'down' ? 'down' : 'up', r);
      } while (!pair && ++tries < 60);
      if (!pair) return;
      const opts = max === 12 ? Array.from({ length: 12 }, (_, i) => i + 1) : [...new Set([n, ...Array.from({ length: 30 }, () => 1 + Math.floor(Math.random() * 24))])].slice(0, 8).sort((a, b) => a - b);
      cur = { n, dir, pair, done: false };
      $('#iq-ans').innerHTML = opts.map((k) => `<button class="ans" data-n="${k}">${esc(ivName(k))}<small>${k} st · ${t('ui.grado3')} ${IVS[k][2]}</small></button>`).join('');
      $('#iq-fb').textContent = ''; $('#iq-fb').className = 'feedback';
      $('#iq-q').textContent = `${t('ui.queIntervaloEs')} (${dir === 'up' ? t('ui.ascendente2') : dir === 'down' ? t('ui.descendente2') : t('ui.armonico2')})`;
      drawBoard(false);
      if (Q.mode !== 'neck') playPair(pair.r, pair.tgt, dir);
      $$('#iq-ans .ans').forEach((b) => b.onclick = () => answer(+b.dataset.n, b));
    };
    const drawBoard = (reveal) => {
      const bd = $('#iq-board');
      if (Q.mode === 'audio' && !reveal) { bd.hidden = true; return; }
      bd.hidden = false;
      const { pair, n } = cur;
      bd.innerHTML = fbBoard([{ s: pair.pr.s, f: pair.pr.f, kind: 'root', label: reveal ? M.show(M.nameOf(pair.r)) : '' }, { s: pair.pt.s, f: pair.pt.f, kind: 'note', label: reveal ? IVS[n][2] : '?' }], { what: t('ui.intervalo') });
      scrollToFret(bd, Math.min(pair.pr.f, pair.pt.f));
    };
    const answer = (k, btn) => {
      if (!cur || cur.done) return;
      cur.done = true;
      const ok = k === cur.n;
      scoreOf(Q, ok); Stats.rec('iv', String(cur.n), ok); Stats.rec('qt', `int-${Q.mode}-${cur.dir}`, ok); save(); stats();
      btn.classList.add(ok ? 'good' : 'bad');
      if (!ok) { const g = $(`#iq-ans [data-n="${cur.n}"]`); if (g) g.classList.add('good'); }
      const fb = $('#iq-fb');
      fb.className = `feedback ${ok ? 'ok' : 'ko'}`;
      fb.textContent = ok ? `✓ ${t('ui.excelente')} ${ivName(cur.n)}` : `${t('ui.casiEra')} ${ivName(cur.n)} (${IVS[cur.n][2]}) · ${t('ui.elegiste')} ${ivName(k)}. ${t('ui.escuchaloOtraVezConRepetir')}`;
      live(fb.textContent);
      drawBoard(true);
    };
    ['#iq-mode', '#iq-set', '#iq-dir'].forEach((id) => { $(id).onchange = () => { Q.mode = $('#iq-mode').value; Q.set = $('#iq-set').value; Q.dir = $('#iq-dir').value; save(); ask(); }; });
    $('#iq-rep').onclick = () => { if (cur) playPair(cur.pair.r, cur.pair.tgt, cur.dir); };
    $('#iq-next').onclick = ask;
    stats(); ask();
  }

  /* ---------- Entrenamiento de oído: nota ---------- */
  const EAR_DIFF = { easy: { fF: 0, fT: 5, nat: true, oct: false, ref: 'a4' }, med: { fF: 0, fT: 12, nat: false, oct: false, ref: 'open' }, hard: { fF: 0, fT: 24, nat: false, oct: true, ref: 'none' } };
  const octName = (m) => `${M.show(M.nameOf(m))}${Math.floor(m / 12) - 1}`;
  function earView(box) {
    const E = S.pr.ear; const tun = baseTuning(); const n = tun.length;
    const cfg = () => (E.diff === 'custom' ? { fF: E.fF, fT: E.fT, nat: E.nat, oct: false, sF: E.sF, sT: E.sT } : { ...EAR_DIFF[E.diff], sF: 1, sT: n });
    box.innerHTML = `<section class="card">
        <h3 class="lbl">${t('ui.dificultad')}</h3>
        <div id="ear-diff">${seg([['easy', t('ui.facil')], ['med', t('ui.media')], ['hard', t('ui.dificil')], ['custom', t('ui.rango')]], E.diff, t('ui.dificultad'))}</div>
        <p class="muted small" id="ear-dhelp"></p>
        <div id="ear-custom" ${E.diff === 'custom' ? '' : 'hidden'}>
          <div class="row2"><label class="field"><span>${t('ui.desdeCuerda')}</span><select id="ear-sF">${tun.map((m, i) => `<option value="${i + 1}" ${i + 1 === E.sF ? 'selected' : ''}>${i + 1} (${esc(tn(m))})</option>`).join('')}</select></label>
          <label class="field"><span>${t('ui.hastaCuerda')}</span><select id="ear-sT">${tun.map((m, i) => `<option value="${i + 1}" ${i + 1 === Math.min(E.sT, n) ? 'selected' : ''}>${i + 1} (${esc(tn(m))})</option>`).join('')}</select></label></div>
          <div class="row2"><label class="field"><span>${t('ui.desdeTraste')}</span><select id="ear-fF">${Array.from({ length: S.frets + 1 }, (_, f) => `<option ${f === E.fF ? 'selected' : ''}>${f}</option>`).join('')}</select></label>
          <label class="field"><span>${t('ui.hastaTraste')}</span><select id="ear-fT">${Array.from({ length: S.frets + 1 }, (_, f) => `<option ${f === Math.min(E.fT, S.frets) ? 'selected' : ''}>${f}</option>`).join('')}</select></label></div>
          <label class="field check"><input type="checkbox" id="ear-nat" ${E.nat ? 'checked' : ''}><span>${t('ui.soloNotasNaturales')}</span></label>
        </div>
        <label class="field"><span>${t('ui.referenciaAntesDeLaNota')}</span><select id="ear-ref"><option value="none">${t('ui.ninguna')}</option><option value="a4">${M.show('A')} (A4 = ${S.a4} Hz)</option><option value="tonic">${t('ui.tonica2')} ${M.show('C')}</option><option value="open">${t('ui.cuerdaAlAireDeEsa')}</option></select></label>
        <div id="ear-weakbox"></div>
        <div id="ear-stats"></div>
      </section>
      <section class="card quiz">
        <div class="row3"><button class="btn primary" id="ear-new">▶ ${t('ui.nuevaNota')}</button><button class="btn ghost" id="ear-rep" disabled>🔁 ${t('ui.repetir')}</button><button class="btn ghost" id="ear-refb" disabled>🎯 ${t('ui.referencia')}</button></div>
        <div id="ear-octbox" hidden><h3 class="lbl">${t('ui.octava2')}</h3><div id="ear-oct"></div></div>
        <div id="ear-grid"></div>
        <p class="feedback" id="ear-fb" role="status"></p>
      </section>
      <section class="card"><h3>${t('ui.historialDeErrores')}</h3><div id="ear-errs"></div></section>`;
    $('#ear-ref').value = E.diff === 'custom' ? E.ref : (E.ref || EAR_DIFF[E.diff].ref);
    let cur = null;
    const help = () => { const c = cfg(); $('#ear-dhelp').textContent = `${t('ui2.earRange', { s1: c.sF, s2: c.sT, f1: c.fF, f2: Math.min(c.fT, S.frets) })}${c.nat ? t('ui2.earNat') : t('ui2.earAll')}${c.oct ? t('ui2.earOct') : ''}.`; };
    const drawGrid = () => {
      const c = cfg();
      $('#ear-grid').innerHTML = noteGrid('ear-notes', c.nat);
      $('#ear-octbox').hidden = !c.oct;
      if (c.oct) {
        const lo = Math.floor(Math.min(...tun) / 12) - 1; const hi = Math.floor((Math.max(...tun) + S.frets) / 12) - 1;
        const octs = []; for (let o = lo; o <= hi; o++) octs.push([String(o), String(o)]);
        if (E.oct < lo || E.oct > hi) E.oct = lo + 1;
        $('#ear-oct').innerHTML = seg(octs, String(E.oct), t('ui.octava2'));
        bindRadios($('#ear-oct'), '[data-v]', (b) => { E.oct = +b.dataset.v; save(); $$('#ear-oct [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); });
      }
      $$('#ear-notes [data-pc]').forEach((b) => b.onclick = () => answer(+b.dataset.pc, b));
    };
    // en "sólo naturales" el historial y la comparación usan sólo ese modo y miden la distancia en notas naturales (grados)
    const drawErrs = () => {
      const nat = cfg().nat;
      const er = nat ? E.errsNat : E.errs;
      const hist = E.hist.filter((h) => !!h.nat === nat);
      const unit = nat ? t('ui.grado4') : t('ui.semitono');
      $('#ear-errs').innerHTML = `<p class="muted small">${nat ? t('ui.modoSoloNotasNaturales') : t('ui.modo12Notas')}</p>
        <div class="stats"><span>±1 ${unit}: <b>${er[1]}</b></span><span>±2: <b>${er[2]}</b></span><span>±3+: <b>${er[3]}</b></span><span>${t('ui.octava2')}: <b>${er.o}</b></span></div>
        ${hist.length ? `<ul class="hist">${hist.slice(0, 12).map((h) => `<li>${t('ui.sono')} <b>${esc(h.p)}</b> · ${t('ui.respondiste')} <b>${esc(h.a)}</b> · <span class="muted">${esc(h.k === 'o' ? t('ui.errorDeOctava') : `${h.d > 0 ? '+' : ''}${h.d} ${nat ? t('ui.grado4') : 'st'}`)}</span></li>`).join('')}</ul>` : `<p class="muted small">${t('ui.sinErroresTodaviaEnEste')}</p>`}`;
      $('#ear-stats').innerHTML = statLine(E) + weakList(Stats.top('note', (k) => M.show(M.nameOf(+k))));
      $('#ear-weakbox').innerHTML = weakToggle('ear-weak', E.weak, 'note', Array.from({ length: 12 }, (_, i) => String(i)));
      $('#ear-weak').onchange = (e) => { E.weak = e.target.checked; save(); drawErrs(); };
    };
    const NAT = [0, 2, 4, 5, 7, 9, 11];
    const playRef = () => {
      if (!cur) return;
      const r = $('#ear-ref').value;
      if (r === 'a4') A.playMidi(69, { dur: 1 });
      else if (r === 'tonic') A.playMidi(60, { dur: 1 });
      else if (r === 'open') A.playMidi(tun[cur.s - 1], { dur: 1 });
    };
    const newNote = () => {
      pTimers.forEach(clearTimeout);
      const c = cfg();
      const sA = Math.min(c.sF, c.sT); const sB = Math.max(c.sF, c.sT); const fA = Math.min(c.fF, c.fT, S.frets); const fB = Math.min(Math.max(c.fF, c.fT), S.frets);
      const cells = [];
      for (let st = sA; st <= Math.min(sB, n); st++) for (let f = fA; f <= fB; f++) { const m = tun[st - 1] + f; if (c.nat && M.SHARP[M.mod12(m)].length > 1) continue; if (cur && cur.m === m) continue; cells.push({ s: st, f, m }); }
      if (!cells.length) { toast(t('ui.elRangoNoTieneNotas')); return; }
      cur = { ...Stats.pick('note', cells, (x) => String(M.mod12(x.m)), E.weak), done: false };
      $('#ear-fb').textContent = t('ui.escuchaYEligeLaNota'); $('#ear-fb').className = 'feedback';
      $('#ear-rep').disabled = false; $('#ear-refb').disabled = $('#ear-ref').value === 'none';
      $$('#ear-notes [data-pc]').forEach((b) => b.classList.remove('good', 'bad'));
      const hasRef = $('#ear-ref').value !== 'none';
      if (hasRef) { playRef(); later(() => A.playMidi(cur.m, { dur: 1.4 }), 1100); } else A.playMidi(cur.m, { dur: 1.4 });
    };
    const answer = (p, btn) => {
      if (!cur || cur.done) { if (!cur) toast(t('ui.primeroTocaNuevaNota')); return; }
      const c = cfg();
      const pcOk = p === M.mod12(cur.m);
      const octOk = !c.oct || Math.floor(cur.m / 12) - 1 === E.oct;
      const ok = pcOk && octOk;
      cur.done = true;
      scoreOf(E, ok);
      Stats.rec('note', String(M.mod12(cur.m)), ok); Stats.rec('qt', `oido-${E.diff}${c.nat ? '-nat' : ''}`, ok);
      Stats.rec('pos', `${tuningKey()}:${cur.s}-${cur.f}`, ok);
      btn.classList.add(ok ? 'good' : 'bad');
      const where = `${t('stringN', { n: cur.s })}, ${t('fretAbbr')} ${cur.f}`;
      const fb = $('#ear-fb');
      if (ok) { fb.className = 'feedback ok'; fb.textContent = `✓ ${t('ui.excelente')} ${c.oct ? octName(cur.m) : M.show(M.nameOf(cur.m))} · ${where}`; } else {
        let d = M.mod12(p - cur.m); if (d > 6) d -= 12;
        if (c.nat) { // distancia en notas naturales (grados): Mi→Fa = 1, Do→Mi = 2
          let k = NAT.indexOf(p) - NAT.indexOf(M.mod12(cur.m)); if (k > 3) k -= 7; if (k < -3) k += 7; d = k;
        }
        const kind = pcOk ? 'o' : 's';
        const bucket = c.nat ? E.errsNat : E.errs;
        if (kind === 'o') bucket.o++; else bucket[Math.min(3, Math.abs(d))]++;
        E.hist.unshift({ p: octName(cur.m), a: `${M.show(M.nameOf(p))}${c.oct ? E.oct : ''}`, d, k: kind, nat: !!c.nat }); E.hist = E.hist.slice(0, 40); save();
        const g = $(`#ear-notes [data-pc="${M.mod12(cur.m)}"]`); if (g) g.classList.add('good');
        fb.className = 'feedback ko';
        fb.textContent = `${t('ui.casiEra')} ${octName(cur.m)} (${where}) · ${kind === 'o' ? t('ui.notaCorrectaOctavaEquivocada') : `${d > 0 ? '+' : ''}${d} ${c.nat ? t('ui.grados2') : t('ui.semitonos')}`}`;
      }
      live(fb.textContent); drawErrs();
    };
    bindRadios($('#ear-diff'), '[data-v]', (b) => { E.diff = b.dataset.v; if (E.diff !== 'custom') E.ref = EAR_DIFF[E.diff].ref; save(); cur = null; earView(box); $(`#ear-diff [data-v="${E.diff}"]`).focus(); });
    ['#ear-sF', '#ear-sT', '#ear-fF', '#ear-fT'].forEach((id) => { $(id).onchange = (e) => { E[id.slice(5)] = +e.target.value; save(); help(); cur = null; }; });
    $('#ear-nat').onchange = (e) => { E.nat = e.target.checked; save(); help(); drawGrid(); drawErrs(); cur = null; };
    $('#ear-ref').onchange = (e) => { E.ref = e.target.value; save(); if (cur) $('#ear-refb').disabled = E.ref === 'none'; };
    $('#ear-new').onclick = newNote;
    $('#ear-rep').onclick = () => { if (cur) A.playMidi(cur.m, { dur: 1.4 }); };
    $('#ear-refb').onclick = playRef;
    help(); drawGrid(); drawErrs();
  }

  /* ---------- Lectura de diapasón cronometrada (anti-deducción) ---------- */
  // umbral realista para responder con 12 botones: "Excelente" hasta 2,8 s (configurable 2,5–3,0 s en el futuro)
  const FAST_MS = 2800;
  const RD_ZONES = [['all', t('ui.todoElMastil'), 0, 24], ['z0', t('ui.trastes04'), 0, 4], ['z5', t('ui.trastes59'), 5, 9], ['z10', t('ui.trastes1014'), 10, 14], ['z15', t('ui.trastes15'), 15, 24]];
  const zoneOf = (f) => (f <= 4 ? 'z0' : f <= 9 ? 'z5' : f <= 14 ? 'z10' : 'z15');
  const median = (a) => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); const h = b.length >> 1; return b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2; };
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  // refuerzo positivo: Excelente (memoria consolidada) · Buena (acierto deductivo) · A repasar (sin castigo)
  const tagOf = (ok, ms) => (!ok ? ['fail', t('ui.aRepasar')] : ms <= FAST_MS ? ['fast', t('ui.excelente2')] : ['slow', t('ui.buena')]);
  const fmtS = (ms) => `${(ms / 1000).toFixed(ms < 10000 ? 2 : 1)}s`;
  function readView(box) {
    const R = S.pr.rd; const tun = baseTuning(); const n = tun.length;
    const posKeys = () => { const out = []; for (let st = 1; st <= n; st++) for (let fr = 0; fr <= S.frets; fr++) out.push(`${tuningKey()}:${st}-${fr}`); return out; };
    const zones = RD_ZONES.map(([id, , a, b]) => [id, [t('ui.todoElMastil'), t('ui.trastes04'), t('ui.trastes59'), t('ui.trastes1014'), t('ui.trastes15')][RD_ZONES.findIndex((z) => z[0] === id)], a, b]);
    // 0.2.4.9: dos modos de lectura: nombrar la nota marcada, o "Toca la nota" (minijuego)
    const modeSeg = `<div id="rd-mode" class="rd-mode">${seg([['name', t('tapg.rdName')], ['tap', `🎯 ${t('tapg.title')}`]], R.mode === 'tap' ? 'tap' : 'name', t('ui.lectura'))}</div>`;
    const bindMode = () => bindRadios($('#rd-mode'), '[data-v]', (b) => { R.mode = b.dataset.v; save(); teardown(); VIEWS.practice(); $(`#rd-mode [data-v="${R.mode}"]`).focus(); });
    if (R.mode === 'tap') { box.innerHTML = modeSeg; bindMode(); tapView(box); return; }
    box.innerHTML = `${modeSeg}<section class="card" id="rd-setup">
        <p class="small">${t('ui.apareceUnaMarcaEnEl')}</p>
        <div class="row2"><label class="field"><span>${t('ui.zona')}</span><select id="rd-zone">${zones.map(([id, l]) => `<option value="${id}" ${id === R.zone ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="field"><span>${t('ui.preguntas')}</span><select id="rd-len">${[10, 20, 30, 50].map((v) => `<option ${v === R.len ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
        <label class="field check"><input type="checkbox" id="rd-hs" ${R.hideStr ? 'checked' : ''}><span>${t('ui.ocultarNombresDeCuerdas')}</span></label>
        <label class="field check"><input type="checkbox" id="rd-hf" ${R.hideFret ? 'checked' : ''}><span>${t('ui.ocultarNumerosDeTraste')}</span></label>
        <div id="rd-weakbox">${weakToggle('rd-weak', R.weak, 'pos', posKeys())}</div>
        ${weakList(Stats.top('pos', (k) => { const [st, fr] = k.split(':')[1].split('-'); return `${t('ui.cuerda')} ${st}, ${t('ui.traste')} ${fr}`; }, (k) => k.startsWith(`${tuningKey()}:`), FAST_MS))}
        <button class="btn primary big" id="rd-start">⏱ ${t('ui.empezar')}</button>
      </section>
      <section class="card quiz" id="rd-run" hidden>
        <div class="rd-top"><b id="rd-prog"></b><span id="rd-last" class="muted small"></span><button class="btn ghost small" id="rd-stop">■ ${t('stop')}</button></div>
        <div class="board-scroll" id="rd-board"></div>
        <div id="rd-grid">${noteGrid('rd-notes')}</div>
      </section>
      <section class="card" id="rd-sum" hidden aria-live="polite"></section>
      <section class="card"><h3>${t('ui.acumuladoPorCuerda')}</h3><div id="rd-hist"></div></section>`;
    const save2 = () => { R.zone = $('#rd-zone').value; R.len = +$('#rd-len').value; R.hideStr = $('#rd-hs').checked; R.hideFret = $('#rd-hf').checked; save(); };
    ['#rd-zone', '#rd-len', '#rd-hs', '#rd-hf'].forEach((id) => { $(id).onchange = save2; });
    const bindWeak = () => { $('#rd-weak').onchange = (e) => { R.weak = e.target.checked; save(); $('#rd-weakbox').innerHTML = weakToggle('rd-weak', R.weak, 'pos', posKeys()); bindWeak(); }; };
    bindWeak();
    const SHORT = { fast: t('ui.excelente2'), slow: t('ui.buena'), fail: t('ui.aRepasar2') };
    const table = (groups, label) => `<table class="rd-table"><thead><tr><th scope="col">${label}</th><th scope="col">${t('ui.acierto')}</th><th scope="col"><abbr title="${t('ui.promedio')}">⌀</abbr></th><th scope="col">${t('ui.med')}</th><th scope="col"><span class="sr-only">${t('ui.etiqueta')}</span></th></tr></thead><tbody>${groups.map((g) => { const tm = g.times; const md = median(tm); const acc = g.n ? g.ok / g.n : 0; const tg = !g.n ? ['', '—'] : acc < 0.6 ? ['fail', t('ui.aRepasar')] : tagOf(true, md); return `<tr><th scope="row">${esc(g.label)}</th><td>${g.n ? Math.round(acc * 100) : 0}%<small> ${g.ok}/${g.n}</small></td><td>${tm.length ? fmtS(mean(tm)) : '—'}</td><td>${tm.length ? fmtS(md) : '—'}</td><td><span class="tag ${tg[0]}" title="${esc(tg[1])}">${esc(SHORT[tg[0]] || tg[1])}</span></td></tr>`; }).join('')}</tbody></table>`;
    const drawHist = () => {
      const g = tun.map((m, i) => ({ label: `${i + 1} · ${tn(m)}`, n: 0, ok: 0, times: [] }));
      const pre = `${tuningKey()}:`; let any = false;
      Object.entries(S.pr.stats.pos || {}).forEach(([k, v]) => { if (!k.startsWith(pre)) return; const st = +k.slice(pre.length).split('-')[0]; if (!g[st - 1]) return; any = true; g[st - 1].n += v.n; g[st - 1].ok += v.ok; g[st - 1].times.push(...v.t); });
      $('#rd-hist').innerHTML = any ? `${table(g, t('strings'))}<p class="muted small">${t('ui.porAfinacionActiva')}: ${esc(tuningName())}</p>` : `<p class="muted small">${t('ui.todaviaNoHayMedicionesCon')}</p>`;
    };
    drawHist();
    bindMode();
    let run = null;
    const next = () => {
      const z = zones.find((x) => x[0] === R.zone) || zones[0];
      const fA = z[2]; const fB = Math.min(z[3], S.frets);
      let s; let f; let tries = 0;
      const cands = []; for (let st = 1; st <= n; st++) for (let fr = fA; fr <= fB; fr++) if (!run.recent.includes(`${st}-${fr}`)) cands.push({ s: st, f: fr });
      ({ s, f } = Stats.pick('pos', cands, (c) => `${tuningKey()}:${c.s}-${c.f}`, R.weak, FAST_MS)); tries = 0;
      run.recent.push(`${s}-${f}`); if (run.recent.length > 4) run.recent.shift();
      run.cur = { s, f, m: tun[s - 1] + f };
      $('#rd-prog').textContent = `${run.res.length + 1} / ${R.len}`;
      $$('#rd-notes [data-pc]').forEach((b) => { b.classList.remove('good', 'bad'); b.disabled = false; });
      const bd = $('#rd-board');
      bd.innerHTML = fbBoard([{ s, f, kind: 'note', label: '?' }], { names: !R.hideStr, numbers: !R.hideFret, what: t('ui.lectura') });
      scrollToFret(bd, f);
      run.t0 = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => { run.t0 = performance.now(); }));
    };
    const answer = (p, btn) => {
      if (!run || !run.cur || !run.t0) return;
      const ms = Math.round(performance.now() - run.t0);
      const c = run.cur; run.cur = null;
      const ok = p === M.mod12(c.m);
      Stats.rec('pos', `${tuningKey()}:${c.s}-${c.f}`, ok, ms);
      Stats.rec('note', String(M.mod12(c.m)), ok, ms);
      Stats.rec('qt', 'lectura', ok, ms);
      save();
      run.res.push({ ...c, ms, ok });
      btn.classList.add(ok ? 'good' : 'bad');
      if (!ok) { const g = $(`#rd-notes [data-pc="${M.mod12(c.m)}"]`); if (g) g.classList.add('good'); }
      $$('#rd-notes [data-pc]').forEach((b) => { b.disabled = true; });
      $('#rd-last').textContent = `${ok ? '✓' : '✗'} ${M.show(M.nameOf(c.m))} · ${fmtS(ms)} · ${tagOf(ok, ms)[1]}`;
      later(() => { if (run.res.length >= R.len) finish(); else next(); }, ok ? 350 : 1100);
    };
    const finish = () => {
      const res = run.res; run = null;
      $('#rd-run').hidden = true; $('#rd-setup').hidden = false;
      const sum = $('#rd-sum'); sum.hidden = !res.length;
      if (!res.length) return;
      const okN = res.filter((r) => r.ok).length;
      const times = res.map((r) => r.ms);
      const counts = { fast: 0, slow: 0, fail: 0 }; res.forEach((r) => counts[tagOf(r.ok, r.ms)[0]]++);
      const slow = res.slice().sort((a, b) => (b.ok ? b.ms : b.ms + 1e6) - (a.ok ? a.ms : a.ms + 1e6)).slice(0, 3);
      const byStr = tun.map((m, i) => { const rs = res.filter((r) => r.s === i + 1); return { label: `${i + 1} · ${tn(m)}`, n: rs.length, ok: rs.filter((r) => r.ok).length, times: rs.filter((r) => r.ok).map((r) => r.ms) }; }).filter((g) => g.n);
      const byZone = ['z0', 'z5', 'z10', 'z15'].map((z, k) => { const rs = res.filter((r) => zoneOf(r.f) === z); return { label: [t('ui.trastes04'), t('ui.trastes59'), t('ui.trastes1014'), t('ui.trastes15')][k], n: rs.length, ok: rs.filter((r) => r.ok).length, times: rs.filter((r) => r.ok).map((r) => r.ms) }; }).filter((g) => g.n);
      sum.innerHTML = `<h2>${t('ui.resumen')}</h2>
        <div class="stats"><span>🎯 <b>${Math.round((okN / res.length) * 100)}%</b> (${okN}/${res.length})</span><span>⌀ <b>${fmtS(mean(times))}</b></span><span>${t('ui.mediana')} <b>${fmtS(median(times))}</b></span></div>
        <div class="stats"><span class="tag fast">${t('ui.excelente2')}: ${counts.fast}</span><span class="tag slow">${t('ui.buena')}: ${counts.slow}</span><span class="tag fail">${t('ui.aRepasar')}: ${counts.fail}</span></div>
        <h3>${t('ui.n3PosicionesParaSeguirPracticand')}</h3>
        <ol class="slow-list">${slow.map((r) => `<li><b>${t('stringN', { n: r.s })}, ${t('fretAbbr')} ${r.f}</b> → ${esc(M.show(M.nameOf(r.m)))} · ${fmtS(r.ms)} · <span class="tag ${tagOf(r.ok, r.ms)[0]}">${tagOf(r.ok, r.ms)[1]}</span></li>`).join('')}</ol>
        <div class="board-scroll">${fbBoard(slow.map((r, i) => ({ s: r.s, f: r.f, kind: r.ok ? 'note' : 'alt', label: String(i + 1) })), { what: t('ui.posicionesParaSeguirPracticando') })}</div>
        <h3>${t('ui.porCuerda')}</h3>${table(byStr, t('strings'))}
        <h3>${t('ui.porZona')}</h3>${table(byZone, t('ui.zona'))}
        <p class="muted small">${t('ui2.readLegend', { s: S.lang === 'en' ? String(FAST_MS / 1000) : String(FAST_MS / 1000).replace('.', ',') })}</p>`;
      drawHist();
      sum.scrollIntoView({ block: 'start' });
    };
    $$('#rd-notes [data-pc]').forEach((b) => b.onclick = () => answer(+b.dataset.pc, b));
    $('#rd-start').onclick = () => { save2(); run = { res: [], recent: [], cur: null, t0: 0 }; $('#rd-setup').hidden = true; $('#rd-sum').hidden = true; $('#rd-run').hidden = false; next(); $('#rd-run').scrollIntoView({ block: 'start' }); };
    $('#rd-stop').onclick = () => { pTimers.forEach(clearTimeout); if (run) finish(); };
  }

  /* ---------- 0.3: Aprendizaje (Práctica → 📘 Aprendizaje) ----------
     Lecciones cortas (3 a 5 minutos): explicación breve, 4 a 5 ejercicios y un tip, con "Ir a la herramienta".
     Los ejercicios se generan al azar con el motor musical (misma ortografía auditada que el resto de OBI), así cada
     repetición es distinta. Tipos: pregunta, oído, buscar en el mástil, marcar un acorde, ritmo y micrófono (opcional).
     Calificación: Excelente (a la primera), Buena (tras un error), A repasar (se muestra la respuesta). Sin rachas ni puntos.
     El contenido está en castellano (la traducción vendrá después, como el manual). */
  const LN = (n) => M.show(n);
  const MAJ_IV = [0, 2, 4, 5, 7, 9, 11]; const MIN_IV = [0, 2, 3, 5, 7, 8, 10];
  const QUAL7 = ['maj', 'm', 'm', 'maj', 'maj', 'm', 'dim'];
  const lPick = (a) => a[Math.floor(Math.random() * a.length)];
  const lShuf = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const keyNotesOf = (name) => M.spell(name, MAJ_IV);
  const minNotesOf = (name) => M.spell(name, MIN_IV);
  const chordOf = (notes, d) => M.chordName(notes[d], QUAL7[d]);
  const LNAT = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  // alteraciones de una tonalidad en el orden de la armadura (♯: Fa Do Sol Re La Mi Si; ♭: Si Mi La Re Sol Do Fa)
  const SIG_ORDER = { '#': 'FCGDAEB', b: 'BEADGCF' };
  const sigList = (k, ch) => keyNotesOf(k).filter((n) => n.includes(ch)).sort((a, b) => SIG_ORDER[ch].indexOf(a[0]) - SIG_ORDER[ch].indexOf(b[0])).map(LN).join(', ');
  // opciones: la correcta + distractores únicos, mezcladas
  const lOpts = (right, wrongs) => { const w = [...new Set(wrongs.filter((x) => x !== right))].slice(0, 3); const all = lShuf([right, ...w]); return { opts: all, ok: all.indexOf(right) }; };
  const lMidiOf = (name, oct = 3) => 12 * (oct + 1) + M.pc(name);
  const triMidis = (rootPc, iv, base = 48) => iv.map((v) => base + rootPc + v);
  const playSeq = (ms, gap = 420) => ms.forEach((m, i) => setTimeout(() => A.playMidi(m, { dur: 0.9, raw: true }), i * gap));
  const playChords = (list, gap = 900) => list.forEach((ms, i) => setTimeout(() => A.strum(ms), i * gap));
  const scaleMidis = (rootPc, iv) => [...iv, 12].map((v) => 48 + rootPc + v);
  const lowStrings = (k) => { const n = nStrings(); return Array.from({ length: k }, (_, i) => n - i); };

  /* 0.3.1: cada lección es una secuencia de tarjetas: explicación (con ejemplo para escuchar o ver en el mástil) y ejercicio,
     intercalados. build() genera todo de nuevo en cada repetición. Los textos usan {C}, {F#}… para escribir las notas en la
     notación elegida. Solo los ejercicios se califican. */
  const T = (h, p, demo) => ({ t: 'text', h, p, demo });
  const lowS = () => nStrings(); // número de la cuerda más grave
  const openOf = (s) => baseTuning()[s - 1];
  // ejemplo en el mástil: notas en una cuerda o grupo de casillas
  const neckDemo = (cells, from = 0, to = 12) => ({ neck: { cells, from, to } });
  const strCells = (s, frets) => frets.map((f) => ({ s, f }));
  const chordMs = (n, d) => { const ct = M.CHORD_TYPES.find((c) => c[0] === QUAL7[d])[3]; const r = 48 + M.pc(n[d]); return ct.map((v) => r + v); };

  const LESSONS = [
    { id: 'notas', title: 'Las notas del mástil', go: 'practice:read',
      tip: 'Aprende primero las notas de las dos cuerdas más graves: son las fundamentales de casi todos los acordes con cejilla. Con ellas ya puedes ubicar cualquier acorde.',
      build: () => {
        const n = lowS(); const op = openOf(n); const fE = M.mod12(4 - op); const nat = lPick(LNAT);
        const s = lPick([n, n - 1, n - 2]); const ans = lPick(LNAT); const f = M.mod12(M.pc(ans) - openOf(s));
        const natCells = strCells(n, Array.from({ length: 13 }, (_, k) => k).filter((k) => [0, 2, 4, 5, 7, 9, 11].includes(M.mod12(op + k))));
        const mn = lPick(LNAT);
        return [
          T('Las siete notas naturales', ['En música hay siete notas con nombre propio: {C}, {D}, {E}, {F}, {G}, {A} y {B}. Se llaman notas naturales. Después de {B} vuelve a aparecer {C}, pero más aguda: esa distancia se llama octava.', 'En la guitarra, cada traste sube la nota un semitono, que es la distancia más pequeña que usamos. Dos semitonos (dos trastes) forman un tono.', `Abajo ves las notas naturales en la cuerda ${n}, la más grave.`], neckDemo(natCells)),
          T('Dónde hay un traste entre notas y dónde no', ['Entre casi todas las notas naturales hay un tono, es decir, dos trastes: entre {C} y {D}, entre {D} y {E}, entre {F} y {G}, entre {G} y {A}, y entre {A} y {B}. Entre esas notas queda un traste libre, que es la nota con ♯ o ♭.', 'Hay dos excepciones: entre {E} y {F}, y entre {B} y {C}, hay solo un semitono. En el mástil, esas notas quedan juntas, una directamente al lado de la otra, sin ningún traste entre ellas.', `Por ejemplo, en la cuerda ${n}: el {E} está en el traste ${fE} y el {F} en el traste ${fE + 1}.`], neckDemo(strCells(n, [fE, fE + 1]))),
          { t: 'quiz', q: '¿Entre qué notas naturales hay solo un semitono, es decir, entre cuáles no queda ningún traste de por medio?', ...lOpts('{E} y {F}, y {B} y {C}', ['{C} y {D}, y {F} y {G}', '{A} y {B}, y {D} y {E}', '{G} y {A}, y {C} y {D}']), why: '{E}–{F} y {B}–{C} están en trastes juntos. Entre las demás notas naturales hay dos trastes, y en el del medio está la nota con ♯ o ♭.' },
          { t: 'quiz', q: `¿Qué nota suena en la cuerda ${s}, traste ${f}?`, ...lOpts(LN(ans), lShuf(LNAT).map(LN)), why: `La cuerda ${s} al aire es ${LN(M.nameOf(openOf(s)))}. Si subes ${f} trastes (contando tonos y semitonos), llegas a ${LN(ans)}.` },
          T('Las notas se repiten', ['Al llegar al traste 12, la cuerda suena exactamente una octava más aguda que al aire: es la misma nota. Desde ahí, todo el mástil se repite. Por eso basta con aprender los primeros 12 trastes.', 'La misma nota también aparece en otras cuerdas. En afinación estándar, la octava de una nota está dos cuerdas más abajo (hacia las cuerdas delgadas) y dos trastes más adelante. Si en ese camino cruzas de la 3.ª a la 2.ª cuerda, son tres trastes.']),
          { t: 'find', q: `Toca todos los ${LN(nat)} de las cuerdas ${n - 1} y ${n}, desde el aire hasta el traste 12.`, pcs: [M.pc(nat)], strings: [n, n - 1], from: 0, to: 12, all: true, why: `En cada cuerda, el ${LN(nat)} aparece una vez antes del traste 12 y se repite en el traste 12 si es la nota al aire.` },
          { t: 'mic', q: `Toca un ${LN(mn)} en tu guitarra, en cualquier cuerda y octava.`, pc: M.pc(mn), why: `Cualquier ${LN(mn)} vale. Si no quieres usar el micrófono, tócalo en el mástil de la pantalla.` },
        ];
      } },
    { id: 'intervalos', title: 'Los intervalos que más se usan', go: 'practice:int',
      tip: 'Asocia cada intervalo con el comienzo de una canción que conozcas: se recuerda mejor que el número de semitonos.',
      build: () => {
        const r = 45 + Math.floor(Math.random() * 7);
        const two = (iv) => () => { playSeq([r, r + iv]); setTimeout(() => { A.playMidi(r, { dur: 1.2, raw: true }); A.playMidi(r + iv, { dur: 1.2, raw: true }); }, 950); };
        const big = lPick([[7, '5.ª justa'], [12, 'Octava']]); const thd = lPick([[3, '3.ª menor'], [4, '3.ª mayor']]);
        const iq = lPick([['3.ª menor', 3], ['3.ª mayor', 4], ['5.ª justa', 7], ['octava', 12]]);
        const root = lPick(['A', 'D', 'E', 'G', 'C', 'B']); const five = M.letterFor(root, 5, M.pc(root) + 7);
        return [
          T('Qué es un intervalo', ['Un intervalo es la distancia entre dos notas. En la guitarra se mide de forma muy simple: se cuentan los trastes en una misma cuerda. Cada traste es un semitono.', 'Los intervalos se nombran con un número ordinal: 2.ª, 3.ª, 5.ª… Ese número cuenta las notas naturales desde la primera hasta la segunda, incluyendo las dos. De {C} a {E} hay una 3.ª, porque se cuentan {C}, {D} y {E}.']),
          T('Los cuatro que más vas a usar', ['3.ª menor: 3 semitonos (3 trastes). Suena oscura.', '3.ª mayor: 4 semitonos. Suena luminosa.', '5.ª justa: 7 semitonos. Suena abierta y firme; es el intervalo del power chord.', 'Octava: 12 semitonos. Es la misma nota, más aguda.', 'Escucha cada uno: primero suenan las dos notas por separado y luego juntas.'], { plays: [['3.ª menor', two(3)], ['3.ª mayor', two(4)], ['5.ª justa', two(7)], ['Octava', two(12)]] }),
          { t: 'quiz', q: `¿Cuántos semitonos tiene una ${iq[0]}?`, ...lOpts(String(iq[1]), ['2', '3', '4', '5', '7', '12']), why: `La ${iq[0]} tiene ${iq[1]} semitonos: son ${iq[1]} trastes en la misma cuerda.` },
          { t: 'quiz', q: 'Escucha: suenan dos notas, una tras otra y luego juntas. ¿Qué intervalo es?', play: two(big[0]), ...lOpts(big[1], ['3.ª mayor', '5.ª justa', 'Octava']), why: `Era una ${big[1] === 'Octava' ? 'octava' : '5.ª justa'} (${big[0]} semitonos). La octava suena casi como la misma nota; la 5.ª, abierta pero claramente distinta.` },
          T('La 3.ª decide el carácter', ['De todos los intervalos, la 3.ª es la que hace que algo suene mayor (alegre, luminoso) o menor (triste, oscuro). La diferencia entre las dos es un solo semitono: un traste.']),
          { t: 'quiz', q: 'Escucha: ¿3.ª mayor o 3.ª menor?', play: two(thd[0]), ...lOpts(thd[1], ['3.ª mayor', '3.ª menor']), why: `Era una ${thd[1]} (${thd[0]} semitonos).` },
          { t: 'find', q: `Toca la 5.ª justa de ${LN(root)}: busca un ${LN(five)} en cualquier cuerda. Pista: está 7 trastes más arriba en la misma cuerda; en afinación estándar, también en la cuerda de al lado (más delgada), dos trastes más arriba, salvo al cruzar de la 3.ª a la 2.ª cuerda, donde son tres.`, pcs: [M.pc(root) + 7], strings: null, from: 0, to: 12, all: false, why: `La 5.ª justa de ${LN(root)} es ${LN(five)}: 7 semitonos más arriba.` },
        ];
      } },
    { id: 'triadas', title: 'Tríadas: mayor y menor', go: 'chords',
      tip: 'Toca un acorde mayor y luego baja solo su 3.ª un traste: escucharás cómo pasa a menor sin mover nada más.',
      build: () => {
        const r = lPick([0, 2, 4, 5, 7, 9]); const ty = lPick(['maj', 'm']); const sp = M.spellChord(r, ty === 'm' ? [0, 3, 7] : [0, 4, 7], ty);
        const er = lPick([0, 2, 4, 5, 7, 9, 11]); const ety = lPick(['maj', 'm']);
        const cr = lPick(['C', 'G', 'D', 'A']); const maj = M.spellChord(M.pc(cr), [0, 4, 7], 'maj'); const min = M.spellChord(M.pc(cr), [0, 3, 7], 'm');
        const dr = lPick([2, 7, 9, 4]); const dm = M.spellChord(dr, [0, 4, 7], 'maj'); const dmi = M.spellChord(dr, [0, 3, 7], 'm'); const dau = M.spellChord(dr, [0, 4, 8], 'aug'); const dsu = M.spellChord(dr, [0, 5, 7], 'sus4');
        const J = (x) => x.names.map(LN).join(' · ');
        return [
          T('Qué es una tríada', ['Un acorde son varias notas que suenan a la vez. El acorde más básico, la tríada, tiene tres notas:', 'La fundamental, que le da el nombre al acorde.', 'La 3.ª: la nota que está dos letras más arriba ({C} → {E}, saltando {D}).', 'La 5.ª: la nota que está cuatro letras más arriba ({C} → {G}).', 'En {C} mayor, la fundamental es {C}, la 3.ª es {E} y la 5.ª es {G}.'], { plays: [[`${LN('C')} mayor`, () => A.strum([48, 52, 55, 60])]] }),
          T('Mayor o menor: depende de la 3.ª', ['Si entre la fundamental y la 3.ª hay 4 semitonos (una 3.ª mayor), el acorde es mayor. Si hay 3 semitonos (una 3.ª menor), es menor. La 5.ª es la misma en los dos.', '{C} mayor tiene {C}, {E} y {G}. {C} menor tiene {C}, {Eb} y {G}: solo cambia la 3.ª, que baja un traste.', 'Escucha la diferencia:'], { plays: [[`${LN('C')} mayor`, () => A.strum([48, 52, 55, 60])], [`${LN('C')} menor`, () => A.strum([48, 51, 55, 60])]] }),
          { t: 'quiz', q: 'Escucha el acorde: ¿mayor o menor?', play: () => A.strum(triMidis(er, ety === 'm' ? [0, 3, 7, 12] : [0, 4, 7, 12])), ...lOpts(ety === 'm' ? 'Menor' : 'Mayor', ['Mayor', 'Menor']), why: ety === 'm' ? 'Era menor: la 3.ª está a 3 semitonos de la fundamental.' : 'Era mayor: la 3.ª está a 4 semitonos de la fundamental.' },
          { t: 'quiz', q: `¿Qué nota cambia entre ${LN(maj.root)} mayor y ${LN(min.root)} menor?`, ...lOpts('La 3.ª', ['La fundamental', 'La 5.ª', 'La 3.ª']), why: `La 3.ª baja un semitono: ${LN(maj.names[1])} pasa a ${LN(min.names[1])}. La fundamental y la 5.ª no cambian.` },
          T('Las notas pueden estar en cualquier cuerda', ['Lo que define un acorde es qué notas tiene, no dónde las tocas. Puedes encontrar sus notas en cualquier cuerda y en cualquier octava, y repetir alguna: un acorde de seis cuerdas suele repetir la fundamental y la 5.ª.']),
          { t: 'mark', q: `Marca en el mástil las tres notas de ${M.chordName(sp.root, ty)}, en cualquier cuerda y octava. Luego toca Comprobar.`, pcs: [0, ty === 'm' ? 3 : 4, 7].map((v) => (r + v) % 12), why: `${M.chordName(sp.root, ty)}: ${J(sp)}.` },
          { t: 'quiz', q: `¿Cuáles son las notas de ${LN(dm.root)} mayor?`, ...lOpts(J(dm), [J(dmi), J(dau), J(dsu)]), why: `${LN(dm.root)} mayor: fundamental ${LN(dm.names[0])}, 3.ª mayor ${LN(dm.names[1])} y 5.ª ${LN(dm.names[2])}.` },
        ];
      } },
    { id: 'penta', title: 'La pentatónica menor', go: 'scales',
      tip: 'La pentatónica mayor usa las mismas notas que su relativa menor: {C} mayor pentatónica y {A} menor pentatónica son las mismas cinco notas, con distinta nota de reposo.',
      build: () => {
        const tun = baseTuning(); const n = tun.length; const low = tun[n - 1]; const a = M.mod12(9 - low) || 12;
        const pent = [0, 3, 5, 7, 10];
        const k = lPick([['A', 9], ['E', 4], ['D', 2], ['G', 7]]); const sp = M.spellBest(k[1], pent);
        const outs = M.spellBest(k[1], [0, 2, 3, 5, 7, 8, 10]).notes.filter((x, i) => [1, 5].includes(i));
        const box = []; tun.forEach((o, si) => { for (let f = a; f <= a + 3; f++) if (pent.map((v) => (9 + v) % 12).includes(M.mod12(o + f))) box.push({ s: si + 1, f }); });
        return [
          T('Qué es una escala', ['Una escala es un grupo de notas ordenadas a partir de una nota principal, la tónica. La tónica es la nota de reposo: donde la melodía suena "terminada".', 'Para describir una escala sin depender de la tónica se usan grados: 1 es la tónica, 2 la nota siguiente, y así. Un ♭ delante del número indica que ese grado está un semitono más abajo que en la escala mayor.']),
          T('La pentatónica menor', ['La pentatónica menor tiene cinco notas: 1, ♭3, 4, 5 y ♭7. Con tónica {A}: {A}, {C}, {D}, {E} y {G}.', 'Es la escala más usada en rock, blues y metal, porque no tiene notas que choquen fuerte con los acordes: casi cualquier nota suena bien.'], { plays: [[`${LN('A')} menor pentatónica`, () => playSeq(scaleMidis(9, pent), 330)]] }),
          { t: 'quiz', q: '¿Qué grados forman la pentatónica menor?', ...lOpts('1 ♭3 4 5 ♭7', ['1 2 3 5 6', '1 ♭3 4 ♭5 5 ♭7', '1 2 ♭3 5 ♭6']), why: '1 ♭3 4 5 ♭7. Si le agregas la ♭5 obtienes la escala de blues; 1 2 3 5 6 es la pentatónica mayor.' },
          { t: 'quiz', q: `¿Cuál de estas notas no está en ${LN(sp.root)} menor pentatónica?`, ...lOpts(LN(lPick(outs)), lShuf(sp.notes.slice(1)).map(LN)), why: `${LN(sp.root)} menor pentatónica: ${sp.notes.map(LN).join(' · ')}.` },
          T('La caja 1', ['En la guitarra, las escalas se aprenden por "cajas": grupos de notas que caben bajo la mano sin moverla. La caja 1 de la pentatónica menor empieza en la tónica de la cuerda más grave, abarca cuatro trastes y tiene dos notas por cuerda.', `Así se ve la caja 1 de {A} menor pentatónica, entre los trastes ${a} y ${a + 3}.`], neckDemo(box, Math.max(0, a - 1), a + 4)),
          { t: 'find', q: `Ahora tócala tú: toca todas las notas de {A} menor pentatónica entre los trastes ${a} y ${a + 3}, en todas las cuerdas.`, pcs: pent.map((v) => (9 + v) % 12), strings: null, from: a, to: a + 3, all: true, why: 'Son dos notas por cuerda. En afinación estándar, las tónicas ({A}) quedan en la 6.ª, la 4.ª y la 1.ª cuerda.' },
          { t: 'mic', q: 'Toca la tónica de {A} menor pentatónica ({A}) en tu guitarra.', pc: 9, why: 'La tónica es la nota de reposo de la escala: termina tus frases en ella.' },
        ];
      } },
    { id: 'tonalidad', title: 'Los acordes de una tonalidad', go: 'circles:prog',
      tip: 'I–V–vi–IV es una de las progresiones más usadas del pop. Pruébala en Progresiones con la plantilla Pop, en distintas tonalidades.',
      build: () => {
        const cN = keyNotesOf('C');
        const k1 = lPick(['C', 'G', 'D', 'A', 'E', 'F', 'Bb']); const n1 = keyNotesOf(k1);
        const k2 = lPick(['C', 'G', 'D', 'F']); const n2 = keyNotesOf(k2);
        const k3 = lPick(['C', 'G', 'D', 'A']); const n3 = keyNotesOf(k3);
        return [
          T('Qué es una tonalidad', ['Una tonalidad es el conjunto de notas y acordes que gira alrededor de una nota de reposo, la tónica. Una canción en {C} mayor usa sobre todo las notas de la escala de {C} mayor: {C}, {D}, {E}, {F}, {G}, {A} y {B}.']),
          T('Los siete acordes', ['Si sobre cada nota de la escala armas una tríada usando solo notas de esa escala, obtienes siete acordes. Se numeran con números romanos según el grado: en mayúscula si el acorde es mayor (I, IV, V) y en minúscula si es menor (ii, iii, vi). El vii° es disminuido: tiene 3.ª menor y 5.ª disminuida.', `En {C} mayor: I = ${chordOf(cN, 0)}, ii = ${chordOf(cN, 1)}, iii = ${chordOf(cN, 2)}, IV = ${chordOf(cN, 3)}, V = ${chordOf(cN, 4)}, vi = ${chordOf(cN, 5)} y vii° = ${chordOf(cN, 6)}.`, 'El orden mayor, menor, menor, mayor, mayor, menor, disminuido es el mismo en todas las tonalidades mayores.']),
          { t: 'quiz', q: `En ${LN(k1)} mayor, ¿cuál es el acorde V (el que se arma sobre el 5.º grado)?`, ...lOpts(chordOf(n1, 4), [chordOf(n1, 3), chordOf(n1, 5), chordOf(n1, 1), chordOf(n1, 0)]), why: `${LN(k1)} mayor: ${n1.map(LN).join(' · ')}. El 5.º grado es ${LN(n1[4])} y el V es mayor: ${chordOf(n1, 4)}.` },
          { t: 'quiz', q: `En ${LN(k2)} mayor, ¿qué acorde es el vi?`, ...lOpts(chordOf(n2, 5), [chordOf(n2, 1), chordOf(n2, 2), chordOf(n2, 3), M.chordName(n2[5], 'maj')]), why: `El vi se arma sobre el 6.º grado (${LN(n2[5])}) y es menor: ${chordOf(n2, 5)}.` },
          T('Reposo, alejamiento y tensión', ['El I es el acorde de reposo: suena a "casa". El IV aleja suavemente. El V crea tensión y pide volver al I. Por eso tantas canciones usan I – IV – V – I.', `Escucha I – IV – V – I en {C} mayor: ${chordOf(cN, 0)} – ${chordOf(cN, 3)} – ${chordOf(cN, 4)} – ${chordOf(cN, 0)}.`], { plays: [['I – IV – V – I', () => playChords([chordMs(cN, 0), chordMs(cN, 3), chordMs(cN, 4), chordMs(cN, 0)])]] }),
          { t: 'quiz', q: `${chordOf(n3, 0)} – ${chordOf(n3, 3)} – ? – ${chordOf(n3, 0)}. ¿Qué acorde de la tonalidad crea tensión antes de volver al I? Escucha la progresión completa.`, play: () => playChords([chordMs(n3, 0), chordMs(n3, 3), chordMs(n3, 4), chordMs(n3, 0)]), ...lOpts(chordOf(n3, 4), [chordOf(n3, 5), chordOf(n3, 1), chordOf(n3, 2)]), why: `Es el V (${chordOf(n3, 4)}): el acorde de tensión, que pide volver al I.` },
          { t: 'quiz', q: '¿Qué calidad tiene el acorde vii° de una tonalidad mayor?', ...lOpts('Disminuido', ['Mayor', 'Menor', 'Aumentado']), why: 'El vii° es disminuido: 3.ª menor y 5.ª disminuida (un semitono más baja que la justa).' },
        ];
      } },
    { id: 'ritmo', title: 'Ritmo: dividir el pulso', go: 'metro',
      tip: 'Cuenta en voz alta mientras tocas. Corcheas: "uno-y, dos-y…". Tresillos: "uno-y-a, dos-y-a…".',
      build: () => [
        T('El pulso', ['El pulso es el latido constante de la música: lo que marcas con el pie sin pensar. El tempo dice cuántos pulsos hay por minuto y se mide en BPM (pulsos por minuto).', 'Una negra dura un pulso. En este ejercicio suena el metrónomo: primero un compás de cuenta y después tocas la pantalla en cada pulso, junto con el clic.']),
        { t: 'rhythm', q: 'Toca la pantalla en cada pulso (negras) a 70 BPM. Primero suena un compás de cuenta.', bpm: 70, sub: 1 },
        T('Corcheas: dos por pulso', ['Si en cada pulso tocas dos notas iguales, son corcheas. Se cuentan "uno-y, dos-y, tres-y, cuatro-y": el número cae junto con el clic y la "y" justo a la mitad entre dos clics.']),
        { t: 'rhythm', q: 'Ahora corcheas: dos toques parejos por pulso, a 70 BPM.', bpm: 70, sub: 2 },
        { t: 'quiz', q: '¿Cuántas corcheas caben en un compás de 4/4?', ...lOpts('8', ['4', '6', '12', '16']), why: 'Un compás de 4/4 tiene cuatro pulsos, y en cada pulso caben dos corcheas: 8.' },
        T('Tresillos: tres por pulso', ['Si en cada pulso tocas tres notas iguales, es un tresillo. Se cuentan "uno-y-a, dos-y-a…". Es la base del shuffle y del blues lento.']),
        { t: 'rhythm', q: 'Tresillos: tres toques parejos por pulso, a 60 BPM.', bpm: 60, sub: 3 },
      ] },
    { id: 'quintas', title: 'El círculo de quintas', go: 'circles:fifths',
      tip: 'Gira el círculo de Quintas y mira la armadura en el centro: en pocos días la sabrás de memoria.',
      build: () => {
        const sh = lPick([['G', 1], ['D', 2], ['A', 3], ['E', 4], ['B', 5]]); const fl = lPick([['F', 1], ['Bb', 2], ['Eb', 3], ['Ab', 4]]);
        const rk = lPick(['C', 'G', 'D', 'F', 'Bb', 'Eb', 'A']); const rn = keyNotesOf(rk);
        const nx = lPick([['C', 'G', 'F'], ['G', 'D', 'C'], ['D', 'A', 'G'], ['F', 'C', 'Bb']]);
        return [
          T('Alteraciones y armadura', ['Cada tonalidad mayor usa siete notas. En algunas, ciertas notas llevan sostenido (♯, un semitono más aguda) o bemol (♭, un semitono más grave). La lista de esas alteraciones se llama armadura.', '{C} mayor no tiene ninguna. {G} mayor tiene una: {F#}. {D} mayor tiene dos: {F#} y {C#}.']),
          T('El círculo', ['El círculo de quintas ordena las tonalidades para que cada paso a la derecha sume un sostenido: {C} (ninguno), {G} (1 ♯), {D} (2 ♯), {A} (3 ♯)… Hacia la izquierda, cada paso suma un bemol: {F} (1 ♭), {Bb} (2 ♭), {Eb} (3 ♭)…', 'Se llama "de quintas" porque cada tonalidad está una 5.ª justa (7 semitonos) sobre la anterior: de {C} a {G}, de {G} a {D}…']),
          { t: 'quiz', q: `¿Cuántos sostenidos tiene ${LN(sh[0])} mayor?`, ...lOpts(String(sh[1]), ['1', '2', '3', '4', '5', '6']), why: `${LN(sh[0])} mayor tiene ${sh[1]} ${sh[1] === 1 ? 'sostenido' : 'sostenidos'}: ${sigList(sh[0], '#')}.` },
          { t: 'quiz', q: `¿Cuántos bemoles tiene ${LN(fl[0])} mayor?`, ...lOpts(String(fl[1]), ['1', '2', '3', '4', '5']), why: `${LN(fl[0])} mayor tiene ${fl[1]} ${fl[1] === 1 ? 'bemol' : 'bemoles'}: ${sigList(fl[0], 'b')}.` },
          { t: 'quiz', q: `¿Qué tonalidad está a la derecha de ${LN(nx[0])} mayor en el círculo de quintas?`, ...lOpts(`${LN(nx[1])} mayor`, [`${LN(nx[2])} mayor`, `${LN(keyNotesOf(nx[0])[1])} mayor`, `${LN(keyNotesOf(nx[0])[5])} mayor`]), why: `A la derecha está su 5.ª justa: ${LN(nx[1])} mayor, con un sostenido más (o un bemol menos).` },
          T('La relativa menor', ['Cada tonalidad mayor tiene una tonalidad menor con exactamente las mismas notas: su relativa menor. Empieza en el 6.º grado de la escala mayor. La relativa de {C} mayor es {A} menor.', 'En el círculo de Quintas de OBI, la relativa menor está justo debajo de cada tonalidad mayor, en el anillo interior.']),
          { t: 'quiz', q: `¿Cuál es la relativa menor de ${LN(rk)} mayor?`, ...lOpts(M.minorName(rn[5]), [M.minorName(rn[1]), M.minorName(rn[2]), M.minorName(rn[4]), M.minorName(rk)]), why: `${LN(rk)} mayor: ${rn.map(LN).join(' · ')}. El 6.º grado es ${LN(rn[5])}, así que la relativa es ${M.minorName(rn[5])}.` },
        ];
      } },
    { id: 'escalaMayor', title: 'La escala mayor', go: 'scales',
      tip: 'Toca la escala mayor en una sola cuerda con el patrón 2-2-1-2-2-2-1 trastes. Una vez que lo sientes en la mano, el patrón ya no se olvida.',
      build: () => {
        const n = lowS(); const op = openOf(n);
        const one = lPick([['G', 'F#'], ['F', 'Bb']]); const k = lPick(['D', 'A', 'E', 'Bb', 'Eb']); const kn = keyNotesOf(k);
        const er = lPick([0, 2, 5, 7, 9]); const em = lPick(['maj', 'min']);
        return [
          T('El patrón de la escala mayor', ['La escala mayor tiene siete notas separadas por tonos (T, dos trastes) y semitonos (S, un traste), siempre en el mismo orden: T T S T T T S.', 'Los semitonos caen entre el 3.º y el 4.º grado, y entre el 7.º grado y la octava. {C} mayor es la única escala mayor sin alteraciones: {C} {D} {E} {F} {G} {A} {B}.', `En una sola cuerda se ve claro. Abajo, la escala mayor de ${LN(M.nameOf(op))} en la cuerda ${n}: trastes 0, 2, 4, 5, 7, 9, 11 y 12.`], { ...neckDemo(strCells(n, [0, 2, 4, 5, 7, 9, 11, 12])), plays: [['Escuchar', () => playSeq([0, 2, 4, 5, 7, 9, 11, 12].map((v) => op + v), 300)]] }),
          { t: 'quiz', q: '¿Entre qué grados de la escala mayor hay solo un semitono?', ...lOpts('3.º–4.º y 7.º–8.º', ['2.º–3.º y 6.º–7.º', '1.º–2.º y 5.º–6.º', '4.º–5.º y 7.º–8.º']), why: 'T T S T T T S: los semitonos están entre el 3.º y el 4.º grado, y entre el 7.º y la octava.' },
          T('Por qué aparecen sostenidos y bemoles', ['Si empiezas la escala en otra nota, para respetar el patrón algunas notas tienen que subir o bajar un semitono.', 'En {G} mayor, el 7.º grado tiene que quedar a un semitono de la octava ({G}), así que no puede ser {F}: tiene que ser {F#}. Por eso {G} mayor tiene un sostenido.']),
          { t: 'quiz', q: `${LN(one[0])} mayor tiene una sola alteración. ¿Cuál es?`, ...lOpts(LN(one[1]), [LN('F'), LN('Bb'), LN('F#'), LN('C#'), LN('Eb')]), why: `${LN(one[0])} mayor: ${keyNotesOf(one[0]).map(LN).join(' · ')}. Lleva ${LN(one[1])} para respetar el patrón T T S T T T S.` },
          { t: 'quiz', q: `¿Cuál es el 5.º grado de ${LN(k)} mayor?`, ...lOpts(LN(kn[4]), [LN(kn[3]), LN(kn[5]), LN(kn[2])]), why: `${LN(k)} mayor: ${kn.map(LN).join(' · ')}. El 5.º grado es ${LN(kn[4])}.` },
          { t: 'quiz', q: 'Escucha la escala: ¿mayor o menor natural?', play: () => playSeq(scaleMidis(er, em === 'maj' ? MAJ_IV : MIN_IV), 300), ...lOpts(em === 'maj' ? 'Mayor' : 'Menor natural', ['Mayor', 'Menor natural']), why: em === 'maj' ? 'Era mayor: la 3.ª mayor le da su color luminoso.' : 'Era menor natural: la 3.ª, la 6.ª y la 7.ª menores le dan el color oscuro.' },
        ];
      } },
    { id: 'relativa', title: 'La menor natural y la relativa', go: 'circles:fifths',
      tip: 'Para encontrar la relativa menor en la guitarra, baja tres trastes desde la tónica mayor.',
      build: () => {
        const k = lPick(['G', 'D', 'F', 'Bb', 'E', 'A']); const kn = keyNotesOf(k);
        const m = lPick(['E', 'B', 'D', 'G', 'C']); const mn = minNotesOf(m);
        const er = lPick([0, 2, 4, 7, 9]); const em = lPick(['maj', 'min']);
        return [
          T('La escala menor natural', ['La escala menor natural se escribe 1 2 ♭3 4 5 ♭6 ♭7. Comparada con la escala mayor, tiene la 3.ª, la 6.ª y la 7.ª un semitono más abajo. Su patrón es T S T T S T T.', 'Escucha {A} mayor y luego {A} menor natural: empiezan igual, pero la menor suena más oscura.'], { plays: [[`${LN('A')} mayor`, () => playSeq(scaleMidis(9, MAJ_IV), 300)], [`${LN('A')} menor natural`, () => playSeq(scaleMidis(9, MIN_IV), 300)]] }),
          { t: 'quiz', q: 'Escucha la escala: ¿mayor o menor natural?', play: () => playSeq(scaleMidis(er, em === 'maj' ? MAJ_IV : MIN_IV), 300), ...lOpts(em === 'maj' ? 'Mayor' : 'Menor natural', ['Mayor', 'Menor natural']), why: em === 'maj' ? 'Era mayor.' : 'Era menor natural: fíjate en la 3.ª, que suena más oscura.' },
          T('La relativa', ['Cada escala mayor comparte todas sus notas con una escala menor: su relativa. La relativa menor empieza en el 6.º grado de la mayor.', '{C} mayor ({C} {D} {E} {F} {G} {A} {B}) y {A} menor ({A} {B} {C} {D} {E} {F} {G}) tienen exactamente las mismas notas. Lo que cambia es la tónica, la nota de reposo, y con ella el carácter.', 'Al revés, la relativa mayor de una menor empieza en su 3.er grado.']),
          { t: 'quiz', q: `¿Cuál es la relativa menor de ${LN(k)} mayor?`, ...lOpts(M.minorName(kn[5]), [M.minorName(kn[2]), M.minorName(kn[1]), M.minorName(k)]), why: `Está en el 6.º grado de ${LN(k)} mayor (${kn.map(LN).join(' · ')}): ${M.minorName(kn[5])}.` },
          { t: 'quiz', q: `¿Cuál es la relativa mayor de ${M.minorName(m)}?`, ...lOpts(`${LN(mn[2])} mayor`, [`${LN(mn[4])} mayor`, `${LN(mn[5])} mayor`, `${LN(m)} mayor`]), why: `La relativa mayor empieza en el 3.er grado de la escala menor (${mn.map(LN).join(' · ')}): ${LN(mn[2])} mayor.` },
          { t: 'quiz', q: '¿En qué grado de la escala mayor empieza su relativa menor?', ...lOpts('6.º', ['2.º', '4.º', '5.º']), why: 'En el 6.º grado: de {C} mayor sale {A} menor.' },
        ];
      } },
    { id: 'armaduras', title: 'Armaduras', go: 'circles:fifths',
      tip: 'Para recordar el orden de los sostenidos, repite "Fa-Do-Sol-Re-La-Mi-Si". Los bemoles van en el orden inverso: "Si-Mi-La-Re-Sol-Do-Fa".',
      build: () => {
        const SH = ['F#', 'C#', 'G#', 'D#', 'A#']; const i = Math.floor(Math.random() * 5); const ORD = ['primer', 'segundo', 'tercer', 'cuarto', 'quinto']; const ORD2 = ['primero', 'segundo', 'tercero', 'cuarto', 'quinto'];
        const fk = lPick([['Bb', 2], ['Eb', 3], ['Ab', 4], ['Db', 5]]); const sk = lPick([['D', 2], ['A', 3], ['E', 4], ['B', 5]]);
        const last = lPick([['C#', 'D'], ['G#', 'A'], ['D#', 'E'], ['F#', 'G']]);
        return [
          T('El orden de las alteraciones', ['La armadura se escribe al comienzo de cada pentagrama e indica qué notas van alteradas en toda la pieza. Las alteraciones siempre aparecen en el mismo orden.', 'Sostenidos: {F#}, {C#}, {G#}, {D#}, {A#}, {E#}, {B#}. Una tonalidad con dos sostenidos siempre tiene los dos primeros ({F#} y {C#}); una con tres, los tres primeros, y así.', 'Bemoles, en el orden inverso: {Bb}, {Eb}, {Ab}, {Db}, {Gb}, {Cb}, {Fb}.']),
          { t: 'quiz', q: `¿Cuál es el ${ORD[i]} sostenido de la armadura?`, ...lOpts(LN(SH[i]), SH.map(LN)), why: `El orden es ${SH.map(LN).join(', ')}…; el ${ORD2[i]} es ${LN(SH[i])}.` },
          T('Dos trucos para leer la armadura', ['Con sostenidos: la tónica mayor está un semitono arriba del último sostenido. Si el último es {C#}, la tonalidad es {D} mayor.', 'Con bemoles: la tónica mayor es el penúltimo bemol. Con {Bb}, {Eb} y {Ab}, la tonalidad es {Eb} mayor. La excepción es {F} mayor, que tiene un solo bemol ({Bb}).']),
          { t: 'quiz', q: `Si el último sostenido de la armadura es ${LN(last[0])}, ¿cuál es la tónica mayor?`, ...lOpts(LN(last[1]), [LN(last[0]), LN('C'), LN('B'), LN('F')]), why: `Un semitono arriba de ${LN(last[0])}: ${LN(last[1])}.` },
          { t: 'quiz', q: `¿Qué tonalidad mayor tiene ${fk[1]} bemoles?`, ...lOpts(`${LN(fk[0])} mayor`, [`${LN('Bb')} mayor`, `${LN('Eb')} mayor`, `${LN('Ab')} mayor`, `${LN('Db')} mayor`]), why: `${LN(fk[0])} mayor: ${sigList(fk[0], 'b')}. La tónica es el penúltimo bemol.` },
          { t: 'quiz', q: `¿Qué tonalidad mayor tiene ${sk[1]} sostenidos?`, ...lOpts(`${LN(sk[0])} mayor`, [`${LN('D')} mayor`, `${LN('A')} mayor`, `${LN('E')} mayor`, `${LN('B')} mayor`]), why: `${LN(sk[0])} mayor: ${sigList(sk[0], '#')}. El último sostenido está un semitono debajo de la tónica.` },
        ];
      } },
    { id: 'septimas', title: 'Acordes con séptima', go: 'chords',
      tip: 'Un acorde 7 resuelve con naturalidad al acorde que está una 5.ª más abajo: {G}7 → {C}, {D}7 → {G}, {E}7 → {A}.',
      build: () => {
        const k = lPick(['C', 'G', 'D', 'F', 'A']); const kn = keyNotesOf(k);
        const r = lPick([7, 2, 9, 4, 0]); const sp = M.spellChord(r, [0, 4, 7, 10], '7');
        const er = lPick([0, 2, 5, 7]); const isMaj7 = Math.random() < 0.5;
        return [
          T('Agregar una 7.ª', ['Si a una tríada le agregas una cuarta nota, la 7.ª (seis letras más arriba: {C} → {B}), obtienes un acorde con séptima, también llamado cuatriada. Suena más rico y con más color que la tríada.']),
          T('Las tres séptimas más comunes', ['maj7: 1 3 5 7, con 7.ª mayor. Suena luminoso y suave. {C}maj7 = {C} {E} {G} {B}.', '7 (de dominante): 1 3 5 ♭7, con 7.ª menor. Crea tensión y pide resolver. {C}7 = {C} {E} {G} {Bb}.', 'm7: 1 ♭3 5 ♭7. Suena relajado. {C}m7 = {C} {Eb} {G} {Bb}.', 'En una tonalidad mayor, el único acorde de dominante es el que se arma sobre el 5.º grado: el V7.'], { plays: [['maj7', () => A.strum([48, 52, 55, 59])], ['7', () => A.strum([48, 52, 55, 58])], ['m7', () => A.strum([48, 51, 55, 58])]] }),
          { t: 'quiz', q: 'Escucha: ¿maj7 o 7 (de dominante)?', play: () => A.strum(triMidis(er, isMaj7 ? [0, 4, 7, 11] : [0, 4, 7, 10])), ...lOpts(isMaj7 ? 'maj7' : '7 (de dominante)', ['maj7', '7 (de dominante)']), why: isMaj7 ? 'Era maj7: la 7.ª mayor suena suave y luminosa.' : 'Era 7: la ♭7 crea tensión y pide resolver.' },
          { t: 'quiz', q: `En ${LN(k)} mayor, ¿cuál es el acorde de dominante con séptima (V7)?`, ...lOpts(M.chordName(kn[4], '7'), [M.chordName(kn[3], '7'), M.chordName(kn[0], 'maj7'), M.chordName(kn[1], 'm7')]), why: `El V se arma sobre el 5.º grado de ${LN(k)} mayor (${LN(kn[4])}): ${M.chordName(kn[4], '7')}.` },
          { t: 'mark', q: `Marca las cuatro notas de ${M.chordName(sp.root, '7')} en cualquier cuerda y octava. Luego toca Comprobar.`, pcs: [0, 4, 7, 10].map((v) => (r + v) % 12), why: `${M.chordName(sp.root, '7')}: ${sp.names.map(LN).join(' · ')} (1, 3, 5 y ♭7).` },
          { t: 'quiz', q: '¿Qué séptima lleva un acorde m7?', ...lOpts('♭7 (séptima menor)', ['7 (séptima mayor)', '6', '𝄫7 (séptima disminuida)']), why: 'm7 = 1 ♭3 5 ♭7: la séptima es menor.' },
        ];
      } },
    { id: 'cadencias', title: 'Funciones y cadencias', go: 'circles:prog',
      tip: 'Escucha el final de tus canciones favoritas: casi siempre hay un V → I escondido.',
      build: () => {
        const cN = keyNotesOf('C');
        const k = lPick(['C', 'G', 'D', 'A']); const kn = keyNotesOf(k);
        const closed = Math.random() < 0.5;
        return [
          T('Las tres funciones', ['Dentro de una tonalidad, cada acorde cumple una función:', 'Reposo: I, vi y iii. Suenan estables.', 'Alejamiento: IV y ii. Se separan del reposo sin tensión fuerte.', 'Tensión: V y vii°. Piden resolver, normalmente hacia el I.', 'Son los colores verde, azul y rojo que ves en los Círculos y en Progresiones.']),
          T('Las cadencias', ['Una cadencia es la forma en que termina una frase musical, como la puntuación al final de una oración.', 'Auténtica (V → I): el cierre más fuerte, como un punto final.', 'Plagal (IV → I): un cierre suave, el "amén" de los himnos.', 'Rota (V → vi): el oído espera el I y recibe otro acorde; sorprende.', 'Semicadencia (terminar en el V): la frase queda abierta, como una pregunta.'], { plays: [['Auténtica', () => playChords([chordMs(cN, 4), chordMs(cN, 0)])], ['Plagal', () => playChords([chordMs(cN, 3), chordMs(cN, 0)])], ['Rota', () => playChords([chordMs(cN, 4), chordMs(cN, 5)])], ['Semicadencia', () => playChords([chordMs(cN, 0), chordMs(cN, 4)])]] }),
          { t: 'quiz', q: '¿Cómo se llama la cadencia V → I?', ...lOpts('Auténtica', ['Plagal', 'Rota', 'Semicadencia']), why: 'V → I es la cadencia auténtica: el cierre más fuerte.' },
          { t: 'quiz', q: 'Escucha la frase: ¿termina cerrada o queda abierta?', play: () => playChords(closed ? [chordMs(kn, 0), chordMs(kn, 3), chordMs(kn, 4), chordMs(kn, 0)] : [chordMs(kn, 0), chordMs(kn, 3), chordMs(kn, 0), chordMs(kn, 4)]), ...lOpts(closed ? 'Cerrada' : 'Abierta', ['Cerrada', 'Abierta']), why: closed ? 'Terminaba en el I (V → I): cerrada.' : 'Terminaba en el V: queda abierta (semicadencia).' },
          { t: 'quiz', q: '¿Qué cadencia es IV → I?', ...lOpts('Plagal', ['Auténtica', 'Rota', 'Semicadencia']), why: 'IV → I es la cadencia plagal.' },
          { t: 'quiz', q: `En ${LN(k)} mayor, ${chordOf(kn, 4)} → ${chordOf(kn, 5)} es una cadencia…`, ...lOpts('Rota', ['Auténtica', 'Plagal', 'Semicadencia']), why: `${chordOf(kn, 4)} es el V y ${chordOf(kn, 5)} es el vi: el oído espera el I y recibe otro acorde. Es una cadencia rota.` },
        ];
      } },
    { id: 'inversiones', title: 'Inversiones', go: 'chords',
      tip: 'Prueba {C} – {G}/{B} – {A}m: gracias a la inversión, el bajo baja {C} – {B} – {A} sin saltos.',
      build: () => {
        const r1 = lPick([0, 7, 2, 5]); const s1 = M.spellChord(r1, [0, 4, 7], 'maj');
        const r2 = lPick([7, 2, 9, 4]); const s2 = M.spellChord(r2, [0, 4, 7], 'maj');
        const r3 = lPick([2, 9, 4, 0]); const s3 = M.spellChord(r3, [0, 4, 7], 'maj');
        return [
          T('Qué es una inversión', ['Un acorde está en estado fundamental cuando la nota más grave es su fundamental. Está invertido cuando la nota más grave es otra:', '1.ª inversión: la 3.ª va en el bajo.', '2.ª inversión: la 5.ª va en el bajo.', '3.ª inversión (solo en acordes de cuatro notas): la 7.ª va en el bajo.', 'Las notas del acorde son las mismas; cambia cuál suena más grave.'], { plays: [['Fundamental', () => A.strum([48, 52, 55, 60])], ['1.ª inversión', () => A.strum([40, 48, 55, 60])], ['2.ª inversión', () => A.strum([43, 48, 52, 60])]] }),
          T('Cómo se escriben', ['Se escribe el acorde, una barra y la nota del bajo: {C}/{E} es {C} mayor con {E} en el bajo (1.ª inversión). {C}/{G} es {C} mayor con {G} en el bajo (2.ª inversión).', 'Sirven para que la línea del bajo avance por notas vecinas en lugar de saltar.']),
          { t: 'quiz', q: `${M.chordName(s1.root, 'maj')}/${LN(s1.names[1])} es…`, ...lOpts('1.ª inversión', ['Estado fundamental', '2.ª inversión', '3.ª inversión']), why: `${LN(s1.names[1])} es la 3.ª de ${M.chordName(s1.root, 'maj')}: con la 3.ª en el bajo, es 1.ª inversión.` },
          { t: 'quiz', q: `¿Qué nota va en el bajo en la 2.ª inversión de ${LN(s2.root)} mayor?`, ...lOpts(LN(s2.names[2]), [LN(s2.names[0]), LN(s2.names[1]), LN(M.letterFor(s2.root, 6, r2 + 9) || 'A')]), why: `La 2.ª inversión lleva la 5.ª en el bajo: ${LN(s2.names[2])}.` },
          { t: 'quiz', q: `¿Cómo se escribe ${LN(s3.root)} mayor en 1.ª inversión?`, ...lOpts(`${M.chordName(s3.root, 'maj')}/${LN(s3.names[1])}`, [`${M.chordName(s3.root, 'maj')}/${LN(s3.names[2])}`, `${LN(s3.names[1])}/${M.chordName(s3.root, 'maj')}`]), why: `Acorde, barra y nota del bajo (la 3.ª): ${M.chordName(s3.root, 'maj')}/${LN(s3.names[1])}.` },
          { t: 'quiz', q: '¿Qué inversión solo existe en acordes de cuatro notas?', ...lOpts('3.ª inversión', ['1.ª inversión', '2.ª inversión', 'Estado fundamental']), why: 'La 3.ª inversión pone la 7.ª en el bajo, y una tríada no tiene 7.ª.' },
        ];
      } },
    { id: 'modos', title: 'Los modos', go: 'scales',
      tip: 'Activa el bordón de la tónica en Escalas y toca cada modo encima: así se escucha mejor su color.',
      build: () => {
        const MODES = [['dórico', '2.º', 'la 6.ª mayor'], ['frigio', '3.er', 'la ♭2'], ['lidio', '4.º', 'la ♯4'], ['mixolidio', '5.º', 'la ♭7']];
        const m1 = lPick(MODES); const m2 = lPick(MODES); const dor = Math.random() < 0.5;
        return [
          T('Qué es un modo', ['Si tocas las notas de {C} mayor pero tomas otra nota como reposo, obtienes un modo distinto. Empezando en cada grado:', '{D} dórico (desde el 2.º grado), {E} frigio (3.º), {F} lidio (4.º), {G} mixolidio (5.º), {A} eólico (6.º, la menor natural) y {B} locrio (7.º). {C} jónico (1.º) es la escala mayor.', 'Todos usan las mismas notas, pero suenan distinto porque cambia la nota de reposo.']),
          { t: 'quiz', q: `¿Desde qué grado de la escala mayor nace el modo ${m1[0]}?`, ...lOpts(m1[1], ['2.º', '3.er', '4.º', '5.º', '6.º']), why: `El ${m1[0]} empieza en el ${m1[1]} grado de la escala mayor.` },
          T('La nota que da el color', ['Cada modo se reconoce por la nota que lo diferencia de la escala mayor o de la menor natural:', 'Dórico: es menor, pero con 6.ª mayor (más luminoso que el eólico).', 'Frigio: es menor, con ♭2 (sonido español, oscuro; muy usado en metal).', 'Lidio: es mayor, con ♯4 (sonido flotante, de película).', 'Mixolidio: es mayor, con ♭7 (sonido de rock y blues).', 'Escucha {A} dórico y {A} eólico: solo cambia la 6.ª nota.'], { plays: [[`${LN('A')} dórico`, () => playSeq(scaleMidis(9, [0, 2, 3, 5, 7, 9, 10]), 330)], [`${LN('A')} eólico`, () => playSeq(scaleMidis(9, MIN_IV), 330)]] }),
          { t: 'quiz', q: `¿Qué nota distingue al modo ${m2[0]}?`, ...lOpts(m2[2], MODES.map((x) => x[2])), why: `El ${m2[0]} se reconoce por ${m2[2]}.` },
          { t: 'quiz', q: '¿Cuál de estos modos tiene la ♭2?', ...lOpts('Frigio', ['Dórico', 'Lidio', 'Mixolidio']), why: 'De estos cuatro, solo el frigio tiene ♭2 (el locrio también la tiene).' },
          { t: 'quiz', q: 'Escucha la escala sobre {A}: ¿dórico o eólico? Fíjate en la 6.ª nota.', play: () => playSeq(scaleMidis(9, dor ? [0, 2, 3, 5, 7, 9, 10] : MIN_IV), 330), ...lOpts(dor ? 'Dórico' : 'Eólico', ['Dórico', 'Eólico']), why: dor ? 'Era dórico: la 6.ª es mayor ({F#}) y suena más luminosa.' : 'Era eólico: la 6.ª es menor ({F}) y suena más oscura.' },
        ];
      } },
  ];
  // {C}, {F#}… dentro de los textos → nombre de nota en la notación activa
  const lnTxt = (s) => String(s || '').replace(/\{([A-G][#b]?)\}/g, (_, n) => LN(n));

  function learnState() { if (!S.learn) S.learn = { done: {} }; if (!S.learn.done) S.learn.done = {}; return S.learn; }
  const GRADE = { 2: 'ui.excelente', 1: 'ui.buena', 0: 'learn.review' };
  const lGrade = (avg) => (avg >= 1.6 ? 2 : avg >= 1 ? 1 : 0);

  function learnView(box) {
    const L = learnState();
    const done = LESSONS.filter((l) => L.done[l.id]).length;
    box.innerHTML = `<section class="card learn-head"><h2>📘 ${t('learn.lessons')}</h2><p class="muted small">${t('learn.sub', { n: LESSONS.length })}</p>
        <div class="learn-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${LESSONS.length}" aria-valuenow="${done}" aria-label="${t('learn.progress', { a: done, b: LESSONS.length })}"><i style="width:${(done / LESSONS.length) * 100}%"></i></div>
        <p class="small"><b>${t('learn.progress', { a: done, b: LESSONS.length })}</b>${S.lang === 'en' ? ` · <span class="muted">${t('learn.esOnly')}</span>` : ''}</p></section>
      <ol class="lesson-list">${LESSONS.map((l, i) => { const d = L.done[l.id]; return `<li><button class="lesson-row ${d ? 'done' : ''}" data-lesson="${l.id}"><span class="ln-n" aria-hidden="true">${d ? '✓' : i + 1}</span><span class="ln-txt"><b>${esc(l.title)}</b><small>${i < 7 ? t('learn.base') : t('learn.music')}${d ? ` · ${t(GRADE[d.g])}` : ''}</small></span><span class="caret" aria-hidden="true">›</span></button></li>`; }).join('')}</ol>`;
    $$('[data-lesson]', box).forEach((b) => b.onclick = () => lessonRun(box, LESSONS.find((l) => l.id === b.dataset.lesson)));
  }

  function lessonRun(box, ls) {
    let exs = []; let i = 0; const res = [];
    const timers = []; const later = (f, ms) => { timers.push(setTimeout(f, ms)); };
    cleanup.push(() => { timers.forEach(clearTimeout); if (TU.active) TU.stop(); A.Metro.stop(); });
    const head = (extra = '') => `<div class="ls-top"><button class="icon-btn ghost" id="ls-back" aria-label="${t('learn.backList')}">←</button><b>${esc(ls.title)}</b><span class="top-spacer"></span>${extra}</div>`;
    const bindBack = () => { $('#ls-back', box).onclick = () => { stopAll(); learnView(box); }; };
    const stopAll = () => { timers.forEach(clearTimeout); timers.length = 0; if (TU.active) TU.stop(); if (A.Metro.running) A.Metro.stop(); A.stopAll(); };
    exs = ls.build(); i = 0; res.length = 0;
    step();
    function step() {
      stopAll();
      if (i >= exs.length) { finish(); return; }
      const ex = exs[i];
      if (ex.t === 'text') { textCard(ex); return; }
      box.innerHTML = `${head(`<span class="ls-count" aria-label="${t('learn.exOf', { a: i + 1, b: exs.length })}">${i + 1}/${exs.length}</span>`)}
        <div class="learn-prog thin" aria-hidden="true"><i style="width:${(i / exs.length) * 100}%"></i></div>
        <section class="card ls-ex"><p class="ls-q">${esc(lnTxt(ex.q))}</p><div class="ls-body"></div><p class="feedback" id="ls-fb" aria-live="polite"></p><div class="ls-next"></div></section>`;
      bindBack();
      const body = $('.ls-body', box); const fb = $('#ls-fb', box); const nextBox = $('.ls-next', box);
      let tries = 0; let finished = false;
      const done = (grade, msg) => {
        if (finished) return; finished = true;
        res.push(grade);
        fb.className = `feedback ${grade === 2 ? 'ok' : grade === 1 ? 'ok' : 'bad'}`;
        fb.innerHTML = `<b>${grade === 2 ? `✓ ${t('ui.excelente')}` : grade === 1 ? `✓ ${t('ui.buena')}` : `↺ ${t('learn.review')}`}</b>${msg ? ` · ${esc(lnTxt(msg))}` : ''}`;
        nextBox.innerHTML = `<button class="btn primary big" id="ls-next">${i + 1 < exs.length ? t('learn.next') : t('learn.finish')}</button>`;
        $('#ls-next', box).onclick = () => { i++; step(); };
        $('#ls-next', box).focus({ preventScroll: true });
      };
      if (ex.t === 'quiz') {
        body.innerHTML = `${ex.play ? `<button class="btn ghost" id="ls-play">🔊 ${t('learn.listen')}</button>` : ''}<div class="ls-opts">${ex.opts.map((o, k) => `<button class="ls-opt" data-k="${k}">${esc(lnTxt(o))}</button>`).join('')}</div>`;
        if (ex.play) { $('#ls-play', box).onclick = () => ex.play(); later(() => ex.play(), 350); }
        $$('.ls-opt', body).forEach((b) => b.onclick = () => {
          if (finished) return;
          const k = +b.dataset.k;
          if (k === ex.ok) { b.classList.add('ok'); done(tries === 0 ? 2 : 1, ex.why); $$('.ls-opt', body).forEach((x) => { x.disabled = true; }); return; }
          tries++; b.classList.add('bad'); b.disabled = true;
          if (tries >= 2) { $$('.ls-opt', body)[ex.ok].classList.add('ok'); $$('.ls-opt', body).forEach((x) => { x.disabled = true; }); done(0, ex.why); } else fb.textContent = t('learn.tryAgain');
        });
      } else if (ex.t === 'find' || ex.t === 'mark' || ex.t === 'mic') {
        const tun = baseTuning(); const strings = ex.strings || null;
        const from = ex.from ?? 0; const to = Math.min(S.frets, ex.to ?? 12);
        const want = new Set((ex.pcs || (ex.pc != null ? [ex.pc] : null) || []).map((p) => M.mod12(p)));
        let micPc = null;
        if (ex.t === 'mic') { micPc = M.mod12(ex.pc); want.add(micPc); }
        const targets = []; tun.forEach((o, si) => { const s = si + 1; if (strings && !strings.includes(s)) return; for (let f = from; f <= to; f++) if (want.has(M.mod12(o + f))) targets.push(`${s}-${f}`); });
        const found = new Set(); const picked = new Set(); let errors = 0;
        const marks = () => [
          ...[...found].map((k) => { const [s, f] = k.split('-').map(Number); return { s, f, kind: 'root', label: LN(M.nameOf(tun[s - 1] + f)) }; }),
          ...[...picked].map((k) => { const [s, f] = k.split('-').map(Number); return { s, f, kind: 'note', label: LN(M.nameOf(tun[s - 1] + f)) }; }),
        ];
        const drawBoard = () => {
          const fbd = M.fretboard(neckOpts({ tuning: tun, from: 0, to: S.frets, marks: marks(), tappable: true, dimOutside: ex.t === 'find' ? [from, to] : undefined, aria: t('fbAria', { n: nStrings(), what: '' }) }));
          $('.ls-board', body).innerHTML = fbd.svg;
          $$('.fb-hit', body).forEach((h) => h.addEventListener('pointerdown', () => onTap(+h.dataset.s, +h.dataset.f)));
        };
        body.innerHTML = `${ex.t === 'mic' ? `<div class="ls-mic"><button class="btn primary" id="ls-mic">🎤 ${t('learn.micStart')}</button><span class="muted small" id="ls-mic-st">${t('learn.micOr')}</span></div>` : ''}
          <div class="board-scroll ls-board"></div>
          ${ex.t === 'find' && ex.all ? `<p class="small muted" id="ls-left">${t('learn.left', { n: targets.length })}</p>` : ''}
          ${ex.t === 'mark' ? `<div class="share-row"><button class="btn ghost small" id="ls-clear">${t('clear')}</button><button class="btn primary" id="ls-check">${t('learn.check')}</button></div>` : ''}`;
        drawBoard();
        scrollToFret($('.ls-board', body), from);
        function onTap(s, f) {
          if (finished) return;
          if (strings && !strings.includes(s) && ex.t === 'find') return;
          const k = `${s}-${f}`; const pc = M.mod12(tun[s - 1] + f);
          A.playMidi(tun[s - 1] + f, { dur: 0.9, raw: true });
          if (ex.t === 'mark') { if (picked.has(k)) picked.delete(k); else picked.add(k); drawBoard(); return; }
          if (want.has(pc) && f >= from && f <= to) {
            found.add(k); drawBoard();
            if (ex.t === 'mic' || !ex.all) { done(errors === 0 ? 2 : errors <= 1 ? 1 : 0, ex.why); return; }
            const left = targets.filter((x) => !found.has(x)).length;
            const el = $('#ls-left', body); if (el) el.textContent = t('learn.left', { n: left });
            if (!left) done(errors === 0 ? 2 : errors <= 2 ? 1 : 0, ex.why);
          } else {
            errors++; fb.className = 'feedback bad'; fb.textContent = `✕ ${LN(M.nameOf(tun[s - 1] + f))}`;
            if (errors >= 4 && ex.t === 'find') { targets.forEach((x) => found.add(x)); drawBoard(); done(0, ex.why); }
          }
        }
        if (ex.t === 'mark') {
          $('#ls-clear', body).onclick = () => { picked.clear(); drawBoard(); };
          $('#ls-check', body).onclick = () => {
            if (finished) return;
            const got = new Set([...picked].map((k) => { const [s, f] = k.split('-').map(Number); return M.mod12(tun[s - 1] + f); }));
            const ok = got.size === want.size && [...want].every((p) => got.has(p));
            if (ok) { A.strum([...picked].map((k) => { const [s, f] = k.split('-').map(Number); return tun[s - 1] + f; }).sort((a, b) => a - b)); done(tries === 0 ? 2 : 1, ex.why); return; }
            tries++; const miss = [...want].filter((p) => !got.has(p)).length; const extra = [...got].filter((p) => !want.has(p)).length;
            if (tries >= 2) { done(0, ex.why); return; }
            fb.className = 'feedback bad'; fb.textContent = t('learn.markWrong', { miss, extra });
          };
        }
        if (ex.t === 'mic') {
          const st = $('#ls-mic-st', body); let hold = 0; let lastPc = null;
          $('#ls-mic', body).onclick = async () => {
            if (TU.active) { TU.stop(); $('#ls-mic', body).textContent = `🎤 ${t('learn.micStart')}`; st.textContent = t('learn.micOr'); return; }
            try {
              await TU.start((d) => {
                if (finished || !(d.freq > 0) || d.clarity < 0.75) { hold = 0; return; }
                const m = Math.round(d.midiF); const off = Math.abs(d.midiF - m);
                if (off > 0.4) { hold = 0; return; }
                const pc = M.mod12(m); st.textContent = `${t('learn.micHeard')}: ${LN(M.nameOf(m))}`;
                if (pc === lastPc) hold++; else { hold = 1; lastPc = pc; }
                if (hold >= 6) {
                  hold = 0;
                  if (want.has(pc)) { TU.stop(); done(errors === 0 ? 2 : 1, ''); } else { errors++; fb.className = 'feedback bad'; fb.textContent = `✕ ${LN(M.nameOf(m))}`; lastPc = null; }
                }
              }, Math.min(...tun) - 2, { sensitive: S.tunerSens });
              $('#ls-mic', body).textContent = `■ ${t('learn.micStop')}`; st.textContent = t('learn.micListening');
            } catch (e) { st.textContent = t('learn.micNo'); }
          };
        }
      } else if (ex.t === 'rhythm') {
        body.innerHTML = `<button class="btn ghost" id="ls-rgo">▶ ${t('learn.rStart')}</button><button class="tap-pad" id="ls-pad" disabled aria-label="${t('learn.rTap')}">${t('learn.rTap')}</button><p class="small muted" id="ls-rinfo"></p>`;
        const pad = $('#ls-pad', body); const info = $('#ls-rinfo', body);
        const NEED = Math.min(16, 8 * ex.sub);
        $('#ls-rgo', body).onclick = () => {
          const MT = A.Metro; A.ensure();
          Object.assign(MT, { bpm: ex.bpm, beats: 4, groups: null, poly: null, grid: null, rhythm: null, sub: ex.sub === 1 ? 'q' : ex.sub === 2 ? 'e' : 'tri', mute: null, drop: 0, trainer: null });
          MT.start({ countIn: true });
          const taps = []; pad.disabled = false; pad.focus();
          info.textContent = t('learn.rCount');
          const startT = () => (MT._run && MT._run.starts && MT._run.starts.get(0));
          const onTap = (e) => {
            e.preventDefault();
            const st0 = startT(); if (st0 == null) return;
            const tt = A.ctx.currentTime - A.outLatency();
            if (tt < st0 - 0.15) return; // aún en la cuenta
            taps.push(tt); pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit');
            info.textContent = t('learn.rLeft', { n: Math.max(0, NEED - taps.length) });
            if (taps.length >= NEED) {
              pad.removeEventListener('pointerdown', onTap); pad.disabled = true; MT.stop();
              const g = 60 / ex.bpm / ex.sub;
              const offs = taps.map((x) => { const k = Math.round((x - st0) / g); return (x - (st0 + k * g)) * 1000; });
              const mean = offs.reduce((a, b) => a + b, 0) / offs.length;
              const spread = offs.reduce((a, b) => a + Math.abs(b - mean), 0) / offs.length;
              const grade = spread <= 28 && Math.abs(mean) <= 90 ? 2 : spread <= 55 ? 1 : 0;
              done(grade, t('learn.rResult', { s: Math.round(spread), b: Math.abs(Math.round(mean)), dir: mean < 0 ? t('learn.rEarly') : t('learn.rLate') }));
            }
          };
          pad.addEventListener('pointerdown', onTap);
          $('#ls-rgo', body).disabled = true;
        };
      }
    }
    // tarjeta de explicación: párrafos, ejemplo para escuchar y/o ver en el mástil, y Continuar
    function textCard(ex) {
      const d = ex.demo || {};
      box.innerHTML = `${head(`<span class="ls-count" aria-label="${t('learn.exOf', { a: i + 1, b: exs.length })}">${i + 1}/${exs.length}</span>`)}
        <div class="learn-prog thin" aria-hidden="true"><i style="width:${(i / exs.length) * 100}%"></i></div>
        <section class="card ls-text">${ex.h ? `<h3>${esc(lnTxt(ex.h))}</h3>` : ''}${ex.p.map((p) => `<p>${esc(lnTxt(p))}</p>`).join('')}
          ${d.plays ? `<div class="ls-demos">${d.plays.map(([l], k) => `<button class="btn ghost small" data-demo="${k}">🔊 ${esc(lnTxt(l))}</button>`).join('')}</div>` : ''}
          ${d.neck ? '<div class="board-scroll ls-board ls-demo-board"></div>' : ''}
          <button class="btn primary big" id="ls-next">${i === 0 ? t('learn.start') : t('learn.cont')}</button></section>`;
      bindBack();
      if (d.plays) $$('[data-demo]', box).forEach((b) => b.onclick = () => d.plays[+b.dataset.demo][1]());
      if (d.neck) {
        const tun = baseTuning();
        const marks = d.neck.cells.map(({ s, f }) => ({ s, f, kind: 'note', label: LN(M.nameOf(tun[s - 1] + f)) }));
        const fbd = M.fretboard(neckOpts({ tuning: tun, from: 0, to: S.frets, marks, tappable: true, aria: t('fbAria', { n: nStrings(), what: '' }) }));
        const el = $('.ls-demo-board', box); el.innerHTML = fbd.svg;
        $$('.fb-hit', el).forEach((h) => h.addEventListener('pointerdown', () => A.playMidi(tun[+h.dataset.s - 1] + +h.dataset.f, { dur: 0.9, raw: true })));
        scrollToFret(el, d.neck.from || 0);
      }
      $('#ls-next', box).onclick = () => { i++; step(); };
    }
    function finish() {
      stopAll();
      const n2 = res.filter((g) => g === 2).length; const n1 = res.filter((g) => g === 1).length; const n0 = res.filter((g) => g === 0).length;
      const g = lGrade(res.reduce((a, b) => a + b, 0) / Math.max(1, res.length));
      const L = learnState(); const prev = L.done[ls.id];
      L.done[ls.id] = { g: prev ? Math.max(prev.g, g) : g, at: Date.now() }; save();
      const idx = LESSONS.indexOf(ls); const nextL = LESSONS[idx + 1];
      box.innerHTML = `${head()}<section class="card ls-end"><h2>${g === 2 ? `✓ ${t('ui.excelente')}` : g === 1 ? `✓ ${t('ui.buena')}` : `↺ ${t('learn.review')}`}</h2>
        <p class="small">${t('ui.excelente')}: <b>${n2}</b> · ${t('ui.buena')}: <b>${n1}</b> · ${t('learn.review')}: <b>${n0}</b></p>
        <p class="m-note">💡 ${esc(lnTxt(ls.tip))}</p>
        <div class="row2"><button class="btn ghost" id="ls-again">↺ ${t('learn.again')}</button><button class="btn ghost" id="ls-go">↗ ${t('man.goTo')}</button></div>
        ${nextL ? `<button class="btn primary big" id="ls-nextl">${t('learn.nextLesson')}: ${esc(nextL.title)}</button>` : `<button class="btn primary big" id="ls-list">${t('learn.backList')}</button>`}</section>`;
      bindBack();
      $('#ls-again', box).onclick = () => lessonRun(box, ls);
      $('#ls-go', box).onclick = () => mGo(ls.go);
      if (nextL) $('#ls-nextl', box).onclick = () => lessonRun(box, nextL); else $('#ls-list', box).onclick = () => learnView(box);
    }
  }


  /* ---------- 0.2.4.9: "Toca la nota" (Práctica → Lectura). Minijuego directo al grano ----------
     Se pide una nota y se toca en el mástil, en horizontal y a pantalla completa. Respeta la afinación, la madera,
     la mano y la notación elegidas. A la medida: cuerdas, rango de trastes, naturales o todas, pregunta en una cuerda
     o en cualquiera, y modo (libre, 30 s, 1 min, 2 min o hasta fallar). Sin botón Continuar: ✓/✗ arriba y sigue solo.
     Refuerza lo fallado (en la sesión y entre sesiones) y guarda récords por modo y dificultad. */
  const TAP_MODES = [['free', () => t('tapg.mFree')], ['30', () => '30 s'], ['60', () => '1 min'], ['120', () => '2 min'], ['sudden', () => t('tapg.mSudden')]];
  const TAP_OK_MS = 300; const TAP_BAD_MS = 850;
  const tapCfg = () => {
    const T = S.pr.tap; const n = baseTuning().length;
    let strs = (T.strs || []).filter((x) => x >= 1 && x <= n);
    if (!strs.length) strs = [n];
    const to = Math.min(T.to, S.frets); const from = Math.min(T.from, to);
    return { strs: strs.sort((a, b) => a - b), from, to, nat: T.nat, ask: strs.length > 1 ? T.ask : 'string', mode: T.mode, sound: T.sound, sfx: T.sfx !== false, hideOpen: !!T.hideOpen };
  };
  const tapKey = (c) => `${c.mode}|${tuningKey()}|${c.strs.join('.')}|${c.from}-${c.to}|${c.nat ? 'n' : 'a'}|${c.ask}`;
  const tapModeName = (m) => (TAP_MODES.find((x) => x[0] === m) || TAP_MODES[0])[1]();
  const tapDesc = (c) => `${t('strings')} ${c.strs.slice().reverse().join(', ')} · ${t('tapg.frets')} ${c.from}–${c.to} · ${c.nat ? t('tapg.natShort') : t('tapg.allShort')}${c.strs.length > 1 ? ` · ${c.ask === 'any' ? t('tapg.askAnyShort') : t('tapg.askStrShort')}` : ''}`;
  const isNat = (pc) => M.SHARP[M.mod12(pc)].length === 1;
  const strLabel = (s) => (S.pr.tap.hideOpen ? t('tapg.strOrd', { n: s }) : `${t('tapg.strOrd', { n: s })} (${tn(baseTuning()[s - 1])})`);
  // tip breve para una posición: referencias fijas del mástil (al aire, traste 12, cuerda siguiente al aire, marcas, octavas)
  function tapTip(s, f) {
    const tun = baseTuning(); const open = tun[s - 1]; const m = open + f; const nm = M.show(M.nameOf(m));
    const nmOpen = tn(open);
    if (f === 0) return t('tapg.tipOpen', { n: nm, s });
    if (f === 12) return t('tapg.tip12', { n: nm, o: nmOpen });
    if (f > 12) return t('tapg.tipHigh', { f, f2: f - 12, n: nm });
    const up = tun[s - 2]; // cuerda siguiente, más aguda
    if (up != null && up - open === f) return t('tapg.tipNext', { f, s, n: nm, s2: s - 1 });
    const marks = [0, 3, 5, 7, 9, 12].filter((x) => x <= f);
    const base = marks[marks.length - 1];
    const path = []; for (let k = base; k <= f; k++) path.push(M.show(M.nameOf(open + k)));
    if (base === 0) return t('tapg.tipCount', { o: nmOpen, path: path.join(' → ') });
    if (base === f) return t('tapg.tipOnMark', { n: nm, b: f });
    return t('tapg.tipMark', { b: base, bn: path[0], path: path.join(' → ') });
  }
  // configuración (dentro de Lectura)
  function tapView(box) {
    const T = S.pr.tap; const tun = baseTuning(); const n = tun.length;
    const c = tapCfg();
    const rec = S.pr.tapRec[tapKey(c)];
    const quick = [[0, 5], [0, 12], [5, 12], [12, 24]].filter(([a, b]) => b <= S.frets || (a < S.frets && b === 24 && S.frets > 12)).map(([a, b]) => [a, Math.min(b, S.frets)]);
    box.insertAdjacentHTML('beforeend', `<section class="card" id="tap-setup">
        <p class="small">${t('tapg.intro')}</p>
        <h3 class="lbl">${t('strings')}</h3>
        <div class="chips" id="tap-strs" role="group" aria-label="${t('strings')}">${tun.map((m, i) => i + 1).reverse().map((s) => `<button class="chip ${c.strs.includes(s) ? 'on' : ''}" data-s="${s}" aria-pressed="${c.strs.includes(s)}">${s} · ${esc(tn(tun[s - 1]))}</button>`).join('')}</div>
        <div class="chips"><button class="chip ghost-chip" data-sq="low">${t('tapg.onlyLow')}</button><button class="chip ghost-chip" data-sq="low2">${t('tapg.low2')}</button><button class="chip ghost-chip" data-sq="all">${t('tapg.allStr')}</button></div>
        <h3 class="lbl">${t('tapg.frets')}</h3>
        <div class="row2"><label class="field"><span>${t('tapg.from')}</span><select id="tap-from">${Array.from({ length: S.frets + 1 }, (_, i) => `<option ${i === c.from ? 'selected' : ''}>${i}</option>`).join('')}</select></label>
        <label class="field"><span>${t('tapg.to')}</span><select id="tap-to">${Array.from({ length: S.frets + 1 }, (_, i) => `<option ${i === c.to ? 'selected' : ''}>${i}</option>`).join('')}</select></label></div>
        <div class="chips">${quick.map(([a, b]) => `<button class="chip ghost-chip ${a === c.from && b === c.to ? 'on' : ''}" data-fq="${a}-${b}">${a}–${b}</button>`).join('')}</div>
        <h3 class="lbl">${t('tapg.notes')}</h3>
        <div id="tap-nat">${seg([['n', t('tapg.nat')], ['a', t('tapg.all')]], c.nat ? 'n' : 'a', t('tapg.notes'))}</div>
        ${c.strs.length > 1 ? `<h3 class="lbl">${t('tapg.ask')}</h3><div id="tap-ask">${seg([['string', t('tapg.askStr')], ['any', t('tapg.askAny')]], c.ask, t('tapg.ask'))}</div>` : ''}
        <h3 class="lbl">${t('tapg.mode')}</h3>
        <div id="tap-mode" class="tap-mode">${seg(TAP_MODES.map(([v, l]) => [v, l()]), c.mode, t('tapg.mode'))}</div>
        <p class="muted small">${t(`tapg.mHint.${c.mode}`)}</p>
        <label class="field check switch"><input type="checkbox" role="switch" id="tap-open" ${c.hideOpen ? 'checked' : ''}><span>${t('tapg.hideOpen')}</span></label>
        <label class="field check switch"><input type="checkbox" role="switch" id="tap-snd" ${c.sound ? 'checked' : ''}><span>${t('tapg.sound')}</span></label>
        <label class="field check switch"><input type="checkbox" role="switch" id="tap-sfx" ${c.sfx ? 'checked' : ''}><span>${t('tapg.sfx')}</span></label>
        ${c.mode !== 'free' ? `<p class="small tap-rec">🏆 ${rec ? t('tapg.recIs', { n: rec.n }) : t('tapg.recNone')}</p>` : ''}
        ${weakList(Stats.top('tap', (k) => { const [, rest] = k.split(':'); const [s, pc] = rest.split('-'); return s === 'pc' ? M.show(M.nameOf(+pc)) : `${M.show(M.nameOf(+pc))} · ${t('tapg.strOrd', { n: s })}`; }, (k) => k.startsWith(`${tuningKey()}:`)))}
        <button class="btn primary big" id="tap-go">▶ ${t('tapg.play')}</button>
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
    const c = tapCfg(); const tun = baseTuning(); const tk = tuningKey();
    const pos = []; c.strs.forEach((s) => { for (let f = c.from; f <= c.to; f++) { const pc = M.mod12(tun[s - 1] + f); if (!c.nat || isNat(pc)) pos.push({ s, f, pc }); } });
    if (!pos.length) { toast(t('tapg.empty')); return; }
    const pcs = [...new Set(pos.map((p) => p.pc))];
    const w = document.createElement('div');
    w.className = `land tap-game${c.mode === 'free' ? '' : ' no-tip'}`;
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', t('tapg.title'));
    w.innerHTML = `<div class="land-in"><div class="tg-top">
        <div class="tg-left"><button class="btn ghost small tg-x" data-x aria-label="${t('tapg.exit')}">${icon('close', 18)}</button><div class="tg-meta"><span class="tg-time"></span><span class="tg-score"></span></div></div>
        <div class="tg-q" aria-live="assertive"><b class="tg-note"></b><span class="tg-where"></span><p class="tg-tip" aria-live="polite"></p></div>
        <div class="tg-right"><div class="tg-marks" aria-hidden="true"></div><button class="btn ghost small tg-mute" aria-pressed="${!c.sfx}" aria-label="${t('tapg.sfx')}"></button></div>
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
      const opts = neckOpts({ tuning: tun, from: c.from, to: c.to, marks, tappable: true, names: !c.hideOpen, numbers: 'guide', fretStyle: 'bronze', stringH: sh, aria: t('tapg.title') });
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
    const drawMute = () => { muteBtn.textContent = c.sfx ? '🔊' : '🔇'; muteBtn.setAttribute('aria-pressed', String(!c.sfx)); muteBtn.title = t('tapg.sfx'); };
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
      $w('.tg-where').textContent = q.s ? strLabel(q.s) : t('tapg.anyWhere');
      draw(); drawMarks(); drawMeta();
      g.t0 = performance.now();
    };
    const targets = (q) => pos.filter((p) => p.pc === q.pc && (!q.s || p.s === q.s));
    function tap(s, f) {
      if (!g.cur || g.busy || g.over) return;
      const q = g.cur; const pc = M.mod12(tun[s - 1] + f); const ok = pc === q.pc && (!q.s || s === q.s);
      const ms = Math.round(performance.now() - g.t0);
      g.busy = true; g.n++;
      if (c.sound) A.playMidi(tun[s - 1] + f, { dur: 1.1, raw: true });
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
      const big = c.mode === 'sudden' ? t('tapg.sumStreak', { n: g.best }) : c.mode === 'free' ? `${g.ok}/${g.n}` : t('tapg.sumHits', { n: g.ok });
      $w('.tg-q').innerHTML = `<b class="tg-note">${esc(big)}</b><span class="tg-where">${esc(tapModeName(c.mode))}</span>`;
      drawMarks();
      $w('.tg-time').textContent = ''; $w('.tg-score').textContent = '';
      $w('.tg-board').innerHTML = `<div class="tg-sum">
          <p class="stats"><span>🎯 ${t('ui.precision')} <b>${prec}%</b></span><span>🔥 ${t('tapg.bestStreak')} <b>${g.best}</b></span>${avg ? `<span>⏱ <b>${(S.lang === 'en' ? avg.toFixed(1) : avg.toFixed(1).replace('.', ','))} s</b></span>` : ''}</p>
          ${c.mode !== 'free' ? `<p class="tg-rec">🏆 ${isRec ? (prevRec ? t('tapg.newRecPrev', { p: prevRec.n }) : t('tapg.newRec')) : prevRec ? t('tapg.recIs', { n: prevRec.n }) : t('tapg.recNone')}</p>` : ''}
          ${fails.length ? `<h3 class="lbl">${t('tapg.toReview')}</h3><ul class="tg-fails">${fails.map((x) => `<li><b>${esc(M.show(M.nameOf(x.pc)))}</b> · ${esc(t('tapg.strOrd', { n: x.s }))}, ${t('fretAbbr')} ${x.f}${x.n > 1 ? ` <small>×${x.n}</small>` : ''}<br><span class="muted small">${esc(tapTip(x.s, x.f))}</span></li>`).join('')}</ul>` : g.n ? `<p class="muted">${t('tapg.noFails')}</p>` : ''}
          <div class="row2"><button class="btn primary" data-again>↻ ${t('tapg.again')}</button><button class="btn ghost" data-cfg>${t('tapg.settings')}</button></div>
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
    await Orient.landscape(w); fit();
    let closed = false;
    async function close(silent) {
      if (closed) return; closed = true;
      g.over = true; clearInterval(clock); timers.forEach(clearTimeout);
      window.removeEventListener('resize', fit);
      document.removeEventListener('keydown', onKey);
      // primero se quita la capa (Atrás responde al instante); la salida de pantalla completa sigue sola
      w.remove();
      if (!silent && S.tab === 'practice') { VIEWS.practice(); const b = $('#tap-go'); if (b) b.focus(); }
      Orient.release();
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
  /* ---------- 0.3.3: guía de primer uso ----------
     La primera vez que se entra a cada sección aparecen unas burbujas que señalan lo que tiene de especial, con tono de
     invitación. La primera sección que se abre suma dos pasos generales (pestañas y engranaje). Se cierran con ✕,
     con "Saltar", con Atrás o tocando fuera; una vez vistas no vuelven, salvo que se reactiven en Ajustes → Vista. */
  const GUIDE = {
    scales: [['.inst-chip', 'g.inst'], ['.capo-ctl.bar', 'g.capo'], ['#sc-board', 'g.board'], ['#sc-viewseg', 'g.view'], ['.head-tools [data-tip]', 'g.tips'], ['.head-tools [data-rec-open]', 'g.rec']],
    chords: [['#ch-mode', 'g.chMode'], ['#ch-dgtools', 'g.chSize'], ['.head-tools [data-favs]', 'g.fav']],
    practice: [['#pr-area', 'g.prArea'], ['.head-tools [data-tip]', 'g.tips']],
    circles: [['#circ-tab', 'g.ciTabs'], ['.circle, .tw, .wheel-svg', 'g.ciWheel']],
    tuner: [['#tn-go', 'g.tnGo'], ['#tn-mode', 'g.tnMode']],
    metro: [['#mt-rhychip', 'g.mtRhy'], ['#mt-count-chip', 'g.mtCount'], ['#mt-grid', 'g.mtGrid']],
    settings: [['[data-open-sheet="show"]', 'g.stShow'], ['[data-open-manual]', 'g.stMan']],
  };
  const GEN = [['#nav', 'g.nav'], ['#btn-settings', 'g.gear']];
  let guideCur = null;
  const guideState = () => { if (!S.guide || typeof S.guide !== 'object') S.guide = { on: true, seen: {}, gen: false }; if (!S.guide.seen) S.guide.seen = {}; return S.guide; };
  const visibleEl = (sel) => $$(sel).find((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.closest('[hidden], .sheet-src'); });
  function guideClose() {
    if (!guideCur) return false;
    const g = guideCur; guideCur = null;
    window.removeEventListener('resize', g.place); if (g.ro) g.ro.disconnect(); g.w.remove();
    return true;
  }
  function guideMaybe(tab) {
    const G = guideState();
    // las pruebas automáticas corren sin guía, salvo la prueba de la guía misma
    if (navigator.webdriver && !window.OBI_GUIDE_TEST) return;
    if (G.on === false || G.seen[tab] || !S.onboarded || guideCur) return;
    if ($('.modal-wrap.show') || $('.land-wrap') || S.tab !== tab) return;
    const steps = (G.gen ? [] : GEN).concat(GUIDE[tab] || []).map(([sel, k]) => ({ el: visibleEl(sel), k })).filter((x) => x.el);
    if (!steps.length) return;
    G.seen[tab] = true; G.gen = true; save();
    const w = document.createElement('div');
    w.className = 'guide-wrap';
    w.innerHTML = `<div class="guide-spot" aria-hidden="true"></div>
      <div class="guide-bub" role="dialog" aria-modal="true" aria-labelledby="guide-txt">
        <button class="icon-btn guide-x" aria-label="${esc(t('g.close'))}">${icon('close', 18)}</button>
        <p class="guide-n" aria-hidden="true"></p><p id="guide-txt" class="guide-txt"></p>
        <div class="guide-acts"><button class="btn ghost small guide-skip">${esc(t('g.skip'))}</button><button class="btn primary small guide-next"></button></div>
      </div>`;
    document.body.appendChild(w);
    const spot = $('.guide-spot', w); const bub = $('.guide-bub', w);
    let i = 0;
    const place = () => {
      const st = steps[i]; if (!st || !st.el.isConnected) return;
      const r = st.el.getBoundingClientRect(); const pad = 6;
      Object.assign(spot.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${Math.min(r.height, innerHeight * 0.6) + pad * 2}px` });
      const bh = bub.offsetHeight; const bw = Math.min(360, innerWidth - 24);
      bub.style.width = `${bw}px`;
      const below = r.top + Math.min(r.height, innerHeight * 0.6) + pad + 12;
      const top = below + bh < innerHeight - 8 ? below : Math.max(8, r.top - pad - 12 - bh);
      bub.style.top = `${top}px`;
      bub.style.left = `${Math.max(12, Math.min(innerWidth - bw - 12, r.left + r.width / 2 - bw / 2))}px`;
    };
    const show = () => {
      const st = steps[i];
      st.el.scrollIntoView({ block: 'center', behavior: 'instant' });
      $('.guide-txt', bub).textContent = t(st.k);
      $('.guide-n', bub).textContent = `${i + 1} / ${steps.length}`;
      $('.guide-next', bub).textContent = i === steps.length - 1 ? t('g.done') : t('g.next');
      $('.guide-skip', bub).hidden = i === steps.length - 1;
      requestAnimationFrame(place);
      live(t(st.k));
      $('.guide-next', bub).focus();
    };
    $('.guide-next', bub).onclick = () => { if (i < steps.length - 1) { i++; show(); } else guideClose(); };
    $('.guide-skip', bub).onclick = guideClose;
    $('.guide-x', bub).onclick = guideClose;
    // tocar fuera de la burbuja cierra la guía y deja explorar
    w.addEventListener('click', (e) => { if (!e.target.closest('.guide-bub')) guideClose(); });
    w.addEventListener('keydown', (e) => { if (e.key === 'Escape') guideClose(); });
    // se vuelve a ubicar si cambia el tamaño de la burbuja (fuentes que cargan tarde, texto más largo)
    const ro = 'ResizeObserver' in window ? new ResizeObserver(() => place()) : null; if (ro) ro.observe(bub);
    guideCur = { w, place, ro };
    window.addEventListener('resize', place);
    show();
  }
  function guideReset(on) { S.guide = { on, seen: {}, gen: false }; save(); }
  /* ---------- 0.2.6.1: Manual de OBI (Ajustes → Manual) ----------
     Texto en www/manual/es.md (se carga solo al abrirlo y queda guardado para usarlo sin conexión). Formato:
     # Sección {#id} · ## Tema {#id} [→ ruta] · párrafos · "- " viñetas · "1. " pasos · **negrita** · [texto](#id) · "> " nota.
     Búsqueda instantánea sin tildes ni mayúsculas, índice desplegable, enlaces internos e "Ir a la pantalla". */
  let MANUAL = null; let MANUAL_LANG = '';
  /* 0.3.2: al ir del manual a una pantalla, Atrás vuelve al manual en el mismo punto (tema, búsqueda y posición).
     MAN_RET guarda de dónde se salió; solo se usa si Atrás se pulsa en la pantalla de destino, sin haber navegado más. */
  let MAN_RET = null;
  function manBackTry() {
    if (!MAN_RET) return false;
    if (S.tab !== MAN_RET.dest || NAV.length !== MAN_RET.navLen) { if (NAV.length < MAN_RET.navLen || S.tab === MAN_RET.from) MAN_RET = null; return false; }
    const r = MAN_RET; MAN_RET = null;
    if (r.from !== S.tab) { NAV.pop(); go(r.from, false); history.replaceState({ tab: S.tab }, '', `#${S.tab}`); }
    openManual(r.id, r);
    return true;
  }
  // Atrás del navegador (versión web): el historial ya volvió a la pantalla de origen; solo falta reabrir el manual
  function manPopTry(was) {
    if (!MAN_RET) return;
    const r = MAN_RET; MAN_RET = null;
    if (was !== r.dest || S.tab !== r.from) return;
    if (NAV.length && NAV[NAV.length - 1] === r.from) NAV.pop();
    openManual(r.id, r);
  }
  // 0.3.1: iconos del manual, los mismos de la app: el de cada pestaña para las secciones y el de cada botón para los temas
  const M_SEC_IC = { escalas: 'scales', acordes: 'chords', circulos: 'circles', practica: 'practice', afinador: 'tuner', metronomo: 'metro', ajustes: 'gear' };
  const M_SEC_EMO = { inicio: '🧭', grabar: '🎙' };
  const M_TOP_IC = {
    'que-es': '🎸', navegacion: '🧭', instrumento: '🎸', capotraste: 'capo', ampolletas: '💡', 'detener-sonido': '■', favoritos: '★', compartir: '📤',
    'elegir-escala': 'search', estilos: '🏷', 'ver-escala': '👁', posiciones: '◎', 'unir-posiciones': '⇄', 'sobre-acorde': '◎', 'tocar-escala': '▶', 'intervalos-escala': '📐', 'campo-armonico': '🎼', 'detector-escalas': 'search', 'vista-horizontal': 'expand',
    'consulta-acordes': 'chords', inversiones: '↕', 'posiciones-acorde': '▦', 'escalas-compatibles': '🎼', simulador: '🎸',
    quintas: 'circles', terceras: '◐', 'acordes-parecidos': '≈', progresiones: '▤', plantillas: '📋', 'tocar-progresion': '▶',
    aprendizaje: '📘', 'practica-general': '🎯', intervalos: '📐', oido: '👂', 'nombra-nota': '🔤', 'toca-nota': '🎯', reto: '⚡',
    afinar: 'tuner', 'modos-afinador': 'sliders', referencia: '🔊', frecuencia: '🎚', 'modo-sensible': '🎤', microfono: '🎤',
    tempo: '👆', compas: '𝄞', acentos: '●', ritmos: '🥁', 'cuenta-inicial': '🥢', 'practica-metronomo': '🎯', 'sonido-metronomo': '🔊', sesiones: '💾', bluetooth: '📶', widget: '📱',
    'grabar-como': '🎙', tomas: '📼', 'grabar-bluetooth': '📶',
    notacion: '🌐', apariencia: '🎨', 'que-mostrar': '👁', 'mano-mastil': '✋', sonido: '🔊', pantalla: '🔆', accesibilidad: 'a11y', datos: '📊', respaldo: '💾', 'borrar-ajustes': '↺', acerca: 'ℹ️',
  };
  const mIc = (v) => (!v ? '' : v === 'capo' ? '<span class="m-ic" aria-hidden="true"><span class="capo-ic"></span></span>' : ICON[v] ? `<span class="m-ic" aria-hidden="true">${icon(v, 20)}</span>` : `<span class="m-ic" aria-hidden="true">${v}</span>`);
  const secIc = (id) => mIc(M_SEC_IC[id] || M_SEC_EMO[id]);
  const topIc = (id) => mIc(M_TOP_IC[id]);
  const mNorm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function mParse(md) {
    const secs = []; let sec = null; let top = null; let list = null;
    const inline = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(#([\w-]+)\)/g, '<a href="#m-$2" class="m-link" data-mlink="$2">$1</a>');
    const flush = () => { if (list && top) top.html += `</${list}>`; list = null; };
    md.split(/\r?\n/).forEach((ln) => {
      let m;
      if ((m = ln.match(/^# (.+?) \{#([\w-]+)\}\s*$/))) { flush(); sec = { id: m[2], title: m[1], topics: [] }; secs.push(sec); top = null; return; }
      if ((m = ln.match(/^## (.+?) \{#([\w-]+)\}(?:\s*\[→ ([\w:]+)\])?\s*$/))) { flush(); top = { id: m[2], title: m[1], go: m[3] || null, html: '', text: '' }; sec.topics.push(top); return; }
      if (!top) return;
      const goM = ln.match(/^\[→ ([\w:]+)\]\s*$/); if (goM) { top.go = goM[1]; return; }
      ln = ln.replace(/\s*\[→ ([\w:]+)\]\s*$/, (_, g) => { top.go = g; return ''; });
      if (!ln.trim()) { flush(); return; }
      top.text += ` ${ln.replace(/[*#>[\]]|\(#[\w-]+\)/g, '')}`;
      if ((m = ln.match(/^- (.+)/))) { if (list !== 'ul') { flush(); top.html += '<ul>'; list = 'ul'; } top.html += `<li>${inline(m[1])}</li>`; return; }
      if ((m = ln.match(/^\d+\. (.+)/))) { if (list !== 'ol') { flush(); top.html += '<ol>'; list = 'ol'; } top.html += `<li>${inline(m[1])}</li>`; return; }
      flush();
      if ((m = ln.match(/^> (.+)/))) { top.html += `<p class="m-note">${inline(m[1])}</p>`; return; }
      top.html += `<p>${inline(ln)}</p>`;
    });
    flush();
    return secs;
  }
  async function mLoad() {
    const lg = I.lang === 'en' ? 'en' : 'es';
    if (MANUAL && MANUAL_LANG === lg) return MANUAL;
    const r = await fetch(`manual/${lg}.md`); if (!r.ok) throw new Error('manual'); MANUAL = mParse(await r.text()); MANUAL_LANG = lg; return MANUAL;
  }
  // rutas de "Ir a la pantalla"
  function mGo(route) {
    const [tab, sub] = route.split(':');
    if (tab === 'circles' && sub) S.circle.tab = sub;
    if (tab === 'practice') { if (sub === 'learn' || !sub) S.pr.area = 'learn'; else { S.pr.area = 'prac'; S.pr.tab = sub; } }
    if (tab === 'chords') S.chord.mode = sub === 'sim' || sub === 'det' ? 'sim' : 'ref';
    save();
    go(tab);
    if (tab === 'metro' && sub === 'rec') setTimeout(() => { const c = $('#mt-rec'); if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 300);
  }
  async function openManual(startId, restore) {
    const m = modal(`<div class="m-head"><h2 class="sheet-title">📖 ${t('man.title')}</h2>
        <label class="field m-search"><span class="sr-only">${t('man.search')}</span><input type="search" id="m-q" placeholder="${esc(t('man.searchPh'))}" autocomplete="off" enterkeyhint="search"></label></div>
      <div class="m-body" id="m-body"><p class="muted">${t('man.loading')}</p></div>
      <button class="btn ghost m-top" id="m-top" hidden>↑ ${t('man.index')}</button>`, { label: t('man.title'), cls: 'manual-modal' });
    const box = m.el; const body = $('#m-body', box);
    // la ✕ va dentro de la cabecera fija, para que siga a mano al bajar por el manual
    $('.m-head', box).prepend($('.modal-x', box));
    let secs;
    try { secs = await mLoad(); } catch (e) { body.innerHTML = `<p class="note-card">${t('man.error')}</p>`; return; }
    const all = secs.flatMap((s) => s.topics.map((tp) => ({ ...tp, sec: s })));
    const topicHtml = (tp) => `<article class="m-topic" id="m-${tp.id}"><h3>${topIc(tp.id)}${esc(tp.title)}</h3>${tp.html}${tp.go ? `<button class="btn ghost small m-go" data-mgo="${tp.go}">↗ ${t('man.goTo')}</button>` : ''}</article>`;
    const index = `<nav class="m-index" aria-label="${esc(t('man.index'))}"><h3 class="lbl">${t('man.index')}</h3>${secs.map((s) => `<details><summary>${secIc(s.id)}${esc(s.title)}</summary><ul>${s.topics.map((tp) => `<li><a href="#m-${tp.id}" data-mlink="${tp.id}">${topIc(tp.id)}${esc(tp.title)}</a></li>`).join('')}</ul></details>`).join('')}</nav>`;
    const doc = secs.map((s) => `<section class="m-sec" id="m-${s.id}"><h2>${secIc(s.id)}${esc(s.title)}</h2>${s.topics.map(topicHtml).join('')}</section>`).join('');
    const showDoc = () => { body.innerHTML = index + doc; bind(); };
    const scrollTo = (id) => { const el = $(`#m-${id}`, box); if (!el) return; el.scrollIntoView({ block: 'start', behavior: S.calm ? 'auto' : 'smooth' }); el.classList.remove('m-flash'); void el.offsetWidth; el.classList.add('m-flash'); };
    function bind() {
      $$('[data-mlink]', body).forEach((a) => a.onclick = (e) => { e.preventDefault(); const id = a.dataset.mlink; if ($('#m-q', box).value) { $('#m-q', box).value = ''; showDoc(); } setTimeout(() => scrollTo(id), 30); });
      $$('[data-mgo]', body).forEach((b) => b.onclick = () => {
        const art = b.closest('.m-topic'); const r = { from: S.tab, scroll: box.scrollTop, q: $('#m-q', box).value, id: art ? art.id.slice(2) : '' };
        m.close(); mGo(b.dataset.mgo);
        r.dest = S.tab; r.navLen = NAV.length; MAN_RET = r; toast(t('man.backHint'));
      });
    }
    const search = (q) => {
      const terms = mNorm(q).split(/\s+/).filter(Boolean);
      if (!terms.length) { showDoc(); return; }
      const hits = all.map((tp) => { const tt = mNorm(tp.title); const tx = mNorm(tp.text); if (!terms.every((w) => tt.includes(w) || tx.includes(w))) return null; return { tp, score: terms.filter((w) => tt.includes(w)).length * 10 + terms.reduce((a, w) => a + (tx.split(w).length - 1), 0) }; }).filter(Boolean).sort((a, b) => b.score - a.score);
      const mark = (txt) => { let out = esc(txt); terms.forEach((w) => { const re = new RegExp(`(${[...w].map((c) => `${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\u0300-\\u036f]*`).join('')})`, 'gi'); out = out.normalize('NFD').replace(re, '<mark>$1</mark>').normalize('NFC'); }); return out; };
      const snip = (tp) => { const tx = tp.text.trim(); const i = mNorm(tx).indexOf(terms[0]); const a = Math.max(0, i - 50); return (a > 0 ? '…' : '') + tx.slice(a, a + 150) + (a + 150 < tx.length ? '…' : ''); };
      body.innerHTML = `<p class="small muted" aria-live="polite">${hits.length ? t('man.results', { n: hits.length }) : t('man.none')}</p><ul class="m-results">${hits.map(({ tp }) => `<li><a href="#m-${tp.id}" data-mlink="${tp.id}"><b>${topIc(tp.id)}${mark(tp.title)}</b><small>${esc(tp.sec.title)}</small><span>${mark(snip(tp))}</span></a></li>`).join('')}</ul>`;
      bind();
    };
    let qt = 0;
    $('#m-q', box).addEventListener('input', (e) => { clearTimeout(qt); qt = setTimeout(() => search(e.target.value), 120); });
    const topBtn = $('#m-top', box);
    box.addEventListener('scroll', () => { topBtn.hidden = box.scrollTop < 600; }, { passive: true });
    topBtn.onclick = () => { box.scrollTo({ top: 0, behavior: S.calm ? 'auto' : 'smooth' }); };
    if (restore) {
      // vuelve tal como estaba: misma búsqueda y misma posición de lectura
      if (restore.q) { $('#m-q', box).value = restore.q; search(restore.q); } else showDoc();
      setTimeout(() => { box.scrollTop = restore.scroll || 0; if (!restore.scroll && restore.id) scrollTo(restore.id); }, 60);
      return;
    }
    showDoc();
    if (startId) setTimeout(() => scrollTo(startId), 60);
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-open-manual]'); if (b) { e.preventDefault(); openManual(b.dataset.openManual || ''); } });

  /* =========================== Ajustes =========================== */
  const THEMES = ['amp', 'vapor', 'metal', 'paper', 'salvia', 'lavanda', 'rosa', 'celeste', 'lakers', 'celtics', 'bulls', 'warriors', 'y2k', 'steampunk', 'retro', 'bit8', 'hcDark', 'hcLight'];
  VIEWS.settings = () => {
    const wakeLbl = { off: t('wakeOff'), active: t('wakeActive'), always: t('wakeAlways') }[S.wake];
    const row = (key, ic, label, value, cls = '', extra = '') => `<button class="set-row ${cls}" data-open-sheet="${key}" aria-haspopup="dialog"><span class="sr-ic" aria-hidden="true">${ic}</span><span class="sr-txt"><b>${label}</b><small>${esc(value)}</small></span>${extra}<span class="caret" aria-hidden="true">›</span></button>`;
    view.innerHTML = `<header class="page-head compact row"><button class="icon-btn ghost" id="st-back" aria-label="${t('back')}">←</button><h1>${t('settings')}</h1></header>
      <button class="set-row manual-row" data-open-manual><span class="sr-ic" aria-hidden="true">📖</span><span class="sr-txt"><b>${t('man.title')}</b><small>${t('man.sub')}</small></span><span class="caret" aria-hidden="true">›</span></button>
      <div class="set-list" role="list">
        ${row('lang', '🌐', `${t('language')} · ${t('notationLbl')}`, `${S.lang === 'en' ? 'English' : 'Español'} · ${S.notation === 'lat' ? 'Do Re Mi' : 'C D E'} · ${M.show(M.nameOf(6))} · ${M.minorName('A')}`)}
        ${row('look', '🎨', t('appearance'), `${t('wood')}: ${t(`woods.${S.wood}`)}`, '', `<span class="sw mini" data-theme="${S.theme}" aria-hidden="true"><i></i><i></i><i></i></span>`)}
        ${row('show', '👁', t('showset.title'), (S.hiddenTabs || []).length ? t('showset.hiddenN', { n: S.hiddenTabs.length }) : t('showset.sub'))}
        ${row('hand', '✋', t('handNeck'), `${S.lefty ? t('leftHanded') : t('rightHanded')} · ${S.frets} ${t('frets').toLowerCase()}`)}
        ${row('inst', isBass() ? '🎵' : '🎸', t('instrument'), `${nStrings()} · ${tuningName()} · ${tuningText()}`)}
        ${row('sound', '🔊', t('soundSync'), `A4 = ${S.a4} Hz · ${S.latency} ms${S.realSound ? '' : ` · ${t('real.basicShort')}`}`)}
        <div class="set-row toggle-row"><span class="sr-ic" aria-hidden="true">💡</span><label class="sr-txt" for="st-tips"><b>${t('tipsSetting')}</b><small>${t('tipsSettingSub')}</small></label><input type="checkbox" role="switch" class="switch-in" id="st-tips" ${S.tips !== false ? 'checked' : ''}></div>
        <div class="set-row toggle-row"><span class="sr-ic" aria-hidden="true">🔆</span><label class="sr-txt" for="st-wakeon"><b>${t('wakeLock')}</b><small>${t('ui.mientrasUsasElMetronomoEl')}</small></label><input type="checkbox" role="switch" class="switch-in" id="st-wakeon" ${S.wake !== 'off' ? 'checked' : ''}></div>
        ${S.wake !== 'off' ? `<div class="set-row toggle-row sub"><span class="sr-ic" aria-hidden="true"></span><label class="sr-txt" for="st-wakeall"><b>${t('ui.tambienEnElRestoDe')}</b><small>${t('ui.usaMasBateria')}</small></label><input type="checkbox" role="switch" class="switch-in" id="st-wakeall" ${S.wake === 'always' ? 'checked' : ''}></div>` : ''}
        ${row('a11y', icon('a11y', 24), t('accessibility'), `${Math.round(S.textScale * 100)}%${S.calm ? ` · ${t('reduceMotion')}` : ''}`)}
        ${row('data', '📊', t('ui.practicaYDatos'), t('ui.estadisticasGuardadasEnEsteDispo'))}
        ${row('about', 'ℹ️', t('about'), t('version', { v: VERSION }))}
      </div>
      <section class="card widget-card" aria-labelledby="wg-h"><div class="wg-ic" aria-hidden="true">🥁</div><div><h3 id="wg-h">${t('ui.widgetDeMetronomoAndroid')}</h3><p class="small">${t('widgetHint')}</p></div></section>
      <div hidden>${instrumentBar()}</div>
      ${sheetSrc('lang', `${t('language')} · ${t('notationLbl')}`, `
        <h3 class="lbl">${t('language')}</h3><div id="st-lang">${seg([['es', 'Español'], ['en', 'English']], S.lang, t('language'))}</div>
        <h3 class="lbl">${t('notationLbl')}</h3><div id="st-not">${seg([['us', t('notationUs')], ['lat', t('notationLat')]], S.notation, t('notationLbl')).replace('class="seg"', 'class="seg stack"')}</div>
        <h3 class="lbl">${t('ui.enarmonia')}</h3>
        <div id="st-enh">${seg([['auto', `${t('ui.automatica')} · ${M.show('C#')} ${M.show('Eb')} ${M.show('F#')} ${M.show('Bb')}`], ['sharp', `${t('ui.sostenidos')} · ${M.show('C#')} ${M.show('D#')} ${M.show('F#')} ${M.show('A#')}`], ['flat', `${t('ui.bemoles')} · ${M.show('Db')} ${M.show('Eb')} ${M.show('Gb')} ${M.show('Bb')}`]], S.enh, t('ui.enarmonia')).replace('class="seg"', 'class="seg stack"')}</div>
        <p class="muted small">${t('ui.seUsaParaNotasSueltas')}</p>
        <h3 class="lbl">${t('ui.acordesMenores')}</h3>
        <div id="st-minf">${seg([['join', `${M.show('A')}m · ${M.show('C')}m7`], ['space', `${M.show('A')} m · ${M.show('C')} m7`]], S.minFmt, t('ui.acordesMenores'))}</div>`)}
      ${sheetSrc('look', t('appearance'), `
        <h3 class="lbl">${t('theme')}: <b class="lp-name" id="st-thname">${esc(t(`themes.${S.theme}`))}</b></h3>
        <div class="theme-grid" role="radiogroup" aria-label="${t('theme')}">${THEMES.map((th) => `<button role="radio" aria-checked="${th === S.theme}" aria-label="${esc(t(`themes.${th}`))}" title="${esc(t(`themes.${th}`))}" class="theme-card ${th === S.theme ? 'on' : ''}" data-theme-pick="${th}"><span class="sw" data-theme="${th}" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr-only">${esc(t(`themes.${th}`))}</span></button>`).join('')}</div>
        <h3 class="lbl">${t('wood')}: <b class="lp-name" id="st-wdname">${esc(t(`woods.${S.wood}`))}</b></h3>
        <div class="wood-grid" role="radiogroup" aria-label="${t('wood')}">${Object.keys(M.WOODS).map((w) => `<button role="radio" aria-checked="${w === S.wood}" title="${esc(t(`woods.${w}`))}" class="wood-card ${w === S.wood ? 'on' : ''}" data-wood="${w}"><span class="wsw" style="background:linear-gradient(100deg, ${M.WOODS[w].c1}, ${M.WOODS[w].c2})"></span>${esc(t(`woods.${w}`))}</button>`).join('')}</div>
        <div class="lp" id="st-lp" aria-live="polite"></div>`)}
      ${sheetSrc('show', t('showset.title'), `
        <p class="small">${t('showset.intro')}</p>
        <h3 class="lbl">${t('showset.tabs')}</h3>
        ${TABS.map((id) => `<label class="field check switch"><input type="checkbox" role="switch" data-show-tab="${id}" ${(S.hiddenTabs || []).includes(id) ? '' : 'checked'}><span>${esc(tabLabel(id))}</span></label>`).join('')}
        <p class="muted small">${t('showset.tabsHint')}</p>
        <h3 class="lbl">${t('showset.screen')}</h3>
        <label class="field check switch"><input type="checkbox" role="switch" data-show-tips ${S.tips !== false ? 'checked' : ''}><span>${t('tipsSetting')}</span></label>
        <label class="field check switch"><input type="checkbox" role="switch" data-show-guide ${S.guide && S.guide.on === false ? '' : 'checked'}><span>${t('g.setting')}</span></label>
        <p class="muted small">${t('g.settingSub')}</p>
        ${[['numbers', 'showset.numbers'], ['inlays', 'showset.inlays'], ['names', 'showset.names'], ['styles', 'showset.styles'], ['use', 'showset.use'], ['stopBtn', 'showset.stopBtn'], ['rec', 'showset.rec']].map(([k, l]) => `<label class="field check switch"><input type="checkbox" role="switch" data-show-el="${k}" ${S.show[k] !== false ? 'checked' : ''}><span>${t(l)}</span></label>`).join('')}`)}
      ${sheetSrc('hand', t('handNeck'), `
        <div id="st-hand">${seg([['right', `✋ ${t('rightHanded')}`], ['left', `🤚 ${t('leftHanded')}`]], S.lefty ? 'left' : 'right', t('hand'))}</div>
        <p class="muted small">${t('leftyHelp')}</p>
        <label class="field check switch"><input type="checkbox" role="switch" id="st-lowtop" ${S.lowTop ? 'checked' : ''}><span>${t('lowTop')}</span></label>
        ${fretSelect('st-frets')}`)}
      ${sheetSrc('sound', t('soundSync'), `
        <label class="field"><span>${t('refFreq')}</span><select id="st-a4">${A4_OPTS.map((hz) => `<option value="${hz}" ${hz === S.a4 ? 'selected' : ''}>A4 = ${hz} Hz${hz === 440 ? ` (${t('def')})` : ''}</option>`).join('')}</select></label>
        <label class="field"><span>${t('latencyComp')}: <b id="st-latv">${S.latency} ms</b></span><input type="range" id="st-lat" min="0" max="400" step="10" value="${S.latency}" aria-valuetext="${S.latency} ms"></label>
        <p class="muted small">${t('latencyHelp')}</p>
        <h3 class="lbl">${t('real.title')}</h3>
        <p class="small">${t('real.intro')}</p>
        <label class="field check switch"><input type="checkbox" role="switch" id="st-real" ${S.realSound ? '' : 'checked'} aria-describedby="st-basic-h"><span>${t('real.basic')}</span></label>
        <p class="muted small" id="st-basic-h">${t('real.basicHint')}</p>
        <div id="st-realg" ${S.realSound ? '' : 'hidden'}>${S.inst === 'bass' ? `<p class="small">🎵 ${t('real.bassOnly')}</p>` : `<p class="lbl small">${t('real.guitar')}</p>${seg([['nylon', t('real.inst.nylon')], ['clean', t('real.inst.clean')]], S.realGuitar === 'clean' ? 'clean' : 'nylon', t('real.guitar'))}`}</div>
        <div class="rs-bar" id="st-rs" role="progressbar" aria-valuemin="0" aria-valuemax="100" ${S.realSound ? '' : 'hidden'}><i></i><span></span></div>
        <p class="muted small">${t('real.help')}</p>`)}
      ${sheetSrc('a11y', t('accessibility'), `
        <label class="field"><span>${t('textSize')}: <b id="st-ts">${Math.round(S.textScale * 100)}%</b></span><input type="range" id="st-text" min="0.9" max="1.6" step="0.1" value="${S.textScale}" aria-valuetext="${Math.round(S.textScale * 100)}%"></label>
        <label class="field check switch"><input type="checkbox" role="switch" id="st-calm" ${S.calm ? 'checked' : ''}><span>${t('reduceMotion')}</span></label>
        <p class="muted small">${t('a11yTxt')}</p>`)}
      ${sheetSrc('data', t('ui.practicaYDatos'), `
        <p class="small">${t('ui.intervalos')}: <b>${S.pr.iq.ok}/${S.pr.iq.n}</b> · ${t('ui.oido')}: <b>${S.pr.ear.ok}/${S.pr.ear.n}</b> · ${t('ui.lectura')}: <b>${Object.keys(S.pr.rd.pos).length}</b> ${t('ui.posicionesMedidas')}</p>
        ${(() => { const L = Object.values(S.pr.tapRec || {}).sort((x, y) => y.d - x.d).slice(0, 8); return `<h3 class="lbl">🎯 ${t('tapg.recTitle')}</h3>${L.length ? `<ul class="tap-recs">${L.map((r) => `<li><b>${r.n}</b> · ${esc(tapModeName(r.mode))}<br><span class="muted small">${esc(r.desc || '')}</span></li>`).join('')}</ul>` : `<p class="muted small">${t('tapg.recEmpty')}</p>`}`; })()}
        <button class="btn danger" id="st-prreset">${t('ui.borrarEstadisticasDePractica')}</button>
        <h3 class="lbl">${t('bk.title')}</h3>
        <p class="muted small">${t('bk.hint')}</p>
        <div class="row2"><button class="btn primary" id="st-export">⬇ ${t('bk.export')}</button><button class="btn ghost" id="st-import">⬆ ${t('bk.import')}</button></div>
        <input type="file" id="st-impfile" accept=".json,application/json,text/plain" hidden>
        <div id="st-bk" aria-live="polite"></div>`)}
      ${sheetSrc('about', t('about'), `<div class="center-col">${obi(72)}<p class="muted small">${t('version', { v: VERSION })}</p><p class="muted small">${t('appTagline')}</p><p class="muted small">${t('real.credits')}</p><div class="maker"><img src="img/obisoft.webp" width="150" height="123" alt="${esc(t('makerAlt'))}" loading="lazy" decoding="async"><p class="small">${t('maker')}</p></div></div><button class="btn danger" id="st-reset">${t('ui.borrarAjustes')}</button>`)}`;
    const re = () => keepSheet(() => VIEWS.settings());
    $('#st-back').onclick = () => go('scales');
    bindRadios($('#st-lang'), '[data-v]', (b) => { S.lang = b.dataset.v; save(); apply(); renderChrome(); re(); });
    bindRadios($('#st-not'), '[data-v]', (b) => { S.notation = b.dataset.v; save(); apply(); re(); });
    bindRadios($('#st-hand'), '[data-v]', (b) => { S.lefty = b.dataset.v === 'left'; save(); re(); live(S.lefty ? t('leftHanded') : t('rightHanded')); });
    $('#st-lowtop').onchange = (e) => { S.lowTop = e.target.checked; save(); prev(); };
    $('#st-a4').onchange = (e) => { S.a4 = +e.target.value; save(); apply(); re(); };
    $('#st-tips').onchange = (e) => { S.tips = e.target.checked; save(); re(); };
    // Qué mostrar (0.2.4.14)
    $$('[data-show-tab]', view).forEach((x) => x.onchange = (e) => {
      const id = x.dataset.showTab; let H = (S.hiddenTabs || []).filter((y) => y !== id);
      if (!e.target.checked) H.push(id);
      if (H.length >= TABS.length) { e.target.checked = true; toast(t('showset.keepOne')); return; }
      S.hiddenTabs = H; save(); renderChrome(); re();
    });
    $$('[data-show-tips]', view).forEach((x) => x.onchange = (e) => { S.tips = e.target.checked; save(); re(); });
    // guía de primer uso: al encenderla vuelve a aparecer en cada sección
    $$('[data-show-guide]', view).forEach((x) => x.onchange = (e) => { guideReset(e.target.checked); toast(e.target.checked ? t('g.on') : t('g.off')); });
    $$('[data-show-el]', view).forEach((x) => x.onchange = (e) => { S.show[x.dataset.showEl] = e.target.checked; save(); re(); });
    if ($('#st-real')) {
      const st = A.Real.progress(); const box = $('#st-rs');
      if (S.realSound && st.want.length && st.ready.length === st.want.length) { box.classList.add('done'); box.querySelector('i').style.width = '100%'; box.querySelector('span').textContent = t('real.ready'); }
      $('#st-real').onchange = (e) => { S.realSound = !e.target.checked; $('#st-realg').hidden = !S.realSound; box.hidden = !S.realSound; if (S.realSound) { box.classList.remove('done'); box.querySelector('i').style.width = '0%'; box.querySelector('span').textContent = t('real.loading', { inst: realName(realIds()[0]), p: 0 }); } save(); realSync(); };
      bindRadios($('#st-realg'), '[data-v]', (b) => { S.realGuitar = b.dataset.v; $$('#st-realg [data-v]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); save(); realSync(); A.playMidi(52, { dur: 1.2 }); });
    }
    $('#st-wakeon').onchange = (e) => { S.wake = e.target.checked ? 'active' : 'off'; save(); Wake.update(); re(); };
    const wa = $('#st-wakeall'); if (wa) wa.onchange = (e) => { S.wake = e.target.checked ? 'always' : 'active'; save(); Wake.update(); };
    bindRadios($('#st-enh'), '[data-v]', (b) => { S.enh = b.dataset.v; save(); apply(); re(); });
    bindRadios($('#st-minf'), '[data-v]', (b) => { S.minFmt = b.dataset.v; save(); apply(); re(); });
    $('#st-lat').oninput = (e) => { S.latency = +e.target.value; save(); apply(); $('#st-latv').textContent = `${S.latency} ms`; e.target.setAttribute('aria-valuetext', `${S.latency} ms`); };
    $('#st-lat').onchange = () => re();
    // Vista previa en vivo: usa las variables CSS del tema activo (--bg, --surface, --ink, --acc, --ok, --bad, --focus)
    // "Simular" recorre estados sin tocar el estado real de la app.
    let sim = 0;
    const prev = () => {
      const tun = tuning(); const rootPc = M.mod12(Math.min(...tun));
      const marks = [];
      tun.forEach((o, i) => { for (let f = 3; f <= 7; f++) { const pc = M.mod12(o + f); if (pc === rootPc || pc === M.mod12(rootPc + 7)) marks.push({ s: i + 1, f, kind: pc === rootPc ? 'root' : 'note', label: M.show(M.nameOf(o + f)) }); } });
      const states = [{ c: 0, k: 'ok', txt: `✓ ${t('inTune', { note: M.show('A') })}` }, { c: 18, k: 'hi', txt: `▼ ${t('tooHigh')}` }, { c: -24, k: 'lo', txt: `▲ ${t('tooLow')}` }];
      const stt = states[sim % 3];
      const ansOk = sim % 2 === 0;
      $('#st-lp').innerHTML = `
        <p class="lp-cap">${t('ui.vistaPrevia')} · ${esc(t(`themes.${S.theme}`))}</p>
        <div class="lp-row"><span class="tag fast">${t('ui.excelente2')}</span><span class="tag slow">${t('ui.buena')}</span><span class="tag fail">${t('ui.aRepasar')}</span></div>
        <div class="lp-row"><button class="btn primary small" tabindex="-1">${t('ui.primario')}</button><button class="btn ghost small" tabindex="-1">${t('ui.secundario')}</button><button class="btn small lp-focus" tabindex="-1">${t('ui.foco')}</button></div>
        <div class="lp-row lp-ans"><button class="root-btn ${ansOk ? 'good' : ''}" tabindex="-1">${M.show('E')}</button><button class="root-btn ${ansOk ? '' : 'bad'}" tabindex="-1">${M.show('F')}</button><button class="root-btn ${ansOk ? '' : 'good'}" tabindex="-1">${M.show('G')}</button><span class="feedback ${ansOk ? 'ok' : 'ko'}">${ansOk ? `✓ ${t('ui.excelente')}` : t('ui.casiEraSol')}</span></div>
        <div class="lp-grid">
          <div class="lp-neck">${M.fretboard({ tuning: tun, from: 3, to: 7, marks, wood: S.wood, names: true, flatNames: flatTuning(), lefty: S.lefty, lowTop: S.lowTop, aria: `${t('ui.mastil')} · ${nStrings()} ${t('strings').toLowerCase()} · ${S.lefty ? t('leftHanded') : t('rightHanded')}` }).svg}</div>
          <div class="lp-tuner ${stt.k}"><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M10 64 A50 50 0 0 1 110 64" class="lp-arc"/><path d="M52 16 A50 50 0 0 1 68 16" class="lp-zone"/><line x1="60" y1="64" x2="60" y2="20" class="lp-needle" style="transform: rotate(${stt.c * 1.6}deg)"/><circle cx="60" cy="64" r="4" class="lp-hub"/></svg><small>${esc(stt.txt)}</small></div>
        </div>
        <button class="btn ghost small" id="st-sim">🔁 ${t('ui.simularEstados')}</button>`;
      $('#st-sim').onclick = () => { sim++; prev(); $('#st-sim').focus(); };
    };
    prev();
    bindRadios($('.theme-grid', view), '[data-theme-pick]', (b) => { S.theme = b.dataset.themePick; save(); apply(); $$('[data-theme-pick]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); $('#st-thname').textContent = t(`themes.${S.theme}`); prev(); live(t(`themes.${S.theme}`)); });
    bindRadios($('.wood-grid', view), '[data-wood]', (b) => { S.wood = b.dataset.wood; save(); $$('[data-wood]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); $('#st-wdname').textContent = t(`woods.${S.wood}`); prev(); live(t(`woods.${S.wood}`)); });
    $('#st-frets').onchange = (e) => { S.frets = +e.target.value; save(); re(); };
    $('#st-text').oninput = (e) => { S.textScale = +e.target.value; save(); apply(); $('#st-ts').textContent = `${Math.round(S.textScale * 100)}%`; e.target.setAttribute('aria-valuetext', `${Math.round(S.textScale * 100)}%`); };
    $('#st-calm').onchange = (e) => { S.calm = e.target.checked; save(); apply(); };
    bindInstrument(view, () => VIEWS.settings());
    // confirmación explícita: hay que marcar la casilla antes de poder borrar
    const confirmDanger = (title, body, okLabel, onOk) => {
      const m = modal(`<h2>${esc(title)}</h2><p>${esc(body)}</p>
        <label class="field check"><input type="checkbox" data-sure><span>${t('ui.entiendoQueNoSePuede')}</span></label>
        <div class="row2"><button class="btn ghost" data-no data-autofocus>${t('cancel')}</button><button class="btn danger" data-ok disabled>${esc(okLabel)}</button></div>`, { label: title });
      const ok = m.el.querySelector('[data-ok]');
      m.el.querySelector('[data-sure]').onchange = (e) => { ok.disabled = !e.target.checked; };
      m.el.querySelector('[data-no]').onclick = () => m.close();
      ok.onclick = () => { if (ok.disabled) return; m.close(); onOk(); };
    };
    $('#st-prreset').onclick = () => confirmDanger(t('ui.borrarEstadisticasDePractica2'), t('ui.seBorranRachasPrecisionHistorial'), t('ui.siBorrarEstadisticas'), () => { const fresh = JSON.parse(JSON.stringify(DEF.pr)); const keep = (a, b, ks) => ks.forEach((k) => { if (b[k] !== undefined) a[k] = b[k]; });
      keep(fresh, S.pr, ['tab', 'im', 'ir', 'is', 'idir']); keep(fresh.iq, S.pr.iq, ['mode', 'set', 'dir', 'weak']); keep(fresh.ear, S.pr.ear, ['diff', 'ref', 'sF', 'sT', 'fF', 'fT', 'nat', 'oct', 'weak']); keep(fresh.rd, S.pr.rd, ['hideStr', 'hideFret', 'zone', 'len', 'weak', 'mode']); keep(fresh, S.pr, ['tap']);
      S.pr = fresh; save(); saveStatsNow(); toast(t('ui.estadisticasYMapaDeDebilidades')); re(); });
    $('#st-reset').onclick = () => confirmDanger(t('ui.borrarTodosLosAjustes'), t('ui.vuelvenALosValoresDe'), t('ui.siBorrarTodo'), () => { try { localStorage.removeItem(KEY); localStorage.removeItem(KEY_ST); } catch (e) { /* nada */ } location.reload(); });
    /* 2.4.3: respaldo de datos (ajustes + estadísticas + favoritos) a un archivo o texto */
    const bkText = () => { saveStatsNow(); save(); let st = {}; let stats = {}; try { st = JSON.parse(localStorage.getItem(KEY) || '{}'); stats = JSON.parse(localStorage.getItem(KEY_ST) || '{}'); } catch (e) { /* nada */ } return JSON.stringify({ app: 'OBI', format: 1, version: VERSION, date: new Date().toISOString(), state: st, stats }); };
    const bkBox = $('#st-bk');
    const copyTxt = async (txt) => { try { await navigator.clipboard.writeText(txt); return true; } catch (e) { const ta = $('#bk-ta'); if (ta) { ta.select(); try { return document.execCommand('copy'); } catch (er) { return false; } } return false; } };
    if ($('#st-export')) $('#st-export').onclick = async () => {
      const txt = bkText(); const name = `OBI-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
      if (window.OBI_SHARE && window.OBI_SHARE.shareFile) await window.OBI_SHARE.shareFile(name, txt, t('bk.title'));
      bkBox.innerHTML = `<p class="small">${t('bk.copyHint')}</p><textarea id="bk-ta" class="bk-ta" readonly rows="4">${esc(txt)}</textarea><button class="btn ghost small" id="bk-copy">📋 ${t('bk.copy')}</button>`;
      $('#bk-copy').onclick = async () => toast(await copyTxt(txt) ? t('bk.copied') : t('bk.copyFail'));
      if (await copyTxt(txt)) toast(t('bk.copied'));
    };
    const restore = (raw) => {
      let d = null; try { d = JSON.parse(String(raw).trim()); } catch (e) { /* nada */ }
      if (!d || d.app !== 'OBI' || typeof d.state !== 'object') { toast(t('bk.invalid')); return; }
      confirmDanger(t('bk.confirmTitle'), t('bk.confirmBody', { v: d.version || '?', d: String(d.date || '').slice(0, 10) }), t('bk.confirmOk'), () => {
        try { localStorage.setItem(KEY, JSON.stringify(d.state)); localStorage.setItem(KEY_ST, JSON.stringify(d.stats || {})); } catch (e) { toast(t('bk.invalid')); return; }
        location.reload();
      });
    };
    if ($('#st-import')) $('#st-import').onclick = () => {
      bkBox.innerHTML = `<p class="small">${t('bk.importHint')}</p><textarea id="bk-in" class="bk-ta" rows="4" placeholder='{"app":"OBI",…}'></textarea><div class="row2"><button class="btn ghost small" id="bk-file">📂 ${t('bk.file')}</button><button class="btn primary small" id="bk-go">${t('bk.restore')}</button></div>`;
      $('#bk-file').onclick = () => $('#st-impfile').click();
      $('#bk-go').onclick = () => restore($('#bk-in').value);
    };
    if ($('#st-impfile')) $('#st-impfile').onchange = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => restore(r.result); r.readAsText(f); e.target.value = ''; };
  };

  /* =========================== Bienvenida (asistente de 3 pasos) =========================== */
  function onboarding() {
    let step = 0;
    const draw = (m) => {
      const dots = `<div class="steps" aria-label="${t('ui.paso')} ${step + 1} / 3">${[0, 1, 2].map((i) => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}"></i>`).join('')}</div>`;
      let body = '';
      if (step === 0) body = `${obi(96)}<h2>${t('welcome')}</h2><p>${t('welcomeTxt')}</p><h3 class="lbl">${t('chooseLang')}</h3>
        <div class="lang-pick" role="radiogroup" aria-label="${t('chooseLang')}"><button role="radio" aria-checked="${S.lang === 'es'}" class="lang-btn ${S.lang === 'es' ? 'on' : ''}" data-lang="es" lang="es"><b>Español</b><small>ES</small></button><button role="radio" aria-checked="${S.lang === 'en'}" class="lang-btn ${S.lang === 'en' ? 'on' : ''}" data-lang="en" lang="en"><b>English</b><small>EN</small></button></div>`;
      if (step === 1) body = `${obi(72)}<h2>${t('chooseNotation')}</h2>${seg([['us', t('notationUs')], ['lat', t('notationLat')]], S.notation, t('chooseNotation'))}`;
      if (step === 2) body = `${obi(72)}<h2>${t('hand')}</h2><div class="hand-seg">${seg([['right', `✋ ${t('rightHanded')}`], ['left', `🤚 ${t('leftHanded')}`]], S.lefty ? 'left' : 'right', t('hand'))}</div><p class="muted small">${t('leftyHelp')}</p>`;
      m.el.querySelector('.onb').innerHTML = `${dots}${body}
        <div class="onb-nav">${step ? `<button class="btn ghost" data-back>← ${t('back')}</button>` : ''}<button class="btn primary big" data-next>${step < 2 ? t('ui.siguiente') : t('start')}</button></div><p class="muted small">${t('changeLater')}</p>`;
      const lp = m.el.querySelector('.lang-pick');
      if (lp) bindRadios(lp, '[data-lang]', (b) => { S.lang = b.dataset.lang; apply(); draw(m); m.el.querySelector(`[data-lang="${S.lang}"]`).focus(); });
      if (step === 1) bindRadios(m.el.querySelector('.seg'), '[data-v]', (b) => { S.notation = b.dataset.v; apply(); draw(m); m.el.querySelector(`.seg [data-v="${S.notation}"]`).focus(); });
      if (step === 2) bindRadios(m.el.querySelector('.hand-seg .seg'), '[data-v]', (b) => { S.lefty = b.dataset.v === 'left'; draw(m); m.el.querySelector(`.hand-seg [data-v="${b.dataset.v}"]`).focus(); });
      const bk = m.el.querySelector('[data-back]'); if (bk) bk.onclick = () => { step--; draw(m); };
      m.el.querySelector('[data-next]').onclick = () => { if (step < 2) { step++; draw(m); m.el.querySelector('[data-next]').focus(); } else { S.onboarded = true; save(); m.close(); render(); } };
    };
    const m = modal('<div class="onb"></div>', { label: 'OBI', cls: 'onb-modal' });
    m.el.querySelector('.modal-x').remove();
    draw(m);
  }

  /* ---------- 2.4.4: sonido realista ----------
     Guitarra: nailon o eléctrica limpia. Con nailon, las notas bajo Mi2 (cuerdas 7 y 8, afinaciones graves) usan la eléctrica limpia. */
  const realIds = () => { if (S.inst === 'bass') return ['bass']; if (S.realGuitar === 'clean') return ['clean']; return Math.min(...tuning()) < 40 ? ['nylon', 'clean'] : ['nylon']; };
  A.route = (m) => (S.inst === 'bass' ? 'bass' : S.realGuitar === 'clean' || m < 40 ? 'clean' : 'nylon');
  let realKey = '';
  const realSync = () => { const k = S.realSound ? realIds().join(',') : 'off'; if (k === realKey) return; realKey = k; A.Real.configure({ on: !!S.realSound, ids: realIds() }); };
  window.OBI_REAL_SYNC = () => setTimeout(realSync, 0);
  const realName = (id) => t(`real.inst.${id}`);
  const realBar = document.createElement('div');
  realBar.className = 'rs-top'; realBar.hidden = true; realBar.setAttribute('role', 'progressbar'); realBar.setAttribute('aria-valuemin', '0'); realBar.setAttribute('aria-valuemax', '100');
  realBar.innerHTML = '<i></i><span></span>';
  document.body.appendChild(realBar);
  A.Real.subscribe((e) => {
    const pct = Math.round((e.p || 0) * 100);
    const txt = e.phase === 'error' ? t('real.error') : e.phase === 'done' || e.phase === 'idle' ? t('real.ready') : t('real.loading', { inst: realName(e.id), p: pct });
    const inSheet = $('#st-rs');
    if (inSheet) { inSheet.hidden = false; inSheet.querySelector('i').style.width = `${e.phase === 'idle' || e.phase === 'done' ? 100 : pct}%`; inSheet.querySelector('span').textContent = txt; inSheet.classList.toggle('done', e.phase === 'done' || e.phase === 'idle'); inSheet.setAttribute('aria-valuenow', e.phase === 'idle' ? 100 : pct); }
    const busy = e.phase === 'load' || e.phase === 'decode';
    realBar.hidden = !busy || !!inSheet;
    if (busy) { realBar.querySelector('i').style.width = `${pct}%`; realBar.querySelector('span').textContent = txt; realBar.setAttribute('aria-valuenow', pct); }
    if (e.phase === 'error') toast(t('real.error'));
  });

  /* =========================== Arranque =========================== */
  apply();
  setTimeout(realSync, 600); // si estaba activado, se carga en segundo plano; mientras tanto suena el sintetizado
  const startTab = (location.hash || '').slice(1);
  if (TABS.includes(startTab) || startTab === 'settings') S.tab = startTab;
  history.replaceState({ tab: S.tab }, '', `#${S.tab}`);
  render();
  if (!S.onboarded) onboarding();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (A.Metro.running || A.Seq.playing || A.droneOn)) { teardown(); render(); }
    Wake.update();
  });
  window.addEventListener('pointerdown', () => { if (S.wake === 'always') Wake.update(); }, { passive: true, once: true });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor?.isNativePlatform?.()) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    let shown = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!shown) { shown = true; toast(t('updated')); } });
  }
  window.OBI = { S, go, searchScales, applyMetro, parseSig, LESSONS, baseTuning };
})();

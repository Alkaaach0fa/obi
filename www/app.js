(function () {
'use strict';
const D = window.TOGA_DATA;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DAY = 86400000;
const today = () => new Date().toISOString().slice(0, 10);

// ---------- Estado persistente ----------
const KEY = 'toga.v1';
const DEFAULT = {
  onboarded: false, uni: '', sem: 1, name: '',
  xp: 0, week: { start: '', xp: 0 }, streak: 0, lastDay: '', hearts: 5, heartsAt: 0,
  seen: {}, // exId -> {box, due, ok, n}
  units: {}, // unitId -> completed lessons
  exams: [], // {id, name, date}
  cedulas: {}, // cedulaId -> [notas]
  a11y: { scale: 1, font: 'system', spacing: 'normal', theme: 'auto', motion: 'auto', focus: false, noHearts: false, lessonLen: 6, timer: true, autoRead: false, haptics: true, rate: 1 }
};
let mem = null;
function load() {
  try { const r = localStorage.getItem(KEY); if (r) { const s = JSON.parse(r); return Object.assign({}, DEFAULT, s, { a11y: Object.assign({}, DEFAULT.a11y, s.a11y || {}) }); } } catch (e) {}
  return mem || JSON.parse(JSON.stringify(DEFAULT));
}
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { mem = S; } }

// ---------- Índices ----------
const UNITS = []; const EX = {};
D.YEARS.forEach(y => y.units.forEach(u => { u.year = y.n; UNITS.push(u); u.ex.forEach(e => { e.unit = u.id; EX[e.id] = e; }); }));
const unitById = id => UNITS.find(u => u.id === id);

// ---------- Accesibilidad: aplicar preferencias ----------
const mqDark = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function applyA11y() {
  const a = S.a11y, h = document.documentElement;
  const theme = a.theme === 'auto' ? (mqDark && mqDark.matches ? 'dark' : 'light') : a.theme;
  h.dataset.theme = theme; h.dataset.font = a.font; h.dataset.spacing = a.spacing;
  h.dataset.motion = a.motion === 'reduce' ? 'reduce' : 'auto';
  h.style.setProperty('--scale', a.scale);
  if (a.scale >= 1.3) h.dataset.big = '1'; else delete h.dataset.big;
  document.body.classList.toggle('focus', !!a.focus);
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = theme === 'light' ? '#14213D' : '#000000';
}
if (mqDark && mqDark.addEventListener) mqDark.addEventListener('change', applyA11y);

function announce(msg, assertive) { const el = $(assertive ? '#alert' : '#live'); el.textContent = ''; setTimeout(() => { el.textContent = msg; }, 60); }
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
function buzz(ms) { if (S.a11y.haptics && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

// Lectura en voz alta: plugin nativo en Android (Capacitor) o Web Speech en navegador
const TTS = {
  native() { return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.TextToSpeech; },
  available() { return !!(this.native() || ('speechSynthesis' in window)); },
  speak(text) {
    text = String(text).replace(/\[\[(.+?)\]\]/g, '$1').replace(/art\./gi, 'artículo').replace(/inc\./gi, 'inciso').replace(/\bCC\b/g, 'Código Civil').replace(/\bCPC\b/g, 'Código de Procedimiento Civil').replace(/\bCPP\b/g, 'Código Procesal Penal').replace(/\bCPR\b/g, 'Constitución').replace(/\bCP\b/g, 'Código Penal');
    const n = this.native();
    if (n) { n.stop().catch(() => {}); n.speak({ text, lang: 'es-CL', rate: S.a11y.rate, category: 'playback' }).catch(() => toast('No se pudo leer en voz alta en este dispositivo')); return; }
    if ('speechSynthesis' in window) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'es-CL'; u.rate = S.a11y.rate; speechSynthesis.speak(u); }
  },
  stop() { const n = this.native(); if (n) n.stop().catch(() => {}); else if ('speechSynthesis' in window) speechSynthesis.cancel(); }
};

// ---------- Íconos (decorativos, aria-hidden) ----------
const I = {
  ruta: '<path d="M12 3v4m0 4v2m0 4v4M6 7h12M6 17h12" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  cod: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z M8 20a3 3 0 0 1 0-6h10" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linejoin="round"/>',
  rep: '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  com: '<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  per: '<circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M4 21a8 8 0 0 1 16 0" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  spk: '<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
  fire: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#B4531A"/>',
  bal: '<path d="M12 3v17M5 20h14M4 7h16M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
  heart: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#B42828"/>',
  gear: '<circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
};
const ic = (n, label) => `<svg viewBox="0 0 24 24" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true" focusable="false"'}>${I[n]}</svg>`;
const MASCOT = '<svg class="mascot" viewBox="0 0 90 100" aria-hidden="true" focusable="false"><rect x="12" y="20" width="62" height="34" rx="12" fill="#7A4A2A"/><rect x="36" y="54" width="14" height="40" rx="6" fill="#A0673E"/><rect x="8" y="16" width="10" height="42" rx="5" fill="#5C3620"/><rect x="68" y="16" width="10" height="42" rx="5" fill="#5C3620"/><circle cx="34" cy="36" r="6" fill="#fff"/><circle cx="54" cy="36" r="6" fill="#fff"/><circle cx="35" cy="37" r="3" fill="#111"/><circle cx="55" cy="37" r="3" fill="#111"/><path d="M38 46 q6 5 12 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';

// ---------- Progreso, racha, oportunidades ----------
function regenHearts() {
  if (S.hearts >= 5) { S.heartsAt = 0; return; }
  const now = Date.now(); if (!S.heartsAt) S.heartsAt = now;
  const gained = Math.floor((now - S.heartsAt) / (4 * 3600000));
  if (gained > 0) { S.hearts = Math.min(5, S.hearts + gained); S.heartsAt = S.hearts >= 5 ? 0 : S.heartsAt + gained * 4 * 3600000; save(); }
}
function weekStart() { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return d.toISOString().slice(0, 10); }
function addXP(n) { S.xp += n; const ws = weekStart(); if (S.week.start !== ws) S.week = { start: ws, xp: 0 }; S.week.xp += n; }
function touchStreak() {
  const t = today(); if (S.lastDay === t) return;
  const y = new Date(Date.now() - DAY).toISOString().slice(0, 10);
  S.streak = S.lastDay === y ? S.streak + 1 : 1; S.lastDay = t;
}
function liveStreak() { const y = new Date(Date.now() - DAY).toISOString().slice(0, 10); return (S.lastDay === today() || S.lastDay === y) ? S.streak : 0; }
function league() { const x = S.week.start === weekStart() ? S.week.xp : 0; if (x >= 800) return { n: 'Corte Suprema', x, next: null }; if (x >= 300) return { n: 'Corte de Apelaciones', x, next: 800 }; return { n: 'Juzgado de Letras', x, next: 300 }; }
const BOX = [0, 1, 3, 7, 16, 35];
function mark(id, ok) {
  const r = S.seen[id] || { box: 0, due: 0, ok: 0, n: 0 };
  r.n++; if (ok) { r.ok++; r.box = Math.min(5, r.box + 1); } else r.box = 0;
  r.due = Date.now() + BOX[r.box] * DAY; S.seen[id] = r;
}
function unitMastery(u) { const t = u.ex.length; let m = 0; u.ex.forEach(e => { const r = S.seen[e.id]; if (r && r.box >= 2) m++; else if (r && r.box === 1) m += .5; }); return m / t; }
function areaMastery(area) { const us = UNITS.filter(u => u.area === area); if (!us.length) return 0; return us.reduce((a, u) => a + unitMastery(u), 0) / us.length; }
function dueItems() { const now = Date.now(); return Object.keys(S.seen).filter(id => EX[id] && S.seen[id].due <= now); }

// ---------- Router ----------
let LES = null; // lección en curso
function go(h) { location.hash = h; }
function route() {
  TTS.stop(); regenHearts(); applyA11y();
  const h = location.hash.slice(1) || '/';
  if (!S.onboarded && !h.startsWith('/bienvenida') && !h.startsWith('/ajustes')) { go('/bienvenida'); return; }
  const parts = h.split('/').filter(Boolean);
  const inLesson = parts[0] === 'leccion';
  $('#tabs').hidden = inLesson || parts[0] === 'bienvenida';
  $('#app').style.paddingBottom = $('#tabs').hidden ? '0' : '';
  if (!inLesson && LES) LES = null;
  const views = { '': home, codigos: codes, repaso: review, comision: comision, perfil: profile, ajustes: settings, bienvenida: onboarding, leccion: lessonRoute };
  (views[parts[0] || ''] || home)(parts.slice(1));
  renderTabs(parts[0] || '');
  if (!inLesson) { const h1 = $('main h1'); if (h1) document.title = h1.textContent + ' · Toga'; }
  $('#main').focus({ preventScroll: true }); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

function renderTabs(cur) {
  const tabs = [['', 'Ruta', 'ruta'], ['codigos', 'Códigos', 'cod'], ['repaso', 'Repaso', 'rep'], ['comision', 'Comisión', 'com'], ['perfil', 'Perfil', 'per']];
  $('#tabs').innerHTML = '<ul>' + tabs.map(([k, l, i]) => `<li><a href="#/${k}" ${cur === k || (cur === 'ajustes' && k === 'perfil') ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span><span class="tabdot" aria-hidden="true"></span></a></li>`).join('') + '</ul>';
}
function topbar() {
  const due = dueItems().length;
  const hearts = S.a11y.noHearts ? '' : `<div class="stat hide-focus">${ic('heart')}<span>${S.hearts}<span class="sr-only"> oportunidades</span></span></div>`;
  $('#topwrap').innerHTML = `<header class="top"><div class="stat hide-focus" title="Racha">${ic('fire')}<span>${liveStreak()}<span class="sr-only"> días de racha</span></span></div>
   <div class="stat hide-focus" style="color:var(--gold-ink)">${ic('bal')}<span>${S.xp.toLocaleString('es-CL')}<span class="sr-only"> puntos</span></span></div>${hearts}
   <span style="flex:1"></span>${due ? `<a class="pill" href="#/repaso">${due} por repasar</a>` : ''}
   <a class="iconbtn" href="#/ajustes" aria-label="Ajustes de accesibilidad y lectura">${ic('gear')}</a></header>`;
}
function clearTop() { $('#topwrap').innerHTML = ''; }

// ---------- Onboarding ----------
function onboarding(p) {
  clearTop();
  const step = p[0] || '1';
  const m = $('#main');
  if (step === '1') {
    m.innerHTML = `<div style="text-align:center;padding-top:24px">${MASCOT}</div>
     <h1 style="text-align:center">Bienvenido a Toga</h1>
     <p class="mut" style="text-align:center">Derecho chileno en lecciones cortas: desde Introducción al Derecho hasta el examen de grado.</p>
     <h2>Primero, ¿cómo prefieres leer?</h2>
     <p class="small mut">Puedes cambiar todo esto después en Ajustes.</p>
     ${a11yQuick()}
     <div style="margin-top:20px"><a class="btn pri" href="#/bienvenida/2">Continuar</a></div>`;
    bindA11yQuick();
  } else {
    m.innerHTML = `<h1>¿En qué vas de la carrera?</h1>
     <p class="mut">Ordenamos la ruta según tu avance. Todas las unidades quedan disponibles igual.</p>
     <form id="ob" novalidate>
      <label class="f" for="ob-uni">Universidad</label>
      <select id="ob-uni" required>${D.UNIVERSITIES.map(u => `<option ${S.uni === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>
      <fieldset style="margin-top:14px"><legend>Año que cursas</legend><div class="seg">
       ${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="sem" value="${n}" ${Math.ceil(S.sem / 2) === n ? 'checked' : ''}><span>${n}º año</span></label>`).join('')}
       <label><input type="radio" name="sem" value="6" ${S.sem > 10 ? 'checked' : ''}><span>Egresado/a</span></label></div></fieldset>
      <button class="btn pri" type="submit" style="margin-top:16px">Empezar</button>
     </form>`;
    $('#ob').addEventListener('submit', e => {
      e.preventDefault();
      S.uni = $('#ob-uni').value; const v = +((document.querySelector('input[name=sem]:checked') || {}).value || 1);
      S.sem = v === 6 ? 11 : v * 2 - 1; S.onboarded = true; save();
      go(v >= 5 ? '/comision' : '/'); toast('¡Listo! Tu ruta está preparada.');
    });
  }
}
function a11yQuick() {
  const a = S.a11y;
  return `<fieldset><legend>Tamaño del texto</legend><div class="seg">
     ${[[1, 'Normal'], [1.2, 'Grande'], [1.45, 'Muy grande']].map(([v, l]) => `<label><input type="radio" name="q-scale" value="${v}" ${a.scale == v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
   <fieldset><legend>Tipografía</legend><div class="seg">
     ${[['system', 'Estándar'], ['atkinson', 'Alta legibilidad'], ['dyslexic', 'Para dislexia']].map(([v, l]) => `<label><input type="radio" name="q-font" value="${v}" ${a.font === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
   <fieldset><legend>Colores</legend><div class="seg">
     ${[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Oscuro'], ['contrast', 'Alto contraste']].map(([v, l]) => `<label><input type="radio" name="q-theme" value="${v}" ${a.theme === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
   <div class="card"><label class="switch"><span><b>Modo enfoque</b><br><span class="small mut">Lecciones más cortas, sin puntos ni racha a la vista, sin oportunidades y sin cronómetros. Pensado para TDAH y para días de cansancio.</span></span><input type="checkbox" id="q-focus" ${a.focus ? 'checked' : ''}></label></div>`;
}
function bindA11yQuick() {
  document.querySelectorAll('input[name=q-scale]').forEach(i => i.addEventListener('change', () => { S.a11y.scale = +i.value; save(); applyA11y(); }));
  document.querySelectorAll('input[name=q-font]').forEach(i => i.addEventListener('change', () => { S.a11y.font = i.value; save(); applyA11y(); }));
  document.querySelectorAll('input[name=q-theme]').forEach(i => i.addEventListener('change', () => { S.a11y.theme = i.value; save(); applyA11y(); }));
  const f = $('#q-focus'); if (f) f.addEventListener('change', () => setFocus(f.checked));
}
function setFocus(on) { S.a11y.focus = on; if (on) { S.a11y.lessonLen = 4; S.a11y.noHearts = true; S.a11y.timer = false; } else { S.a11y.lessonLen = 6; } save(); applyA11y(); announce(on ? 'Modo enfoque activado' : 'Modo enfoque desactivado'); }

// ---------- Inicio / Ruta ----------
function home() {
  topbar();
  const curYear = Math.min(4, Math.ceil(Math.min(S.sem, 10) / 2));
  const next = S.exams.filter(e => e.date >= today()).sort((a, b) => a.date.localeCompare(b.date))[0];
  let rec = UNITS.find(u => u.year >= Math.min(curYear, 4) && unitMastery(u) < .8) || UNITS.find(u => unitMastery(u) < .8) || UNITS[0];
  const m = $('#main');
  m.innerHTML = `<h1 class="sr-only">Ruta de aprendizaje</h1>
   ${next ? `<div class="card" style="border-color:var(--gold)"><b>${esc(next.name)}</b> <span class="mut">en ${daysTo(next.date)}</span><br><span class="small mut">Tu repaso prioriza esta materia.</span></div>` : ''}
   <div class="card" style="background:var(--brand);border-color:var(--brand);color:var(--on-brand);box-shadow:0 5px 0 var(--brand-d)">
    <div class="small" style="font-weight:800;letter-spacing:.05em">SIGUE AQUÍ · ${rec.year}º AÑO</div>
    <h2 style="margin:2px 0 2px;color:inherit">${esc(rec.title)}</h2>
    <div class="small">${esc(rec.sub)} · dominio ${Math.round(unitMastery(rec) * 100)}%</div>
    <button class="btn sec" style="margin-top:12px" data-start="${rec.id}">Empezar lección</button>
   </div>
   ${D.YEARS.map(y => `<section aria-labelledby="y${y.n}">
     <div class="year"><div class="k">${y.n}º AÑO</div><h2 id="y${y.n}" style="margin:0;color:#fff">${esc(y.title)}</h2></div>
     <ul class="path">${y.units.map(u => { const p = unitMastery(u); const st = p >= .8 ? 'done' : (S.units[u.id] ? '' : 'new');
       return `<li><button class="unit" data-start="${u.id}"><span class="node ${st}" aria-hidden="true">${p >= .8 ? '✓' : '§'}</span><span class="lbl"><b>${esc(u.title)}</b><span>${esc(u.sub)}</span><span>Dominio: ${Math.round(p * 100)}%${p >= .8 ? ' · completada' : ''}</span></span></button></li>`; }).join('')}</ul>
     <button class="control" data-control="${y.n}">${MASCOT.replace('class="mascot"', 'class="mascot" style="width:44px"')}<span><b>Control de ${y.n}º año</b><br><span class="small mut">Tipo certamen: mezcla todas las unidades, sin pistas.</span></span></button>
    </section>`).join('')}
   <section aria-labelledby="y5"><div class="year"><div class="k">5º AÑO</div><h2 id="y5" style="margin:0;color:#fff">Licenciatura</h2></div>
    <a class="control" href="#/comision" style="text-decoration:none"><span aria-hidden="true" style="font-size:1.8rem">🎓</span><span><b>Modo Comisión</b><br><span class="small mut">Simulador del examen de grado: Civil, Procesal y Constitucional.</span></span></a></section>
   <p class="small mut" style="margin-top:20px">Contenido basado en extractos de LeyChile (BCN). Verifica siempre la versión vigente.</p>`;
  m.querySelectorAll('[data-start]').forEach(b => b.addEventListener('click', () => startLesson({ unit: b.dataset.start })));
  m.querySelectorAll('[data-control]').forEach(b => b.addEventListener('click', () => startLesson({ year: +b.dataset.control })));
}
function daysTo(d) { const n = Math.round((new Date(d + 'T12:00') - new Date(today() + 'T12:00')) / DAY); return n === 0 ? 'hoy' : n === 1 ? '1 día' : n + ' días'; }

// ---------- Motor de lecciones ----------
function pickFor(pool, n) {
  const now = Date.now();
  const score = e => { const r = S.seen[e.id]; if (!r) return 1; if (r.due <= now) return 2 - r.box * .1; return .2 + Math.random() * .2; };
  return shuffle(pool).sort((a, b) => score(b) - score(a)).slice(0, n);
}
function startLesson(o) {
  if (!S.a11y.noHearts && S.hearts <= 0 && !o.review) {
    dialog('Sin oportunidades por ahora', '<p>Recuperas una oportunidad cada 4 horas, o una por cada respuesta correcta en Repaso. También puedes desactivar las oportunidades en Ajustes.</p>', [['Ir a Repaso', () => go('/repaso')], ['Cerrar', null]]);
    return;
  }
  const len = S.a11y.lessonLen;
  let items, title, kind = 'unit';
  if (o.unit) { const u = unitById(o.unit); items = pickFor(u.ex, Math.min(len, u.ex.length)); title = u.title; }
  else if (o.year) { const pool = D.YEARS.find(y => y.n === o.year).units.flatMap(u => u.ex); items = pickFor(pool, Math.min(len + 2, pool.length)); title = 'Control de ' + o.year + 'º año'; kind = 'control'; }
  else if (o.review) { items = o.items; title = 'Repaso'; kind = 'review'; }
  else if (o.ids) { items = o.ids.map(i => EX[i]); title = o.title; }
  if (!items || !items.length) { toast('No hay ejercicios para esto todavía'); return; }
  LES = { o, title, kind, items, i: 0, okN: 0, xp: 0, state: null };
  go('/leccion');
}
function lessonRoute() { if (!LES) { go('/'); return; } clearTop(); renderQ(); }

function qHeader(label, readText) {
  const L = LES; const pct = Math.round(L.i / L.items.length * 100);
  return `<div class="lesson-top">
    <button class="iconbtn" id="quit" aria-label="Salir de la lección">${ic('x')}</button>
    <div style="flex:1"><div class="bar" role="progressbar" aria-label="Avance de la lección" aria-valuemin="0" aria-valuemax="${L.items.length}" aria-valuenow="${L.i}" aria-valuetext="Pregunta ${L.i + 1} de ${L.items.length}"><i style="width:${pct}%"></i></div></div>
    ${S.a11y.noHearts || L.kind === 'control' ? '' : `<div class="stat hide-focus">${ic('heart')}<span>${S.hearts}<span class="sr-only"> oportunidades</span></span></div>`}
  </div>
  <div style="padding:0 16px"><p class="small mut" style="margin:4px 0 6px">Pregunta ${L.i + 1} de ${L.items.length} · ${esc(L.title)}</p>
  <div class="qhead"><span class="pill">${esc(label)}</span>${TTS.available() ? `<button class="iconbtn" id="read" aria-label="Escuchar la pregunta">${ic('spk')}</button>` : ''}</div></div>`;
}
const TYPE_LABEL = { fill: 'Completa el artículo', tf: 'Verdadero o falso, con fundamento', mc: 'Elige la respuesta', order: 'Ordena', classify: 'Clasifica' };

function renderQ() {
  const L = LES, e = L.items[L.i], m = $('#main');
  L.state = { e, done: false };
  let body = '', readText = '';
  const caso = e.caso ? `<div class="caso"><span class="sr-only">Caso: </span>${esc(e.caso)}</div>` : '';
  if (e.type === 'fill') {
    const parts = e.text.split(/\[\[(.+?)\]\]/); L.state.answers = []; L.state.fill = [];
    let html = '', bi = 0;
    parts.forEach((p, k) => { if (k % 2) { L.state.answers.push(p); L.state.fill.push(null); html += `<button class="blank empty" data-b="${bi}" aria-label="Espacio ${bi + 1}, vacío">______</button>`; bi++; } else html += esc(p); });
    L.state.bank = shuffle(L.state.answers.concat(e.bank || [])).map((w, k) => ({ w, k, used: false }));
    readText = e.prompt + '. ' + e.text.replace(/\[\[.+?\]\]/g, 'espacio en blanco');
    body = `<h1 style="font-size:1.25rem">${esc(e.prompt)}</h1><p class="small mut">${esc(e.ref.startsWith('CC') || e.ref.startsWith('CP') ? 'Fuente: ' + e.ref.replace(/^(\w+) /, '$1 art. ') : e.ref)}</p>
      <div class="card legal" id="fillbox">${html}</div>
      <p class="small mut" id="bank-h">Toca una palabra para ponerla en el siguiente espacio vacío. Toca un espacio lleno para quitarla.</p>
      <div class="bank" role="group" aria-labelledby="bank-h">${L.state.bank.map(b => `<button class="chip" data-w="${b.k}">${esc(b.w)}</button>`).join('')}</div>`;
  } else if (e.type === 'tf') {
    readText = 'Verdadero o falso. ' + e.statement;
    L.state.fundOrder = shuffle(e.fund.map((f, k) => ({ f, k })));
    body = `<h1 style="font-size:1.25rem;line-height:1.4">“${esc(e.statement)}”</h1>
      <div role="radiogroup" aria-label="Tu respuesta" class="row" id="tfg">
       <button class="opt" role="radio" aria-checked="false" data-tf="1"><span class="mark" aria-hidden="true">V</span>Verdadero</button>
       <button class="opt" role="radio" aria-checked="false" data-tf="0"><span class="mark" aria-hidden="true">F</span>Falso</button></div>
      <h2 class="small" style="margin-top:10px" id="fund-h">¿Cuál es el fundamento?</h2>
      <div role="radiogroup" aria-labelledby="fund-h" id="fg">${L.state.fundOrder.map((f, k) => `<button class="opt" role="radio" aria-checked="false" data-f="${f.k}"><span class="mark" aria-hidden="true">${'ABC'[k]}</span>${esc(f.f)}</button>`).join('')}</div>`;
  } else if (e.type === 'mc') {
    readText = (e.caso ? 'Caso. ' + e.caso + '. ' : '') + e.q + '. Opciones: ' + e.opts.join('. ');
    L.state.order = shuffle(e.opts.map((o, k) => ({ o, k })));
    body = caso + `<h1 style="font-size:1.25rem;line-height:1.4" id="q-h">${esc(e.q)}</h1>
      <div role="radiogroup" aria-labelledby="q-h" id="mcg">${L.state.order.map((o, k) => `<button class="opt" role="radio" aria-checked="false" data-o="${o.k}"><span class="mark" aria-hidden="true">${'ABCD'[k]}</span>${esc(o.o)}</button>`).join('')}</div>`;
  } else if (e.type === 'order') {
    readText = e.q + '. Elementos: ' + e.items.join(', ');
    let o = shuffle(e.items.map((t, k) => ({ t, k }))); if (o.every((x, k) => x.k === k)) o.reverse();
    L.state.list = o;
    body = `<h1 style="font-size:1.25rem;line-height:1.4">${esc(e.q)}</h1><p class="small mut">Usa las flechas para subir o bajar cada elemento.</p><ol class="olist" id="ol" aria-label="Lista para ordenar"></ol>`;
  } else if (e.type === 'classify') {
    readText = e.q + '. ' + e.items.map(i => i.t).join('. ') + '. Categorías: ' + e.cats.join(', ');
    L.state.sel = e.items.map(() => null); L.state.ci = shuffle(e.items.map((it, k) => ({ it, k })));
    body = `<h1 style="font-size:1.25rem;line-height:1.4">${esc(e.q)}</h1>${L.state.ci.map(({ it, k }, n) => `<fieldset><legend>${esc(it.t)}</legend><div class="seg">${e.cats.map((c, ci) => `<label data-lab="${k}-${ci}"><input type="radio" name="cl${k}" value="${ci}" data-item="${k}"><span>${esc(c)}</span></label>`).join('')}</div></fieldset>`).join('')}`;
  }
  L.state.read = readText;
  m.innerHTML = qHeader(TYPE_LABEL[e.type] + (e.caso ? ' · Caso' : ''), readText) +
    `<div style="padding:8px 16px 16px">${body}</div><div class="foot" id="foot"><button class="btn pri" id="check" aria-disabled="true">Comprobar</button>${e.type === 'fill' && L.kind !== 'control' ? '<button class="btn ghost" id="hint" style="margin-top:6px">Ver una pista</button>' : ''}</div>`;
  document.title = `Pregunta ${L.i + 1} de ${L.items.length} · ${L.title} · Toga`;
  bindQ(e);
  const h = m.querySelector('h1'); if (h) { h.tabIndex = -1; setTimeout(() => h.focus(), 30); }
  if (S.a11y.autoRead) setTimeout(() => TTS.speak(readText), 300);
}
function canCheck() {
  const st = LES.state, e = st.e;
  if (e.type === 'fill') return st.fill.every(x => x !== null);
  if (e.type === 'tf') return st.tf != null && st.f != null;
  if (e.type === 'mc') return st.o != null;
  if (e.type === 'order') return true;
  if (e.type === 'classify') return st.sel.every(x => x !== null);
}
function refreshCheck() { const b = $('#check'); if (b && !LES.state.done) b.setAttribute('aria-disabled', canCheck() ? 'false' : 'true'); }
function bindQ(e) {
  const st = LES.state, m = $('#main');
  $('#quit').addEventListener('click', () => dialog('¿Salir de la lección?', '<p>Perderás el avance de esta lección. Lo que ya respondiste queda guardado en tu repaso.</p>', [['Seguir estudiando', null], ['Salir', () => { LES = null; go('/'); }]]));
  const rd = $('#read'); if (rd) rd.addEventListener('click', () => TTS.speak(st.read));
  if (e.type === 'fill') {
    const draw = () => {
      m.querySelectorAll('.blank').forEach((b, k) => { const v = st.fill[k]; b.textContent = v === null ? '______' : st.bank[v].w; b.classList.toggle('empty', v === null); b.setAttribute('aria-label', `Espacio ${k + 1}, ${v === null ? 'vacío' : st.bank[v].w + '. Toca para quitar'}`); });
      m.querySelectorAll('.chip').forEach(c => { const used = st.bank[+c.dataset.w].used; c.setAttribute('aria-disabled', used ? 'true' : 'false'); c.setAttribute('aria-label', used ? st.bank[+c.dataset.w].w + ', ya usada' : 'Agregar ' + st.bank[+c.dataset.w].w); });
      refreshCheck();
    };
    m.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => {
      if (st.done) return; const b = st.bank[+c.dataset.w]; if (b.used) return;
      const slot = st.fill.indexOf(null); if (slot < 0) return;
      st.fill[slot] = b.k; b.used = true; draw(); announce(`${b.w} en el espacio ${slot + 1}`);
    }));
    m.querySelectorAll('.blank').forEach(bl => bl.addEventListener('click', () => {
      if (st.done) return; const k = +bl.dataset.b; const v = st.fill[k]; if (v === null) return;
      st.bank[v].used = false; st.fill[k] = null; draw(); announce(`Espacio ${k + 1} vacío`);
    }));
    const hint = $('#hint'); if (hint) hint.addEventListener('click', () => { const k = st.fill.indexOf(null); if (k < 0) return; const ans = st.answers[k]; st.hinted = true; toast(`Pista: el espacio ${k + 1} empieza con “${ans[0].toUpperCase()}”`); announce(`Pista: el espacio ${k + 1} empieza con la letra ${ans[0]}`); });
  }
  const radios = (sel, key) => { const g = m.querySelectorAll(sel); g.forEach(b => b.addEventListener('click', () => { if (st.done) return; g.forEach(x => x.setAttribute('aria-checked', 'false')); b.setAttribute('aria-checked', 'true'); st[key] = +b.dataset[key]; refreshCheck(); })); radioKeys(g); };
  if (e.type === 'tf') { radios('#tfg [data-tf]', 'tf'); radios('#fg [data-f]', 'f'); }
  if (e.type === 'mc') radios('#mcg [data-o]', 'o');
  if (e.type === 'order') drawOrder();
  if (e.type === 'classify') m.querySelectorAll('input[data-item]').forEach(i => i.addEventListener('change', () => { if (st.done) return; st.sel[+i.dataset.item] = +i.value; refreshCheck(); }));
  refreshCheck();
  $('#check').addEventListener('click', () => { if (st.done) { next(); return; } if (!canCheck()) { announce('Completa tu respuesta antes de comprobar'); return; } grade(); });
}
function radioKeys(g) { // navegación con flechas en grupos role=radio
  g.forEach((b, k) => { b.tabIndex = k === 0 ? 0 : -1; b.addEventListener('keydown', ev => { let n = null; if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') n = (k + 1) % g.length; if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') n = (k - 1 + g.length) % g.length; if (n !== null) { ev.preventDefault(); g.forEach(x => x.tabIndex = -1); g[n].tabIndex = 0; g[n].focus(); g[n].click(); } }); });
}
function drawOrder(result) {
  const st = LES.state, ol = $('#ol'), n = st.list.length;
  ol.innerHTML = st.list.map((x, k) => `<li class="${result ? (x.k === k ? 'is-ok' : 'is-bad') : ''}"><span class="n" aria-hidden="true">${k + 1}</span><span class="t">${esc(x.t)}${result ? `<span class="sr-only">${x.k === k ? ', posición correcta' : ', posición incorrecta'}</span>` : ''}</span>
    ${result ? (x.k === k ? ic('ok', 'Correcto') : '') : `<button class="iconbtn" data-up="${k}" aria-label="Subir ${esc(x.t)}, está en la posición ${k + 1}" ${k === 0 ? 'aria-disabled="true"' : ''}>${ic('up')}</button><button class="iconbtn" data-dn="${k}" aria-label="Bajar ${esc(x.t)}, está en la posición ${k + 1}" ${k === n - 1 ? 'aria-disabled="true"' : ''}>${ic('down')}</button>`}</li>`).join('');
  if (result) return;
  const mv = (k, d, focusSel) => { const j = k + d; if (j < 0 || j >= n) return; [st.list[k], st.list[j]] = [st.list[j], st.list[k]]; drawOrder(); announce(`${st.list[j].t} ahora en la posición ${j + 1} de ${n}`); const f = ol.querySelector(`[data-${focusSel}="${j}"]`) || ol.querySelector(`[data-${focusSel === 'up' ? 'dn' : 'up'}="${j}"]`); if (f) f.focus(); };
  ol.querySelectorAll('[data-up]').forEach(b => b.addEventListener('click', () => mv(+b.dataset.up, -1, 'up')));
  ol.querySelectorAll('[data-dn]').forEach(b => b.addEventListener('click', () => mv(+b.dataset.dn, 1, 'dn')));
}
function grade() {
  const L = LES, st = L.state, e = st.e, m = $('#main'); st.done = true;
  let ok = false, detail = '';
  if (e.type === 'fill') {
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let all = true;
    m.querySelectorAll('.blank').forEach((b, k) => { const g = st.bank[st.fill[k]].w, good = norm(g) === norm(st.answers[k]); all = all && good; b.classList.add(good ? 'okb' : 'badb'); b.setAttribute('aria-label', `Espacio ${k + 1}: ${g}, ${good ? 'correcto' : 'incorrecto, era ' + st.answers[k]}`); if (!good) b.insertAdjacentHTML('afterend', `<span class="small" style="color:var(--ok-ink);font-weight:800"> (${esc(st.answers[k])})</span>`); });
    ok = all; detail = ok ? '' : 'Respuesta correcta: ' + st.answers.join(', ') + '.';
  } else if (e.type === 'tf') {
    const okTf = (st.tf === 1) === e.answer, okF = st.f === e.fundOk; ok = okTf && okF;
    m.querySelectorAll('#tfg [data-tf]').forEach(b => { const v = +b.dataset.tf === 1; if (v === e.answer) b.classList.add('is-ok'); else if (+b.dataset.tf === st.tf) b.classList.add('is-bad'); });
    m.querySelectorAll('#fg [data-f]').forEach(b => { if (+b.dataset.f === e.fundOk) b.classList.add('is-ok'); else if (+b.dataset.f === st.f) b.classList.add('is-bad'); });
    detail = `Es ${e.answer ? 'verdadero' : 'falso'}. ${okTf && !okF ? 'Acertaste la respuesta, pero el fundamento correcto es: ' + e.fund[e.fundOk] + '.' : ''}`;
    if (okTf && okF) { L.xp += 5; }
  } else if (e.type === 'mc') {
    ok = st.o === e.correct;
    m.querySelectorAll('#mcg [data-o]').forEach(b => { if (+b.dataset.o === e.correct) b.classList.add('is-ok'); else if (+b.dataset.o === st.o) b.classList.add('is-bad'); });
    detail = ok ? '' : 'Respuesta correcta: ' + e.opts[e.correct] + '.';
  } else if (e.type === 'order') {
    ok = st.list.every((x, k) => x.k === k); drawOrder(true);
    detail = ok ? '' : 'Orden correcto: ' + e.items.join(' → ') + '.';
  } else if (e.type === 'classify') {
    ok = e.items.every((it, k) => st.sel[k] === it.c);
    e.items.forEach((it, k) => { const lab = m.querySelector(`[data-lab="${k}-${it.c}"]`); lab.classList.add('is-ok'); if (st.sel[k] !== it.c) { const w = m.querySelector(`[data-lab="${k}-${st.sel[k]}"]`); if (w) w.classList.add('is-bad'); } });
    m.querySelectorAll('input[data-item]').forEach(i => i.disabled = true);
    detail = ok ? '' : 'Correcto: ' + e.items.map(it => it.t + ' → ' + e.cats[it.c]).join('; ') + '.';
  }
  m.querySelectorAll('.opt,.chip,.blank').forEach(b => b.setAttribute('aria-disabled', 'true'));
  if (e.type === 'tf' || e.type === 'mc') m.querySelectorAll('.opt').forEach(b => { const okB = b.classList.contains('is-ok'), badB = b.classList.contains('is-bad'); if (okB || badB) b.insertAdjacentHTML('beforeend', `<span class="sr-only">${okB ? ', respuesta correcta' : ', tu respuesta, incorrecta'}</span>`); });
  mark(e.id, ok && !st.hinted);
  if (ok) { L.okN++; L.xp += st.hinted ? 5 : 10; if (L.kind === 'review' && S.hearts < 5) S.hearts++; }
  else { buzz(120); if (!S.a11y.noHearts && L.kind === 'unit' && S.hearts > 0) { S.hearts--; if (!S.heartsAt) S.heartsAt = Date.now(); } }
  save();
  const cal = e.cal ? calendar(e.cal) : '';
  const foot = $('#foot'); foot.className = 'foot ' + (ok ? 'ok' : 'bad');
  foot.innerHTML = `<h2 id="fb-h" tabindex="-1">${ok ? ic('ok') + ' ¡Correcto!' : '✕ No es correcto'}</h2>
    ${detail ? `<p style="font-weight:700">${esc(detail)}</p>` : ''}<p class="small">${esc(e.explain)}</p>${cal}
    ${lcLink(e.ref)}
    <button class="btn ${ok ? 'pri' : 'brand'}" id="check">Continuar</button>`;
  announce((ok ? 'Correcto. ' : 'Incorrecto. ') + detail + ' ' + e.explain, true);
  $('#check').addEventListener('click', next);
  setTimeout(() => $('#fb-h').focus(), 40);
}
function lcLink(ref) { const c = D.CODES.find(c => ref.startsWith(c.id + ' ')); return c ? `<p class="small"><a href="${c.url}" target="_blank" rel="noopener">Ver ${esc(c.name)} en LeyChile (BCN)<span class="sr-only">, se abre fuera de la app</span></a></p>` : ''; }
function calendar(c) {
  const dows = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  let cells = dows.map(d => `<span class="h" aria-hidden="true">${d}</span>`).join('');
  for (let d = c.start; d <= c.end; d++) cells += `<span class="${d === c.start ? 's' : d === c.end ? 'e' : ''}" aria-hidden="true">${d}</span>`;
  return `<div class="cal" role="img" aria-label="Calendario: notificación el día ${c.start}, vencimiento el día ${c.end}">${cells}</div>`;
}
function next() {
  const L = LES; L.i++;
  if (L.i < L.items.length) { renderQ(); return; }
  // fin
  const pct = L.okN / L.items.length; L.xp += 10; addXP(L.xp); touchStreak();
  if (L.o.unit) S.units[L.o.unit] = (S.units[L.o.unit] || 0) + 1;
  save();
  const m = $('#main'); $('#tabs').hidden = false; $('#app').style.paddingBottom = '';
  m.innerHTML = `<div style="text-align:center;padding:30px 16px">${MASCOT.replace('class="mascot"', 'class="mascot" style="width:110px"')}
    <h1 tabindex="-1">${pct >= .8 ? '¡Muy bien!' : pct >= .5 ? 'Lección completada' : 'Buen intento'}</h1>
    <p>${L.okN} de ${L.items.length} correctas</p>
    <div class="row" style="margin:18px 0"><div class="card hide-focus"><b style="color:var(--gold-ink);font-size:1.4rem">+${L.xp}</b><br><span class="small">puntos</span></div><div class="card hide-focus"><b style="font-size:1.4rem">${liveStreak()}</b><br><span class="small">días de racha</span></div></div>
    ${pct < 1 ? '<p class="small mut">Tus errores quedaron en Repaso para volver a verlos pronto.</p>' : ''}
    <button class="btn pri" id="fin">Continuar</button></div>`;
  document.title = 'Lección completada · Toga';
  announce(`Lección completada. ${L.okN} de ${L.items.length} correctas.`);
  setTimeout(() => m.querySelector('h1').focus(), 40);
  $('#fin').addEventListener('click', () => { LES = null; go(L.kind === 'review' ? '/repaso' : '/'); });
}

// ---------- Códigos ----------
function codes(p) {
  topbar();
  const m = $('#main'); const sel = p[0] || 'todos';
  m.innerHTML = `<h1>Códigos</h1><p class="small mut">Extractos del texto oficial publicado en LeyChile (BCN). Usa el enlace de cada código para ver la versión vigente completa.</p>
   <label class="f" for="q">Buscar artículo o tema</label><input type="text" id="q" inputmode="search" autocomplete="off" placeholder="Ej.: nulidad, 1445, delito">
   <div class="seg" role="group" aria-label="Filtrar por código" style="margin:12px 0">${[['todos', 'Todos']].concat(D.CODES.map(c => [c.id, c.short])).map(([v, l]) => `<a class="pill" href="#/codigos/${v}" ${sel === v ? 'aria-current="true" style="background:var(--sel);color:var(--surface);padding:8px 14px"' : 'style="padding:8px 14px"'}>${l}</a>`).join('')}</div>
   <p id="count" class="small mut" aria-live="polite"></p><div id="arts"></div>
   <h2>Textos completos</h2>${D.CODES.map(c => `<p><a href="${c.url}" target="_blank" rel="noopener">${esc(c.name)} en LeyChile<span class="sr-only">, se abre fuera de la app</span></a></p>`).join('')}`;
  const draw = () => {
    const q = $('#q').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const list = D.ARTICLES.filter(a => (sel === 'todos' || a.code === sel) && (!q || (a.n + ' ' + a.title + ' ' + a.text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q)));
    $('#count').textContent = list.length + (list.length === 1 ? ' artículo' : ' artículos');
    $('#arts').innerHTML = list.map((a, k) => { const exs = Object.values(EX).filter(e => e.ref === a.code + ' ' + a.n); const code = D.CODES.find(c => c.id === a.code);
      return `<article class="card" aria-labelledby="ah${k}"><h2 id="ah${k}" style="margin:0 0 4px;font-size:1.05rem;color:var(--brand)">${esc(code.short)} art. ${esc(a.n)} · ${esc(a.title)}</h2>${a.part ? `<p class="small mut" style="margin:0 0 6px">${esc(a.part)}</p>` : ''}
       <div class="legal ${S.a11y.focus ? 'chunks' : ''}">${S.a11y.focus ? a.text.split(/(?<=[;.])\s+/).map(s => `<p>${esc(s)}</p>`).join('') : `<p>${esc(a.text)}</p>`}</div>
       <div class="row" style="margin-top:8px">${TTS.available() ? `<button class="btn sec" data-say="${k}">${ic('spk')} Escuchar</button>` : ''}${exs.length ? `<button class="btn sec" data-pr="${k}">Practicar (${exs.length})</button>` : ''}</div></article>`; }).join('') || '<p>No encontramos artículos con esa búsqueda.</p>';
    $('#arts').querySelectorAll('[data-say]').forEach(b => b.addEventListener('click', () => { const a = list[+b.dataset.say]; TTS.speak(`${a.code} artículo ${a.n}. ${a.text}`); }));
    $('#arts').querySelectorAll('[data-pr]').forEach(b => b.addEventListener('click', () => { const a = list[+b.dataset.pr]; startLesson({ ids: Object.values(EX).filter(e => e.ref === a.code + ' ' + a.n).map(e => e.id), title: 'Art. ' + a.n }); }));
  };
  $('#q').addEventListener('input', draw); draw();
}

// ---------- Repaso ----------
function review() {
  topbar();
  const due = dueItems(), seen = Object.keys(S.seen).filter(id => EX[id]);
  const weak = seen.filter(id => S.seen[id].box <= 1);
  const m = $('#main');
  m.innerHTML = `<h1>Repaso</h1><p class="mut">Repetición espaciada: lo que fallas vuelve pronto y lo que dominas, cada vez más espaciado.</p>
   <div class="card"><h2 style="margin-top:0">${due.length} ${due.length === 1 ? 'ejercicio pendiente' : 'ejercicios pendientes'}</h2>
    <p class="small mut">Cada respuesta correcta en Repaso también te devuelve una oportunidad.</p>
    ${due.length ? '<button class="btn pri" id="r1">Repasar ahora</button>' : '<p>¡Estás al día! Vuelve mañana o practica lo que más te cuesta.</p>'}</div>
   ${weak.length ? `<div class="card"><h2 style="margin-top:0">Lo que más te cuesta</h2><ul>${weak.slice(0, 6).map(id => `<li>${esc(unitById(EX[id].unit).title)}: ${esc(EX[id].ref)}</li>`).join('')}</ul><button class="btn sec" id="r2">Practicar lo difícil</button></div>` : ''}
   ${seen.length ? '' : '<p>Todavía no has hecho lecciones. Empieza por la Ruta y aquí aparecerá tu repaso.</p><a class="btn pri" href="#/">Ir a la Ruta</a>'}`;
  const r1 = $('#r1'); if (r1) r1.addEventListener('click', () => startLesson({ review: true, items: shuffle(due).slice(0, S.a11y.lessonLen + 2).map(i => EX[i]) }));
  const r2 = $('#r2'); if (r2) r2.addEventListener('click', () => startLesson({ review: true, items: shuffle(weak).slice(0, S.a11y.lessonLen).map(i => EX[i]) }));
}

// ---------- Comisión ----------
let COM = null, timerId = null;
function comision(p) {
  topbar(); clearInterval(timerId);
  const m = $('#main');
  if (p[0] && D.CEDULAS[p[0]]) { comisionQ(p[0], p[1]); return; }
  m.innerHTML = `<h1>Modo Comisión</h1><p class="mut">Simulador del examen de grado. La comisión te hace una pregunta de cédula; respondes en voz alta o por escrito y luego revisas tu respuesta con la rúbrica.</p>
   <p class="small mut">${esc(S.uni || 'Tu universidad')}: el examen suele evaluar Civil y Procesal, y en la mayoría de las facultades también Constitucional. Revisa siempre el cedulario oficial de tu facultad.</p>
   ${Object.entries(D.CEDULAS).map(([k, c]) => { const area = k; const notas = c.items.flatMap(i => S.cedulas[i.id] || []); const prom = notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(1).replace('.', ',') : '—';
     return `<div class="card"><h2 style="margin-top:0">${esc(c.name)}</h2><p class="small mut">${c.items.length} cédulas · promedio ${prom} · dominio de la Ruta ${Math.round(areaMastery(area) * 100)}%</p>
      <a class="btn brand" href="#/comision/${k}">Pedir una pregunta al azar</a>
      <details style="margin-top:10px"><summary style="min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700">Elegir cédula</summary><ul style="padding-left:20px">${c.items.map(i => `<li style="margin:8px 0"><a href="#/comision/${k}/${i.id}">${esc(i.title)}</a>${S.cedulas[i.id] ? ` <span class="small mut">(última nota ${S.cedulas[i.id].slice(-1)[0].toFixed(1).replace('.', ',')})</span>` : ''}</li>`).join('')}</ul></details></div>`; }).join('')}`;
}
function comisionQ(area, id) {
  const c = D.CEDULAS[area]; const it = id ? c.items.find(i => i.id === id) : c.items[Math.floor(Math.random() * c.items.length)];
  COM = { area, it, t: 0 };
  const m = $('#main'); const timer = S.a11y.timer && !S.a11y.focus;
  m.innerHTML = `<p class="small" style="margin-top:8px"><a href="#/comision">← Volver a la Comisión</a></p>
   <span class="pill">${esc(c.name)} · ${esc(it.title)}</span>
   <h1 style="font-size:1.3rem;line-height:1.4">“${esc(it.q)}”</h1>
   <div class="row">${TTS.available() ? `<button class="btn sec" id="cq-read">${ic('spk')} Escuchar</button>` : ''}${timer ? `<div class="card" style="margin:0;display:flex;align-items:center;justify-content:center;gap:8px"><span class="small mut">Tiempo</span> <b id="clock" role="timer" aria-live="off">0:00</b><button class="btn ghost" id="pause" style="width:auto;min-height:44px;padding:4px 8px">Pausar</button></div>` : ''}</div>
   <label class="f" for="ans">Tu respuesta (opcional)</label>
   <p class="small mut" id="ans-h">Puedes responder en voz alta, sin escribir. Si prefieres escribir, el dictado de tu teclado también funciona. No hay límite de tiempo.</p>
   <textarea id="ans" aria-describedby="ans-h"></textarea>
   <button class="btn pri" id="done" style="margin-top:14px">Terminé: revisar con la rúbrica</button>`;
  const rq = $('#cq-read'); if (rq) rq.addEventListener('click', () => TTS.speak(it.q));
  if (S.a11y.autoRead) setTimeout(() => TTS.speak(it.q), 300);
  if (timer) { let paused = false; timerId = setInterval(() => { if (paused) return; COM.t++; const el = $('#clock'); if (el) el.textContent = Math.floor(COM.t / 60) + ':' + String(COM.t % 60).padStart(2, '0'); else clearInterval(timerId); }, 1000);
    $('#pause').addEventListener('click', e => { paused = !paused; e.target.textContent = paused ? 'Reanudar' : 'Pausar'; announce(paused ? 'Tiempo en pausa' : 'Tiempo reanudado'); }); }
  $('#done').addEventListener('click', () => rubric());
}
function rubric() {
  clearInterval(timerId); TTS.stop();
  const { it, area } = COM; const ans = ($('#ans') || {}).value || '';
  const m = $('#main');
  m.innerHTML = `<p class="small" style="margin-top:8px"><a href="#/comision">← Volver a la Comisión</a></p>
   <h1 style="font-size:1.3rem">Revisa tu respuesta</h1><p class="mut">Marca cada punto que mencionaste. Sé honesto: así la nota te sirve de verdad.</p>
   ${ans.trim() ? `<details class="card"><summary style="font-weight:700;min-height:44px;display:flex;align-items:center;cursor:pointer">Ver lo que escribiste</summary><p style="white-space:pre-wrap">${esc(ans)}</p></details>` : ''}
   <fieldset><legend>Puntos que espera la comisión</legend>${it.points.map((pt, k) => `<label class="check"><input type="checkbox" data-pt="${k}"><span>${esc(pt)}</span></label>`).join('')}</fieldset>
   <button class="btn pri" id="calc">Calcular nota</button><div id="res" tabindex="-1"></div>`;
  $('#calc').addEventListener('click', () => {
    const got = [...m.querySelectorAll('[data-pt]')].filter(i => i.checked).length, n = it.points.length, p = got / n;
    const nota = Math.round((p >= .6 ? 4 + 3 * (p - .6) / .4 : 1 + 3 * p / .6) * 10) / 10;
    (S.cedulas[it.id] = S.cedulas[it.id] || []).push(nota);
    const u = unitById(it.unit); if (p < 1 && u) u.ex.forEach(e => { const r = S.seen[e.id] || { box: 0, due: 0, ok: 0, n: 0 }; r.due = Date.now(); S.seen[e.id] = r; });
    addXP(Math.round(20 * p)); touchStreak(); save();
    const missing = it.points.filter((_, k) => !m.querySelector(`[data-pt="${k}"]`).checked);
    $('#res').innerHTML = `<div class="card" style="margin-top:16px;display:flex;gap:16px;align-items:center"><div class="grade ${nota < 4 ? 'low' : ''}" aria-hidden="true">${nota.toFixed(1).replace('.', ',')}</div>
      <div><h2 style="margin:0">Nota ${nota.toFixed(1).replace('.', ',')} ${nota >= 4 ? '· aprobado' : '· reprobado'}</h2><p class="small mut" style="margin:0">Escala 1,0 a 7,0 con 60% de exigencia. ${got} de ${n} puntos.</p></div></div>
      ${missing.length ? `<div class="card"><h2 style="margin-top:0">Para estudiar</h2><ul>${missing.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="small mut">Agregamos la unidad “${esc(u ? u.title : '')}” a tu Repaso.</p></div>` : '<p>¡Cubriste todos los puntos!</p>'}
      <div class="row"><a class="btn sec" href="#/comision">Otra materia</a><button class="btn brand" id="again">Otra pregunta</button></div>`;
    $('#again').addEventListener('click', () => { if (location.hash === '#/comision/' + area) comisionQ(area); else go('/comision/' + area); });
    $('#res').focus(); announce(`Nota ${nota.toFixed(1)}. ${got} de ${n} puntos.`);
  });
}

// ---------- Perfil ----------
function profile() {
  topbar();
  const lg = league(); const m = $('#main');
  const areas = [['civil', 'Civil'], ['procesal', 'Procesal'], ['const', 'Constitucional'], ['penal', 'Penal']];
  m.innerHTML = `<h1>Perfil</h1><p class="mut">${esc(S.uni || 'Universidad no indicada')} · ${S.sem > 10 ? 'Egresado/a' : Math.ceil(S.sem / 2) + 'º año'} · <a href="#/bienvenida/2">Cambiar</a></p>
   <div class="card hide-focus"><span class="small mut">LIGA DE ESTA SEMANA</span><h2 style="margin:2px 0">${lg.n}</h2>
    <p class="small">${lg.x} puntos esta semana${lg.next ? ` · faltan ${lg.next - lg.x} para subir` : ' · nivel máximo'}</p>
    <div class="bar" role="progressbar" aria-label="Avance hacia la siguiente liga" aria-valuemin="0" aria-valuemax="${lg.next || lg.x || 1}" aria-valuenow="${lg.x}"><i style="width:${lg.next ? Math.min(100, lg.x / lg.next * 100) : 100}%;background:var(--brand)"></i></div>
    <p class="small mut" style="margin:8px 0 0">Las ligas comparan tu semana con tus metas: Juzgado de Letras → Corte de Apelaciones (300) → Corte Suprema (800).</p></div>
   <div class="row hide-focus"><div class="card"><b style="font-size:1.4rem">${liveStreak()}</b><br><span class="small">días de racha</span></div><div class="card"><b style="font-size:1.4rem;color:var(--gold-ink)">${S.xp.toLocaleString('es-CL')}</b><br><span class="small">puntos totales</span></div></div>
   <h2>Dominio por materia</h2>${areas.map(([k, l]) => { const v = Math.round(areaMastery(k) * 100); return `<p style="margin:10px 0 4px"><b>${l}</b> <span style="float:right">${v}%</span></p><div class="bar" role="progressbar" aria-label="Dominio de ${l}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}"><i style="width:${v}%"></i></div>`; }).join('')}
   <h2>Mis certámenes</h2><p class="small mut">Agrega tus solemnes y exámenes para ver la cuenta regresiva.</p>
   <ul id="exl" style="padding-left:20px">${S.exams.slice().sort((a, b) => a.date.localeCompare(b.date)).map(e => `<li style="margin:6px 0">${esc(e.name)}: ${new Date(e.date + 'T12:00').toLocaleDateString('es-CL', { day: 'numeric', month: 'long' })} <button class="btn ghost" style="display:inline;width:auto;min-height:44px;padding:4px 8px" data-del="${e.id}" aria-label="Eliminar ${esc(e.name)}">Eliminar</button></li>`).join('') || '<li>No tienes certámenes guardados.</li>'}</ul>
   <form id="exf" class="card"><label class="f" for="exn" style="margin-top:0">Ramo o evaluación</label><input type="text" id="exn" required placeholder="Ej.: Solemne Civil II">
    <label class="f" for="exd">Fecha</label><input type="date" id="exd" required>
    <button class="btn sec" style="margin-top:12px" type="submit">Agregar certamen</button></form>
   <a class="btn sec" href="#/ajustes" style="margin-top:12px">${ic('gear')} Ajustes de accesibilidad y lectura</a>
   <button class="btn ghost" id="reset" style="margin-top:8px">Borrar mi progreso</button>
   <p class="small mut" style="margin-top:16px">Toga funciona sin conexión y guarda tu progreso solo en este dispositivo.</p>`;
  $('#exf').addEventListener('submit', e => { e.preventDefault(); const n = $('#exn').value.trim(), d = $('#exd').value; if (!n || !d) { announce('Escribe el nombre y la fecha', true); (n ? $('#exd') : $('#exn')).focus(); return; } S.exams.push({ id: Date.now(), name: n, date: d }); save(); profile(); announce('Certamen agregado'); });
  m.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => { S.exams = S.exams.filter(e => e.id != b.dataset.del); save(); profile(); announce('Certamen eliminado'); }));
  $('#reset').addEventListener('click', () => dialog('¿Borrar todo tu progreso?', '<p>Se eliminan puntos, racha, repaso, notas y certámenes de este dispositivo. No se puede deshacer. Tus ajustes de accesibilidad se mantienen.</p>', [['Cancelar', null], ['Borrar progreso', () => { const a = S.a11y; S = JSON.parse(JSON.stringify(DEFAULT)); S.a11y = a; save(); go('/bienvenida'); }]]));
}

// ---------- Ajustes ----------
function settings() {
  if (S.onboarded) topbar(); else clearTop();
  const a = S.a11y, m = $('#main');
  const radio = (name, opts, cur) => `<div class="seg">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${String(cur) === String(v) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
  const sw = (id, title, desc, on) => `<div class="setting"><label class="switch"><span><b>${title}</b>${desc ? `<br><span class="small mut">${desc}</span>` : ''}</span><input type="checkbox" id="${id}" ${on ? 'checked' : ''}></label></div>`;
  m.innerHTML = `<h1>Ajustes</h1><p class="mut">Accesibilidad y lectura. Los cambios se aplican al tiro.</p>
   <section class="card" aria-labelledby="s1"><h2 id="s1" style="margin-top:0">Lectura</h2>
    <div class="setting"><label class="f" for="scale" style="margin-top:0">Tamaño del texto: <span id="scv">${Math.round(a.scale * 100)}%</span></label><input type="range" id="scale" min="0.9" max="2" step="0.05" value="${a.scale}" aria-valuetext="${Math.round(a.scale * 100)} por ciento"></div>
    <fieldset class="setting" style="border:none;padding:0;background:none"><legend>Tipografía</legend>${radio('font', [['system', 'Estándar'], ['atkinson', 'Alta legibilidad'], ['dyslexic', 'Para dislexia']], a.font)}</fieldset>
    <fieldset class="setting" style="border:none;padding:0;background:none"><legend>Espaciado</legend>${radio('spacing', [['normal', 'Normal'], ['wide', 'Amplio']], a.spacing)}</fieldset>
    <p class="legal card" style="margin-top:12px" aria-label="Ejemplo de texto">Para que una persona se obligue a otra por un acto o declaración de voluntad es necesario: 1º que sea legalmente capaz…</p></section>
   <section class="card" aria-labelledby="s2"><h2 id="s2" style="margin-top:0">Colores y movimiento</h2>
    <fieldset class="setting" style="border:none;padding:0;background:none"><legend>Tema</legend>${radio('theme', [['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Oscuro'], ['contrast', 'Alto contraste']], a.theme)}</fieldset>
    ${sw('motion', 'Reducir movimiento', 'Quita animaciones y transiciones.', a.motion === 'reduce')}</section>
   <section class="card" aria-labelledby="s3"><h2 id="s3" style="margin-top:0">Concentración</h2>
    ${sw('focus', 'Modo enfoque', 'Lecciones de 4 preguntas, sin puntos ni racha a la vista, sin oportunidades ni cronómetros, textos legales divididos en partes.', a.focus)}
    <fieldset class="setting" style="border:none;padding:0;background:none"><legend>Preguntas por lección</legend>${radio('len', [[3, '3'], [4, '4'], [6, '6'], [8, '8']], a.lessonLen)}</fieldset>
    ${sw('nohearts', 'Estudiar sin oportunidades', 'Equivocarte nunca te impide seguir estudiando.', a.noHearts)}
    ${sw('timer', 'Mostrar cronómetro en Comisión', 'Nunca hay límite de tiempo; solo muestra cuánto llevas.', a.timer)}</section>
   <section class="card" aria-labelledby="s4"><h2 id="s4" style="margin-top:0">Audio y vibración</h2>
    ${TTS.available() ? sw('autoread', 'Leer preguntas en voz alta automáticamente', 'También puedes usar el botón Escuchar en cada pregunta y artículo.', a.autoRead) + `<div class="setting"><label class="f" for="rate" style="margin-top:0">Velocidad de lectura: <span id="rtv">${a.rate}×</span></label><input type="range" id="rate" min="0.6" max="1.6" step="0.1" value="${a.rate}"><button class="btn sec" id="trysay" style="margin-top:8px">${ic('spk')} Probar voz</button></div>` : '<p class="small mut">La lectura en voz alta no está disponible en este dispositivo. Puedes usar el lector de pantalla del sistema (TalkBack o VoiceOver): Toga está etiquetada para funcionar con ellos.</p>'}
    ${sw('haptics', 'Vibrar al equivocarse', 'Aviso táctil además del aviso visual y del lector de pantalla.', a.haptics)}</section>
   <section class="card" aria-labelledby="s5"><h2 id="s5" style="margin-top:0">Compromiso de accesibilidad</h2>
    <p class="small">Toga sigue las pautas WCAG 2.2 nivel AA: contraste verificado, todo se puede usar con lector de pantalla, teclado o control por interruptor, botones de al menos 48 px, ningún ejercicio depende de arrastrar, de colores ni de límites de tiempo, y el texto crece hasta 200% sin perder contenido.</p>
    <p class="small">¿Encontraste una barrera? Cuéntanos para corregirla.</p></section>
   ${S.onboarded ? '' : '<a class="btn pri" href="#/bienvenida/2">Volver a la bienvenida</a>'}`;
  const upd = () => { save(); applyA11y(); };
  $('#scale').addEventListener('input', e => { a.scale = +e.target.value; $('#scv').textContent = Math.round(a.scale * 100) + '%'; e.target.setAttribute('aria-valuetext', Math.round(a.scale * 100) + ' por ciento'); upd(); });
  m.querySelectorAll('input[name=font]').forEach(i => i.addEventListener('change', () => { a.font = i.value; upd(); }));
  m.querySelectorAll('input[name=spacing]').forEach(i => i.addEventListener('change', () => { a.spacing = i.value; upd(); }));
  m.querySelectorAll('input[name=theme]').forEach(i => i.addEventListener('change', () => { a.theme = i.value; upd(); }));
  m.querySelectorAll('input[name=len]').forEach(i => i.addEventListener('change', () => { a.lessonLen = +i.value; upd(); }));
  $('#motion').addEventListener('change', e => { a.motion = e.target.checked ? 'reduce' : 'auto'; upd(); });
  $('#focus').addEventListener('change', e => { setFocus(e.target.checked); settings(); setTimeout(() => $('#focus').focus(), 30); });
  $('#nohearts').addEventListener('change', e => { a.noHearts = e.target.checked; upd(); });
  $('#timer').addEventListener('change', e => { a.timer = e.target.checked; upd(); });
  $('#haptics').addEventListener('change', e => { a.haptics = e.target.checked; upd(); });
  const ar = $('#autoread'); if (ar) ar.addEventListener('change', e => { a.autoRead = e.target.checked; upd(); });
  const rt = $('#rate'); if (rt) rt.addEventListener('input', e => { a.rate = +e.target.value; $('#rtv').textContent = a.rate.toFixed(1) + '×'; upd(); });
  const ts = $('#trysay'); if (ts) ts.addEventListener('click', () => TTS.speak('La ley es una declaración de la voluntad soberana.'));
}

// ---------- Diálogo accesible ----------
function dialog(title, html, actions) {
  const d = $('#dlg'); const opener = document.activeElement;
  d.innerHTML = `<h2 id="dlg-t" style="margin-top:0">${esc(title)}</h2>${html}<div class="row" style="margin-top:16px">${actions.map(([l], k) => `<button class="btn ${k === actions.length - 1 && actions.length > 1 ? 'brand' : 'sec'}" data-a="${k}">${esc(l)}</button>`).join('')}</div>`;
  d.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { d.close(); const f = actions[+b.dataset.a][1]; if (f) f(); else if (opener && opener.focus) opener.focus(); }));
  if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  const first = d.querySelector('[data-a]'); if (first) first.focus();
}

// Botón atrás de Android
document.addEventListener('backbutton', e => { if (location.hash && location.hash !== '#/') { e.preventDefault(); history.back(); } }, false);
if (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App) Capacitor.Plugins.App.addListener('backButton', () => { if ($('#dlg').open) { $('#dlg').close(); return; } if (location.hash && location.hash !== '#/' && location.hash !== '#/bienvenida') history.back(); else Capacitor.Plugins.App.exitApp(); });

applyA11y(); route();
})();

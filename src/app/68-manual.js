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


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

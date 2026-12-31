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

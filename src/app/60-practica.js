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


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

  const LESSONS = [
    { id: 'notas', title: 'Las notas del mástil', go: 'practice:read',
      intro: ['Las notas naturales son siete: {C} {D} {E} {F} {G} {A} {B}. Entre casi todas hay un tono, que en el mástil son 2 trastes. Las excepciones son {E}–{F} y {B}–{C}: están a un semitono, es decir, en trastes pegados.', 'En el traste 12 todo se repite una octava más arriba. En afinación estándar, la misma nota está también dos cuerdas más arriba y dos trastes más adelante (tres trastes si cruzas de la 3.ª a la 2.ª cuerda).'],
      tip: 'Aprende primero las notas de las dos cuerdas más graves: son las fundamentales de casi todos los acordes con cejilla.',
      ex: () => {
        const tun = baseTuning(); const nat = lPick(LNAT); const [s1, s2] = lowStrings(2);
        const s = lPick(lowStrings(3)); const ans = lPick(LNAT); const f = M.mod12(M.pc(ans) - tun[s - 1]);
        const gaps = lOpts('{E}–{F} y {B}–{C}', ['{C}–{D} y {F}–{G}', '{A}–{B} y {D}–{E}', '{G}–{A} y {C}–{D}']);
        return [
          { t: 'find', q: `Toca todos los ${LN(nat)} de las cuerdas ${s2} y ${s1}, hasta el traste 12.`, pcs: [M.pc(nat)], strings: [s1, s2], from: 0, to: 12, all: true, why: `En cada cuerda, el ${LN(nat)} se repite cada 12 trastes.` },
          { t: 'quiz', q: `¿Qué nota suena en la cuerda ${s}, traste ${f}?`, ...lOpts(LN(ans), lShuf(LNAT).map(LN)), why: `La cuerda ${s} al aire es ${LN(M.nameOf(tun[s - 1]))}; ${f} trastes más arriba está ${LN(ans)}.` },
          { t: 'quiz', q: '¿Entre qué notas naturales hay solo un semitono?', ...gaps, why: '{E}–{F} y {B}–{C} están en trastes pegados; el resto de las notas naturales están a un tono (2 trastes).' },
          (() => { const mn = lPick(LNAT); return { t: 'mic', q: `Toca un ${LN(mn)} en tu guitarra (en cualquier octava).`, pc: M.pc(mn), why: `Cualquier ${LN(mn)} vale: en el mástil o con el micrófono.` }; })(),
        ];
      } },
    { id: 'intervalos', title: 'Los intervalos que más se usan', go: 'practice:int',
      intro: ['Un intervalo es la distancia entre dos notas, contada en semitonos (trastes). Los que más vas a usar son la 3.ª menor (3 semitonos), la 3.ª mayor (4), la 5.ª justa (7) y la octava (12).', 'La 3.ª decide si algo suena mayor o menor. La 5.ª y la octava dan estabilidad: son las notas del power chord.'],
      tip: 'Asocia cada intervalo con el comienzo de una canción que conozcas: se recuerda mejor que el número.',
      ex: () => {
        const r = 45 + Math.floor(Math.random() * 7);
        const big = lPick([[7, '5.ª justa'], [12, 'Octava']]); const thd = lPick([[3, '3.ª menor'], [4, '3.ª mayor']]);
        const IV = [['3.ª menor', 3], ['3.ª mayor', 4], ['5.ª justa', 7], ['Octava', 12]]; const iq = lPick(IV);
        const root = lPick(['A', 'D', 'E', 'G', 'C', 'B']); const fifth = M.spellBest(M.pc(root), [0, 7]).notes[1] || M.nameOf(M.pc(root) + 7);
        const five = M.letterFor(root, 5, M.pc(root) + 7);
        return [
          { t: 'quiz', q: 'Escucha: suenan dos notas, una tras otra y luego juntas. ¿Qué intervalo es?', play: () => { playSeq([r, r + big[0]]); setTimeout(() => { A.playMidi(r, { dur: 1.2, raw: true }); A.playMidi(r + big[0], { dur: 1.2, raw: true }); }, 1000); }, ...lOpts(big[1], ['3.ª mayor', '5.ª justa', 'Octava']), why: `Era una ${big[1] === 'Octava' ? 'octava' : '5.ª justa'} (${big[0]} semitonos). La octava suena como la misma nota más aguda; la 5.ª, abierta y estable.` },
          { t: 'quiz', q: 'Escucha: ¿3.ª mayor o 3.ª menor?', play: () => { playSeq([r, r + thd[0]]); setTimeout(() => { A.playMidi(r, { dur: 1.2, raw: true }); A.playMidi(r + thd[0], { dur: 1.2, raw: true }); }, 1000); }, ...lOpts(thd[1], ['3.ª mayor', '3.ª menor']), why: `Era una ${thd[1]} (${thd[0]} semitonos). La mayor suena luminosa; la menor, más oscura.` },
          { t: 'quiz', q: `¿Cuántos semitonos tiene una ${iq[0] === 'Octava' ? 'octava' : iq[0]}?`, ...lOpts(String(iq[1]), ['2', '3', '4', '5', '7', '12']), why: `${iq[0]}: ${iq[1]} semitonos, es decir, ${iq[1]} trastes en la misma cuerda.` },
          { t: 'find', q: `Toca la 5.ª justa de ${LN(root)}: busca un ${LN(five || fifth)} en cualquier cuerda.`, pcs: [M.pc(root) + 7], strings: null, from: 0, to: 12, all: false, why: `La 5.ª justa de ${LN(root)} es ${LN(five || fifth)}: 7 semitonos más arriba.` },
        ];
      } },
    { id: 'triadas', title: 'Tríadas: mayor y menor', go: 'chords',
      intro: ['Un acorde básico, la tríada, tiene tres notas: fundamental, 3.ª y 5.ª. Si la 3.ª es mayor (4 semitonos), el acorde es mayor; si es menor (3 semitonos), es menor. La 5.ª es la misma en los dos.', 'El power chord usa solo fundamental y 5.ª. Como no tiene 3.ª, no es ni mayor ni menor; por eso funciona tan bien con distorsión.'],
      tip: 'Toca un acorde mayor y luego baja solo su 3.ª un traste: escucharás cómo pasa a menor sin mover nada más.',
      ex: () => {
        const r = lPick([0, 2, 4, 5, 7, 9]); const ty = lPick(['maj', 'm']); const sp = M.spellChord(r, ty === 'm' ? [0, 3, 7] : [0, 4, 7], ty);
        const er = lPick([0, 2, 4, 5, 7, 9, 11]); const ety = lPick(['maj', 'm']);
        const cr = lPick(['C', 'G', 'D', 'A']); const maj = M.spellChord(M.pc(cr), [0, 4, 7], 'maj'); const min = M.spellChord(M.pc(cr), [0, 3, 7], 'm');
        const dr = lPick([2, 7, 9, 4]); const dm = M.spellChord(dr, [0, 4, 7], 'maj'); const dmi = M.spellChord(dr, [0, 3, 7], 'm'); const dau = M.spellChord(dr, [0, 4, 8], 'aug'); const dsu = M.spellChord(dr, [0, 5, 7], 'sus4');
        const J = (s) => s.names.map(LN).join(' · ');
        return [
          { t: 'mark', q: `Marca en el mástil las tres notas de ${M.chordName(sp.root, ty)} (en cualquier cuerda y octava).`, pcs: [0, ty === 'm' ? 3 : 4, 7].map((v) => (r + v) % 12), why: `${M.chordName(sp.root, ty)}: ${J(sp)}.` },
          { t: 'quiz', q: 'Escucha el acorde: ¿mayor o menor?', play: () => A.strum(triMidis(er, ety === 'm' ? [0, 3, 7, 12] : [0, 4, 7, 12])), ...lOpts(ety === 'm' ? 'Menor' : 'Mayor', ['Mayor', 'Menor']), why: ety === 'm' ? 'Era menor: la 3.ª está a 3 semitonos de la fundamental.' : 'Era mayor: la 3.ª está a 4 semitonos de la fundamental.' },
          { t: 'quiz', q: `¿Qué nota cambia entre ${LN(maj.root)} mayor y ${LN(min.root)} menor?`, ...lOpts('La 3.ª', ['La fundamental', 'La 5.ª', 'La 3.ª']), why: `La 3.ª baja medio tono: ${LN(maj.names[1])} pasa a ${LN(min.names[1])}. Fundamental y 5.ª no cambian.` },
          { t: 'quiz', q: `¿Cuáles son las notas de ${M.chordName(dm.root, 'maj')}?`, ...lOpts(J(dm), [J(dmi), J(dau), J(dsu)]), why: `${M.chordName(dm.root, 'maj')}: fundamental ${LN(dm.names[0])}, 3.ª mayor ${LN(dm.names[1])} y 5.ª ${LN(dm.names[2])}.` },
        ];
      } },
    { id: 'penta', title: 'La pentatónica menor', go: 'scales',
      intro: ['La pentatónica menor tiene cinco notas: 1, ♭3, 4, 5 y ♭7. En {A}: {A} {C} {D} {E} {G}. Es la escala más usada en rock, blues y metal, porque no tiene notas que choquen fuerte con los acordes.', 'La caja 1 empieza en la tónica de la cuerda más grave y abarca cuatro trastes. En afinación estándar, la de {A} va del traste 5 al 8.'],
      tip: 'La pentatónica mayor usa las mismas notas que su relativa menor: {C} mayor pentatónica y {A} menor pentatónica son las mismas cinco notas.',
      ex: () => {
        const tun = baseTuning(); const low = tun[tun.length - 1]; const a = M.mod12(9 - low) || 12;
        const pent = [0, 3, 5, 7, 10];
        const k = lPick([['A', 9], ['E', 4], ['D', 2], ['G', 7]]); const sp = M.spellBest(k[1], pent);
        const outs = M.spellBest(k[1], [0, 2, 3, 5, 7, 8, 10]).notes.filter((n, i) => [1, 5].includes(i));
        return [
          { t: 'find', q: `Toca todas las notas de {A} menor pentatónica entre los trastes ${a} y ${a + 3}, en todas las cuerdas.`, pcs: pent.map((v) => (9 + v) % 12), strings: null, from: a, to: a + 3, all: true, why: 'Son dos notas por cuerda. En afinación estándar, las tónicas ({A}) quedan en la 6.ª, la 4.ª y la 1.ª cuerda.' },
          { t: 'quiz', q: `¿Cuál de estas notas no está en ${LN(sp.root)} menor pentatónica?`, ...lOpts(LN(lPick(outs)), lShuf(sp.notes.slice(1)).map(LN)), why: `${LN(sp.root)} menor pentatónica: ${sp.notes.map(LN).join(' · ')}.` },
          { t: 'quiz', q: '¿Qué grados forman la pentatónica menor?', ...lOpts('1 ♭3 4 5 ♭7', ['1 2 3 5 6', '1 ♭3 4 ♭5 5 ♭7', '1 2 ♭3 5 ♭6']), why: '1 ♭3 4 5 ♭7. Si le agregas la ♭5 obtienes la escala de blues.' },
          { t: 'mic', q: 'Toca la tónica de {A} menor pentatónica ({A}) en tu guitarra.', pc: 9, why: 'La tónica es la nota de reposo de la escala.' },
        ];
      } },
    { id: 'tonalidad', title: 'Los acordes de una tonalidad', go: 'circles:prog',
      intro: ['Si armas una tríada sobre cada nota de la escala mayor, obtienes siete acordes: I, ii, iii, IV, V, vi y vii°. Su calidad sigue siempre el mismo orden: mayor, menor, menor, mayor, mayor, menor y disminuido.', 'I, IV y V son los acordes mayores; ii, iii y vi, los menores. Con esos seis se arma la mayoría de las canciones.'],
      tip: 'I–V–vi–IV es una de las progresiones más usadas del pop. Pruébala en Progresiones con la plantilla Pop.',
      ex: () => {
        const k1 = lPick(['C', 'G', 'D', 'A', 'E', 'F', 'Bb']); const n1 = keyNotesOf(k1);
        const k2 = lPick(['C', 'G', 'D', 'F']); const n2 = keyNotesOf(k2);
        const k3 = lPick(['C', 'G', 'D', 'A']); const n3 = keyNotesOf(k3);
        const cm = (n, d) => { const ct = M.CHORD_TYPES.find((c) => c[0] === QUAL7[d])[3]; const r = 48 + M.pc(n[d]); return ct.map((v) => r + v); };
        return [
          { t: 'quiz', q: `En ${LN(k1)} mayor, ¿cuál es el acorde V?`, ...lOpts(chordOf(n1, 4), [chordOf(n1, 3), chordOf(n1, 5), chordOf(n1, 1), chordOf(n1, 0)]), why: `El V se arma sobre el 5.º grado: ${LN(n1[4])}. Es mayor: ${chordOf(n1, 4)}.` },
          { t: 'quiz', q: `En ${LN(k2)} mayor, ¿qué acorde es el vi?`, ...lOpts(chordOf(n2, 5), [chordOf(n2, 1), chordOf(n2, 2), chordOf(n2, 3), M.chordName(n2[5], 'maj')]), why: `El vi se arma sobre el 6.º grado (${LN(n2[5])}) y es menor: ${chordOf(n2, 5)}. Es la relativa menor de ${LN(k2)}.` },
          { t: 'quiz', q: `${chordOf(n3, 0)} – ${chordOf(n3, 3)} – ? – ${chordOf(n3, 0)}. ¿Qué acorde crea tensión antes de volver al I? Escucha la progresión completa.`, play: () => playChords([cm(n3, 0), cm(n3, 3), cm(n3, 4), cm(n3, 0)]), ...lOpts(chordOf(n3, 4), [chordOf(n3, 5), chordOf(n3, 1), chordOf(n3, 2)]), why: `El V (${chordOf(n3, 4)}) es el acorde de tensión: pide volver al I.` },
          { t: 'quiz', q: '¿Qué calidad tiene el acorde vii° de una tonalidad mayor?', ...lOpts('Disminuido', ['Mayor', 'Menor', 'Aumentado']), why: 'El vii° es disminuido: 3.ª menor y 5.ª disminuida.' },
        ];
      } },
    { id: 'ritmo', title: 'Ritmo: dividir el pulso', go: 'metro',
      intro: ['El pulso es lo que marcas con el pie. Si lo divides en 2 obtienes corcheas; en 3, tresillos; en 4, semicorcheas.', 'Tocar parejo dentro del pulso es lo que hace que un riff suene firme. En estos ejercicios suena el metrónomo y tú tocas la pantalla al ritmo pedido.'],
      tip: 'Cuenta en voz alta. Corcheas: "uno-y, dos-y…". Tresillos: "uno-y-a, dos-y-a…".',
      ex: () => [
        { t: 'rhythm', q: 'Toca la pantalla en cada pulso (negras) a 70 BPM. Primero suena un compás de cuenta.', bpm: 70, sub: 1 },
        { t: 'rhythm', q: 'Ahora corcheas: dos toques por pulso, a 70 BPM.', bpm: 70, sub: 2 },
        { t: 'rhythm', q: 'Tresillos: tres toques por pulso, a 60 BPM.', bpm: 60, sub: 3 },
        { t: 'quiz', q: '¿Cuántas corcheas caben en un compás de 4/4?', ...lOpts('8', ['4', '6', '12', '16']), why: 'Cuatro pulsos y dos corcheas por pulso: 8.' },
      ] },
    { id: 'quintas', title: 'El círculo de quintas', go: 'circles:fifths',
      intro: ['El círculo de quintas ordena las 12 tonalidades de quinta en quinta. Cada paso a la derecha suma un sostenido; a la izquierda, un bemol. Las tonalidades vecinas comparten seis de sus siete notas.', 'Cada tonalidad mayor tiene una relativa menor con las mismas notas, que empieza en su 6.º grado (tres semitonos más abajo).'],
      tip: 'Gira el círculo de Quintas y mira la armadura en el centro: en pocos días la sabrás de memoria.',
      ex: () => {
        const sh = lPick([['G', 1], ['D', 2], ['A', 3], ['E', 4], ['B', 5]]); const fl = lPick([['F', 1], ['Bb', 2], ['Eb', 3], ['Ab', 4]]);
        const rk = lPick(['C', 'G', 'D', 'F', 'Bb', 'Eb', 'A']); const rn = keyNotesOf(rk);
        const nx = lPick([['C', 'G', 'F'], ['G', 'D', 'C'], ['D', 'A', 'G'], ['F', 'C', 'Bb']]);
        return [
          { t: 'quiz', q: `¿Cuántos sostenidos tiene ${LN(sh[0])} mayor?`, ...lOpts(String(sh[1]), ['1', '2', '3', '4', '5', '6']), why: `${LN(sh[0])} mayor tiene ${sh[1]} ${sh[1] === 1 ? 'sostenido' : 'sostenidos'}: ${sigList(sh[0], '#')}.` },
          { t: 'quiz', q: `¿Cuántos bemoles tiene ${LN(fl[0])} mayor?`, ...lOpts(String(fl[1]), ['1', '2', '3', '4', '5']), why: `${LN(fl[0])} mayor tiene ${fl[1]} ${fl[1] === 1 ? 'bemol' : 'bemoles'}: ${sigList(fl[0], 'b')}.` },
          { t: 'quiz', q: `¿Cuál es la relativa menor de ${LN(rk)} mayor?`, ...lOpts(M.minorName(rn[5]), [M.minorName(rn[1]), M.minorName(rn[2]), M.minorName(rn[4]), M.minorName(rk)]), why: `La relativa empieza en el 6.º grado: ${LN(rn[5])}. ${LN(rk)} mayor y ${M.minorName(rn[5])} comparten todas sus notas.` },
          { t: 'quiz', q: `¿Qué tonalidad está a la derecha de ${LN(nx[0])} mayor en el círculo de quintas?`, ...lOpts(`${LN(nx[1])} mayor`, [`${LN(nx[2])} mayor`, `${LN(keyNotesOf(nx[0])[1])} mayor`, `${LN(keyNotesOf(nx[0])[5])} mayor`]), why: `A la derecha está la 5.ª justa: ${LN(nx[1])}, con un sostenido más (o un bemol menos).` },
        ];
      } },
    { id: 'escalaMayor', title: 'La escala mayor', go: 'scales',
      intro: ['La escala mayor sigue siempre el mismo patrón de tonos (T) y semitonos (S): T T S T T T S. Los semitonos están entre los grados 3–4 y 7–8.', 'Con ese patrón puedes armar la escala mayor desde cualquier nota; las alteraciones aparecen solas para respetarlo.'],
      tip: 'En una sola cuerda, la escala mayor es 2-2-1-2-2-2-1 trastes. Tócala así una vez y entenderás el patrón.',
      ex: () => {
        const one = lPick([['G', 'F#', 'sostenido'], ['F', 'Bb', 'bemol']]); const k = lPick(['D', 'A', 'E', 'Bb', 'Eb']); const kn = keyNotesOf(k);
        const er = lPick([0, 2, 5, 7, 9]); const em = lPick(['maj', 'min']);
        return [
          { t: 'quiz', q: '¿Entre qué grados de la escala mayor hay semitono?', ...lOpts('3–4 y 7–8', ['2–3 y 6–7', '1–2 y 5–6', '4–5 y 7–8']), why: 'T T S T T T S: el semitono cae entre el 3.º y el 4.º grado, y entre el 7.º y la octava.' },
          { t: 'quiz', q: `${LN(one[0])} mayor tiene una sola alteración. ¿Cuál es?`, ...lOpts(LN(one[1]), [LN('F'), LN('Bb'), LN('F#'), LN('C#'), LN('Eb')]), why: `${LN(one[0])} mayor: ${keyNotesOf(one[0]).map(LN).join(' · ')}. Lleva ${LN(one[1])} para respetar el patrón.` },
          { t: 'quiz', q: `¿Cuál es el 5.º grado de ${LN(k)} mayor?`, ...lOpts(LN(kn[4]), [LN(kn[3]), LN(kn[5]), LN(kn[2])]), why: `${LN(k)} mayor: ${kn.map(LN).join(' · ')}. El 5.º grado es ${LN(kn[4])}.` },
          { t: 'quiz', q: 'Escucha la escala: ¿mayor o menor natural?', play: () => playSeq(scaleMidis(er, em === 'maj' ? MAJ_IV : MIN_IV), 300), ...lOpts(em === 'maj' ? 'Mayor' : 'Menor natural', ['Mayor', 'Menor natural']), why: em === 'maj' ? 'Era mayor: la 3.ª es mayor y suena luminosa.' : 'Era menor natural: 3.ª, 6.ª y 7.ª menores le dan el color oscuro.' },
        ];
      } },
    { id: 'relativa', title: 'La menor natural y la relativa', go: 'circles:fifths',
      intro: ['La escala menor natural es 1 2 ♭3 4 5 ♭6 ♭7, con el patrón T S T T S T T.', 'Cada escala mayor comparte sus notas con una menor: su relativa, que empieza en el 6.º grado. {C} mayor y {A} menor tienen exactamente las mismas notas; lo que cambia es la nota de reposo.'],
      tip: 'Para encontrar la relativa menor en la guitarra, baja tres trastes desde la tónica mayor.',
      ex: () => {
        const k = lPick(['G', 'D', 'F', 'Bb', 'E', 'A']); const kn = keyNotesOf(k);
        const m = lPick(['E', 'B', 'D', 'G', 'C']); const mn = minNotesOf(m);
        const er = lPick([0, 2, 4, 7, 9]);
        return [
          { t: 'quiz', q: `¿Cuál es la relativa menor de ${LN(k)} mayor?`, ...lOpts(M.minorName(kn[5]), [M.minorName(kn[2]), M.minorName(kn[1]), M.minorName(k)]), why: `Está en el 6.º grado de ${LN(k)} mayor: ${M.minorName(kn[5])}.` },
          { t: 'quiz', q: `¿Cuál es la relativa mayor de ${M.minorName(m)}?`, ...lOpts(`${LN(mn[2])} mayor`, [`${LN(mn[4])} mayor`, `${LN(mn[5])} mayor`, `${LN(m)} mayor`]), why: `La relativa mayor empieza en el 3.er grado de la menor: ${LN(mn[2])}.` },
          { t: 'quiz', q: '¿En qué grado de la escala mayor empieza su relativa menor?', ...lOpts('6.º', ['2.º', '4.º', '5.º']), why: 'En el 6.º: de {C} mayor sale {A} menor.' },
          (() => { const ty = Math.random() < 0.5; return { t: 'quiz', q: 'Escucha el acorde: ¿mayor o menor?', play: () => A.strum(triMidis(er, ty ? [0, 3, 7, 12] : [0, 4, 7, 12])), ...lOpts(ty ? 'Menor' : 'Mayor', ['Mayor', 'Menor']), why: ty ? 'Era menor, como el i de una tonalidad menor.' : 'Era mayor, como el I de una tonalidad mayor.' }; })(),
        ];
      } },
    { id: 'armaduras', title: 'Armaduras', go: 'circles:fifths',
      intro: ['La armadura indica qué notas van alteradas en toda la pieza. Los sostenidos aparecen siempre en este orden: {F#} {C#} {G#} {D#} {A#} {E#} {B#}. Los bemoles, al revés: {Bb} {Eb} {Ab} {Db} {Gb} {Cb} {Fb}.', 'Trucos: con sostenidos, la tónica mayor está un semitono sobre el último sostenido. Con bemoles, la tónica es el penúltimo bemol (salvo {F} mayor, que tiene uno solo).'],
      tip: 'Una frase para el orden de los sostenidos: "Fa-Do-Sol-Re-La-Mi-Si". Los bemoles, la misma al revés.',
      ex: () => {
        const SH = ['F#', 'C#', 'G#', 'D#', 'A#']; const i = Math.floor(Math.random() * 5); const ORD = ['primer', 'segundo', 'tercer', 'cuarto', 'quinto']; const ORD2 = ['primero', 'segundo', 'tercero', 'cuarto', 'quinto'];
        const fk = lPick([['Bb', 2], ['Eb', 3], ['Ab', 4], ['Db', 5]]); const sk = lPick([['D', 2], ['A', 3], ['E', 4], ['B', 5]]);
        const last = lPick([['C#', 'D'], ['G#', 'A'], ['D#', 'E'], ['F#', 'G']]);
        return [
          { t: 'quiz', q: `¿Cuál es el ${ORD[i]} sostenido de la armadura?`, ...lOpts(LN(SH[i]), SH.map(LN)), why: `El orden es ${SH.map(LN).join(', ')}…; el ${ORD2[i]} es ${LN(SH[i])}.` },
          { t: 'quiz', q: `¿Qué tonalidad mayor tiene ${fk[1]} bemoles?`, ...lOpts(`${LN(fk[0])} mayor`, [`${LN('Bb')} mayor`, `${LN('Eb')} mayor`, `${LN('Ab')} mayor`, `${LN('Db')} mayor`]), why: `${LN(fk[0])} mayor: ${sigList(fk[0], 'b')}. La tónica es el penúltimo bemol.` },
          { t: 'quiz', q: `¿Qué tonalidad mayor tiene ${sk[1]} sostenidos?`, ...lOpts(`${LN(sk[0])} mayor`, [`${LN('D')} mayor`, `${LN('A')} mayor`, `${LN('E')} mayor`, `${LN('B')} mayor`]), why: `${LN(sk[0])} mayor: ${sigList(sk[0], '#')}.` },
          { t: 'quiz', q: `Si el último sostenido de la armadura es ${LN(last[0])}, ¿cuál es la tónica mayor?`, ...lOpts(LN(last[1]), [LN(last[0]), LN('C'), LN('B'), LN('F')]), why: `Un semitono sobre ${LN(last[0])}: ${LN(last[1])}.` },
        ];
      } },
    { id: 'septimas', title: 'Acordes con séptima', go: 'chords',
      intro: ['Si agregas una 7.ª a la tríada obtienes una cuatriada. Las tres más comunes son maj7 (1 3 5 7, luminosa), 7 o de dominante (1 3 5 ♭7, pide resolver) y m7 (1 ♭3 5 ♭7, relajada).', 'En una tonalidad mayor, el único acorde de dominante es el V7: por eso suena tan claro el regreso al I.'],
      tip: 'Un 7 resuelve con naturalidad al acorde que está una 5.ª más abajo: {G}7 → {C}, {D}7 → {G}.',
      ex: () => {
        const k = lPick(['C', 'G', 'D', 'F', 'A']); const kn = keyNotesOf(k);
        const r = lPick([7, 2, 9, 4, 0]); const sp = M.spellChord(r, [0, 4, 7, 10], '7');
        const er = lPick([0, 2, 5, 7]); const isMaj7 = Math.random() < 0.5;
        return [
          { t: 'quiz', q: `En ${LN(k)} mayor, ¿cuál es el acorde de dominante con séptima (V7)?`, ...lOpts(M.chordName(kn[4], '7'), [M.chordName(kn[3], '7'), M.chordName(kn[0], 'maj7'), M.chordName(kn[1], 'm7')]), why: `El V está sobre el 5.º grado (${LN(kn[4])}): ${M.chordName(kn[4], '7')}.` },
          { t: 'mark', q: `Marca las cuatro notas de ${M.chordName(sp.root, '7')}.`, pcs: [0, 4, 7, 10].map((v) => (r + v) % 12), why: `${M.chordName(sp.root, '7')}: ${sp.names.map(LN).join(' · ')} (1, 3, 5 y ♭7).` },
          { t: 'quiz', q: 'Escucha: ¿maj7 o 7 (dominante)?', play: () => A.strum(triMidis(er, isMaj7 ? [0, 4, 7, 11] : [0, 4, 7, 10])), ...lOpts(isMaj7 ? 'maj7' : '7 (dominante)', ['maj7', '7 (dominante)']), why: isMaj7 ? 'Era maj7: la 7.ª mayor suena suave y luminosa.' : 'Era 7: la ♭7 crea tensión y pide resolver.' },
          { t: 'quiz', q: '¿Qué séptima lleva un acorde m7?', ...lOpts('♭7 (séptima menor)', ['7 (séptima mayor)', '6', '𝄫7 (séptima disminuida)']), why: 'm7 = 1 ♭3 5 ♭7.' },
        ];
      } },
    { id: 'cadencias', title: 'Funciones y cadencias', go: 'circles:prog',
      intro: ['Cada acorde cumple una función: reposo (I, vi, iii), alejamiento (IV, ii) y tensión (V, vii°). Son los colores que ves en los Círculos y en Progresiones.', 'Una cadencia es el final de una frase. V → I (auténtica) cierra con fuerza. IV → I (plagal) cierra suave. V → vi (rota) engaña al oído. Terminar en el V (semicadencia) deja la frase abierta.'],
      tip: 'Escucha el final de tus canciones favoritas: casi siempre hay un V → I escondido.',
      ex: () => {
        const k = lPick(['C', 'G', 'D', 'A']); const kn = keyNotesOf(k);
        const cm = (d) => { const ct = M.CHORD_TYPES.find((c) => c[0] === QUAL7[d])[3]; const r = 48 + M.pc(kn[d]); return ct.map((v) => r + v); };
        const closed = Math.random() < 0.5;
        return [
          { t: 'quiz', q: '¿Cómo se llama la cadencia V → I?', ...lOpts('Auténtica', ['Plagal', 'Rota', 'Semicadencia']), why: 'V → I es la cadencia auténtica: el cierre más fuerte.' },
          { t: 'quiz', q: 'Escucha la frase: ¿termina cerrada o queda abierta?', play: () => playChords(closed ? [cm(0), cm(3), cm(4), cm(0)] : [cm(0), cm(3), cm(0), cm(4)]), ...lOpts(closed ? 'Cerrada' : 'Abierta', ['Cerrada', 'Abierta']), why: closed ? 'Terminaba en el I (V → I): cerrada.' : 'Terminaba en el V: queda abierta (semicadencia).' },
          { t: 'quiz', q: '¿Qué cadencia es IV → I?', ...lOpts('Plagal', ['Auténtica', 'Rota', 'Semicadencia']), why: 'IV → I es la plagal, el "amén" de los himnos.' },
          { t: 'quiz', q: `En ${LN(k)} mayor, ${chordOf(kn, 4)} → ${chordOf(kn, 5)} es una cadencia…`, ...lOpts('Rota', ['Auténtica', 'Plagal', 'Semicadencia']), why: `${chordOf(kn, 4)} es el V y ${chordOf(kn, 5)} el vi: el oído espera el I y recibe otro acorde. Es una cadencia rota.` },
        ];
      } },
    { id: 'inversiones', title: 'Inversiones', go: 'chords',
      intro: ['Un acorde está invertido cuando en el bajo suena una nota distinta de la fundamental: en 1.ª inversión, la 3.ª; en 2.ª inversión, la 5.ª.', 'Se escribe con barra: {C}/{E} es {C} mayor con {E} en el bajo. Las inversiones permiten que el bajo avance por notas vecinas en vez de saltar.'],
      tip: 'Prueba {C} – {G}/{B} – {A}m: el bajo baja {C} – {B} – {A} sin saltos.',
      ex: () => {
        const r1 = lPick([0, 7, 2, 5]); const s1 = M.spellChord(r1, [0, 4, 7], 'maj');
        const r2 = lPick([7, 2, 9, 4]); const s2 = M.spellChord(r2, [0, 4, 7], 'maj');
        const r3 = lPick([2, 9, 4, 0]); const s3 = M.spellChord(r3, [0, 4, 7], 'maj');
        return [
          { t: 'quiz', q: `${M.chordName(s1.root, 'maj')}/${LN(s1.names[1])} es…`, ...lOpts('1.ª inversión', ['Estado fundamental', '2.ª inversión', '3.ª inversión']), why: `${LN(s1.names[1])} es la 3.ª de ${M.chordName(s1.root, 'maj')}: con la 3.ª en el bajo es 1.ª inversión.` },
          { t: 'quiz', q: `¿Qué nota va en el bajo en la 2.ª inversión de ${M.chordName(s2.root, 'maj')}?`, ...lOpts(LN(s2.names[2]), [LN(s2.names[0]), LN(s2.names[1]), LN(M.letterFor(s2.root, 6, r2 + 9) || 'A')]), why: `La 2.ª inversión lleva la 5.ª en el bajo: ${LN(s2.names[2])}.` },
          { t: 'quiz', q: `¿Cómo se escribe ${M.chordName(s3.root, 'maj')} en 1.ª inversión?`, ...lOpts(`${M.chordName(s3.root, 'maj')}/${LN(s3.names[1])}`, [`${M.chordName(s3.root, 'maj')}/${LN(s3.names[2])}`, `${LN(s3.names[1])}/${M.chordName(s3.root, 'maj')}`]), why: `Acorde/nota del bajo: ${M.chordName(s3.root, 'maj')}/${LN(s3.names[1])}.` },
          { t: 'quiz', q: '¿Qué inversión solo existe en acordes de cuatro notas?', ...lOpts('3.ª inversión', ['1.ª inversión', '2.ª inversión', 'Estado fundamental']), why: 'La 3.ª inversión pone la 7.ª en el bajo; una tríada no tiene 7.ª.' },
        ];
      } },
    { id: 'modos', title: 'Los modos', go: 'scales',
      intro: ['Si tocas las notas de {C} mayor empezando en otro grado, obtienes un modo: {D} dórico, {E} frigio, {F} lidio, {G} mixolidio, {A} eólico y {B} locrio.', 'Cada modo tiene un color propio, que le da la nota que lo distingue: en el dórico, la 6.ª mayor; en el frigio, la ♭2; en el lidio, la ♯4; en el mixolidio, la ♭7.'],
      tip: 'Toca un modo sobre la nota grave al aire (bordón) para oír su color; en Escalas tienes el bordón de la tónica.',
      ex: () => {
        const MODES = [['dórico', '2.º', 'la 6.ª mayor', [0, 2, 3, 5, 7, 9, 10]], ['frigio', '3.er', 'la ♭2', [0, 1, 3, 5, 7, 8, 10]], ['lidio', '4.º', 'la ♯4', [0, 2, 4, 6, 7, 9, 11]], ['mixolidio', '5.º', 'la ♭7', [0, 2, 4, 5, 7, 9, 10]]];
        const m1 = lPick(MODES); const m2 = lPick(MODES);
        const dor = Math.random() < 0.5;
        return [
          { t: 'quiz', q: `¿Desde qué grado de la escala mayor nace el modo ${m1[0]}?`, ...lOpts(m1[1], ['2.º', '3.er', '4.º', '5.º', '6.º']), why: `El ${m1[0]} empieza en el ${m1[1]} grado de la escala mayor.` },
          { t: 'quiz', q: `¿Qué nota distingue al modo ${m2[0]}?`, ...lOpts(m2[2], MODES.map((x) => x[2])), why: `El ${m2[0]} se reconoce por ${m2[2]}.` },
          { t: 'quiz', q: '¿Qué modo tiene la ♭2?', ...lOpts('Frigio', ['Dórico', 'Lidio', 'Mixolidio']), why: 'El frigio (y el locrio) tienen ♭2; de estos cuatro, solo el frigio.' },
          { t: 'quiz', q: 'Escucha la escala sobre {A}: ¿dórico o eólico? Fíjate en la 6.ª nota.', play: () => playSeq(scaleMidis(9, dor ? [0, 2, 3, 5, 7, 9, 10] : [0, 2, 3, 5, 7, 8, 10]), 330), ...lOpts(dor ? 'Dórico' : 'Eólico', ['Dórico', 'Eólico']), why: dor ? 'Era dórico: la 6.ª es mayor ({F#}) y suena más luminosa.' : 'Era eólico: la 6.ª es menor ({F}) y suena más oscura.' },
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
    box.innerHTML = `<section class="card learn-head"><h2>📘 ${t('learn.title')}</h2><p class="muted small">${t('learn.sub', { n: LESSONS.length })}</p>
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
    // introducción
    box.innerHTML = `${head()}<section class="card ls-intro">${ls.intro.map((p) => `<p>${esc(lnTxt(p))}</p>`).join('')}<button class="btn primary big" id="ls-start">${t('learn.start')}</button></section>`;
    bindBack();
    $('#ls-start', box).onclick = () => { exs = ls.ex(); i = 0; res.length = 0; step(); };
    function step() {
      stopAll();
      if (i >= exs.length) { finish(); return; }
      const ex = exs[i];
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
        const NEED = 8 * ex.sub > 16 ? 16 : 8 * ex.sub;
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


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


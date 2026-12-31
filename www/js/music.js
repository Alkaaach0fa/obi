/* OBI 2.1 — teoría musical: notas, afinaciones de guitarra (6/7/8) y bajo (4/5/6), catálogo de escalas, acordes y dibujo del mástil.
   Las cuerdas se numeran como en la tablatura: 1 = la más aguda. Una afinación es una lista de notas MIDI de la cuerda 1 a la última. */
window.OBI_MUSIC = (() => {
  const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const LATIN = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
  const LATIN_IN = { do: 'C', re: 'D', mi: 'E', fa: 'F', sol: 'G', la: 'A', si: 'B' };

  let notation = 'us'; // 'us' (C D E) | 'lat' (Do Re Mi)
  const setNotation = (n) => { notation = n; };
  const mod12 = (n) => ((n % 12) + 12) % 12;

  // Nombre interno: letra + accidentes ('#', 'b', '##', 'bb'). Visible: con ♯ ♭ 𝄪 𝄫 y en la notación elegida.
  const accSym = (a) => a.replace(/##/g, '𝄪').replace(/bb/g, '𝄫').replace(/#/g, '♯').replace(/b/g, '♭');
  const show = (name, mode = notation) => {
    if (!name) return '';
    const L = name[0];
    const acc = accSym(name.slice(1));
    return (mode === 'lat' ? LATIN[L] : L) + acc;
  };
  const pc = (name) => {
    if (!name) return -1;
    const L = name[0].toUpperCase();
    if (!(L in LETTER_PC)) return -1;
    let p = LETTER_PC[L];
    for (const ch of name.slice(1)) { if (ch === '#' || ch === '♯') p++; else if (ch === 'b' || ch === '♭') p--; }
    return mod12(p);
  };
  /* Motor de enarmonía (preferencia global, clave canónica = altura MIDI / clase de altura):
     enh 'auto' → Do♯ Mi♭ Fa♯ La♭ Si♭ (lo más habitual en partituras de guitarra); 'sharp' → todo con ♯; 'flat' → todo con ♭.
     flat = true/false explícito fuerza la grafía (lo usan las afinaciones bemolizadas y el deletreo por tonalidad). */
  const AUTO = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const prefs = { enh: 'auto', minFmt: 'join' };
  const setPrefs = (p = {}) => { if (['auto', 'sharp', 'flat'].includes(p.enh)) prefs.enh = p.enh; if (['join', 'space'].includes(p.minFmt)) prefs.minFmt = p.minFmt; };
  const nameOf = (p, flat) => (flat === true ? FLAT : flat === false ? SHARP : prefs.enh === 'sharp' ? SHARP : prefs.enh === 'flat' ? FLAT : AUTO)[mod12(p)];
  let a4 = 440; // frecuencia de referencia configurable (432, 440, 442…)
  const setA4 = (hz) => { a4 = Math.max(400, Math.min(480, +hz || 440)); };
  const freq = (m) => a4 * Math.pow(2, (m - 69) / 12);
  const midiName = (m, flat) => nameOf(m, flat) + (Math.floor(m / 12) - 1);

  // Interpreta un nombre de nota escrito por la persona: C, c#, Eb, Do, sol#, réb, Si♭...
  function parseNote(tok) {
    if (!tok) return null;
    const s = tok.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('♯', '#').replace('♭', 'b');
    let m = s.match(/^(do|re|mi|fa|sol|la|si)(#{1,2}|b{1,2})?$/);
    if (m) return LATIN_IN[m[1]] + (m[2] || '');
    m = s.match(/^([a-g])(#{1,2}|b{1,2})?$/);
    if (m) return m[1].toUpperCase() + (m[2] || '');
    return null;
  }

  /* ---------- Afinaciones (6, 7 y 8 cuerdas) ---------- */
  // Notas escritas de grave a aguda, como las dice un guitarrista; se guardan de aguda a grave (cuerda 1 primero).
  const T = (id, strings, es, en, lowToHigh, inst = 'guitar') => ({ id, strings, es, en, inst, notes: lowToHigh.slice().reverse() });
  const B = (id, strings, es, en, lowToHigh) => T(id, strings, es, en, lowToHigh, 'bass');
  // afinaciones que se nombran con bemoles (Mi♭, Si♭…): el dato vive aquí, no en la interfaz
  const FLAT_TUNINGS = new Set(['eb6', 'bb7', 'f8', 'c6', 'dropd8', 'eb4b']);
  const TUNINGS = [
    T('std6', 6, 'Estándar', 'Standard', [40, 45, 50, 55, 59, 64]),
    T('dropd', 6, 'Drop D', 'Drop D', [38, 45, 50, 55, 59, 64]),
    T('eb6', 6, 'Medio tono abajo (Mi♭)', 'Half step down (E♭)', [39, 44, 49, 54, 58, 63]),
    T('d6', 6, 'Un tono abajo (Re)', 'Whole step down (D)', [38, 43, 48, 53, 57, 62]),
    T('dropcs', 6, 'Drop C♯', 'Drop C♯', [37, 44, 49, 54, 58, 63]),
    T('dropc', 6, 'Drop C', 'Drop C', [36, 43, 48, 53, 57, 62]),
    T('c6', 6, 'Do estándar', 'C standard', [36, 41, 46, 51, 55, 60]),
    T('b6', 6, 'Si estándar (barítono)', 'B standard (baritone)', [35, 40, 45, 50, 54, 59]),
    T('dropb', 6, 'Drop B', 'Drop B', [35, 42, 47, 52, 56, 61]),
    T('a6', 6, 'La estándar (barítono)', 'A standard (baritone)', [33, 38, 43, 48, 52, 57]),
    T('dropa6', 6, 'Drop A', 'Drop A', [33, 40, 45, 50, 54, 59]),
    T('openg', 6, 'Abierta de Sol', 'Open G', [38, 43, 50, 55, 59, 62]),
    T('opend', 6, 'Abierta de Re', 'Open D', [38, 45, 50, 54, 57, 62]),
    T('opene', 6, 'Abierta de Mi', 'Open E', [40, 47, 52, 56, 59, 64]),
    T('opena', 6, 'Abierta de La', 'Open A', [40, 45, 52, 57, 61, 64]),
    T('openc', 6, 'Abierta de Do', 'Open C', [36, 43, 48, 55, 60, 64]),
    T('opendm', 6, 'Abierta de Re menor', 'Open D minor', [38, 45, 50, 53, 57, 62]),
    T('dadgad', 6, 'DADGAD', 'DADGAD', [38, 45, 50, 55, 57, 62]),
    T('std7', 7, 'Estándar 7 (Si)', '7-string standard (B)', [35, 40, 45, 50, 55, 59, 64]),
    T('dropa7', 7, 'Drop A (7)', 'Drop A (7)', [33, 40, 45, 50, 55, 59, 64]),
    T('bb7', 7, 'Medio tono abajo (Si♭)', 'Half step down (B♭)', [34, 39, 44, 49, 54, 58, 63]),
    T('a7', 7, 'La estándar (7)', 'A standard (7)', [33, 38, 43, 48, 53, 57, 62]),
    T('dropg7', 7, 'Drop G (7)', 'Drop G (7)', [31, 38, 43, 48, 53, 57, 62]),
    T('g7', 7, 'Sol estándar (7)', 'G standard (7)', [31, 36, 41, 46, 51, 55, 60]),
    T('dropf7', 7, 'Drop F (7)', 'Drop F (7)', [29, 36, 41, 46, 51, 55, 60]),
    T('openg7', 7, 'Abierta de Sol (7)', 'Open G (7)', [31, 38, 43, 50, 55, 59, 62]),
    T('opend7', 7, 'Abierta de Re (7)', 'Open D (7)', [33, 38, 45, 50, 54, 57, 62]),
    T('std8', 8, 'Estándar 8 (Fa♯)', '8-string standard (F♯)', [30, 35, 40, 45, 50, 55, 59, 64]),
    T('f8', 8, 'Fa estándar (8)', 'F standard (8)', [29, 34, 39, 44, 49, 54, 58, 63]),
    T('drope8', 8, 'Drop E (8)', 'Drop E (8)', [28, 35, 40, 45, 50, 55, 59, 64]),
    T('e8', 8, 'Mi estándar (8)', 'E standard (8)', [28, 33, 38, 43, 48, 53, 57, 62]),
    T('dropd8', 8, 'Drop D♯ / Drop E♭ (8)', 'Drop D♯ (8)', [27, 34, 39, 44, 49, 54, 58, 63]),
    T('opene8', 8, 'Abierta de Mi (8)', 'Open E (8)', [28, 35, 40, 47, 52, 56, 59, 64]),
    B('std4b', 4, 'Estándar (Mi La Re Sol)', 'Standard (E A D G)', [28, 33, 38, 43]),
    B('dropd4b', 4, 'Drop D', 'Drop D', [26, 33, 38, 43]),
    B('eb4b', 4, 'Medio tono abajo (Mi♭)', 'Half step down (E♭)', [27, 32, 37, 42]),
    B('d4b', 4, 'Re estándar', 'D standard', [26, 31, 36, 41]),
    B('dropc4b', 4, 'Drop C', 'Drop C', [24, 31, 36, 41]),
    B('bead4b', 4, 'BEAD (Si Mi La Re)', 'BEAD', [23, 28, 33, 38]),
    B('tenor4b', 4, 'Tenor (La Re Sol Do)', 'Tenor (A D G C)', [33, 38, 43, 48]),
    B('std5b', 5, 'Estándar 5 (Si grave)', '5-string standard (low B)', [23, 28, 33, 38, 43]),
    B('dropa5b', 5, 'Drop A (5)', 'Drop A (5)', [21, 28, 33, 38, 43]),
    B('a5b', 5, 'La estándar (5)', 'A standard (5)', [21, 26, 31, 36, 41]),
    B('tenor5b', 5, 'Tenor 5 (Do agudo)', '5-string tenor (high C)', [28, 33, 38, 43, 48]),
    B('std6b', 6, 'Estándar 6 (Si–Do)', '6-string standard (B–C)', [23, 28, 33, 38, 43, 48]),
    B('fs6b', 6, 'Fa♯ grave (6)', 'Low F♯ (6)', [18, 23, 28, 33, 38, 43]),
    B('a6b', 6, 'La estándar (6)', 'A standard (6)', [21, 26, 31, 36, 41, 46]),
  ];
  TUNINGS.forEach((x) => { x.flat = FLAT_TUNINGS.has(x.id); });
  const tuningById = (id) => TUNINGS.find((t) => t.id === id) || TUNINGS[0];

  /* ---------- Catálogo de escalas ---------- */
  // [id, nombre ES, nombre EN, intervalos, alias para el buscador]
  const G = (key, es, en, list) => ({ key, es, en, list });
  const SCALE_GROUPS = [
    G('penta', 'Pentatónicas', 'Pentatonic', [
      ['pmin', 'Pentatónica menor', 'Minor pentatonic', [0, 3, 5, 7, 10], 'rock blues solo caja'],
      ['pmaj', 'Pentatónica mayor', 'Major pentatonic', [0, 2, 4, 7, 9], 'country gong'],
      ['egypt', 'Egipcia (suspendida)', 'Egyptian (suspended)', [0, 2, 5, 7, 10], 'shang suspended pentatonic'],
      ['manGong', 'Man gong (blues menor penta)', 'Man gong (blues minor pentatonic)', [0, 3, 5, 8, 10], 'yu malkauns blues menor penta minor blues pentatonic'],
      ['ritusen', 'Ritusen (Yo)', 'Ritusen (Yo)', [0, 2, 5, 7, 9], 'yo japonesa zhi blues mayor penta major blues pentatonic'],
      ['domPent', 'Pentatónica dominante', 'Dominant pentatonic', [0, 2, 4, 7, 10], 'mixolidia penta'],
      ['m6Pent', 'Pentatónica menor 6', 'Minor 6 pentatonic', [0, 3, 5, 7, 9], 'dorica penta'],
      ['majb6Pent', 'Pentatónica mayor ♭6', 'Major ♭6 pentatonic', [0, 2, 4, 7, 8], ''],
      ['hirajoshi', 'Hirajoshi', 'Hirajoshi', [0, 2, 3, 7, 8], 'japonesa japanese'],
      ['insen', 'In sen', 'In sen', [0, 1, 5, 7, 10], 'japonesa japanese'],
      ['iwato', 'Iwato', 'Iwato', [0, 1, 5, 6, 10], 'japonesa japanese'],
      ['kumoi', 'Kumoi', 'Kumoi', [0, 2, 3, 7, 9], 'japonesa japanese shivranjani'],
      ['pelog', 'Pentatónica frigia', 'Phrygian pentatonic', [0, 1, 3, 7, 8], 'pelog frigio phrygian penta'],
      ['chinese', 'China', 'Chinese', [0, 4, 6, 7, 11], 'lidia penta'],
      ['pminB5', 'Pentatónica menor ♭5', 'Minor ♭5 pentatonic', [0, 3, 5, 6, 10], 'locria penta locrian pentatonic b5'],
      ['hamsadhwani', 'Hamsadhwani (raga)', 'Hamsadhwani (raga)', [0, 2, 4, 7, 11], 'india indian pentatonica mayor 7 major 7 pentatonic'],
      ['kalavati', 'Kalavati (raga)', 'Kalavati (raga)', [0, 4, 7, 9, 10], 'india indian'],
      ['hindol', 'Hindol (raga)', 'Hindol (raga)', [0, 4, 6, 9, 11], 'india indian lidia'],
      ['okinawa', 'Okinawa (Ryūkyū)', 'Okinawa (Ryūkyū)', [0, 4, 5, 7, 11], 'ryukyu japonesa japanese'],
    ]),
    G('hexa', 'Hexatónicas', 'Hexatonic', [
      ['whole', 'Tonos enteros', 'Whole tone', [0, 2, 4, 6, 8, 10], 'simetrica symmetric'],
      ['augmented', 'Aumentada', 'Augmented', [0, 3, 4, 7, 8, 11], 'simetrica symmetric'],
      ['prometheus', 'Prometeo', 'Prometheus', [0, 2, 4, 6, 9, 10], 'scriabin mistica'],
      ['tritone', 'Tritono', 'Tritone', [0, 1, 4, 6, 7, 10], 'petrushka simetrica'],
      ['majHex', 'Hexatónica mayor', 'Major hexatonic', [0, 2, 4, 5, 7, 9], ''],
      ['minHex', 'Hexatónica menor', 'Minor hexatonic', [0, 2, 3, 5, 7, 10], ''],
      ['istrian', 'Istriana', 'Istrian', [0, 1, 3, 4, 6, 7], 'istria croata croatian'],
      ['prometheusNeap', 'Prometeo napolitana', 'Neapolitan Prometheus', [0, 1, 4, 6, 9, 10], 'scriabin mistica'],
    ]),
    G('blues', 'Blues', 'Blues', [
      ['blues', 'Blues menor', 'Minor blues', [0, 3, 5, 6, 7, 10], 'blue note b5'],
      ['bluesM', 'Blues mayor', 'Major blues', [0, 2, 3, 4, 7, 9], ''],
      ['bluesMin9', 'Blues menor con 9.ª', 'Minor blues with 9th', [0, 2, 3, 5, 6, 7, 10], 'blues 7 notas heptatonica'],
      ['compositeBlues', 'Blues compuesta', 'Composite blues', [0, 2, 3, 4, 5, 6, 7, 9, 10], 'blues nonatonica mayor menor'],
    ]),
    G('modes', 'Modos griegos (mayor)', 'Major modes', [
      ['ionian', 'Jónico (mayor)', 'Ionian (major)', [0, 2, 4, 5, 7, 9, 11], 'mayor major diatonica ajam'],
      ['dorian', 'Dórico', 'Dorian', [0, 2, 3, 5, 7, 9, 10], 'santana funk kafi raga'],
      ['phrygian', 'Frigio', 'Phrygian', [0, 1, 3, 5, 7, 8, 10], 'metal kurd bhairavi'],
      ['lydian', 'Lidio', 'Lydian', [0, 2, 4, 6, 7, 9, 11], 'yaman kalyan'],
      ['mixolydian', 'Mixolidio', 'Mixolydian', [0, 2, 4, 5, 7, 9, 10], 'dominante'],
      ['aeolian', 'Eólico (menor natural)', 'Aeolian (natural minor)', [0, 2, 3, 5, 7, 8, 10], 'menor minor'],
      ['locrian', 'Locrio', 'Locrian', [0, 1, 3, 5, 6, 8, 10], 'metal semidisminuido'],
    ]),
    G('harmMin', 'Menor armónica y sus modos', 'Harmonic minor modes', [
      ['harmonicMinor', 'Menor armónica', 'Harmonic minor', [0, 2, 3, 5, 7, 8, 11], 'neoclasica nahawand kirwani'],
      ['locrianN6', 'Locrio ♮6', 'Locrian ♮6', [0, 1, 3, 5, 6, 9, 10], ''],
      ['ionianSharp5', 'Jónico ♯5', 'Ionian ♯5', [0, 2, 4, 5, 8, 9, 11], 'aumentado'],
      ['dorianSharp4', 'Dórico ♯4 (rumana menor)', 'Dorian ♯4 (Ukrainian dorian)', [0, 2, 3, 6, 7, 9, 10], 'romanian ukrainian misheberak nikriz'],
      ['phrygianDom', 'Frigio dominante', 'Phrygian dominant', [0, 1, 4, 5, 7, 8, 10], 'ahava raba freygish española spanish metal hijaz'],
      ['lydianSharp2', 'Lidio ♯2', 'Lydian ♯2', [0, 3, 4, 6, 7, 9, 11], ''],
      ['ultralocrian', 'Superlocrio 𝄫7', 'Ultralocrian', [0, 1, 3, 4, 6, 8, 9], 'super locrian bb7'],
    ]),
    G('melMin', 'Menor melódica y sus modos', 'Melodic minor modes', [
      ['melodicMinor', 'Menor melódica', 'Melodic minor', [0, 2, 3, 5, 7, 9, 11], 'jazz minor menor jazz'],
      ['dorianB2', 'Dórico ♭2', 'Dorian ♭2', [0, 1, 3, 5, 7, 9, 10], 'frigio 6 phrygian 6'],
      ['lydianAug', 'Lidio aumentado', 'Lydian augmented', [0, 2, 4, 6, 8, 9, 11], ''],
      ['lydianDom', 'Lidio dominante', 'Lydian dominant', [0, 2, 4, 6, 7, 9, 10], 'acustica acoustic overtone bartok'],
      ['mixolydianB6', 'Mixolidio ♭6', 'Mixolydian ♭6', [0, 2, 4, 5, 7, 8, 10], 'hindu aeolian dominant charukesi'],
      ['locrianN2', 'Locrio ♮2 (semidisminuida)', 'Locrian ♮2 (half-diminished)', [0, 2, 3, 5, 6, 8, 10], 'aeolian b5'],
      ['altered', 'Alterada (superlocria)', 'Altered (super locrian)', [0, 1, 3, 4, 6, 8, 10], 'super locrian alt'],
    ]),
    G('harmMaj', 'Mayor armónica y sus modos', 'Harmonic major modes', [
      ['harmonicMajor', 'Mayor armónica', 'Harmonic major', [0, 2, 4, 5, 7, 8, 11], ''],
      ['dorianB5', 'Dórico ♭5', 'Dorian ♭5', [0, 2, 3, 5, 6, 9, 10], ''],
      ['phrygianB4', 'Frigio ♭4', 'Phrygian ♭4', [0, 1, 3, 4, 7, 8, 10], ''],
      ['lydianB3', 'Lidio ♭3', 'Lydian ♭3', [0, 2, 3, 6, 7, 9, 11], 'melodica 4'],
      ['mixolydianB2', 'Mixolidio ♭2', 'Mixolydian ♭2', [0, 1, 4, 5, 7, 9, 10], ''],
      ['lydianAugS2', 'Lidio aumentado ♯2', 'Lydian augmented ♯2', [0, 3, 4, 6, 8, 9, 11], ''],
      ['locrianBB7', 'Locrio 𝄫7', 'Locrian 𝄫7', [0, 1, 3, 5, 6, 8, 9], ''],
    ]),
    G('dblHarm', 'Doble armónica y sus modos', 'Double harmonic modes', [
      ['doubleHarmonic', 'Doble armónica (bizantina)', 'Double harmonic (Byzantine)', [0, 1, 4, 5, 7, 8, 11], 'arabe arabic bhairav gypsy major hijaz kar'],
      ['lydianS2S6', 'Lidio ♯2 ♯6', 'Lydian ♯2 ♯6', [0, 3, 4, 6, 7, 10, 11], ''],
      ['ultraphrygian', 'Ultrafrigio', 'Ultraphrygian', [0, 1, 3, 4, 7, 8, 9], ''],
      ['hungarianMinor', 'Húngara menor', 'Hungarian minor', [0, 2, 3, 6, 7, 8, 11], 'gitana gypsy minor nawa athar'],
      ['oriental', 'Oriental', 'Oriental', [0, 1, 4, 5, 6, 9, 10], ''],
      ['ionianS2S5', 'Jónico ♯2 ♯5', 'Ionian ♯2 ♯5', [0, 3, 4, 5, 8, 9, 11], ''],
      ['locrianBB3BB7', 'Locrio 𝄫3 𝄫7', 'Locrian 𝄫3 𝄫7', [0, 1, 2, 5, 6, 8, 9], ''],
    ]),
    G('symm', 'Simétricas (Messiaen)', 'Symmetric (Messiaen)', [
      ['dimWH', 'Disminuida tono-semitono', 'Diminished (whole-half)', [0, 2, 3, 5, 6, 8, 9, 11], 'octatonica octatonic messiaen 2'],
      ['dimHW', 'Disminuida semitono-tono', 'Diminished (half-whole)', [0, 1, 3, 4, 6, 7, 9, 10], 'dominante disminuida octatonic'],
      ['chromatic', 'Cromática', 'Chromatic', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], '12 notas'],
      ['messiaen3', 'Messiaen modo 3', 'Messiaen mode 3', [0, 2, 3, 4, 6, 7, 8, 10, 11], ''],
      ['messiaen4', 'Messiaen modo 4', 'Messiaen mode 4', [0, 1, 2, 5, 6, 7, 8, 11], ''],
      ['messiaen5', 'Messiaen modo 5', 'Messiaen mode 5', [0, 1, 5, 6, 7, 11], ''],
      ['messiaen6', 'Messiaen modo 6', 'Messiaen mode 6', [0, 2, 4, 5, 6, 8, 10, 11], ''],
      ['messiaen7', 'Messiaen modo 7', 'Messiaen mode 7', [0, 1, 2, 3, 5, 6, 7, 8, 9, 11], ''],
      ['twoSemiTritone', 'Tritono de dos semitonos', 'Two-semitone tritone', [0, 1, 2, 6, 7, 8], ''],
    ]),
    G('bebop', 'Bebop', 'Bebop', [
      ['bebopDom', 'Bebop dominante', 'Bebop dominant', [0, 2, 4, 5, 7, 9, 10, 11], 'jazz'],
      ['bebopMaj', 'Bebop mayor', 'Bebop major', [0, 2, 4, 5, 7, 8, 9, 11], 'jazz barry harris sexta disminuida diminished sixth'],
      ['bebopDor', 'Bebop dórica', 'Bebop dorian', [0, 2, 3, 4, 5, 7, 9, 10], 'jazz menor minor'],
      ['bebopMelMin', 'Bebop menor melódica', 'Bebop melodic minor', [0, 2, 3, 5, 7, 8, 9, 11], 'jazz barry harris menor sexta disminuida minor sixth diminished'],
      ['bebopLoc', 'Bebop locria', 'Bebop locrian', [0, 1, 3, 5, 6, 7, 8, 10], 'jazz'],
    ]),
    G('neapMaj', 'Napolitana mayor y sus modos', 'Neapolitan major modes', [
      ['neapolitanMaj', 'Napolitana mayor', 'Neapolitan major', [0, 1, 3, 5, 7, 9, 11], 'frigio melodica'],
      ['leadingWhole', 'Tonos enteros con sensible', 'Leading whole tone', [0, 2, 4, 6, 8, 10, 11], 'lidio aumentado 6 lydian augmented 6'],
      ['lydDomAug', 'Lidio dominante aumentado', 'Lydian dominant augmented', [0, 2, 4, 6, 8, 9, 10], ''],
      ['lydMinor', 'Lidio menor', 'Lydian minor', [0, 2, 4, 6, 7, 8, 10], ''],
      ['arabian', 'Árabe (mayor locria)', 'Arabian (major locrian)', [0, 2, 4, 5, 6, 8, 10], 'major locrian'],
      ['alteredN2', 'Alterada ♮2', 'Altered ♮2', [0, 2, 3, 4, 6, 8, 10], 'superlocria'],
      ['alteredBB3', 'Alterada 𝄫3', 'Altered 𝄫3', [0, 1, 2, 4, 6, 8, 10], 'superlocria'],
    ]),
    G('neapMin', 'Napolitana menor y sus modos', 'Neapolitan minor modes', [
      ['neapolitanMin', 'Napolitana menor', 'Neapolitan minor', [0, 1, 3, 5, 7, 8, 11], 'frigio armonica'],
      ['lydianS6', 'Lidio ♯6', 'Lydian ♯6', [0, 2, 4, 6, 7, 10, 11], ''],
      ['mixoAug', 'Mixolidio aumentado', 'Mixolydian augmented', [0, 2, 4, 5, 8, 9, 10], ''],
      ['gypsy', 'Gitana', 'Gypsy', [0, 2, 3, 6, 7, 8, 10], 'romani'],
      ['locrianDom', 'Locrio dominante', 'Locrian dominant', [0, 1, 4, 5, 6, 8, 10], ''],
      ['ionianS2', 'Jónico ♯2', 'Ionian ♯2', [0, 3, 4, 5, 7, 9, 11], ''],
      ['ultralocrianBB3', 'Ultralocrio 𝄫3', 'Ultralocrian 𝄫3', [0, 1, 2, 4, 6, 8, 9], ''],
    ]),
    G('world', 'Exóticas y del mundo', 'Exotic & world', [
      ['enigmatic', 'Enigmática', 'Enigmatic', [0, 1, 4, 6, 8, 10, 11], 'verdi'],
      ['persian', 'Persa', 'Persian', [0, 1, 4, 5, 6, 8, 11], ''],
      ['hungarianMaj', 'Húngara mayor', 'Hungarian major', [0, 3, 4, 6, 7, 9, 10], ''],
      ['spanish8', 'Española de 8 notas', 'Spanish 8-tone', [0, 1, 3, 4, 5, 6, 8, 10], 'flamenco judia'],
      ['flamenco', 'Flamenca', 'Flamenco', [0, 1, 3, 4, 5, 7, 8, 10], 'andaluza'],
      ['todi', 'Todi (raga)', 'Todi (raga)', [0, 1, 3, 6, 7, 8, 11], 'india indian'],
      ['purvi', 'Purvi (raga)', 'Purvi (raga)', [0, 1, 4, 6, 7, 8, 11], 'india indian'],
      ['marwa', 'Marwa (raga)', 'Marwa (raga)', [0, 1, 4, 6, 7, 9, 11], 'india indian'],
      ['algerian', 'Argelina', 'Algerian', [0, 2, 3, 5, 6, 7, 8, 11], 'argelia algeria'],
    ]),
  ];
  // Estilos de uso: no forman parte del nombre; sirven para buscar ("metal", "jazz"…) y se muestran como etiqueta.
  const STYLES = {
    rock: ['Rock', 'Rock'], blues: ['Blues', 'Blues'], metal: ['Metal', 'Metal'], jazz: ['Jazz', 'Jazz'], funk: ['Funk', 'Funk'],
    pop: ['Pop', 'Pop'], country: ['Country', 'Country'], fusion: ['Fusión', 'Fusion'], neo: ['Neoclásico', 'Neoclassical'],
    flamenco: ['Flamenco', 'Flamenco'], mideast: ['Medio Oriente', 'Middle Eastern'], asia: ['Asia oriental', 'East Asian'],
    india: ['India', 'Indian'], folk: ['Folk', 'Folk'], film: ['Cine y ambiente', 'Film & ambient'], classical: ['Clásica', 'Classical'],
  };
  const SCALE_STYLES = {
    pmin: 'rock blues metal pop funk', pmaj: 'country rock pop blues', egypt: 'folk rock', manGong: 'blues india', ritusen: 'asia folk',
    domPent: 'blues rock country', m6Pent: 'funk fusion jazz', majb6Pent: 'fusion film', hirajoshi: 'asia metal film', insen: 'asia film',
    iwato: 'asia metal', kumoi: 'asia india', pelog: 'metal asia', chinese: 'asia film', pminB5: 'metal blues', hamsadhwani: 'india fusion',
    kalavati: 'india', hindol: 'india film', okinawa: 'asia',
    whole: 'jazz film classical', augmented: 'jazz fusion', prometheus: 'classical film', tritone: 'classical jazz', majHex: 'folk pop',
    minHex: 'rock folk', istrian: 'folk film', prometheusNeap: 'classical film',
    blues: 'blues rock jazz', bluesM: 'blues country rock', bluesMin9: 'blues jazz rock', compositeBlues: 'blues jazz',
    ionian: 'pop rock folk country classical', dorian: 'funk jazz rock fusion', phrygian: 'metal flamenco', lydian: 'film fusion rock',
    mixolydian: 'rock blues funk country', aeolian: 'rock metal pop', locrian: 'metal jazz',
    harmonicMinor: 'neo metal classical', locrianN6: 'metal neo', ionianSharp5: 'jazz neo', dorianSharp4: 'folk mideast',
    phrygianDom: 'metal flamenco mideast neo', lydianSharp2: 'jazz film', ultralocrian: 'metal neo',
    melodicMinor: 'jazz fusion', dorianB2: 'jazz', lydianAug: 'jazz fusion', lydianDom: 'jazz fusion film', mixolydianB6: 'metal rock film',
    locrianN2: 'jazz', altered: 'jazz fusion',
    harmonicMajor: 'classical jazz film', dorianB5: 'jazz', phrygianB4: 'metal mideast', lydianB3: 'jazz', mixolydianB2: 'mideast metal',
    lydianAugS2: 'jazz', locrianBB7: 'metal',
    doubleHarmonic: 'mideast metal rock india', lydianS2S6: 'mideast', ultraphrygian: 'metal mideast', hungarianMinor: 'metal neo folk',
    oriental: 'mideast', ionianS2S5: 'mideast', locrianBB3BB7: 'metal',
    dimWH: 'jazz metal', dimHW: 'jazz fusion metal', chromatic: 'jazz metal classical', messiaen3: 'classical film', messiaen4: 'classical film',
    messiaen5: 'classical film', messiaen6: 'classical film', messiaen7: 'classical film', twoSemiTritone: 'classical metal',
    bebopDom: 'jazz', bebopMaj: 'jazz', bebopDor: 'jazz', bebopMelMin: 'jazz', bebopLoc: 'jazz',
    neapolitanMaj: 'classical jazz', leadingWhole: 'jazz film', lydDomAug: 'jazz', lydMinor: 'jazz film', arabian: 'mideast metal',
    alteredN2: 'jazz', alteredBB3: 'jazz metal',
    neapolitanMin: 'classical metal neo', lydianS6: 'jazz film', mixoAug: 'jazz', gypsy: 'folk jazz mideast', locrianDom: 'metal mideast',
    ionianS2: 'jazz', ultralocrianBB3: 'metal',
    enigmatic: 'classical film', persian: 'mideast metal', hungarianMaj: 'folk jazz', spanish8: 'flamenco metal', flamenco: 'flamenco',
    todi: 'india', purvi: 'india', marwa: 'india', algerian: 'mideast metal',
  };
  const SCALES = {};
  SCALE_GROUPS.forEach((g) => g.list.forEach(([id, es, en, iv, alias]) => { SCALES[id] = { id, es, en, iv, alias, group: g.key, styles: (SCALE_STYLES[id] || '').split(' ').filter(Boolean) }; }));
  const styleName = (k, lang) => (STYLES[k] ? STYLES[k][lang === 'en' ? 1 : 0] : k);
  const scaleName = (s, lang) => (lang === 'en' ? s.en : s.es);
  /* Nombre con tónica ("La pentatónica menor", "A minor pentatonic"): en castellano el nombre va en minúscula salvo los nombres propios
     (Messiaen, Prometeo, nombres japoneses e indios); en inglés también en minúscula, salvo los gentilicios y los modos (Dorian, Phrygian…). */
  const ES_KEEP = /^(Man|Ritusen|Hirajoshi|In sen|Iwato|Kumoi|Hamsadhwani|Kalavati|Hindol|Okinawa|Prometeo|Messiaen|Todi|Purvi|Marwa)\b/;
  const EN_LOWER = /^(Minor|Major|Dominant|Whole|Augmented|Tritone|Harmonic|Melodic|Composite|Altered|Diminished|Chromatic|Two-semitone|Bebop|Leading|Double|Ultraphrygian|Ultralocrian|Enigmatic|Flamenco|Gypsy|Oriental)\b/;
  const scaleTitle = (root, s, lang) => { const n = scaleName(s, lang); const low = lang === 'en' ? EN_LOWER.test(n) : !ES_KEEP.test(n); return `${root} ${low ? n.charAt(0).toLocaleLowerCase(lang) + n.slice(1) : n}`; };
  const groupName = (key, lang) => { const g = SCALE_GROUPS.find((x) => x.key === key); return g ? (lang === 'en' ? g.en : g.es) : ''; };

  const INTERVALS = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
  const formula = (iv, lang) => {
    const W = lang === 'en' ? { 1: 'H', 2: 'W', 3: 'W½', 4: '2W' } : { 1: 'S', 2: 'T', 3: 'T½', 4: '2T' };
    return iv.map((v, i) => { const st = (i < iv.length - 1 ? iv[i + 1] : 12) - v; return W[st] || `${st}s`; }).join(' – ');
  };

  /* ---------- Ortografía: escribe cada nota con la letra correcta ---------- */
  // rootName: 'C', 'F#', 'Bb'... Devuelve nombres internos para cada grado.
  function spell(rootName, iv) {
    const r = pc(rootName);
    if (iv.length === 7) {
      const li = LETTERS.indexOf(rootName[0]);
      const out = [];
      for (let k = 0; k < 7; k++) {
        const L = LETTERS[(li + k) % 7];
        let d = mod12(r + iv[k] - LETTER_PC[L]);
        if (d > 6) d -= 12;
        if (Math.abs(d) > 2) return null;
        out.push(L + (d > 0 ? '#'.repeat(d) : 'b'.repeat(-d)));
      }
      return out;
    }
    // escalas de 5, 6, 8 o más notas: cada nota se escribe según su grado (♭3, 4, ♭5, ♯4…), no con ♯ o ♭ genéricos
    const has = (x) => iv.includes(x);
    const DEGS = { 0: 1, 1: 2, 2: 2, 3: 3, 4: 3, 5: 4, 7: 5, 9: 6, 10: 7, 11: 7 };
    return iv.map((v) => {
      const s = mod12(v);
      let deg = DEGS[s];
      if (s === 6) deg = has(4) && !has(5) ? 4 : 5; // ♯4 en contexto lidio (3 mayor sin 4 justa); si no, ♭5
      if (s === 8) deg = has(4) && !has(7) && !has(9) ? 5 : 6; // ♯5 en tonos enteros (3 mayor, sin 5 ni 6); si no, ♭6
      if (s === 10 && has(4) && has(8) && !has(7) && !has(9)) deg = 6; // tonos enteros: ♯6
      return letterFor(rootName, deg, r + v) || nameOf(r + v, rootName.includes('b') || rootName === 'F');
    });
  }
  // nombre de la nota que está `deg` letras sobre la tónica (1 = misma letra) y suena en la clase `p`; null si exige más de 𝄪/𝄫
  function letterFor(rootName, deg, p) {
    const L = LETTERS[(LETTERS.indexOf(rootName[0]) + deg - 1) % 7];
    let d = mod12(p - LETTER_PC[L]); if (d > 6) d -= 12;
    if (Math.abs(d) > 2) return null;
    return L + (d > 0 ? '#'.repeat(d) : 'b'.repeat(-d));
  }
  /* Ortografía de acordes por grado: 3.ª y ♭3 con la letra de la 3.ª, ♭5/♯5 con la de la 5.ª, 𝄫7 en el °7, ♭9/♯9 con la
     de la 2.ª, ♯11 con la de la 4.ª, ♭13 con la de la 6.ª. Se prueba la tónica con ♯ y con ♭ y gana la que use menos alteraciones. */
  const CHORD_DEG = { 0: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5, 7: 5, 8: 5, 9: 6, 10: 7, 11: 7, 13: 2, 14: 2, 15: 2, 17: 4, 18: 4, 20: 6, 21: 6 };
  function spellChord(rootPc, iv, type) {
    const cands = [SHARP[mod12(rootPc)], FLAT[mod12(rootPc)]].filter((v, i, a) => a.indexOf(v) === i);
    let best = null;
    cands.forEach((c) => {
      const names = iv.map((v) => letterFor(c, type === 'dim7' && v === 9 ? 7 : (CHORD_DEG[v] || 1), rootPc + v));
      if (names.some((n) => !n)) return;
      const tie = prefs.enh === 'flat' ? (c.includes('#') ? 0.1 : 0) : (c.includes('b') ? 0.1 : 0);
      const score = names.reduce((a, n) => a + (n.length - 1) * (n.length > 2 ? 3 : 1), 0) + (c.length - 1) * 0.5 + tie;
      if (!best || score < best.score) best = { root: c, names, score };
    });
    return best || { root: nameOf(rootPc), names: iv.map((v) => nameOf(rootPc + v)) };
  }
  // Elige la mejor forma de escribir la tónica (C# o Db) para una escala.
  function spellBest(rootPc, iv) {
    const cands = [SHARP[rootPc], FLAT[rootPc]].filter((v, i, a) => a.indexOf(v) === i);
    let best = null;
    cands.forEach((c) => {
      const sp = spell(c, iv);
      if (!sp) return;
      const tie = prefs.enh === 'flat' ? (c.includes('#') ? 0.1 : 0) : (c.includes('b') ? 0.1 : 0); // empate: ♯ salvo preferencia ♭ (igual que las tonalidades)
      const score = sp.reduce((a, n) => a + (n.length - 1) * (n.length > 2 ? 3 : 1), 0) + (c.length - 1) * 0.5 + tie;
      if (!best || score < best.score) best = { root: c, notes: sp, score };
    });
    if (!best) {
      return { root: nameOf(rootPc), notes: iv.map((v) => nameOf(rootPc + v)) };
    }
    return best;
  }

  /* ---------- Acordes ---------- */
  // [id, ES, EN, intervalos, grupo]
  const CHORD_TYPES = [
    ['5', '5 (power chord)', '5 (power chord)', [0, 7], 'tri'],
    ['maj', 'Mayor', 'Major', [0, 4, 7], 'tri'],
    ['m', 'Menor', 'Minor', [0, 3, 7], 'tri'],
    ['dim', 'Disminuido', 'Diminished', [0, 3, 6], 'tri'],
    ['aug', 'Aumentado', 'Augmented', [0, 4, 8], 'tri'],
    ['b5', 'Mayor ♭5', 'Major ♭5', [0, 4, 6], 'tri'],
    ['sus2', 'sus2', 'sus2', [0, 2, 7], 'tri'],
    ['sus4', 'sus4', 'sus4', [0, 5, 7], 'tri'],
    ['6', '6', '6', [0, 4, 7, 9], 'sev'],
    ['m6', 'm6', 'm6', [0, 3, 7, 9], 'sev'],
    ['7', '7 (dominante)', '7 (dominant)', [0, 4, 7, 10], 'sev'],
    ['maj7', 'maj7', 'maj7', [0, 4, 7, 11], 'sev'],
    ['m7', 'm7', 'm7', [0, 3, 7, 10], 'sev'],
    ['mMaj7', 'm(maj7)', 'm(maj7)', [0, 3, 7, 11], 'sev'],
    ['m7b5', 'm7♭5 (semidisminuido)', 'm7♭5 (half-dim)', [0, 3, 6, 10], 'sev'],
    ['dim7', 'dim7', 'dim7', [0, 3, 6, 9], 'sev'],
    ['7sus4', '7sus4', '7sus4', [0, 5, 7, 10], 'sev'],
    ['add9', 'add9', 'add9', [0, 4, 7, 14], 'ext'],
    ['madd9', 'm(add9)', 'm(add9)', [0, 3, 7, 14], 'ext'],
    ['69', '6/9', '6/9', [0, 4, 7, 9, 14], 'ext'],
    ['9', '9', '9', [0, 4, 7, 10, 14], 'ext'],
    ['maj9', 'maj9', 'maj9', [0, 4, 7, 11, 14], 'ext'],
    ['m9', 'm9', 'm9', [0, 3, 7, 10, 14], 'ext'],
    ['9sus4', '9sus4', '9sus4', [0, 5, 7, 10, 14], 'ext'],
    ['add11', 'add11', 'add11', [0, 4, 7, 17], 'ext'],
    ['11', '11', '11', [0, 4, 7, 10, 14, 17], 'ext'],
    ['m11', 'm11', 'm11', [0, 3, 7, 10, 14, 17], 'ext'],
    ['13', '13', '13', [0, 4, 7, 10, 14, 21], 'ext'],
    ['maj13', 'maj13', 'maj13', [0, 4, 7, 11, 14, 21], 'ext'],
    ['m13', 'm13', 'm13', [0, 3, 7, 10, 14, 21], 'ext'],
    ['7b5', '7♭5', '7♭5', [0, 4, 6, 10], 'alt'],
    ['7s5', '7♯5', '7♯5', [0, 4, 8, 10], 'alt'],
    ['7b9', '7♭9', '7♭9', [0, 4, 7, 10, 13], 'alt'],
    ['7s9', '7♯9 (Hendrix)', '7♯9 (Hendrix)', [0, 4, 7, 10, 15], 'alt'],
    ['7s9s5', '7♯9♯5', '7♯9♯5', [0, 4, 8, 10, 15], 'alt'],
    ['7s11', '7♯11', '7♯11', [0, 4, 7, 10, 18], 'alt'],
    ['13b9', '13♭9', '13♭9', [0, 4, 7, 10, 13, 21], 'alt'],
    ['7alt', '7alt (♭9 ♯9 ♭13)', '7alt (♭9 ♯9 ♭13)', [0, 4, 10, 13, 15, 20], 'alt'],
  ];
  const CHORD_GROUPS = [['tri', 'Tríadas y power chords', 'Triads & power chords'], ['sev', 'Cuatriadas (séptimas y sextas)', 'Sevenths & sixths'], ['ext', 'Extendidos (9, 11, 13)', 'Extended (9, 11, 13)'], ['alt', 'Alterados', 'Altered']];
  const DEG = { 0: 'R', 2: '2', 3: '♭3', 4: '3', 5: '4', 6: '♭5', 7: '5', 8: '♯5', 9: '6', 10: '♭7', 11: '7', 13: '♭9', 14: '9', 15: '♯9', 17: '11', 18: '♯11', 20: '♭13', 21: '13' };
  const chordSymbol = (type) => (type === 'maj' ? '' : type === 'b5' ? '(♭5)' : type === '69' ? '6/9' : type.replace(/(\d)s(?=\d)/g, '$1♯').replace(/(\d)b(?=\d)/g, '$1♭').replace('mMaj7', 'm(maj7)').replace('madd9', 'm(add9)'));
  const chordDegree = (v, typeId) => (typeId === 'dim7' && v === 9 ? '𝄫7' : (typeId === '6' || typeId === 'm6' || typeId === '69') && v === 9 ? '6' : DEG[v] || String(v));

  /* ---------- Mástil (SVG) ---------- */
  const WOODS = {
    maple: { c1: '#efd6a2', c2: '#dcb877', grain: '#b88a4a', light: true },
    roasted: { c1: '#c78748', c2: '#a8692f', grain: '#7a4518', light: true },
    mahogany: { c1: '#86452b', c2: '#6b3420', grain: '#4b2010', light: false },
    rosewood: { c1: '#56301e', c2: '#432416', grain: '#2a140a', light: false },
    indian: { c1: '#42271a', c2: '#331d12', grain: '#1d0f08', light: false },
    ebony: { c1: '#211a16', c2: '#16110e', grain: '#0b0806', light: false },
    pauferro: { c1: '#6a4429', c2: '#56351f', grain: '#3a2112', light: false },
    wenge: { c1: '#46362c', c2: '#382a21', grain: '#1f1510', light: false },
  };
  const INLAYS = [3, 5, 7, 9, 15, 17, 19, 21];
  let svgN = 0;

  /* opts: tuning (midi, cuerda 1 primero), from, to, marks [{s,f,label,kind,dim,tgt,avoid}], wood, tappable, dimOutside [a,b],
           fretW, stringH, numbers (bool), names (bool), aria, lefty (espejo horizontal: cejuela a la derecha), lowTop (cuerda grave arriba) */
  function fretboard(opts) {
    const tuning = opts.tuning;
    const N = tuning.length;
    const from = opts.from ?? 0;
    const to = opts.to ?? 15;
    const fw = opts.fretW || 54;
    const sh = opts.stringH || (N > 6 ? 22 : 25);
    const wood = WOODS[opts.wood] || WOODS.rosewood;
    const L = !!opts.lefty;
    const id = `fb${++svgN}`;
    const padL = (from === 0 ? 46 : 24) + (opts.names ? 18 : 0);
    const padT = opts.capoTag ? 26 : 16;
    const padB = opts.numbers === false ? 12 : 40; // 0.2.4.7: números más abajo, sin que los tape la nota de la cuerda inferior
    const firstFret = from === 0 ? 1 : from;
    const nFrets = to - firstFret + 1;
    const W = padL + nFrets * fw + 12;
    const H = padT + sh * (N - 1) + padB;
    const X = (x) => (L ? W - x : x); // posición horizontal (espejo para zurdos)
    const RX = (x, w) => (L ? W - x - w : x); // borde izquierdo de un rectángulo de ancho w
    const xOf = (f) => X(f === 0 ? padL - 22 : padL + (f - firstFret) * fw + fw / 2);
    const nameX = from === 0 ? padL - 50 : padL - 14;
    const yOf = (s) => padT + (opts.lowTop ? N - s : s - 1) * sh;
    const fretCol = wood.light ? '#5d5f63' : '#d4d0c8';
    const strCol = wood.light ? '#3b3b3e' : '#ece0c4';
    const inlayCol = wood.light ? '#1c1a18' : '#efe6d6';
    let g = `<defs><pattern id="${id}w" width="160" height="${sh * 2}" patternUnits="userSpaceOnUse">
      <rect width="160" height="${sh * 2}" fill="${wood.c1}"/>
      <path d="M0 ${sh * 0.4} C40 ${sh * 0.1} 80 ${sh * 0.8} 160 ${sh * 0.45} M0 ${sh * 1.3} C50 ${sh * 1.0} 100 ${sh * 1.7} 160 ${sh * 1.25}" stroke="${wood.grain}" stroke-opacity=".35" stroke-width="1.2" fill="none"/>
      <path d="M0 ${sh * 0.9} C60 ${sh * 0.7} 110 ${sh * 1.1} 160 ${sh * 0.95}" stroke="${wood.c2}" stroke-width="3" stroke-opacity=".5" fill="none"/></pattern></defs>`;
    g += `<rect x="${RX(padL, nFrets * fw)}" y="${padT - 9}" width="${nFrets * fw}" height="${sh * (N - 1) + 18}" rx="3" fill="url(#${id}w)" stroke="rgba(0,0,0,.45)"/>`;
    const midY = padT + (sh * (N - 1)) / 2;
    // cap: cejilla (0.2.4.14). Los trastes internos se cuentan desde la cejilla; marcas y números usan el traste real (f + cap)
    const cap = opts.capo || 0;
    for (let f = firstFret; f <= to && opts.inlays !== false; f++) {
      const x = xOf(f); const pf = f + cap;
      if (f === 0) continue;
      if (pf % 12 === 0) {
        g += `<circle cx="${x}" cy="${midY - sh}" r="5" fill="${inlayCol}" opacity=".6"/><circle cx="${x}" cy="${midY + sh}" r="5" fill="${inlayCol}" opacity=".6"/>`;
      } else if (INLAYS.includes(pf)) {
        g += `<circle cx="${x}" cy="${midY}" r="5.5" fill="${inlayCol}" opacity=".6"/>`;
      }
    }
    for (let i = 0; i <= nFrets; i++) {
      const x = X(padL + i * fw);
      const nut = from === 0 && i === 0;
      const y1 = padT - 9; const y2 = padT + sh * (N - 1) + 9;
      if (!nut && opts.fretStyle === 'bronze') {
        // 0.2.4.13: traste de bronce visible en cualquier madera: borde oscuro (se ve en arce y tostado),
        // cuerpo bronce y un brillo claro (se ve en ébano y wengué)
        g += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#1c110a" stroke-opacity=".85" stroke-width="6"/>`
          + `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#b5722f" stroke-width="3.6"/>`
          + `<line x1="${x - 0.7}" y1="${y1}" x2="${x - 0.7}" y2="${y2}" stroke="#f6cf90" stroke-width="1.2"/>`;
      } else g += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${nut ? '#f5efe2' : fretCol}" stroke-width="${nut ? 6 : 2.4}"/>`;
    }
    for (let s = 1; s <= N; s++) {
      const y = yOf(s);
      g += `<line x1="${X(from === 0 ? padL - 36 : padL)}" y1="${y}" x2="${X(padL + nFrets * fw + 6)}" y2="${y}" stroke="${strCol}" stroke-width="${(0.8 + (s / N) * 2.4).toFixed(2)}" opacity=".9"/>`;
    }
    if ((cap || opts.capoMark) && from === 0) {
      // la cejilla, sobre las cuerdas, en el lugar de la cejuela
      const x = X(padL); const y1 = padT - 12; const hh = sh * (N - 1) + 24;
      g += `<rect x="${x - 6}" y="${y1}" width="12" height="${hh}" rx="6" fill="#1b1714" stroke="#e9e1d3" stroke-width="1.6"/><rect x="${x - 2}" y="${y1 + 4}" width="4" height="${hh - 8}" rx="2" fill="#3a332d"/>`;
    }
    // 0.3.2.1: rótulo del capotraste mientras está puesto (bajo la cejuela; si el tramo no la muestra, al inicio)
    if (opts.capoTag) {
      const tx = from === 0 ? X(padL) : X(6); const anc = from === 0 ? 'middle' : (L ? 'end' : 'start');
      g += `<text x="${tx}" y="11" class="fb-capo" text-anchor="${anc}">${opts.capoTag}</text>`;
    }
    if (opts.numbers !== false) {
      for (let f = firstFret; f <= to; f++) {
        const pf = f + cap;
        // numbers: 'guide' → solo el primer traste visible y los de las marcas (3, 5, 7, 9, 12, 15…)
        if (opts.numbers === 'guide' && f !== firstFret && !INLAYS.includes(pf) && pf % 12 !== 0) continue;
        if (cap && f === 0) continue;
        g += `<text x="${xOf(f)}" y="${H - 7}" class="fb-num${INLAYS.includes(pf) || pf % 12 === 0 ? ' em' : ''}">${pf}</text>`;
      }
    }
    if (opts.names) {
      for (let s = 1; s <= N; s++) g += `<text x="${X(Math.max(12, nameX))}" y="${yOf(s) + 4}" class="fb-sname">${show(nameOf(tuning[s - 1], opts.flatNames))}</text>`;
    }
    const [da, db] = opts.dimOutside || [-1, 99];
    (opts.marks || []).forEach((m) => {
      if (m.s > N || m.f < from || m.f > to) return;
      const x = xOf(m.f);
      const y = yOf(m.s);
      const dim = m.dim || m.f < da || m.f > db;
      const lbl = m.label == null ? '' : String(m.label);
      const r = Math.min(lbl.length > 2 ? 12.5 : 11.5, sh * 0.47);
      const fs = Math.min(lbl.length > 2 ? 9 : 11, sh * 0.46);
      let shape;
      if (m.kind === 'root') {
        const k = r * 1.18;
        shape = `<path d="M${x} ${y - k}L${x + k} ${y}L${x} ${y + k}L${x - k} ${y}Z" class="mk-root"/>`;
      } else if (m.kind === 'ghost') {
        shape = `<circle cx="${x}" cy="${y}" r="${r}" class="mk-ghost"/>`;
      } else if (m.kind === 'alt') {
        shape = `<rect x="${x - r * 0.9}" y="${y - r * 0.9}" width="${r * 1.8}" height="${r * 1.8}" rx="3" class="mk-alt"/>`;
      } else {
        shape = `<circle cx="${x}" cy="${y}" r="${r}" class="mk-note"/>`;
      }
      // capas: nota objetivo = anillo doble; nota a evitar = borde discontinuo con cruz
      if (m.tgt) shape = `<circle cx="${x}" cy="${y}" r="${r + 4.5}" class="mk-tgt"/>` + shape;
      if (m.avoid) shape += `<circle cx="${x}" cy="${y}" r="${r + 3}" class="mk-avoid"/><path d="M${x + r * 0.55} ${y - r - 3}l6 6m0 -6l-6 6" class="mk-avoid-x"/>`;
      g += `<g class="mk k-${m.kind || 'note'}${dim ? ' dim' : ''}${m.tgt ? ' tgt' : ''}${m.avoid ? ' avoid' : ''}${m.cls ? ` ${m.cls}` : ''}" data-s="${m.s}" data-f="${m.f}" id="${id}-${m.s}-${m.f}">${shape}${lbl ? `<text x="${x}" y="${y + fs * 0.36}" style="font-size:${fs}px">${lbl}</text>` : ''}</g>`;
    });
    if (opts.tappable) {
      for (let s = 1; s <= N; s++) {
        for (let f = from; f <= to; f++) {
          const x = xOf(f);
          const w = f === 0 ? 32 : fw;
          g += `<rect class="fb-hit" data-s="${s}" data-f="${f}" x="${x - w / 2}" y="${yOf(s) - sh / 2}" width="${w}" height="${sh}"/>`;
        }
      }
    }
    return { svg: `<svg class="fretboard" data-id="${id}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${opts.aria || ''}">${g}</svg>`, id, W, H, xOf };
  }

  /* ---------- Diagrama vertical de acorde (voicings) ---------- */
  // frets: lista por cuerda (cuerda 1 primero), -1 = apagada. labels: grado por cuerda.
  function chordDiagram(frets, labels, { lefty = false, title = '', rootStrings = [], fingers = null, barre = null, capo = 0, capoLbl = '' } = {}) {
    const N = frets.length;
    const played = frets.filter((f) => f > 0);
    const minF = played.length ? Math.min(...played) : 1;
    const maxF = played.length ? Math.max(...played) : 1;
    const base = maxF <= 4 ? 1 : minF;
    const rows = Math.max(4, maxF - base + 1);
    const cw = N > 6 ? 15 : 18; const rh = 22; const padL = 22; const padT = capo ? 36 : 28;
    const W = padL + cw * (N - 1) + 18; const H = padT + rh * rows + 22;
    // columna: cuerda grave a la izquierda (diestro); espejo para zurdo
    const col = (s) => { const i = N - s; return padL + (lefty ? N - 1 - i : i) * cw; };
    const topY = padT - 13; // misma línea para ○ (al aire) y × (apagada)
    let g = '';
    g += base === 1 ? `<rect x="${padL - 1}" y="${padT - 4}" width="${cw * (N - 1) + 2}" height="5" class="cd-nut"/>` : `<text x="${lefty ? W - 4 : 4}" y="${padT + rh * 0.65}" class="cd-base" text-anchor="${lefty ? 'end' : 'start'}">${base}</text>`;
    // 0.2.5: con capotraste, la cejuela del diagrama se dibuja como capotraste y se rotula
    if (capo && base === 1) g += `<rect x="${padL - 4}" y="${padT - 6}" width="${cw * (N - 1) + 8}" height="8" rx="4" class="cd-capo-bar"/>`;
    if (capo) g += `<text x="${W / 2 + 4}" y="10" class="cd-capo" text-anchor="middle">${capoLbl || `C${capo}`}</text>`;
    for (let r = 0; r <= rows; r++) g += `<line x1="${padL}" y1="${padT + r * rh}" x2="${padL + cw * (N - 1)}" y2="${padT + r * rh}" class="cd-fret"/>`;
    for (let s = 1; s <= N; s++) g += `<line x1="${col(s)}" y1="${padT}" x2="${col(s)}" y2="${padT + rows * rh}" class="cd-str"/>`;
    if (barre) {
      const y = padT + (barre.fret - base + 0.5) * rh;
      const xa = col(barre.from + 1); const xb = col(barre.to + 1);
      g += `<rect x="${Math.min(xa, xb) - 8}" y="${y - 8}" width="${Math.abs(xb - xa) + 16}" height="16" rx="8" class="cd-barre"/>`;
    }
    frets.forEach((f, i) => {
      const s = i + 1; const x = col(s);
      if (f < 0) g += `<path d="M${x - 4} ${topY - 4}L${x + 4} ${topY + 4}M${x + 4} ${topY - 4}L${x - 4} ${topY + 4}" class="cd-mute"/>`;
      else if (f === 0) g += `<circle cx="${x}" cy="${topY}" r="4.5" class="cd-open"/>`;
      else {
        const y = padT + (f - base + 0.5) * rh;
        const isRoot = rootStrings.includes(s);
        const inBarre = barre && f === barre.fret && i >= barre.from && i <= barre.to;
        if (!inBarre || isRoot) g += isRoot ? `<path d="M${x} ${y - 9}L${x + 9} ${y}L${x} ${y + 9}L${x - 9} ${y}Z" class="cd-root"/>` : `<circle cx="${x}" cy="${y}" r="7.5" class="cd-dot"/>`;
        const fg = fingers && fingers[i];
        if (fg && !(inBarre && i !== barre.from && !isRoot)) g += `<text x="${x}" y="${y + 3.5}" class="cd-fg ${isRoot ? 'on-root' : ''}">${fg}</text>`;
      }
      if (f >= 0 && labels && labels[i]) g += `<text x="${x}" y="${H - 6}" class="cd-lbl">${labels[i]}</text>`;
    });
    return `<svg class="chord-diagram" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}">${g}</svg>`;
  }

  /* ---------- Círculos ---------- */
  // Quintas: tónicas mayores en orden de quintas, con su relativa menor y armadura.
  const FIFTHS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
  const FIFTHS_ALT = { 'F#': 'Gb', Db: 'C#' };
  const REL_MINOR = ['A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'Bb', 'F', 'C', 'G', 'D'];
  const KEY_SIG = [0, 1, 2, 3, 4, 5, 6, -5, -4, -3, -2, -1];
  // Terceras: los 24 acordes mayores y menores encadenados por terceras (cada vecino comparte dos notas).
  const THIRDS = ['C', 'e', 'G', 'b', 'D', 'f#', 'A', 'c#', 'E', 'g#', 'B', 'd#', 'F#', 'a#', 'C#', 'f', 'Ab', 'c', 'Eb', 'g', 'Bb', 'd', 'F', 'a'];
  /* Tonalidades: grafía con menos alteraciones; empate (Fa♯/Sol♭ mayor, Re♯/Mi♭ menor) según la preferencia.
     En 'auto' el empate va a sostenidos, igual que su relativa, para que anillo y panel nunca se contradigan. */
  const MAJ_OPTS = { 0: [['C', 0]], 7: [['G', 1]], 2: [['D', 2]], 9: [['A', 3]], 4: [['E', 4]], 11: [['B', 5], ['Cb', 7]], 6: [['F#', 6], ['Gb', 6]], 1: [['C#', 7], ['Db', 5]], 8: [['G#', 8], ['Ab', 4]], 3: [['D#', 9], ['Eb', 3]], 10: [['A#', 10], ['Bb', 2]], 5: [['F', 1]] };
  function keyRoot(pcIn, minor = false) {
    const relMaj = mod12(pcIn + (minor ? 3 : 0));
    const opts = MAJ_OPTS[relMaj];
    const min = Math.min(...opts.map((o) => o[1]));
    let best = opts.filter((o) => o[1] === min);
    if (best.length > 1) best = best.filter((o) => (prefs.enh === 'flat' ? o[0].includes('b') : o[0].includes('#')));
    const majName = best[0][0];
    if (!minor) return majName;
    return spell(majName, [0, 2, 4, 5, 7, 9, 11])[5];
  }
  // alternativa enarmónica de una tonalidad (sólo en los empates), para aclararla en el panel
  function keyAlt(pcIn, minor = false) {
    const relMaj = mod12(pcIn + (minor ? 3 : 0));
    const opts = MAJ_OPTS[relMaj];
    const min = Math.min(...opts.map((o) => o[1]));
    const ties = opts.filter((o) => o[1] === min);
    if (ties.length < 2) return null;
    const cur = keyRoot(pcIn, minor);
    const other = ties.map((o) => o[0]).find((n) => (minor ? spell(n, [0, 2, 4, 5, 7, 9, 11])[5] : n) !== cur);
    return minor ? spell(other, [0, 2, 4, 5, 7, 9, 11])[5] : other;
  }
  // nombre de acorde con la notación y el formato de menores activos: "Lam" o "La m", "Do7" o "Do 7"
  // disminuidos con el símbolo ° pegado (Si°, B°, Si°7), igual que el vii° de los grados; el resto respeta el formato de menores
  const chordName = (rootName, type) => { if (type === 'dim') return `${show(rootName)}°`; if (type === 'dim7') return `${show(rootName)}°7`; const sym = chordSymbol(type); return show(rootName) + (sym ? (prefs.minFmt === 'space' ? ' ' : '') + sym : ''); };
  const minorName = (rootName) => show(rootName) + (prefs.minFmt === 'space' ? ' m' : 'm');

  const triad = (name) => {
    const minor = name[0] === name[0].toLowerCase();
    const root = name[0].toUpperCase() + name.slice(1);
    const r = pc(root);
    const sp = spellBest(r, minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]);
    return { root, minor, notes: [sp.notes[0], sp.notes[2], sp.notes[4]], pcs: [r, mod12(r + (minor ? 3 : 4)), mod12(r + 7)] };
  };

  /* ---------- 2.4.1: nombre de intervalos y reconocimiento de acordes (detectores inversos) ---------- */
  const IV_REF = [0, 2, 4, 5, 7, 9, 11]; // semitonos de 1, 2, 3, 4, 5, 6, 7 (mayores/justas)
  const PERFECT = new Set([0, 3, 4]); // 1.ª, 4.ª, 5.ª (y sus octavas)
  const ORD_EN = (n) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;
  // calidad de un intervalo de número `num` (1 = unísono) y `semi` semitonos; null si no existe (p. ej. 3.ª triple aumentada)
  function ivQuality(num, semi) {
    const k = (num - 1) % 7; const oct = Math.floor((num - 1) / 7);
    const diff = semi - (IV_REF[k] + 12 * oct);
    if (PERFECT.has(k)) return { '-1': 'dim', 0: 'P', 1: 'aug' }[diff] || null;
    return { '-2': 'dim', '-1': 'm', 0: 'M', 1: 'aug' }[diff] || null;
  }
  const Q_ES = { P: 'justa', M: 'mayor', m: 'menor', aug: 'aumentada', dim: 'disminuida' };
  const Q_EN = { P: 'perfect', M: 'major', m: 'minor', aug: 'augmented', dim: 'diminished' };
  function ivText(num, q, lang = 'es') {
    // 2.4.6: mismos nombres comunes que en Intervalos → Consulta (tritono, octava, doble octava)
    const tri = (num === 4 && q === 'aug') || (num === 5 && q === 'dim');
    if (lang === 'en') {
      if (num === 1 && q === 'P') return 'unison';
      if (num === 8 && q === 'P') return 'perfect octave';
      if (num === 15 && q === 'P') return 'double octave';
      return `${Q_EN[q]} ${num === 1 ? 'unison' : ORD_EN(num)}${tri ? ' (tritone)' : ''}`;
    }
    if (num === 1) return q === 'P' ? 'Unísono' : q === 'aug' ? 'Unísono aumentado' : 'Unísono disminuido';
    if (num === 8 && q === 'P') return '8.ª justa (octava)';
    if (num === 15 && q === 'P') return '15.ª justa (doble octava)';
    return `${num}.ª ${Q_ES[q]}${tri ? ' (tritono)' : ''}`;
  }
  // intervalo entre dos nombres de nota (internos: C, F#, Bb…) separados `semi` semitonos hacia arriba (dir 'up') o abajo ('down')
  function intervalBetween(n1, n2, semi, dir = 'up') {
    const l1 = LETTERS.indexOf(n1[0]); const l2 = LETTERS.indexOf(n2[0]);
    const steps = dir === 'down' ? (((l1 - l2) % 7) + 7) % 7 : (((l2 - l1) % 7) + 7) % 7;
    let num = steps + 1 + 7 * Math.floor(semi / 12);
    if (steps === 0 && semi % 12 >= 10) num += 7; // Si♯ → Do de la octava, etc.
    let q = ivQuality(num, semi);
    if (!q) { num = 1 + Math.round(semi * 7 / 12); q = ivQuality(num, semi) || 'P'; }
    return { num, q, semi };
  }
  // otras escrituras del mismo número de semitonos (enarmonías)
  function ivEnharmonics(num, semi) {
    const out = [];
    [num - 1, num + 1].forEach((n) => { if (n < 1) return; const q = ivQuality(n, semi); if (q) out.push({ num: n, q }); });
    return out;
  }
  // acordes reconocibles por el detector: tríadas y cuatriadas primero (ganan los empates); desde 0.2.6.2 también los de
  // 5 y 6 notas (novenas, oncenas, trecenas y alterados), que solo se reconocen completos (el detector admite hasta 6 notas)
  const ID_TYPES = ['maj', 'm', 'dim', 'aug', 'sus2', 'sus4', '6', 'm6', '7', 'maj7', 'm7', 'm7b5', 'dim7',
    'b5', 'mMaj7', '7sus4', 'add9', 'madd9', '7b5', '7s5', '69', '9', 'maj9', 'm9', '9sus4', '7b9', '7s9', '7s11', '7s9s5', 'add11', '11', 'm11', '13', 'maj13', 'm13', '13b9'];
  // pcs: clases de altura (sin octavas); bassPc: la nota más grave (o null). Devuelve candidatos ordenados.
  function identifyChord(pcs, bassPc = null) {
    const set = [...new Set(pcs.map(mod12))].sort((a, b) => a - b);
    if (set.length < 2) return [];
    const out = [];
    ID_TYPES.forEach((id, ti) => {
      const ct = CHORD_TYPES.find((x) => x[0] === id); if (!ct) return;
      const iv = ct[3];
      for (let r = 0; r < 12; r++) {
        const cp = [...new Set(iv.map((v) => mod12(r + v)))];
        let kind = null;
        if (cp.length === set.length && cp.every((p) => set.includes(p))) kind = 'exact';
        else if (ti < 13 && iv.length === 4 && iv.includes(7) && set.length === 3 && set.every((p) => cp.includes(p)) && !set.includes(mod12(r + 7))) kind = 'no5';
        if (!kind) continue;
        const bass = bassPc == null ? r : mod12(bassPc);
        const tones = iv.map((v) => mod12(r + v));
        const inv = tones.indexOf(bass); // 0 = fundamental, 1 = 1.ª inv., …
        // menos puntaje = mejor: exacto, con la fundamental en el bajo, tipo más simple
        let score = (kind === 'exact' ? 0 : 3) + (inv === 0 ? 0 : 1.2 + inv * 0.1) + ti * 0.02;
        if (id === 'aug' || id === 'dim7') score += inv === 0 ? 0 : -1.1; // simétricos: el bajo manda
        out.push({ root: r, type: id, kind, bassPc: bass, inv, score });
      }
    });
    return out.sort((a, b) => a.score - b.score);
  }

  return {
    SHARP, FLAT, TUNINGS, SCALES, SCALE_GROUPS, STYLES, styleName, INTERVALS, CHORD_TYPES, CHORD_GROUPS, WOODS, FIFTHS, FIFTHS_ALT, REL_MINOR, KEY_SIG, THIRDS,
    setNotation, get notation() { return notation; }, setA4, get a4() { return a4; }, show, pc, nameOf, freq, midiName, mod12, parseNote,
    setPrefs, get prefs() { return { ...prefs }; }, keyRoot, keyAlt, chordName, minorName,
    ivQuality, ivText, intervalBetween, ivEnharmonics, identifyChord, ID_TYPES,
    tuningById, scaleName, scaleTitle, groupName, formula, spell, spellBest, spellChord, letterFor, chordDegree, chordSymbol, fretboard, chordDiagram, triad,
  };
})();

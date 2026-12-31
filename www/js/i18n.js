/* OBI 2.1 — textos de la interfaz en español e inglés. */
window.OBI_I18N = (() => {
  const S = {
    es: {
      appTagline: 'Escalas, acordes, afinador y metrónomo · guitarra y bajo',
      skip: 'Saltar al contenido',
      tabScales: 'Escalas', tabChords: 'Acordes', tabCircles: 'Círculos', tabTuner: 'Afinador', tabMetro: 'Metrónomo',
      settings: 'Ajustes', close: 'Cerrar', back: 'Volver', play: 'Reproducir', stop: 'Detener',
      // bienvenida
      welcome: '¡Hola! Soy OBI.', welcomeTxt: 'Tu caja de herramientas para guitarra y bajo. Elige cómo quieres que te hable.',
      chooseLang: 'Idioma', chooseNotation: 'Nombres de las notas', notationUs: 'Americana (C D E F G A B)', notationLat: 'Latina (Do Re Mi Fa Sol La Si)',
      start: 'Empezar', changeLater: 'Puedes cambiarlo cuando quieras en Ajustes.',
      // instrumento
      instrument: 'Instrumento', strings: 'Cuerdas', tuning: 'Afinación', nStrings: '{n} cuerdas', editTuning: 'Editar afinación', custom: 'Personalizada',
      stringN: 'Cuerda {n}', semitoneUp: 'Subir medio tono', semitoneDown: 'Bajar medio tono', resetTuning: 'Volver a la afinación original',
      // escalas
      scalesTitle: 'Escalas', scalesSub: '{n} escalas · busca por nombre, tónica o patrón',
      searchPh: 'Busca: dórico, “Mi frigio”, “C D Eb F G”, “1 b3 5”, “T S T”…', searchLabel: 'Buscar escalas',
      noResults: 'Sin resultados. Prueba con un nombre, notas (C D E…) o intervalos (1 b3 5).',
      resExact: 'coincide exacto', resContains: 'contiene esas notas', root: 'Tónica', scale: 'Escala', show: 'Ver',
      viewNotes: 'Notas', viewDegrees: 'Grados', viewDots: 'Solo puntos', zone: 'Zona', allNeck: 'Todo el mástil', fretsRange: 'Trastes {a}–{b}',
      formula: 'Fórmula', notes: 'Notas', degrees: 'Grados',
      landscape: 'Vista horizontal', landscapeHint: 'Gira el teléfono o usa la vista rotada para ver el mástil completo.',
      exitLandscape: 'Salir de la vista horizontal', playScale: 'Tocar escala', drone: 'Bordón de la tónica', freeMetro: 'Metrónomo libre',
      tapHint: 'Toca cualquier punto del mástil para oír la nota.', positionsList: 'Ver posiciones como lista', fretAbbr: 'traste',
      fbAria: 'Mástil de {n} cuerdas con {what}. Rombo = tónica, círculo = nota; anillo doble = nota objetivo, borde discontinuo = nota a evitar.',
      // acordes
      chordsTitle: 'Acordes', chordsSub: 'Todas las notas del acorde en el mástil, según tu afinación', chordType: 'Tipo', playChord: 'Tocar acorde',
      chordLegend: 'Rombo = fundamental · círculo = 3.ª, 5.ª y 7.ª · cuadrado = tensiones (9, 11, 13) o bajo alternativo',
      // círculos
      circlesTitle: 'Círculos', fifths: 'Quintas', thirds: 'Terceras', fifthsSub: 'Toca una tonalidad para ver su escala y sus acordes.',
      thirdsSub: 'Los 24 acordes mayores y menores, unidos por terceras: cada vecino comparte dos\u00a0notas.',
      relMinor: 'Relativa menor', keySig: 'Armadura', sharps: '{n} ♯', flats: '{n} ♭', noAcc: 'sin alteraciones',
      diatonic: 'Acordes de la tonalidad', neighbors: 'Vecinas (IV y V)', openInScales: 'Abrir en Escalas', playProg: 'Tocar I–IV–V–I',
      shared: 'Comparte con sus vecinos', diatonicThirds: 'Terceras diatónicas de la tonalidad', chainMode: 'Cadena de 24 acordes', diatonicMode: 'Terceras de {key}',
      major: 'mayor', minor: 'menor',
      // afinador
      tunerTitle: 'Afinador', micOn: 'Activar micrófono', micOff: 'Detener', listening: 'Escuchando… toca una cuerda', pluck: 'Toca una cuerda',
      askingMic: 'Pidiendo permiso…', inTune: '{note} afinada', tooHigh: 'Alta: suelta un poco la clavija', tooLow: 'Baja: tensa un poco la clavija',
      far: 'Lejos de {note}: {dir}', loosen: 'suelta bastante', tighten: 'tensa bastante', refTone: 'Toca un botón de cuerda para oír su nota de referencia.',
      permTitle: 'OBI necesita el micrófono', permTxt: 'El afinador escucha tu guitarra para decirte si cada cuerda está alta o baja. El audio se procesa en tu dispositivo y no se graba ni se envía.',
      allow: 'Permitir micrófono', notNow: 'Ahora no', centsAria: '{cents} cents', tunerLive: '{note}, {state}',
      stateOk: 'afinada', stateHigh: '{c} cents alta', stateLow: '{c} cents baja',
      errDenied: 'Bloqueaste el micrófono. Actívalo en los permisos del sitio o de la app OBI y vuelve a intentar.',
      errDeniedIos: 'Bloqueaste el micrófono. En Safari: aA → Ajustes del sitio web → Micrófono → Permitir.',
      errNone: 'No encontramos ningún micrófono en este dispositivo.', errInsecure: 'El micrófono solo funciona con https.',
      errBusy: 'Otra app está usando el micrófono. Ciérrala y vuelve a intentar.', errOther: 'No se pudo activar el micrófono.',
      // metrónomo
      metroTitle: 'Metrónomo', timeSig: 'Compás', subdivision: 'Subdivisión', sound: 'Sonido', accent: 'Acento en el 1', tap: 'Marcar tempo',
      trainer: 'Entrenador de velocidad', every: 'Cada', bars: '{n} compás(es)', add: 'Sube', upTo: 'Hasta', enable: 'Activar',
      subQuarter: '♩ Negras', subEighth: '♪♪ Corcheas', subTriplet: '³ Tresillos', subSixteenth: '♬ Semicorcheas',
      sndClick: 'Golpe seco', sndWood: 'Bloque de madera', sndHat: 'Platillo cerrado', bpm: 'BPM', bpmLabel: 'Tempo en BPM',
      widgetHint: 'En Android puedes añadir el widget “OBI Metrónomo” a tu pantalla de inicio: mantén presionada la pantalla, toca Widgets y elige OBI.',
      // ajustes
      language: 'Idioma', notationLbl: 'Notación', theme: 'Tema', wood: 'Madera del mástil', textSize: 'Tamaño del texto',
      reduceMotion: 'Reducir animaciones', frets: 'Trastes visibles', accessibility: 'Accesibilidad', appearance: 'Apariencia', about: 'Acerca de',
      a11yTxt: 'OBI sigue las pautas WCAG 2.2: contraste AA (AAA en los temas de alto contraste), formas además de colores, navegación con teclado y lectores de pantalla.',
      resetAll: 'Borrar ajustes', resetConfirm: '¿Borrar todos los ajustes?', yes: 'Sí, borrar', cancel: 'Cancelar', version: 'OBI {v}',
      themes: { amp: 'Ampli (naranjo)', vapor: 'Neón vaporwave', metal: 'Metal', paper: 'Papel (claro)', salvia: 'Salvia (menta suave)', lavanda: 'Lavanda (niebla fría)', rosa: 'Rosa pastel', celeste: 'Celeste pastel', lakers: 'Amatista y oro', celtics: 'Verde bosque', bulls: 'Carbón y rojo', warriors: 'Índigo y latón', y2k: 'Y2K (años 2000)', steampunk: 'Steampunk', retro: 'Retro años 70', bit8: '8-bit', hcDark: 'Alto contraste oscuro', hcLight: 'Alto contraste claro' },
      woods: { maple: 'Arce', roasted: 'Arce tostado', mahogany: 'Caoba', rosewood: 'Palo rosa (Brasil)', indian: 'Palosanto de la India', ebony: 'Ébano', pauferro: 'Pau ferro', wenge: 'Wengué' },
      tempo: { largo: 'Largo', adagio: 'Adagio', andante: 'Andante', moderato: 'Moderato', allegro: 'Allegro', presto: 'Presto' },
      updated: 'OBI se actualizó',
      // 2.1
      guitar: 'Guitarra', bass: 'Bajo', leftyShort: 'zurdo', posN: 'Posición {n}', fromDeg: 'desde el grado {d}',
      viewIntervals: 'Intervalos', system: 'Sistema', sysZones: 'Zonas de trastes', sys3nps: '3NPS / cajas', position: 'Posición', overChord: 'Sobre el acorde',
      allPositions: 'Todas', overNone: 'Ninguno (sin capas)',
      cagedBass: 'CAGED es un sistema de guitarra; en bajo usa 3NPS / cajas o zonas.', cagedNeedsStd: 'CAGED necesita afinación estándar (o estándar bajada). Prueba 3NPS.',
      npsHint: '3NPS: tres notas por cuerda (dos en pentatónicas). Ideal para velocidad y legato.', cagedHint: 'CAGED: cinco formas (C, A, G, E, D) unidas por la tónica a lo largo del mástil.',
      detector: 'Detector', detHelp: 'Marca de 3 a 6 notas en el mástil y OBI te mostrará con qué escalas y acordes coinciden.', detTapHint: 'Toca el mástil para marcar o quitar notas.',
      detMax: 'Máximo 6 notas', clear: 'Limpiar', detScales: 'Escalas compatibles', detChords: 'Acordes compatibles', detNeed: 'Marca al menos 3 notas distintas.',
      playMode: 'Modo de reproducción', dirUp: 'Ascendente', dirDown: 'Descendente', dirUpDown: 'Ascendente y descendente', dirArp: 'Arpegio (1-3-5-7)', loop: 'Bucle',
      shareImg: 'Compartir imagen', copyText: 'Copiar texto', imgSaved: 'Imagen guardada', shareFail: 'No se pudo compartir', copied: 'Copiado',
      legendTarget: 'Notas objetivo de {chord}', legendAvoid: 'Notas a evitar (medio tono sobre una nota del acorde)',
      bassInv: 'Bajo / inversión', invRoot: 'Fundamental', inv1: '1.ª inversión', inv2: '2.ª inversión', inv3: '3.ª inversión', slashBass: 'Bajo alternativo (slash)', bassNote: 'bajo',
      voicings: 'Posiciones del acorde', voicing: 'Posición', vcAll: 'Todas', vcOpen: 'Abiertas', vcBarre: 'Cejilla', vcTriad: 'Tríadas', vcDrop2: 'Abierta (drop 2)', vcDrop3: 'Abierta (drop 3)', vcHendrix: 'Hendrix',
      vcHelp: 'Toca un diagrama para oírlo y verlo en el mástil. Rombo = fundamental.', vcNone: 'No hay formas tocables de este tipo con esta afinación y rango de trastes.',
      bassArp: 'En bajo se muestran los arpegios del acorde en todo el mástil.', compatScales: 'Escalas y modos compatibles', compatHelp: 'Contienen todas las notas del acorde. Toca una para abrirla.',
      refFreq: 'Frecuencia de referencia', def: 'estándar', tunerMode: 'Modo', modeTemper: 'Por cuerdas', modeCents: 'Cromático (cents)',
      muteMode: 'Modo silencioso', holdMode: 'Tono continuo', muteHelp: 'Modo silencioso: no suena nada. Toca una cuerda para fijarla como objetivo.', holdHelp: 'Tono continuo: la nota suena hasta que vuelvas a tocarla.',
      autoString: 'Cuerda automática', lockedString: 'Cuerda fijada: {note}',
      accentGrid: 'Matriz de acentos', gridHelp: 'Toca cada golpe: ● normal → ■ acento → ○ silencio.', poly: 'Polirritmia', polyDesc: '{a} contra {b}', none: 'Ninguna',
      swingAmt: 'Cantidad de swing', volBeat: 'Volumen del pulso', volSub: 'Volumen de la subdivisión',
      subgBasic: 'Básicas', subgComp: 'Compuestas / Swing', subgIrr: 'Irregulares (5, 7)', subgPat: 'Patrones',
      sub: { q: 'Negras', e: 'Corcheas', s: 'Semicorcheas', t32: 'Fusas (32)', tri: 'Tresillos', swing: 'Swing', shuffle: 'Shuffle', triOpen: 'Tresillo abierto (3 en 2)', sext: 'Seisillos', quint: 'Quintillos', sept: 'Septillos', gallop: 'Galope', revGallop: 'Galope invertido', dotted: 'Corchea con puntillo + semi' },
      trMode: 'Subir cada', trBars: 'Compases', trMin: 'Minutos', minutes: '{n} min',
      muting: 'Silencios programados', mutingHelp: 'Suena unos compases y calla otros para que mantengas el tempo tú solo.', playBars: 'Suena', muteBars: 'Calla', dropBeat: 'Silencios al azar (pulsos que no suenan)',
      presets: 'Sesiones guardadas', savePreset: 'Guardar la actual', deletePreset: 'Borrar sesión', noPresets: 'Aún no guardas sesiones.', presetSaved: 'Sesión guardada',
      beatN: 'Pulso {n}', hitN: 'golpe {n}', stRest: 'silencio', stAccent: 'acento', stNormal: 'normal', unitEighth: '♪ = BPM',
      latencyWarn: 'Tu salida de audio tiene unos {ms} ms de retardo (¿audífonos Bluetooth?). La luz se compensa sola; para tocar al ritmo usa audífonos con cable o el parlante.',
      batteryWarn: 'Batería al {p}%: el ahorro de energía puede frenar el metrónomo si la app pasa a segundo plano.',
      fatigueWarn: 'A más de 160 BPM baja el volumen de la subdivisión para no cansar el oído.',
      handNeck: 'Mano y mástil', hand: 'Mano dominante', rightHanded: 'Diestro', leftHanded: 'Zurdo', leftyHelp: 'Zurdo invierte el mástil (cejuela a la derecha), los diagramas de acordes y el orden de las cuerdas en el afinador.',
      lowTop: 'Cuerda grave arriba (como se ve la guitarra al mirarla)', soundSync: 'Sonido y sincronía',
      wakeLock: 'Mantener pantalla encendida', wakeOff: 'Nunca', wakeActive: 'Mientras suena algo (metrónomo, escala, progresión o grabación) o usas el afinador', wakeAlways: 'Siempre que OBI esté abierto',
      latencyComp: 'Compensación visual de latencia', latencyHelp: 'Si la luz del metrónomo se adelanta al sonido (p. ej. con Bluetooth), súbela hasta que coincidan.',
    },
    en: {
      appTagline: 'Scales, chords, tuner and metronome · guitar and bass',
      skip: 'Skip to content',
      tabScales: 'Scales', tabChords: 'Chords', tabCircles: 'Circles', tabTuner: 'Tuner', tabMetro: 'Metronome',
      settings: 'Settings', close: 'Close', back: 'Back', play: 'Play', stop: 'Stop',
      welcome: 'Hi! I’m OBI.', welcomeTxt: 'Your guitar and bass toolbox. Choose how you want me to talk to you.',
      chooseLang: 'Language', chooseNotation: 'Note names', notationUs: 'English (C D E F G A B)', notationLat: 'Solfège (Do Re Mi Fa Sol La Si)',
      start: 'Start', changeLater: 'You can change this anytime in Settings.',
      instrument: 'Instrument', strings: 'Strings', tuning: 'Tuning', nStrings: '{n} strings', editTuning: 'Edit tuning', custom: 'Custom',
      stringN: 'String {n}', semitoneUp: 'Raise a half step', semitoneDown: 'Lower a half step', resetTuning: 'Back to preset',
      scalesTitle: 'Scales', scalesSub: '{n} scales · search by name, key or pattern',
      searchPh: 'Search: dorian, “E phrygian”, “C D Eb F G”, “1 b3 5”, “W H W”…', searchLabel: 'Search scales',
      noResults: 'No results. Try a name, notes (C D E…) or intervals (1 b3 5).',
      resExact: 'exact match', resContains: 'contains those notes', root: 'Root', scale: 'Scale', show: 'Show',
      viewNotes: 'Notes', viewDegrees: 'Degrees', viewDots: 'Dots only', zone: 'Area', allNeck: 'Whole neck', fretsRange: 'Frets {a}–{b}',
      formula: 'Formula', notes: 'Notes', degrees: 'Degrees',
      landscape: 'Landscape view', landscapeHint: 'Turn your phone or use the rotated view to see the whole neck.',
      exitLandscape: 'Exit landscape view', playScale: 'Play scale', drone: 'Root drone', freeMetro: 'Free metronome',
      tapHint: 'Tap anywhere on the neck to hear the note.', positionsList: 'Show positions as a list', fretAbbr: 'fret',
      fbAria: '{n}-string neck showing {what}. Diamond = root, circle = note; double ring = target note, dashed outline = avoid note.',
      chordsTitle: 'Chords', chordsSub: 'Every chord tone on the neck, for your tuning', chordType: 'Type', playChord: 'Play chord',
      chordLegend: 'Diamond = root · circle = 3rd, 5th and 7th · square = tensions (9, 11, 13) or alternate bass',
      circlesTitle: 'Circles', fifths: 'Fifths', thirds: 'Thirds', fifthsSub: 'Tap a key to see its scale and chords.',
      thirdsSub: 'All 24 major and minor triads, linked by thirds: each neighbor shares two\u00a0notes.',
      relMinor: 'Relative minor', keySig: 'Key signature', sharps: '{n} ♯', flats: '{n} ♭', noAcc: 'no accidentals',
      diatonic: 'Chords in this key', neighbors: 'Neighbors (IV and V)', openInScales: 'Open in Scales', playProg: 'Play I–IV–V–I',
      shared: 'Shares with its neighbors', diatonicThirds: 'Diatonic thirds of the key', chainMode: 'Chain of 24 triads', diatonicMode: 'Thirds of {key}',
      major: 'major', minor: 'minor',
      tunerTitle: 'Tuner', micOn: 'Turn on microphone', micOff: 'Stop', listening: 'Listening… pluck a string', pluck: 'Pluck a string',
      askingMic: 'Asking for permission…', inTune: '{note} in tune', tooHigh: 'Sharp: loosen the peg a little', tooLow: 'Flat: tighten the peg a little',
      far: 'Far from {note}: {dir}', loosen: 'loosen a lot', tighten: 'tighten a lot', refTone: 'Tap a string button to hear its reference note.',
      permTitle: 'OBI needs the microphone', permTxt: 'The tuner listens to your guitar to tell you if each string is sharp or flat. Audio is processed on your device and is never recorded or sent.',
      allow: 'Allow microphone', notNow: 'Not now', centsAria: '{cents} cents', tunerLive: '{note}, {state}',
      stateOk: 'in tune', stateHigh: '{c} cents sharp', stateLow: '{c} cents flat',
      errDenied: 'The microphone is blocked. Allow it in the site or OBI app permissions and try again.',
      errDeniedIos: 'The microphone is blocked. In Safari: aA → Website Settings → Microphone → Allow.',
      errNone: 'No microphone found on this device.', errInsecure: 'The microphone only works over https.',
      errBusy: 'Another app is using the microphone. Close it and try again.', errOther: 'Could not turn on the microphone.',
      metroTitle: 'Metronome', timeSig: 'Time signature', subdivision: 'Subdivision', sound: 'Sound', accent: 'Accent on 1', tap: 'Tap tempo',
      trainer: 'Speed trainer', every: 'Every', bars: '{n} bar(s)', add: 'Add', upTo: 'Up to', enable: 'Enable',
      subQuarter: '♩ Quarters', subEighth: '♪♪ Eighths', subTriplet: '³ Triplets', subSixteenth: '♬ Sixteenths',
      sndClick: 'Click', sndWood: 'Wood block', sndHat: 'Hi-hat', bpm: 'BPM', bpmLabel: 'Tempo in BPM',
      widgetHint: 'On Android you can add the “OBI Metronome” widget to your home screen: long-press the screen → Widgets → OBI.',
      language: 'Language', notationLbl: 'Notation', theme: 'Theme', wood: 'Fretboard wood', textSize: 'Text size',
      reduceMotion: 'Reduce motion', frets: 'Visible frets', accessibility: 'Accessibility', appearance: 'Appearance', about: 'About',
      a11yTxt: 'OBI follows WCAG 2.2: AA contrast (AAA in high-contrast themes), shapes as well as colors, keyboard and screen reader support.',
      resetAll: 'Reset settings', resetConfirm: 'Reset all settings?', yes: 'Yes, reset', cancel: 'Cancel', version: 'OBI {v}',
      themes: { amp: 'Amp (orange)', vapor: 'Neon Vaporwave', metal: 'Metal', paper: 'Paper (light)', salvia: 'Sage (soft mint)', lavanda: 'Lavender (cool mist)', rosa: 'Pastel pink', celeste: 'Pastel sky blue', lakers: 'Amethyst & gold', celtics: 'Forest green', bulls: 'Charcoal & red', warriors: 'Indigo & brass', y2k: 'Y2K (2000s)', steampunk: 'Steampunk', retro: 'Retro 70s', bit8: '8-bit', hcDark: 'High contrast dark', hcLight: 'High contrast light' },
      woods: { maple: 'Maple', roasted: 'Roasted maple', mahogany: 'Mahogany', rosewood: 'Brazilian rosewood', indian: 'Indian rosewood', ebony: 'Ebony', pauferro: 'Pau ferro', wenge: 'Wenge' },
      tempo: { largo: 'Largo', adagio: 'Adagio', andante: 'Andante', moderato: 'Moderato', allegro: 'Allegro', presto: 'Presto' },
      updated: 'OBI was updated',
      guitar: 'Guitar', bass: 'Bass', leftyShort: 'left-handed', posN: 'Position {n}', fromDeg: 'from degree {d}',
      viewIntervals: 'Intervals', system: 'System', sysZones: 'Fret zones', sys3nps: '3NPS / boxes', position: 'Position', overChord: 'Over chord',
      allPositions: 'All', overNone: 'None (no layers)',
      cagedBass: 'CAGED is a guitar system; on bass use 3NPS / boxes or zones.', cagedNeedsStd: 'CAGED needs standard tuning (or standard tuned down). Try 3NPS.',
      npsHint: '3NPS: three notes per string (two for pentatonics). Great for speed and legato.', cagedHint: 'CAGED: five shapes (C, A, G, E, D) linked by the root along the neck.',
      detector: 'Finder', detHelp: 'Mark 3 to 6 notes on the neck and OBI tells you which scales and chords fit.', detTapHint: 'Tap the neck to add or remove notes.',
      detMax: 'Up to 6 notes', clear: 'Clear', detScales: 'Matching scales', detChords: 'Matching chords', detNeed: 'Mark at least 3 different notes.',
      playMode: 'Playback mode', dirUp: 'Ascending', dirDown: 'Descending', dirUpDown: 'Up and down', dirArp: 'Arpeggio (1-3-5-7)', loop: 'Loop',
      shareImg: 'Share image', copyText: 'Copy text', imgSaved: 'Image saved', shareFail: 'Could not share', copied: 'Copied',
      legendTarget: 'Target notes of {chord}', legendAvoid: 'Avoid notes (a half step above a chord tone)',
      bassInv: 'Bass / inversion', invRoot: 'Root position', inv1: '1st inversion', inv2: '2nd inversion', inv3: '3rd inversion', slashBass: 'Alternate bass (slash)', bassNote: 'bass',
      voicings: 'Voicings', voicing: 'Voicing', vcAll: 'All', vcOpen: 'Open', vcBarre: 'Barre', vcTriad: 'Triads', vcDrop2: 'Drop 2', vcDrop3: 'Drop 3', vcHendrix: 'Hendrix',
      vcHelp: 'Tap a diagram to hear it and see it on the neck. Diamond = root.', vcNone: 'No playable shapes of this kind for this tuning and fret range.',
      bassArp: 'On bass, the chord arpeggios are shown across the neck.', compatScales: 'Compatible scales and modes', compatHelp: 'They contain every chord tone. Tap one to open it.',
      refFreq: 'Reference pitch', def: 'standard', tunerMode: 'Mode', modeTemper: 'By string', modeCents: 'Chromatic (cents)',
      muteMode: 'Silent mode', holdMode: 'Sustained tone', muteHelp: 'Silent mode: no sound at all. Tap a string to lock it as the target.', holdHelp: 'Sustained tone: the note keeps sounding until you tap it again.',
      autoString: 'Automatic string', lockedString: 'Locked string: {note}',
      accentGrid: 'Accent grid', gridHelp: 'Tap each hit: ● normal → ■ accent → ○ rest.', poly: 'Polyrhythm', polyDesc: '{a} against {b}', none: 'None',
      swingAmt: 'Swing amount', volBeat: 'Beat volume', volSub: 'Subdivision volume',
      subgBasic: 'Basic', subgComp: 'Compound / Swing', subgIrr: 'Irregular (5, 7)', subgPat: 'Patterns',
      sub: { q: 'Quarters', e: 'Eighths', s: 'Sixteenths', t32: '32nds', tri: 'Triplets', swing: 'Swing', shuffle: 'Shuffle', triOpen: 'Open triplet (3 over 2)', sext: 'Sextuplets', quint: 'Quintuplets', sept: 'Septuplets', gallop: 'Gallop', revGallop: 'Reverse gallop', dotted: 'Dotted eighth + 16th' },
      trMode: 'Increase every', trBars: 'Bars', trMin: 'Minutes', minutes: '{n} min',
      muting: 'Bar muting', mutingHelp: 'Plays some bars and goes silent for others so you keep time on your own.', playBars: 'Play', muteBars: 'Mute', dropBeat: 'Drop-beat (random silent beats)',
      presets: 'Session presets', savePreset: 'Save current', deletePreset: 'Delete preset', noPresets: 'No presets saved yet.', presetSaved: 'Preset saved',
      beatN: 'Beat {n}', hitN: 'hit {n}', stRest: 'rest', stAccent: 'accent', stNormal: 'normal', unitEighth: '♪ = BPM',
      latencyWarn: 'Your audio output has about {ms} ms of delay (Bluetooth headphones?). The light compensates automatically; to play in time use wired headphones or the speaker.',
      batteryWarn: 'Battery at {p}%: power saving may slow the metronome if the app goes to the background.',
      fatigueWarn: 'Above 160 BPM, lower the subdivision volume to avoid ear fatigue.',
      handNeck: 'Hand and neck', hand: 'Dominant hand', rightHanded: 'Right-handed', leftHanded: 'Left-handed', leftyHelp: 'Left-handed mirrors the neck (nut on the right), chord diagrams and the tuner string order.',
      lowTop: 'Low string on top (as you see the guitar when looking at it)', soundSync: 'Sound and sync',
      wakeLock: 'Keep screen on', wakeOff: 'Never', wakeActive: 'While something is playing (metronome, scale, progression or recording) or the tuner is on', wakeAlways: 'Whenever OBI is open',
      latencyComp: 'Visual latency compensation', latencyHelp: 'If the metronome light runs ahead of the sound (e.g. with Bluetooth), raise it until they match.',
    },
  };

  /* ---------- 2.4.2: Cuestionario Blitz, tips con ampolleta, favoritos ----------
     En los tips, {n:G} se reemplaza por la nota en la notación activa (Sol / G) y {m:F} por el acorde menor (Fam / Fm). */
  Object.assign(S.es, {
    blitz: 'Reto', blitzShort: 'Reto', blitzCount: 'Número de preguntas',
    blitzIntro: 'Ronda rápida de {n} preguntas: escucha y elige entre 4 opciones. Lo que falles queda en tu registro de debilidades.',
    blitzStart: 'Empezar', blitzAgain: 'Otra ronda', blitzDone: 'Listo', blitzRepeat: 'Repetir sonido', blitzKeepOne: 'Selecciona al menos un tipo',
    blitzWhat: 'Qué practicar', blitzQ: 'Pregunta {i} de {n}', blitzOf: '{ok} de {n}',
    blitzQInt: '¿Qué intervalo suena?', blitzQCh: '¿Qué acorde suena?', blitzQEar: 'Primero suena {ref}. ¿Qué nota viene después?',
    blitzPerfect: '¡Ronda perfecta!', blitzGood: '¡Buena ronda!', blitzRetry: 'Las preguntas que fallaste aparecerán con más frecuencia.',
    blitzExcellent: '¡Excelente!', blitzBuena: '¡Buena!', blitzAlmost: 'Casi: era {x}', blitzReinforce: 'Para reforzar',
    blitzKinds: { int: 'Intervalos', ch: 'Acordes', ear: 'Oído' }, excellent: 'Excelente', good: 'Buena',
    tipsBtn: 'Ideas para tocar', tipsBasic: 'Básico', tipsAdv: 'Avanzado',
    tipsSetting: 'Mostrar ampolletas (💡)', tipsSettingSub: 'Una ampolleta en cada sección con ideas para tocar',
    fav: 'Favoritos', favAdd: 'Guardar en favoritos', favRemove: 'Quitar de favoritos', favSaved: 'Guardado en favoritos', favRemoved: 'Quitado de favoritos',
    favScales: 'Escalas guardadas', favChords: 'Acordes guardados',
    favEmptySc: 'Aún no has guardado escalas. Toca ☆ junto al nombre de una escala para tenerla a mano.',
    favEmptyCh: 'Aún no has guardado acordes. Toca ☆ bajo las posiciones para guardar el acorde o la posición que elegiste.',
    favPickSc: 'Elegir una escala', favPickCh: 'Elegir un acorde',
    favSaveChord: 'Guardar acorde', favSaveVoicing: 'Guardar posición', favChordOnly: 'Acorde (sin posición)',
    favOtherTuning: 'Esta posición se guardó con otra afinación: abro el acorde sin marcarla.', favOtherTag: 'otra afinación', favFull: 'Llegaste al máximo de {n} favoritos: quita alguno primero.',
    circlesLive: '{key} mayor · {sig} · relativa: {rel}',
  });
  Object.assign(S.en, {
    blitz: 'Challenge', blitzShort: 'Challenge', blitzCount: 'Number of questions',
    blitzIntro: 'Quick {n}-question round: listen and pick one of 4 options. Whatever you miss goes into your weak-spot log.',
    blitzStart: 'Start', blitzAgain: 'Another round', blitzDone: 'Done', blitzRepeat: 'Play it again', blitzKeepOne: 'Keep at least one type',
    blitzWhat: 'What to practice', blitzQ: 'Question {i} of {n}', blitzOf: '{ok} of {n}',
    blitzQInt: 'Which interval is it?', blitzQCh: 'Which chord is it?', blitzQEar: 'First you hear {ref}. Which note comes next?',
    blitzPerfect: 'Perfect round!', blitzGood: 'Good round!', blitzRetry: 'The questions you missed will come up more often.',
    blitzExcellent: 'Excellent!', blitzBuena: 'Good!', blitzAlmost: 'Close: it was {x}', blitzReinforce: 'To work on',
    blitzKinds: { int: 'Intervals', ch: 'Chords', ear: 'Ear' }, excellent: 'Excellent', good: 'Good',
    tipsBtn: 'Ideas para tocar', tipsBasic: 'Basics', tipsAdv: 'Advanced',
    tipsSetting: 'Show tips (💡)', tipsSettingSub: 'A lightbulb on each section with things to try',
    fav: 'Favorites', favAdd: 'Save to favorites', favRemove: 'Remove from favorites', favSaved: 'Saved to favorites', favRemoved: 'Removed from favorites',
    favScales: 'Saved scales', favChords: 'Saved chords',
    favEmptySc: 'No saved scales yet. Tap ☆ next to a scale name to keep it handy.',
    favEmptyCh: 'No saved chords yet. Tap ☆ under the shapes to save the chord or the shape you picked.',
    favPickSc: 'Pick a scale', favPickCh: 'Pick a chord',
    favSaveChord: 'Save chord', favSaveVoicing: 'Save shape', favChordOnly: 'Chord (no shape)',
    favOtherTuning: 'This shape was saved in another tuning, so the chord opens without it.', favOtherTag: 'other tuning', favFull: 'You hit the limit of {n} favorites: remove one first.',
    circlesLive: '{key} major · {sig} · relative: {rel}',
  });

  /* ---------- 2.4.3: textos de la interfaz que antes estaban escritos dentro de app.js (t('ui.…')) ---------- */
  S.es.ui = {
    "favoritas": "Favoritas",
    "quitarDeFavoritas": "Quitar de favoritas",
    "marcarComoFavorita": "Marcar como favorita",
    "anadidaAFavoritas": "Añadida a favoritas",
    "quitadaDeFavoritas": "Quitada de favoritas",
    "practica": "Práctica",
    "metronomo": "Metrónomo",
    "n1AInversion": "1.ª inversión",
    "n2AInversion": "2.ª inversión",
    "n3AInversion": "3.ª inversión",
    "intervalos": "Intervalos",
    "grados": "Grados",
    "puntos": "Puntos",
    "escalas": "escalas",
    "tocar": "Tocar",
    "posicion": "Posición",
    "detector": "Detector",
    "horizontal": "Horizontal",
    "masOpciones": "Más opciones",
    "mas": "Más",
    "posicionAnterior": "Posición anterior",
    "posicionSiguiente": "Posición siguiente",
    "elegirEscala": "Elegir escala",
    "listo": "Listo",
    "posicionYCapas": "Posición y capas",
    "reproducir": "Reproducir",
    "verCampoArmonico": "Ver campo armónico",
    "intervalosConsultaYPractica": "Intervalos (consulta y práctica)",
    "dondeSeUsa": "Dónde se usa",
    "masComunes": "Más comunes",
    "todas": "Todas",
    "filtroDeEscalas": "Filtro de escalas",
    "notas": "notas",
    "coinciden": "coinciden",
    "exacta": "exacta",
    "exacto": "exacto",
    "campoArmonico": "Campo armónico",
    "triadas": "Tríadas",
    "tetradas7A": "Tétradas (7.ª)",
    "tipoDeAcorde": "Tipo de acorde",
    "grado": "Grado",
    "abrirEnAcordes": "Abrir en Acordes",
    "seAbreConLaTonica": "Se abre con la tónica, la calidad y la afinación activa.",
    "consulta": "Consulta",
    "modo": "Modo",
    "estadoFundamental": "estado fundamental",
    "botones": "Botones",
    "mastil": "Mástil",
    "entrada": "Entrada",
    "mostrarInversionesBajo": "Mostrar inversiones / bajo",
    "laPrimeraEsElBajo": "la primera es el bajo",
    "puedesAgregarHasta6": "puedes agregar hasta 6",
    "notas2": "Notas",
    "b": "B",
    "maximo6Notas": "Máximo 6 notas",
    "mastilTocaDe3A": "Mástil: toca de 3 a 6 notas",
    "eligeAlMenos3Notas": "Elige al menos 3 notas distintas. Se comparan sin importar la octava; con “Mostrar inversiones / bajo” la nota más grave se usa como bajo.",
    "sinCoincidenciaExacta": "Sin coincidencia exacta",
    "noEsUnaTriadaNi": "No es una tríada ni una cuatríada de la lista (mayor, menor, disminuido, aumentado, sus2, sus4, 6, 7, maj7, m7, m7♭5, dim7).",
    "loMasCercano": "Lo más cercano",
    "acorde": "Acorde",
    "sin5A": "sin 5.ª",
    "bajo": "bajo",
    "tambienPuedeLeerseComo": "También puede leerse como",
    "verEnConsulta": "Ver en Consulta",
    "septimas": "Séptimas",
    "extendidos": "Extendidos",
    "alterados": "Alterados",
    "tipos": "tipos",
    "escalas2": "Escalas",
    "compartir": "Compartir",
    "elegirAcorde": "Elegir acorde",
    "fundamental": "fundamental",
    "n1AInv": "1.ª inv.",
    "n2AInv": "2.ª inv.",
    "n3AInv": "3.ª inv.",
    "cejilla": "cejilla",
    "de": "de",
    "disminuido": "disminuido",
    "tonica": "tónica",
    "subdominantePredominante": "subdominante (predominante)",
    "tonicaSustituto": "tónica (sustituto)",
    "subdominante": "subdominante",
    "dominante": "dominante",
    "tonicaRelativa": "tónica relativa",
    "dominanteSensible": "dominante (sensible)",
    "funcion": "función",
    "en": "en",
    "opcionesDelAfinador": "Opciones del afinador",
    "opciones": "Opciones",
    "ajustesDelAfinador": "Ajustes del afinador",
    "estabilidadDeLaAguja": "Estabilidad de la aguja",
    "agil": "Ágil",
    "estable": "Estable",
    "suave": "Suave",
    "agilReaccionaAlInstanteSuave": "Ágil reacciona al instante; Suave filtra más el temblor. La referencia A4 se cambia arriba y es la misma en toda la app.",
    "cuerdasDeReferencia": "Cuerdas de referencia",
    "escuchar": "Escuchar",
    "sinSenal": "Sin señal",
    "practicaYSonido": "Práctica y sonido",
    "sonidoYVolumen": "Sonido y volumen",
    "reforzarDebilidades": "Reforzar debilidades",
    "mezclaDePractica65Puntos": "Mezcla de práctica: ~65 % puntos a reforzar · ~35 % repaso de lo que ya dominas.",
    "paraReforzar": "Para reforzar",
    "semitono": "semitono",
    "semitonos": "semitonos",
    "grado2": "grado",
    "responderNota": "Responder nota",
    "racha": "Racha",
    "mejor": "Mejor",
    "precision": "Precisión",
    "oido": "Oído",
    "lectura": "Lectura",
    "practica2": "Práctica",
    "notaRaiz": "Nota fundamental",
    "distancia": "Distancia",
    "simples": "Simples",
    "compuestos": "Compuestos",
    "direccion": "Dirección",
    "ascendente": "Ascendente",
    "descendente": "Descendente",
    "armonico": "Armónico",
    "octava": "octava",
    "compuestoSumaUnaOctavaAl": "Compuesto: suma una octava al intervalo simple.",
    "fueraDelRangoDeEste": "Fuera del rango de este instrumento con los trastes visibles.",
    "intervalosCompuestosMasDeUna": "Intervalos compuestos (más de una octava)",
    "eligeLaNota1": "Elige la Nota 1",
    "eligeLaNota2": "Elige la Nota 2",
    "nota1": "Nota 1",
    "tocaOtraNotaParaEmpezar": "Toca otra nota para empezar de nuevo",
    "mastilTocaDosNotas": "Mástil: toca dos notas",
    "eligeDosNotasParaVer": "Elige dos notas para ver el intervalo, sus semitonos, su grado y sus enarmonías.",
    "armonico2": "armónico",
    "descendente2": "descendente",
    "ascendente2": "ascendente",
    "enarmonias": "Enarmonías",
    "compuesto": "Compuesto",
    "laNota2QuedoMas": "La Nota 2 quedó más grave que la 1: es un intervalo descendente.",
    "laNota2QuedoMas2": "La Nota 2 quedó más aguda que la 1: es un intervalo ascendente.",
    "preguntaPor": "Pregunta por",
    "audioMastil": "Audio + mástil",
    "soloAudio": "Sólo audio",
    "soloMastil": "Sólo mástil",
    "simplesHasta8A": "Simples (hasta 8.ª)",
    "conCompuestosHasta15A": "Con compuestos (hasta 15.ª)",
    "mezcla": "Mezcla",
    "queIntervaloEs": "¿Qué intervalo es?",
    "repetir": "Repetir",
    "siguiente": "Siguiente",
    "grado3": "grado",
    "intervalo": "Intervalo",
    "excelente": "¡Excelente!",
    "casiEra": "Casi: era",
    "elegiste": "elegiste",
    "escuchaloOtraVezConRepetir": "Escúchalo otra vez con “Repetir”.",
    "dificultad": "Dificultad",
    "facil": "Fácil",
    "media": "Media",
    "dificil": "Difícil",
    "rango": "Rango",
    "desdeCuerda": "Desde cuerda",
    "hastaCuerda": "Hasta cuerda",
    "desdeTraste": "Desde traste",
    "hastaTraste": "Hasta traste",
    "soloNotasNaturales": "Sólo notas naturales",
    "referenciaAntesDeLaNota": "Referencia antes de la nota",
    "ninguna": "Ninguna",
    "tonica2": "Tónica",
    "cuerdaAlAireDeEsa": "Cuerda al aire de esa cuerda",
    "nuevaNota": "Nueva nota",
    "referencia": "Referencia",
    "octava2": "Octava",
    "historialDeErrores": "Historial de errores",
    "grado4": "grado",
    "modoSoloNotasNaturales": "Modo: solo notas naturales",
    "modo12Notas": "Modo: 12 notas",
    "sono": "Sonó",
    "respondiste": "respondiste",
    "errorDeOctava": "error de octava",
    "sinErroresTodaviaEnEste": "Sin errores todavía en este modo.",
    "elRangoNoTieneNotas": "El rango no tiene notas",
    "escuchaYEligeLaNota": "Escucha y elige la nota…",
    "primeroTocaNuevaNota": "Primero toca “Nueva nota”",
    "notaCorrectaOctavaEquivocada": "nota correcta, octava equivocada",
    "grados2": "grados",
    "todoElMastil": "Todo el mástil",
    "trastes04": "Trastes 0–4",
    "trastes59": "Trastes 5–9",
    "trastes1014": "Trastes 10–14",
    "trastes15": "Trastes 15+",
    "aRepasar": "A repasar",
    "excelente2": "Excelente",
    "buena": "Buena",
    "apareceUnaMarcaEnEl": "Aparece una marca en el mástil: elige su nota lo más rápido posible. Se mide el tiempo exacto de cada respuesta para separar lo que ya está en la memoria de lo que todavía deduces.",
    "zona": "Zona",
    "preguntas": "Preguntas",
    "ocultarNombresDeCuerdas": "Ocultar nombres de cuerdas",
    "ocultarNumerosDeTraste": "Ocultar números de traste",
    "cuerda": "cuerda",
    "traste": "traste",
    "empezar": "Empezar",
    "acumuladoPorCuerda": "Acumulado por cuerda",
    "aRepasar2": "A repasar",
    "acierto": "Acierto",
    "promedio": "Promedio",
    "med": "Med.",
    "etiqueta": "Etiqueta",
    "porAfinacionActiva": "Por afinación activa",
    "todaviaNoHayMedicionesCon": "Todavía no hay mediciones con esta afinación.",
    "resumen": "Resumen",
    "mediana": "Mediana",
    "n3PosicionesParaSeguirPracticand": "3 posiciones para seguir practicando",
    "posicionesParaSeguirPracticando": "Posiciones para seguir practicando",
    "porCuerda": "Por cuerda",
    "porZona": "Por zona",
    "mientrasUsasElMetronomoEl": "Mientras suena algo (metrónomo, escala, progresión o grabación) o usas el afinador",
    "tambienEnElRestoDe": "También en el resto de la app",
    "usaMasBateria": "Usa más batería",
    "practicaYDatos": "Práctica y datos",
    "estadisticasGuardadasEnEsteDispo": "Estadísticas guardadas en este dispositivo",
    "widgetDeMetronomoAndroid": "Widget de metrónomo (Android)",
    "enarmonia": "Enarmonía",
    "automatica": "Automática",
    "sostenidos": "Sostenidos",
    "bemoles": "Bemoles",
    "seUsaParaNotasSueltas": "Se usa para notas sueltas (mástil, afinador cromático, detector) y para desempatar tonalidades como Fa♯/Sol♭. Las escalas se deletrean según su armadura.",
    "acordesMenores": "Acordes menores",
    "posicionesMedidas": "posiciones medidas",
    "borrarEstadisticasDePractica": "Borrar estadísticas de práctica",
    "borrarAjustes": "Borrar ajustes",
    "vistaPrevia": "Vista previa",
    "primario": "Primario",
    "secundario": "Secundario",
    "foco": "Foco",
    "casiEraSol": "Casi: era Sol",
    "simularEstados": "Simular estados",
    "entiendoQueNoSePuede": "Entiendo que no se puede deshacer",
    "borrarEstadisticasDePractica2": "¿Borrar estadísticas de práctica?",
    "seBorranRachasPrecisionHistorial": "Se borran rachas, precisión, historial de errores, tiempos de lectura y el mapa de puntos a reforzar (por nota, posición e intervalo). Tus ajustes no cambian.",
    "siBorrarEstadisticas": "Sí, borrar estadísticas",
    "estadisticasYMapaDeDebilidades": "Estadísticas y mapa de debilidades borrados",
    "borrarTodosLosAjustes": "¿Borrar todos los ajustes?",
    "vuelvenALosValoresDe": "Vuelven a los valores de fábrica el tema, la afinación, el idioma, la mano, las sesiones guardadas del metrónomo y las estadísticas de práctica. La app se reinicia.",
    "siBorrarTodo": "Sí, borrar todo",
    "paso": "Paso"
  };
  S.en.ui = {
    "favoritas": "Favorites",
    "quitarDeFavoritas": "Remove from favorites",
    "marcarComoFavorita": "Mark as favorite",
    "anadidaAFavoritas": "Added to favorites",
    "quitadaDeFavoritas": "Removed from favorites",
    "practica": "Practice",
    "metronomo": "Metronome",
    "n1AInversion": "1st inversion",
    "n2AInversion": "2nd inversion",
    "n3AInversion": "3rd inversion",
    "intervalos": "Intervals",
    "grados": "Degrees",
    "puntos": "Dots",
    "escalas": "scales",
    "tocar": "Play",
    "posicion": "Position",
    "detector": "Finder",
    "horizontal": "Landscape",
    "masOpciones": "More options",
    "mas": "More",
    "posicionAnterior": "Previous position",
    "posicionSiguiente": "Next position",
    "elegirEscala": "Choose scale",
    "listo": "Done",
    "posicionYCapas": "Position & layers",
    "reproducir": "Playback",
    "verCampoArmonico": "View harmonic field",
    "intervalosConsultaYPractica": "Intervals (reference & practice)",
    "dondeSeUsa": "Where it’s used",
    "masComunes": "Most common",
    "todas": "All",
    "filtroDeEscalas": "Scale filter",
    "notas": "notes",
    "coinciden": "match",
    "exacta": "exact",
    "exacto": "exact",
    "campoArmonico": "Harmonic field",
    "triadas": "Triads",
    "tetradas7A": "Sevenths",
    "tipoDeAcorde": "Chord size",
    "grado": "Degree",
    "abrirEnAcordes": "Open in Chords",
    "seAbreConLaTonica": "Opens with this root, quality and the active tuning.",
    "consulta": "Reference",
    "modo": "Mode",
    "estadoFundamental": "root position",
    "botones": "Buttons",
    "mastil": "Neck",
    "entrada": "Input",
    "mostrarInversionesBajo": "Show inversions / bass",
    "laPrimeraEsElBajo": "the first one is the bass",
    "puedesAgregarHasta6": "you can add up to 6",
    "notas2": "Notes",
    "b": "B",
    "maximo6Notas": "Up to 6 notes",
    "mastilTocaDe3A": "Neck: tap 3 to 6 notes",
    "eligeAlMenos3Notas": "Pick at least 3 different notes. They are compared regardless of octave; with “Show inversions / bass” the lowest note is the bass.",
    "sinCoincidenciaExacta": "No exact match",
    "noEsUnaTriadaNi": "Not a triad or seventh chord from the list (major, minor, diminished, augmented, sus2, sus4, 6, 7, maj7, m7, m7♭5, dim7).",
    "loMasCercano": "Closest",
    "acorde": "Chord",
    "sin5A": "no 5th",
    "bajo": "bass",
    "tambienPuedeLeerseComo": "Can also be read as",
    "verEnConsulta": "Open in Reference",
    "septimas": "Sevenths",
    "extendidos": "Extended",
    "alterados": "Altered",
    "tipos": "types",
    "escalas2": "Scales",
    "compartir": "Share",
    "elegirAcorde": "Choose chord",
    "fundamental": "root position",
    "n1AInv": "1st inv.",
    "n2AInv": "2nd inv.",
    "n3AInv": "3rd inv.",
    "cejilla": "barre",
    "de": "of",
    "disminuido": "diminished",
    "tonica": "tonic",
    "subdominantePredominante": "subdominant (predominant)",
    "tonicaSustituto": "tonic (substitute)",
    "subdominante": "subdominant",
    "dominante": "dominant",
    "tonicaRelativa": "relative tonic",
    "dominanteSensible": "dominant (leading tone)",
    "funcion": "function",
    "en": "in",
    "opcionesDelAfinador": "Tuner options",
    "opciones": "Options",
    "ajustesDelAfinador": "Tuner settings",
    "estabilidadDeLaAguja": "Needle stability",
    "agil": "Agile",
    "estable": "Stable",
    "suave": "Smooth",
    "agilReaccionaAlInstanteSuave": "Agile reacts instantly; Smooth filters more jitter. The A4 reference above is shared across the app.",
    "cuerdasDeReferencia": "Reference strings",
    "escuchar": "Listen",
    "sinSenal": "No signal",
    "practicaYSonido": "Practice & sound",
    "sonidoYVolumen": "Sound & volume",
    "reforzarDebilidades": "Focus on weak spots",
    "mezclaDePractica65Puntos": "Practice mix: ~65% weak spots · ~35% review of what you know.",
    "paraReforzar": "To reinforce",
    "semitono": "semitone",
    "semitonos": "semitones",
    "grado2": "degree",
    "responderNota": "Answer note",
    "racha": "Streak",
    "mejor": "Best",
    "precision": "Accuracy",
    "oido": "Ear",
    "lectura": "Reading",
    "practica2": "Quiz",
    "notaRaiz": "Root note",
    "distancia": "Distance",
    "simples": "Simple",
    "compuestos": "Compound",
    "direccion": "Direction",
    "ascendente": "Ascending",
    "descendente": "Descending",
    "armonico": "Harmonic",
    "octava": "octave",
    "compuestoSumaUnaOctavaAl": "Compound: an octave plus the simple interval.",
    "fueraDelRangoDeEste": "Out of range for this instrument and fret count.",
    "intervalosCompuestosMasDeUna": "Compound intervals (over an octave)",
    "eligeLaNota1": "Pick note 1",
    "eligeLaNota2": "Pick note 2",
    "nota1": "note 1",
    "tocaOtraNotaParaEmpezar": "Tap another note to start over",
    "mastilTocaDosNotas": "Neck: tap two notes",
    "eligeDosNotasParaVer": "Pick two notes to see the interval, semitones, degree and enharmonics.",
    "armonico2": "harmonic",
    "descendente2": "descending",
    "ascendente2": "ascending",
    "enarmonias": "Enharmonics",
    "compuesto": "Compound",
    "laNota2QuedoMas": "Note 2 is lower than note 1: this is a descending interval.",
    "laNota2QuedoMas2": "Note 2 is higher than note 1: this is an ascending interval.",
    "preguntaPor": "Ask by",
    "audioMastil": "Audio + neck",
    "soloAudio": "Audio only",
    "soloMastil": "Neck only",
    "simplesHasta8A": "Simple (to octave)",
    "conCompuestosHasta15A": "With compound (to 15th)",
    "mezcla": "Mixed",
    "queIntervaloEs": "Which interval is it?",
    "repetir": "Repeat",
    "siguiente": "Next",
    "grado3": "deg.",
    "intervalo": "Interval",
    "excelente": "Excellent!",
    "casiEra": "Almost: it was",
    "elegiste": "you chose",
    "escuchaloOtraVezConRepetir": "Listen again with “Repeat”.",
    "dificultad": "Difficulty",
    "facil": "Easy",
    "media": "Medium",
    "dificil": "Hard",
    "rango": "Range",
    "desdeCuerda": "From string",
    "hastaCuerda": "To string",
    "desdeTraste": "From fret",
    "hastaTraste": "To fret",
    "soloNotasNaturales": "Natural notes only",
    "referenciaAntesDeLaNota": "Reference before the note",
    "ninguna": "None",
    "tonica2": "Tonic",
    "cuerdaAlAireDeEsa": "Open string of that string",
    "nuevaNota": "New note",
    "referencia": "Reference",
    "octava2": "Octave",
    "historialDeErrores": "Error history",
    "grado4": "step",
    "modoSoloNotasNaturales": "Mode: natural notes only",
    "modo12Notas": "Mode: all 12 notes",
    "sono": "Played",
    "respondiste": "you said",
    "errorDeOctava": "octave error",
    "sinErroresTodaviaEnEste": "No errors yet in this mode.",
    "elRangoNoTieneNotas": "Range has no notes",
    "escuchaYEligeLaNota": "Listen and pick the note…",
    "primeroTocaNuevaNota": "Tap “New note” first",
    "notaCorrectaOctavaEquivocada": "right note, wrong octave",
    "grados2": "steps",
    "todoElMastil": "Whole neck",
    "trastes04": "Frets 0–4",
    "trastes59": "Frets 5–9",
    "trastes1014": "Frets 10–14",
    "trastes15": "Frets 15+",
    "aRepasar": "To review",
    "excelente2": "Excellent",
    "buena": "Good",
    "apareceUnaMarcaEnEl": "A mark appears on the neck: pick its note as fast as you can. Each answer is timed to separate what you know by memory from what you still work out.",
    "zona": "Zone",
    "preguntas": "Questions",
    "ocultarNombresDeCuerdas": "Hide string names",
    "ocultarNumerosDeTraste": "Hide fret numbers",
    "cuerda": "string",
    "traste": "fret",
    "empezar": "Start",
    "acumuladoPorCuerda": "All-time by string",
    "aRepasar2": "Review",
    "acierto": "Hit",
    "promedio": "Mean",
    "med": "Med.",
    "etiqueta": "Tag",
    "porAfinacionActiva": "For the active tuning",
    "todaviaNoHayMedicionesCon": "No measurements yet for this tuning.",
    "resumen": "Summary",
    "mediana": "Median",
    "n3PosicionesParaSeguirPracticand": "3 positions to keep practicing",
    "posicionesParaSeguirPracticando": "Positions to keep practicing",
    "porCuerda": "By string",
    "porZona": "By zone",
    "mientrasUsasElMetronomoEl": "While something is playing (metronome, scale, progression or recording) or the tuner is on",
    "tambienEnElRestoDe": "Everywhere in the app",
    "usaMasBateria": "Uses more battery",
    "practicaYDatos": "Practice & data",
    "estadisticasGuardadasEnEsteDispo": "Stats stored on this device",
    "widgetDeMetronomoAndroid": "Metronome widget (Android)",
    "enarmonia": "Enharmonics",
    "automatica": "Automatic",
    "sostenidos": "Sharps",
    "bemoles": "Flats",
    "seUsaParaNotasSueltas": "Used for single notes (neck, chromatic tuner, finder) and to break ties between keys like F♯/G♭. Scales are spelled by their key signature.",
    "acordesMenores": "Minor chords",
    "posicionesMedidas": "positions measured",
    "borrarEstadisticasDePractica": "Clear practice stats",
    "borrarAjustes": "Reset settings",
    "vistaPrevia": "Preview",
    "primario": "Primary",
    "secundario": "Secondary",
    "foco": "Focus",
    "casiEraSol": "Almost: it was G",
    "simularEstados": "Simulate states",
    "entiendoQueNoSePuede": "I understand this can’t be undone",
    "borrarEstadisticasDePractica2": "Clear practice stats?",
    "seBorranRachasPrecisionHistorial": "Streaks, accuracy, error history, reading times and the weak-spot map (by note, position and interval) are deleted. Your settings stay.",
    "siBorrarEstadisticas": "Yes, clear stats",
    "estadisticasYMapaDeDebilidades": "Stats and weak-spot map cleared",
    "borrarTodosLosAjustes": "Reset all settings?",
    "vuelvenALosValoresDe": "Theme, tuning, language, hand, metronome session presets and practice stats go back to defaults. The app restarts.",
    "siBorrarTodo": "Yes, reset everything",
    "paso": "Step"
  };
  S.es.ui2 = {"detMarked": "{n} notas marcadas ✓", "detMarkedOf": "{n}/{need} notas marcadas", "detMarkMore": "marca {n} más en el mástil (máx. 6)", "hfNeeds7": "El campo armónico por terceras se arma con escalas de 7 notas. Esta escala tiene {n}. Prueba con su modo o escala madre (por ejemplo, mayor/menor natural).", "cdPickMore1": "elige 1 nota más (máx. 6)", "cdPickMoreN": "elige {n} notas más (máx. 6)", "fewSamples": "Aún hay pocas muestras ({n} de {min}): por ahora las preguntas siguen siendo variadas para no sesgar desde el inicio.", "semis": "{n} semitonos", "tone1": "1 tono", "tonesN": "{n} tonos", "halfTone": "½ tono", "oneStringFrets": "En una misma cuerda: {n} trastes.", "shownSimple1": "Se muestra como simple: en el mástil hay 1 octava más. Activa “Intervalos compuestos” para verlo completo.", "shownSimpleN": "Se muestra como simple: en el mástil hay {n} octavas más. Activa “Intervalos compuestos” para verlo completo.", "earRange": "Cuerdas {s1}–{s2}, trastes {f1}–{f2}", "earNat": ", solo naturales", "earAll": ", 12 notas", "earOct": ", responde también la octava", "readLegend": "Excelente = acierto en {s} s o menos (memoria consolidada). Buena = acierto con algo más de tiempo (deducción). A repasar = vuelve en la próxima práctica de refuerzo."};
  S.en.ui2 = {"detMarked": "{n} notes marked ✓", "detMarkedOf": "{n}/{need} notes marked", "detMarkMore": "mark {n} more on the neck (max 6)", "hfNeeds7": "A harmonic field built in thirds needs a 7-note scale. This one has {n}. Try its parent scale (e.g. major / natural minor).", "cdPickMore1": "pick 1 more note (max 6)", "cdPickMoreN": "pick {n} more notes (max 6)", "fewSamples": "Few samples yet ({n} of {min}): questions stay varied for now so the focus isn't biased.", "semis": "{n} semitones", "tone1": "1 whole step", "tonesN": "{n} whole steps", "halfTone": "half step", "oneStringFrets": "On one string: {n} frets.", "shownSimple1": "Shown as simple: there is 1 more octave on the neck. Turn on compound intervals to see it in full.", "shownSimpleN": "Shown as simple: there are {n} more octaves on the neck. Turn on compound intervals to see it in full.", "earRange": "Strings {s1}–{s2}, frets {f1}–{f2}", "earNat": ", naturals only", "earAll": ", all 12 notes", "earOct": ", answer the octave too", "readLegend": "Excellent = correct within {s} s (solid memory). Good = correct with a bit more time (deduction). To review = comes back in your next focused practice."};
  S.es.tunGroups = { std: 'Estándar y descensos', drop: 'Drop', open: 'Abiertas', other: 'Otras' };
  S.en.tunGroups = { std: 'Standard & lowered', drop: 'Drop', open: 'Open', other: 'Other' };
  Object.assign(S.es, {
    bk: { title: 'Respaldo de datos', hint: 'Guarda tus ajustes, estadísticas y favoritos. Hazlo antes de desinstalar o cambiar de teléfono.', export: 'Exportar', import: 'Importar', copyHint: 'Se copió el respaldo. Pégalo en una nota o envíatelo; también puedes copiarlo desde aquí:', copy: 'Copiar respaldo', copied: 'Respaldo copiado', copyFail: 'No se pudo copiar: selecciona el texto y cópialo', importHint: 'Pega aquí el texto del respaldo o elige el archivo .json.', file: 'Elegir archivo', restore: 'Restaurar', invalid: 'Ese texto no es un respaldo de OBI', confirmTitle: '¿Restaurar este respaldo?', confirmBody: 'Respaldo de OBI {v} ({d}). Reemplaza tus ajustes, estadísticas y favoritos actuales.', confirmOk: 'Sí, restaurar' },
    fav2: { up: 'Subir', down: 'Bajar', posN: 'posición {n}' },
  });
  Object.assign(S.en, {
    bk: { title: 'Data backup', hint: 'Save your settings, stats and favorites. Do it before uninstalling or switching phones.', export: 'Export', import: 'Import', copyHint: 'The backup was copied. Paste it into a note or send it to yourself; you can also copy it from here:', copy: 'Copy backup', copied: 'Backup copied', copyFail: 'Couldn’t copy: select the text and copy it', importHint: 'Paste the backup text here or pick the .json file.', file: 'Pick a file', restore: 'Restore', invalid: 'That text isn’t an OBI backup', confirmTitle: 'Restore this backup?', confirmBody: 'OBI {v} backup ({d}). It replaces your current settings, stats and favorites.', confirmOk: 'Yes, restore' },
    fav2: { up: 'Move up', down: 'Move down', posN: 'position {n}' },
  });
  Object.assign(S.es, {
    real: { bassOnly: 'Con el bajo seleccionado suena el bajo eléctrico. Para elegir entre nailon y eléctrica limpia, cambia el instrumento a guitarra.', title: 'Sonido realista', switch: 'Usar sonido realista (guitarra y bajo grabados)', guitar: 'Sonido de guitarra', inst: { nylon: 'Nailon', clean: 'Eléctrica limpia', bass: 'Bajo eléctrico' },
      loading: 'Cargando {inst}… {p} %', ready: 'Sonido realista listo', error: 'No se pudo cargar el sonido realista: sigue el sintetizado',
      intro: 'OBI suena con guitarra y bajo grabados: nailon o eléctrica limpia, y bajo eléctrico.',
      basic: 'Modo de sonido básico',
      basicHint: 'Cambia a un sonido sintetizado, más liviano. Úsalo en teléfonos antiguos o con limitaciones técnicas, si la app se pone lenta o el sonido se corta.',
      basicShort: 'sonido básico',
      help: 'El sonido grabado viene dentro de la app (≈ 1 MB), funciona sin conexión y se carga una vez por instrumento; después cada nota suena al instante. Con nailon, las notas más graves de 7 y 8 cuerdas suenan con la eléctrica limpia. Mientras carga, suena el sintetizado.',
      credits: 'Sonido realista: FluidR3 de Frank Wen (licencia MIT), renderizado por Benjamin Gleitzman (CC BY 3.0).' },
  });
  Object.assign(S.en, {
    real: { bassOnly: 'With the bass selected, the electric bass plays. To choose between nylon and clean electric, switch the instrument to guitar.', title: 'Realistic sound', switch: 'Use realistic sound (recorded guitar and bass)', guitar: 'Guitar sound', inst: { nylon: 'Nylon', clean: 'Clean electric', bass: 'Electric bass' },
      loading: 'Loading {inst}… {p}%', ready: 'Realistic sound ready', error: 'Couldn’t load the realistic sound: the synth keeps playing',
      intro: 'OBI plays recorded guitar and bass: nylon or clean electric, and electric bass.',
      basic: 'Basic sound mode',
      basicHint: 'Switches to a lighter synthesized sound. Use it on older phones or devices with technical limits, if the app gets slow or the sound cuts out.',
      basicShort: 'basic sound',
      help: 'The recorded sound ships inside the app (≈ 1 MB), works offline and loads once per instrument; after that every note plays instantly. With nylon, the lowest notes on 7- and 8-string guitars use the clean electric. The synth plays while it loads.',
      credits: 'Realistic sound: FluidR3 by Frank Wen (MIT license), rendered by Benjamin Gleitzman (CC BY 3.0).' },
  });
  Object.assign(S.es, { exitAgain: 'Vuelve a presionar Atrás para salir', exitTitle: '¿Cerrar OBI?', exitBody: 'Tus ajustes y tu progreso quedan guardados.', exitNo: 'Seguir en OBI', exitYes: 'Cerrar' });
  Object.assign(S.en, { exitAgain: 'Press Back again to exit', exitTitle: 'Close OBI?', exitBody: 'Your settings and progress are saved.', exitNo: 'Stay in OBI', exitYes: 'Close' });
  /* 2.4.5: tips con tono cercano pero cuidado (sin modismos), máximo 3 puntos por capa */
  S.es.tips = {
    "circles5": {
      "t": "Círculo de quintas",
      "b": [
        "Toca la tónica y luego la casilla vecina: las tonalidades contiguas comparten casi todas sus notas y suelen combinar bien.",
        "Cada paso hacia la derecha suma un sostenido; hacia la izquierda, un bemol.",
        "El anillo interior muestra la relativa menor: las mismas notas, con otro carácter."
      ],
      "a": [
        "I, IV y V ocupan tres casillas contiguas. Prueba {n:G} – {n:D} – {n:A}: es la base de buena parte del rock clásico.",
        "Para un color más oscuro, toma un acorde de la tonalidad menor homónima, como {m:F} dentro de {n:C} mayor.",
        "Avanzar dos casillas produce una modulación evidente, pero que sigue sonando natural."
      ]
    },
    "circles3": {
      "t": "Círculo de terceras",
      "b": [
        "Los acordes van encadenados de tercera en tercera, alternando mayor y menor. Cada uno comparte dos notas con los de al lado.",
        "Para cambiar un acorde sin que la canción se desarme, usa uno de al lado: {n:C} por {m:A} (su relativo menor) o por {m:E}.",
        "Los 7 acordes de la tonalidad forman un arco seguido, con los mismos colores que en Quintas, y el vii° en su lugar de la cadena."
      ],
      "a": [
        "Para armonizar una melodía: si la nota está en dos acordes vecinos, sirve cualquiera de los dos.",
        "Dos vecinos juntos suman las notas de un acorde con séptima: {m:A} + {n:C} dan las cuatro notas de un menor con séptima.",
        "En Progresiones, al tocar una casilla aparecen sus acordes parecidos para probar el cambio."
      ]
    },
    "scales": {
      "t": "Escalas",
      "b": [
        "El rombo marca la tónica. Comenzar y terminar en ella hace que la escala suene resuelta.",
        "Domina una posición antes de recorrer todo el mástil.",
        "Si la tónica es una cuerda al aire, déjala sonar mientras tocas (o activa el bordón): así se percibe el color de cada nota."
      ],
      "a": [
        "Dórico y eólico difieren en una sola nota, la 6.ª. Tócalos uno después del otro para notar el cambio.",
        "Al improvisar, apoya las notas del acorde en los tiempos fuertes y usa las demás como notas de paso.",
        "Tres notas por cuerda favorece el legato rápido; el sistema CAGED, la ubicación de los acordes. Con “Unir posiciones” practicas el paso de una a otra."
      ]
    },
    "chords": {
      "t": "Acordes",
      "b": [
        "El rombo marca la fundamental: búscala en la cuerda más grave que suena.",
        "Toca cuerda por cuerda antes de rasguear; la que suene apagada indica qué dedo corregir."
      ],
      "a": [
        "Una inversión ({n:C}/{n:E}) deja otra nota en el bajo y permite líneas de bajo que avanzan por grado conjunto.",
        "Para cambiar con rapidez, mantén fijos los dedos que se repiten entre un acorde y el siguiente.",
        "Las posiciones abiertas suenan más amplias; las cerradas se definen mejor con distorsión."
      ]
    },
    "tetrads": {
      "t": "Acordes con séptima",
      "b": [
        "Son acordes de cuatro notas: la séptima añade tensión o un color más cercano al jazz.",
        "El 7 pide resolver; el maj7 suena luminoso y sereno; el m7, más relajado."
      ],
      "a": [
        "Con mucha distorsión, menos notas suenan más claras: en las séptimas, prueba la forma sin 5.ª (fundamental, 3.ª y 7.ª).",
        "Un acorde 7 resuelve con naturalidad hacia el acorde situado una quinta abajo: {n:G}7 → {n:C}."
      ]
    },
    "intervals": {
      "t": "Intervalos",
      "b": [
        "En una misma cuerda, cada traste equivale a un semitono.",
        "Asocia cada intervalo con el comienzo de una melodía que conozcas; se recuerda mejor que el número.",
        "La 5.ª justa es la base del power chord; tocarla varias veces ayuda a reconocerla."
      ],
      "a": [
        "La 4.ª aumentada y la 5.ª disminuida suenan igual; el nombre depende de cómo se escribe la nota.",
        "Más allá de la octava, réstale 7 al número: una 10.ª es una 3.ª una octava más arriba."
      ]
    },
    "tuner": {
      "t": "Afinador",
      "b": [
        "Pulsa la cuerda una vez y déjala sonar; no vuelvas a tocarla mientras observas la aguja.",
        "Afina siempre subiendo hacia la nota. Si te pasas, baja un poco y vuelve a subir.",
        "Con la aguja verde y estable, la cuerda está afinada. Si oscila, apaga las demás cuerdas con la palma."
      ],
      "a": [
        "Ágil responde de inmediato; Suave tolera mejor el ruido. Con bajos de 5 o 6 cuerdas, conviene Suave.",
        "Cambia la referencia (432 o 442 Hz) solo si vas a tocar con alguien afinado así.",
        "Las cuerdas nuevas se estiran: afina, toca unos minutos y vuelve a afinar."
      ]
    },
    "metro": {
      "t": "Metrónomo",
      "b": [
        "Comienza unos 20 BPM por debajo de tu límite y sube de 5 en 5 cuando el pasaje salga limpio tres veces seguidas.",
        "Marca el pulso con el pie."
      ],
      "a": [
        "Practica con subdivisiones: si las corcheas no salen parejas, trabaja primero con tresillos.",
        "Silencia el clic durante algunos compases y comprueba si sigues en tiempo cuando vuelve."
      ]
    },
    "ivdet": {
      "t": "Detector de intervalos",
      "b": [
        "Elige la nota 1 y luego la 2: verás el nombre del intervalo, los semitonos y el grado.",
        "En el mástil cuenta la octava real; con los botones, la dirección que elijas."
      ],
      "a": [
        "Activa “Intervalos compuestos” y prueba una 10.ª: es la tercera que suelen usar las armonías a dos guitarras."
      ]
    },
    "chdet": {
      "t": "Detector de acordes",
      "b": [
        "Toca de 3 a 6 notas y verás qué acorde forman, en cualquier orden.",
        "La nota más grave define el bajo; así aparecen las inversiones ({n:C}/{n:E})."
      ],
      "a": [
        "Si aparecen dos nombres ({n:C}6 y {m:A}7), ambos son correctos: el bajo y el contexto determinan cuál usar.",
        "Arma una forma que uses en un riff y revisa cómo se llama; a menudo es más simple de lo que parece."
      ]
    },
    "practice": {
      "t": "Aprendizaje",
      "b": [
        "Excelente significa que acertaste rápido; Buena, que acertaste tras pensarlo. Ambas cuentan.",
        "Cinco minutos diarios rinden más que una hora a la semana."
      ],
      "a": [
        "“Reforzar debilidades” se activa con 20 respuestas; antes no hay datos suficientes para elegir.",
        "Lo que más se repite es lo que más fallas. Después, tócalo en la guitarra."
      ]
    }
  };
  S.en.tips = {
    "circles5": {
      "t": "Circle of fifths",
      "b": [
        "Play the root and then the neighbouring slot: adjacent keys share almost all their notes and usually blend well.",
        "Each step to the right adds a sharp; each step to the left, a flat.",
        "The inner ring shows the relative minor: the same notes, with a different character."
      ],
      "a": [
        "I, IV and V sit in three adjacent slots. Try {n:G} – {n:D} – {n:A}: it underpins much of classic rock.",
        "For a darker color, borrow a chord from the parallel minor key, such as {m:F} in {n:C} major.",
        "Moving two slots creates a clear key change that still sounds natural."
      ]
    },
    "circles3": {
      "t": "Circle of thirds",
      "b": [
        "Chords are chained a third apart, alternating major and minor. Each one shares two notes with its neighbors.",
        "To swap a chord without derailing the song, use a neighbor: {n:C} for {m:A} (its relative minor) or {m:E}.",
        "The 7 chords of the key form one unbroken arc, in the same colors as Fifths, with vii° in its place in the chain."
      ],
      "a": [
        "To harmonize a melody: if the note is in two neighboring chords, either one works.",
        "Two neighbors together add up to a seventh chord: {m:A} + {n:C} give the four notes of a minor seventh.",
        "In Progressions, tapping a cell shows its similar chords so you can try the swap."
      ]
    },
    "scales": {
      "t": "Scales",
      "b": [
        "The diamond marks the root. Starting and ending on it makes the scale sound resolved.",
        "Master one position before covering the whole neck.",
        "If the root is an open string, let it ring while you play (or turn on the drone): it brings out the color of each note."
      ],
      "a": [
        "Dorian and Aeolian differ by a single note, the 6th. Play one after the other to hear the change.",
        "When improvising, place chord tones on the strong beats and use the others as passing notes.",
        "Three notes per string favours fast legato; the CAGED system helps you locate chords. “Join positions” trains moving from one to the next."
      ]
    },
    "chords": {
      "t": "Chords",
      "b": [
        "The diamond marks the root: find it on the lowest string that sounds.",
        "Pick string by string before strumming; a muted string shows which finger to adjust."
      ],
      "a": [
        "An inversion ({n:C}/{n:E}) puts another note in the bass and lets the bass line move stepwise.",
        "To change chords quickly, keep still the fingers shared by one chord and the next.",
        "Open voicings sound wider; closed ones stay clearer with distortion."
      ]
    },
    "tetrads": {
      "t": "Seventh chords",
      "b": [
        "These are four-note chords: the seventh adds tension or a jazzier color.",
        "A 7 chord wants to resolve; maj7 sounds bright and calm; m7, more relaxed."
      ],
      "a": [
        "With heavy distortion, fewer notes sound clearer: for sevenths, try the shape without the 5th (root, 3rd and 7th).",
        "A 7 chord resolves naturally to the chord a fifth below: {n:G}7 → {n:C}."
      ]
    },
    "intervals": {
      "t": "Intervals",
      "b": [
        "On a single string, each fret equals one semitone.",
        "Link each interval to the opening of a melody you know; it is easier to remember than the number.",
        "The perfect 5th is the basis of the power chord; playing it a few times helps you recognise it."
      ],
      "a": [
        "An augmented 4th and a diminished 5th sound the same; the name depends on how the note is spelled.",
        "Beyond the octave, subtract 7 from the number: a 10th is a 3rd one octave higher."
      ]
    },
    "tuner": {
      "t": "Tuner",
      "b": [
        "Pluck the string once and let it ring; avoid plucking again while you watch the needle.",
        "Always tune up to the note. If you go past it, drop slightly and come back up.",
        "When the needle is green and steady, the string is in tune. If it wavers, mute the other strings with your palm."
      ],
      "a": [
        "Agile responds immediately; Smooth copes better with noise. On 5- or 6-string basses, Smooth works best.",
        "Change the reference (432 or 442 Hz) only if you will play with someone tuned that way.",
        "New strings stretch: tune, play for a few minutes and tune again."
      ]
    },
    "metro": {
      "t": "Metronome",
      "b": [
        "Start about 20 BPM below your limit and go up in steps of 5 once the passage is clean three times in a row.",
        "Keep the pulse with your foot."
      ],
      "a": [
        "Practice with subdivisions: if eighth notes are uneven, work on triplets first.",
        "Mute the click for a few bars and check that you are still in time when it returns."
      ]
    },
    "ivdet": {
      "t": "Interval finder",
      "b": [
        "Choose note 1 and then note 2 to see the interval name, the semitones and the degree.",
        "On the neck the real octave counts; with the buttons, the direction you choose does."
      ],
      "a": [
        "Turn on compound intervals and try a 10th: it is the third often used in twin-guitar harmonies."
      ]
    },
    "chdet": {
      "t": "Chord finder",
      "b": [
        "Play 3 to 6 notes to see which chord they form, in any order.",
        "The lowest note sets the bass; that is how inversions appear ({n:C}/{n:E})."
      ],
      "a": [
        "If two names appear ({n:C}6 and {m:A}7), both are correct: the bass and the context decide which to use.",
        "Build a shape you use in a riff and check its name; it is often simpler than it looks."
      ]
    },
    "practice": {
      "t": "Learning",
      "b": [
        "Excellent means you answered correctly and quickly; Good, correctly after some thought. Both count.",
        "Five minutes a day achieve more than an hour once a week."
      ],
      "a": [
        "“Focus on weak spots” starts after 20 answers; before that there is not enough data to choose from.",
        "What comes up most often is what you miss most. Afterwards, play it on the guitar."
      ]
    }
  };
  Object.assign(S.es, { maker: 'OBI es una app desarrollada por <b>OBIsoft Creations</b>.', makerAlt: 'Logo de OBIsoft Creations: un gato siamés de ojos azules sobre el nombre' });
  Object.assign(S.en, { maker: 'OBI is an app developed by <b>OBIsoft Creations</b>.', makerAlt: 'OBIsoft Creations logo: a blue-eyed Siamese cat resting on the name' });
  // 0.2.4.7: estilos en el buscador de escalas y hoja de intervalos de la escala
  Object.assign(S.es.ui2, { byStyle: 'Buscar por estilo', styles: 'Estilos', searchStyle: 'Buscar escalas de', scaleIvTitle: 'Intervalos de la escala', ivDeg: 'Grado', ivName: 'Intervalo', ivSemi: 'Semitonos', ivStep: 'Paso', ivRoot: 'Tónica', ivStepHint: 'Semitonos: distancia desde la tónica. Paso: distancia hasta la nota siguiente (S = semitono, T = tono).', practiceIvs: 'Practicar intervalos' });
  Object.assign(S.en.ui2, { byStyle: 'Search by style', styles: 'Styles', searchStyle: 'Find scales for', scaleIvTitle: 'Scale intervals', ivDeg: 'Degree', ivName: 'Interval', ivSemi: 'Semitones', ivStep: 'Step', ivRoot: 'Root', ivStepHint: 'Semitones: distance from the root. Step: distance to the next note (H = half step, W = whole step).', practiceIvs: 'Practice intervals' });
  // 0.2.4.9: protección del sonido y minijuego "Toca la nota" (textos en 'tapg' desde 0.2.4.14: 'tap' es el botón Tap del metrónomo)
  Object.assign(S.es.ui2, { stopSound: 'Detener sonido', soundStopped: 'Sonido detenido' });
  // 0.2.4.13: afinador para guitarra sin amplificar
  Object.assign(S.es.ui2, { unplugged: 'Guitarra sin amplificar', unpluggedShort: 'sin amplificar', unpluggedHint: 'Modo sensible: acerca el teléfono a las pastillas (10 a 20 cm) o apóyalo en el cuerpo de la guitarra. Funciona mejor en silencio.', sensSuggest: '¿Guitarra sin amplificar? Llega un sonido claro pero muy débil. Activa el modo sensible.', activate: 'Activar', sensOn: 'Modo sensible activado', sensOff: 'Modo normal', micLevel: 'Señal del micrófono', micLevelHint: 'Señal del micrófono: la nota se lee cuando la barra pasa la marca.' });
  Object.assign(S.en.ui2, { unplugged: 'Unplugged guitar', unpluggedShort: 'unplugged', unpluggedHint: 'Sensitive mode: hold the phone close to the pickups (10 to 20 cm) or rest it on the guitar body. Works best in a quiet room.', sensSuggest: 'Unplugged guitar? A clear but very weak sound is coming in. Turn on sensitive mode.', activate: 'Turn on', sensOn: 'Sensitive mode on', sensOff: 'Normal mode', micLevel: 'Microphone signal', micLevelHint: 'Microphone signal: the note is read once the bar passes the mark.' });
  Object.assign(S.en.ui2, { stopSound: 'Stop sound', soundStopped: 'Sound stopped' });
  S.es.tapg = {
    title: 'Toca la nota', rdName: 'Nombra la nota', exit: 'Salir del juego',
    intro: 'Aparece una nota y la tocas en el mástil, en horizontal. Elige con qué cuerdas y trastes practicar: para empezar, basta una cuerda y los primeros 5 trastes.',
    frets: 'Trastes', from: 'Desde', to: 'Hasta', notes: 'Notas', nat: 'Solo naturales', all: 'Con ♯ y ♭', natShort: 'naturales', allShort: 'con ♯ y ♭',
    onlyLow: 'Solo la más grave', low2: 'Las dos más graves', allStr: 'Todas',
    ask: 'Pregunta', askStr: 'En una cuerda', askAny: 'En cualquiera', askStrShort: 'en una cuerda', askAnyShort: 'en cualquiera',
    mode: 'Modo', mFree: 'Libre', mSudden: 'Hasta fallar',
    mHint: { free: 'Sin reloj. Al fallar aparece una pista breve.', 30: 'Cuántas notas aciertas en 30 segundos.', 60: 'Cuántas notas aciertas en 1 minuto.', 120: 'Cuántas notas aciertas en 2 minutos.', sudden: 'Una sola vida: ¿cuántas seguidas sin fallar?' },
    sound: 'Sonar la nota al tocar', sfx: 'Efectos de juego (acierto, falla y final)', hideOpen: 'Ocultar el nombre de las cuerdas al aire', play: 'Jugar', empty: 'No hay notas con esta configuración: amplía el rango de trastes o incluye ♯ y ♭.',
    strOrd: '{n}.ª cuerda', anyWhere: 'en cualquier cuerda marcada',
    recIs: 'Récord con esta configuración: {n}', recNone: 'Aún no hay récord con esta configuración.', newRec: '¡Nuevo récord!', newRecPrev: '¡Nuevo récord! (antes: {p})',
    recTitle: 'Toca la nota: récords', recEmpty: 'Aún no hay récords. Juega en 30 s, 1 min, 2 min o Hasta fallar.',
    sumHits: '{n} aciertos', sumStreak: '{n} seguidas', bestStreak: 'Mejor racha', toReview: 'Para repasar', noFails: 'Sin fallas. Excelente.', again: 'Otra vez', settings: 'Cambiar ajustes',
    tipOpen: '{n} es la {s}.ª cuerda al aire.',
    tip12: 'Traste 12 = la cuerda al aire ({o}) una octava más aguda: {n}.',
    tipHigh: 'Traste {f} = traste {f2} una octava más arriba: {n}.',
    tipNext: 'El traste {f} de la {s}.ª es {n}, la misma nota de la {s2}.ª al aire.',
    tipCount: 'Cuenta desde la cuerda al aire: {path}.',
    tipMark: 'Desde la marca del traste {b} ({bn}): {path}.',
    tipOnMark: '{n} está justo en la marca del traste {b}.',
  };
  S.en.tapg = {
    title: 'Tap the note', rdName: 'Name the note', exit: 'Leave the game',
    intro: 'A note appears and you tap it on the neck, in landscape. Choose which strings and frets to practice: to start, one string and the first 5 frets are enough.',
    frets: 'Frets', from: 'From', to: 'To', notes: 'Notes', nat: 'Naturals only', all: 'With ♯ and ♭', natShort: 'naturals', allShort: 'with ♯ and ♭',
    onlyLow: 'Lowest only', low2: 'Two lowest', allStr: 'All',
    ask: 'Question', askStr: 'On one string', askAny: 'On any', askStrShort: 'on one string', askAnyShort: 'on any',
    mode: 'Mode', mFree: 'Free', mSudden: 'Sudden death',
    mHint: { free: 'No clock. A short tip appears when you miss.', 30: 'How many notes you hit in 30 seconds.', 60: 'How many notes you hit in 1 minute.', 120: 'How many notes you hit in 2 minutes.', sudden: 'One life: how many in a row without a miss?' },
    sound: 'Play the note when tapped', sfx: 'Game sounds (hit, miss and finish)', hideOpen: 'Hide open-string names', play: 'Play', empty: 'No notes with these settings: widen the fret range or include ♯ and ♭.',
    strOrd: 'string {n}', anyWhere: 'on any highlighted string',
    recIs: 'Record with these settings: {n}', recNone: 'No record with these settings yet.', newRec: 'New record!', newRecPrev: 'New record! (was {p})',
    recTitle: 'Tap the note: records', recEmpty: 'No records yet. Play 30 s, 1 min, 2 min or Sudden death.',
    sumHits: '{n} hits', sumStreak: '{n} in a row', bestStreak: 'Best streak', toReview: 'To review', noFails: 'No misses. Excellent.', again: 'Again', settings: 'Change settings',
    tipOpen: '{n} is open string {s}.',
    tip12: 'Fret 12 = the open string ({o}) an octave higher: {n}.',
    tipHigh: 'Fret {f} = fret {f2} an octave higher: {n}.',
    tipNext: 'Fret {f} on string {s} is {n}, the same note as open string {s2}.',
    tipCount: 'Count up from the open string: {path}.',
    tipMark: 'From the fret {b} marker ({bn}): {path}.',
    tipOnMark: '{n} sits right on the fret {b} marker.',
  };
  // 0.2.4.14: capotraste (en ES no se llama "cejilla" para no confundirlo con los acordes con cejilla) y "Qué mostrar"
  S.es.capo = { title: 'Capotraste', short: 'Capotraste en el {n}', fret: 'traste', none: 'Sin capotraste', remove: 'Quitar', less: 'Bajar el capotraste un traste', more: 'Subir el capotraste un traste',
    viewShape: 'Ver formas', viewReal: 'Ver sonido real', soundsAs: 'suena como', shapeIs: 'se digita como',
    helpNone: 'El capotraste sube todas las cuerdas a la vez. Enciéndelo y elige el traste para ver acordes y escalas con él. El afinador no cambia: se afina sin capotraste.',
    helpShape: 'Ves las formas que digitas, como si el capotraste fuera la cejuela; todo suena {n} semitonos más agudo. El afinador y Aprendizaje no cambian.',
    helpReal: 'Ves lo que suena: los nombres son reales y los trastes se cuentan desde el capotraste, dibujado en el mástil. El afinador y Aprendizaje no cambian.' };
  S.en.capo = { title: 'Capo', short: 'Capo on {n}', fret: 'fret', none: 'No capo', remove: 'Remove', less: 'Move the capo down one fret', more: 'Move the capo up one fret',
    viewShape: 'Show shapes', viewReal: 'Show real sound', soundsAs: 'sounds as', shapeIs: 'played as',
    helpNone: 'The capo raises every string at once. Turn it on and choose the fret to see chords and scales with it. The tuner does not change: tune without the capo.',
    helpShape: 'You see the shapes you play, as if the capo were the nut; everything sounds {n} semitones higher. The tuner and Learning do not change.',
    helpReal: 'You see what sounds: real note names, frets counted from the capo, which is drawn on the neck. The tuner and Learning do not change.' };
  S.es.showset = { title: 'Qué mostrar', sub: 'Pestañas y elementos en pantalla', hiddenN: '{n} pestaña(s) oculta(s)', intro: 'Oculta lo que no usas para que OBI quede más directo. Todo se puede volver a activar.',
    tabs: 'Pestañas', tabsHint: 'Siempre queda al menos una pestaña. Ajustes está siempre disponible con el engranaje.', keepOne: 'Debe quedar al menos una pestaña.',
    screen: 'En pantalla', numbers: 'Números de los trastes', inlays: 'Marcas del mástil (puntos)', names: 'Nombre de las cuerdas al aire', styles: 'Etiquetas de estilo en Escalas', use: '“Dónde se usa” en Escalas', stopBtn: 'Botón flotante “Detener sonido”', rec: 'Botón 🎙 Grabar práctica (Escalas, Acordes y Círculos)' };
  S.en.showset = { title: 'What to show', sub: 'Tabs and on-screen elements', hiddenN: '{n} hidden tab(s)', intro: 'Hide what you do not use so OBI gets even more direct. Everything can be turned back on.',
    tabs: 'Tabs', tabsHint: 'At least one tab always stays. Settings is always available from the gear.', keepOne: 'At least one tab must stay.',
    screen: 'On screen', numbers: 'Fret numbers', inlays: 'Neck markers (dots)', names: 'Open-string names', styles: 'Style tags in Scales', use: '“Where it is used” in Scales', stopBtn: 'Floating “Stop sound” button', rec: '🎙 Record practice button (Scales, Chords and Circles)' };
  // 0.2.5: progresiones, círculo que gira e indicador del capotraste
  Object.assign(S.es.capo, { diag: 'Capo {n}', flipTo: 'Cambiar a {v}', offAt: 'Capotraste quitado; queda marcado el traste {n}' });
  Object.assign(S.en.capo, { diag: 'Capo {n}', flipTo: 'Switch to {v}', offAt: 'Capo off; fret {n} stays selected' });
  S.es.prog = { mode: 'Modo',
    title: 'Progresiones', key: 'Tonalidad', chords: 'Acordes de la tonalidad', palHint: 'Toca un acorde para oírlo y agregarlo al final. Los colores indican su función en la tonalidad.',
    fnRest: 'reposo', fnAway: 'alejamiento', fnTense: 'tensión', templates: 'Plantillas', yours: 'Tu progresión · {n} compases', bar: 'Compás', beat: 'tiempo', hold: 'sigue el acorde anterior',
    lessBar: 'Quitar un compás', moreBar: 'Agregar un compás', names: 'Nombres', degrees: 'Grados', show: 'Mostrar', newLen: 'Cada acorde nuevo dura', len1: '1 tiempo', len2: '2 tiempos', lenBar: 'Un compás',
    gridHint: 'Cada fila es un compás y cada casilla un tiempo. Toca una casilla para cambiar el acorde o dejar que siga el anterior (·).',
    pattern: 'Rasgueo', patBar: 'Por compás', patBeat: 'Cada tiempo', patArp: 'Arpegio', loop: 'Repetir', click: 'Pulso', save: 'Guardar', clear: 'Vaciar', saved: 'Guardadas', delete: 'Borrar', barsShort: 'compases',
    empty: 'La progresión está vacía: agrega un acorde.', savedOk: 'Progresión guardada', pick: 'Elegir acorde', holdBtn: '· Sigue el anterior', openChord: 'Ver en Acordes',
    rotLeft: 'Girar a la izquierda', rotRight: 'Girar a la derecha', wheelHint: 'Gira el círculo (arrastra o usa ↺ ↻): la ventana muestra los acordes de la tonalidad que queda arriba.',
    tpl: { pop: 'Pop · I–V–vi–IV', ballad: 'Balada · I–vi–IV–V', canon: 'Canon', rock: 'Rock · I–♭VII–IV', blues: 'Blues de 12', jazz: 'Jazz · ii–V–I', bolero: 'Bolero', cumbia: 'Cumbia · i–iv–V', andaluza: 'Cadencia andaluza', metal: 'Metal · i–♭VI–♭VII' },
  };
  S.en.prog = { mode: 'Mode',
    title: 'Progressions', key: 'Key', chords: 'Chords in the key', palHint: 'Tap a chord to hear it and add it at the end. Colors show its function in the key.',
    fnRest: 'rest', fnAway: 'movement', fnTense: 'tension', templates: 'Templates', yours: 'Your progression · {n} bars', bar: 'Bar', beat: 'beat', hold: 'previous chord keeps ringing',
    lessBar: 'Remove a bar', moreBar: 'Add a bar', names: 'Names', degrees: 'Degrees', show: 'Show', newLen: 'Each new chord lasts', len1: '1 beat', len2: '2 beats', lenBar: 'One bar',
    gridHint: 'Each row is a bar and each cell a beat. Tap a cell to change the chord or let the previous one ring (·).',
    pattern: 'Strum', patBar: 'Per bar', patBeat: 'Every beat', patArp: 'Arpeggio', loop: 'Loop', click: 'Pulse', save: 'Save', clear: 'Clear', saved: 'Saved', delete: 'Delete', barsShort: 'bars',
    empty: 'The progression is empty: add a chord.', savedOk: 'Progression saved', pick: 'Pick a chord', holdBtn: '· Let the previous ring', openChord: 'Open in Chords',
    rotLeft: 'Rotate left', rotRight: 'Rotate right', wheelHint: 'Turn the circle (drag or use ↺ ↻): the window shows the chords of the key at the top.',
    tpl: { pop: 'Pop · I–V–vi–IV', ballad: 'Ballad · I–vi–IV–V', canon: 'Canon', rock: 'Rock · I–♭VII–IV', blues: '12-bar blues', jazz: 'Jazz · ii–V–I', bolero: 'Bolero', cumbia: 'Cumbia · i–iv–V', andaluza: 'Andalusian cadence', metal: 'Metal · i–♭VI–♭VII' },
  };
  // 0.2.5.1: Terceras con rueda que gira y acordes parecidos
  S.es.ter = { sub: 'Los 24 acordes mayores y menores en una sola cadena de terceras: cada uno comparte dos notas con los de al lado. Toca un acorde para verlo con sus acordes parecidos.',
    hint: 'Arrastra el anillo o usa ↺ ↻ para avanzar de a un acorde: el de arriba al centro es la tónica (mayor o menor) y la ventana muestra los 7 acordes de su tonalidad, con colores por función. Toca cualquier acorde para verlo con sus acordes parecidos.',
    similar: 'Acordes parecidos', sharesW: 'comparte {notes}', compare: 'Comparar', inKey: '{deg} en {key} · {fn}', outKey: 'Fuera de {key}', simHint: 'Acordes parecidos (comparten dos notas)', key: 'Tonalidad', keyPrev: 'Tonalidad anterior', keyNext: 'Tonalidad siguiente', minorNote: 'En menor, el v ({v}) muchas veces se toca mayor ({V}) para que lleve con más fuerza a la tónica.' };
  S.en.ter = { sub: 'All 24 major and minor triads in a single chain of thirds: each one shares two notes with its neighbors. Tap a chord to see it with its similar chords.',
    hint: 'Drag the ring or use ↺ ↻ to move one chord at a time: the chord at the top center is the tonic (major or minor) and the window shows the 7 chords of its key, colored by function. Tap any chord to see it with its similar chords.',
    similar: 'Similar chords', sharesW: 'shares {notes}', compare: 'Compare', inKey: '{deg} in {key} · {fn}', outKey: 'Outside {key}', simHint: 'Similar chords (they share two notes)', key: 'Key', keyPrev: 'Previous key', keyNext: 'Next key', minorNote: 'In minor, the v ({v}) is often played major ({V}) so it leads more strongly to the tonic.' };
  // 0.2.6: ritmos de batería y grabar práctica
  S.es.rhy = { title: 'Ritmo', click: 'Clic', clickSub: 'Metrónomo clásico', hint: 'Al elegir un ritmo se propone su tempo; lo puedes cambiar. El volumen del pulso controla la batería.',
    suggested: '≈ {n} BPM', half: '(a la blanca)', countIn: 'Cuenta inicial', backing: 'Acompañamiento', none: 'Ninguno',
    g: { basic: 'Básicos', rock: 'Rock y metal', latin: 'Latinos', groove: 'Groove' },
    n: { ballad: 'Balada', pop: 'Pop', waltz: 'Vals', rock: 'Rock', punk: 'Punk', metal: 'Metal (doble bombo)', thrash: 'Thrash', doom: 'Doom', cumbia: 'Cumbia', bolero: 'Bolero', bossa: 'Bossa nova', salsa: 'Salsa', funk: 'Funk', shuffle: 'Shuffle', reggae: 'Reggae (one drop)', ska: 'Ska' } };
  S.en.rhy = { title: 'Rhythm', click: 'Click', clickSub: 'Classic metronome', hint: 'Picking a rhythm suggests its tempo; you can change it. The beat volume controls the drums.',
    suggested: '≈ {n} BPM', half: '(half note)', countIn: 'Count-in', backing: 'Backing', none: 'None',
    g: { basic: 'Basics', rock: 'Rock & metal', latin: 'Latin', groove: 'Groove' },
    n: { ballad: 'Ballad', pop: 'Pop', waltz: 'Waltz', rock: 'Rock', punk: 'Punk', metal: 'Metal (double kick)', thrash: 'Thrash', doom: 'Doom', cumbia: 'Cumbia', bolero: 'Bolero', bossa: 'Bossa nova', salsa: 'Salsa', funk: 'Funk', shuffle: 'Shuffle', reggae: 'Reggae (one drop)', ska: 'Ska' } };
  S.es.rec = { title: 'Grabar práctica', start: 'Grabar', stop: 'Detener', withMetro: 'Incluir el metrónomo en la grabación', withSound: 'Incluir el sonido de la app (metrónomo, escala, progresión)', recording: 'Grabando', takesHere: 'Tomas de esta sección', seeAll: 'Ver todas las tomas (Metrónomo)', openProg: 'Abrir progresión', btWarn: 'Parece que hay un parlante o audífonos Bluetooth. Al grabar, Android puede pasarlos a modo llamada (suena peor y se corta). Para grabar, usa audífonos con cable o el parlante del teléfono.',
    hint: 'Con audífonos la toma queda más limpia. Las tomas se guardan solo en este teléfono; cada una dura hasta 10 minutos.', take: 'Toma {n}', empty: 'Aún no hay tomas.',
    play: 'Escuchar', share: 'Compartir', del: 'Borrar', confirmDel: '¿Borrar?', saved: 'Toma guardada', noMic: 'No se pudo usar el micrófono.', unsupported: 'Este dispositivo no permite grabar.' };
  S.en.rec = { title: 'Record practice', start: 'Record', stop: 'Stop', withMetro: 'Include the metronome in the recording', withSound: 'Include the app sound (metronome, scale, progression)', recording: 'Recording', takesHere: 'Takes from this section', seeAll: 'See all takes (Metronome)', openProg: 'Open progression', btWarn: 'A Bluetooth speaker or headphones seem to be connected. While recording, Android may switch them to call mode (worse sound, dropouts). To record, use wired headphones or the phone speaker.',
    hint: 'Headphones give a cleaner take. Takes are stored only on this phone; each can last up to 10 minutes.', take: 'Take {n}', empty: 'No takes yet.',
    play: 'Listen', share: 'Share', del: 'Delete', confirmDel: 'Delete?', saved: 'Take saved', noMic: 'Could not use the microphone.', unsupported: 'This device can’t record.' };
  // 0.3: Aprendizaje
  S.es.learn = { title: 'Aprendizaje', lessons: 'Lecciones', btnSub: 'Lecciones cortas de música · {a}/{b} hechas', sub: '{n} lecciones de 3 a 5 minutos: explicación breve, ejercicios y un consejo final. Cada repetición trae ejercicios nuevos.', progress: '{a} de {b} lecciones hechas', esOnly: 'Lessons are in Spanish for now.',
    base: 'Base', music: 'Teoría musical', review: 'A repasar', start: 'Empezar', cont: 'Continuar', next: 'Siguiente', finish: 'Ver resultado', again: 'Repetir', nextLesson: 'Siguiente lección', backList: 'Volver a las lecciones', exOf: 'Ejercicio {a} de {b}',
    listen: 'Escuchar de nuevo', tryAgain: 'Casi. Prueba otra vez.', left: 'Faltan {n}', check: 'Comprobar', markWrong: 'Aún no: faltan {miss} y sobran {extra}. Prueba otra vez.',
    micStart: 'Tocar en la guitarra', micStop: 'Dejar de escuchar', micOr: 'o toca la nota en el mástil', micListening: 'Escuchando… toca la nota y déjala sonar', micHeard: 'Escucho', micNo: 'No se pudo usar el micrófono; toca la nota en el mástil.',
    rStart: 'Empezar', rTap: 'Toca aquí', rCount: 'Cuenta: escucha el compás y empieza en el 1.', rLeft: 'Faltan {n} toques', rResult: 'regularidad: ±{s} ms; vas {b} ms {dir} (el teléfono suma algo de retardo)', rEarly: 'adelantado', rLate: 'atrasado' };
  S.en.learn = { title: 'Learning', lessons: 'Lessons', btnSub: 'Short music lessons · {a}/{b} done', sub: '{n} lessons of 3 to 5 minutes: a short explanation, exercises and a final tip. Each repetition brings new exercises.', progress: '{a} of {b} lessons done', esOnly: 'Lessons are in Spanish for now.',
    base: 'Basics', music: 'Music theory', review: 'Review', start: 'Start', cont: 'Continue', next: 'Next', finish: 'See result', again: 'Repeat', nextLesson: 'Next lesson', backList: 'Back to lessons', exOf: 'Exercise {a} of {b}',
    listen: 'Listen again', tryAgain: 'Almost. Try again.', left: '{n} left', check: 'Check', markWrong: 'Not yet: {miss} missing and {extra} extra. Try again.',
    micStart: 'Play it on the guitar', micStop: 'Stop listening', micOr: 'or tap the note on the neck', micListening: 'Listening… play the note and let it ring', micHeard: 'I hear', micNo: 'Could not use the microphone; tap the note on the neck.',
    rStart: 'Start', rTap: 'Tap here', rCount: 'Count-in: listen to the bar and start on 1.', rLeft: '{n} taps left', rResult: 'evenness: ±{s} ms; you are {b} ms {dir} (the phone adds some delay)', rEarly: 'early', rLate: 'late' };
  // 0.2.7: unir posiciones
  S.es.join = { toggle: 'Unir con la siguiente posición', route: 'Recorrido', updown: 'Subir y bajar', diag: 'Diagonal', posN: 'Posición {n}', shapeN: 'Forma {s}', bridge: 'Puente (en las dos)', off: 'Una sola posición',
    updownHint: 'Sube por {a} y baja por {b}: así se aprende a pasar de una a otra.', diagHint: 'Sube empezando en {a} y pásate a {b} en una nota puente, como al recorrer el mástil en diagonal.' };
  S.en.join = { toggle: 'Join with the next position', route: 'Route', updown: 'Up and down', diag: 'Diagonal', posN: 'Position {n}', shapeN: '{s} shape', bridge: 'Bridge (in both)', off: 'Single position',
    updownHint: 'Go up through {a} and down through {b}: the way to learn moving from one to the other.', diagHint: 'Go up starting in {a} and switch to {b} on a bridge note, like crossing the neck diagonally.' };
  // 0.2.6.2: auditoría musical
  Object.assign(S.es.ui2, { noCommonName: 'sin cifrado común' });
  Object.assign(S.en.ui2, { noCommonName: 'no common symbol' });
  // 0.2.6.1: manual
  S.es.man = { title: 'Manual de OBI', sub: 'Todas las funciones, con búsqueda e índice', search: 'Buscar en el manual', searchPh: 'Buscar: capotraste, cuenta inicial, zurdo…', index: 'Índice', goTo: 'Ir a la pantalla', loading: 'Cargando…', results: '{n} temas encontrados', none: 'Sin resultados. Prueba con otra palabra.', error: 'No se pudo abrir el manual.', backHint: 'Atrás te devuelve al manual, donde ibas.' };
  S.en.man = { title: 'OBI manual', sub: 'Every feature, with search and index', search: 'Search the manual', searchPh: 'Search: capo, count-in, left-handed…', index: 'Contents', goTo: 'Go to screen', loading: 'Loading…', results: '{n} topics found', none: 'No results. Try another word.', error: 'Could not open the manual.', backHint: 'Back returns you to the manual, where you left off.' };
  S.es.dg = { size: 'Tamaño', s1: 'Normal', s2: 'Grande', s3: 'Muy grande', how: '¿Qué indican los números?',
    h1: 'Dentro de los puntos: el dedo sugerido (1 índice, 2 medio, 3 anular, 4 meñique).',
    h2: 'Rombo: la fundamental del acorde. La barra gruesa es la cejilla (un dedo pisa varias cuerdas).',
    h3: 'Fila de abajo: el intervalo que suena en cada cuerda (R = fundamental, 3 = tercera, 5 = quinta…).',
    h4: 'Los números con guiones (x-3-2-0-1-0): el traste de cada cuerda, de la 6.ª a la 1.ª. x = no se toca, 0 = al aire. Con capotraste se cuentan desde él.',
    h5: 'Debajo: qué nota va en el bajo (fundamental o inversión) y, si hay cejilla, en qué traste.' };
  S.en.dg = { size: 'Size', s1: 'Normal', s2: 'Large', s3: 'Extra large', how: 'What do the numbers mean?',
    h1: 'Inside the dots: the suggested finger (1 index, 2 middle, 3 ring, 4 little).',
    h2: 'Diamond: the root of the chord. The thick bar is a barre (one finger presses several strings).',
    h3: 'Bottom row: the interval each string plays (R = root, 3 = third, 5 = fifth…).',
    h4: 'The numbers with dashes (x-3-2-0-1-0): the fret on each string, from the 6th to the 1st. x = not played, 0 = open. With a capo, they count from the capo.',
    h5: 'Below: which note is in the bass (root or inversion) and, if there is a barre, on which fret.' };
  let lang = 'es';
  const get = (obj, path) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);
  function t(key, vars) {
    let s = get(S[lang], key);
    if (s == null) s = get(S.es, key);
    if (s == null) return key;
    if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
    return s;
  }
  return { t, setLang(l) { lang = S[l] ? l : 'es'; document.documentElement.lang = lang; }, get lang() { return lang; } };
})();

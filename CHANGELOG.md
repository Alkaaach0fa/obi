# Registro de cambios de OBI

Desde la 0.2.4.7 la numeración lleva un 0 delante: la 1.0 será la versión publicada en tiendas.

## 0.3.3 — 31 dic 2026
- Simulador de guitarra en Acordes, en lugar del Detector: un mástil donde se pisa una nota por cuerda (al aire o apagada), con la afinación, el capotraste y el modo zurdo. Rasguear y Arpegio. El acorde se nombra en vivo, en símbolo (por ejemplo Em(maj7)(♭9, ♯11)) y en palabras: en castellano, una línea teórica (novena menor, undécima aumentada) y otra como se dice entre guitarristas (novena bemol, oncena sostenida) cuando cambian; en inglés, una línea. Muestra las notas con su grado y escritas según el acorde, otras lecturas posibles (Do6 y Lam7), la forma y un aviso si abarca más de 5 trastes. Se guarda en Favoritos con su forma y se abre en Consulta si es un tipo conocido.
- Motor de nombres de acordes por reglas (www/js/chordname.js): cada nota tiene un papel en el nombre. Auditoría nueva (tests/chordname.test.mjs): las 12 144 combinaciones de 3 a 6 notas con cada bajo y los acordes conocidos de OBI en todas sus inversiones.
- Guía de primer uso: la primera vez que se entra a cada sección aparecen burbujas que invitan a probar sus funciones (la primera sección suma las pestañas y el engranaje). Se cierra con ✕, Saltar, Atrás o tocando fuera, y no se repite; se reactiva en Ajustes → Vista.
- "Qué mostrar" pasa a llamarse **Vista** (en inglés, View, como en Word).
- Manual: tema Simulador, guía de primer uso y Vista, en castellano e inglés.

## 0.3.2.1 — 31 dic 2026
- Capotraste con interruptor en Escalas y Acordes (y en la hoja Instrumento): se pone y se quita sin perder el traste, que siempre se ve; − y + lo cambian. Mientras está puesto, el mástil lo rotula "Capo N" en ambas vistas (formas y sonido real). Se conserva el capotraste de versiones anteriores.
- Diagramas de acordes: tamaño Normal, Grande o Muy grande (para baja visión), con el rótulo del capotraste más grande y sin montarse sobre el dibujo. Nueva sección "¿Qué indican los números?" (dedos, intervalos, trastes e inversión).
- Corregido: el número del dedo era invisible sobre los puntos blancos en los temas claros.
- Ajustes: icono de engranaje (antes parecía un sol, igual que Mantener pantalla encendida).
- Manual: iconos iguales a los de la app (intervalos = escuadra, compartir, escalas compatibles, capotraste, afinador, Toca la nota…).
- Progresiones: Tonalidad y Modo alineados, con la misma altura; ya no se montan en pantallas angostas (320 px).
- Zurdo: el mástil de Escalas y Acordes abre por la cejuela.
- Lenguaje: títulos de escala con minúscula ("La pentatónica menor", "Re dórico"; "A minor pentatonic"); sin anglicismos (tips → ampolletas / consejo, drop-beat → silencios al azar, presets → sesiones guardadas); "cejilla" solo para la cejilla; texto incompleto de Mantener pantalla encendida corregido; inglés con ortografía estadounidense; leyenda de acordes completa en inglés. Manual al día (38 tipos de acorde, capotraste, diagramas).
- Pruebas nuevas: tests/ui-checks.mjs (capotraste, diagramas, Progresiones, iconos, zurdo y títulos en 4 temas) y tests/layout.mjs (sin desbordes en 320, 360, 412 px y horizontal, ES y EN).

## 0.3.2 — 30 dic 2026
- Círculo de terceras: el anillo avanza de a un acorde (↺ ↻ y arrastre), sin saltarse casillas: de Si pasa a Re♯m y de Re♯m a Fa♯. La tónica puede ser mayor o menor y queda arriba al centro.
- La ventana de colores se mueve: en mayor queda centrada en la tónica (ii · IV · vi · I · iii · V · vii°); en menor se corre una casilla a la derecha (iv · VI · i · III · v · VII · ii°), con los grados y funciones propios de la tonalidad menor. Nota bajo los acordes: en menor, el v suele tocarse mayor.
- Manual: "Ir a la pantalla" y luego Atrás vuelve al manual en el mismo punto de lectura (misma búsqueda y posición), con el gesto de Android y con Atrás del navegador.
- Manual en inglés (www/manual/en.md), con los mismos 67 temas, enlaces e iconos; se abre según el idioma de la app y funciona sin conexión.
- Manual: la ✕ queda en la cabecera fija y siempre está a mano al bajar por el texto.
- Pruebas: Terceras avanza de a una casilla en ambos sentidos con la ventana correcta en las 24 tónicas; ortografía de los 7 grados en las 12 tonalidades menores; Atrás al mismo punto del manual; manual en inglés con temas y enlaces válidos.

## 0.3.1 — 30 dic 2026
- La pestaña Práctica pasa a llamarse **Aprendizaje**, con dos apartados: 📘 Lecciones y 🎯 Práctica (Intervalos, Oído, Lectura y Reto). Se conservan el progreso y los ajustes.
- Lecciones reescritas: cada una avanza por tarjetas (explicación corta → ejercicio → siguiente explicación…), con lenguaje más claro y cada término definido al aparecer (por ejemplo, "notas juntas, una directamente al lado de la otra, sin traste entre ellas"). Ejemplos para escuchar (mayor y menor, los cuatro intervalos, las cuatro cadencias, maj7/7/m7, inversiones, dórico y eólico…) y para ver y tocar en el mástil (notas naturales, la caja 1, la escala mayor en una cuerda).
- Círculo de terceras reparado: ahora funciona como Quintas. Ventana fija arriba con los 7 acordes de la tonalidad coloreados por función; el anillo solo gira al cambiar de tonalidad (arrastre o ↺ ↻); tocar un acorde lo elige en su lugar, sin mover el anillo ni sacar los colores de la ventana.
- Quintas y Terceras: sin el recuadro de resaltado que Android dibujaba al tocar una casilla; el foco solo se mueve con teclado.
- Manual: iconos en secciones, índice, temas y resultados de búsqueda (los mismos de la app). Secciones actualizadas para Aprendizaje y el nuevo Terceras.
- Pruebas: la de Terceras verifica en pantalla que, tras tocar un acorde fuera de la tonalidad, los 7 colores siguen dentro de la ventana; la de lecciones revisa también las explicaciones.

## 0.3.0 — 30 dic 2026
- Aprendizaje (nuevo), dentro de Práctica: botón 📘 Aprendizaje con 14 lecciones de 3 a 5 minutos. Cada una: explicación breve, 4 a 5 ejercicios y un tip final con "Ir a la herramienta".
  - Base: Las notas del mástil · Los intervalos que más se usan · Tríadas: mayor y menor · La pentatónica menor · Los acordes de una tonalidad · Ritmo: dividir el pulso · El círculo de quintas.
  - Teoría musical: La escala mayor · La menor natural y la relativa · Armaduras · Acordes con séptima · Funciones y cadencias · Inversiones · Los modos.
- Ejercicios: preguntas, oído (con "Escuchar de nuevo"), buscar notas en el mástil, marcar las notas de un acorde, ritmo con el metrónomo (mide qué tan parejo tocas y si vas adelantado o atrasado) y micrófono opcional ("Tocar en la guitarra", con el motor del afinador; si no, se toca en el mástil).
- Calificación: Excelente (a la primera), Buena (tras un error) o A repasar (se muestra la respuesta). La lección guarda su mejor resultado; sin rachas ni puntos. Cada repetición genera ejercicios nuevos con la misma ortografía auditada del resto de la app.
- Contenido en castellano por ahora (como el manual). Manual: tema nuevo "Aprendizaje".
- Pruebas nuevas: cada lección generada 40 veces en notación latina y americana (opciones únicas, respuesta incluida, sin textos rotos) y recorrido completo de las 14 lecciones respondiendo en pantalla.

## 0.2.7 — 30 dic 2026
### Unir posiciones (Escalas)
- En Posición y capas, con zonas, 3NPS o CAGED: "Unir con la siguiente posición". El mástil muestra dos posiciones contiguas con colores distintos y marca el puente (las notas que están en las dos). En CAGED se nombran por su forma (Forma E → Forma D); la última se une con la anterior.
- Recorrido: "Subir y bajar" (sube por la primera y baja por la segunda) o "Diagonal" (sube y se pasa a la segunda en una nota puente). El mástil marca cada nota en su cuerda y traste mientras suena.

### Círculos
- Terceras rediseñado: ya no repite el círculo de quintas. Un solo anillo de 24 casillas que alterna mayor y menor (Do · Mim · Sol · Sim…), con una lupa fija arriba (acorde elegido y sus dos acordes parecidos), el centro dedicado al acorde y los 7 acordes de la tonalidad como un arco continuo coloreado por función, con el vii° en su lugar.
- Quintas: los acordes de la ventana se escriben con la letra de su grado (en Fa♯ mayor el V es Do♯, antes aparecía Re♭).

### Auditoría musical
- Ortografía por grado en toda la app. Acordes: Do° = Do · Mi♭ · Sol♭ (antes Fa♯), Do°7 con Si𝄫, Do7♭9 con Re♭, ♭13 y ♯11 con su letra. Escalas de 5, 6, 8 o más notas: la blues en La lleva Mi♭ (antes Re♯), tonos enteros con ♯4 ♯5 ♯6, bebop y disminuidas por grado.
- Progresiones: cada acorde se escribe según su grado en la tonalidad (en Fa♯ mayor el vii° es Mi♯°, antes Fa°).
- La enarmonía automática usa el mismo criterio en Escalas, Acordes y Círculos (en empate, sostenidos; antes Escalas escribía Sol♭ mayor y Círculos Fa♯ mayor).
- Campo armónico: calidades reales en escalas exóticas (nuevo tipo de acorde "Mayor ♭5"; las tríadas sin cifrado común se indican como tales). La blues con 9.ª ya no ofrece campo armónico (no es diatónica).
- Detector de acordes: reconoce también novenas, oncenas, trecenas y alterados completos (antes solo tríadas y séptimas).
- Man gong es la pentatónica blues **menor** (decía mayor); la Ritusen se encuentra también como blues mayor.
- Ampolletas corregidas (distorsión y séptimas, cuerda al aire como bordón). Salsa: el bajo del tumbao va en el 2 y y en el 4.
- Pruebas nuevas: auditoría del motor (1236 escalas, 24 tonalidades, 456 acordes, intervalos, detector y cadena de terceras) y auditoría en pantalla (473 nombres en Quintas, Terceras, Progresiones y Acordes en las 12 tonalidades).

## 0.2.6.1 — 30 dic 2026
- Metrónomo sin golpes saltados: los golpes se preparan en el reloj de audio con 1 s de anticipación (antes 0,12 s), así los tirones del teléfono (Bluetooth, grabación, otra app) no los atrasan. Si un golpe no alcanza a prepararse, se omite en vez de sonar corrido; el pulso nunca se desplaza. Lo mismo en Progresiones. Prueba nueva: con el teléfono congelado 700 ms a 300 BPM no se omite ningún golpe (con el búfer anterior se omitían 12).
- Los cambios en marcha (acentos, tempo, compás, subdivisión, ritmo) entran en el compás siguiente; la celda editada queda marcada con borde punteado hasta que el cambio suena. Detener y volumen siguen siendo inmediatos.
- Cuenta inicial (🥢): un compás de baquetas antes de empezar, con la cuenta dentro de las casillas. Activada por defecto al grabar desde el Metrónomo.
- Ritmos con su compás real, visible junto al nombre: Cumbia y Bossa nova en 2/4; Shuffle y Reggae en 12/8; Ska y Salsa en 2/2 (el tempo cuenta la blanca: Ska ≈ 80, Salsa ≈ 90). En Progresiones se repiten dentro del compás de 4.
- Grabar práctica desde cualquier sección: botón 🎙 en Escalas, Acordes y Círculos, con una píldora flotante (tiempo y Detener) que sigue al cambiar de pestaña. Cada toma recuerda de dónde viene; las de Progresiones guardan la progresión completa y "Abrir progresión" la recupera. Opción para mezclar el sonido de la app. Aviso cuando hay Bluetooth conectado (Android puede pasarlo a modo llamada al grabar). La grabación se guarda sola si la app pasa a segundo plano. El botón 🎙 se puede ocultar en Qué mostrar.
- Manual de OBI (Ajustes → Manual): 65 temas en 9 secciones, búsqueda instantánea sin tildes con resaltado, índice desplegable, enlaces internos y "Ir a la pantalla". Se carga solo al abrirlo y funciona sin conexión. Por ahora en español.
- Las progresiones guardadas incluyen el acompañamiento. La pantalla se mantiene encendida también con Progresiones y al grabar (si está activado).

## 0.2.6 — 29 dic 2026
- Metrónomo → Ritmo (nuevo): 16 ritmos de batería sintetizados, sin archivos de audio (no aumentan el peso y suenan sin retraso), en cuatro grupos: Básicos (Balada, Pop, Vals), Rock y metal (Rock, Punk, Metal con doble bombo, Thrash, Doom), Latinos (Cumbia, Bolero, Bossa nova, Salsa con clave y cencerro) y Groove (Funk, Shuffle, Reggae one drop, Ska). "Clic" sigue siendo el metrónomo clásico.
- Al elegir un ritmo se propone su tempo (Thrash 190, Doom 60…), que se puede cambiar. Funcionan el entrenador de velocidad, los silencios programados, el volumen del pulso y las sesiones guardadas; la matriz muestra los tiempos del ritmo.
- Metrónomo → Grabar práctica (nuevo): graba el micrófono sin procesar y, si se quiere, mezcla el metrónomo o el ritmo dentro de la toma, compensando la latencia del equipo para que queden alineados. Las tomas se guardan solo en el teléfono, con tempo, ritmo, duración y fecha; se pueden escuchar, compartir y borrar (con confirmación).
- Progresiones: "Pulso" pasa a ser "Acompañamiento": ninguno, pulso o cualquier ritmo de 4 tiempos.
- Niveles de cada ritmo medidos para que ninguno sature. Pruebas nuevas: forma de los 16 ritmos, elegirlos y tocarlos en el Metrónomo, volver a Clic, grabar con micrófono simulado, guardar y borrar, y Progresiones con batería.

## 0.2.5.1 — 29 dic 2026
- Círculos → Terceras rediseñado con el mismo lenguaje que Quintas: los 12 acordes mayores afuera y los 12 menores adentro, corridos media casilla, de modo que la cadena de terceras zigzaguea (Do → Mim → Sol → Sim…). El círculo gira (arrastrando o con ↺ ↻) y una ventana escalonada encierra los 6 acordes de la tonalidad (IV · I · V afuera, ii · vi · iii adentro) coloreados por función; vii° en el centro.
- Tocar un acorde lo hace sonar y marca sus dos "acordes parecidos" (los de al lado, que comparten dos notas), con las notas en común, un botón Comparar que los alterna y los acordes de la tonalidad abajo.
- Ampolleta de Terceras nueva: qué es, cómo cambiar un acorde por uno parecido, el relativo menor y usos avanzados (armonizar una melodía, acordes con séptima).
- Progresiones: al tocar una casilla aparecen primero sus acordes parecidos de la tonalidad para probar el cambio.
- Se quitó la vista "Terceras de la tonalidad", que quedó contenida en la ventana. Pruebas nuevas para la rueda de terceras (12 tonalidades), los acordes parecidos y la sugerencia en Progresiones.

## 0.2.5 — 29 dic 2026
- Círculos → Progresiones (nuevo): se elige tonalidad (mayor o menor) y se arma una progresión en una grilla (cada fila es un compás, cada casilla un tiempo). Los acordes de la tonalidad aparecen como fichas coloreadas por función: reposo (verde), alejamiento (azul) y tensión (rojo). Tocar una ficha la hace sonar y la agrega al final con la duración elegida (1 tiempo, 2 tiempos o un compás); tocar una casilla permite cambiar el acorde, dejar que siga el anterior o abrirlo en Acordes.
- 10 plantillas: Pop, Balada, Canon, Rock (I–♭VII–IV), Blues de 12, Jazz ii–V–I, Bolero, Cumbia, Cadencia andaluza y Metal (i–♭VI–♭VII).
- Reproducción con rasgueo por compás, en cada tiempo o arpegio; tempo de 40 a 220 BPM, repetir, pulso opcional y la casilla que suena marcada. Vista de nombres o grados. Progresiones guardadas (hasta 20) con su tonalidad, tempo y rasgueo.
- Círculo de quintas: ahora gira (arrastrando o con ↺ ↻) para dejar la tonalidad arriba, con giro suave por el camino más corto. Una ventana fija marca los 6 acordes del tono (IV · I · V afuera, ii · vi · iii adentro) coloreados por función, y el vii° aparece en el centro. Los acordes de la tonalidad también se colorean por función.
- Capotraste más visible: chip "Capotraste en el N · Ver formas ⇄" junto a la barra del instrumento en Acordes y Escalas, que cambia de vista con un toque; en "Ver formas" la cejuela del mástil se dibuja como capotraste; los diagramas de posiciones llevan la etiqueta "Capo N".
- El botón flotante "Detener sonido" no aparece en Progresiones (ya tiene su botón de detener). Pruebas automáticas nuevas para el círculo (12 tonalidades) y Progresiones (plantillas, tocar, detener, agregar y guardar).

## 0.2.4.14 — 29 dic 2026
- Arreglo: el botón Tap del Metrónomo mostraba "[object Object]" (los textos de Toca la nota pisaban la clave "tap"); también se corrigió la etiqueta "Ver" de Escalas, que la nueva sección iba a pisar. Nueva prueba automática: ninguna pantalla puede mostrar "[object Object]", "undefined" o "NaN" (ES, EN, con y sin capotraste).
- Capotraste, en la hoja Instrumento (desde cualquier pantalla o Ajustes → Instrumento). Traste del 1 al 12 con − / +. Dos vistas: "Ver formas" (lo que digitas, como si el capotraste fuera la cejuela; el sonido se transpone) y "Ver sonido real" (nombres reales, trastes contados desde el capotraste, dibujado en el mástil, con los números de traste reales). Bajo el nombre del acorde o la escala aparece "Capotraste en el 2 · suena como Re" o "· se digita como Si♭". El afinador y Práctica no cambian. En español se llama capotraste para no confundirlo con los acordes con cejilla.
- Qué mostrar (Ajustes): ocultar pestañas (siempre queda al menos una) y elementos: tips, números de los trastes, marcas del mástil, nombre de las cuerdas al aire, etiquetas de estilo y "Dónde se usa" en Escalas, y el botón flotante Detener sonido.

## 0.2.4.13 — 29 dic 2026
- Afinador: nuevo interruptor "Guitarra sin amplificar" (para una eléctrica desenchufada o una acústica muy suave). Activa la ganancia automática del micrófono (sube el nivel; no cambia la afinación), baja 4 veces los umbrales y retiene la nota 1,6 veces más mientras se apaga. Junto al interruptor aparece la recomendación de acercar el teléfono a las pastillas o apoyarlo en el cuerpo. En pruebas, lee señales entre 2,5 y 5 veces más débiles que el modo normal, sin activarse con el ruido del lugar.
- Afinador: medidor de señal bajo la nota, con una marca en el umbral de lectura (la nota se lee cuando la barra pasa la marca). Si en modo normal llega un sonido claro pero demasiado débil durante unos segundos, aparece el aviso "¿Guitarra sin amplificar?" con un botón para activar el modo sensible.
- Toca la nota: trastes de bronce, con borde oscuro y brillo claro para que se vean en las 8 maderas (de arce a ébano).
- "Cuestionario Blitz" pasa a llamarse "Reto" (en inglés, "Challenge").

## 0.2.4.12 — 29 dic 2026
- Toca la nota y la vista horizontal de Escalas y Acordes ya no quedan bajo la barra de estado (reloj, señal, notificaciones) ni bajo la cámara. En Android la pantalla gira de verdad a horizontal con el giro nativo (plugin ScreenOrientation de Capacitor), en vez de girar el contenido con CSS. Se respetan los márgenes seguros de los cuatro lados.
- Si el giro no es posible (por ejemplo, en la web del iPhone), la capa girada deja margen en el borde que queda junto a la barra de estado y la cámara, y en el de la barra de gestos.

## 0.2.4.11 — 29 dic 2026
- Toca la nota: el mástil ya no se encoge al fallar en el modo Libre. El tip aparecía bajo la nota y agrandaba la barra superior; ahora esa línea tiene siempre el mismo alto (y en los modos con reloj no ocupa espacio).
- Salir del juego (✕, Atrás o Escape) responde al instante: la capa se cierra primero y la salida de pantalla completa sigue sola.
- Nueva prueba automática del juego (tests/tap-game.mjs), que corre en GitHub antes de compilar: 60 partidas con 6, 7 y 8 cuerdas, bajo de 4 y 5, mano zurda, cuerda grave arriba, 5 temas, horizontal, vertical y tableta, una o varias cuerdas, rangos 0–0 a 0–24, naturales o todas, pregunta en una cuerda o en cualquiera, y los 5 modos. Comprueba que el mástil no cambie de tamaño, que solo se pueda tocar en la zona elegida, que aciertos y fallas se marquen bien, que los modos con reloj terminen solos y guarden el récord, y que Hasta fallar termine en la primera falla.

## 0.2.4.10 — 29 dic 2026
- Toca la nota: la nota a tocar va grande al centro, con la cuerda debajo (y el tip de la falla en Libre). A la izquierda, salir, reloj y aciertos; a la derecha, las últimas 6 respuestas y el botón 🔊/🔇. El mástil baja un poco y la cuerda preguntada se destaca.
- Efectos de juego, generados al instante (sin archivos): acierto con dos notas ascendentes, falla con dos descendentes, campana al final y campana doble con récord nuevo. Entran 0,08 s después de la nota tocada y en un registro agudo, para que no se mezclen con la guitarra. Se silencian en la configuración ("Efectos de juego") o en plena partida con 🔊/🔇.
- Opción "Ocultar el nombre de las cuerdas al aire": el mástil no muestra los nombres a la izquierda y la pregunta dice solo "6.ª cuerda".
- El mástil del juego muestra solo el número del primer traste visible y los de las marcas (3, 5, 7, 9, 12, 15…).
- Las marcas ✓ y ✕ ahora son dibujos, no caracteres de la fuente.

## 0.2.4.9 — 29 dic 2026
- Nuevo minijuego "Toca la nota" (Práctica → Lectura): aparece una nota y se toca en el mástil, en horizontal y a pantalla completa. Usa la afinación, la madera, la mano y la notación elegidas. Se eligen las cuerdas (atajos: la más grave, las dos más graves, todas), el rango de trastes (0–5, 0–12, 5–12, 12–24 o a mano), solo naturales o con ♯ y ♭, y si la pregunta es en una cuerda o en cualquiera.
- Modos: Libre, 30 s, 1 min, 2 min y Hasta fallar. Sin botón Continuar: arriba una fila de ✓ / ✕ y un punto para la nota actual; al acertar sigue a los 0,3 s, al fallar se ve la nota correcta 0,85 s y sigue solo.
- Refuerzo: lo fallado vuelve a las 2–3 preguntas y queda en las estadísticas para las próximas sesiones. En Libre, al fallar aparece un tip de una línea; con reloj, los tips van al resumen final.
- Récords por modo y dificultad (cuerdas, trastes, notas y tipo de pregunta), visibles en Ajustes → Práctica y datos e incluidos en el respaldo.
- Metrónomo y sonido: un solo estado compartido, así los botones muestran siempre si algo suena; se ignora un segundo toque en menos de 0,3 s; al minimizar la app se detiene todo; y mientras suene el metrónomo, una escala o el bordón aparece el botón flotante "■ Detener sonido" (salvo en Metrónomo, que ya tiene el suyo).

## 0.2.4.8 — 28 dic 2026
- Afinador más sensible: ya no hace falta tocar fuerte. El detector usa autocorrelación normalizada (NSDF), que reconoce la nota aunque suene suave, y la puerta de volumen se adapta al ruido del lugar: para empezar a leer pide una señal 4 veces menor que antes y, una vez reconocida la nota, la sigue mientras siga sonando (en pruebas, de ≈ 0,3–1,3 s a ≈ 2–3,5 s por pulsación). En la cola de la nota la aguja se mueve más lento para no temblar, y al soltar se mantiene la última lectura un poco más (0,65 s en Estable).
- Acordes → Escalas: se quitó el título "Escalas y modos compatibles", que aparecía dos veces.

## 0.2.4.7 — 28 dic 2026
- Escalas: 103 en total (18 nuevas). Pentatónicas: menor ♭5, Hamsadhwani, Kalavati, Hindol y Okinawa. Hexatónicas: Istriana y Prometeo napolitana. Blues menor con 9.ª. Argelina (8 notas). Nuevos grupos completos "Napolitana mayor y sus modos" y "Napolitana menor y sus modos".
- Nuevo grupo "Blues" (blues menor, mayor, menor con 9.ª y compuesta).
- "Pelog (aprox.)" pasa a llamarse "Pentatónica frigia": la afinación del gamelán no existe en un mástil con trastes; las notas sí. "Menor melódica (jazz)" pasa a "Menor melódica".
- Búsqueda por estilo: rock, blues, metal, jazz, funk, pop, country, fusión, neoclásico, flamenco, Medio Oriente, Asia oriental, India, folk, cine y ambiente, y clásica. Los estilos no forman parte del nombre: aparecen como botones en "Elegir escala", como etiquetas bajo cada escala y en cada resultado; primero salen las escalas de uso común.
- Nombres alternativos en el buscador: Hijaz, Hijaz Kar, Nahawand, Kurd, Nikriz, Nawa Athar, Ajam, Yaman, Kalyan, Kirwani, Charukesi, Bhairavi, Malkauns, Shivranjani y Barry Harris (6.ª disminuida).
- Botón "Intervalos" en Escalas: ahora abre los intervalos de la escala (nota, grado, nombre del intervalo, semitonos y paso a la nota siguiente), con "Tocar escala" y un acceso a "Practicar intervalos".
- Mástil: los números de los trastes van más abajo y ya no quedan tapados por los rombos o círculos de la cuerda grave. Los 24 trastes funcionan en todas las pantallas (Ajustes → Mano y mástil).
- Tema Melocotón eliminado (se parecía demasiado a Retro 70s); nuevo tema Celeste pastel con contraste ≥ 6:1 en textos. Quien tenía Melocotón pasa a Celeste pastel.
- Sonido realista activado por defecto, también al actualizar. En Ajustes → Sonido y sincronía, "Modo de sonido básico" cambia al sintetizado para teléfonos antiguos o con limitaciones técnicas.
- Android: versionCode 20407 (sigue a la 2.4.6), versionName 0.2.4.7.

## 2.4.6 — 28 dic 2026
- Escalas: las notas se iluminan al mismo tiempo que suenan. Las luces se guían por el instante que realmente se oye (getOutputTimestamp), que en Android incluye la latencia real; además, cada muestra del sonido realista empieza en su ataque (se quitó hasta 55 ms de silencio inicial).
- Teléfono en horizontal: la barra lateral muestra solo iconos (con el nombre al mantener presionado y para lectores de pantalla).
- Ajustes: el texto de la tarjeta del widget ya no tapa el icono del tambor.
- Intervalos: el tritono se nombra igual en toda la app ("4.ª aumentada (tritono)", "5.ª disminuida (tritono)"), y también la octava y la doble octava.
- Afinador: la nota de referencia suena como cuerda de guitarra o bajo (sintetizada o con sonido realista); "Mantener nota" la vuelve a pulsar cada 1,6 s.
- Coherencia: "fundamental" para acordes (antes también "raíz"), ordinales con punto (3.ª), "solo" sin tilde, "BPM", "Detector" (EN: "Finder") en las tres secciones.
- Acerca de: "OBI es una app desarrollada por OBIsoft Creations", con su logo.

## 2.4.5 — 28 dic 2026
- Avisos (por ejemplo, "Guardado en favoritos") desaparecen por completo; antes quedaba un borde visible cuando ocupaban dos líneas.
- Metrónomo: cada golpe recorre normal → acento → silencio; el primer tiempo ya puede quedar como golpe normal.
- Android: Atrás cierra la hoja o el aviso abierto, después vuelve a la pantalla anterior; en Escalas, dos pulsaciones seguidas preguntan si cerrar OBI (plugin @capacitor/app).
- Sonido realista: con el bajo seleccionado ya no se ofrece nailon/eléctrica; se indica que suena el bajo eléctrico.
- Textos: tips reescritos con un tono cercano pero cuidado, sin modismos, en ES y EN.
- Temas nuevos Rosa pastel (#FFD1DC) y Melocotón (#FFDAB9), con texto, rombos y aciertos/errores en contraste ≥ 4,5:1.
- Cuestionario Blitz: 5, 10, 15 o 20 preguntas por ronda.

## 2.4.4 — 28 dic 2026 (sonido realista)
- Ajustes → Sonido y sincronía → **Sonido realista** (apagado por defecto). Guitarra de nailon o eléctrica limpia, y bajo eléctrico, grabados de FluidR3 (Frank Wen, MIT; renderizado por Benjamin Gleitzman, CC BY 3.0). Crédito en Acerca de.
- 3 archivos dentro de la app (`www/audio/`, 1,1 MB en total): una nota cada 2 semitonos, mono a 32 kHz; el resto se afina desde la nota más cercana (máx. ±1 semitono) y respeta la calibración A4.
- Rango: guitarra de 8 cuerdas desde Fa♯1 y bajo de 6 cuerdas desde Si0. Con nailon, las notas bajo Mi2 suenan con la eléctrica limpia.
- Se carga una vez por instrumento, con barra de progreso en Ajustes (y una barra delgada arriba si carga en otra pantalla). Mientras carga o si falla, suena el sintetizado. Al apagarlo se libera la memoria.
- `scripts/sounds/build_sounds.py` rearma los archivos de sonido desde la fuente.

## 2.4.3 — 28 dic 2026 (plan de mejoras)
1. Inglés: refuerzo positivo unificado en "Excellent / Good" en toda la app.
2. Todos los textos de la interfaz pasan a `i18n.js` (quedaban 357 escritos dentro de `app.js`); la prueba de idioma verifica que ES y EN tengan las mismas claves.
3. GitHub abre cada pantalla en ES y EN en un navegador antes de compilar y detiene la compilación ante cualquier error (`tests/smoke.mjs`).
4. Ajustes → Práctica y datos → Respaldo de datos: exportar (compartir archivo .json y copiar al portapapeles) e importar (pegar texto o elegir archivo). "Borrar ajustes" ahora también borra las estadísticas.
5. Tips propios para Metrónomo, Detector de intervalos y Detector de acordes.
6. Práctica: en pantallas de hasta 480 px las 4 pestañas van en 2 × 2 y se lee "Cuestionario Blitz" completo.
7. Favoritos de escalas recuerdan la posición (si la afinación coincide) y ambas listas se pueden reordenar con ▲ ▼.
8. `app.js` se edita en 8 módulos (`src/app/`) y se une con `node scripts/build-app.mjs`; el APK lleva JS y CSS minificados.
9. El APK es una compilación de publicación (R8). Queda listo para firmarse siempre con la misma clave en cuanto se agreguen los secretos OBI_KEYSTORE_B64 y OBI_KEYSTORE_PASS en GitHub. Cada versión queda respaldada en GitHub como publicación vX.Y.Z.

## 2.4.2 — 27 dic 2026
- "Bolsillo" pasa a llamarse **Cuestionario Blitz** (EN: *Blitz Quiz*). La clave interna `pocket`, el almacenamiento y los accesos se mantienen.
- **Tips con ampolleta (💡)** en Escalas, Acordes (con tip propio para acordes con séptima), Círculos (quintas y terceras), Afinador y Práctica (Intervalos). Se abren en una sola hoja con Básico y Avanzado. Se ocultan con "Mostrar tips" en Ajustes.
- **Favoritos con estrella** en Escalas (junto al nombre) y Acordes (acorde o posición). Chip ★ Favoritos en cada sección. Se guardan en `S.favs` (máximo 60 por sección).
- **Círculos**: las vecinas y el empate Fa♯/Sol♭ se escriben según la tonalidad activa (Re♭ mayor muestra Sol♭). La armadura sigue la grafía elegida (Sol♭ = 6 ♭). Los disminuidos se escriben con ° (Si°, como vii°).
- Temas renombrados sin referencias deportivas: Amatista y oro, Verde bosque, Carbón y rojo, Índigo y latón. Los IDs internos no cambian.
- Nueva prueba de claves de idioma (ES = EN) y límite de 3 viñetas por tip.

## 2.4.1
- Detectores inversos de intervalos y acordes, modo Bolsillo, desplazamiento sin repintado, estadísticas en clave propia, contraste de controles.

## 2.4.0
- Notación centralizada (sostenidos/bemoles, Lam/La m), afinador estable (Ágil/Estable/Suave), temas Salvia y Lavanda con vista previa, refuerzo de debilidades.

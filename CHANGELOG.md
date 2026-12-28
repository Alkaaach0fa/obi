# Registro de cambios de OBI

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

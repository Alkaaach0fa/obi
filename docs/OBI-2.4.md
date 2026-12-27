# OBI 2.4 — notas técnicas

## Archivos
- `www/js/app.js`: almacén único `S` (clave `obi.v2`, esquema v4) + `migrate()`; métricas de práctica (`Stats`); vista previa en vivo; selector de estabilidad; afinaciones agrupadas y favoritas.
- `www/js/music.js`: motor de notación canónico (clase de altura 0–11) con preferencia enarmónica, `keyRoot`/`keyAlt` y `chordName`/`minorName`.
- `www/js/pitchfilter.js` (nuevo): estabilizador del afinador.
- `www/js/tuner.js`: entrega frecuencia, RMS y claridad por cuadro.
- `www/css/app.css`: temas Salvia y Lavanda, tintas `--okInk`/`--badInk`, foco del tema, interruptores, vista previa.
- `tests/pitch-notation.test.mjs` (nuevo) y `tests/voicings.test.mjs` (`npm test`, también en CI).

## Esquema del almacén (v4)
```
{ v: 4, lang: 'es'|'en', notation: 'lat'|'us', enh: 'auto'|'sharp'|'flat', minFmt: 'join'|'space',
  theme, wood, lefty, lowTop, frets, tuningId, customTunings, favTunings: [id],
  a4, tunerSmooth: 'agile'|'stable'|'smooth', wake: 'off'|'metro'|'always', …,
  pr: { iq: {…, weak}, ear: {…, weak}, rd: {…, weak},
        stats: { note: {pc: R}, pos: {'<afinación>:<cuerda>-<traste>': R}, iv: {semitonos: R}, qt: {tipo: R} } } }
R = { n, ok, t: [últimos 10 ms], r: [últimos 8 aciertos 1/0], last }
```

## Migración desde 2.3 (v3)
Se conserva todo. Se agregan `enh`, `minFmt`, `favTunings`, `tunerSmooth`, `pr.*.weak` y `pr.stats`. Los tiempos de lectura de 2.3 (`pr.rd.pos`) pasan a `stats.pos` con afinación `any`. Instalaciones nuevas parten en español.

## Afinador
Puerta RMS (0,008) y claridad (0,55) → plegado de armónicos (±12/19/24 semitonos) → confirmación de saltos (3 cuadros, >0,8 st) → mediana móvil de 5 → EMA con constante de tiempo real (independiente de los FPS) → zona muerta y retención.
| Modo | τ | Retención | Zona muerta |
|---|---|---|---|
| Ágil | 70 ms | 250 ms | ±2 cents |
| Estable | 160 ms | 320 ms | ±2,5 cents |
| Suave | 320 ms | 400 ms | ±3 cents |
Sin señal → aguja atenuada en 0 y "Sin señal"; nunca marca "afinada" en reposo.

## Práctica
Excelente = correcta y rápida (Lectura < 2,8 s); Buena = correcta; A repasar = fallo. "Reforzar debilidades": 65 % de preguntas desde lo más débil, 35 % repaso; necesita 20 muestras para activarse. "Borrar estadísticas" reinicia resúmenes y mapas en una sola escritura, sin tocar los ajustes de práctica.

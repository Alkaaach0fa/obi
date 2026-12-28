# OBI — pendientes para la próxima versión (2.4.6)

Observaciones de Fernando del 28 dic 2026, tras probar la 2.4.5 en Android.

## Correcciones
1. **Escalas — desfase entre sonido y luz.** Al reproducir una escala, las notas se iluminan en el diapasón con un leve desfase respecto del sonido.
2. **Modo horizontal — barra de navegación.** La barra lateral izquierda (Escalas, Acordes, Práctica, Círculos, Afinador, Metrónomo) ocupa demasiado espacio. En horizontal debe mostrar solo los iconos, sin texto.
3. **Ajustes — tarjeta del widget del metrónomo.** El texto tapa el icono del tambor.
4. **Intervalos — nombres equivalentes.** El Detector muestra 6 semitonos como "5.ª disminuida" y la enarmonía como "4.ª aumentada", pero no menciona "tritono", que sí aparece en Intervalos → Consulta. Mostrar los nombres comunes de forma coherente en toda la app (no solo el tritono).
5. **Afinador — sonido de referencia.** Al elegir una nota de referencia suena un timbre de teclado; debe sonar como cuerda de guitarra o de bajo, según el instrumento (y con el sonido realista cuando esté activado).

## Auditoría
6. **Auditoría de coherencia en toda la app**: nombres, términos, sonidos y comportamiento iguales entre secciones; corregir los detalles de este tipo que aparezcan.

## Nuevo
7. **Acerca de**: indicar que OBI es una app desarrollada por **OBIsoft Creations**, con su logo (gato siamés sobre el texto "OBIsoft CREATIONS").
   - Logo original guardado en `assets-pendientes/obisoft-creations-logo.png` (826 × 676 px).
   - Versión liviana para la app: `assets-pendientes/obisoft-creations-logo-480.webp` (30 KB).

## Pendiente desde antes
- Firma fija del APK: agregar los secretos `OBI_KEYSTORE_B64` y `OBI_KEYSTORE_PASS` en GitHub (instrucciones en `OBI-clave-de-firma.zip`).

# Toga

App estilo Duolingo para estudiar Derecho chileno, desde 1º año hasta el examen de grado. Funciona sin conexión.

- Contenido: extractos de LeyChile (BCN). Verifica siempre la versión vigente.
- Accesibilidad: WCAG 2.2 AA (contraste verificado, lector de pantalla, texto hasta 200%, tipografía para dislexia, alto contraste, modo enfoque, sin límites de tiempo ni ejercicios de arrastrar).
- Android: Capacitor. Cada push a la rama `toga` compila el APK en GitHub Actions y lo publica en Releases.

## Compilar en local
```
npm ci
npx cap sync android
cd android && ./gradlew assembleDebug
```

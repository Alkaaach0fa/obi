// Prepara los proyectos nativos que genera Capacitor (se corre en GitHub Actions):
//  - permisos de micrófono (afinador)
//  - widget de metrónomo para la pantalla de inicio de Android (servicio en primer plano + AppWidget)
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const PKG = 'cl/obi/guitarra';
const man = 'android/app/src/main/AndroidManifest.xml';
if (existsSync(man)) {
  let s = readFileSync(man, 'utf8');
  if (!s.includes('RECORD_AUDIO')) {
    s = s.replace('<uses-permission android:name="android.permission.INTERNET" />',
      `<uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />`);
  }
  if (!s.includes('MetronomeWidget')) {
    s = s.replace('</application>', `
        <service android:name=".MetronomeService" android:exported="false" android:foregroundServiceType="mediaPlayback" />
        <receiver android:name=".MetronomeWidget" android:exported="true" android:label="OBI Metrónomo">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/obi_widget_metronome_info" />
        </receiver>
    </application>`);
  }
  writeFileSync(man, s);
  const copyDir = (from, to) => {
    mkdirSync(to, { recursive: true });
    for (const f of readdirSync(from)) copyFileSync(join(from, f), join(to, f));
  };
  copyDir('scripts/android/java', `android/app/src/main/java/${PKG}`);
  for (const d of ['layout', 'xml', 'drawable']) copyDir(`scripts/android/res/${d}`, `android/app/src/main/res/${d}`);
  console.log('Android: micrófono + widget de metrónomo listos');
}


// 2.4.3: compilación de publicación (R8 reduce el código).
// Con los secretos OBI_KEYSTORE_B64 / OBI_KEYSTORE_PASS de GitHub se firma SIEMPRE con la misma clave privada
// (así cada versión se instala encima de la anterior y sirve para Play Store). Sin esos secretos se firma con la
// clave de depuración que GitHub crea en cada compilación (como hasta la 2.4.2: hay que desinstalar para actualizar).
const gradle = 'android/app/build.gradle';
if (existsSync(gradle)) {
  let g = readFileSync(gradle, 'utf8');
  // 0.2.4.7: versión de 4 partes (obiVersion). versionCode = a·10⁶ + b·10⁴ + c·10² + d → 0.2.4.7 = 20407 (> 20406 de la 2.4.6)
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const ver = pkg.obiVersion || pkg.version;
  const [a, b, c, d = 0] = ver.split('.').map(Number);
  g = g.replace(/versionCode \d+/, `versionCode ${a * 1000000 + b * 10000 + c * 100 + d}`).replace(/versionName "[^"]*"/, `versionName "${ver}"`);
  if (!g.includes('signingConfigs')) {
    g = g.replace(/(\n\s*)buildTypes \{/, `$1signingConfigs {
        obi {
            if (System.getenv("OBI_KEYSTORE")) {
                storeFile file(System.getenv("OBI_KEYSTORE"))
                storePassword System.getenv("OBI_KEYSTORE_PASS")
                keyAlias System.getenv("OBI_KEY_ALIAS") ?: "obi"
                keyPassword System.getenv("OBI_KEY_PASS") ?: System.getenv("OBI_KEYSTORE_PASS")
            }
        }
    }$1buildTypes {`);
  }
  g = g.replace(/release \{\s*minifyEnabled false/, `release {
            minifyEnabled true
            shrinkResources true
            signingConfig System.getenv("OBI_KEYSTORE") ? signingConfigs.obi : signingConfigs.debug`).replace("getDefaultProguardFile('proguard-android.txt')", "getDefaultProguardFile('proguard-android-optimize.txt')");
  writeFileSync(gradle, g);
  const rules = 'android/app/proguard-rules.pro';
  const keep = `
# OBI: Capacitor usa reflexión y el puente JavaScript; el widget y el servicio del metrónomo se declaran en el manifiesto
-keep class com.getcapacitor.** { *; }
-keep class cl.obi.guitarra.** { *; }
-keepattributes *Annotation*,JavascriptInterface,Signature,InnerClasses
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keepclassmembers class * { @com.getcapacitor.annotation.* <methods>; @com.getcapacitor.PluginMethod <methods>; }
-dontwarn org.apache.cordova.**
`;
  const cur = existsSync(rules) ? readFileSync(rules, 'utf8') : '';
  if (!cur.includes('OBI: Capacitor')) writeFileSync(rules, cur + keep);
  console.log(`Android: publicación ${ver} (código ${a * 10000 + b * 100 + c}) con R8${process.env.OBI_KEYSTORE ? ' (clave privada fija)' : ' (clave de depuración: sin secretos de firma)'}`);
}

const plist = 'ios/App/App/Info.plist';
if (existsSync(plist)) {
  let s = readFileSync(plist, 'utf8');
  if (!s.includes('NSMicrophoneUsageDescription')) {
    s = s.replace('<dict>', `<dict>
	<key>NSMicrophoneUsageDescription</key>
	<string>OBI usa el micrófono para el afinador: escucha tu guitarra y te dice si cada cuerda está alta o baja. El audio no se graba ni se envía.</string>`);
    writeFileSync(plist, s);
  }
  console.log('iOS: permiso de micrófono listo');
}

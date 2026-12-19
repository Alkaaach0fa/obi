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

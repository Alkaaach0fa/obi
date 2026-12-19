package cl.obi.guitarra;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.os.Build;
import android.os.IBinder;

/** Metrónomo del widget: suena en un servicio en primer plano con AudioTrack (tiempo exacto por muestras). */
public class MetronomeService extends Service {
    public static final String ACTION_TOGGLE = "cl.obi.guitarra.METRO_TOGGLE";
    public static final String ACTION_STOP = "cl.obi.guitarra.METRO_STOP";
    public static final String ACTION_BPM = "cl.obi.guitarra.METRO_BPM";
    private static final String CHANNEL = "obi_metro";
    private static final int NOTIF_ID = 7301;
    static volatile boolean running = false;

    private volatile int bpm = 80;
    private volatile int beats = 4;
    private AudioTrack track;
    private Thread worker;

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : null;
        bpm = MetronomeWidget.bpm(this);
        beats = MetronomeWidget.beats(this);
        goForeground();
        if (ACTION_STOP.equals(action) || (ACTION_TOGGLE.equals(action) && running)) {
            stopClick();
            return START_NOT_STICKY;
        }
        if (ACTION_TOGGLE.equals(action) && !running) {
            startClick();
        } else if (!running) {
            stopClick();
        }
        return START_NOT_STICKY;
    }

    private void goForeground() {
        Notification n = buildNotification();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIF_ID, n);
        }
    }

    private Notification buildNotification() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm != null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Metrónomo", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        int fl = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
        PendingIntent stop = PendingIntent.getService(this, 41, new Intent(this, MetronomeService.class).setAction(ACTION_STOP), fl);
        Intent launch = getPackageManager().getLaunchIntentForPackage(getPackageName());
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        b.setSmallIcon(android.R.drawable.ic_media_play)
            .setContentTitle("OBI · Metrónomo")
            .setContentText(bpm + " BPM · " + beats + "/4")
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .addAction(new Notification.Action.Builder(null, "Detener", stop).build());
        if (launch != null) b.setContentIntent(PendingIntent.getActivity(this, 42, launch, fl));
        return b.build();
    }

    private static short[] click(int sr, double freq, double amp) {
        int n = (int) (sr * 0.03);
        short[] s = new short[n];
        for (int i = 0; i < n; i++) {
            double env = Math.exp(-i / (sr * 0.006));
            s[i] = (short) (Math.sin(2 * Math.PI * freq * i / sr) * env * amp * 32767);
        }
        return s;
    }

    private void startClick() {
        final int sr = 44100;
        int minBuf = AudioTrack.getMinBufferSize(sr, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT);
        final AudioTrack t = new AudioTrack.Builder()
            .setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build())
            .setAudioFormat(new AudioFormat.Builder()
                .setSampleRate(sr)
                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                .build())
            .setBufferSizeInBytes(Math.max(minBuf, 4096))
            .setTransferMode(AudioTrack.MODE_STREAM)
            .build();
        track = t;
        running = true;
        MetronomeWidget.setPlaying(this, true);
        final short[] accent = click(sr, 1760, 0.9);
        final short[] beat = click(sr, 1320, 0.6);
        t.play();
        worker = new Thread(() -> {
            short[] silence = new short[sr / 20];
            int i = 0;
            try {
                while (running) {
                    int spb = (int) Math.round(sr * 60.0 / bpm);
                    short[] c = (i % Math.max(1, beats) == 0) ? accent : beat;
                    int n = Math.min(c.length, spb);
                    if (t.write(c, 0, n) < 0) break;
                    int rest = spb - n;
                    while (rest > 0 && running) {
                        int k = Math.min(rest, silence.length);
                        if (t.write(silence, 0, k) < 0) { rest = -1; break; }
                        rest -= k;
                    }
                    if (rest < 0) break;
                    i++;
                }
            } catch (Exception ignored) { }
        }, "obi-metro");
        worker.start();
        MetronomeWidget.updateAll(this);
    }

    private void stopClick() {
        running = false;
        MetronomeWidget.setPlaying(this, false);
        AudioTrack t = track;
        track = null;
        if (t != null) {
            try { t.pause(); t.flush(); } catch (Exception ignored) { }
            if (worker != null) { try { worker.join(300); } catch (InterruptedException ignored) { } }
            try { t.stop(); } catch (Exception ignored) { }
            t.release();
        }
        worker = null;
        MetronomeWidget.updateAll(this);
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE); else stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        if (running) {
            running = false;
            AudioTrack t = track;
            track = null;
            if (t != null) { try { t.pause(); t.flush(); t.stop(); } catch (Exception ignored) { } t.release(); }
            MetronomeWidget.setPlaying(this, false);
            MetronomeWidget.updateAll(this);
        }
        super.onDestroy();
    }
}

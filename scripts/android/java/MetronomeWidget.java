package cl.obi.guitarra;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.widget.RemoteViews;

/** Widget de pantalla de inicio: −5 / ▶■ / +5 BPM y cambio de compás. */
public class MetronomeWidget extends AppWidgetProvider {
    static final String ACTION_PLUS = "cl.obi.guitarra.METRO_PLUS";
    static final String ACTION_MINUS = "cl.obi.guitarra.METRO_MINUS";
    static final String ACTION_BEATS = "cl.obi.guitarra.METRO_BEATS";
    private static final int FLAGS = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("obi_widget", Context.MODE_PRIVATE); }
    static int bpm(Context c) { return prefs(c).getInt("bpm", 80); }
    static int beats(Context c) { return prefs(c).getInt("beats", 4); }
    static void setPlaying(Context c, boolean p) { prefs(c).edit().putBoolean("playing", p).apply(); }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { updateAll(c); }

    @Override
    public void onReceive(Context c, Intent intent) {
        super.onReceive(c, intent);
        String a = intent.getAction();
        if (ACTION_PLUS.equals(a) || ACTION_MINUS.equals(a) || ACTION_BEATS.equals(a)) {
            SharedPreferences.Editor e = prefs(c).edit();
            if (ACTION_BEATS.equals(a)) {
                int b = beats(c);
                e.putInt("beats", b >= 7 ? 2 : b + 1);
            } else {
                int v = bpm(c) + (ACTION_PLUS.equals(a) ? 5 : -5);
                e.putInt("bpm", Math.max(30, Math.min(250, v)));
            }
            e.apply();
            if (MetronomeService.running) {
                try { c.startService(new Intent(c, MetronomeService.class).setAction(MetronomeService.ACTION_BPM)); } catch (Exception ignored) { }
            }
            updateAll(c);
        }
    }

    static PendingIntent broadcast(Context c, String action, int code) {
        Intent i = new Intent(c, MetronomeWidget.class).setAction(action);
        return PendingIntent.getBroadcast(c, code, i, FLAGS);
    }

    static void updateAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, MetronomeWidget.class));
        if (ids == null || ids.length == 0) return;
        boolean on = MetronomeService.running;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_metronome);
        v.setTextViewText(R.id.w_bpm, String.valueOf(bpm(c)));
        v.setTextViewText(R.id.w_beats, beats(c) + "/4");
        v.setTextViewText(R.id.w_play, on ? "■" : "▶");
        v.setTextViewText(R.id.w_state, on ? "OBI · sonando" : "OBI · metrónomo");
        v.setContentDescription(R.id.w_play, on ? "Detener metrónomo" : "Iniciar metrónomo");
        v.setContentDescription(R.id.w_minus, "Bajar 5 BPM");
        v.setContentDescription(R.id.w_plus, "Subir 5 BPM");
        v.setContentDescription(R.id.w_beats, "Compás " + beats(c) + " por 4. Tocar para cambiar");
        v.setOnClickPendingIntent(R.id.w_minus, broadcast(c, ACTION_MINUS, 31));
        v.setOnClickPendingIntent(R.id.w_plus, broadcast(c, ACTION_PLUS, 32));
        v.setOnClickPendingIntent(R.id.w_beats, broadcast(c, ACTION_BEATS, 33));
        Intent t = new Intent(c, MetronomeService.class).setAction(MetronomeService.ACTION_TOGGLE);
        PendingIntent pt = Build.VERSION.SDK_INT >= 26
            ? PendingIntent.getForegroundService(c, 34, t, FLAGS)
            : PendingIntent.getService(c, 34, t, FLAGS);
        v.setOnClickPendingIntent(R.id.w_play, pt);
        m.updateAppWidget(ids, v);
    }
}

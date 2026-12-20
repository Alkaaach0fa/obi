package cl.toga.derecho;

import android.os.Bundle;
import android.webkit.WebSettings;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }

    @Override
    public void onResume() {
        super.onResume();
        applySystemFontScale();
    }

    // Accesibilidad: respeta el tamaño de letra elegido en Ajustes de Android
    private void applySystemFontScale() {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        WebSettings s = getBridge().getWebView().getSettings();
        float scale = getResources().getConfiguration().fontScale;
        s.setTextZoom(Math.round(scale * 100));
    }
}

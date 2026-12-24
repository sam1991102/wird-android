package dev.pages.wird_azkar.app;

import android.graphics.Color;
import android.os.Build;
import android.view.View;
import android.view.Window;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** لون شريط الحالة وأزرار النظام: نفس لون الصفحة، والأيقونات غامقة على الفاتح وفاتحة على الغامق. */
@CapacitorPlugin(name = "WirdBars")
public class WirdBarsPlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        final boolean dark = Boolean.TRUE.equals(call.getBoolean("dark", false));
        final int color;
        try {
            color = Color.parseColor(call.getString("color", ""));
        } catch (IllegalArgumentException | NullPointerException e) {
            call.reject("Invalid color");
            return;
        }
        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            // أندرويد ١٥+: الشريطين شفافين واللون بيبان من اللي وراهم. قبله: لون النافذة نفسها
            if (Build.VERSION.SDK_INT < 35) {
                window.setStatusBarColor(color);
                window.setNavigationBarColor(color);
            }
            window.getDecorView().setBackgroundColor(color);
            View web = getBridge().getWebView();
            if (web != null && web.getParent() instanceof View) ((View) web.getParent()).setBackgroundColor(color);
            WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(window, window.getDecorView());
            bars.setAppearanceLightStatusBars(!dark);
            bars.setAppearanceLightNavigationBars(!dark);
            call.resolve();
        });
    }
}

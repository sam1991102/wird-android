package dev.pages.wird_azkar.app;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebChromeClient;

/**
 * ملء الشاشة لفيديوهات ركن الأطفال: Capacitor بيقفل العرض الكامل أول ما يتفتح، فزرار التكبير ما كانش هيعمل حاجة.
 * الفيديو بيتعرض بالعرض فوق التطبيق، والرجوع بيقفله ويرجّع الشاشة زي ما كانت.
 */
final class VideoScreen extends BridgeWebChromeClient {
    private final Activity activity;
    private FrameLayout holder;
    private CustomViewCallback done;
    private int orientation;

    VideoScreen(Bridge bridge, Activity activity) {
        super(bridge);
        this.activity = activity;
    }

    @Override
    public void onShowCustomView(View view, CustomViewCallback callback) {
        if (holder != null || activity.isFinishing()) { callback.onCustomViewHidden(); return; }
        done = callback;
        orientation = activity.getRequestedOrientation();
        holder = new FrameLayout(activity);
        holder.setBackgroundColor(Color.BLACK);
        holder.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        ((ViewGroup) activity.getWindow().getDecorView()).addView(holder,
                new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        WindowInsetsControllerCompat bars = bars();
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
        activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
    }

    @Override
    public void onHideCustomView() { close(); }

    boolean isOpen() { return holder != null; }

    /** يقفل العرض الكامل. يرجّع false لو مش مفتوح. */
    boolean close() {
        if (holder == null) return false;
        FrameLayout h = holder;
        CustomViewCallback c = done;
        holder = null;
        done = null;
        h.removeAllViews();
        ((ViewGroup) activity.getWindow().getDecorView()).removeView(h);
        bars().show(WindowInsetsCompat.Type.systemBars());
        activity.setRequestedOrientation(orientation);
        if (c != null) c.onCustomViewHidden();
        return true;
    }

    private WindowInsetsControllerCompat bars() {
        return WindowCompat.getInsetsController(activity.getWindow(), activity.getWindow().getDecorView());
    }
}

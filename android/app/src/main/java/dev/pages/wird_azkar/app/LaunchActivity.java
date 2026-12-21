package dev.pages.wird_azkar.app;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.widget.ImageView;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewOutcomeReceiver;
import androidx.webkit.WebViewStartUpConfig;
import androidx.webkit.WebViewStartUpResult;
import androidx.webkit.WebViewStartupException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Allow the launcher to draw and handle input while Chromium initializes.
 * Notification and alarm intents still go directly to the existing singleTask. */
public final class LaunchActivity extends Activity {
    private boolean ready, resumed, forwarded;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        ImageView splash = new ImageView(this);
        splash.setImageResource(R.drawable.splash);
        splash.setScaleType(ImageView.ScaleType.CENTER_CROP);
        setContentView(splash);
        ExecutorService worker = Executors.newSingleThreadExecutor();
        WebViewStartUpConfig config = new WebViewStartUpConfig.Builder(task ->
            worker.execute(() -> {
                try { task.run(); }
                catch (RuntimeException failure) { complete(worker, failure); }
            })).build();
        WebViewCompat.startUpWebView(getApplicationContext(), config,
            new WebViewOutcomeReceiver<WebViewStartUpResult, WebViewStartupException>() {
                @Override public void onResult(WebViewStartUpResult result) {
                    complete(worker, null);
                }
                @Override public void onError(WebViewStartupException error) {
                    complete(worker, error);
                }
            });
    }

    private void complete(ExecutorService worker, Throwable failure) {
        worker.shutdown();
        // Capacitor handles a missing provider with its native no-WebView layout.
        if (failure != null) android.util.Log.w("WirdStartup", "WebView startup failed", failure);
        runOnUiThread(() -> {
            ready = true;
            openWhenResumed();
        });
    }

    @Override protected void onResume() {
        super.onResume();
        resumed = true;
        openWhenResumed();
    }

    @Override protected void onPause() {
        resumed = false;
        super.onPause();
    }

    private void openWhenResumed() {
        if (!ready || !resumed || forwarded || isFinishing() || isDestroyed()) return;
        forwarded = true;
        startActivity(new Intent(this, MainActivity.class).setAction(Intent.ACTION_MAIN)
                .addCategory(Intent.CATEGORY_LAUNCHER));
        finish();
    }
}

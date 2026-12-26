package dev.pages.wird_azkar.app;

import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private boolean siteReady;
    private VideoScreen video;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WirdAdhanPlugin.class);
        registerPlugin(WirdMediaPlugin.class);
        registerPlugin(WirdGeoPlugin.class);
        registerPlugin(WirdBackupPlugin.class);
        registerPlugin(WirdBarsPlugin.class);
        registerSelfUpdate();
        super.onCreate(savedInstanceState);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            private boolean pending;

            @Override
            public void handleOnBackPressed() {
                if (pending || closeVideo()) return;
                WebView view = getBridge() == null ? null : getBridge().getWebView();
                if (view == null) {
                    fallback();
                    return;
                }
                pending = true;
                view.evaluateJavascript("typeof window.__wAndroidBack === 'function' && window.__wAndroidBack()", result -> {
                    pending = false;
                    if (!"true".equals(result) && !isFinishing()) fallback();
                });
            }

            private void fallback() {
                setEnabled(false);
                try { getOnBackPressedDispatcher().onBackPressed(); }
                finally { setEnabled(true); }
            }
        });
        if (getBridge() != null) {
            video = new VideoScreen(getBridge(), this);
            getBridge().getWebView().setWebChromeClient(video);
        }
        siteFromAppOrNetwork();
        siteReady = true;
        lockScreen(getIntent());
        goTo(getIntent(), 2500);
    }

    /**
     * الموقع جوه التطبيق: كل طلب على الدومين بيعدّي على SiteProxy (من الإنترنت لو متاح، وإلا من الجهاز).
     * بيتسجّل للصفحة نفسها وللـ Service Worker، وبعدين نعيد تحميل الصفحة الأولى عشان تعدّي عليه هي كمان.
     */
    private void siteFromAppOrNetwork() {
        final com.getcapacitor.Bridge b = getBridge();
        if (b == null) return;
        final android.content.Context app = getApplicationContext();
        b.setWebViewClient(new com.getcapacitor.BridgeWebViewClient(b) {
            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(WebView v, android.webkit.WebResourceRequest r) {
                if (SiteProxy.isVideo(r)) return null; // المتصفح بيطلب الفيديو حتة حتة بنفسه
                android.webkit.WebResourceResponse x = SiteProxy.intercept(app, r);
                return x != null ? x : super.shouldInterceptRequest(v, r);
            }

            @Override
            public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail detail) {
                super.onRenderProcessGone(v, detail);
                rendererGone();
                return true; // من غيرها أندرويد بيقفل التطبيق كله
            }
        });
        if (android.os.Build.VERSION.SDK_INT >= 24) {
            android.webkit.ServiceWorkerController.getInstance().setServiceWorkerClient(new android.webkit.ServiceWorkerClient() {
                @Override
                public android.webkit.WebResourceResponse shouldInterceptRequest(android.webkit.WebResourceRequest r) {
                    android.webkit.WebResourceResponse x = SiteProxy.intercept(app, r);
                    return x != null ? x : b.getLocalServer().shouldInterceptRequest(r);
                }
            });
        }
        b.reload();
    }

    /** التحديث من جوه التطبيق موجود في نسخة التحميل المباشر بس (src/direct)، ونسخة جوجل بلاي من غيره. */
    private void registerSelfUpdate() {
        try {
            registerPlugin(Class.forName("dev.pages.wird_azkar.app.WirdUpdatePlugin").asSubclass(com.getcapacitor.Plugin.class));
        } catch (ClassNotFoundException playBuild) { /* المتجر بيحدّثها */ }
    }

    private boolean closeVideo() { return video != null && video.close(); }

    /** أثناء ملء الشاشة زرار الرجوع بيقفل الفيديو قبل ما يوصل للصفحة أو لعارض الفيديو. */
    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        if (e.getKeyCode() == KeyEvent.KEYCODE_BACK && video != null && video.isOpen()) {
            if (e.getAction() == KeyEvent.ACTION_UP) closeVideo();
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    private static long lastRendererGone;

    /** عملية عرض الصفحة وقعت (ذاكرة قليلة مثلًا): نبني الشاشة من جديد. لو اتكررت بسرعة نقفل الشاشة بهدوء بدل ما نلفّ. */
    private void rendererGone() {
        long now = android.os.SystemClock.elapsedRealtime();
        boolean again = lastRendererGone != 0 && now - lastRendererGone < 10_000;
        lastRendererGone = now;
        android.util.Log.w("Wird", "WebView renderer gone, again=" + again);
        if (isFinishing() || isDestroyed()) return;
        if (again) { finish(); return; }
        setIntent(new Intent(this, MainActivity.class)); // ما نعيدش فتح رابط الإشعار القديم
        recreate();
    }

    /** الظهور فوق شاشة القفل لمنبّه الفجر فقط، لا لباقي التطبيق. */
    @SuppressWarnings("deprecation") // الـ flags القديمة للأجهزة قبل أندرويد ٨.١ بس
    private void lockScreen(Intent i) {
        boolean alarm = i != null && i.getBooleanExtra("wird_alarm", false)
                && AdhanStore.alarmKey(this).equals(i.getStringExtra("wird_alarm_key"));
        try {
            if (android.os.Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(alarm); setTurnScreenOn(alarm); }
            else if (alarm) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | android.view.WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
            else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | android.view.WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        } catch (Exception ignored) {}
        if (i != null) { i.removeExtra("wird_alarm"); i.removeExtra("wird_alarm_key"); }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        // The initial intent arrives before SiteProxy is ready. Defer it until setup completes.
        if (!siteReady) return;
        lockScreen(intent);
        goTo(intent, 0);
    }

    /** فتح قسم داخل التطبيق من الويدجت أو الإشعار. */
    private void goTo(Intent i, long delay) {
        if (i == null) return;
        String path = i.getStringExtra("wird_path");
        Uri d = i.getData();
        if (path == null && d != null && "wird-azkar.pages.dev".equals(d.getHost())) {
            path = (d.getPath() == null ? "/" : d.getPath())
                    + (d.getEncodedQuery() != null ? "?" + d.getEncodedQuery() : "")
                    + (d.getFragment() != null ? "#" + d.getFragment() : "");
        }
        if (path == null) return;
        i.removeExtra("wird_path");
        /* مسار داخلي بس: «/…» من غير بروتوكول (يمنع javascript: أو موقع تاني من تطبيق خارجي) */
        if (!path.startsWith("/") || path.startsWith("//") || path.contains("\\")) return;
        final String q = org.json.JSONObject.quote(path); // نص JS آمن (يمنع حقن كود عبر Intent)
        WebView wv = getBridge() != null ? getBridge().getWebView() : null;
        if (wv == null) return;
        /* المنبّه: نفتح شاشته مباشرة أول ما الصفحة تجهز، من غير إعادة تحميل (كانت بتاخد ٤ ثواني أو أكتر) */
        boolean alarm = path.matches(".*[?&]alarm=1.*");
        if (alarm) delay = Math.min(delay, 800);
        String js = "(function(){var p=" + q + ";"
                + "if(/[?&]alarm=1/.test(p)){var k=" + System.currentTimeMillis() + ";if(window.__alarmTok===k)return 1;if(!window.__showAlarm)return 0;window.__alarmTok=k;__showAlarm();return 1}"
                + "var h=p.indexOf('#')>=0?p.slice(p.indexOf('#')):'';var b=p.split('#')[0]||'/';"
                + "if(location.pathname===b&&h){if(location.hash===h)dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h;}"
                + "else location.href=b+(b.indexOf('?')<0?'?app=android':'&app=android')+h;})()";
        if (alarm) {
            /* في التشغيل البارد الصفحة لسه بتتحمّل: كود اتنفّذ بدري بيضيع مع التحميل،
               فنعيد المحاولة كل نص ثانية لحد ما الصفحة تجهز وشاشة المنبّه تفتح (أقصى ١٥ ثانية) */
            final int[] tries = {0};
            Runnable r = new Runnable() { public void run() {
                wv.evaluateJavascript(js, v -> { if (!"1".equals(v) && ++tries[0] < 30) wv.postDelayed(this, 500); });
            } };
            wv.postDelayed(r, delay);
            return;
        }
        wv.postDelayed(() -> wv.evaluateJavascript(js, null), delay);
    }

    /* يبلّغ الصفحة بوضع النظام (فاتح/ليلي) لأن WebView لا يحدّث prefers-color-scheme دائمًا */
    private void pushSystemTheme() {
        try {
            int night = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
            boolean dark = night == Configuration.UI_MODE_NIGHT_YES;
            WebView wv = getBridge() != null ? getBridge().getWebView() : null;
            if (wv != null) {
                String js = "window.__sysDark=" + dark + ";try{dispatchEvent(new Event('sysdark'))}catch(e){}";
                wv.post(() -> wv.evaluateJavascript(js, null));
                wv.postDelayed(() -> wv.evaluateJavascript(js, null), 1500);
            }
        } catch (Exception ignored) {}
    }

    /** التطبيق قدّام المستخدم: ذكر الساعة ما يظهرش كإشعار */
    static volatile boolean foreground = false;

    @Override
    public void onPause() {
        foreground = false;
        super.onPause();
    }

    /* البطارية: Capacitor بيسيب الصفحة شغالة في الخلفية للأبد (KeepRunning)، فمؤقتات الواجهة كانت بتصحّي المعالج كل ثانية
       والتطبيق مقفول. لما التطبيق يختفي نوقف الصفحة ومؤقتاتها، إلا لو فيه تلاوة/إذاعة شغالة (الآية الجاية محتاجة الصفحة).
       الأذان والمنبّه والإشعارات وذكر الساعة كلها من أندرويد نفسه ومش محتاجة الصفحة. */
    private static java.lang.ref.WeakReference<MainActivity> stopped = new java.lang.ref.WeakReference<>(null);
    private boolean webPaused = false;

    private void pauseWeb() {
        if (webPaused || WirdMediaPlugin.active || getBridge() == null || getBridge().getWebView() == null) return;
        WebView wv = getBridge().getWebView();
        wv.onPause();
        wv.pauseTimers();
        webPaused = true;
    }

    private void resumeWeb() {
        if (!webPaused || getBridge() == null || getBridge().getWebView() == null) return;
        WebView wv = getBridge().getWebView();
        wv.resumeTimers();
        wv.onResume();
        webPaused = false;
    }

    /** الصوت خلص والتطبيق في الخلفية: نوقف الصفحة دلوقتي */
    static void mediaIdle() {
        MainActivity a = stopped.get();
        if (a != null) a.runOnUiThread(a::pauseWeb);
    }

    @Override
    public void onStop() {
        super.onStop();
        stopped = new java.lang.ref.WeakReference<>(this);
        pauseWeb();
    }

    @Override
    public void onStart() {
        super.onStart();
        stopped = new java.lang.ref.WeakReference<>(null);
        resumeWeb();
    }

    @Override
    public void onResume() {
        super.onResume();
        foreground = true;
        pushSystemTheme();
        /* شاومي وغيرها بيمسحوا الإشعار الثابت ومنبّهات التحديث لما التطبيق يتقفل من «التطبيقات الأخيرة»: نرجّعهم كل ما يتفتح */
        WidgetData.refreshAll(this);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        pushSystemTheme();
    }
}

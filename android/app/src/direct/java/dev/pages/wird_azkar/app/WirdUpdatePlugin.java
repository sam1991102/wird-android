package dev.pages.wird_azkar.app;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/** جسر التحديث للصفحة (web/ui/core/46-app-update.js). موجود في نسخة التحميل المباشر بس. */
@CapacitorPlugin(name = "WirdUpdate")
public class WirdUpdatePlugin extends Plugin {
    private static volatile WirdUpdatePlugin live;

    @Override
    public void load() { live = this; }

    @Override
    protected void handleOnStart() {
        AppUpdate.visible = true;
        AppUpdate.cancel(getContext());
        changed();
    }

    @Override
    protected void handleOnStop() {
        AppUpdate.visible = false;
        final Context app = getContext().getApplicationContext();
        new Thread(() -> AppUpdate.schedule(app, AppUpdate.AFTER_LEAVING), "wird-update").start();
    }

    @Override
    protected void handleOnDestroy() { if (live == this) live = null; }

    static void changed() {
        WirdUpdatePlugin p = live;
        if (p != null) p.notifyListeners("change", new JSObject());
    }

    /** بيانات آخر إصدار من ملف صغير جنب الـAPK. مش من GitHub API لأن حده ٦٠ طلب في الساعة لكل عنوان، وشبكات الموبايل بتشارك العنوان. */
    @PluginMethod
    public void latest(PluginCall call) {
        new Thread(() -> {
            HttpURLConnection h = null;
            try {
                h = (HttpURLConnection) new URL(AppUpdate.RELEASES + "latest/download/wird-update.json").openConnection();
                h.setConnectTimeout(10_000);
                h.setReadTimeout(10_000);
                h.setUseCaches(false);
                if (h.getResponseCode() != 200) { call.reject("HTTP " + h.getResponseCode()); return; }
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                try (InputStream in = h.getInputStream()) {
                    byte[] b = new byte[2048];
                    for (int n; (n = in.read(b)) > 0; ) {
                        out.write(b, 0, n);
                        if (out.size() > 8192) { call.reject("too large"); return; }
                    }
                }
                call.resolve(new JSObject(new String(out.toByteArray(), StandardCharsets.UTF_8)));
            } catch (java.io.IOException | org.json.JSONException | RuntimeException e) {
                call.reject("offline");
            } finally { if (h != null) h.disconnect(); }
        }, "wird-update").start();
    }

    @PluginMethod
    public void state(PluginCall call) { call.resolve(AppUpdate.state(getContext())); }

    @PluginMethod
    public void download(PluginCall call) {
        String tag = call.getString("tag", ""), sha = call.getString("sha256", "");
        long code = call.getData().optLong("code"), size = call.getData().optLong("size");
        // الرابط بيتبني هنا من رقم الإصدار بس، فالصفحة ما تقدرش تنزّل ملف من مكان تاني
        if (tag == null || !tag.matches("v\\d{1,4}-b" + code) || sha == null || !sha.matches("[0-9a-f]{64}")
                || code <= AppUpdate.installed(getContext()) || size < 1_000_000L || size > 1_000_000_000L) {
            call.reject("invalid");
            return;
        }
        try {
            AppUpdate.start(getContext(), tag, code, size, sha, Boolean.TRUE.equals(call.getBoolean("metered", false)));
            call.resolve(AppUpdate.state(getContext()));
        } catch (java.io.IOException | RuntimeException e) { // مدير التنزيلات مقفول على بعض الأجهزة
            AppUpdate.clean(getContext());
            call.reject("manager");
        }
    }

    @PluginMethod
    public void install(PluginCall call) {
        final Context app = getContext().getApplicationContext();
        new Thread(() -> {
            String no = AppUpdate.install(app, false);
            JSObject o = AppUpdate.state(app);
            o.put("refused", no == null ? "" : no);
            call.resolve(o);
        }, "wird-update").start();
    }

    /** صفحة «تثبيت التطبيقات غير المعروفة» لوِرد نفسه. مرة واحدة بس. */
    @PluginMethod
    public void allow(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 26) {
            try {
                getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName())));
            } catch (RuntimeException e) {
                try { getActivity().startActivity(new Intent(Settings.ACTION_SECURITY_SETTINGS)); }
                catch (RuntimeException none) { call.reject("settings"); return; }
            }
        }
        call.resolve();
    }
}

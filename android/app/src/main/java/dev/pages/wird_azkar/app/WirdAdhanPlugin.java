package dev.pages.wird_azkar.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;

import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import java.io.File;
import java.io.FileOutputStream;

/**
 * JS API (window.Capacitor.Plugins.WirdAdhan):
 *   schedule({events:[{id,t,kind:'adhan'|'alarm'|'notif',title,body,url,sound}]}) -> {armed}
 *   status() -> {notifications, exact, battery, alarmVolume}
 *   requestPermissions() / openExactSettings() / openBatterySettings() / openChannelSettings()
 *   test({kind,sound}) plays a sample now; stop() stops playback.
 */
@CapacitorPlugin(name = "WirdAdhan", permissions = {
    @Permission(alias = "notifications", strings = {Manifest.permission.POST_NOTIFICATIONS})
})
public class WirdAdhanPlugin extends Plugin {
    private static final long MAX_CUSTOM_SOUND = 15L * 1024 * 1024;
    private String customUpload;

    @Override
    public void load() {
        // Capacitor queues plugin calls on this same worker. Register before the
        // first status/test call without blocking Activity creation on Binder.
        Context app = getContext().getApplicationContext();
        execute(() -> {
            try {
                AdhanStore.ensureChannels(app);
            } catch (RuntimeException error) {
                android.util.Log.w("WirdAdhan", "Channel registration failed", error);
            } finally {
                AdhanStore.enqueue(app, true, null);
            }
        });
    }

    @PluginMethod
    public void customAdhanStatus(PluginCall call) {
        JSObject result = new JSObject();
        String id = AdhanStore.customSound(getContext()).isFile()
                ? AdhanStore.prefs(getContext()).getString("customSoundId", "") : "";
        result.put("id", id);
        call.resolve(result);
    }

    @PluginMethod
    public synchronized void saveCustomAdhanChunk(PluginCall call) {
        String id = call.getString("id", "");
        int offset = call.getInt("offset", -1);
        String encoded = call.getString("data", "");
        if (!id.matches("[a-zA-Z0-9_-]{1,80}") || offset < 0 || offset >= MAX_CUSTOM_SOUND
                || encoded.isEmpty() || encoded.length() > 350_000) {
            call.reject("Invalid custom audio chunk");
            return;
        }
        File active = AdhanStore.customSound(getContext());
        File staged = new File(active.getParentFile(), "custom-adhan.upload");
        try {
            byte[] bytes = android.util.Base64.decode(encoded, android.util.Base64.DEFAULT);
            if (offset + bytes.length > MAX_CUSTOM_SOUND || bytes.length == 0) throw new java.io.IOException("Audio size");
            if (offset == 0) customUpload = id;
            else if (!id.equals(customUpload) || staged.length() != offset) throw new java.io.IOException("Audio upload order");
            boolean complete = Boolean.TRUE.equals(call.getBoolean("complete", false));
            try (FileOutputStream out = new FileOutputStream(staged, offset > 0)) {
                out.write(bytes);
                if (complete) out.getFD().sync();
            }
            if (complete) {
                android.media.MediaMetadataRetriever reader = new android.media.MediaMetadataRetriever();
                try {
                    reader.setDataSource(staged.getAbsolutePath());
                    if (!"yes".equals(reader.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_HAS_AUDIO)))
                        throw new java.io.IOException("File has no audio");
                } finally {
                    reader.release();
                }
                if (!staged.renameTo(active)) throw new java.io.IOException("Audio file could not be saved");
                if (!AdhanStore.prefs(getContext()).edit().putString("customSoundId", id).commit())
                    throw new java.io.IOException("Audio identity could not be saved");
                customUpload = null;
            }
            call.resolve();
        } catch (Exception error) {
            if (id.equals(customUpload)) {
                staged.delete();
                customUpload = null;
            }
            call.reject("Could not save custom audio", error);
        }
    }

    @PluginMethod
    public synchronized void removeCustomAdhan(PluginCall call) {
        File file = AdhanStore.customSound(getContext());
        if (file.exists() && !file.delete()) {
            call.reject("Could not remove custom audio");
            return;
        }
        AdhanStore.prefs(getContext()).edit().remove("customSoundId").apply();
        call.resolve();
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        JSArray arr = call.getArray("events");
        final Context c = getContext();
        try {
            if (arr == null) { call.reject("Missing alarm schedule"); return; }
            JSONArray events = new JSONArray(arr.toString());
            int n = AdhanStore.replace(c, events);
            AdhanStore.prepareSounds(c, events);
            JSObject r = new JSObject();
            r.put("armed", n);
            r.put("prayers", new JSONArray(AdhanStore.exactPrayers(c)));
            r.put("alarms", new JSONArray(AdhanStore.exactTags(c, "alarm-")));
            r.put("exact", AdhanStore.canExact(c));
            call.resolve(r);
        } catch (Exception e) {
            call.reject("schedule failed: " + e.getMessage());
        }
    }

    @PluginMethod
    public void status(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        r.put("notifications", NotificationManagerCompat.from(c).areNotificationsEnabled());
        r.put("adhanChannel", adhanChannelEnabled(c));
        r.put("exact", AdhanStore.canExact(c));
        PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
        r.put("battery", pm != null && pm.isIgnoringBatteryOptimizations(c.getPackageName()));
        r.put("alarmMuted", AdhanService.isMuted(c));
        r.put("fullScreen", AdhanStore.canFullScreen(c));
        r.put("oem", Build.MANUFACTURER == null ? "" : Build.MANUFACTURER.toLowerCase(java.util.Locale.ROOT));
        r.put("autostart", needsAutostart());
        r.put("sdk", Build.VERSION.SDK_INT);
        try { r.put("version", c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName); } catch (Exception ignored) {}
        call.resolve(r);
    }

    private static boolean adhanChannelEnabled(Context c) {
        if (Build.VERSION.SDK_INT < 26) return true;
        NotificationManager manager = c.getSystemService(NotificationManager.class);
        NotificationChannel channel = manager.getNotificationChannel(AdhanStore.CH_ADHAN);
        return channel != null && channel.getImportance() != NotificationManager.IMPORTANCE_NONE;
    }

    /** أندرويد ١٤+: صفحة السماح بعرض منبّه الفجر على الشاشة كلها. */
    @PluginMethod
    public void openFullScreenSettings(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                Intent i = new Intent(android.provider.Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,
                        android.net.Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            }
        } catch (Exception ignored) {}
        call.resolve();
    }

    @PluginMethod
    public void requestPermissions(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(getContext(),
                Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissionForAlias("notifications", call, "notificationResult");
            return;
        }
        notificationResult(call);
    }

    @PermissionCallback
    private void notificationResult(PluginCall call) {
        JSObject result = new JSObject();
        result.put("notifications", NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
        call.resolve(result);
    }

    @PluginMethod
    public void openExactSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 31) {
            Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try { getContext().startActivity(i); }
            catch (RuntimeException error) { call.reject("no settings"); return; } // أجهزة من غير الصفحة دي
        }
        call.resolve();
    }

    /** صفحات «التشغيل التلقائي» عند الشركات اللي بتقفل التطبيقات في الخلفية.
     *  بنفتحها مباشرة بالترتيب من غير ما نستعلم عن تطبيقات الحماية (الاستعلام ده بيخلّي Play Protect يشكّ في التطبيق). */
    static final String[][] AUTOSTART = {
        {"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
        {"com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
        {"com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity"},
        {"com.oplus.safecenter", "com.oplus.safecenter.permission.startup.StartupAppListActivity"},
        {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
        {"com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"},
        {"com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
        {"com.huawei.systemmanager", "com.huawei.systemmanager.optimize.process.ProtectActivity"},
        {"com.hihonor.systemmanager", "com.hihonor.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
        {"com.letv.android.letvsafe", "com.letv.android.letvsafe.AutobootManageActivity"},
        {"com.asus.mobilemanager", "com.asus.mobilemanager.autostart.AutoStartActivity"}};

    /** الشركات اللي عندها «تشغيل تلقائي» لازم يتفعّل عشان الأذان مايتقفلش. */
    static boolean needsAutostart() {
        String m = Build.MANUFACTURER == null ? "" : Build.MANUFACTURER.toLowerCase(java.util.Locale.ROOT);
        return m.matches(".*(xiaomi|redmi|poco|oppo|realme|oneplus|vivo|iqoo|huawei|honor|letv|asus).*");
    }

    @PluginMethod
    public void openAutostart(PluginCall call) {
        Context c = getContext();
        for (String[] t : AUTOSTART) {
            try {
                c.startActivity(new Intent().setComponent(new android.content.ComponentName(t[0], t[1])).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                call.resolve();
                return;
            } catch (Exception ignored) {}
        }
        try { c.startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + c.getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); call.resolve(); }
        catch (Exception x) { call.reject("no settings"); }
    }

    @PluginMethod
    public void openBatterySettings(PluginCall call) {
        try { // من غير الإذن المقيَّد في سياسة Google Play:
              // أندرويد ١٢+: صفحة «معلومات التطبيق» لوِرد نفسه (البطارية ← غير مقيّد) بدل قايمة فيها كل التطبيقات
              // الأقدم: قايمة «تحسين البطارية» يختار منها وِرد
            Intent i = Build.VERSION.SDK_INT >= 31
                    ? new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()))
                    : new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Exception e) {
            try {
                Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            } catch (Exception ignored) {}
        }
        call.resolve();
    }

    @PluginMethod
    public void openChannelSettings(PluginCall call) {
        Context c = getContext();
        Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + c.getPackageName()));
        if (Build.VERSION.SDK_INT >= 26) {
            boolean adhan = Boolean.TRUE.equals(call.getBoolean("adhan", false));
            i.setAction(adhan ? Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS : Settings.ACTION_APP_NOTIFICATION_SETTINGS);
            i.setData(null);
            i.putExtra(Settings.EXTRA_APP_PACKAGE, c.getPackageName());
            if (adhan) i.putExtra(Settings.EXTRA_CHANNEL_ID, AdhanStore.CH_ADHAN);
        }
        try {
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not open notification settings", e);
        }
    }

    @PluginMethod
    public void testNotification(PluginCall call) {
        Context c = getContext();
        NotificationManagerCompat manager = NotificationManagerCompat.from(c);
        if (!manager.areNotificationsEnabled() || !adhanChannelEnabled(c)) {
            call.reject("Adhan notifications are disabled");
            return;
        }
        try {
            manager.notify("adhan-test", 1, new NotificationCompat.Builder(c, AdhanStore.CH_ADHAN)
                    .setSmallIcon(R.drawable.ic_stat_wird)
                    .setContentTitle("إشعار أذان تجريبي")
                    .setContentText("تجربة ظهور إشعار الأذان على جهازك")
                    .setCategory(NotificationCompat.CATEGORY_REMINDER)
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setSilent(true)
                    .setTimeoutAfter(30_000)
                    .build());
            call.resolve();
        } catch (SecurityException e) {
            call.reject("Adhan notifications are disabled", e);
        }
    }

    @PluginMethod
    public void test(PluginCall call) {
        try {
            org.json.JSONObject ev = new org.json.JSONObject();
            ev.put("kind", call.getString("kind", "adhan"));
            ev.put("title", "تجربة الأذان");
            ev.put("body", "هكذا سيعمل التنبيه في وقت الصلاة");
            ev.put("sound", call.getString("sound", ""));
            Intent svc = new Intent(getContext(), AdhanService.class);
            svc.putExtra("ev", ev.toString());
            if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(svc); else getContext().startService(svc);
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void keepAwake(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Intent svc = new Intent(getContext(), AdhanService.class).setAction(AdhanService.ACT_STOP);
        // التطبيق في الخلفية ومفيش أذان شغّال: أندرويد بيرفض الأمر، ومفيش حاجة تتوقف أصلًا
        try { getContext().startService(svc); }
        catch (IllegalStateException ignored) {}
        call.resolve();
    }

    /** The on-screen snooze. Uses the same system alarm as the notification action:
     *  a page timer stops once the screen locks or the app is closed. snooze({minutes}) → {armed} */
    @PluginMethod
    public void snooze(PluginCall call) {
        try {
            org.json.JSONObject ev = new org.json.JSONObject();
            ev.put("kind", "alarm");
            ev.put("tag", "alarm-snooze");
            ev.put("title", "⏰ منبّه الفجر");
            ev.put("body", "انتهت الغفوة — قم لصلاة الفجر");
            ev.put("url", "/?alarm=1#prayer");
            ev.put("sound", "");
            int minutes = Math.max(1, Math.min(30, call.getInt("minutes", 10)));
            JSObject r = new JSObject();
            r.put("armed", AdhanStore.snooze(getContext(), ev, minutes));
            call.resolve(r);
        } catch (org.json.JSONException e) {
            call.reject("snooze failed", e);
        }
    }

    /** One monotonic flag, independent of the WebView profile. No permissions or settings. */
    @PluginMethod
    public void setupState(PluginCall call) {
        android.content.SharedPreferences prefs =
                getContext().getSharedPreferences("wird_setup", Context.MODE_PRIVATE);
        boolean completed = prefs.getBoolean("completed", false);
        if (!completed && Boolean.TRUE.equals(call.getBoolean("complete", false))) {
            if (!prefs.edit().putBoolean("completed", true).commit()) {
                call.reject("Could not persist setup completion");
                return;
            }
            completed = true;
        }
        JSObject result = new JSObject();
        result.put("completed", completed);
        call.resolve(result);
    }

    /** مرآة لمفاتيح الويب التي تحتاجها الويدجت: setData({key, value}) أو setData({items:{k:v}}) */
    @PluginMethod
    public void setData(PluginCall call) {
        Context c = getContext();
        boolean changed = false;
        try {
            com.getcapacitor.JSObject items = call.getObject("items");
            if (items != null) {
                java.util.Iterator<String> it = items.keys();
                while (it.hasNext()) { String k = it.next(); changed |= WidgetData.store(c, k, items.isNull(k) ? null : items.getString(k)); }
            } else {
                String k = call.getString("key");
                if (k != null) changed = WidgetData.store(c, k, call.getString("value"));
            }
        } catch (Exception ignored) {}
        if (changed) WidgetData.refreshAll(c);
        call.resolve();
    }

    /** ضغطات «قلتها» و«+١٠» على إشعار ذكر الساعة من آخر مرة: dhikrTaps() → {date:"yyyy-MM-dd", n} وبيصفّرها */
    @PluginMethod
    public void dhikrTaps(PluginCall call) {
        JSObject r = new JSObject();
        String[] t = WNotify.takeTaps(getContext());
        r.put("date", t[0]);
        r.put("n", Integer.parseInt(t[1]));
        call.resolve(r);
    }

    /** الإشعار الثابت للصلاة القادمة: setOngoing({on:true|false}) → {on} */
    @PluginMethod
    public void setOngoing(PluginCall call) {
        Boolean v = call.getBoolean("on");
        if (v != null) OngoingNote.set(getContext(), v);
        JSObject r = new JSObject();
        r.put("on", OngoingNote.on(getContext()));
        call.resolve(r);
    }

    /** مشاركة صور/نص عبر قائمة المشاركة في أندرويد:
     *  share({files:[{name,mime,data(base64)}], text, title}) */
    @PluginMethod
    public void share(PluginCall call) {
        try {
            Context c = getContext();
            JSArray files = call.getArray("files", new JSArray());
            String text = call.getString("text", "");
            String title = call.getString("title", "");
            java.util.ArrayList<Uri> uris = new java.util.ArrayList<>();
            String mime = "text/plain";
            java.io.File dir = new java.io.File(c.getCacheDir(), "share");
            dir.mkdirs();
            for (int i = 0; i < files.length(); i++) {
                org.json.JSONObject f = files.getJSONObject(i);
                String name = f.optString("name", "wird-" + i + ".png").replaceAll("[^A-Za-z0-9._-]", "_");
                byte[] b = android.util.Base64.decode(f.optString("data", ""), android.util.Base64.DEFAULT);
                java.io.File out = new java.io.File(dir, name);
                try (java.io.FileOutputStream fo = new java.io.FileOutputStream(out)) { fo.write(b); }
                uris.add(androidx.core.content.FileProvider.getUriForFile(c, c.getPackageName() + ".fileprovider", out));
                mime = f.optString("mime", "image/png");
            }
            Intent it;
            if (uris.size() > 1) {
                it = new Intent(Intent.ACTION_SEND_MULTIPLE);
                it.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris);
            } else {
                it = new Intent(Intent.ACTION_SEND);
                if (uris.size() == 1) it.putExtra(Intent.EXTRA_STREAM, uris.get(0));
            }
            it.setType(uris.isEmpty() ? "text/plain" : mime);
            if (text != null && !text.isEmpty()) it.putExtra(Intent.EXTRA_TEXT, text);
            if (title != null && !title.isEmpty()) it.putExtra(Intent.EXTRA_SUBJECT, title);
            it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent ch = Intent.createChooser(it, title == null || title.isEmpty() ? "مشاركة" : title);
            ch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            c.startActivity(ch);
            call.resolve();
        } catch (Exception e) {
            call.reject("share failed: " + e.getMessage());
        }
    }

    /** احترام الوضع الصامت: setRespectSilent({on}) → {on}. */
    @PluginMethod
    public void setRespectSilent(PluginCall call) {
        Boolean v = call.getBoolean("on");
        if (v != null) AdhanStore.setRespectSilent(getContext(), v);
        JSObject r = new JSObject();
        r.put("on", AdhanStore.respectSilent(getContext()));
        call.resolve(r);
    }
}

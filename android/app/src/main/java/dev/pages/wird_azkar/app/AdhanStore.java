package dev.pages.wird_azkar.app;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/** Stores the schedule sent by the web app and arms it in AlarmManager. */
public final class AdhanStore {
    static final String PREFS = "wird_adhan";
    static final String KEY_EVENTS = "events";
    static final String CH_ADHAN = "wird_adhan_v1";
    static final String CH_ALARM = "wird_alarm_v1";

    /** مفتاح عشوائي ثابت للجهاز: بيتحط في Intent المنبّه، وMainActivity ما تظهرش فوق شاشة القفل غير لو المفتاح مطابق
     *  (عشان أي تطبيق تاني ما يقدرش يفتح وِرد فوق القفل). */
    private static final Object KEY_LOCK = new Object();
    static String alarmKey(android.content.Context c) {
      synchronized (KEY_LOCK) {
        android.content.SharedPreferences p = (Build.VERSION.SDK_INT >= 24 ? c.createDeviceProtectedStorageContext() : c)
                .getSharedPreferences("wird_sec", android.content.Context.MODE_PRIVATE);
        String k = p.getString("alarm_key", null);
        if (k == null) {
            byte[] b = new byte[16];
            new java.security.SecureRandom().nextBytes(b);
            k = android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP | android.util.Base64.URL_SAFE);
            p.edit().putString("alarm_key", k).apply();
        }
        return k;
      }
    }
    static final String CH_GENERAL = "wird_general_v2";
    static final String CH_PLAYING = "wird_playing_v1";
    /** ذكر الساعة: قناة بتنزل من فوق (من غير صوت، اهتزاز قصير) وقناة هادية لو المستخدم اختار كده */
    static final String CH_DHIKR = "wird_dhikr_v1";
    static final String CH_DHIKR_QUIET = "wird_dhikr_quiet_v1";
    static final String BASE = "https://wird-azkar.pages.dev";
    static final String CUSTOM_SOUND = "/__wird_custom_adhan";

    private AdhanStore() {}

    private static volatile boolean dpReady = false;

    /** جدول الأذان في التخزين المتاح قبل فتح القفل (Direct Boot)، علشان الأذان يرجع بعد إعادة التشغيل
     *  حتى لو محدش فتح قفل الموبايل. أول مرة بننقل الملف القديم ليه. */
    static SharedPreferences prefs(Context c) {
        if (Build.VERSION.SDK_INT < 24) return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        Context dp = c.createDeviceProtectedStorageContext();
        if (!dpReady) synchronized (KEY_LOCK) {
            if (dpReady) return dp.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            try {
                SharedPreferences d = dp.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
                if (!d.getBoolean("dp_v", false)) {
                    if (!c.getSystemService(android.os.UserManager.class).isUserUnlocked()) return d;
                    if (!d.contains(KEY_EVENTS) && !dp.moveSharedPreferencesFrom(c, PREFS)) return d;
                    dp.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean("dp_v", true).apply();
                }
                dpReady = true;
            } catch (Exception ignored) { /* لسه مقفول: نجرّب تاني المرة الجاية */ }
        }
        return dp.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static volatile boolean channelsReady;

    static void ensureChannels(Context c) {
        if (Build.VERSION.SDK_INT < 26 || channelsReady) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        AudioAttributes aa = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();

        NotificationChannel adhan = new NotificationChannel(CH_ADHAN, "الأذان", NotificationManager.IMPORTANCE_HIGH);
        adhan.setDescription("تنبيه دخول وقت الصلاة مع صوت الأذان");
        adhan.setSound(null, null); // the adhan itself is played by AdhanService
        adhan.enableVibration(true);
        adhan.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);

        NotificationChannel alarm = new NotificationChannel(CH_ALARM, "منبه الفجر", NotificationManager.IMPORTANCE_HIGH);
        alarm.setDescription("منبه يرنّ حتى توقفه");
        alarm.setSound(null, null);
        alarm.enableVibration(true);
        alarm.setBypassDnd(true);
        alarm.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);

        NotificationChannel general = new NotificationChannel(CH_GENERAL, "الأذكار والتذكيرات", NotificationManager.IMPORTANCE_HIGH);
        general.setDescription("أذكار الصباح والمساء والتذكيرات");
        general.setSound(android.provider.Settings.System.DEFAULT_NOTIFICATION_URI, aa);

        NotificationChannel playing = new NotificationChannel(CH_PLAYING, "تشغيل الأذان", NotificationManager.IMPORTANCE_LOW);
        playing.setSound(null, null);

        nm.createNotificationChannel(adhan);
        nm.createNotificationChannel(alarm);
        nm.createNotificationChannel(general);
        try { nm.deleteNotificationChannel("wird_general_v1"); } catch (Exception ignored) {}
        nm.createNotificationChannel(playing);

        NotificationChannel dhikr = new NotificationChannel(CH_DHIKR, "ذكر الساعة", NotificationManager.IMPORTANCE_HIGH);
        dhikr.setDescription("ذكر قصير بيظهر فوق الشاشة كل فترة");
        dhikr.setSound(null, null);
        dhikr.enableVibration(true);
        dhikr.setVibrationPattern(new long[]{0, 40});
        dhikr.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(dhikr);

        NotificationChannel dhikrQuiet = new NotificationChannel(CH_DHIKR_QUIET, "ذكر الساعة (هادي)", NotificationManager.IMPORTANCE_LOW);
        dhikrQuiet.setDescription("ذكر قصير في الإشعارات من غير ما يظهر فوق الشاشة");
        dhikrQuiet.setSound(null, null);
        nm.createNotificationChannel(dhikrQuiet);
        channelsReady = true;
    }

    private static long nextCheck;
    private static final java.util.concurrent.ExecutorService maintenance =
            java.util.concurrent.Executors.newSingleThreadExecutor(task -> new Thread(task, "wird-rearm"));

    static void enqueue(Context context, boolean force, Runnable finished) {
        Context app = context.getApplicationContext();
        maintenance.execute(() -> {
            try { maintain(app, force); }
            catch (RuntimeException error) { android.util.Log.w("WirdAdhan", "Schedule maintenance failed", error); }
            finally { if (finished != null) finished.run(); }
        });
    }

    static synchronized int replace(Context c, JSONArray events) {
        nextCheck = 0;
        return reconcile(c, events, false);
    }

    /**
     * صلوات الأذان التي ثُبّت لها تنبيه بموعد دقيق فعلًا: من الجدول المحفوظ والمعرّفات المثبّتة،
     * وبشرط أن آخر تثبيت اكتمل دقيقًا. أي حالة غير مؤكدة ترجع مجموعة فارغة بدل ادعاء الجدولة.
     */
    static synchronized java.util.Set<String> exactPrayers(Context c) {
        return exactTags(c, "adhan-");
    }

    static synchronized java.util.Set<String> exactTags(Context c, String prefix) {
        java.util.Set<String> prayers = new java.util.HashSet<>();
        SharedPreferences p = prefs(c);
        if (!canExact(c) || !p.getBoolean("armedExact", false)) return prayers;
        try {
            JSONArray armed = new JSONArray(p.getString("armed", "[]"));
            java.util.Set<Integer> ids = new java.util.HashSet<>();
            for (int i = 0; i < armed.length(); i++) ids.add(armed.optInt(i));
            JSONArray events = load(c);
            for (int i = 0; i < events.length(); i++) {
                JSONObject event = events.optJSONObject(i);
                if (event == null || !ids.contains(event.optInt("id"))) continue;
                String tag = event.optString("tag");
                if (tag.startsWith(prefix)) prayers.add(tag.substring(prefix.length()));
            }
        } catch (org.json.JSONException | IllegalStateException unreadable) {
            android.util.Log.w("WirdAdhan", "Exact prayer report unavailable", unreadable);
            prayers.clear();
        }
        return prayers;
    }

    private static JSONArray load(Context c) {
        try {
            return new JSONArray(prefs(c).getString(KEY_EVENTS, "[]"));
        } catch (org.json.JSONException invalid) {
            // Do not interpret a corrupt record as a request to disable notifications.
            throw new IllegalStateException("Unreadable alarm schedule", invalid);
        }
    }

    /** أندرويد ١٤+ ممكن يقفل «ملء الشاشة» للتطبيقات غير المنبّهات؛ قبل كده مسموح دايمًا. */
    static boolean canFullScreen(Context c) {
        if (Build.VERSION.SDK_INT < 34) return true;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        return nm == null || nm.canUseFullScreenIntent();
    }

    static boolean canExact(Context c) {
        if (Build.VERSION.SDK_INT < 31) return true;
        AlarmManager am = c.getSystemService(AlarmManager.class);
        return am.canScheduleExactAlarms();
    }

    private static PendingIntent fireIntent(Context c, int reqCode, JSONObject ev) {
        Intent i = new Intent(c, AdhanReceiver.class);
        i.setAction("dev.pages.wird_azkar.app.FIRE");
        if (ev != null) i.putExtra("ev", ev.toString());
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(c, reqCode, i, flags);
    }

    // Replacing a matching PendingIntent updates the system alarm in place.
    // Never cancel the entire schedule before installing the new one.
    private static int reconcile(Context c, JSONArray events, boolean force) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        SharedPreferences p = prefs(c);
        boolean exact = canExact(c);
        JSONArray old;
        try { old = new JSONArray(p.getString("armed", "[]")); }
        catch (org.json.JSONException invalid) { old = new JSONArray(); force = true; }
        if (p.contains("pendingCancel")) {
            force = true;
            try {
                JSONArray pending = new JSONArray(p.getString("pendingCancel", "[]"));
                for (int i = 0; i < pending.length(); i++) old.put(pending.optInt(i));
            } catch (org.json.JSONException invalid) {
                android.util.Log.w("WirdAdhan", "Invalid pending alarm ids", invalid);
            }
        }
        JSONArray previous;
        try { previous = load(c); }
        catch (IllegalStateException invalid) {
            // A validated replacement from the app can repair a corrupt record.
            previous = new JSONArray();
            force = true;
        }
        AlarmPlan plan = new AlarmPlan(events, previous, old, System.currentTimeMillis(),
                force || !p.contains("armedExact") || p.getBoolean("armedExact", false) != exact);
        String raw = events.toString();
        if (!raw.equals(p.getString(KEY_EVENTS, "[]"))) {
            // Persist intent before changing OS state. A restart always forces a rebuild.
            if (!p.edit().putString(KEY_EVENTS, raw).remove("armedExact").commit())
                throw new IllegalStateException("Schedule could not be saved");
        }
        boolean retry = false;
        JSONArray pendingCancel = new JSONArray();
        for (int id : plan.cancel) {
            try {
                Intent i = new Intent(c, AdhanReceiver.class).setAction("dev.pages.wird_azkar.app.FIRE");
                PendingIntent oldIntent = PendingIntent.getBroadcast(c, id, i,
                        PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
                if (oldIntent != null) { am.cancel(oldIntent); oldIntent.cancel(); }
            } catch (RuntimeException failure) {
                pendingCancel.put(id);
                android.util.Log.w("WirdAdhan", "Could not cancel old alarm", failure);
                retry = true;
            }
        }
        JSONArray armed = plan.retained;
        for (JSONObject event : plan.install) {
            int id = event.optInt("id");
            try {
                boolean precise = setAlarm(c, am, event, id, exact);
                if (exact && !precise) retry = true;
                armed.put(id);
            } catch (RuntimeException failure) {
                pendingCancel.put(id);
                android.util.Log.w("WirdAdhan", "Alarm installation failed", failure);
                retry = true;
            }
        }
        SharedPreferences.Editor editor = p.edit().putString("armed", armed.toString());
        if (pendingCancel.length() > 0) editor.putString("pendingCancel", pendingCancel.toString());
        else editor.remove("pendingCancel");
        if (retry) editor.remove("armedExact"); else editor.putBoolean("armedExact", exact);
        editor.apply();
        ExactPermission.update(c, events, canExact(c));
        if (pendingCancel.length() > 0) throw new IllegalStateException("Schedule incomplete. Retry required");
        return armed.length();
    }

    private static boolean setAlarm(Context c, AlarmManager am, JSONObject event, int id, boolean exact) {
        long at = event.optLong("t");
        PendingIntent pi = fireIntent(c, id, event);
        if (exact) try {
            if (AlarmPlan.audible(event)) {
                Intent open = new Intent(c, MainActivity.class);
                PendingIntent show = PendingIntent.getActivity(c, 7, open, PendingIntent.FLAG_IMMUTABLE);
                am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), pi);
            } else am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            return true;
        } catch (SecurityException revoked) {
            // Permission can change between checking it and calling AlarmManager.
        }
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        return false;
    }

    static void snooze(Context c, JSONObject ev, int minutes) {
        try {
            JSONObject copy = new JSONObject(ev.toString());
            copy.put("t", System.currentTimeMillis() + minutes * 60_000L);
            SharedPreferences p = prefs(c);
            int n = (p.getInt("snooze_n", 0) + 1) % 90000;
            p.edit().putInt("snooze_n", n).apply();
            copy.put("id", 900000 + n);
            AlarmManager am = c.getSystemService(AlarmManager.class);
            setAlarm(c, am, copy, copy.getInt("id"), canExact(c));
        } catch (Exception e) { android.util.Log.w("WirdAdhan", "Snooze failed", e); }
    }

    // ---------- sound files ----------


    // Match both origin and catalog version. The #t fragment affects playback only.
    static String assetForSound(String sound) {
        String url = absolute(sound);
        String prefix = BASE + "/media/a/";
        if (!url.startsWith(prefix)) return null;
        java.util.regex.Matcher m = java.util.regex.Pattern
                .compile("([0-9]+)[.]mp3[?]v=([0-9]+)").matcher(url.substring(prefix.length()));
        return m.matches() ? "adhan/" + m.group(1) + "-" + m.group(2) + ".mp3" : null;
    }

    static android.content.res.AssetFileDescriptor openSound(Context c, String sound) {
        String path = assetForSound(sound);
        if (path == null) return null;
        try {
            return c.getAssets().openFd(path);
        } catch (java.io.IOException missing) {
            return null; // Later catalog versions still use the download cache.
        }
    }

    static File soundFile(Context c, String url) {
        if (url == null || url.isEmpty()) return null;
        if ((BASE + CUSTOM_SOUND).equals(url)) return customSound(c);
        File dir = new File(c.getFilesDir(), "adhan");
        if (!dir.exists()) dir.mkdirs();
        return new File(dir, sha1(url) + ".mp3");
    }

    static File customSound(Context c) {
        Context storage = Build.VERSION.SDK_INT >= 24 ? c.createDeviceProtectedStorageContext() : c;
        return new File(storage.getFilesDir(), "custom-adhan.audio");
    }

    // Only the most recent waiting schedule matters. One writer per .part file.
    private static final java.util.concurrent.ThreadPoolExecutor downloads =
            new java.util.concurrent.ThreadPoolExecutor(0, 1, 30, java.util.concurrent.TimeUnit.SECONDS,
                    new java.util.concurrent.ArrayBlockingQueue<>(1),
                    task -> new Thread(task, "wird-sounds"), new java.util.concurrent.ThreadPoolExecutor.DiscardOldestPolicy());

    static void prepareSounds(Context context, JSONArray events) {
        Context app = context.getApplicationContext();
        downloads.execute(() -> cacheSounds(app, events));
    }

    /** Downloads every distinct sound used by the schedule (runs on a background thread). */
    private static void cacheSounds(Context c, JSONArray events) {
        java.util.HashSet<String> seen = new java.util.HashSet<>();
        for (int k = 0; k < events.length(); k++) {
            JSONObject ev = events.optJSONObject(k);
            if (ev == null) continue;
            String s = ev.optString("sound", "");
            if (s.isEmpty() || (BASE + CUSTOM_SOUND).equals(absolute(s)) || !seen.add(absolute(s))) continue;
            try (android.content.res.AssetFileDescriptor fd = openSound(c, s)) {
                if (fd != null) continue;
            } catch (java.io.IOException ignored) { /* fall through to cache */ }
            File f = soundFile(c, absolute(s));
            if (f != null && f.exists() && f.length() > 10_000) continue;
            download(absolute(s), f);
        }
    }

    static String absolute(String s) {
        if (s == null || s.isEmpty()) return s;
        int h = s.indexOf('#'); if (h >= 0) s = s.substring(0, h);
        if (s.startsWith("http")) return s;
        return BASE + (s.startsWith("/") ? s : "/" + s);
    }

    private static void download(String url, File out) {
        HttpURLConnection con = null;
        try {
            con = (HttpURLConnection) new URL(url).openConnection();
            con.setConnectTimeout(20000);
            con.setReadTimeout(60000);
            con.setInstanceFollowRedirects(true);
            if (con.getResponseCode() / 100 != 2) return;
            File tmp = new File(out.getPath() + ".part");
            try (InputStream in = con.getInputStream(); FileOutputStream fo = new FileOutputStream(tmp)) {
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) fo.write(buf, 0, n);
            }
            if (tmp.length() > 10_000) tmp.renameTo(out); else tmp.delete();
        } catch (Exception ignored) {
        } finally {
            if (con != null) con.disconnect();
        }
    }

    private static String sha1(String s) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-1");
            byte[] d = md.digest(s.getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder();
            for (byte b : d) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            return Integer.toHexString(s.hashCode());
        }
    }

    /* ---------- تجديد ذاتي: الأذان يستمر حتى لو لم يُفتح التطبيق ---------- */
    private static long dayNum(long t, java.util.TimeZone tz) { return (long) Math.floor((t + tz.getOffset(t)) / 86400000.0); }

    // Called on a worker thread. A boot or time change invalidates system state.
    // Normal notifications only inspect the rolling window every few hours.
    static synchronized void maintain(Context c, boolean force) {
        long now = System.currentTimeMillis();
        SharedPreferences saved = prefs(c);
        if (saved.contains("armedExact") && saved.getBoolean("armedExact", false) != canExact(c))
            force = true;
        if (!force && now < nextCheck && nextCheck - now <= 6 * 3600000L
                && prefs(c).contains("armedExact")) return;
        JSONArray events = load(c);
        boolean changed = false;
        if (Build.VERSION.SDK_INT < 24 || c.getSystemService(android.os.UserManager.class).isUserUnlocked()) {
            try {
                JSONObject prayer = WidgetData.prayer(c);
                changed = ReminderSchedule.extend(events, prayer, now);
                if (changed) {
                    java.util.TimeZone tz = java.util.TimeZone.getTimeZone(prayer.optString("tz", "Asia/Riyadh"));
                    long today = dayNum(now, tz);
                    JSONArray kept = new JSONArray();
                    for (int i = 0; i < events.length(); i++) {
                        JSONObject e = events.optJSONObject(i);
                        if (e != null && dayNum(e.optLong("t"), tz) >= today - 8) kept.put(e);
                    }
                    events = kept;
                }
            } catch (Exception failure) {
                android.util.Log.w("WirdAdhan", "Could not extend reminders", failure);
                events = load(c);
                changed = false;
            }
        }
        if (force || changed || events.length() >= AlarmPlan.LIMIT || !prefs(c).contains("armedExact"))
            reconcile(c, events, force);
        nextCheck = now + 6 * 3600000L;
    }

    static boolean respectSilent(Context c) { return prefs(c).getBoolean("respectSilent", false); }
    static void setRespectSilent(Context c, boolean v) { prefs(c).edit().putBoolean("respectSilent", v).apply(); }
    static boolean phoneSilent(Context c) {
        try {
            android.media.AudioManager am = (android.media.AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            return am.getRingerMode() != android.media.AudioManager.RINGER_MODE_NORMAL;
        } catch (Exception e) { return false; }
    }
}

package dev.pages.wird_azkar.app;

import android.app.ActivityManager;
import android.app.DownloadManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.media.AudioManager;
import android.net.ConnectivityManager;
import android.net.Uri;
import android.os.Build;
import android.util.Log;

import androidx.core.app.NotificationCompat;

import com.getcapacitor.JSObject;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * تحديث نسخة التحميل المباشر من جوه التطبيق: مدير التنزيلات بتاع أندرويد بينزّل الـAPK في الخلفية،
 * وبعد مراجعة بصمته بيتسلّم لمثبّت النظام. أندرويد نفسه بيرفض أي ملف مش بنفس توقيع وِرد أو أقدم من المتثبّت.
 */
final class AppUpdate {
    private static final String TAG = "WirdUpdate";
    static final String RELEASES = "https://github.com/sam1991102/wird-android/releases/";
    static final String ACT_STATUS = "dev.pages.wird_azkar.app.UPDATE_STATUS";
    static final String EXTRA_SILENT = "silent";
    private static final int JOB = 7301;
    private static final int NOTE = 7302;
    private static final long MIN = 60_000L;
    /** بعد الخروج من التطبيق بكام دقيقة نثبّت: عشان الخروج السريع (صفحة إعدادات أو اختيار ملف) ما يقفلوش */
    static final long AFTER_LEAVING = 3 * MIN;

    /** شاشة التطبيق ظاهرة دلوقتي */
    static volatile boolean visible;
    private static final AtomicBoolean busy = new AtomicBoolean();

    private AppUpdate() {}

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("wird_update", Context.MODE_PRIVATE); }

    static long installed(Context c) {
        try {
            PackageInfo p = c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
            return androidx.core.content.pm.PackageInfoCompat.getLongVersionCode(p);
        } catch (PackageManager.NameNotFoundException e) { return Long.MAX_VALUE; }
    }

    static boolean allowed(Context c) {
        return Build.VERSION.SDK_INT < 26 || c.getPackageManager().canRequestPackageInstalls();
    }

    private static File file(Context c) {
        File dir = c.getExternalFilesDir("update");
        return dir == null ? null : new File(dir, "wird-" + prefs(c).getLong("code", 0) + ".apk");
    }

    static synchronized void start(Context c, String tag, long code, long size, String sha, boolean metered) throws IOException {
        SharedPreferences p = prefs(c);
        boolean same = p.getLong("code", 0) == code && sha.equals(p.getString("sha", ""));
        String phase = state(c).getString("phase", "idle");
        if (same && ("ready".equals(phase) || "installing".equals(phase))) return;
        if (same && ("downloading".equals(phase) || "waiting".equals(phase)) && (!metered || p.getBoolean("metered", false))) return;
        clean(c);
        File dir = c.getExternalFilesDir("update");
        if (dir == null) throw new IOException("storage");
        p.edit().putLong("code", code).putLong("size", size).putString("sha", sha).putBoolean("metered", metered).apply();
        // الملف نفسه، ونسخة المثبّت منه، ومساحة للنظام
        if (dir.getUsableSpace() < size * 5 / 2) { p.edit().putString("error", "space").apply(); return; }
        DownloadManager.Request r = new DownloadManager.Request(Uri.parse(RELEASES + "download/" + tag + "/wird.apk"))
                .setTitle("تحديث وِرد")
                .setMimeType("application/vnd.android.package-archive")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE)
                .setAllowedOverMetered(metered)
                .setAllowedOverRoaming(false)
                .setDestinationInExternalFilesDir(c, "update", "wird-" + code + ".apk");
        p.edit().putLong("id", manager(c).enqueue(r)).apply();
    }

    private static DownloadManager manager(Context c) { return (DownloadManager) c.getSystemService(Context.DOWNLOAD_SERVICE); }

    /** يمسح الملفات والتنزيلات القديمة وكل حاجة متسجّلة عن التحديث. */
    static synchronized void clean(Context c) {
        long id = prefs(c).getLong("id", -1);
        if (id >= 0) try { manager(c).remove(id); } catch (RuntimeException ignored) {}
        File dir = c.getExternalFilesDir("update");
        File[] old = dir == null ? null : dir.listFiles();
        if (old != null) for (File f : old) if (!f.delete()) Log.w(TAG, "could not delete an old update file");
        prefs(c).edit().clear().apply();
        cancel(c);
    }

    /** المرحلة: idle | waiting | downloading | ready | installing | failed */
    static synchronized JSObject state(Context c) {
        SharedPreferences p = prefs(c);
        long target = p.getLong("code", 0), size = p.getLong("size", 0), id = p.getLong("id", -1), done = 0;
        String phase = "idle", error = p.getString("error", "");
        if (target > 0 && target <= installed(c)) { clean(c); target = 0; error = ""; }
        else if (target > 0) {
            File f = file(c);
            if (id >= 0) {
                try (Cursor q = manager(c).query(new DownloadManager.Query().setFilterById(id))) {
                    if (q != null && q.moveToFirst()) {
                        int st = q.getInt(q.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                        int why = q.getInt(q.getColumnIndexOrThrow(DownloadManager.COLUMN_REASON));
                        done = q.getLong(q.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                        if (st == DownloadManager.STATUS_SUCCESSFUL) phase = "ready";
                        else if (st == DownloadManager.STATUS_FAILED) {
                            phase = "failed";
                            error = why == DownloadManager.ERROR_INSUFFICIENT_SPACE ? "space" : "download";
                        } else phase = st == DownloadManager.STATUS_PAUSED ? "waiting" : "downloading";
                    }
                } catch (RuntimeException e) { Log.w(TAG, "download query failed", e); }
            } else if (f != null && f.exists()) phase = "ready";
            if ("ready".equals(phase) && (f == null || f.length() != size)) { phase = "failed"; error = "corrupt"; }
            else if ("idle".equals(phase) && !error.isEmpty()) phase = "failed";
            if ("ready".equals(phase) && busy.get()) phase = "installing";
        }
        JSObject o = new JSObject();
        o.put("phase", phase);
        o.put("target", target);
        o.put("error", error);
        o.put("pct", size > 0 ? Math.min(100, Math.max(0, done) * 100 / size) : 0);
        o.put("allowed", allowed(c));
        // أندرويد ١٢ وأحدث بيسمح للتطبيق يحدّث نفسه من غير نافذة تأكيد. لو الجهاز رفض مرة بنرجع للزرار
        o.put("silent", Build.VERSION.SDK_INT >= 31 && p.getLong("blocked", 0) != target);
        ConnectivityManager cm = (ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
        o.put("metered", cm == null || cm.isActiveNetworkMetered());
        return o;
    }

    static boolean silentReady(Context c) {
        JSObject s = state(c);
        return "ready".equals(s.getString("phase")) && s.optBoolean("allowed") && s.optBoolean("silent");
    }

    // ── التثبيت لوحده بعد الخروج من التطبيق

    static void schedule(Context c, long delay) {
        if (Build.VERSION.SDK_INT < 31 || !silentReady(c)) return;
        JobScheduler js = c.getSystemService(JobScheduler.class);
        synchronized (AppUpdate.class) {
            if (visible) return;
            js.schedule(new JobInfo.Builder(JOB, new ComponentName(c, UpdateJob.class))
                .setMinimumLatency(delay)
                .setOverrideDeadline(delay + 10 * MIN)
                .setBackoffCriteria(15 * MIN, JobInfo.BACKOFF_POLICY_LINEAR)
                .setPersisted(true).build());
        }
    }

    static synchronized void cancel(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (js != null) js.cancel(JOB);
    }

    /** وقت ما ينفعش التطبيق يتقفل فيه: ظاهر، أو فيه صوت شغال، أو أذان أو منبّه قريب. */
    @SuppressWarnings("deprecation") // getRunningServices لسه بترجّع خدمات تطبيقنا إحنا
    static boolean inUse(Context c) {
        if (visible) return true;
        AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        if (am != null && am.isMusicActive()) return true;
        ActivityManager act = (ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE);
        if (act != null) for (ActivityManager.RunningServiceInfo s : act.getRunningServices(50))
            if (AdhanService.class.getName().equals(s.service.getClassName())) return true;
        try {
            JSONArray events = new JSONArray(AdhanStore.prefs(c).getString(AdhanStore.KEY_EVENTS, "[]"));
            return eventNear(events, System.currentTimeMillis());
        } catch (org.json.JSONException e) { return true; }
    }

    static boolean eventNear(JSONArray events, long now) {
        for (int i = 0; i < events.length(); i++) {
            JSONObject e = events.optJSONObject(i);
            if (e == null || !(AlarmPlan.audible(e) || WNotify.isAdhan(e))) continue;
            long t = e.optLong("t");
            if (t > now - 7 * MIN && t < now + 15 * MIN) return true;
        }
        return false;
    }

    /** بيتنادى من خيط خلفي. يرجّع null لو اتسلّم للنظام، أو سبب الرفض. */
    static String install(Context c, boolean silent) {
        if (!busy.compareAndSet(false, true)) return "busy";
        PackageInstaller pi = c.getPackageManager().getPackageInstaller();
        int id = -1;
        try {
            for (PackageInstaller.SessionInfo old : pi.getMySessions()) pi.abandonSession(old.getSessionId());
            SharedPreferences p = prefs(c);
            File f = file(c);
            long size = p.getLong("size", 0);
            if (f == null || size <= 0 || f.length() != size || p.getLong("code", 0) <= installed(c)) return "missing";
            if (!allowed(c)) return "permission";
            if (c.getFilesDir().getUsableSpace() < size + 50_000_000L) return "space";
            PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            sp.setAppPackageName(c.getPackageName());
            sp.setSize(size);
            if (Build.VERSION.SDK_INT >= 31) sp.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
            id = pi.createSession(sp);
            try (PackageInstaller.Session s = pi.openSession(id)) {
                if (!copy(f, s, size).equals(p.getString("sha", ""))) {
                    pi.abandonSession(id);
                    clean(c);
                    return "corrupt";
                }
                if (silent && inUse(c)) { pi.abandonSession(id); return "in-use"; }
                p.edit().putBoolean("manual", !silent).remove("error").commit();
                Intent i = new Intent(c, UpdateReceiver.class).setAction(ACT_STATUS).putExtra(EXTRA_SILENT, silent);
                // لازم MUTABLE: أندرويد بيضيف نتيجة التثبيت جوه الـ Intent. وهو محدّد لمستقبِل عندنا بالاسم
                int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                s.commit(PendingIntent.getBroadcast(c, id, i, flags).getIntentSender());
            }
            return null;
        } catch (IOException | RuntimeException | NoSuchAlgorithmException e) {
            Log.w(TAG, "install failed", e);
            if (id >= 0) try { pi.abandonSession(id); } catch (RuntimeException ignored) {}
            return "install";
        } finally { busy.set(false); }
    }

    private static String copy(File f, PackageInstaller.Session s, long size) throws IOException, NoSuchAlgorithmException {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(f); OutputStream out = s.openWrite("wird.apk", 0, size)) {
            byte[] b = new byte[1 << 16];
            for (int n; (n = in.read(b)) > 0; ) { md.update(b, 0, n); out.write(b, 0, n); }
            s.fsync(out);
        }
        StringBuilder hex = new StringBuilder();
        for (byte x : md.digest()) hex.append(Character.forDigit((x >> 4) & 15, 16)).append(Character.forDigit(x & 15, 16));
        return hex.toString();
    }

    static void note(Context c, String title, String text) {
        AdhanStore.ensureChannels(c);
        PendingIntent open = PendingIntent.getActivity(c, NOTE, new Intent(c, LaunchActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        nm.notify(NOTE, new NotificationCompat.Builder(c, AdhanStore.CH_DHIKR_QUIET)
                .setSmallIcon(R.drawable.ic_stat_wird).setContentTitle(title).setContentText(text)
                .setContentIntent(open).setAutoCancel(true).build());
    }
}

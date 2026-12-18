package dev.pages.wird_azkar.app;

import android.app.AlarmManager;
import androidx.core.app.NotificationCompat;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import org.json.JSONArray;
import org.json.JSONObject;

/** Android broadcasts grants, but revocation can silently remove all exact alarms. */
final class ExactPermission {
    static final String CHECK = "dev.pages.wird_azkar.app.CHECK_EXACT";
    private static final String WARNED = "warnedExact";
    private static final int ID = 7143;

    static void update(Context c, JSONArray events, boolean allowed) {
        if (Build.VERSION.SDK_INT < 31) return;
        long now = System.currentTimeMillis();
        boolean needed = false;
        for (int i = 0; i < events.length(); i++) {
            JSONObject event = events.optJSONObject(i);
            if (event != null && event.optLong("t") > now && AlarmPlan.audible(event)) {
                needed = true;
                break;
            }
        }
        try {
            AlarmManager alarms = c.getSystemService(AlarmManager.class);
            Intent check = new Intent(c, AdhanReceiver.class).setAction(CHECK);
            PendingIntent existing = PendingIntent.getBroadcast(c, ID, check,
                    PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
            if (needed && allowed && existing == null) {
                PendingIntent tick = PendingIntent.getBroadcast(c, ID, check, PendingIntent.FLAG_IMMUTABLE);
                // Independent, inexact and non-wakeup. Only while audible events are armed.
                alarms.setInexactRepeating(AlarmManager.ELAPSED_REALTIME,
                        android.os.SystemClock.elapsedRealtime() + AlarmManager.INTERVAL_HOUR,
                        AlarmManager.INTERVAL_HOUR, tick);
            } else if ((!needed || !allowed) && existing != null) {
                alarms.cancel(existing);
                existing.cancel();
            }
        } catch (RuntimeException error) {
            android.util.Log.w("WirdAdhan", "Permission check scheduling failed", error);
        }
        try {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            SharedPreferences prefs = AdhanStore.prefs(c);
            if (!needed || allowed) {
                nm.cancel(CHECK, ID);
                prefs.edit().remove(WARNED).apply();
                return;
            }
            int boot = Settings.Global.getInt(c.getContentResolver(), Settings.Global.BOOT_COUNT, -1);
            if (prefs.getInt(WARNED, -2) == boot || !nm.areNotificationsEnabled()) return;
            android.app.NotificationChannel channel = nm.getNotificationChannel(AdhanStore.CH_GENERAL);
            if (channel == null || channel.getImportance() == NotificationManager.IMPORTANCE_NONE) return;
            Intent settings = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                    Uri.parse("package:" + c.getPackageName()));
            if (settings.resolveActivity(c.getPackageManager()) == null)
                settings = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, settings.getData());
            String body = "قد يتأخر الأذان أو المنبّه ولا يعمل الصوت. اضغط للسماح بالمواعيد الدقيقة.";
            android.app.Notification warning = new NotificationCompat.Builder(c, AdhanStore.CH_GENERAL)
                    .setSmallIcon(R.drawable.ic_stat_wird)
                    .setContentTitle("المواعيد الدقيقة غير مفعّلة")
                    .setContentText(body).setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                    .setOnlyAlertOnce(true).setSilent(true)
                    .setContentIntent(PendingIntent.getActivity(c, ID, settings, PendingIntent.FLAG_IMMUTABLE))
                    .build();
            nm.notify(CHECK, ID, warning);
            prefs.edit().putInt(WARNED, boot).apply();
        } catch (RuntimeException error) {
            android.util.Log.w("WirdAdhan", "Permission warning unavailable", error);
        }
    }
}

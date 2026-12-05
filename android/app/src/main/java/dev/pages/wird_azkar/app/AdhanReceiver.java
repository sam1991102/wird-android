package dev.pages.wird_azkar.app;

import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;

import androidx.core.app.NotificationCompat;

import org.json.JSONObject;

/** Fired by AlarmManager; also re-arms everything after reboot / clock changes. */
public class AdhanReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        String action = intent.getAction() == null ? "" : intent.getAction();
        AdhanStore.ensureChannels(c);

        if (Intent.ACTION_BOOT_COMPLETED.equals(action)
                || "android.intent.action.LOCKED_BOOT_COMPLETED".equals(action) /* قبل فتح القفل */
                || action.endsWith(".QUICKBOOT_POWERON") /* شاومي وغيرها */
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                || "android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED".equals(action)) {
            /* إعادة الجدولة وحساب أيام جديدة ممكن تاخد وقت على موبايل ضعيف: تتعمل في خيط خلفي
               مع goAsync عشان الـ Receiver ما يعدّيش حد الـ ANR (١٠ ثواني) */
            final PendingResult pr = goAsync();
            final Context app = c.getApplicationContext();
            new Thread(() -> {
                try {
                    AdhanStore.armAll(app);
                    /* التمديد بيقرا بيانات الويدجت، ودي مش متاحة قبل فتح القفل: نسيبه لـBOOT_COMPLETED */
                    try { AdhanStore.extendIfNeeded(app); } catch (Exception ignored) {}
                } catch (Exception e) {
                    android.util.Log.w("WirdAdhan", "rearm failed: " + e.getClass().getSimpleName());
                } finally { pr.finish(); }
            }, "wird-rearm").start();
            return;
        }

        if (WNotify.ACT_LATER.equals(intent.getAction())) { WNotify.scheduleLater(c, intent); return; }
        if (WNotify.ACT_DHIKR.equals(intent.getAction())) { WNotify.dhikrTap(c, intent); return; }
        String raw = intent.getStringExtra("ev");
        if (raw == null) return;
        JSONObject ev;
        try { ev = new JSONObject(raw); } catch (Exception e) { return; }
        String kind = ev.optString("kind", "notif");
        try { WirdWidget.refreshAll(c); } catch (IllegalStateException ignored) { /* Before unlock. */ }
        AdhanStore.extendIfNeeded(c);
        if (kind.equals("dhikr")) { WNotify.dhikr(c, ev, raw); return; }
        boolean alarm = kind.equals("alarm");
        boolean adhan = kind.equals("adhan") || ev.optString("tag").startsWith("adhan-");
        boolean quiet = adhan && AdhanStore.respectSilent(c) && AdhanStore.phoneSilent(c);
        if (!quiet && (alarm || kind.equals("adhan"))) {
            Intent svc = new Intent(c, AdhanService.class);
            svc.putExtra("ev", raw);
            try {
                if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(svc); else c.startService(svc);
                return;
            } catch (Exception e) {
                // النظام منع تشغيل الخدمة من الخلفية (منبه غير دقيق على أندرويد 12+): نكمل بإشعار عادي بدل الانهيار
            }
        }

        // plain reminder (azkar, khatma, fasting …)
        Intent open = new Intent(c, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        open.setData(Uri.parse(AdhanStore.absolute(ev.optString("url", "/"))));
        PendingIntent pi = PendingIntent.getActivity(c, ev.optInt("id", 1), open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String channel = alarm ? AdhanStore.CH_ALARM : adhan ? AdhanStore.CH_ADHAN : AdhanStore.CH_GENERAL;
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, channel)
                .setSmallIcon(R.drawable.ic_stat_wird)
                .setContentTitle(ev.optString("title", "وِرد"))
                .setContentText(ev.optString("body", ""))
                .setStyle(new NotificationCompat.BigTextStyle().bigText(ev.optString("body", "")))
                .setColor(0xFFC49A4B)
                .setLargeIcon(WNotify.largeIcon(c, ev))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(alarm ? NotificationCompat.CATEGORY_ALARM : NotificationCompat.CATEGORY_REMINDER)
                .setAutoCancel(true)
                .setContentIntent(pi)
                .addAction(0, "ذكّرني بعد ١٥ دقيقة", WNotify.laterIntent(c, raw, ev.optInt("id", 1)));
        if (adhan || alarm) b.setSilent(true);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        nm.notify(ev.optInt("id", 1), b.build());
    }
}

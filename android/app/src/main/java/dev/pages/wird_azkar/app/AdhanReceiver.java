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
        if (ExactPermission.CHECK.equals(action)) {
            // Permission revocation kills the process. Never treat this as a prayer.
            final PendingResult result = goAsync();
            AdhanStore.enqueue(c, false, result::finish);
            return;
        }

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
            AdhanStore.enqueue(c, true, pr::finish);
            return;
        }

        if (WNotify.ACT_LATER.equals(intent.getAction())) { WNotify.scheduleLater(c, intent); return; }
        if (WNotify.ACT_DHIKR.equals(intent.getAction())) { WNotify.dhikrTap(c, intent); return; }
        String raw = intent.getStringExtra("ev");
        if (raw == null) return;
        JSONObject ev;
        try { ev = new JSONObject(raw); } catch (Exception e) { return; }
        String kind = ev.optString("kind", "notif");
        // WidgetTick owns prayer/midnight updates. Never wait for schedule
        // calculations before delivering the sound or notification.
        try {
            if (AlarmPlan.inDeliveryWindow(ev, System.currentTimeMillis())) {
                deliver(c, ev, kind, raw);
            }
        }
        finally {
            final PendingResult work = goAsync();
            AdhanStore.enqueue(c, false, work::finish);
        }
    }

    private void deliver(Context c, JSONObject ev, String kind, String raw) {
        if (kind.equals("dhikr")) { WNotify.dhikr(c, ev, raw); return; }
        boolean alarm = kind.equals("alarm");
        boolean adhan = WNotify.isAdhan(ev);
        boolean quiet = adhan && (AdhanAudioGuard.inCall(c) ||
                (AdhanStore.respectSilent(c) && AdhanStore.phoneSilent(c)));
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

        notifyOnly(c, ev, raw);
    }

    static void notifyOnly(Context c, JSONObject ev, String raw) {
        boolean alarm = "alarm".equals(ev.optString("kind"));
        boolean adhan = WNotify.isAdhan(ev);
        Intent open = new Intent(c, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        open.setData(Uri.parse(AdhanStore.absolute(ev.optString("url", "/"))));
        PendingIntent pi = PendingIntent.getActivity(c, ev.optInt("id", 1), open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String channel = alarm ? AdhanStore.CH_ALARM : adhan ? AdhanStore.CH_ADHAN : AdhanStore.CH_GENERAL;
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, channel)
                .setSmallIcon(R.drawable.ic_stat_wird)
                .setContentTitle(ev.optString("title", "وِرد"))
                .setContentText(WNotify.summary(ev))
                .setStyle(new NotificationCompat.BigTextStyle().bigText(ev.optString("body", "")))
                .setColor(0xFF147653)
                .setLargeIcon(WNotify.largeIcon(c, ev))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(alarm ? NotificationCompat.CATEGORY_ALARM : NotificationCompat.CATEGORY_REMINDER)
                .setAutoCancel(true)
                .setContentIntent(pi)
                .addAction(0, "ذكّرني بعد ١٥ دقيقة", WNotify.laterIntent(c, raw, ev.optInt("id", 1)));
        if (adhan || alarm) b.setSilent(true);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        try { nm.notify(ev.optInt("id", 1), b.build()); }
        catch (SecurityException denied) { android.util.Log.w("WirdAdhan", "Notification permission denied"); }
    }
}

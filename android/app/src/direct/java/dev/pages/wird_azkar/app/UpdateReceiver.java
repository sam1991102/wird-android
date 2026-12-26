package dev.pages.wird_azkar.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.util.Log;

import androidx.core.content.IntentCompat;

/** نتيجة التثبيت من أندرويد، وأول تشغيل بعد التحديث. */
public class UpdateReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) {
            boolean manual = AppUpdate.prefs(c).getBoolean("manual", false);
            AppUpdate.clean(c);
            // اللي ضغط «ثبّت الآن» التطبيق اتقفل قدامه: نقول له إنه خلص. التحديث الصامت مش محتاج إزعاج
            if (manual) AppUpdate.note(c, "تم تحديث وِرد", "اضغط لفتح التطبيق");
            return;
        }
        if (!AppUpdate.ACT_STATUS.equals(i.getAction())) return;
        int status = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (status == PackageInstaller.STATUS_SUCCESS) return;
        long code = AppUpdate.prefs(c).getLong("code", 0);
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirm = IntentCompat.getParcelableExtra(i, Intent.EXTRA_INTENT, Intent.class);
            if (AppUpdate.visible && confirm != null) {
                try { c.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return; }
                catch (RuntimeException e) { Log.w("WirdUpdate", "confirm screen unavailable", e); }
            }
            // الجهاز ده عايز تأكيد: ما نفتحش شاشة على المستخدم من الخلفية، نسيبه يثبّت من التطبيق
            AppUpdate.prefs(c).edit().putLong("blocked", code).apply();
            int id = i.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1);
            if (id >= 0) try { c.getPackageManager().getPackageInstaller().abandonSession(id); } catch (RuntimeException ignored) {}
            AppUpdate.note(c, "تحديث وِرد جاهز", "افتح التطبيق لتثبيته");
        } else if (status != PackageInstaller.STATUS_FAILURE_ABORTED) {
            Log.w("WirdUpdate", "install status " + status + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
            // نفس الملف هيفشل تاني لوحده؛ نسيب المحاولة الجاية لضغطة المستخدم
            AppUpdate.prefs(c).edit().putLong("blocked", code).apply();
        }
        WirdUpdatePlugin.changed();
    }
}

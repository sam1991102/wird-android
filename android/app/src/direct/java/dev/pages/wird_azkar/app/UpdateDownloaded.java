package dev.pages.wird_azkar.app;

import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** التنزيل خلص (حتى لو التطبيق مقفول): نبلّغ الصفحة، أو نجهّز التثبيت لو مفيش حد بيستخدم التطبيق. */
public class UpdateDownloaded extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (!DownloadManager.ACTION_DOWNLOAD_COMPLETE.equals(i.getAction())) return;
        long id = i.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1);
        if (id < 0 || id != AppUpdate.prefs(c).getLong("id", -1)) return;
        WirdUpdatePlugin.changed();
        if (!AppUpdate.visible) AppUpdate.schedule(c, 60_000L);
    }
}

package dev.pages.wird_azkar.app;

import android.app.PendingIntent;
import android.content.Intent;

import androidx.annotation.Nullable;
import androidx.annotation.OptIn;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.datasource.DefaultDataSource;
import androidx.media3.datasource.DefaultHttpDataSource;
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;

/** تشغيل الإذاعة والتلاوة في الخلفية: خدمة أمامية بإشعار تحكم وشاشة القفل. */
public class MediaService extends MediaSessionService {
    private MediaSession session;

    // Service and controller share the main looper. The deadline survives a suspended WebView.
    private static java.lang.ref.WeakReference<MediaService> running = new java.lang.ref.WeakReference<>(null);
    private final android.os.Handler timer = new android.os.Handler(android.os.Looper.getMainLooper());
    private Runnable expiry;

    static void sleepAfter(String owner, int delayMs) {
        MediaService service = running.get();
        if (service == null || service.session == null) return;
        if (service.expiry != null) service.timer.removeCallbacks(service.expiry);
        service.expiry = null;
        if (delayMs <= 0 || owner.isEmpty()) return;
        service.expiry = () -> {
            service.expiry = null;
            Player player = service.session.getPlayer();
            androidx.media3.common.MediaItem item = player.getCurrentMediaItem();
            if (item == null || !owner.equals(item.mediaId)) return;
            player.pause();
            player.stop();
            player.clearMediaItems();
        };
        service.timer.postDelayed(service.expiry, delayMs);
    }

    @OptIn(markerClass = UnstableApi.class)
    @Override
    public void onCreate() {
        super.onCreate();
        // بثوث الإذاعة كثيرًا ما تحوّل من https إلى http أو لخادم آخر
        DefaultHttpDataSource.Factory http = new DefaultHttpDataSource.Factory()
                .setAllowCrossProtocolRedirects(true)
                .setConnectTimeoutMs(15000)
                .setReadTimeoutMs(20000)
                .setUserAgent("Mozilla/5.0 (Linux; Android) WirdAndroid");
        ExoPlayer player = new ExoPlayer.Builder(this)
                .setMediaSourceFactory(new DefaultMediaSourceFactory(new DefaultDataSource.Factory(this, http)))
                .setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(C.USAGE_MEDIA)
                        .setContentType(C.AUDIO_CONTENT_TYPE_SPEECH)
                        .build(), true)
                .setHandleAudioBecomingNoisy(true)
                .setWakeMode(C.WAKE_MODE_NETWORK)
                .build();
        Intent open = new Intent(this, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 7001, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        session = new MediaSession.Builder(this, player).setSessionActivity(pi).build();
        running = new java.lang.ref.WeakReference<>(this);
    }

    @Nullable
    @Override
    @OptIn(markerClass = UnstableApi.class)
    public MediaSession onGetSession(MediaSession.ControllerInfo controllerInfo) {
        // الخدمة لازم تكون exported عشان شاشة القفل والبلوتوث، لكن نسمح بس للنظام وللتطبيق نفسه
        if (controllerInfo.isTrusted() || getPackageName().equals(controllerInfo.getPackageName())) return session;
        return null;
    }

    @Override
    public void onTaskRemoved(@Nullable Intent rootIntent) {
        Player p = session == null ? null : session.getPlayer();
        if (p == null || !p.getPlayWhenReady() || p.getMediaItemCount() == 0
                || p.getPlaybackState() == Player.STATE_ENDED) {
            stopSelf();
        }
    }

    @Override
    public void onDestroy() {
        if (running.get() == this) running.clear();
        timer.removeCallbacksAndMessages(null);
        if (session != null) {
            session.getPlayer().release();
            session.release();
            session = null;
        }
        super.onDestroy();
    }
}

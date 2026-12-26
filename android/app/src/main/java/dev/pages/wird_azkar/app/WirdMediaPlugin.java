package dev.pages.wird_azkar.app;

import android.content.ComponentName;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.common.util.concurrent.ListenableFuture;

import java.util.ArrayList;
import java.util.List;

/**
 * JS API (window.Capacitor.Plugins.WirdMedia):
 *   play({src,title,artist,owner}) / resume() / pause() / stop() / seek({t}) / state()
 *   event "media": {type: playing|pause|waiting|ended|error, owner}
 */
@CapacitorPlugin(name = "WirdMedia")
public class WirdMediaPlugin extends Plugin {
    private final Handler main = new Handler(Looper.getMainLooper());
    private ListenableFuture<MediaController> future;
    private MediaController ctl;
    private final List<Command> pending = new ArrayList<>();
    private boolean destroyed;
    private final Runnable timeout = () -> disconnect("Media connection timed out");

    private static final class Command {
        final PluginCall call;
        final Runnable action;

        Command(PluginCall call, Runnable action) {
            this.call = call;
            this.action = action;
        }

        void run() {
            try { action.run(); }
            catch (RuntimeException failure) { call.reject("Media command failed"); }
        }
    }
    private String owner = "";
    private boolean lastPlaying = false;

    // Run only on the main looper. Every queued bridge call must settle once.
    private void disconnect(String reason) {
        main.removeCallbacks(timeout);
        ListenableFuture<MediaController> prior = future;
        future = null;
        if (ctl != null) {
            ctl.removeListener(listener);
            ctl.release();
            ctl = null;
        } else if (prior != null) {
            MediaController.releaseFuture(prior);
        }
        for (Command command : pending) command.call.reject(reason);
        pending.clear();
        owner = "";
        lastPlaying = false;
    }

    private void with(PluginCall call, Runnable action) {
        main.post(() -> {
            if (destroyed) { call.reject("Media controller closed"); return; }
            Command command = new Command(call, action);
            if (ctl != null && ctl.isConnected()) { command.run(); return; }
            if (ctl != null) disconnect("Media disconnected");
            pending.add(command);
            if (future != null) return;
            try {
                SessionToken token = new SessionToken(getContext(), new ComponentName(getContext(), MediaService.class));
                ListenableFuture<MediaController> attempt = new MediaController.Builder(getContext(), token).buildAsync();
                future = attempt;
                main.postDelayed(timeout, 20000);
                attempt.addListener(() -> {
                    if (attempt != future || destroyed) return;
                    main.removeCallbacks(timeout);
                    try {
                        ctl = attempt.get();
                        ctl.addListener(listener);
                    } catch (Exception failure) {
                        disconnect("Media connection failed");
                        return;
                    }
                    for (Command queued : pending) queued.run();
                    pending.clear();
                }, ContextCompat.getMainExecutor(getContext()));
            } catch (RuntimeException failure) {
                disconnect("Media connection unavailable");
            }
        });
    }

    private void emit(String type) { emit(type, null); }

    private void emit(String type, String msg) {
        JSObject o = new JSObject();
        o.put("type", type);
        if (msg != null) o.put("msg", msg);
        o.put("owner", owner);
        notifyListeners("media", o);
    }

    /** في صوت شغال أو مستني التالي (تلاوة متتابعة): MainActivity ما توقفش الصفحة في الخلفية عشان الآية الجاية تشتغل */
    static volatile boolean active = false;
    private void updateActive() {
        int st = ctl == null ? Player.STATE_IDLE : ctl.getPlaybackState();
        boolean now = ctl != null && ctl.getPlayWhenReady() && (st == Player.STATE_READY || st == Player.STATE_BUFFERING);
        if (now) { active = true; return; }
        if (st == Player.STATE_ENDED && ctl != null && ctl.getPlayWhenReady()) {
            /* الآية خلصت: نستنى ٥ ثواني لو الصفحة هتشغّل اللي بعدها، وبعدين نعتبر الصوت خلص */
            main.postDelayed(() -> { if (ctl == null || ctl.getPlaybackState() == Player.STATE_ENDED || ctl.getPlaybackState() == Player.STATE_IDLE) { active = false; MainActivity.mediaIdle(); } }, 5000);
            return;
        }
        active = false;
        MainActivity.mediaIdle();
    }

    private final Player.Listener listener = new Player.Listener() {
        @Override
        public void onPlayWhenReadyChanged(boolean playWhenReady, int reason) { updateActive(); }

        @Override
        public void onIsPlayingChanged(boolean playing) {
            updateActive();
            if (playing) { lastPlaying = true; emit("playing"); return; }
            lastPlaying = false;
            if (ctl != null && !ctl.getPlayWhenReady()) emit("pause");
        }

        @Override
        public void onPlaybackStateChanged(int state) {
            updateActive();
            if (state == Player.STATE_BUFFERING && lastPlaying) emit("waiting");
            if (state == Player.STATE_ENDED) emit("ended");
        }

        @Override
        public void onPlayerError(@NonNull PlaybackException error) {
            android.util.Log.e("WirdMedia", error.getErrorCodeName());
            emit("error", error.getErrorCodeName());
        }
    };

    @PluginMethod
    public void dhikrAssets(PluginCall call) { call.resolve(); }

    @PluginMethod
    public void play(PluginCall call) {
        String src = call.getString("src");
        if (src == null || src.isEmpty()) { call.reject("no src"); return; }
        /* الصوت من روابط مشفّرة بس؛ http مسموح لبث الإذاعة على radiojar (نفس network_security_config) */
        Uri su = Uri.parse(src);
        String sch = su.getScheme() == null ? "" : su.getScheme().toLowerCase(java.util.Locale.ROOT);
        String host = su.getHost() == null ? "" : su.getHost().toLowerCase(java.util.Locale.ROOT);
        // Only allow the packaged dhikr directory, never arbitrary device files.
        boolean dhikr = src.matches("asset:///public/dhikr/[0-9]{1,5}[ab]?[.]mp3");
        if (!dhikr && !(sch.equals("https") || (sch.equals("http") && (host.equals("radiojar.com") || host.endsWith(".radiojar.com"))))) {
            call.reject("unsupported src"); return;
        }
        String title = call.getString("title", "وِرد");
        String artist = call.getString("artist", "");
        String who = call.getString("owner", "");
        with(call, () -> {
            if (!owner.isEmpty() && !owner.equals(who)) emit("pause");
            owner = who;
            MediaItem item = new MediaItem.Builder()
                    .setMediaId(who)
                    .setUri(Uri.parse(src))
                    .setMediaMetadata(new MediaMetadata.Builder()
                            .setTitle(title).setArtist(artist).setDisplayTitle(title).build())
                    .build();
            ctl.setMediaItem(item);
            MediaService.sleepAfter(who, call.getInt("sleepMs", 0));
            ctl.prepare();
            ctl.play();
            call.resolve();
        });
    }

    @PluginMethod
    public void sleepTimer(PluginCall call) {
        String who = call.getString("owner", "");
        with(call, () -> {
            if (who.isEmpty() || !who.equals(owner)) { call.reject("Media owner changed"); return; }
            MediaService.sleepAfter(who, call.getInt("sleepMs", 0));
            call.resolve();
        });
    }

    @PluginMethod
    public void resume(PluginCall call) {
        with(call, () -> {
            if (ctl.getPlaybackState() == Player.STATE_IDLE) ctl.prepare();
            if (ctl.getPlaybackState() == Player.STATE_ENDED) ctl.seekTo(0);
            ctl.play();
            call.resolve();
        });
    }

    @PluginMethod
    public void pause(PluginCall call) {
        with(call, () -> { ctl.pause(); call.resolve(); });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        with(call, () -> {
            // Stop also clears the intent to play. A later prepare or focus
            // change must not restart a stream the user explicitly stopped.
            ctl.pause();
            MediaService.sleepAfter(owner, 0);
            ctl.stop();
            ctl.clearMediaItems();
            if (ctl.getPlayWhenReady() || ctl.isPlaying() || ctl.getMediaItemCount() != 0) {
                call.reject("Player did not accept stop");
                return;
            }
            owner = "";
            lastPlaying = false;
            updateActive();
            call.resolve();
        });
    }

    @PluginMethod
    public void seek(PluginCall call) {
        double t = call.getDouble("t", 0.0);
        with(call, () -> { ctl.seekTo((long) (t * 1000)); call.resolve(); });
    }

    @PluginMethod
    public void state(PluginCall call) {
        with(call, () -> {
            JSObject r = new JSObject();
            r.put("t", ctl.getCurrentPosition() / 1000.0);
            long d = ctl.getDuration();
            r.put("d", d > 0 ? d / 1000.0 : 0);
            PlaybackException failure = ctl.getPlayerError();
            if (failure != null) r.put("error", failure.getErrorCodeName());
            r.put("playing", ctl.isPlaying());
            r.put("playWhenReady", ctl.getPlayWhenReady());
            r.put("items", ctl.getMediaItemCount());
            r.put("owner", owner);
            call.resolve(r);
        });
    }

    @Override
    protected void handleOnDestroy() {
        main.post(() -> {
            destroyed = true;
            disconnect("Media controller closed");
        });
    }
}

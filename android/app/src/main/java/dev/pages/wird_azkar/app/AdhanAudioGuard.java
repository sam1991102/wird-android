package dev.pages.wird_azkar.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;

/** One adhan session. Never resume a prayer automatically after an interruption. */
final class AdhanAudioGuard implements AudioManager.OnAudioFocusChangeListener {
    private final AudioManager audio;
    private final Handler handler;
    private final Runnable interrupt;
    private AudioFocusRequest focus;
    private Runnable unregister;
    private boolean active;

    AdhanAudioGuard(Context context, Handler handler, Runnable interrupt) {
        this.audio = context.getSystemService(AudioManager.class);
        this.handler = handler;
        this.interrupt = interrupt;
    }

    static boolean inCall(Context context) {
        return busy(context.getSystemService(AudioManager.class));
    }

    private static boolean busy(AudioManager audio) {
        // Includes ringing, cellular calls and communication/redirect modes.
        return audio == null || audio.getMode() != AudioManager.MODE_NORMAL;
    }

    @SuppressWarnings("deprecation")
    boolean acquire() {
        if (busy(audio)) return false;
        int result;
        if (Build.VERSION.SDK_INT >= 26) {
            focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                    .setAudioAttributes(new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ALARM)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                    .setOnAudioFocusChangeListener(this, handler).build();
            result = audio.requestAudioFocus(focus);
        } else {
            result = audio.requestAudioFocus(this, AudioManager.STREAM_ALARM,
                    AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
        }
        if (result != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) return false;
        active = true;
        if (Build.VERSION.SDK_INT >= 31) {
            AudioManager.OnModeChangedListener listener = mode -> {
                if (mode != AudioManager.MODE_NORMAL) stop();
            };
            audio.addOnModeChangedListener(handler::post, listener);
            unregister = () -> audio.removeOnModeChangedListener(listener);
        } else {
            handler.postDelayed(this::checkMode, 500);
        }
        return !busy(audio);
    }

    private void checkMode() {
        if (!active) return;
        if (busy(audio)) stop();
        else handler.postDelayed(this::checkMode, 500);
    }

    private void stop() {
        if (active) interrupt.run();
    }

    @Override public void onAudioFocusChange(int change) {
        if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT
                || busy(audio)) stop();
    }

    @SuppressWarnings("deprecation")
    void close() {
        if (!active) return;
        active = false;
        if (unregister != null) unregister.run();
        if (Build.VERSION.SDK_INT >= 26) audio.abandonAudioFocusRequest(focus);
        else audio.abandonAudioFocus(this);
    }
}

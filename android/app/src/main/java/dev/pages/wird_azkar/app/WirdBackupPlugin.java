package dev.pages.wird_azkar.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@CapacitorPlugin(name = "WirdBackup")
public class WirdBackupPlugin extends Plugin {
    // Keep the backup out of the activity's saved state. Only a short-lived
    // handle for the document selected by the user is returned to the web UI.
    private Uri destination;
    private String token;

    @PluginMethod
    public synchronized void choose(PluginCall call) {
        destination = null;
        token = null;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/json")
                .putExtra(Intent.EXTRA_TITLE, call.getString("name", "wird-backup.json"));
        try {
            startActivityForResult(call, intent, "selected");
        } catch (RuntimeException error) {
            call.reject("Document picker unavailable");
        }
    }

    @ActivityCallback
    private synchronized void selected(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() == Activity.RESULT_CANCELED) {
            call.resolve(new JSObject());
            return;
        }
        Intent data = result.getData();
        Uri uri = data == null ? null : data.getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null || !"content".equals(uri.getScheme())) {
            call.reject("Invalid document");
            return;
        }
        destination = uri;
        token = UUID.randomUUID().toString();
        JSObject response = new JSObject();
        response.put("token", token);
        call.resolve(response);
    }

    @PluginMethod
    public synchronized void write(PluginCall call) {
        if (token == null || !token.equals(call.getString("token"))) {
            call.reject("Select a document first");
            return;
        }
        Uri uri = destination;
        destination = null;
        token = null;
        String payload = call.getString("payload");
        if (payload == null || payload.isEmpty()) {
            call.reject("Empty backup");
            return;
        }
        try (OutputStream stream = getContext().getContentResolver().openOutputStream(uri, "wt")) {
            if (stream == null) throw new IOException("No output stream");
            stream.write(payload.getBytes(StandardCharsets.UTF_8));
            stream.flush();
        } catch (IOException | RuntimeException error) {
            call.reject("Backup write failed");
            return;
        }
        call.resolve();
    }
}

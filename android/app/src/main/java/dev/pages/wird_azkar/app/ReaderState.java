package dev.pages.wird_azkar.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Map;

/** Private, same-origin storage for the reading state that must survive a force-stop. */
final class ReaderState {
    static final String PATH = "/__wird_reader_state";
    private static final String KEY = "state";
    private static final String PRAYER = "prayer";
    private static final String BOOKMARKS = "bookmarks";
    private static final int CHUNK_SIZE = 12_000;
    /* المفضلة والملاحظات في SharedPreferences بتتحمّل كلها في الذاكرة: حد ٤ ميجا كفاية لآلاف العلامات */
    private static final int MAX_ENCODED = 4 * 1024 * 1024;
    private static BookmarkWrite pending;

    private static final class BookmarkWrite {
        final String id;
        final int parts;
        final StringBuilder data = new StringBuilder();
        int next;

        BookmarkWrite(String id, int parts) {
            this.id = id;
            this.parts = parts;
        }
    }

    private ReaderState() {}

    static synchronized WebResourceResponse handle(Context context, WebResourceRequest request) {
        Map<String, String> headers = request.getRequestHeaders();
        String origin = header(headers, "Origin");
        if (request.isForMainFrame() || !"https".equals(request.getUrl().getScheme()) || !"POST".equals(request.getMethod())
                || !"1".equals(header(headers, "X-Wird-Reader-State"))
                || (origin != null && !("https://" + SiteProxy.HOST).equals(origin))) {
            return response(403, "Forbidden", "{}");
        }

        SharedPreferences preferences = context.getSharedPreferences("wird_reader", Context.MODE_PRIVATE);
        String collection = request.getUrl().getQueryParameter("collection");
        if (PRAYER.equals(collection)) return prayer(preferences, request.getUrl());
        if (BOOKMARKS.equals(collection)) {
            return bookmarks(preferences, request.getUrl(), header(headers, "X-Wird-Bookmark-Chunk"));
        }
        String stored = preferences.getString(KEY, null);
        String payload = request.getUrl().getQueryParameter(KEY);
        if (payload == null) return response(200, "OK", stored == null ? "null" : stored);
        if (payload.length() > 1024) return response(400, "Bad Request", "{}");
        try {
            JSONObject input = new JSONObject(payload);
            int page = input.optInt("page", 0);
            String sura = input.optString("sura", "");
            long readAt = input.optLong("readAt", 0);
            Object night = input.opt("night");
            if (page < 0 || page > 604 || sura.length() > 160 || readAt < 0
                    || (night != null && night != JSONObject.NULL && !(night instanceof Boolean))) {
                return response(400, "Bad Request", "{}");
            }
            String state = new JSONObject().put("page", page).put("sura", page == 0 ? "" : sura)
                    .put("readAt", page == 0 ? 0 : readAt)
                    .put("night", night instanceof Boolean ? night : JSONObject.NULL).toString();
            // The WebView receives success only after the file has been written.
            if (!state.equals(stored) && !preferences.edit().putString(KEY, state).commit()) {
                return response(500, "Storage Error", "{}");
            }
            return response(200, "OK", state);
        } catch (JSONException e) {
            return response(400, "Bad Request", "{}");
        }
    }

    private static WebResourceResponse prayer(SharedPreferences preferences, Uri uri) {
        String payload = uri.getQueryParameter(KEY);
        String stored = preferences.getString(PRAYER, null);
        if (payload == null) return response(200, "OK", stored == null ? "null" : stored);
        if (payload.length() > 8192) return response(400, "Bad Request", "{}");
        try {
            if (!"null".equals(payload)) {
                JSONObject state = new JSONObject(payload);
                double lat = state.optDouble("lat"), lng = state.optDouble("lng");
                if (!(lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180)
                        || state.optString("name").isEmpty()) {
                    return response(400, "Bad Request", "{}");
                }
            }
            if ("null".equals(payload) && stored == null || payload.equals(stored)) {
                return response(200, "OK", "true");
            }
            SharedPreferences.Editor editor = preferences.edit();
            if ("null".equals(payload)) editor.remove(PRAYER);
            else editor.putString(PRAYER, payload);
            return editor.commit() ? response(200, "OK", "true") : response(500, "Storage Error", "{}");
        } catch (JSONException e) {
            return response(400, "Bad Request", "{}");
        }
    }

    private static WebResourceResponse bookmarks(SharedPreferences preferences, Uri uri, String chunk) {
        String stored = preferences.getString(BOOKMARKS, null);
        String id = uri.getQueryParameter("write");
        if (id == null) return response(200, "OK", stored == null ? "null" : stored);
        try {
            int index = Integer.parseInt(uri.getQueryParameter("part"));
            int parts = Integer.parseInt(uri.getQueryParameter("parts"));
            if (!id.matches("[a-z0-9-]{1,80}") || chunk == null || chunk.length() > CHUNK_SIZE
                    || parts < 1 || parts > (MAX_ENCODED + CHUNK_SIZE - 1) / CHUNK_SIZE
                    || index < 0 || index >= parts) return response(400, "Bad Request", "{}");
            if (index == 0) pending = new BookmarkWrite(id, parts);
            if (pending == null || !pending.id.equals(id) || pending.parts != parts || pending.next != index
                    || pending.data.length() + chunk.length() > MAX_ENCODED) {
                return response(409, "Unexpected Chunk", "{}");
            }
            pending.data.append(chunk);
            pending.next++;
            if (pending.next < parts) return response(200, "OK", "true");
            String data = Uri.decode(pending.data.toString());
            pending = null;
            JSONArray entries = new JSONArray(data);
            for (int i = 0; i < entries.length(); i++) {
                JSONObject entry = entries.getJSONObject(i);
                int sura = entry.optInt("s"), verse = entry.optInt("a");
                if (sura < 1 || sura > 114 || verse < 1 || verse > 286) {
                    return response(400, "Bad Request", "{}");
                }
            }
            if (!data.equals(stored) && !preferences.edit().putString(BOOKMARKS, data).commit()) {
                return response(500, "Storage Error", "{}");
            }
            return response(200, "OK", "true");
        } catch (NumberFormatException | JSONException e) {
            return response(400, "Bad Request", "{}");
        }
    }

    private static String header(Map<String, String> headers, String name) {
        if (headers != null) {
            for (Map.Entry<String, String> header : headers.entrySet()) {
                if (name.equalsIgnoreCase(header.getKey())) return header.getValue();
            }
        }
        return null;
    }

    private static WebResourceResponse response(int code, String reason, String body) {
        return new WebResourceResponse("application/json", "utf-8", code, reason,
                Collections.singletonMap("Cache-Control", "no-store"),
                new ByteArrayInputStream(body.getBytes(StandardCharsets.UTF_8)));
    }
}

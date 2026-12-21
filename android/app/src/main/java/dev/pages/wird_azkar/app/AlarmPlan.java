package dev.pages.wird_azkar.app;

import org.json.JSONArray;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Compute the changes before touching any system alarms. */
final class AlarmPlan {
    static final int LIMIT = 400;
    final List<JSONObject> install = new ArrayList<>();
    final Set<Integer> cancel = new HashSet<>();
    final JSONArray retained = new JSONArray();

    // A wall-clock jump can queue an old PendingIntent before TIME_SET re-arms
    // the schedule. Only prayer deliveries expire. Personal alarms stay intact.
    static boolean inDeliveryWindow(JSONObject event, long now) {
        if (!WNotify.isAdhan(event) || "alarm".equals(event.optString("kind"))) return true;
        long at = event.optLong("t");
        return at > 0 && at >= now - 15 * 60_000L && at <= now + 1_000L;
    }

    static boolean audible(JSONObject e) {
        String kind = e.optString("kind");
        return "alarm".equals(kind) || "adhan".equals(kind);
    }

    private static int priority(JSONObject e) {
        return audible(e) ? 0 : e.optString("tag").startsWith("adhan-") ? 1 : 2;
    }

    AlarmPlan(JSONArray events, JSONArray previous, JSONArray armed, long now, boolean force) {
        Map<Integer,String> installed = new HashMap<>();
        for (int i = 0; i < armed.length(); i++) cancel.add(armed.optInt(i));
        if (!force) for (int i = 0; i < previous.length(); i++) {
            JSONObject e = previous.optJSONObject(i);
            if (e != null && cancel.contains(e.optInt("id"))) installed.put(e.optInt("id"), e.toString());
        }
        Set<Integer> ids = new HashSet<>();
        List<JSONObject> future = new ArrayList<>();
        for (int i = 0; i < events.length(); i++) {
            JSONObject e = events.optJSONObject(i);
            if (e == null || e.optLong("t") <= 0 || e.optInt("id") <= 0 || !ids.add(e.optInt("id")))
                throw new IllegalArgumentException("Invalid alarm or duplicate request code");
            if (e.optLong("t") > now) future.add(e);
        }
        java.util.Collections.sort(future, (a,b) -> {
            int order = Integer.compare(priority(a), priority(b));
            return order != 0 ? order : Long.compare(a.optLong("t"), b.optLong("t"));
        });
        for (int i = 0; i < Math.min(LIMIT, future.size()); i++) {
            JSONObject e = future.get(i);
            int id = e.optInt("id");
            cancel.remove(id);
            if (e.toString().equals(installed.get(id))) retained.put(id);
            else install.add(e);
        }
    }
}

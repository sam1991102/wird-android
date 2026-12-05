package dev.pages.wird_azkar.app;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;
import java.util.TreeMap;

/** Rolling schedules for recurring reminders. Calendar-specific one-off events are never copied. */
final class ReminderSchedule {
    private static final long DAY = 86_400_000L;
    private static final int QURAN_PAGES = 604;

    private ReminderSchedule() {}

    static boolean extend(JSONArray events, JSONObject prayer, long now) throws JSONException {
        TimeZone zone = TimeZone.getTimeZone(prayer.optString("tz", "Asia/Riyadh"));
        long today = dayOf(now, zone);
        Map<String, TreeMap<Long, List<JSONObject>>> groups = new TreeMap<>();
        Set<Integer> ids = new HashSet<>();
        for (int i = 0; i < events.length(); i++) {
            JSONObject event = events.optJSONObject(i);
            if (event == null) continue;
            ids.add(event.optInt("id"));
            String family = family(event);
            if (family == null) continue;
            long day = dayOf(event.optLong("t"), zone);
            if (day < today - 30) continue;
            groups.computeIfAbsent(family, unused -> new TreeMap<>())
                    .computeIfAbsent(day, unused -> new ArrayList<>()).add(event);
        }
        int id = 1_200_000;
        boolean changed = false;
        for (Map.Entry<String, TreeMap<Long, List<JSONObject>>> group : groups.entrySet()) {
            TreeMap<Long, List<JSONObject>> days = group.getValue();
            long last = days.lastKey();
            if (last > today + 2) continue;
            boolean weekly = "kahf".equals(group.getKey());
            for (long day = Math.max(today, last + 1); day <= today + (weekly ? 7 : 5); day++) {
                long source = last - (7 - (day - last) % 7) % 7;
                List<JSONObject> samples = days.get(source);
                if (samples == null) {
                    if (weekly) continue;
                    source = last;
                    samples = days.get(last);
                }
                for (JSONObject sample : samples) {
                    JSONObject reminder = new JSONObject(sample.toString());
                    long time = move(sample, source, day, today, prayer, zone);
                    if (time <= now || !updateKhatma(reminder, day)) continue;
                    while (!ids.add(id)) id++;
                    reminder.put("id", id++);
                    reminder.put("t", time);
                    events.put(reminder);
                    changed = true;
                }
            }
        }
        return changed;
    }

    private static String family(JSONObject event) {
        String tag = event.optString("tag");
        if (tag.startsWith("dhikr-") || "dhikr".equals(event.optString("kind"))) return "dhikr";
        switch (tag) {
            case "morning": case "evening": case "sleep": case "kahf":
                return tag;
            case "khatma": case "khatma-eve":
                return event.optJSONObject("plan") == null ? null : tag;
            default:
                return null;
        }
    }

    private static long move(JSONObject event, long source, long day, long today, JSONObject prayer, TimeZone zone) {
        long time = event.optLong("t");
        int anchor;
        switch (event.optString("tag")) {
            case "morning": anchor = 1; break;
            case "evening": anchor = 3; break;
            case "sleep": case "khatma-eve": anchor = 5; break;
            case "khatma": anchor = 0; break;
            default:
                Calendar local = Calendar.getInstance(zone);
                local.setTimeInMillis(time);
                local.add(Calendar.DATE, (int) (day - source));
                return local.getTimeInMillis();
        }
        long oldPrayer = PrayerCalc.day(prayer, (int) (source - today)).t[anchor];
        long newPrayer = PrayerCalc.day(prayer, (int) (day - today)).t[anchor];
        return newPrayer + (time - oldPrayer);
    }

    private static boolean updateKhatma(JSONObject event, long day) throws JSONException {
        if (!event.optString("tag").startsWith("khatma")) return true;
        JSONObject plan = event.optJSONObject("plan");
        if (plan == null) return false;
        int duration = plan.optInt("days");
        int start = plan.optInt("sp");
        long elapsed = day - plan.optLong("d0", Long.MAX_VALUE);
        if (duration < 1 || start < 1 || start > QURAN_PAGES || elapsed < 0 || elapsed >= duration) return false;
        double pagesPerDay = (QURAN_PAGES - start + 1) / (double) duration;
        int end = Math.min(QURAN_PAGES, start - 1 + (int) Math.ceil(pagesPerDay * (elapsed + 1)));
        int from = Math.max(plan.optInt("pos") + 1, start + (int) Math.ceil(pagesPerDay * elapsed));
        if (from > end) return false;
        String range = "من صفحة " + arabic(from) + " إلى " + arabic(end);
        event.put("body", "khatma-eve".equals(event.optString("tag"))
                ? "باقي من ورد اليوم: " + arabic(end - from + 1) + " صفحة، " + range : range);
        return true;
    }

    private static long dayOf(long time, TimeZone zone) {
        return Math.floorDiv(time + zone.getOffset(time), DAY);
    }

    private static String arabic(int value) {
        StringBuilder text = new StringBuilder();
        for (char digit : Integer.toString(value).toCharArray()) text.append((char) ('٠' + digit - '0'));
        return text.toString();
    }
}

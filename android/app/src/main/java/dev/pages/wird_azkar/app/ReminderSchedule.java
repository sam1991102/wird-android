package dev.pages.wird_azkar.app;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Locale;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;
import java.util.TreeMap;

/** Rolling schedules for recurring reminders. Calendar-specific one-off events are never copied. */
final class ReminderSchedule {
    private static final long DAY = 86_400_000L;
    private static final String[] PRAYER_NAMES = {"الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"};
    private static final java.util.regex.Pattern SLOT = java.util.regex.Pattern.compile("\\{([nt])\\}");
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
            TreeMap<Long, List<JSONObject>> days = groups.get(family);
            if (days == null) { days = new TreeMap<>(); groups.put(family, days); }
            if (!days.containsKey(day)) days.put(day, new ArrayList<>());
            days.get(day).add(event);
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
                    long time = move(sample, source, day, today, prayer, zone, now);
                    fillTemplate(reminder, time - sample.optLong("t"), zone);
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
        if (anchor(tag) >= 0) return tag;
        switch (tag) {
            case "morning": case "evening": case "sleep": case "kahf":
                return tag;
            case "khatma": case "khatma-eve":
                return event.optJSONObject("plan") == null ? null : tag;
            default:
                return null;
        }
    }

    // The tag identifies the prayer even when the sound is disabled or an
    // early Fajr alarm is closer to another time than to Fajr itself.
    private static int anchor(String tag) {
        switch (tag) {
            case "alarm-fajr": case "alarm-fajr2": case "khatma": return 0;
            case "morning": case "sunrise": return 1;
            case "evening": return 3;
            case "sleep": case "khatma-eve": return 5;
        }
        if (tag.startsWith("adhan-") || tag.startsWith("pre-") || tag.startsWith("iq-") || tag.startsWith("after-")) {
            String key = tag.substring(tag.indexOf('-') + 1);
            for (int i = 0; i < PrayerCalc.KEYS.length; i++) if (PrayerCalc.KEYS[i].equals(key)) return i;
        }
        return -1;
    }

    private static long move(JSONObject event, long source, long day, long today, JSONObject prayer, TimeZone zone, long now) {
        long time = event.optLong("t");
        int index = anchor(event.optString("tag"));
        if (index < 0) return PrayerCalc.shiftLocalDays(time, (int) (day - source), zone);
        int offset = (int) (source - today);
        long original = PrayerCalc.day(prayer, offset, now).t[index];
        // A late evening reminder can be on the next calendar day.
        if (Math.abs(original - time) > DAY / 2) {
            offset += original > time ? -1 : 1;
            original = PrayerCalc.day(prayer, offset, now).t[index];
        }
        long target = PrayerCalc.day(prayer, offset + (int) (day - source), now).t[index];
        return target + (time - original);
    }

    /**
     * The web app sends each prayer-bound text as a template: {n} is the prayer name and {t} its clock time,
     * with the prayer's own time in tpl.at. The text is rebuilt from the shifted time, never parsed.
     * An event without a template keeps its text.
     */
    private static void fillTemplate(JSONObject event, long shift, TimeZone zone) throws JSONException {
        JSONObject tpl = event.optJSONObject("tpl");
        if (tpl == null || !tpl.has("at")) return;
        int index = java.util.Arrays.asList(PrayerCalc.KEYS).indexOf(tpl.optString("n"));
        if (index < 0) return;
        long at = tpl.optLong("at") + shift;
        Calendar date = Calendar.getInstance(zone);
        date.setTimeInMillis(at);
        String name = "dhuhr".equals(tpl.optString("n")) && date.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
                ? "الجمعة" : PRAYER_NAMES[index];
        int hour = date.get(Calendar.HOUR_OF_DAY);
        String clock = String.format(Locale.ROOT, "%d:%02d %s", (hour + 11) % 12 + 1, date.get(Calendar.MINUTE), hour < 12 ? "ص" : "م");
        if (tpl.optBoolean("ar")) clock = arabic(clock);
        event.put("title", fill(tpl.optString("t"), name, clock));
        event.put("body", fill(tpl.optString("b"), name, clock));
        tpl.put("at", at);
    }

    private static String fill(String template, String name, String clock) {
        java.util.regex.Matcher slot = SLOT.matcher(template);
        StringBuilder text = new StringBuilder();
        int end = 0;
        while (slot.find()) {
            text.append(template, end, slot.start()).append("n".equals(slot.group(1)) ? name : clock);
            end = slot.end();
        }
        return text.append(template, end, template.length()).toString();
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
        int from = Math.max(plan.optInt("pos") + 1, start);
        if (from > end) return false;
        String range = "من صفحة " + arabic(from) + " إلى " + arabic(end);
        event.put("body", "khatma-eve".equals(event.optString("tag"))
                ? "باقي من ورد اليوم: " + arabic(end - from + 1) + " صفحة، " + range : range);
        return true;
    }

    private static long dayOf(long time, TimeZone zone) {
        return (long) Math.floor((time + zone.getOffset(time)) / (double) DAY);
    }

    private static String arabic(Object value) {
        StringBuilder text = new StringBuilder();
        for (char digit : String.valueOf(value).toCharArray()) text.append(digit >= '0' && digit <= '9' ? (char) ('٠' + digit - '0') : digit);
        return text.toString();
    }
}

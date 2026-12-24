package dev.pages.wird_azkar.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONObject;

/** بيانات الويدجت: نسخة من مفاتيح الويب (wird-prayer، المصحف، الختمة) + إعدادات كل ويدجت. */
final class WidgetData {
    static final Class<?>[] PROVIDERS = {WirdWidget.class, WTimesWidget.class, WFullWidget.class, WDhikrWidget.class, WMushafWidget.class, WDayWidget.class};
    static final String[] MIRROR = {"wird-prayer", "wird-mushaf-page", "wird-mushaf-sura", "wird-last-surah", "wird-khatma"};

    static SharedPreferences p(Context c) { return c.getSharedPreferences("wird_widget", Context.MODE_PRIVATE); }

    static String get(Context c, String k) { return p(c).getString("k:" + k, null); }

    static void put(Context c, String k, String v) {
        if (store(c, k, v)) refreshAll(c);
    }

    /** يحفظ من غير ما يحدّث الويدجت (للدفعات: نحدّث مرة واحدة في الآخر). true لو القيمة اتغيّرت */
    static boolean store(Context c, String k, String v) {
        String old = get(c, k);
        if (v == null ? old == null : v.equals(old)) return false;
        SharedPreferences.Editor e = p(c).edit();
        if (v == null) e.remove("k:" + k); else e.putString("k:" + k, v);
        e.apply();
        return true;
    }

    static JSONObject prayer(Context c) {
        try { String s = get(c, "wird-prayer"); if (s != null) return new JSONObject(s); } catch (Exception ignored) {}
        try { return new JSONObject("{\"city\":\"riyadh\",\"name\":\"الرياض\",\"lat\":24.7136,\"lng\":46.6753,\"tz\":\"Asia/Riyadh\",\"method\":\"uq\",\"asr\":1}"); }
        catch (Exception e) { return new JSONObject(); }
    }

    /* ---------------- إعدادات كل ويدجت ---------------- */
    static final int T_EMERALD = 0, T_WHITE = 1, T_PRAYER = 2, T_AUTO = 3;
    static final String[] THEME_N = {"زمردي", "أبيض", "حسب الصلاة", "تلقائي"};

    /** الخلفية: شفافة (الأساسية)، زجاج أوضح، أو لون كامل من THEME_N. */
    static final int B_CLEAR = 0, B_GLASS = 1, B_SOLID = 2;
    static final String[] BACK_N = {"شفافة", "زجاج", "لون كامل"};
    /** حروف الشفاف والزجاج: مع وضع الجهاز، أو ثابتة. */
    static final int M_AUTO = 0, M_DAY = 1, M_NIGHT = 2;
    static final String[] MODE_N = {"تلقائي", "نهاري", "ليلي"};
    /** لون الشريط ووقت الصلاة؛ صفر = لون الشكل نفسه. */
    static final int[] ACCENT = {0, 0xFFE8BD62, 0xFF3FB27F, 0xFF4AA3DF, 0xFFF08A3C, 0xFFE06C9F, 0xFFFFFFFF};
    static final String[] ACCENT_N = {"أساسي", "ذهبي", "أخضر", "أزرق", "برتقالي", "وردي", "أبيض"};

    static final class Cfg {
        int back = B_CLEAR, mode = M_AUTO, theme = T_AUTO, accent = 0;
        boolean hijri = true, timer = true, arDigits = true, h12 = true, ampm = true, sunrise = false, extra = true;

        JSONObject json() {
            JSONObject o = new JSONObject();
            try {
                o.put("v", 3).put("back", back).put("mode", mode).put("accent", accent).put("theme", theme).put("hijri", hijri).put("timer", timer).put("ar", arDigits)
                 .put("h12", h12).put("ampm", ampm).put("sunrise", sunrise).put("extra", extra);
            } catch (Exception ignored) {}
            return o;
        }

        /** الإعدادات القديمة (قبل v3): بنحتفظ باختيارات المحتوى، والشكل بيبقى الأساسي الجديد. */
        static Cfg from(JSONObject o) {
            Cfg c = new Cfg();
            if (o == null) return c;
            c.hijri = o.optBoolean("hijri", c.hijri); c.timer = o.optBoolean("timer", c.timer);
            c.arDigits = o.optBoolean("ar", c.arDigits); c.h12 = o.optBoolean("h12", c.h12);
            c.ampm = o.optBoolean("ampm", c.ampm); c.extra = o.optBoolean("extra", c.extra);
            if (o.optInt("v", 1) < 3) return c;
            c.sunrise = o.optBoolean("sunrise", c.sunrise);
            c.back = pick(o, "back", c.back, BACK_N.length);
            c.mode = pick(o, "mode", c.mode, MODE_N.length);
            c.theme = pick(o, "theme", c.theme, THEME_N.length);
            c.accent = pick(o, "accent", c.accent, ACCENT.length);
            return c;
        }

        private static int pick(JSONObject o, String k, int fallback, int count) {
            int v = o.optInt(k, fallback);
            return v >= 0 && v < count ? v : fallback;
        }
    }

    static Cfg cfg(Context c, int id, int type) {
        try { String s = p(c).getString("cfg:" + id, null); if (s != null) return Cfg.from(new JSONObject(s)); } catch (Exception ignored) {}
        return new Cfg();
    }

    static void saveCfg(Context c, int id, Cfg cfg) { p(c).edit().putString("cfg:" + id, cfg.json().toString()).apply(); }

    static int dhikrIdx(Context c, int id) { return p(c).getInt("dh:" + id, -1); }
    static void setDhikrIdx(Context c, int id, int v) { p(c).edit().putInt("dh:" + id, v).apply(); }

    /* ---------------- التحديث ---------------- */
    static void refreshAll(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            for (Class<?> k : PROVIDERS) {
                int[] ids = m.getAppWidgetIds(new ComponentName(c, k));
                for (int id : ids) m.updateAppWidget(id, WidgetRender.build(c, id, typeOf(k)));
            }
        } catch (Exception ignored) {}
        OngoingNote.update(c);
        scheduleTick(c);
    }

    static int typeOf(Class<?> k) {
        for (int i = 0; i < PROVIDERS.length; i++) if (PROVIDERS[i] == k) return i;
        return 0;
    }

    static boolean any(Context c) {
        if (OngoingNote.on(c)) return true;
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (Class<?> k : PROVIDERS) if (m.getAppWidgetIds(new ComponentName(c, k)).length > 0) return true;
        return false;
    }

    /** منبّه يحدّث الويدجت عند الصلاة القادمة وعند منتصف الليل. */
    static void scheduleTick(Context c) {
        try {
            AlarmManager am = c.getSystemService(AlarmManager.class);
            Intent i = new Intent(c, WidgetTick.class).setAction(WidgetTick.ACT_TICK);
            PendingIntent pi = PendingIntent.getBroadcast(c, 7701, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            // تحريك شريط التقدّم كل ربع ساعة من غير ما نصحّي الجهاز: لو الشاشة مقفولة بيستنى لما تتفتح.
            PendingIntent slow = PendingIntent.getBroadcast(c, 7704, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            if (!any(c)) { am.cancel(pi); am.cancel(slow); return; }
            am.set(AlarmManager.RTC, System.currentTimeMillis() + AlarmManager.INTERVAL_FIFTEEN_MINUTES, slow);
            long now = System.currentTimeMillis(), at = Long.MAX_VALUE;
            JSONObject P = prayer(c);
            for (int d = 0; d < 2; d++) {
                PrayerCalc.Day D = PrayerCalc.day(P, d);
                for (long t : D.t) if (t > now + 500 && t < at) at = t;
            }
            java.util.Calendar mid = java.util.Calendar.getInstance(java.util.TimeZone.getTimeZone(P.optString("tz", "Asia/Riyadh")));
            mid.add(java.util.Calendar.DAY_OF_MONTH, 1);
            mid.set(java.util.Calendar.HOUR_OF_DAY, 0); mid.set(java.util.Calendar.MINUTE, 0); mid.set(java.util.Calendar.SECOND, 5);
            at = Math.min(at + 1000, mid.getTimeInMillis());
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) am.setAndAllowWhileIdle(AlarmManager.RTC, at, pi);
            else am.setExactAndAllowWhileIdle(AlarmManager.RTC, at, pi);
        } catch (Exception ignored) {}
    }
}

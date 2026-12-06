package dev.pages.wird_azkar.app;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffColorFilter;
import android.os.Build;
import android.os.SystemClock;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;

/** يرسم الويدجتات الخمس حسب إعدادات كل واحدة. */
final class WidgetRender {
    static final int NEXT = 0, TIMES = 1, FULL = 2, DHIKR = 3, MUSHAF = 4, DAY = 5;

    static final String[] DHIKR_LIST = {
        "سبحان الله وبحمده، سبحان الله العظيم",
        "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
        "اللهم صلِّ وسلِّم على نبينا محمد",
        "أستغفر الله العظيم وأتوب إليه",
        "لا حول ولا قوة إلا بالله",
        "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم",
        "رضيت بالله ربًّا، وبالإسلام دينًا، وبمحمد ﷺ نبيًّا",
        "سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر",
        "يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله ولا تكلني إلى نفسي طرفة عين",
        "اللهم إني أسألك العفو والعافية في الدنيا والآخرة",
        "ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار",
        "لا إله إلا أنت سبحانك إني كنت من الظالمين",
        "اللهم أعني على ذكرك وشكرك وحسن عبادتك",
        "يا مقلب القلوب ثبت قلبي على دينك",
        "اللهم إني أسألك علمًا نافعًا، ورزقًا طيبًا، وعملًا متقبلًا",
        "سبحان الله وبحمده، عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته",
        "اللهم إنك عفو تحب العفو فاعفُ عني",
        "رب اغفر لي وتب عليّ إنك أنت التواب الرحيم",
        "الحمد لله الذي بنعمته تتم الصالحات",
        "اللهم إني أعوذ بك من الهم والحزن، والعجز والكسل"
    };

    static RemoteViews build(Context c, int id, int type) {
        return render(c, WidgetData.cfg(c, id, type), type, id);
    }

    static int layout(int type) {
        switch (type) {
            case TIMES: return R.layout.w_times;
            case FULL: return R.layout.w_full;
            case DHIKR: return R.layout.w_dhikr;
            case MUSHAF: return R.layout.w_mushaf;
            case DAY: return R.layout.w_day;
            default: return R.layout.widget_wird;
        }
    }

    static final int[][] SIZE = {{170, 170}, {320, 165}, {320, 330}, {320, 120}, {170, 170}, {320, 160}};

    static int layoutFor(Context c, int type, WidgetData.Cfg g) {
        if (Build.VERSION.SDK_INT >= 26 && g.font > 0 && g.font < WidgetData.FONT_K.length) {
            String base = c.getResources().getResourceEntryName(layout(type));
            int id = c.getResources().getIdentifier(base + "_" + WidgetData.FONT_K[g.font], "layout", c.getPackageName());
            if (id != 0) return id;
        }
        return layout(type);
    }

    static RemoteViews render(Context c, WidgetData.Cfg g, int type, int id) {
        return render(c, g, type, id, 0, 0);
    }

    static RemoteViews render(Context c, WidgetData.Cfg g, int type, int id, int wDp, int hDp) {
        if (wDp <= 0 || hDp <= 0) {
            wDp = SIZE[type][0]; hDp = SIZE[type][1];
            if (id > 0) try {
                android.os.Bundle o = android.appwidget.AppWidgetManager.getInstance(c).getAppWidgetOptions(id);
                int w = o.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
                int h = o.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
                if (w > 0 && h > 0) { wDp = w; hDp = h; }
            } catch (Exception ignored) {}
        }
        boolean tallTimes = type == TIMES && hDp >= 145;
        RemoteViews v = new RemoteViews(c.getPackageName(), tallTimes ? R.layout.w_times_glass : layoutFor(c, type, g));
        v.setImageViewBitmap(R.id.w_bg, WidgetBg.draw(c, g, wDp, hDp));
        switch (type) {
            case TIMES: times(c, v, g, tallTimes, wDp); break;
            case FULL: full(c, v, g, hDp); break;
            case DHIKR: dhikr(c, v, g, id); break;
            case MUSHAF: mushaf(c, v, g); break;
            case DAY: day(c, v, g, wDp, hDp); break;
            default: next(c, v, g, hDp);
        }
        String path = type == DHIKR ? "/#library" : type == MUSHAF ? "/#mushaf" : "/#prayer";
        v.setOnClickPendingIntent(R.id.w_root, open(c, path, 3100 + id * 8 + type));
        return v;
    }

    /* ---------- الأنواع ---------- */

    private static void next(Context c, RemoteViews v, WidgetData.Cfg g, int heightDp) {
        JSONObject P = WidgetData.prayer(c);
        Nx n = nextOf(P);
        float s = Math.min(g.scale(), heightDp / 145f);
        tx(v, R.id.w_lbl, "الصلاة القادمة", g.muted(c), 12 * s);
        prayerHeading(c, v, g, n, R.id.w_name, 26 * s, heightDp >= 145);
        timer(v, g, c, n.t, 18 * s);
        tx(v, R.id.w_time, "الأذان " + fmt(n.t, P, g), g.muted(c), 13 * s);
        Nx pv = prevOf(P);
        show(v, R.id.w_prev, g.timer);
        tx(v, R.id.w_plbl, "مضى على " + name(pv.k, pv.fri) + "  ", g.muted(c), 11 * s);
        elapsed(v, g, c, pv.t, 11 * s);
        show(v, R.id.w_hijri, g.hijri);
        if (g.hijri) tx(v, R.id.w_hijri, hijri(P, g), g.muted(c), 11 * s);
    }

    private static void day(Context c, RemoteViews v, WidgetData.Cfg g, int wDp, int hDp) {
        float s = g.scale();
        int foot = g.timer ? Math.round(34 * s) : 0;
        v.setImageViewBitmap(R.id.w_art, WidgetDay.art(c, g, Math.max(120, wDp - 28), Math.max(60, hDp - 18 - foot)));
        show(v, R.id.w_foot, g.timer);
        if (!g.timer) return;
        JSONObject P = WidgetData.prayer(c);
        Nx n = nextOf(P);
        tx(v, R.id.w_nlbl, "باقي على " + name(n.k, n.fri), g.accent(c), 15 * s);
        timer(v, g, c, n.t, 16 * s);
        v.setTextColor(R.id.w_timer, g.accent(c));
    }

    private static void times(Context c, RemoteViews v, WidgetData.Cfg g, boolean tall, int widthDp) {
        JSONObject P = WidgetData.prayer(c);
        PrayerCalc.Day D = PrayerCalc.day(P, 0);
        Nx n = nextOf(P);
        float s = g.scale();
        tx(v, R.id.w_city, P.optString("name", ""), g.accent(c), 13 * s);
        String date = greg(P, g, "d MMMM");
        if (tall) {
            float rail = Math.min(s, widthDp / 320f);
            tx(v, R.id.w_date, date, g.fg(c), 11 * s);
            String lunar = g.hijri ? hijriPart(P, g, "d MMMM") : "";
            show(v, R.id.w_hijri, !lunar.isEmpty());
            tx(v, R.id.w_hijri, lunar, g.muted(c), 10 * s);
            prayerHeading(c, v, g, n, R.id.w_name, 35 * s, true);
            show(v, R.id.w_countdown, g.timer);
            tx(v, R.id.w_nlbl, "باقي", g.muted(c), 12 * s);
            timer(v, g, c, n.t, 13 * s);
            rows(c, v, g, P, D, n, 11 * rail, 13 * rail);
            for (int timeId : T_IDS) v.setInt(timeId, "setBackgroundResource", 0);
            if (n.t == D.t[n.k]) {
                v.setInt(T_IDS[n.k], "setBackgroundResource", R.drawable.widget_prayer_highlight);
                v.setTextColor(T_IDS[n.k], 0xFF18271E);
            }
        } else {
            String lunar = g.hijri ? hijri(P, g) : "";
            tx(v, R.id.w_date, lunar.isEmpty() ? date : date + "  ·  " + lunar, g.muted(c), 12 * s);
            rows(c, v, g, P, D, n, 12 * s, 15 * s);
        }
        show(v, R.id.c1, g.sunrise);
    }

    private static final int[] PRAYER_CALLIGRAPHY = {
        R.drawable.widget_calligraphy_fajr, 0, R.drawable.widget_calligraphy_dhuhr,
        R.drawable.widget_calligraphy_asr, R.drawable.widget_calligraphy_maghrib,
        R.drawable.widget_calligraphy_isha
    };

    private static void prayerHeading(Context c, RemoteViews v, WidgetData.Cfg g, Nx next,
                                      int textId, float textSize, boolean useArtwork) {
        int resource = !useArtwork || next.k == 2 && next.fri ? 0 : PRAYER_CALLIGRAPHY[next.k];
        String label = name(next.k, next.fri);
        int color = g.light(c) ? 0xFF193623 : g.accent(c);
        show(v, R.id.w_calligraphy, resource != 0);
        show(v, textId, resource == 0);
        if (resource == 0) {
            tx(v, textId, label, color, textSize);
            return;
        }
        Bitmap mask = BitmapFactory.decodeResource(c.getResources(), resource);
        Bitmap art = Bitmap.createBitmap(mask.getWidth(), mask.getHeight(), Bitmap.Config.ARGB_8888);
        Paint ink = new Paint(Paint.ANTI_ALIAS_FLAG);
        ink.setColorFilter(new PorterDuffColorFilter(color, PorterDuff.Mode.SRC_IN));
        new Canvas(art).drawBitmap(mask, 0, 0, ink);
        v.setImageViewBitmap(R.id.w_calligraphy, art);
        v.setContentDescription(R.id.w_calligraphy, label);
    }

    private static void full(Context c, RemoteViews v, WidgetData.Cfg g, int heightDp) {
        JSONObject P = WidgetData.prayer(c);
        PrayerCalc.Day D = PrayerCalc.day(P, 0), T = PrayerCalc.day(P, 1);
        Nx n = nextOf(P), pv = prevOf(P);
        float s = g.scale();
        tx(v, R.id.w_day, dayName(P, g), g.accent(c), 15 * s);
        String hijriDay = g.hijri ? hijriPart(P, g, "d") : "";
        show(v, R.id.w_hd, !hijriDay.isEmpty());
        show(v, R.id.w_hijri, !hijriDay.isEmpty());
        tx(v, R.id.w_hd, hijriDay, g.fg(c), 32 * s);
        tx(v, R.id.w_hijri, g.hijri ? hijriPart(P, g, "MMMM y") : "", g.fg(c), 12 * s);
        tx(v, R.id.w_greg, greg(P, g), g.muted(c), 12 * s);
        tx(v, R.id.w_city, P.optString("name", ""), g.fg(c), 14 * s);
        tx(v, R.id.w_plbl, "السابقة", g.muted(c), 11 * s);
        tx(v, R.id.w_pname, name(pv.k, pv.fri), g.fg(c), 15 * s);
        tx(v, R.id.w_nlbl, "القادمة", g.muted(c), 11 * s);
        prayerHeading(c, v, g, n, R.id.w_nname, 15 * s, heightDp >= 325 || !g.timer);
        timer(v, g, c, n.t, 16 * s);
        elapsed(v, g, c, pv.t, 16 * s);
        show(v, R.id.w_prev, g.timer);
        rows(c, v, g, P, D, n, 14 * s, 15 * s);
        show(v, R.id.r1, g.sunrise);
        show(v, R.id.w_extra, g.extra);
        show(v, R.id.w_div, g.extra);
        if (g.extra) {
            long night = T.t[0] - D.t[4];
            tx(v, R.id.w_ml, "منتصف الليل", g.muted(c), 13 * s);
            tx(v, R.id.w_mt, fmt(D.t[4] + night / 2, P, g), g.fg(c), 14 * s);
            tx(v, R.id.w_ll, "الثلث الأخير", g.muted(c), 13 * s);
            tx(v, R.id.w_lt, fmt(D.t[4] + night * 2 / 3, P, g), g.fg(c), 14 * s);
        }
    }

    static Nx prevOf(JSONObject P) {
        long now = System.currentTimeMillis();
        for (int d = 0; d >= -1; d--) {
            PrayerCalc.Day D = PrayerCalc.day(P, d);
            for (int k = 5; k >= 0; k--) if (D.t[k] <= now) { Nx n = new Nx(); n.k = k; n.t = D.t[k]; n.fri = D.fri; return n; }
        }
        Nx n = new Nx(); n.k = 5; n.t = now; return n;
    }

    private static void elapsed(RemoteViews v, WidgetData.Cfg g, Context c, long since, float sp) {
        v.setChronometer(R.id.w_ptimer, SystemClock.elapsedRealtime() - (System.currentTimeMillis() - since), null, true);
        if (Build.VERSION.SDK_INT >= 24) v.setChronometerCountDown(R.id.w_ptimer, false);
        v.setTextColor(R.id.w_ptimer, g.fg(c));
        v.setTextViewTextSize(R.id.w_ptimer, TypedValue.COMPLEX_UNIT_SP, sp);
    }

    static String hijriPart(JSONObject P, WidgetData.Cfg g, String pat) {
        if (Build.VERSION.SDK_INT < 24) return "";
        try {
            android.icu.util.ULocale L = new android.icu.util.ULocale("ar@calendar=islamic-umalqura");
            android.icu.text.SimpleDateFormat f = new android.icu.text.SimpleDateFormat(pat, L);
            f.setTimeZone(android.icu.util.TimeZone.getTimeZone(P.optString("tz", "Asia/Riyadh")));
            return dg(f.format(new java.util.Date()), g.arDigits);
        } catch (Exception e) { return ""; }
    }

    private static void dhikr(Context c, RemoteViews v, WidgetData.Cfg g, int id) {
        float s = g.scale();
        int i = WidgetData.dhikrIdx(c, id);
        if (i < 0) i = dayIndex();
        tx(v, R.id.w_lbl, "ذكر اليوم", g.accent(c), 12 * s);
        tx(v, R.id.w_next, "التالي ‹", g.accent(c), 12 * s);
        int[] D = {R.id.d0, R.id.d1, R.id.d2, R.id.d3, R.id.d4, R.id.d5};
        for (int k = 0; k < D.length; k++) tx(v, D[k], DHIKR_LIST[(i + k) % DHIKR_LIST.length], g.fg(c), 17 * s);
        v.setDisplayedChild(R.id.w_flip, 0);
        Intent nx = new Intent(c, WidgetTick.class).setAction(WidgetTick.ACT_NEXT).putExtra("id", id);
        if (id > 0) v.setOnClickPendingIntent(R.id.w_next, PendingIntent.getBroadcast(c, 5100 + id, nx, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
    }

    private static void mushaf(Context c, RemoteViews v, WidgetData.Cfg g) {
        float s = g.scale();
        int page = 1;
        try { page = Integer.parseInt(String.valueOf(WidgetData.get(c, "wird-mushaf-page")).replaceAll("\\D", "")); } catch (Exception ignored) {}
        page = Math.max(1, Math.min(604, page));
        String sura = WidgetData.get(c, "wird-mushaf-sura");
        tx(v, R.id.w_lbl, "المصحف", g.accent(c), 14 * s);
        tx(v, R.id.w_k, "آخر صفحة", g.muted(c), 12 * s);
        tx(v, R.id.w_sura, sura == null || sura.isEmpty() ? "ابدأ القراءة" : sura, g.fg(c), 19 * s);
        int juz = juzOf(page), pct; String label, right;
        tx(v, R.id.w_page, "صفحة " + dg(String.valueOf(page), g.arDigits) + "  ·  الجزء " + dg(String.valueOf(juz), g.arDigits), g.muted(c), 13 * s);
        try {
            JSONObject k = new JSONObject(WidgetData.get(c, "wird-khatma"));
            int sp = k.optInt("sp", 1), pos = Math.max(sp - 1, k.optInt("pos", sp - 1));
            pct = Math.max(0, Math.min(100, Math.round((pos - sp + 1) * 100f / Math.max(1, 604 - sp + 1))));
            label = "الختمة";
            int done = 0;
            for (int i = 0; i < 30; i++) { int end = i < 29 ? JUZ[i + 1] - 1 : 604; if (pos >= end) done = i + 1; }
            right = dg(done + " / 30", g.arDigits);
        } catch (Exception e) {
            pct = Math.round(page * 100f / 604);
            label = "تقدّمك في المصحف";
            right = dg(pct + "٪", g.arDigits);
        }
        tx(v, R.id.w_kh, label, g.fg(c), 14 * s);
        tx(v, R.id.w_khp, right, g.accent(c), 14 * s);
        v.setProgressBar(R.id.w_pb, 100, pct, false);
        if (Build.VERSION.SDK_INT >= 31) v.setColorStateList(R.id.w_pb, "setProgressTintList", ColorStateList.valueOf(g.accent(c)));
    }

    /* ---------- مساعدات ---------- */

    static final int[] JUZ = {1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582};

    static int juzOf(int page) { int j = 1; for (int i = 0; i < JUZ.length; i++) if (page >= JUZ[i]) j = i + 1; return j; }

    static final class Nx { int k; long t; boolean fri; }

    static Nx nextOf(JSONObject P) {
        long now = System.currentTimeMillis();
        for (int d = 0; d < 2; d++) {
            PrayerCalc.Day D = PrayerCalc.day(P, d);
            for (int k : new int[]{0, 2, 3, 4, 5}) {
                if (D.t[k] > now) { Nx n = new Nx(); n.k = k; n.t = D.t[k]; n.fri = D.fri; return n; }
            }
        }
        Nx n = new Nx(); n.k = 0; n.t = now + 3600e3 > 0 ? now + 3600_000L : now; return n;
    }

    private static final int[] N_IDS = {R.id.n0, R.id.n1, R.id.n2, R.id.n3, R.id.n4, R.id.n5};
    private static final int[] T_IDS = {R.id.t0, R.id.t1, R.id.t2, R.id.t3, R.id.t4, R.id.t5};

    private static void rows(Context c, RemoteViews v, WidgetData.Cfg g, JSONObject P, PrayerCalc.Day D, Nx n, float ns, float ts) {
        boolean nextToday = n.t == D.t[n.k];
        for (int k = 0; k < 6; k++) {
            boolean hi = nextToday && k == n.k;
            int col = hi ? g.accent(c) : g.fg(c);
            tx(v, N_IDS[k], name(k, D.fri), hi ? col : g.muted(c), ns);
            tx(v, T_IDS[k], fmt(D.t[k], P, g), col, ts);
        }
    }

    private static void timer(RemoteViews v, WidgetData.Cfg g, Context c, long at, float sp) {
        show(v, R.id.w_timer, g.timer);
        if (!g.timer) return;
        v.setChronometer(R.id.w_timer, SystemClock.elapsedRealtime() + (at - System.currentTimeMillis()), null, true);
        if (Build.VERSION.SDK_INT >= 24) v.setChronometerCountDown(R.id.w_timer, true);
        v.setTextColor(R.id.w_timer, g.fg(c));
        v.setTextViewTextSize(R.id.w_timer, TypedValue.COMPLEX_UNIT_SP, sp);
    }

    private static void tx(RemoteViews v, int id, String s, int color, float sp) {
        v.setTextViewText(id, s);
        v.setTextColor(id, color);
        v.setTextViewTextSize(id, TypedValue.COMPLEX_UNIT_SP, sp);
    }

    private static void show(RemoteViews v, int id, boolean on) { v.setViewVisibility(id, on ? View.VISIBLE : View.GONE); }

    static String name(int k, boolean fri) { return k == 2 && fri ? "الجمعة" : PrayerCalc.NAMES[k]; }

    static String fmt(long t, JSONObject P, WidgetData.Cfg g) {
        Calendar c = Calendar.getInstance(TimeZone.getTimeZone(P.optString("tz", "Asia/Riyadh")));
        c.setTimeInMillis(t + 30_000); // تقريب لأقرب دقيقة
        int h = c.get(Calendar.HOUR_OF_DAY), m = c.get(Calendar.MINUTE);
        String ap = h < 12 ? " ص" : " م";
        if (g.h12) { h = h % 12; if (h == 0) h = 12; }
        String s = h + ":" + (m < 10 ? "0" : "") + m + (g.h12 && g.ampm ? ap : "");
        return dg(s, g.arDigits);
    }

    static String dg(String s, boolean ar) {
        StringBuilder b = new StringBuilder();
        for (char ch : s.toCharArray()) {
            if (ar && ch >= '0' && ch <= '9') b.append((char) ('٠' + (ch - '0')));
            else if (!ar && ch >= '٠' && ch <= '٩') b.append((char) ('0' + (ch - '٠')));
            else b.append(ch);
        }
        return b.toString();
    }

    static String hijri(JSONObject P, WidgetData.Cfg g) {
        if (Build.VERSION.SDK_INT < 24) return "";
        try {
            android.icu.util.ULocale L = new android.icu.util.ULocale("ar@calendar=islamic-umalqura");
            android.icu.text.SimpleDateFormat f = new android.icu.text.SimpleDateFormat("d MMMM y", L);
            f.setTimeZone(android.icu.util.TimeZone.getTimeZone(P.optString("tz", "Asia/Riyadh")));
            return dg(f.format(new java.util.Date()) + " هـ", g.arDigits);
        } catch (Exception e) { return ""; }
    }

    static String greg(JSONObject P, WidgetData.Cfg g) {
        return greg(P, g, "d MMMM y");
    }

    private static String greg(JSONObject P, WidgetData.Cfg g, String pattern) {
        java.text.SimpleDateFormat f = new java.text.SimpleDateFormat(pattern, Locale.forLanguageTag("ar"));
        f.setTimeZone(TimeZone.getTimeZone(P.optString("tz", "Asia/Riyadh")));
        return dg(f.format(new java.util.Date()), g.arDigits);
    }

    static String dayName(JSONObject P, WidgetData.Cfg g) {
        java.text.SimpleDateFormat f = new java.text.SimpleDateFormat("EEEE", Locale.forLanguageTag("ar"));
        f.setTimeZone(TimeZone.getTimeZone(P.optString("tz", "Asia/Riyadh")));
        return f.format(new java.util.Date());
    }

    static int dayIndex() { return Calendar.getInstance().get(Calendar.DAY_OF_YEAR); }

    static PendingIntent open(Context c, String path, int req) {
        Intent i = new Intent(c, MainActivity.class).putExtra("wird_path", path)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, req, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
}

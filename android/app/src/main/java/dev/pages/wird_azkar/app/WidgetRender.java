package dev.pages.wird_azkar.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import androidx.core.content.res.ResourcesCompat;

import org.json.JSONObject;

import java.io.InputStream;
import java.util.Calendar;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;

/** يجهّز بيانات كل ويدجت ويحطّها على الرسم (WidgetArt) مع العدّاد الحيّ وروابط اللمس. */
final class WidgetRender {
    static final int NEXT = WidgetArt.NEXT, TIMES = WidgetArt.TIMES, FULL = WidgetArt.FULL,
        DHIKR = WidgetArt.DHIKR, MUSHAF = WidgetArt.MUSHAF, DAY = WidgetArt.DAY;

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

    static final int[][] SIZE = {{170, 170}, {340, 180}, {340, 370}, {340, 160}, {170, 170}, {340, 170}};

    static RemoteViews build(Context c, int id, int type) {
        WidgetData.Cfg g = WidgetData.cfg(c, id, type);
        Bundle o = null;
        try { o = AppWidgetManager.getInstance(c).getAppWidgetOptions(id); } catch (Exception ignored) {}
        int minW = o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
        int maxW = o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH);
        int minH = o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT);
        int maxH = o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        if (minW <= 0 || maxH <= 0) return render(c, g, type, id, SIZE[type][0], SIZE[type][1]);
        RemoteViews tall = render(c, g, type, id, minW, maxH);
        // الشاشة بالعرض: عرض أكبر وارتفاع أقل، فبترسم بمقاسها بدل ما الصورة تتمطّ.
        if (maxW <= 0 || minH <= 0 || maxW == minW && minH == maxH) return tall;
        return new RemoteViews(render(c, g, type, id, maxW, minH), tall);
    }

    static RemoteViews render(Context c, WidgetData.Cfg g, int type, int id, int wDp, int hDp) {
        android.util.DisplayMetrics dm = c.getResources().getDisplayMetrics();
        float density = dm.density;
        JSONObject P = WidgetData.prayer(c);
        Nx n = nextOf(P);
        WidgetArt.Model m = model(c, g, type, id, P, n);
        WidgetArt.Theme day = theme(g, n, false), night = theme(g, n, true);
        // أندرويد ١٢+: بنبعت الشكلين والشاشة الرئيسية بتبدّل بينهم لحظة ما وضع الجهاز يتغيّر، حتى لو التطبيق مقفول.
        boolean both = follows(g) && Build.VERSION.SDK_INT >= 31;
        if (!both && !isNight(c)) night = day;

        // النظام بيرفض ويدجت صورها أكبر من مرة ونص الشاشة؛ بنقسم المساحة على (بالطول/بالعرض) × (نهاري/ليلي).
        double limit = Math.min(1_200_000, 1.2 * dm.widthPixels * dm.heightPixels / (both ? 4 : 2));
        float k = Math.min(Math.min(density, 3f), (float) Math.sqrt(limit / (wDp * (double) hDp)));
        float round = radius(c, density);
        AppRes res = new AppRes(c);
        Bitmap nb = canvas(wDp, hDp, k);
        WidgetArt.Slot s = WidgetArt.draw(res, nb, k, type, night, m, wDp, hDp, round);

        RemoteViews v = new RemoteViews(c.getPackageName(), s.center ? R.layout.w_card_center : R.layout.w_card);
        int on = g.arDigits ? R.id.w_timer_ar : R.id.w_timer_en, off = g.arDigits ? R.id.w_timer_en : R.id.w_timer_ar;
        if (both) {
            Bitmap db = canvas(wDp, hDp, k);
            WidgetArt.draw(res, db, k, type, day, m, wDp, hDp, round);
            v.setIcon(R.id.w_bg, "setImageIcon", Icon.createWithBitmap(db), Icon.createWithBitmap(nb));
            v.setColorInt(on, "setTextColor", day.ink, night.ink);
        } else {
            v.setImageViewBitmap(R.id.w_bg, nb);
            v.setTextColor(on, night.ink);
        }
        v.setContentDescription(R.id.w_bg, describe(m, type));
        v.setViewVisibility(off, View.GONE);
        v.setViewVisibility(on, s.size > 0 ? View.VISIBLE : View.GONE);
        if (s.size > 0) {
            v.setViewPadding(R.id.w_slot, Math.round(s.l * density), Math.round(s.t * density),
                Math.round((wDp - s.r) * density), Math.round((hDp - s.b) * density));
            v.setChronometer(on, SystemClock.elapsedRealtime() + (n.t - System.currentTimeMillis()), null, true);
            if (Build.VERSION.SDK_INT >= 24) v.setChronometerCountDown(on, true);
            v.setTextViewTextSize(on, TypedValue.COMPLEX_UNIT_DIP, s.size);
        }
        String path = type == DHIKR ? "/#library" : type == MUSHAF ? "/#mushaf" : "/#prayer";
        v.setOnClickPendingIntent(R.id.w_root, open(c, path, 3100 + id * 8 + type));
        v.setViewVisibility(R.id.w_next_box, type == DHIKR ? View.VISIBLE : View.GONE);
        if (type == DHIKR && id > 0) {
            RectF r = WidgetArt.nextButton(wDp, hDp);
            v.setViewPadding(R.id.w_next_box, Math.round(r.left * density), Math.round(r.top * density), 0, 0);
            Intent nx = new Intent(c, WidgetTick.class).setAction(WidgetTick.ACT_NEXT).putExtra("id", id);
            v.setOnClickPendingIntent(R.id.w_next, PendingIntent.getBroadcast(c, 5100 + id, nx, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        }
        return v;
    }

    /* ---------- البيانات ---------- */

    private static final String[] ART = {"fajr", null, "dhuhr", "asr", "maghrib", "isha"};
    private static final String[] DAYS = {"الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"};
    private static final String[] DAYS_MARKED = {"الأَحَد", "الاثْنَيْن", "الثُّلَاثَاء", "الأَرْبِعَاء", "الخَمِيس", "الجُمُعَة", "السَّبْت"};

    private static WidgetArt.Model model(Context c, WidgetData.Cfg g, int type, int id, JSONObject P, Nx n) {
        WidgetArt.Model m = new WidgetArt.Model();
        m.name = name(n.k, n.fri);
        m.artKey = n.k == 2 && n.fri ? "jumuah" : ART[n.k];
        m.at = fmt(n.t, P, g);
        m.city = P.optString("name", "");
        m.timer = g.timer;
        Nx pv = prevOf(P);
        m.progress = n.t > pv.t ? (System.currentTimeMillis() - pv.t) / (float) (n.t - pv.t) : 0;

        PrayerCalc.Day D = PrayerCalc.day(P, 0);
        int[] ks = g.sunrise ? new int[]{0, 1, 2, 3, 4, 5} : new int[]{0, 2, 3, 4, 5};
        m.names = new String[ks.length]; m.times = new String[ks.length];
        for (int i = 0; i < ks.length; i++) {
            m.names[i] = name(ks[i], D.fri);
            m.times[i] = clock(D.t[ks[i]], P, g, false);
            if (n.t == D.t[n.k] && ks[i] == n.k) m.active = i;
        }

        Calendar now = Calendar.getInstance(TimeZone.getTimeZone(P.optString("tz", "Asia/Riyadh")));
        int wd = now.get(Calendar.DAY_OF_WEEK) - 1;
        m.day = DAYS[wd]; m.dayMarks = DAYS_MARKED[wd]; m.dayArt = wd == 5 ? "jumuah" : null;
        boolean lunar = g.hijri && Build.VERSION.SDK_INT >= 24;
        m.dateLine = lunar ? hijriPart(P, g, "d MMMM") : greg(P, g, "d MMMM");
        m.date = lunar ? greg(P, g, type == DAY ? "d MMMM" : "d MMMM y") : "";
        m.dayNumber = lunar ? hijriPart(P, g, "d") : greg(P, g, "d");
        m.month = lunar ? hijriPart(P, g, "MMMM y") : greg(P, g, "MMMM y");
        if (type == FULL && !lunar) m.date = greg(P, g, "y");

        if (g.extra) {
            long night = PrayerCalc.day(P, 1).t[0] - D.t[4];
            m.extraA = "منتصف الليل"; m.extraATime = clock(D.t[4] + night / 2, P, g, false);
            m.extraB = "الثلث الأخير"; m.extraBTime = clock(D.t[4] + night * 2 / 3, P, g, false);
        }
        if (type == DHIKR) {
            int i = WidgetData.dhikrIdx(c, id);
            m.dhikr = DHIKR_LIST[(i < 0 ? dayIndex() : i) % DHIKR_LIST.length];
        }
        if (type == MUSHAF) reading(c, g, m);
        return m;
    }

    private static void reading(Context c, WidgetData.Cfg g, WidgetArt.Model m) {
        int page = 0;
        try { page = Integer.parseInt(String.valueOf(WidgetData.get(c, "wird-mushaf-page")).replaceAll("\\D", "")); } catch (Exception ignored) {}
        String sura = WidgetData.get(c, "wird-mushaf-sura");
        boolean started = page > 0 && sura != null && !sura.isEmpty();
        page = Math.max(1, Math.min(604, page));
        int n = started ? Surahs.number(sura) : 1;
        m.suraArt = n > 0 ? "s" + n : null;
        m.sura = started ? sura : "";
        m.readLabel = started ? "أكمل القراءة" : "ابدأ القراءة";
        m.page = "صفحة " + dg(String.valueOf(page), g.arDigits) + "، الجزء " + dg(String.valueOf(juzOf(page)), g.arDigits);
        m.read = started ? page / 604f : 0;
        try {
            String raw = WidgetData.get(c, "wird-khatma");
            if (raw != null) {
                JSONObject k = new JSONObject(raw);
                int sp = k.optInt("sp", 1), pos = Math.max(sp - 1, k.optInt("pos", sp - 1));
                m.read = Math.max(0, Math.min(1, (pos - sp + 1) / (float) Math.max(1, 604 - sp + 1)));
            }
        } catch (Exception ignored) {}
        m.percent = dg(Math.round(m.read * 100) + "٪", g.arDigits);
    }

    /** وصف منطوق لقارئ الشاشة، لأن المحتوى مرسوم على صورة. */
    private static String describe(WidgetArt.Model m, int type) {
        if (type == DHIKR) return "ذكر اليوم: " + m.dhikr;
        if (type == MUSHAF) return m.readLabel + " " + m.sura + "، " + m.page + "، " + m.percent;
        StringBuilder b = new StringBuilder("الصلاة القادمة " + m.name + " " + m.at);
        if (type == DAY || type == FULL) b.insert(0, m.day + " " + m.dateLine + "، ");
        if (type != NEXT) for (int i = 0; i < m.names.length; i++) b.append("، ").append(m.names[i]).append(" ").append(m.times[i]);
        return b.toString();
    }

    /* ---------- الألوان والموارد ---------- */

    private static Bitmap canvas(int wDp, int hDp, float k) {
        return Bitmap.createBitmap(Math.max(1, Math.round(wDp * k)), Math.max(1, Math.round(hDp * k)), Bitmap.Config.ARGB_8888);
    }

    private static boolean isNight(Context c) {
        return (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    /** ألوان الويدجت للنهار أو الليل؛ لو الاختيار ثابت بترجع نفس الشكل في الحالتين. */
    static WidgetArt.Theme theme(WidgetData.Cfg g, Nx n, boolean night) {
        WidgetArt.Theme t;
        if (g.back == WidgetData.B_SOLID) {
            t = g.theme == WidgetData.T_WHITE ? WidgetArt.WHITE
                : g.theme == WidgetData.T_PRAYER ? WidgetArt.PRAYER[n.k]
                : g.theme == WidgetData.T_AUTO && !night ? WidgetArt.WHITE : WidgetArt.EMERALD;
        } else {
            WidgetArt.Theme[] pair = g.back == WidgetData.B_GLASS ? WidgetArt.GLASS : WidgetArt.CLEAR;
            t = pair[g.mode == WidgetData.M_NIGHT || g.mode == WidgetData.M_AUTO && night ? 1 : 0];
        }
        int a = WidgetData.ACCENT[g.accent];
        return a == 0 ? t : t.accent(a);
    }

    private static boolean follows(WidgetData.Cfg g) {
        return g.back == WidgetData.B_SOLID ? g.theme == WidgetData.T_AUTO : g.mode == WidgetData.M_AUTO;
    }

    /** استدارة النظام على أندرويد ١٢+ علشان الحافة ما تتقصّش. */
    private static float radius(Context c, float density) {
        if (Build.VERSION.SDK_INT >= 31) try {
            float r = c.getResources().getDimension(android.R.dimen.system_app_widget_background_radius) / density;
            return Math.max(16, Math.min(28, r));
        } catch (Exception ignored) {}
        return 24;
    }

    private static final class AppRes implements WidgetArt.Res {
        private static final Map<Integer, Typeface> FONTS = new HashMap<>();
        private final Context c;
        AppRes(Context c) { this.c = c; }

        @Override public Bitmap art(String key) {
            if (key == null) return null;
            int id;
            switch (key) {
                case "fajr": id = R.drawable.w_name_fajr; break;
                case "dhuhr": id = R.drawable.w_name_dhuhr; break;
                case "asr": id = R.drawable.w_name_asr; break;
                case "maghrib": id = R.drawable.w_name_maghrib; break;
                case "isha": id = R.drawable.w_name_isha; break;
                case "jumuah": id = R.drawable.w_name_jumuah; break;
                default:
                    try (InputStream in = c.getAssets().open("widget/" + key + ".png")) { return BitmapFactory.decodeStream(in); }
                    catch (Exception e) { return null; }
            }
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inScaled = false;
            return BitmapFactory.decodeResource(c.getResources(), id, o);
        }
        @Override public Typeface text(boolean strong) { return font(strong ? R.font.wird_rounded_600 : R.font.wird_rounded_500, strong); }
        @Override public Typeface naskh() { return font(R.font.amiri_bold, true); }

        private synchronized Typeface font(int id, boolean bold) {
            Typeface t = FONTS.get(id);
            if (t == null) {
                try { t = ResourcesCompat.getFont(c, id); } catch (Exception ignored) {}
                if (t == null) t = bold ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT;
                FONTS.put(id, t);
            }
            return t;
        }
    }

    /* ---------- مساعدات ---------- */

    static Nx prevOf(JSONObject P) {
        long now = System.currentTimeMillis();
        for (int d = 0; d >= -1; d--) {
            PrayerCalc.Day D = PrayerCalc.day(P, d);
            for (int k = 5; k >= 0; k--) if (D.t[k] <= now) { Nx n = new Nx(); n.k = k; n.t = D.t[k]; n.fri = D.fri; return n; }
        }
        Nx n = new Nx(); n.k = 5; n.t = now; return n;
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

    static String name(int k, boolean fri) { return k == 2 && fri ? "الجمعة" : PrayerCalc.NAMES[k]; }

    static String fmt(long t, JSONObject P, WidgetData.Cfg g) { return clock(t, P, g, g.ampm); }

    private static String clock(long t, JSONObject P, WidgetData.Cfg g, boolean ampm) {
        Calendar c = Calendar.getInstance(TimeZone.getTimeZone(P.optString("tz", "Asia/Riyadh")));
        c.setTimeInMillis(t + 30_000); // تقريب لأقرب دقيقة
        int h = c.get(Calendar.HOUR_OF_DAY), m = c.get(Calendar.MINUTE);
        String ap = h < 12 ? " ص" : " م";
        if (g.h12) { h = h % 12; if (h == 0) h = 12; }
        String s = h + ":" + (m < 10 ? "0" : "") + m + (g.h12 && ampm ? ap : "");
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

    private static String greg(JSONObject P, WidgetData.Cfg g, String pattern) {
        java.text.SimpleDateFormat f = new java.text.SimpleDateFormat(pattern, Locale.forLanguageTag("ar"));
        f.setTimeZone(TimeZone.getTimeZone(P.optString("tz", "Asia/Riyadh")));
        return dg(f.format(new java.util.Date()), g.arDigits);
    }

    static int dayIndex() { return Calendar.getInstance().get(Calendar.DAY_OF_YEAR); }

    static PendingIntent open(Context c, String path, int req) {
        Intent i = new Intent(c, MainActivity.class).putExtra("wird_path", path)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, req, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
}

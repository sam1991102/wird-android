package dev.pages.wird_azkar.app;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;

import java.util.ArrayList;
import java.util.List;

/**
 * رسم الويدجت كلها على صورة واحدة بمقاسات dp. العدّاد بس هو العنصر الحيّ، ومكانه بيرجع في {@link Slot}
 * علشان يفضل يعدّ بالثانية من غير ما نعيد الرسم.
 */
final class WidgetArt {
    static final int NEXT = 0, TIMES = 1, FULL = 2, DHIKR = 3, MUSHAF = 4, DAY = 5;

    /** اللوحات والخطوط من التطبيق. */
    interface Res {
        /** صورة قناتها الحمراء الحروف والخضراء العلامات، أو null. */
        Bitmap art(String key);
        Typeface text(boolean strong);
        Typeface naskh();
    }

    /** ألوان الويدجت: الخلفية بتدرّج هادي، والعلامات والشريط بلون التمييز. */
    static final class Theme {
        final int top, bottom, edge, ink, mark, muted, track, accent, on;
        /** هالة خفيفة ورا الكلام فوق صورة الشاشة؛ صفر = من غير. */
        final int halo;
        Theme(int top, int bottom, int edge, int ink, int mark, int muted, int track, int accent, int on) {
            this(top, bottom, edge, ink, mark, muted, track, accent, on, 0);
        }
        Theme(int top, int bottom, int edge, int ink, int mark, int muted, int track, int accent, int on, int halo) {
            this.top = top; this.bottom = bottom; this.edge = edge; this.ink = ink; this.mark = mark;
            this.muted = muted; this.track = track; this.accent = accent; this.on = on; this.halo = halo;
        }
        /** نفس الألوان بلون زخارف مختلف؛ المستطيل اللي ورا الوقت بياخد لون كلام مناسب ليه. */
        Theme accent(int color) {
            double l = (.299 * ((color >> 16) & 255) + .587 * ((color >> 8) & 255) + .114 * (color & 255)) / 255;
            return new Theme(top, bottom, edge, ink, color, muted, track, color, l > .55 ? 0xFF17271F : 0xFFFFFFFF, halo);
        }
        private static Theme prayer(int top, int bottom, int accent, int track) {
            return new Theme(top, bottom, 0x26FFFFFF, 0xFFFFFFFF, accent, 0xFFEFEAF0, track, accent, 0xFF17271F);
        }
    }

    static final Theme EMERALD = new Theme(0xFF12614A, 0xFF083427, 0x26FFFFFF, 0xFFFFFFFF, 0xFFE8BD62, 0xFFCFE3DA, 0xFF2F6F5B, 0xFFE8BD62, 0xFF17271F);
    static final Theme WHITE = new Theme(0xFFFFFFFF, 0xFFFFFFFF, 0x1F0A4937, 0xFF0A4937, 0xFFC4871A, 0xFF3F5A50, 0xFFD3E2DB, 0xFF0C6249, 0xFFFFFFFF);
    /** شفاف: طبقة خفيفة بس، وصورة الشاشة باينة. [نهاري، ليلي] */
    static final Theme[] CLEAR = {
        new Theme(0x8CFFFFFF, 0x80FFFFFF, 0xB3FFFFFF, 0xFF08291F, 0xFF8A5200, 0xFF173D31, 0x4008291F, 0xFF0C6249, 0xFFFFFFFF, 0x59FFFFFF),
        new Theme(0x40000000, 0x59000000, 0x40FFFFFF, 0xFFFFFFFF, 0xFFFFD67E, 0xFFF3F5F3, 0x59FFFFFF, 0xFFFFD67E, 0xFF17271F, 0x40000000)};
    /** زجاج أوضح للصور المزدحمة. [نهاري، ليلي] */
    static final Theme[] GLASS = {
        new Theme(0xD9FFFFFF, 0xCCF1F5F3, 0xE6FFFFFF, 0xFF08291F, 0xFF9A5F00, 0xFF2B4B40, 0x3308291F, 0xFF0C6249, 0xFFFFFFFF),
        new Theme(0xB31A2622, 0xC70B1310, 0x40FFFFFF, 0xFFFFFFFF, 0xFFFFD67E, 0xFFE3E9E5, 0x40FFFFFF, 0xFFFFD67E, 0xFF17271F)};
    /** لون لكل صلاة بترتيب PrayerCalc: الفجر، الشروق، الظهر، العصر، المغرب، العشاء. */
    static final Theme[] PRAYER = {
        Theme.prayer(0xFF24408F, 0xFF101F52, 0xFFFFD27A, 0xFF3F57A3),
        Theme.prayer(0xFF24408F, 0xFF101F52, 0xFFFFD27A, 0xFF3F57A3),
        Theme.prayer(0xFF0B7A9C, 0xFF07435C, 0xFFFFDC6B, 0xFF2F8FAD),
        Theme.prayer(0xFFA3560F, 0xFF5E2C06, 0xFFFFD584, 0xFFB97533),
        Theme.prayer(0xFF94244A, 0xFF4C0F28, 0xFFFFC08A, 0xFFAB4A6B),
        Theme.prayer(0xFF50379C, 0xFF24164F, 0xFFE3CDFF, 0xFF6C55B3)};

    static final class Model {
        String city = "", artKey, name = "", at = "";
        boolean timer = true;
        /** ما مضى من المدة بين الصلاتين: ٠ – ١. */
        float progress;
        String[] names = {}, times = {};
        int active = -1;
        String day = "", dayMarks = "", dayArt, dayNumber = "", month = "", date = "", dateLine = "";
        String extraA, extraATime, extraB, extraBTime;
        String sura = "", suraArt, page = "", percent = "", readLabel = "";
        float read;
        String dhikr = "";
    }

    /** مكان العدّاد بالـ dp؛ size = صفر لو مفيش عدّاد. */
    static final class Slot { float l, t, r, b, size; boolean center; }

    private final Res res;
    private final Canvas c;
    private final Theme th;
    private final Model m;
    private final float w, h;
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    final Slot slot = new Slot();

    private WidgetArt(Res res, Canvas c, Theme th, Model m, float w, float h) {
        this.res = res; this.c = c; this.th = th; this.m = m; this.w = w; this.h = h;
    }

    static Slot draw(Res res, Bitmap out, float scale, int type, Theme th, Model m, float w, float h, float radius) {
        Canvas c = new Canvas(out);
        c.scale(scale, scale);
        WidgetArt a = new WidgetArt(res, c, th, m, w, h);
        a.card(radius);
        switch (type) {
            case TIMES: a.times(); break;
            case FULL: if (h >= 270) a.full(); else a.times(); break;
            case DHIKR: a.dhikr(); break;
            case MUSHAF: a.mushaf(); break;
            case DAY: a.day(); break;
            default: a.next();
        }
        return a.slot;
    }

    /* ---------- الأشكال ---------- */

    private void next() {
        if (h < 118 && w >= 220) { strip(); return; }
        float pad = pad(), bar = h - pad - 6;
        boolean head = h >= 140;
        if (head) pair(m.city, m.timer ? m.at : "", 14, pad + 9);
        float clock = Math.min(36, h * .2f);
        name(pad, head ? pad + 20 : pad - 4, w - pad, bar - 6 - clock, CENTER);
        clock(pad, bar - 4 - clock, w - pad, bar - 4, Math.min(clock * .8f, w * .17f), true);
        bar(bar, m.progress);
    }

    /** نفس «الصلاة القادمة» لما تتمدّ بالعرض في صف واحد. */
    private void strip() {
        float pad = 20;
        name(w * .56f, 8, w - pad, h - 8, RIGHT);
        boolean at = m.timer && w >= 300;
        if (at) text(m.at, w * .485f, h / 2, 17, th.muted, false, CENTER);
        clock(pad, 0, w * (at ? .38f : .5f), h, Math.min(29, h * .4f), false);
    }

    private void times() {
        float pad = pad(), foot = h >= 150 ? 20 : 12, bar = h - foot - 6;
        if (h < 128) {
            float y = Math.max(6, (h - 52) / 2);
            rows(y);
            return;
        }
        float rows = bar - 12 - 52, top = 12, area = rows - 8 - top;
        name(w * .45f, top, w - pad, top + area, RIGHT);
        boolean lines = area >= 74;
        float mid = top + area / 2;
        if (lines) {
            text(m.city, pad, mid - 32, 14, th.muted, false, LEFT);
            text(m.dateLine, pad, mid + 28, 15, th.muted, false, LEFT);
        }
        clock(pad, mid - 20, w * .44f, mid + 20, Math.min(34, w * .1f), false);
        rows(rows);
        bar(bar, m.progress);
    }

    private void full() {
        float pad = 20, y = pad + 12;
        text(m.day + (m.dateLine.isEmpty() ? "" : " " + m.dateLine), w - pad, y, 18, th.ink, true, RIGHT);
        text(m.date, w - pad, y + 22, 14, th.muted, false, RIGHT);
        text(m.city, pad, y, 14, th.muted, false, LEFT);
        boolean extra = m.extraA != null;
        float bottom = h - 20 - (extra ? 30 : 0), bar = bottom - 6, rows = bar - 14 - 52, clock = rows - 12 - 42;
        name(pad, y + 34, w - pad, clock - 2, CENTER);
        clock(pad, clock, w - pad, clock + 42, 37, true);
        rows(rows);
        bar(bar, m.progress);
        if (!extra) return;
        float ly = h - 28;
        labelled(m.extraA, m.extraATime, w - pad, ly, true);
        labelled(m.extraB, m.extraBTime, pad, ly, false);
    }

    private void day() {
        float pad = 20;
        boolean rows = h >= 150;
        float foot = h - 18 - 52, bottom = rows ? foot - 6 : h - 8, top = rows ? 10 : 8, mid = (top + bottom) / 2;
        Bitmap a = m.dayArt == null ? null : res.art(m.dayArt);
        if (a != null) art(a, w * .42f, top, w - pad, bottom, RIGHT);
        else {
            float size = Math.min((bottom - top) * .62f, w * .17f);
            twoTone(m.dayMarks, m.day, w - pad, mid + size * .02f, size);
        }
        float left = pad + Math.min(56, w * .16f), big = Math.min(54, (bottom - top) * .56f);
        text(m.dayNumber, left, mid - big * .34f, big, th.ink, true, CENTER);
        text(m.month, left, mid + big * .42f, 15, th.muted, false, CENTER);
        if (bottom - top >= 84) text(m.date, left, mid + big * .42f + 18, 13, th.muted, false, CENTER);
        if (rows) rows(foot);
    }

    private void mushaf() {
        float pad = pad();
        Bitmap a = m.suraArt == null ? null : res.art(m.suraArt);
        if (h < 118 && w >= 220) {
            if (a != null) art(a, w * .42f, 10, w - pad, h - 16, RIGHT);
            else naskh(m.sura, w - pad, h / 2 - 4, 26, RIGHT);
            text(m.page, pad, h / 2 - 9, 14, th.muted, false, LEFT);
            text(m.readLabel + " " + m.percent, pad, h / 2 + 11, 14, th.ink, true, LEFT);
            return;
        }
        float bar = h - pad - 6;
        boolean head = h >= 130;
        if (head) pair(m.readLabel, m.percent, 14, pad + 9);
        float top = head ? pad + 22 : pad, bottom = bar - 32;
        if (a != null) art(a, pad - 4, top, w - pad + 4, bottom, CENTER);
        else naskh(m.sura, w / 2, (top + bottom) / 2, Math.min(30, w * .16f), CENTER);
        text(m.page, w / 2, bar - 17, Math.min(15, w * .082f), th.muted, false, CENTER);
        bar(bar, m.read);
    }

    private void dhikr() {
        float pad = 20;
        boolean tools = h >= 110;
        float bottom = tools ? h - 62 : h - 8, left = tools ? pad : 104;
        if (tools) text("ذكر اليوم", w - pad, h - 36, 14, th.muted, false, RIGHT);
        RectF b = nextButton(w, h);
        p.setColor(th.accent);
        c.drawRoundRect(b, b.height() / 2, b.height() / 2, p);
        text("التالي", b.centerX(), b.centerY(), 16, th.on, true, CENTER);
        float top = tools ? 14 : 8, size = 27;
        List<String> lines;
        for (; ; size -= 1) {
            lines = wrap(m.dhikr, size, w - pad - left);
            if (size <= 13 || lines.size() * size * 1.75f <= bottom - top) break;
        }
        // كلمة وحيدة في سطر تاني شكلها وحش: نصغّر شوية لو الذكر هيكمّل في سطر واحد.
        if (lines.size() == 2) for (float one = size; one >= 18; one -= 1)
            if (wrap(m.dhikr, one, w - pad - left).size() == 1) { size = one; lines = wrap(m.dhikr, one, w - pad - left); break; }
        float step = size * 1.75f, y = (top + bottom) / 2 - (lines.size() - 1) * step / 2;
        for (String s : lines) { naskh(s, (left + w - pad) / 2, y, size, CENTER); y += step; }
    }

    /** زر «التالي»: نفس المستطيل في الرسم وفي منطقة اللمس. */
    static RectF nextButton(float w, float h) {
        return h >= 110 ? new RectF(18, h - 58, 18 + 80, h - 14) : new RectF(14, h / 2 - 22, 14 + 76, h / 2 + 22);
    }

    /* ---------- عناصر مشتركة ---------- */

    private static final float[][] AROUND = {{-1, 0}, {1, 0}, {0, -1}, {0, 1.2f}, {-.7f, .8f}, {.7f, .8f}};

    private static final int LEFT = 0, CENTER = 1, RIGHT = 2;

    private float pad() { return w < 230 ? Math.max(12, w * .1f) : 20; }

    private void card(float r) {
        RectF R = new RectF(.5f, .5f, w - .5f, h - .5f);
        p.setShader(new LinearGradient(0, 0, h * .3f, h, th.top, th.bottom, Shader.TileMode.CLAMP));
        c.drawRoundRect(R, r, r, p);
        p.setShader(null);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(1);
        p.setColor(th.edge);
        c.drawRoundRect(R, r, r, p);
        p.setStyle(Paint.Style.FILL);
    }

    private void rows(float y) {
        int n = m.names.length;
        if (n == 0) return;
        float side = Math.min(14, pad() - 4), cell = (w - 2 * side) / n, name = Math.min(15, cell * .24f), time = Math.min(16.5f, cell * .27f);
        for (int i = 0; i < n; i++) {
            float x = w - side - cell * (i + .5f);
            boolean on = i == m.active;
            text(m.names[i], x, y + 10, name, on ? th.ink : th.muted, on, CENTER);
            if (on) {
                float half = Math.min(cell / 2 - 2, 31);
                p.setColor(th.accent);
                c.drawRoundRect(new RectF(x - half, y + 25, x + half, y + 52), 13.5f, 13.5f, p);
            }
            text(m.times[i], x, y + 38.5f, time, on ? th.on : th.ink, on, CENTER);
        }
    }

    private void bar(float y, float v) {
        float pad = pad(), len = w - 2 * pad;
        p.setColor(th.track);
        c.drawRoundRect(new RectF(pad, y, w - pad, y + 6), 3, 3, p);
        p.setColor(th.accent);
        c.drawRoundRect(new RectF(w - pad - Math.max(6, len * Math.max(0, Math.min(1, v))), y, w - pad, y + 6), 3, 3, p);
    }

    private void pair(String right, String left, float size, float y) {
        text(right, w - pad(), y, size, th.muted, false, RIGHT);
        text(left, pad(), y, size, th.muted, false, LEFT);
    }

    private void labelled(String label, String value, float x, float y, boolean right) {
        if (label == null) return;
        float gap = 5;
        if (right) {
            text(label, x, y, 14, th.muted, false, RIGHT);
            text(value, x - width(label, 14, false) - gap, y, 14, th.ink, true, RIGHT);
        } else {
            text(value, x, y, 14, th.ink, true, LEFT);
            text(label, x + width(value, 14, true) + gap, y, 14, th.muted, false, LEFT);
        }
    }

    private void name(float l, float t, float r, float b, int align) {
        Bitmap a = res.art(m.artKey);
        if (a != null) art(a, l, t, r, b, align);
        else naskh(m.name, align == CENTER ? (l + r) / 2 : r, (t + b) / 2, (b - t) * .5f, align);
    }

    private void clock(float l, float t, float r, float b, float size, boolean center) {
        if (!m.timer) {
            text(m.at, center ? (l + r) / 2 : l, (t + b) / 2, size * .86f, th.ink, true, center ? CENTER : LEFT);
            return;
        }
        slot.l = l; slot.t = t; slot.r = r; slot.b = b; slot.size = size; slot.center = center;
    }

    /** لوحة خطاط بلونين جوه المستطيل من غير ما نسبتها تتغيّر. */
    private void art(Bitmap a, float l, float t, float r, float b, int align) {
        float k = Math.min((r - l) / a.getWidth(), (b - t) / a.getHeight());
        if (k <= 0) return;
        float aw = a.getWidth() * k, ah = a.getHeight() * k;
        float x = align == RIGHT ? r - aw : align == LEFT ? l : (l + r - aw) / 2, y = (t + b - ah) / 2;
        RectF R = new RectF(x, y, x + aw, y + ah);
        if (th.halo != 0) for (float[] d : AROUND) {
            RectF H = new RectF(x + d[0], y + d[1], x + aw + d[0], y + ah + d[1]);
            layer(a, H, th.halo, 1);
            layer(a, H, th.halo, 0);
        }
        layer(a, R, th.mark, 1);
        layer(a, R, th.ink, 0);
    }

    private void layer(Bitmap a, RectF R, int color, int channel) {
        float alpha = (color >>> 24) / 255f;
        p.setColor(0xFF000000);
        p.setColorFilter(new ColorMatrixColorFilter(new float[]{
            0, 0, 0, 0, (color >> 16) & 255, 0, 0, 0, 0, (color >> 8) & 255, 0, 0, 0, 0, color & 255,
            channel == 0 ? alpha : 0, channel == 1 ? alpha : 0, 0, 0, 0}));
        c.drawBitmap(a, null, R, p);
        p.setColorFilter(null);
    }

    private float width(String s, float size, boolean strong) {
        p.setTypeface(res.text(strong)); p.setTextSize(size);
        return p.measureText(s);
    }

    private void text(String s, float x, float mid, float size, int color, boolean strong, int align) {
        p.setTypeface(res.text(strong));
        put(s, x, mid + size * .3f, size, color, align);
    }

    private void naskh(String s, float x, float mid, float size, int align) {
        p.setTypeface(res.naskh());
        put(s, x, mid + size * .22f, size, th.ink, align);
    }

    /** التشكيل بلون التمييز وفوقه الحروف نفسها من غير تشكيل. */
    private void twoTone(String marks, String plain, float x, float mid, float size) {
        p.setTypeface(res.naskh());
        put(marks, x, mid + size * .22f, size, th.mark, RIGHT);
        put(plain, x, mid + size * .22f, size, th.ink, RIGHT);
    }

    private void put(String s, float x, float base, float size, int color, int align) {
        if (s == null || s.isEmpty()) return;
        p.setTextSize(size);
        p.setTextAlign(align == LEFT ? Paint.Align.LEFT : align == RIGHT ? Paint.Align.RIGHT : Paint.Align.CENTER);
        if (th.halo != 0 && color != th.on) {
            p.setColor(th.halo);
            for (float[] d : AROUND) c.drawText(s, x + d[0], base + d[1], p);
        }
        p.setColor(color);
        c.drawText(s, x, base, p);
    }

    private List<String> wrap(String s, float size, float max) {
        p.setTypeface(res.naskh()); p.setTextSize(size);
        List<String> out = new ArrayList<>();
        String line = "";
        for (String word : s.split(" ")) {
            String next = line.isEmpty() ? word : line + " " + word;
            if (!line.isEmpty() && p.measureText(next) > max) { out.add(line); line = word; }
            else line = next;
        }
        out.add(line);
        return out;
    }
}

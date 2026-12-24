package dev.pages.wird_azkar.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.CompoundButton;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;

import java.util.Arrays;

/** شاشة إعدادات الويدجت مع معاينة حيّة. تظهر عند الإضافة (اختياري) وعند «إعادة الضبط» بالضغط المطوّل. */
public class WidgetConfigActivity extends Activity {
    private static final int BG = 0xFF0B1F19, CARD = 0xFF143329, FG = 0xFFFFFFFF, MUTED = 0xB3FFFFFF, IVORY = 0xFFF4EBD9;
    private int id, type;
    private WidgetData.Cfg cfg;
    private FrameLayout preview;

    /** لون شريط الحالة والتنقل: على أندرويد ١٥+ الشاشة من حافة لحافة وأندرويد بيتجاهل اللون أصلًا. */
    @SuppressWarnings("deprecation")
    private void barColors() {
        if (android.os.Build.VERSION.SDK_INT >= 35) return;
        getWindow().setStatusBarColor(BG);
        getWindow().setNavigationBarColor(BG);
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setResult(RESULT_CANCELED);
        id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        if (id == AppWidgetManager.INVALID_APPWIDGET_ID) { finish(); return; }
        android.appwidget.AppWidgetProviderInfo info = AppWidgetManager.getInstance(this).getAppWidgetInfo(id);
        type = 0;
        if (info != null) for (int i = 0; i < WidgetData.PROVIDERS.length; i++)
            if (info.provider.getClassName().equals(WidgetData.PROVIDERS[i].getName())) type = i;
        cfg = WidgetData.cfg(this, id, type);
        barColors();
        setContentView(ui());
        draw();
    }

    private View ui() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(BG);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        root.setFitsSystemWindows(true);

        TextView title = t("إعدادات الويدجت", 20, FG, true);
        title.setPadding(dp(20), dp(16), dp(20), dp(4));
        root.addView(title);
        TextView sub = t(new String[]{"الصلاة القادمة", "المواقيت", "الويدجت الشامل", "ذكر", "المصحف والختمة", "اليوم والمواقيت"}[type], 13, MUTED, false);
        sub.setPadding(dp(20), 0, dp(20), dp(10));
        root.addView(sub);

        preview = new FrameLayout(this);
        int h = WidgetRender.SIZE[type][1] + 20;
        LinearLayout.LayoutParams pl = new LinearLayout.LayoutParams(type == WidgetRender.NEXT || type == WidgetRender.MUSHAF ? dp(WidgetRender.SIZE[type][0] + 20) : ViewGroup.LayoutParams.MATCH_PARENT, dp(h));
        pl.gravity = Gravity.CENTER_HORIZONTAL;
        pl.setMargins(dp(12), dp(4), dp(12), dp(12));
        GradientDrawable chk = new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[]{0xFF1E2C36, 0xFF5E7F86, 0xFFF0DFC4});
        chk.setCornerRadius(dp(26));
        FrameLayout wall = new FrameLayout(this);
        wall.setBackground(chk);
        wall.setPadding(dp(10), dp(10), dp(10), dp(10));
        wall.addView(preview, new FrameLayout.LayoutParams(-1, -1));
        root.addView(wall, pl);

        ScrollView sv = new ScrollView(this);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(16), 0, dp(16), dp(16));
        sv.addView(box);
        root.addView(sv, new LinearLayout.LayoutParams(-1, 0, 1));

        LinearLayout c1 = card(box, "الخلفية");
        LinearLayout solid = card(box, "لون الخلفية"), letters = card(box, "الحروف");
        c1.addView(chips(WidgetData.BACK_N, cfg.back, v -> { cfg.back = v; show(solid, letters); draw(); }));
        solid.addView(chips(WidgetData.THEME_N, cfg.theme, v -> { cfg.theme = v; draw(); }));
        letters.addView(chips(WidgetData.MODE_N, cfg.mode, v -> { cfg.mode = v; draw(); }));
        show(solid, letters);
        LinearLayout c2 = card(box, "الشريط ووقت الصلاة");
        c2.addView(chips(Arrays.copyOf(WidgetData.ACCENT_N, 4), cfg.accent, v -> accent(c2, v)));
        c2.addView(chips(Arrays.copyOfRange(WidgetData.ACCENT_N, 4, WidgetData.ACCENT_N.length), cfg.accent - 4, v -> accent(c2, v + 4)));

        LinearLayout c3 = card(box, "المحتوى");
        boolean prayers = type != WidgetRender.DHIKR && type != WidgetRender.MUSHAF;
        if (prayers) {
            sw(c3, "التاريخ الهجري", cfg.hijri, v -> cfg.hijri = v);
            sw(c3, "نظام ١٢ ساعة", cfg.h12, v -> cfg.h12 = v);
            sw(c3, "إظهار ص / م", cfg.ampm, v -> cfg.ampm = v);
        }
        if (type != WidgetRender.DAY && prayers) sw(c3, "العدّاد التنازلي", cfg.timer, v -> cfg.timer = v);
        if (prayers && type != WidgetRender.NEXT) sw(c3, "وقت الشروق", cfg.sunrise, v -> cfg.sunrise = v);
        if (type == WidgetRender.FULL) {
            sw(c3, "منتصف الليل والثلث الأخير", cfg.extra, v -> cfg.extra = v);
        }
        if (type != WidgetRender.DHIKR) sw(c3, "الأرقام العربية (١٢٣)", cfg.arDigits, v -> cfg.arDigits = v);

        TextView save = t("حفظ", 16, 0xFF0B1F19, true);
        save.setGravity(Gravity.CENTER);
        GradientDrawable sbg = new GradientDrawable();
        sbg.setColor(IVORY);
        sbg.setCornerRadius(dp(16));
        save.setBackground(sbg);
        LinearLayout.LayoutParams spl = new LinearLayout.LayoutParams(-1, dp(52));
        spl.setMargins(dp(16), dp(6), dp(16), dp(14));
        save.setOnClickListener(v -> done());
        root.addView(save, spl);
        return root;
    }

    /** لون الخلفية يظهر مع «لون كامل» بس، ووضع الحروف مع الشفاف والزجاج بس. */
    private void show(LinearLayout solid, LinearLayout letters) {
        boolean full = cfg.back == WidgetData.B_SOLID;
        visible(solid, full);
        visible(letters, !full);
    }

    private static void visible(LinearLayout card, boolean on) {
        ViewGroup p = (ViewGroup) card.getParent();
        int v = on ? View.VISIBLE : View.GONE;
        card.setVisibility(v);
        p.getChildAt(p.indexOfChild(card) - 1).setVisibility(v); // عنوان القسم فوقه مباشرة
    }

    /** الألوان في صفّين، فبنعيد رسم الاتنين علشان الاختيار القديم ما يفضلش منوّر. */
    private void accent(LinearLayout card, int v) {
        cfg.accent = v;
        card.post(() -> {
            card.removeAllViews();
            card.addView(chips(Arrays.copyOf(WidgetData.ACCENT_N, 4), cfg.accent, x -> accent(card, x)));
            card.addView(chips(Arrays.copyOfRange(WidgetData.ACCENT_N, 4, WidgetData.ACCENT_N.length), cfg.accent - 4, x -> accent(card, x + 4)));
        });
        draw();
    }

    private void done() {
        WidgetData.saveCfg(this, id, cfg);
        AppWidgetManager.getInstance(this).updateAppWidget(id, WidgetRender.build(this, id, type));
        WidgetData.scheduleTick(this);
        setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
        finish();
    }

    private void draw() {
        try {
            preview.removeAllViews();
            View v = WidgetRender.render(this, cfg, type, 0, WidgetRender.SIZE[type][0], WidgetRender.SIZE[type][1]).apply(this, preview);
            preview.addView(v, new FrameLayout.LayoutParams(-1, -1));
        } catch (Exception ignored) {}
    }

    /* ---------- عناصر الواجهة ---------- */

    interface IntCb { void on(int v); }
    interface BoolCb { void on(boolean v); }

    private LinearLayout card(LinearLayout parent, String head) {
        TextView h = t(head, 13, IVORY, true);
        h.setPadding(dp(6), dp(14), dp(6), dp(6));
        parent.addView(h);
        LinearLayout c = new LinearLayout(this);
        c.setOrientation(LinearLayout.VERTICAL);
        c.setPadding(dp(14), dp(8), dp(14), dp(10));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(CARD);
        bg.setCornerRadius(dp(18));
        c.setBackground(bg);
        parent.addView(c);
        return c;
    }

    private View chips(String[] labels, int sel, IntCb cb) {
        LinearLayout row = new LinearLayout(this);
        for (int i = 0; i < labels.length; i++) {
            final int idx = i;
            TextView c = t(labels[i], 14, i == sel ? 0xFF0B1F19 : FG, i == sel);
            c.setGravity(Gravity.CENTER);
            GradientDrawable bg = new GradientDrawable();
            bg.setColor(i == sel ? 0xFFCDE9DB : 0x1AFFFFFF);
            bg.setCornerRadius(dp(14));
            c.setBackground(bg);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(40), 1);
            lp.setMargins(dp(3), dp(2), dp(3), dp(2));
            c.setOnClickListener(v -> {
                cb.on(idx);
                ViewGroup p = (ViewGroup) row.getParent();
                int at = p.indexOfChild(row);
                p.removeView(row);
                p.addView(chips(labels, idx, cb), at);
            });
            row.addView(c, lp);
        }
        return row;
    }

    private void sw(LinearLayout parent, String label, boolean val, BoolCb cb) {
        Switch s = new Switch(this);
        s.setText(label);
        s.setTextColor(FG);
        s.setTextSize(15);
        s.setChecked(val);
        s.setPadding(0, dp(10), 0, dp(10));
        s.setOnCheckedChangeListener((CompoundButton b, boolean v) -> { cb.on(v); draw(); });
        parent.addView(s, new LinearLayout.LayoutParams(-1, -2));
    }

    private TextView t(String s, float sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(sp);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
}

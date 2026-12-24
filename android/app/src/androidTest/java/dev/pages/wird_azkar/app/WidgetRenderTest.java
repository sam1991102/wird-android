package dev.pages.wird_azkar.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import android.appwidget.AppWidgetHost;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.RemoteViews;
import android.widget.TextView;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.io.FileOutputStream;

/** كل ويدجت بكل لون بيترسم على جهاز حقيقي، والنظام بيقبله. الصور بتتحفظ في files/widgets للمراجعة. */
@RunWith(AndroidJUnit4.class)
public class WidgetRenderTest {
    private static final String[] NAMES = {"next", "times", "full", "dhikr", "mushaf", "day"};
    private final Context c = InstrumentationRegistry.getInstrumentation().getTargetContext();

    @Test public void everyWidgetDrawsInEveryColour() throws Exception {
        WidgetData.store(c, "wird-mushaf-page", "293");
        WidgetData.store(c, "wird-mushaf-sura", "الكهف");
        for (int type = 0; type < NAMES.length; type++)
            for (int back = 0; back < WidgetData.BACK_N.length; back++) {
                boolean solid = back == WidgetData.B_SOLID;
                for (int look = 0; look < (solid ? WidgetData.THEME_N.length : WidgetData.MODE_N.length); look++) {
                    WidgetData.Cfg g = new WidgetData.Cfg();
                    g.back = back;
                    if (solid) g.theme = look; else g.mode = look;
                    shot(NAMES[type] + "-" + back + look, g, type, WidgetRender.SIZE[type][0], WidgetRender.SIZE[type][1]);
                }
            }
        shot("next-wide", new WidgetData.Cfg(), WidgetRender.NEXT, 340, 84);
        WidgetData.Cfg latin = new WidgetData.Cfg();
        latin.arDigits = false; latin.sunrise = true; latin.accent = 3;
        shot("times-latin", latin, WidgetRender.TIMES, 340, 180);
    }

    private void shot(String name, WidgetData.Cfg g, int type, int w, int h) throws Exception {
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            try {
                float d = c.getResources().getDisplayMetrics().density;
                int pw = Math.round(w * d), ph = Math.round(h * d);
                FrameLayout box = new FrameLayout(c);
                View v = WidgetRender.render(c, g, type, 7, w, h).apply(c, box);
                box.addView(v);
                box.measure(View.MeasureSpec.makeMeasureSpec(pw, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(ph, View.MeasureSpec.EXACTLY));
                box.layout(0, 0, pw, ph);
                Bitmap b = Bitmap.createBitmap(pw, ph, Bitmap.Config.ARGB_8888);
                box.draw(new Canvas(b));
                int body = Color.alpha(b.getPixel(pw / 2, Math.round(4 * d)));
                assertTrue(name + " alpha " + body, g.back == WidgetData.B_SOLID ? body == 255 : body > 40 && body < 250);
                boolean clock = type <= WidgetRender.FULL;
                TextView t = v.findViewById(g.arDigits ? R.id.w_timer_ar : R.id.w_timer_en);
                assertEquals(name, clock ? View.VISIBLE : View.GONE, t.getVisibility());
                if (clock) {
                    assertTrue(name + " " + t.getText(), t.getText().toString().matches("[\\d\\u0660-\\u0669]{1,2}(:[\\d\\u0660-\\u0669]{2}){1,2}"));
                    assertTrue(name + " fits", t.getWidth() > 0 && t.getRight() <= pw && t.getLeft() >= 0);
                }
                assertNotNull(v.findViewById(R.id.w_bg).getContentDescription());
                java.io.File dir = new java.io.File(c.getFilesDir(), "widgets");
                dir.mkdirs();
                try (FileOutputStream o = new FileOutputStream(new java.io.File(dir, name + ".png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
            } catch (java.io.IOException e) { throw new RuntimeException(e); }
        });
    }

    /** التلقائي بيمشي مع وضع الجهاز من غير ما التطبيق يعيد الرسم. */
    @Test public void automaticLookFollowsTheDevice() {
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            RemoteViews v = WidgetRender.render(c, new WidgetData.Cfg(), WidgetRender.TIMES, 7, 340, 180);
            assertEquals(WidgetArt.CLEAR[0].ink, clockColor(v, android.content.res.Configuration.UI_MODE_NIGHT_NO));
            assertEquals(WidgetArt.CLEAR[1].ink, clockColor(v, android.content.res.Configuration.UI_MODE_NIGHT_YES));
        });
    }

    private int clockColor(RemoteViews v, int night) {
        android.content.res.Configuration k = new android.content.res.Configuration(c.getResources().getConfiguration());
        k.uiMode = k.uiMode & ~android.content.res.Configuration.UI_MODE_NIGHT_MASK | night;
        Context host = c.createConfigurationContext(k);
        return ((TextView) v.apply(host, new FrameLayout(host)).findViewById(R.id.w_timer_ar)).getCurrentTextColor();
    }

    /** ويدجت مضافة فعلًا للنظام: حدّ الذاكرة والمقاسين (بالطول وبالعرض) والتحديث. */
    @Test public void systemAcceptsPlacedWidgets() {
        android.app.UiAutomation ui = InstrumentationRegistry.getInstrumentation().getUiAutomation();
        ui.adoptShellPermissionIdentity("android.permission.BIND_APPWIDGET");
        AppWidgetHost host = new AppWidgetHost(c, 99);
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            for (int type = 0; type < NAMES.length; type++) {
                int id = host.allocateAppWidgetId();
                Bundle o = new Bundle();
                o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 360);
                o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 640);
                o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 180);
                o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 420);
                assertTrue(m.bindAppWidgetIdIfAllowed(id, new ComponentName(c, WidgetData.PROVIDERS[type]), o));
                RemoteViews v = WidgetRender.build(c, id, type);
                m.updateAppWidget(id, v);
                m.updateAppWidget(id, WidgetRender.build(c, id, type));
            }
        } finally {
            host.deleteHost();
            ui.dropShellPermissionIdentity();
        }
    }
}

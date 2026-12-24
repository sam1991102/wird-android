package dev.pages.wird_azkar.app;

import org.json.JSONObject;
import org.junit.Test;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

public class WidgetConfigTest {
    @Test public void oldSettingsKeepContentChoicesAndTakeTheNewLook() throws Exception {
        WidgetData.Cfg c = WidgetData.Cfg.from(new JSONObject("{\"v\":2,\"style\":6,\"hijri\":false,\"ar\":false,\"h12\":false,\"sunrise\":true}"));
        assertEquals(WidgetData.B_CLEAR, c.back);
        assertEquals(WidgetData.M_AUTO, c.mode);
        assertEquals(WidgetData.T_AUTO, c.theme);
        assertFalse(c.hijri); assertFalse(c.arDigits); assertFalse(c.h12);
        assertFalse(c.sunrise);
        assertTrue(c.timer);
    }

    @Test public void settingsSurviveSaving() {
        WidgetData.Cfg c = new WidgetData.Cfg();
        c.back = WidgetData.B_SOLID; c.theme = WidgetData.T_PRAYER; c.mode = WidgetData.M_NIGHT; c.accent = 2; c.sunrise = true; c.extra = false;
        WidgetData.Cfg r = WidgetData.Cfg.from(c.json());
        assertEquals(WidgetData.B_SOLID, r.back);
        assertEquals(WidgetData.T_PRAYER, r.theme);
        assertEquals(WidgetData.M_NIGHT, r.mode);
        assertEquals(2, r.accent);
        assertTrue(r.sunrise); assertFalse(r.extra);
    }

    @Test public void brokenValuesFallBack() throws Exception {
        WidgetData.Cfg c = WidgetData.Cfg.from(new JSONObject("{\"v\":3,\"back\":9,\"theme\":-1,\"accent\":99}"));
        assertEquals(WidgetData.B_CLEAR, c.back);
        assertEquals(WidgetData.T_AUTO, c.theme);
        assertEquals(0, c.accent);
    }

    @Test public void surahNumberFromSavedName() {
        assertEquals(18, Surahs.number("الكهف"));
        assertEquals(18, Surahs.number("سُورَةُ الكَهْفِ"));
        assertEquals(17, Surahs.number("الاسراء"));
        assertEquals(1, Surahs.number("الفاتحة"));
        assertEquals(114, Surahs.number("الناس"));
        assertEquals(0, Surahs.number("غير معروف"));
    }
}

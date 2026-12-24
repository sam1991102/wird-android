package dev.pages.wird_azkar.app;

import org.json.JSONObject;
import org.junit.Test;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

public class WidgetConfigTest {
    @Test public void oldSettingsKeepContentChoicesAndMoveToEmerald() throws Exception {
        WidgetData.Cfg c = WidgetData.Cfg.from(new JSONObject("{\"v\":2,\"style\":6,\"hijri\":false,\"ar\":false,\"h12\":false,\"sunrise\":true}"));
        assertEquals(WidgetData.T_EMERALD, c.theme);
        assertFalse(c.hijri); assertFalse(c.arDigits); assertFalse(c.h12);
        assertFalse(c.sunrise);
        assertTrue(c.timer);
    }

    @Test public void settingsSurviveSaving() {
        WidgetData.Cfg c = new WidgetData.Cfg();
        c.theme = WidgetData.T_PRAYER; c.sunrise = true; c.extra = false;
        WidgetData.Cfg r = WidgetData.Cfg.from(c.json());
        assertEquals(WidgetData.T_PRAYER, r.theme);
        assertTrue(r.sunrise); assertFalse(r.extra);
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

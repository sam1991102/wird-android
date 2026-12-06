package dev.pages.wird_azkar.app;

import org.junit.Test;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

public class PrayerCalcPolarTest {
    @Test public void estimatesTromsoInSummerAndWinter() {
        check(6, 2);
        check(12, 1);
    }

    private static void check(int month, double utcOffset) {
        double[] times = PrayerCalc.hours(2026, month, 21, 69.6492, 18.9553, utcOffset, "mwl", 1);
        for (int i = 0; i < times.length; i++) {
            assertTrue(Double.isFinite(times[i]));
            if (i > 0) assertTrue(times[i] > times[i - 1]);
        }
        double night = 24 - (times[4] - times[1]);
        assertTrue(night > 0 && night < 24);
        assertEquals(18.0 / 60 * night, times[1] - times[0], 1e-9);
        assertEquals(17.0 / 60 * night, times[5] - times[4], 1e-9);
    }
}

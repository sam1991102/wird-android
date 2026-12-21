package dev.pages.wird_azkar.app;

import java.io.File;
import org.junit.Test;
import static org.junit.Assert.*;

public class AdhanOfflineTest {
    @Test public void catalogFilesMatchBothFullAndShortPlayback() {
        int[] sizes = {2117341, 739896, 405582, 3206036, 409088, 411318};
        for (int i = 0; i < sizes.length; i++) {
            String path = "/media/a/" + (7 + i) + ".mp3?v=" + sizes[i];
            String asset = AdhanStore.assetForSound(path);
            assertNotNull(asset);
            assertEquals(sizes[i], new File("src/main/assets", asset).length());
            assertEquals(asset, AdhanStore.assetForSound(AdhanStore.BASE + path + "#t=0,36"));
            assertEquals(36000, AdhanService.parseEndMs(path + "#t=0,36"));
            assertEquals(0, AdhanService.parseEndMs(path));
            assertFalse(new File("src/main/assets", AdhanStore.assetForSound(path + "0")).exists());
        }
    }

    @Test public void otherSourcesNeverAliasCatalogAudio() {
        assertNull(AdhanStore.assetForSound("https://example.com/media/a/10.mp3?v=3206036"));
        assertNull(AdhanStore.assetForSound(AdhanStore.CUSTOM_SOUND));
        assertNull(AdhanStore.assetForSound("/media/a/../10.mp3?v=3206036"));
        assertNull(AdhanStore.assetForSound(""));
    }
}

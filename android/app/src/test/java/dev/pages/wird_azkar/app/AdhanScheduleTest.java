package dev.pages.wird_azkar.app;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import static org.junit.Assert.*;
import java.util.HashSet;
import java.util.Set;

public class AdhanScheduleTest {
    // Tuesday, before the US spring DST change. No dependence on host time.
    static final long NOW = 1772546400000L;
    static final long MIN = 60000L;
    public AdhanScheduleTest() throws Exception {}
    private final JSONObject city = new JSONObject().put("tz","America/New_York")
            .put("lat",40.71).put("lng",-74.01).put("method","mwl");

    private JSONObject event(int id, long at, String kind, String tag) throws Exception {
        return new JSONObject().put("id",id).put("t",at).put("kind",kind).put("tag",tag);
    }

    @Test public void unchangedScheduleHasZeroAlarmManagerOperations() throws Exception {
        JSONArray events = new JSONArray(), ids = new JSONArray();
        for (int i=1; i<=380; i++) {
            events.put(event(i,NOW+i*MIN,"notif","morning"));
            ids.put(i);
        }
        AlarmPlan plan = new AlarmPlan(events,new JSONArray(events.toString()),ids,NOW,false);
        assertEquals(380,plan.retained.length());
        assertTrue(plan.install.isEmpty());
        assertTrue(plan.cancel.isEmpty());
        assertEquals(380,new AlarmPlan(events,events,ids,NOW,true).install.size());
    }

    @Test public void resyncReplacesOnlyChangedAlarmsAndCancelsRemovedIds() throws Exception {
        JSONObject a = event(1,NOW+MIN,"adhan","adhan-fajr");
        JSONObject b = event(2,NOW+2*MIN,"notif","morning");
        JSONArray old = new JSONArray().put(a).put(b);
        JSONArray ids = new JSONArray().put(1).put(2);
        JSONArray events = new JSONArray().put(new JSONObject(a.toString()).put("sound","other"));
        AlarmPlan delta = new AlarmPlan(events,old,ids,NOW,false);
        assertEquals(1,delta.install.size());
        assertEquals(1,delta.install.get(0).getInt("id"));
        assertEquals(java.util.Collections.singleton(2),delta.cancel);
        assertEquals(2,new AlarmPlan(new JSONArray(),old,ids,NOW,false).cancel.size());
    }

    @Test public void retryMissingAlarmsAndSkipExpired() throws Exception {
        JSONArray events = new JSONArray().put(event(3,NOW,"notif","sleep")).put(event(4,NOW+MIN,"alarm","alarm-fajr"));
        AlarmPlan plan = new AlarmPlan(events,events,new JSONArray().put(3),NOW,false);
        assertEquals(1,plan.install.size());
        assertEquals(4,plan.install.get(0).getInt("id"));
        assertTrue(plan.cancel.contains(3));
    }

    @Test public void alarmAndSilentPrayerSurviveFullQueue() throws Exception {
        JSONArray events = new JSONArray();
        for(int i=1;i<=500;i++) events.put(event(i,NOW+i*MIN,"notif","dhikr-"+i));
        events.put(event(501,NOW+501*MIN,"notif","adhan-asr"));
        events.put(event(502,NOW+502*MIN,"alarm","alarm-fajr"));
        AlarmPlan plan = new AlarmPlan(events,new JSONArray(),new JSONArray(),NOW,false);
        assertEquals(400,plan.install.size());
        assertEquals(502,plan.install.get(0).getInt("id"));
        assertEquals(501,plan.install.get(1).getInt("id"));
        assertFalse(AlarmPlan.audible(plan.install.get(1)));
    }

    @Test(expected=IllegalArgumentException.class) public void rejectDuplicateRequestCodes() throws Exception {
        JSONArray events = new JSONArray().put(event(1,NOW+MIN,"alarm","alarm-fajr")).put(event(1,NOW+2*MIN,"notif","sleep"));
        new AlarmPlan(events,new JSONArray(),new JSONArray(),NOW,false);
    }

    @Test public void silentPrayersRenewWithoutSoundAndKeepPrayerOffsetsAcrossDst() throws Exception {
        long[] src = PrayerCalc.day(city,0,NOW).t;
        JSONArray events = new JSONArray();
        events.put(event(1,src[2],"notif","adhan-dhuhr").put("title","أذان الظهر").put("body","١٢:٠١ م • test"));
        events.put(event(2,src[2]-20*MIN,"notif","pre-dhuhr"));
        events.put(event(3,src[2]+10*MIN,"notif","iq-dhuhr"));
        events.put(event(4,src[2]+15*MIN,"notif","after-dhuhr"));
        assertTrue(ReminderSchedule.extend(events,city,NOW));
        assertEquals(24,events.length());
        Set<Integer> ids = new HashSet<>();
        boolean friday=false;
        for(int k=0;k<events.length();k++){
            JSONObject e = events.getJSONObject(k);
            assertTrue(ids.add(e.getInt("id")));
            assertFalse(AlarmPlan.audible(e));
            String tag=e.getString("tag");
            int offset=tag.startsWith("pre-")?-20:tag.startsWith("iq-")?10:tag.startsWith("after-")?15:0;
            long t=e.getLong("t");
            int d=(int)Math.round((t-src[2])/86400000.0);
            PrayerCalc.Day target=PrayerCalc.day(city,d,NOW);
            assertEquals(target.t[2]+offset*MIN,t);
            if(offset==0 && target.fri) {
                friday=true;
                assertEquals("أذان الجمعة",e.getString("title"));
                assertTrue(e.getString("body").endsWith(" • test"));
            }
        }
        assertTrue(friday);
        assertFalse(ReminderSchedule.extend(events,city,NOW));
    }

    @Test public void earlyAlarmAndLateReminderUseCorrectPrayerDay() throws Exception {
        long[] src=PrayerCalc.day(city,0,NOW).t;
        long late=src[5]+360*MIN;
        JSONArray events=new JSONArray().put(event(1,src[0]-105*MIN,"alarm","alarm-fajr"))
                .put(event(2,late,"notif","sleep"));
        assertTrue(ReminderSchedule.extend(events,city,NOW));
        for(int i=2;i<events.length();i++){
            JSONObject e=events.getJSONObject(i);
            boolean alarm="alarm".equals(e.getString("kind"));
            long t=e.getLong("t");
            int d=(int)Math.round((t-(alarm?src[0]-105*MIN:late))/86400000.0);
            long[] day=PrayerCalc.day(city,d,NOW).t;
            assertEquals(alarm?day[0]-105*MIN:day[5]+360*MIN,t);
        }
    }

    @Test public void sixWeeksWithoutOpeningAppKeepsOneAudibleAndOneSilentPrayerPerDay() throws Exception {
        long[] src = PrayerCalc.day(city,0,NOW).t;
        JSONArray events = new JSONArray()
                .put(event(1,src[2],"notif","adhan-dhuhr"))
                .put(event(2,src[5],"adhan","adhan-isha").put("sound","test.mp3"));
        for (int d=0;d<42;d++) {
            long now=NOW+d*86400000L;
            ReminderSchedule.extend(events,city,now);
            long[] target=PrayerCalc.day(city,0,now).t;
            int silent=0,loud=0;
            Set<Integer> ids=new HashSet<>();
            for (int i=0;i<events.length();i++) {
                JSONObject e=events.getJSONObject(i);
                assertTrue(ids.add(e.getInt("id")));
                if (e.getLong("t")==target[2] && !AlarmPlan.audible(e)) silent++;
                if (e.getLong("t")==target[5] && AlarmPlan.audible(e) && "test.mp3".equals(e.optString("sound"))) loud++;
            }
            assertEquals(1,silent);
            assertEquals(1,loud);
        }
    }

    @Test public void noResurrectionOfOneOffOrExpiredEvents() throws Exception {
        JSONArray events=new JSONArray().put(event(1,NOW,"notif","white"))
                .put(event(2,NOW-32L*86400000,"adhan","adhan-fajr"));
        assertFalse(ReminderSchedule.extend(events,city,NOW));
        assertEquals(2,events.length());
    }
}

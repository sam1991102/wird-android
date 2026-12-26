package dev.pages.wird_azkar.app;

import android.app.job.JobParameters;
import android.app.job.JobService;

/** يثبّت التحديث الجاهز والتطبيق مقفول. لو فيه أذان أو صوت أو التطبيق مفتوح بيستنى ربع ساعة ويجرّب تاني. */
public class UpdateJob extends JobService {
    @Override
    public boolean onStartJob(final JobParameters params) {
        if (!AppUpdate.silentReady(this)) return false;
        new Thread(() -> {
            String no = AppUpdate.inUse(this) ? "in-use" : AppUpdate.install(getApplicationContext(), true);
            jobFinished(params, "in-use".equals(no) || "busy".equals(no));
        }, "wird-update").start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) { return true; }
}

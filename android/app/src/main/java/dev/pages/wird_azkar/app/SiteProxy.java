package dev.pages.wird_azkar.app;

import android.content.Context;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import org.json.JSONArray;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.BufferedReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * الموقع كله جوه التطبيق (مجلد www) على نفس الدومين wird-azkar.pages.dev، فبيانات المستخدم
 * (الختمة، المفضلة، الإعدادات) فاضلة زي ما هي.
 *
 * لكل طلب على الدومين:
 *  - /api/…                      ← من الإنترنت دايمًا (الخادم)، والرد بحالته الحقيقية (401/404/429/500…).
 *  - أي ملف موجود جوه التطبيق    ← من الجهاز دايمًا. كود الواجهة (html/js/css) وبياناته بيتحدثوا مع الـ APK بس،
 *    فمستحيل ملفات من إصدارين تتخلط في نفس الجلسة، ومفيش كود جاي من الإنترنت بيوصل للـ Native Plugins.
 *  - أي حاجة مش جوه التطبيق (صفحات السيو، صوت الأذان المرفوع…) ← من الإنترنت.
 */
final class SiteProxy {
    static final String HOST = "wird-azkar.pages.dev";
    private static final String BASE = "https://" + HOST;
    private static Set<String> bundled;

    private SiteProxy() {}

    private static synchronized Set<String> bundled(Context c) {
        if (bundled != null) return bundled;
        Set<String> s = new HashSet<>();
        try (InputStream in = c.getAssets().open("public/app-files.json");
             BufferedReader r = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
            StringBuilder sb = new StringBuilder(); String line;
            while ((line = r.readLine()) != null) sb.append(line);
            JSONArray a = new JSONArray(sb.toString());
            for (int i = 0; i < a.length(); i++) s.add(a.getString(i));
        } catch (Exception ignored) {}
        bundled = s;
        return s;
    }

    /** الملف موجود جوه التطبيق (بالمسار نفسه أو صفحة html بنفس الاسم). */
    private static boolean isBundled(Context c, String path) {
        Set<String> b = bundled(c);
        return b.contains(path) || b.contains(path + ".html") || ("/".equals(path) && b.contains("/index.html"));
    }

    /** فيديوهات ركن الأطفال: من الإنترنت على طول من غير ما تعدّي على كود التطبيق (طلبات Range بتتلخبط لو عدّت). */
    static boolean isVideo(WebResourceRequest req) {
        Uri u = req.getUrl();
        return u != null && HOST.equalsIgnoreCase(u.getHost()) && u.getPath() != null && u.getPath().startsWith("/kids/video/");
    }

    /** يرجّع null لو Capacitor يخدم الطلب من الملفات اللي جوه التطبيق. */
    static WebResourceResponse intercept(Context c, WebResourceRequest req) {
        Uri u = req.getUrl();
        if (u == null || !HOST.equalsIgnoreCase(u.getHost())) return null;
        if (ReaderState.PATH.equals(u.getPath())) return ReaderState.handle(c, req);
        if (!"GET".equalsIgnoreCase(req.getMethod())) return null;
        String path = u.getPath() == null ? "/" : u.getPath();
        boolean api = path.startsWith("/api/");
        if (!api && isBundled(c, path)) return null; // من الجهاز (Capacitor)

        WebResourceResponse net = fetch(u, req.getRequestHeaders(), api ? 15000 : 10000);
        if (net != null) return net;
        if (api) return json(503, "{\"ok\":false,\"offline\":true}");
        return null;
    }

    private static WebResourceResponse fetch(Uri u, Map<String, String> reqHeaders, int readTimeout) {
        final boolean isApi = u.getPath() != null && u.getPath().startsWith("/api/");
        HttpURLConnection con = null;
        try {
            String q = u.getEncodedQuery();
            URL url = new URL(BASE + (u.getEncodedPath() == null ? "/" : u.getEncodedPath()) + (q != null ? "?" + q : ""));
            con = (HttpURLConnection) url.openConnection();
            con.setConnectTimeout(4000);
            con.setReadTimeout(readTimeout);
            con.setInstanceFollowRedirects(true);
            if (reqHeaders != null) for (Map.Entry<String, String> h : reqHeaders.entrySet()) {
                String k = h.getKey();
                if (k == null) continue;
                String kl = k.toLowerCase(java.util.Locale.ROOT);
                // الضغط بيفكّه HttpURLConnection بنفسه، وطلبات «اتغيّر ولا لأ» ممكن ترجع 304 والـ WebView مش بيفهمها هنا
                if (kl.equals("host") || kl.equals("accept-encoding") || kl.startsWith("if-") || kl.equals("connection")) continue;
                con.setRequestProperty(k, h.getValue());
            }
            int code = con.getResponseCode();
            /* ملفات الموقع: أي رد مش ناجح يرجّع null (الصفحة تتعامل كإنها مش موجودة على الجهاز).
               الـ API: الرد يوصل للصفحة بحالته الحقيقية (401/403/404/429/500…) بدل ما يتعرض كإن مفيش نت. */
            if (code < 200 || code >= 400) {
                if (!isApi) { con.disconnect(); return null; }
            }
            String type = con.getContentType();
            String mime = "application/octet-stream", enc = null;
            if (type != null) {
                String[] parts = type.split(";");
                mime = parts[0].trim();
                for (String p : parts) { p = p.trim(); if (p.toLowerCase(java.util.Locale.ROOT).startsWith("charset=")) enc = p.substring(8).replace("\"", ""); }
            }
            Map<String, String> headers = new HashMap<>();
            for (Map.Entry<String, List<String>> h : con.getHeaderFields().entrySet()) {
                String k = h.getKey();
                if (k == null || h.getValue() == null || h.getValue().isEmpty()) continue;
                String kl = k.toLowerCase(java.util.Locale.ROOT);
                if (kl.equals("content-encoding") || kl.equals("content-length") || kl.equals("transfer-encoding")
                        || kl.equals("connection") || kl.equals("set-cookie")) continue;
                headers.put(k, h.getValue().get(0));
            }
            String reason = con.getResponseMessage();
            if (reason == null || reason.isEmpty()) reason = code == 206 ? "Partial Content" : code >= 400 ? "Error" : "OK";
            InputStream body = code >= 400 ? con.getErrorStream() : con.getInputStream();
            if (body == null) body = new ByteArrayInputStream(new byte[0]);
            return new WebResourceResponse(mime, enc, code, reason, headers, body);
        } catch (Exception e) {
            /* سجل تشخيصي من غير بيانات المستخدم: نوع الفشل (timeout/DNS/SSL/اتصال) والمسار بس */
            android.util.Log.w("WirdProxy", e.getClass().getSimpleName() + " " + (u.getPath() == null ? "/" : u.getPath()));
            if (con != null) con.disconnect();
            return null;
        }
    }

    private static WebResourceResponse json(int code, String body) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        return new WebResourceResponse("application/json", "utf-8", code, "Service Unavailable", h,
                new ByteArrayInputStream(body.getBytes(StandardCharsets.UTF_8)));
    }
}

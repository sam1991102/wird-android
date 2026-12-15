// تشخيص طلبات الشبكة في فحص الموقع الحي: كل طلب يُحسب مرة واحدة، والمدة تُقاس من بدايته، والعناوين بلا معاملات أو إحداثيات.
export const WEATHER_TIMEOUT_MS = 8000;

// الأصل والمسار فقط: لا query ولا hash (قد تحمل إحداثيات أو بيانات المستخدم).
export function safeUrl(url, max = 120) {
  try { const u = new URL(url); return (u.origin + u.pathname).slice(0, max); } catch (e) { return String(url).split(/[?#]/)[0].slice(0, max); }
}

// ERR_ABORTED = المتصفح ألغى الطلب. المتوقع فقط:
//  1) تنقّل رئيسي أو إغلاق للصفحة بعد بدء الطلب (أي طلب يُلغى معهما، مثل إشارة /api/ping)
//  2) طلب الطقس (خدمة اختيارية): مهلة التطبيق (٨ث) أو إلغاء عند تغيير المدينة
// أي إلغاء آخر (سكربت، ستايل، خط، صورة، ping بلا تنقّل...) يبقى خطأً.
export function classifyAbort({ url, startedAt, endedAt, navigatedAt, closedAt, siteOrigin }) {
  let u; try { u = new URL(url); } catch (e) { return null; }
  const during = t => t != null && t >= startedAt && t <= endedAt + 50;
  if (during(navigatedAt)) return `تنقّل رئيسي أثناء الطلب${u.pathname === '/api/ping' ? ' (إشارة ping)' : ''}`;
  if (during(closedAt)) return 'إغلاق الصفحة أثناء الطلب';
  if (u.hostname === 'api.open-meteo.com') return endedAt - startedAt >= WEATHER_TIMEOUT_MS - 300 ? 'مهلة الطقس' : 'إلغاء الطقس قبل المهلة (تغيير مدينة)';
  return null;
}

export function watchNetwork(page, { errs, notes, siteOrigin, now = Date.now }) {
  const started = new WeakMap(), reported = new WeakSet();
  let navigatedAt = null, closedAt = null, seq = 0;
  const ids = new WeakMap();
  const id = r => { if (!ids.has(r)) ids.set(r, ++seq); return ids.get(r); };
  const party = u => { try { return new URL(u).origin === siteOrigin ? 'داخلي' : 'خارجي'; } catch (e) { return 'خارجي'; } };
  const label = (r, what, ms) => `${what} ${r.method()} ${safeUrl(r.url())} [${r.resourceType()}، ${party(r.url())}] طلب#${id(r)} استغرق ${ms}ms`;
  const once = r => { if (reported.has(r)) return false; reported.add(r); return true; };
  // المتصفح يلغي الطلبات المعلّقة لحظة بدء التنقّل (قبل تثبيت الصفحة الجديدة)، فنسجّل بداية طلب التنقّل نفسه لا حدث framenavigated فقط.
  page.on('request', r => {
    started.set(r, now()); id(r);
    if (r.isNavigationRequest && r.isNavigationRequest() && (!r.frame || !page.mainFrame || r.frame() === page.mainFrame())) navigatedAt = now();
  });
  page.on('framenavigated', f => { if (!page.mainFrame || f === page.mainFrame()) navigatedAt = now(); });
  page.on('close', () => { closedAt = now(); });
  page.on('requestfailed', r => {
    if (!once(r)) return;
    const end = now(), start = started.get(r) ?? end, ms = end - start, why = (r.failure() || {}).errorText || '';
    if (/ERR_ABORTED/.test(why)) {
      const reason = classifyAbort({ url: r.url(), startedAt: start, endedAt: end, navigatedAt, closedAt, siteOrigin });
      if (reason) { notes.push(`إلغاء متوقع: ${reason} — ${label(r, '', ms).trim()}`); return; }
    }
    errs.push(label(r, 'فشل طلب: ' + why, ms));
  });
  page.on('response', r => {
    if (r.status() < 400) return;
    const req = r.request();
    if (!once(req)) return;
    const end = now(), start = started.get(req) ?? end;
    errs.push(label(req, 'ردّ ' + r.status() + ' على', end - start));
  });
  // رسالة «Failed to load resource» تتكرر لنفس الطلب الذي سُجّل أعلاه فلا تُعدّ مرة ثانية؛ باقي أخطاء الـconsole تبقى.
  page.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
}

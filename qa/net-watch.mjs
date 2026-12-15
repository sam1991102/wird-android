// تشخيص طلبات الشبكة في فحص الموقع الحي: كل طلب يُحسب مرة واحدة، والمدة تُقاس من بدايته، والعناوين بلا معاملات أو إحداثيات.
export const WEATHER_TIMEOUT_MS = 8000;

// الأصل والمسار فقط: لا query ولا hash (قد تحمل إحداثيات أو بيانات المستخدم).
export function safeUrl(url, max = 120) {
  try { const u = new URL(url); return (u.origin + u.pathname).slice(0, max); } catch (e) { return String(url).split(/[?#]/)[0].slice(0, max); }
}

// Exempt only optional requests with evidence. Navigation never excuses core resources.
export function classifyAbort({ url, method, startedAt, endedAt, navigated, closed, noContent, siteOrigin }) {
  let u; try { u = new URL(url); } catch { return null; }
  if (u.origin === siteOrigin && u.pathname === '/api/ping' && method === 'POST') {
    if (noContent) return 'وصل رد 204 قبل إلغاء المتصفح (إشارة ping)';
    if (navigated) return 'تنقّل رئيسي أثناء الطلب (إشارة ping)';
    if (closed) return 'إغلاق الصفحة أثناء الطلب (إشارة ping)';
  }
  if (u.origin === 'https://api.open-meteo.com' && u.pathname === '/v1/forecast'
      && method === 'GET' && endedAt - startedAt >= WEATHER_TIMEOUT_MS - 300
      && endedAt - startedAt <= WEATHER_TIMEOUT_MS + 1000) return 'مهلة الطقس المحتملة';
  return null;
}

export function watchNetwork(page, { errs, notes, siteOrigin, now = Date.now }) {
  const noContent = new WeakSet();
  const started = new WeakMap(), startTick = new WeakMap(), reported = new WeakSet();
  // الترتيب بالأحداث لا بالتوقيت: تنقّل ثبّت وثيقته أثناء حياة الطلب يُلغيه حتى لو بدأ طلب التنقّل قبله بقليل
  // (مثل إعادة تحميل الصفحة تلقائيًا بعد تفعيل service worker جديد). تغيّر الـhistory ليس طلب تنقّل فلا يُحسب.
  let tick = 0, closedTick = null, seq = 0;
  const navs = new Map(); // طلب التنقّل الرئيسي -> { start, done }
  const ids = new WeakMap();
  const id = r => { if (!ids.has(r)) ids.set(r, ++seq); return ids.get(r); };
  const party = u => { try { return new URL(u).origin === siteOrigin ? 'داخلي' : 'خارجي'; } catch (e) { return 'خارجي'; } };
  const label = (r, what, ms) => `${what} ${r.method()} ${safeUrl(r.url())} [${r.resourceType()}، ${party(r.url())}] طلب#${id(r)} استغرق ${ms}ms`;
  const once = r => { if (reported.has(r)) return false; reported.add(r); return true; };
  const isMainNav = r => r.isNavigationRequest && r.isNavigationRequest() && (!r.frame || !page.mainFrame || r.frame() === page.mainFrame());
  const navDone = r => { const n = navs.get(r); if (n && n.done == null) n.done = ++tick; };
  page.on('request', r => {
    started.set(r, now()); startTick.set(r, ++tick); id(r);
    if (isMainNav(r)) navs.set(r, { start: tick, done: null });
  });
  page.on('requestfinished', navDone);
  page.on('close', () => { closedTick = ++tick; });
  page.on('requestfailed', r => {
    const endTick = ++tick; navDone(r);
    if (!once(r)) return;
    const end = now(), start = started.get(r) ?? end, ms = end - start, why = (r.failure() || {}).errorText || '';
    if (/ERR_ABORTED/.test(why)) {
      const s = startTick.get(r) ?? endTick;
      const inWindow = t => t != null && t > s && t <= endTick;
      const navigated = [...navs.entries()].some(([n, v]) => n !== r && (inWindow(v.start) || inWindow(v.done)));
      const reason = classifyAbort({ url: r.url(), method: r.method(), startedAt: start, endedAt: end, navigated, closed: inWindow(closedTick), noContent: noContent.has(r), siteOrigin });
      if (reason) { notes.push(`إلغاء متوقع: ${reason} — ${label(r, '', ms).trim()}`); return; }
    }
    errs.push(label(r, 'فشل طلب: ' + why, ms));
  });
  page.on('response', r => {
    const req = r.request(); navDone(req);
    if (r.status() === 204) noContent.add(req);
    if (r.status() < 400) return;
    if (!once(req)) return;
    const end = now(), start = started.get(req) ?? end;
    errs.push(label(req, 'ردّ ' + r.status() + ' على', end - start));
  });
  // رسالة «Failed to load resource» تتكرر لنفس الطلب الذي سُجّل أعلاه فلا تُعدّ مرة ثانية؛ باقي أخطاء الـconsole تبقى.
  page.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
}

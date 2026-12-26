// بطاقة تحديث تطبيق الأندرويد: كل الحالات بجسر Android مقلّد. التثبيت الحقيقي بيتجرّب في qa/device/run.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const PORT = 8793, SHOTS = process.env.SHOTS, fails = [], ok = (c, m) => { if (!c) fails.push(m); };
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => srv.kill());
const wait = t => new Promise(r => setTimeout(r, t));
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await wait(500); }
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const NEW = { tag: 'v3-b500', code: 500, rel: '3.9', size: 167253875, sha256: 'a'.repeat(64), minCode: 0 };
async function open({ st = {}, info = NEW, direct = true, dark = false, store = {}, width = 393, height = 851 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, serviceWorkers: 'block', userAgent: 'Mozilla/5.0 (Linux; Android 14) WirdAndroid/3.8' });
  await ctx.addInitScript(({ st, info, direct, dark, store }) => {
    for (const [k, v] of Object.entries({ 'wird-setup-done': '1', 'wird-onboarded': '1', 'wird-welcome': String(Date.now()), 'wird-theme-mode': dark ? 'dark' : 'light', 'wird-theme': dark ? 'dark' : 'light', ...store })) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    const Q = window.Q = { st: { phase: 'idle', target: 0, pct: 0, error: '', allowed: true, silent: true, metered: false, ...st }, calls: [], info };
    const U = {
      latest: async () => { Q.calls.push('latest'); if (!Q.info) throw Error('offline'); return Q.info; },
      state: async () => ({ ...Q.st }),
      download: async o => { Q.calls.push('download:' + o.code + ':' + !!o.metered); if (Q.reject) throw Error(Q.reject); Object.assign(Q.st, { target: o.code, error: '', phase: Q.st.metered && !o.metered ? 'waiting' : 'downloading' }); return { ...Q.st }; },
      install: async () => { Q.calls.push('install'); return { ...Q.st, refused: Q.refuse || '' }; },
      allow: async () => { Q.calls.push('allow'); },
      addListener: (n, f) => { Q.change = f; return { remove() {} }; }
    };
    const other = new Proxy({}, { get: (_, k) => k === 'then' ? undefined : k === 'addListener' ? () => ({ remove() {} }) : async () => ({}) });
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: n => n !== 'WirdUpdate' || direct, Plugins: new Proxy({}, { get: (_, k) => k === 'WirdUpdate' ? (direct ? U : undefined) : other }) };
  }, { st, info, direct, dark, store });
  const page = await ctx.newPage(), out = [];
  await page.route('**/app-version.json', r => r.fulfill({ json: { code: 435, rel: 3 } }));
  await page.route(/^https:/, r => { if (/github|play\.google/.test(r.request().url())) out.push(r.request().url()); r.abort(); });
  for (let i = 0; i < 4; i++) try { await page.goto(`http://localhost:${PORT}/`); break; } catch { await wait(1500); }
  if (dark) for (let i = 0; i < 20; i++) { if (await page.evaluate(() => { if (!window.__setTheme) return false; window.__setTheme('dark'); return true; })) break; await wait(300); }
  const T = { page, out, ctx,
    card: () => page.evaluate(() => { const b = document.querySelector('.app-upd'); return b && { t: b.innerText.replace(/\s+/g, ' '), go: (b.querySelector('.au-go') || {}).textContent || '', bar: (b.querySelector('progress') || {}).value, fit: b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().left >= 0 && b.getBoundingClientRect().bottom <= innerHeight, small: [...b.querySelectorAll('button')].some(x => x.offsetHeight < 44 || x.offsetWidth < 44) }; }),
    calls: () => page.evaluate(() => Q.calls), set: o => page.evaluate(o => { Object.assign(Q, o.q || {}); Object.assign(Q.st, o.st || {}); return Q.change && Q.change(); }, o),
    until: async f => { for (let i = 0; i < 50; i++) { const c = await T.card(); if (f(c)) return c; await wait(150); } return T.card(); },
    shot: n => SHOTS && page.screenshot({ path: `${SHOTS}/${n}.png` }) };
  return T;
}
{ /* واي فاي: بينزل وحده، ثم جاهز ويتثبّت وحده */
  const T = await open(); let c = await T.until(c => c);
  ok(c && /تحديث وِرد ٣\.٩/.test(c.t) && /ينزل في الخلفية/.test(c.t) && c.fit && !c.small, 'بطاقة التنزيل: ' + JSON.stringify(c));
  ok((await T.calls()).includes('download:500:false'), 'التنزيل على الواي فاي لازم يبدأ وحده');
  await T.set({ st: { pct: 42 } }); c = await T.until(c => /٤٢٪/.test(c.t)); ok(c.bar === 42, 'التقدّم: ' + JSON.stringify(c)); await T.shot('light-downloading');
  await T.set({ st: { phase: 'ready' } }); c = await T.until(c => /بعد خروجك/.test(c.t)); ok(c.go === 'ثبّت الآن', 'جاهز: ' + JSON.stringify(c)); await T.shot('light-ready');
  await T.page.click('.au-go'); c = await T.until(c => /جارٍ التثبيت/.test(c.t)); ok((await T.calls()).includes('install') && !c.go, 'التثبيت: ' + JSON.stringify(c));
  await T.set({}); c = await T.until(c => c.go === 'ثبّت الآن'); ok(c.go === 'ثبّت الآن', 'لو المستخدم لغى نافذة أندرويد الزر يرجع: ' + JSON.stringify(c));
  /* «لاحقًا» لحد الفتحة الجاية بس */
  await T.page.click('.app-upd .upd-x'); await T.set({}); await wait(300); ok(!(await T.card()), 'البطاقة رجعت بعد «لاحقًا» في نفس الفتحة');
  await T.page.reload(); c = await T.until(c => c); ok(!!c, 'لازم تظهر كل ما التطبيق يتفتح');
  ok(!T.out.length, 'ممنوع فتح المتصفح: ' + T.out); await T.ctx.close();
}
{ /* بيانات الجوال: ما ينزلش من غير موافقة */
  const T = await open({ st: { metered: true }, dark: true }); let c = await T.until(c => c);
  ok(/بالواي فاي \(١٦٠ ميجابايت\)/.test(c.t) && c.go === 'نزّله الآن' && (await T.calls()).includes('download:500:false') && c.fit, 'بيانات الجوال: ' + JSON.stringify(c)); await T.shot('dark-mobile-data');
  await T.page.click('.au-go'); await T.until(c => /في الخلفية/.test(c.t)); ok((await T.calls()).includes('download:500:true'), 'التنزيل ببيانات الجوال بعد الموافقة'); await T.ctx.close();
}
{ /* إذن التثبيت مرة واحدة، والتثبيت يكمّل وحده بعد الرجوع */
  const T = await open({ st: { phase: 'ready', target: 500, allowed: false }, dark: true }); let c = await T.until(c => c);
  ok(/مرة واحدة/.test(c.t) && c.go === 'السماح والتثبيت', 'الإذن: ' + JSON.stringify(c)); await T.shot('dark-permission');
  await T.page.click('.au-go'); await wait(400); ok((await T.calls()).includes('allow') && !(await T.calls()).includes('install'), 'لازم صفحة الإذن الأول');
  await T.set({ st: { allowed: true } }); await wait(600); ok((await T.calls()).includes('install'), 'التثبيت ما كمّلش بعد الإذن'); await T.ctx.close();
}
{ /* أعطال */
  let T = await open({ st: { phase: 'failed', error: 'space', target: 500 }, width: 330, height: 640 }), c = await T.until(c => c);
  ok(/المساحة/.test(c.t) && c.go === 'إعادة المحاولة' && c.fit, 'المساحة: ' + JSON.stringify(c)); await T.shot('light-330-space'); await T.ctx.close();
  T = await open({ st: { phase: 'ready', target: 500 } }); await T.until(c => c); await T.set({ q: { refuse: 'corrupt' } }); await T.page.click('.au-go'); await wait(700);
  ok((await T.calls()).at(-1) === 'download:500:false', 'الملف التالف لازم ينزل من جديد: ' + await T.calls()); await T.ctx.close();
  T = await open({ info: null }); await wait(6000); ok(!(await T.card()), 'من غير نت مفيش بطاقة'); await T.ctx.close();
  T = await open({ info: null, store: { 'wird-upd': JSON.stringify({ ...NEW, at: 1 }) } }); c = await T.until(c => c); ok(!!c, 'من غير نت التذكير يفضل من آخر فحص'); await T.ctx.close();
  T = await open({ info: { ...NEW, code: 435, tag: 'v3-b435' } }); await wait(6000); ok(!(await T.card()) && !(await T.calls()).some(x => /download/.test(x)), 'أحدث نسخة: مفيش بطاقة'); await T.ctx.close();
}
{ /* تحديث لازم */
  const T = await open({ info: { ...NEW, minCode: 480 } }); for (let i = 0; i < 50 && !await T.page.$('.app-update-now'); i++) await wait(150);
  await T.page.click('.app-update-now'); const c = await T.until(c => c); ok(c && (await T.calls()).includes('download:500:true') && !T.out.length, 'التحديث اللازم: ' + JSON.stringify(c)); await T.ctx.close();
}
{ /* نسخة جوجل بلاي: ولا بطاقة ولا تنزيل */
  const T = await open({ direct: false }); await wait(6000); ok(!(await T.card()) && !T.out.some(u => /github/.test(u)), 'نسخة بلاي ما ينفعش تسأل GitHub: ' + T.out); await T.ctx.close();
}
{ /* التابلت */
  const T = await open({ st: { phase: 'ready', target: 500 }, width: 1024, height: 768 }); const c = await T.until(c => c); ok(c.fit, 'تابلت'); await T.shot('light-tablet'); await T.ctx.close();
}
await browser.close();
if (fails.length) { console.error(fails.map(f => '✗ ' + f).join('\n')); process.exit(1); }
console.log('✓ بطاقة التحديث: التنزيل في الخلفية، بيانات الجوال، الإذن، التثبيت، الأعطال، ونسخة بلاي');
process.exit(0);

// فحص التطبيق المثبت (آيفون من الشاشة الرئيسية وتطبيق الأندرويد): الفوتر بيتخفي جوه التطبيق،
// فلازم آخر كارت في الصفحة الرئيسية يفضل ظاهر كله فوق الشريط السفلي لما نسحب لآخر الصفحة.
// التشغيل: node tools/standalone-pad-check.mjs  (محتاج playwright-core وكروم؛ PW_CHROME بيحدد مكانه)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8792, GAP = 4;
const CHROME = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
const SIZES = [[320, 568], [375, 667], [390, 844], [393, 851], [430, 932]];
const INSETS = [34, 0];                       // آيفون بمؤشر الهوم، وأندرويد من غير مسافة
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => { try { srv.kill(); } catch {} });
for (let i = 0; i < 40; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const fails = []; let checks = 0;
for (const [w, h] of SIZES) for (const bottom of INSETS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); Object.defineProperty(navigator, 'standalone', { get: () => true }); });
  const page = await ctx.newPage(); await page.clock.setFixedTime(CLOCK);
  await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'display-mode', value: 'standalone' }] });
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: bottom ? 59 : 0, bottom, left: 0, right: 0 } });
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.scrollTo(0, 1e6));
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => {
    const nav = document.querySelector('.bottom-nav.nav5'); if (!nav) return null;
    const card = document.getElementById('dailyCardSection'); if (!card) return null;
    return { navTop: nav.getBoundingClientRect().top, cardBottom: card.getBoundingClientRect().bottom, isApp: document.documentElement.classList.contains('is-app') };
  });
  checks++;
  const tag = `${w}x${h} (مسافة سفلية ${bottom})`;
  if (!r) fails.push(`${tag}: الشريط السفلي أو كارت ذكر اليوم مش موجود`);
  else if (!r.isApp) fails.push(`${tag}: الصفحة ما اتعرفتش كتطبيق مثبت`);
  else if (r.cardBottom > r.navTop - GAP) fails.push(`${tag}: آخر كارت نازل ${Math.round(r.cardBottom - r.navTop)}px تحت الشريط السفلي`);
  await ctx.close();
}
await browser.close();
if (fails.length) { console.error('✗ التطبيق المثبت: آخر الصفحة بيختفي ورا الشريط\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
console.log(`✓ التطبيق المثبت: آخر كارت ظاهر فوق الشريط السفلي في ${checks} حالة`);
process.exit(0);

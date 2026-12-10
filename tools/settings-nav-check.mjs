// فحص تنقل الإعدادات: (١) الضغط على «الإعدادات» وهي مفتوحة ما يقفلهاش ويروّح للرئيسية،
// (٢) معالج الإعداد لما يتفتح من الإعدادات بيفتح فوقها من غير ما يقفلها، ولما يخلص بيرجع لها مش للرئيسية.
// التشغيل: node tools/settings-nav-check.mjs  (محتاج playwright-core وكروم؛ PW_CHROME بيحدد مكانه)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8793;
const CHROME = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => { try { srv.kill(); } catch {} });
for (let i = 0; i < 40; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'load' });
await page.waitForTimeout(2500);
const st = () => page.evaluate(() => ({ settings: [...document.querySelectorAll('.st')].some(x => !x.hidden && x.offsetHeight > 200), wizard: !!document.querySelector('.su-ov') }));
const fails = [];
const tap = () => page.locator('.bottom-nav.nav5 >> text=الإعدادات').first().click();
await tap(); await page.waitForTimeout(800);
if (!(await st()).settings) fails.push('الضغطة الأولى ما فتحتش الإعدادات');
for (let i = 2; i <= 3; i++) { await tap(); await page.waitForTimeout(800); if (!(await st()).settings) fails.push(`الضغطة ${i} قفلت الإعدادات`); }
const opened = await page.evaluate(() => { const b = [...document.querySelectorAll('b')].find(x => x.textContent.trim() === 'معالج الإعداد'); const t = b && b.closest('button'); if (!t) return false; t.click(); return true; });
if (!opened) fails.push('مفيش صف «معالج الإعداد» في الإعدادات');
else {
  await page.waitForTimeout(500);
  let s = await st();
  if (!s.wizard) fails.push('المعالج ما اتفتحش');
  if (!s.settings) fails.push('الإعدادات اتقفلت لما المعالج اتفتح (بيظهر الرئيسية لحظة)');
  for (let i = 0; i < 5 && (await st()).wizard; i++) {
    await page.evaluate(() => { const m = document.querySelector('.su-ov [data-su="next"],.su-ov [data-su="later"],.su-ov [data-su="end"]'); if (m) m.click(); });
    await page.waitForTimeout(400);
  }
  s = await st();
  if (s.wizard) fails.push('المعالج ما خلصش');
  else if (!s.settings) fails.push('بعد المعالج رجع للرئيسية بدل الإعدادات');
}
if (errs.length) fails.push('أخطاء جافاسكريبت: ' + errs.join(' | '));
await browser.close();
if (fails.length) { console.error('✗ تنقل الإعدادات\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
console.log('✓ تنقل الإعدادات: الضغط المتكرر ثابت والمعالج بيرجع للإعدادات');
process.exit(0);

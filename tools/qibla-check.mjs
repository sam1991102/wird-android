// فحص القبلة: الاتجاه المحسوب من الموقع من غير حساس، وبعد قراءة حساس (محاكاة) القرص بيلف وحروف الاتجاهات بتفضل واقفة، وحالة «الحساس غير متاح».
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8802, CHROME = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => { try { srv.kill(); } catch {} });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
const W = ms => new Promise(r => setTimeout(r, ms));
async function open(sensor) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); localStorage.setItem('wird-prayer', JSON.stringify({ name: 'الرياض', lat: 24.7136, lng: 46.6753, tz: 'Asia/Riyadh', method: 'uq', mUser: 1, asr: 1 })); } catch {} });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
  await page.goto(`http://localhost:${PORT}/`); await W(1800);
  await page.evaluate(() => window.__openQibla()); await W(600);
  return { ctx, page, errs };
}
const info = page => page.evaluate(() => ({ src: document.querySelector('.qx-src').textContent, m: document.querySelector('.qx-src').dataset.m, tr: [...document.querySelectorAll('.qx-up')].map(t => t.getAttribute('transform')), roseTr: document.querySelector('.qx-rose').getAttribute('transform'), letters: [...document.querySelectorAll('.qx-card')].map(t => t.textContent), hd: document.querySelector('.qx-hd').textContent }));
/* ١) من غير حساس */
{ const { ctx, page, errs } = await open(); const i = await info(page);
  ok(/محسوب من موقعك/.test(i.src) && i.m === 'calc', 'قبل التفعيل لازم يقول إن الاتجاه محسوب من الموقع: ' + i.src);
  ok(i.letters.join('') === 'شقجغ', 'حروف الاتجاهات: ' + i.letters.join(''));
  ok(i.tr.every(t => /^rotate\(0\.00 /.test(t)), 'الحروف لازم تكون واقفة والقرص ثابت');
  await page.click('.qx-start'); await W(3900); const j = await info(page);
  ok(/غير متاح/.test(j.src) && j.m === 'calc', 'بعد انتهاء المهلة من غير حساس: ' + j.src);
  ok(errs.length === 0, 'أخطاء: ' + errs.join('|')); await ctx.close(); }
/* ٢) بحساس (محاكاة) */
{ const { ctx, page, errs } = await open(); await page.click('.qx-start'); await W(300);
  for (let k = 0; k < 40; k++) { await page.evaluate(() => dispatchEvent(Object.assign(new Event('deviceorientationabsolute'), { alpha: 240, absolute: true }))); await W(40); } await W(300);
  const i = await info(page);
  ok(i.m === 'sensor' && /بحساس هاتفك/.test(i.src), 'مع الحساس لازم يقول إنه شغّال: ' + JSON.stringify(i.src));
  ok(i.hd === '١٢٠°', 'اتجاه الهاتف: ' + i.hd);
  const rose = +(/rotate\((-?[\d.]+)/.exec(i.roseTr) || [])[1]; ok(Math.abs(rose + 120) < 3, 'لفّة القرص: ' + i.roseTr);
  ok(i.tr.every(t => { const a = +(/rotate\((-?[\d.]+)/.exec(t) || [])[1]; return Math.abs(a - 120) < 3; }), 'الحروف لازم تعاكس لفّة القرص عشان تفضل واقفة: ' + i.tr[0]);
  ok(errs.length === 0, 'أخطاء: ' + errs.join('|')); await ctx.close(); }
await browser.close();
if (fails.length) { console.error('✗ القبلة\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
console.log('✓ القبلة: بيان مصدر الاتجاه (محسوب/حساس/غير متاح) وحروف واقفة مع دوران القرص');
process.exit(0);

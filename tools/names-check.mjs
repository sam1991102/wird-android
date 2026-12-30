// لوحات الأسماء: كل سورة وصلاة ليها صورتها، والنص الحقيقي بيفضل موجود، ولو الصور ما اتحمّلتش يرجع الخط العادي.
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const PORT = 8811, URL_ = `http://localhost:${PORT}/`;
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => srv.kill());
for (let i = 0; i < 80; i++) { try { if ((await fetch(URL_)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }

const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
async function open(images, size = { width: 393, height: 851 }) {
  const ctx = await browser.newContext({ viewport: size, serviceWorkers: 'block', timezoneId: 'Asia/Riyadh' });
  await ctx.clock.install({ time: new Date('2026-12-25T10:20:00+03:00') }); // جمعة
  await ctx.addInitScript(() => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); localStorage.setItem('wird-mushaf-page', '300'); });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(u => u.hostname !== 'localhost', r => r.abort());
  if (!images) await page.route('**/art/names/**', r => r.abort());
  await page.goto(URL_, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__wirdAdhan && window.__wName && window.__prayerClock);
  return { page, errors, ctx };
}
const plate = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return { on: e.classList.contains('w-nm'), text: e.textContent, w: b.width, h: b.height }; }, sel);

{
  const { page, errors, ctx } = await open(true);
  const bad = await page.evaluate(async () => {
    const out = [];
    for (let n = 1; n <= 114; n++) {
      if (__wName.surahNo(__MUSHAF_IDX[n - 1][0]) !== n) out.push('رقم ' + n);
      try { const i = await __wName.image(n); if (!(i.naturalWidth > i.naturalHeight)) out.push('مقاس ' + n); } catch { out.push('صورة ' + n); }
    }
    return out;
  });
  assert.deepEqual(bad, []);
  await page.waitForFunction(() => document.querySelector('.sk-wd.w-nm'));
  assert.equal((await plate(page, '.sk-wd')).text, 'الجمعة');
  for (const [p, name] of [['fajr', 'الفجر'], ['dhuhr', 'الجمعة'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']]) {
    await page.evaluate(k => __wirdAdhan(k, false), p);
    await page.waitForFunction(() => document.querySelector('.adhan-card h2.w-nm'));
    const r = await plate(page, '.adhan-card h2');
    assert.equal(r.text, name); assert.ok(r.w > 100 && r.h > 60, p);
    assert.match(await page.textContent('.adhan-at b'), /[٠-٩]+:[٠-٩]{2}/);
  }
  // الأذان جوه الصفحة: بيشتغل لوحده، والزرار يوقفه، و«إغلاق» يسكته ويشيل الشاشة
  await page.evaluate(() => {
    const n = 8000 * 20, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
    w(0, 'RIFF'); w(8, 'WAVEfmt '); w(36, 'data');
    v.setUint32(4, 36 + n, true); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); v.setUint32(40, n, true);
    const src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })), Native = window.Audio, before = window.__adhanFor;
    window.Audio = function () { return (window.__testAudio = new Native()); };
    window.__adhanFor = () => src;
    try { __wirdAdhan('maghrib', true); } finally { window.__adhanFor = before; }
  });
  await page.waitForFunction(() => window.__testAudio && !__testAudio.paused && __testAudio.currentTime > 0);
  await page.click('[data-ad="stop"]');
  assert.equal(await page.evaluate(() => __testAudio.paused), true);
  await page.click('.adhan-card [data-ad="x"]');
  assert.equal(await page.locator('.adhan-ov').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
}
for (const size of [{ width: 320, height: 520 }, { width: 568, height: 320 }, { width: 393, height: 851 }, { width: 1280, height: 720 }]) {
  const { page, ctx } = await open(true, size);
  await page.evaluate(() => __wirdAdhan('maghrib', false));
  await page.waitForFunction(() => document.querySelector('.adhan-card h2.w-nm'));
  const r = await page.evaluate(() => { const c = document.querySelector('.adhan-card'), b = c.getBoundingClientRect(), n = c.querySelector('h2').getBoundingClientRect(); return { x: c.scrollWidth - c.clientWidth, top: b.top, bottom: innerHeight - b.bottom, name: n.left >= b.left && n.right <= b.right }; });
  assert.ok(r.x <= 0 && r.top >= 0 && r.bottom >= 0 && r.name, size.width + 'x' + size.height + ' ' + JSON.stringify(r));
  await ctx.close();
}
{
  const { page, errors, ctx } = await open(false);
  await page.evaluate(() => __wirdAdhan('asr', false));
  await page.waitForTimeout(600);
  const r = await plate(page, '.adhan-card h2');
  assert.equal(r.on, false); assert.equal(r.text, 'العصر'); assert.ok(r.h > 20);
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.querySelector('.adhan-card h2')).webkitTextFillColor), 'rgba(0, 0, 0, 0)');
  assert.deepEqual(errors, []);
  await ctx.close();
}
// At prayer time the native receiver owns automatic audio, even if a call silences it.
for (const native of [true, false]) {
  const { page, ctx } = await open(true);
  const noon = await page.evaluate(onDevice => {
    window.__WIRD_NATIVE = onDevice;
    window.__adhanFor = () => '/sample.mp3';
    window.__plays = 0;
    HTMLAudioElement.prototype.play = async () => { window.__plays++; };
    return prayerDay(0).events.dhuhr;
  }, native);
  await page.clock.fastForward(noon - await page.evaluate(() => Date.now()) + 20000);
  assert.equal(await page.locator('.adhan-ov').count(), 1);
  assert.equal(await page.evaluate(() => window.__plays), native ? 0 : 1);
  await ctx.close();
}
await browser.close();
console.log('✓ لوحات الأسماء: ١١٤ سورة و٦ أسماء صلاة، ٤ مقاسات، والرجوع للخط العادي');
process.exit(0);

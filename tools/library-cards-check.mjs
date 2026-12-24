// كل كارت في صفحة الأذكار بيفتح صفحة فيها محتوى من أول ضغطة، ورابط /learn المباشر كمان.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { chromium } from 'playwright-core';
import { build } from '../web/build.mjs';

const files = build();
const server = createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1) || 'index.html';
  const file = files[name];
  if (!file) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': file[0] });
  res.end(file[1]);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME });


try {
  const context = await browser.newContext({ viewport: { width: 393, height: 851 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    for (const [key, value] of Object.entries({ 'wird-setup-done': '1', 'wird-onboarded': '1', 'wird-welcome': String(Date.now()) })) localStorage.setItem(key, value);
  });
  const errors = [];
  const load = async path => {
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date('2026-12-22T07:00:00Z'));
    // تحميل الخطوط من الإنترنت مقفول في الفحص
    page.on('pageerror', error => { if (!/network error/i.test(error.message)) errors.push(`${path}: ${error.message}`); });
    await page.route(url => url.origin !== new URL(origin).origin, route => route.abort());
    // السيرفر بيرجّع التطبيق نفسه لمسار /learn
    await page.route(new URL("/learn", origin).href, async route => route.fulfill({ response: await route.fetch({ url: origin }) }));
    await page.goto(new URL(path, origin).href);
    await page.waitForFunction(() => window.__goTab && document.querySelector('.bottom-nav svg'));
    return page;
  };
  const filled = page => page.waitForFunction(() => {
    const body = [...document.querySelectorAll('.wp-page .wp-body')].filter(e => e.offsetWidth).pop();
    return body && body.innerText.trim().length > 40;
  }, null, { timeout: 8000 });

  const first = await load('/');
  await first.evaluate(() => { window.__goTab('library'); });
  await first.waitForSelector('.l2-shb');
  const titles = await first.locator('.l2-shb').evaluateAll(cards => cards.map(card => card.textContent.trim()));
  assert.ok(titles.some(title => title.includes('تعليم العبادات')), `learn card missing: ${titles}`);
  await first.close();
  for (let i = 0; i < titles.length; i++) {
    // «وِردي الخاص» بيفتح قايمة في نفس الصفحة مش صفحة لوحدها
    if (titles[i].includes('وِردي الخاص')) continue;
    // صفحة جديدة لكل كارت: العيب كان بيظهر في أول فتح بس
    const page = await load('/');
    await page.evaluate(() => { window.__goTab('library'); });
    await page.locator('.l2-shb').nth(i).click();
    await filled(page).catch(() => { throw new Error(`empty page from card: ${titles[i]}`); });
    await page.close();
  }
  const direct = await load('/learn');
  await filled(direct);
  await direct.close();

  // موبايل بالعرض: الأقسام كلها في الشاشة والعدّاد مش راكب على سطر الفترة. وعلى اللمس الشريط مش شفاف
  const phone = await browser.newContext({ viewport: { width: 780, height: 360 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await phone.addInitScript(() => { for (const key of ['setup-done', 'onboarded']) localStorage.setItem('wird-' + key, '1'); localStorage.setItem('wird-welcome', String(Date.now())); });
  const side = await phone.newPage();
  await side.clock.setFixedTime(new Date('2026-12-22T07:00:00Z'));
  await side.route(url => url.origin !== new URL(origin).origin, route => route.abort());
  await side.goto(origin);
  await side.waitForSelector('#skyCard .sk-cd');
  await side.waitForTimeout(800);
  const layout = await side.evaluate(() => {
    const box = selector => document.querySelector(selector).getBoundingClientRect();
    return {
      tabs: [...document.querySelectorAll('.bottom-nav [data-tab]')].map(tab => tab.getBoundingClientRect()).filter(r => r.top >= 0 && r.bottom <= innerHeight).length,
      overlap: box('#skyCard .sk-cd').bottom > box('#skyCard .sk-period').top,
    };
  });
  assert.deepEqual(layout, { tabs: 6, overlap: false });
  await side.setViewportSize({ width: 360, height: 780 });
  const alpha = await side.evaluate(() => getComputedStyle(document.querySelector('.bottom-nav')).backgroundColor);
  assert.match(alpha, /^rgb\(/, `see-through bottom bar without blur: ${alpha}`);
  await phone.close();
  assert.deepEqual(errors, []);
  console.log(`library cards: ${titles.length - 1} open with content on the first tap, /learn too, landscape bar and card — ok`);
} finally {
  await browser.close();
  server.close();
}

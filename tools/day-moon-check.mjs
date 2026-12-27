// كارت اليوم: من المغرب للفجر فيه قمر واحد ظاهر، وبالنهار شمس واحدة، ومفيش وقت السما فيه فاضية بعد الغروب.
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


// مواعيد مكة يوم ٢٣ ديسمبر ٢٠٢٦: المغرب ٥:٤٥ م، الفجر ٥:٣٣ ص
const cases = [
  ['2026-12-23T14:35:00Z', 0], // قبل المغرب بعشر دقايق
  ['2026-12-23T14:46:30Z', 0.5], // بعد المغرب بدقيقة
  ['2026-12-23T15:10:00Z', 1],
  ['2026-12-23T21:30:00Z', 1],
  ['2026-12-24T02:20:00Z', 1], // قبل الفجر
  ['2026-12-24T07:00:00Z', 0]
];
try {
  // Same instant, after sunset in Riyadh but before sunset in Makkah.
  for (const [at, least, city = 'makkah'] of [...cases, ['2026-12-23T14:35:00Z', 1, 'riyadh']]) {
    const context = await browser.newContext({ timezoneId: 'Asia/Riyadh', viewport: { width: 390, height: 844 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(at));
    await page.route(url => url.origin !== new URL(origin).origin, route => route.abort());
    await page.addInitScript(() => { for (const key of ['wird-setup-done', 'wird-onboarded']) localStorage.setItem(key, '1'); localStorage.setItem('wird-welcome', String(Date.now())); });
    await page.addInitScript(city => {
      const coords = city === 'riyadh' ? { name: 'الرياض', lat: 24.7136, lng: 46.6753 } : { name: 'مكة المكرمة', lat: 21.4225, lng: 39.8262 };
      localStorage.setItem('wird-prayer', JSON.stringify({ ...coords, city, pick: 1, countryCode:'SA', tz:'Asia/Riyadh', method:'uq', asr:1 }));
    }, city);
    await page.goto(origin);
    await page.waitForSelector('#skyCard .sk-scene > *', { state: 'attached' });
    assert.equal(await page.evaluate(() => P.city), city);
    const moons = await page.evaluate(() => [...document.querySelectorAll('#skyCard .sk-moon')].map(moon => {
      const box = moon.getBoundingClientRect(), card = document.getElementById('skyCard').getBoundingClientRect();
      return { opacity: +getComputedStyle(moon).opacity, inside: box.width > 0 && box.top >= card.top && box.left >= card.left && box.right <= card.right };
    }));
    assert.equal(moons.length, least ? 1 : 0, `${at}: moons ${moons.length}`);
    if (least) assert.ok(moons[0].inside && moons[0].opacity >= least, `${at}: ${JSON.stringify(moons[0])}`);
    await context.close();
  }
  console.log('The day card has one visible moon from Maghrib to Fajr');
} finally { await browser.close(); server.close(); }

// إذاعات الدول الرسمية: ظاهرة بأعلامها، وبث HLS بيشتغل وبيقف وبيتبدّل، والانقطاع بيظهر رسالة، من غير شبكة حقيقية.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { chromium } from 'playwright-core';
import { build } from '../web/build.mjs';

const files = build();
const server = createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1) || 'index.html';
  const file = files[name];
  if (!file) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': file[0] });
  res.end(file[2] ? Buffer.from(file[1], 'base64') : file[1]);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME });


const fixture = name => readFileSync(new URL('./fixtures/hls/' + name, import.meta.url));
const cors = { 'access-control-allow-origin': '*' };
let online = true;

try {
  const context = await browser.newContext({ viewport: { width: 393, height: 851 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [], scripts = [], streams = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (request.url().endsWith('/lib/hls.js')) scripts.push(request.url()); });
  await page.route(url => url.origin !== new URL(origin).origin, route => {
    const url = new URL(route.request().url());
    const media = /\.(m3u8|ts)$/.exec(url.pathname);
    if (!media || !online) return route.abort();
    if (media[1] === 'm3u8') streams.push(url.hostname + url.pathname);
    return media[1] === 'm3u8'
      ? route.fulfill({ body: fixture('live.m3u8'), headers: cors, contentType: 'application/vnd.apple.mpegurl' })
      : route.fulfill({ body: fixture(url.pathname.split('/').pop()), headers: cors, contentType: 'video/mp2t' });
  });
  await page.addInitScript(() => {
    for (const [key, value] of Object.entries({ 'wird-setup-done': '1', 'wird-onboarded': '1', 'wird-welcome': String(Date.now()) })) localStorage.setItem(key, value);
  });
  await page.goto(origin);
  await page.waitForFunction(() => window.__goTab && document.querySelector('.bottom-nav svg'));
  await page.evaluate(() => { window.__goTab('radio'); });
  await page.waitForSelector('.rd-card[data-id=jordan]');

  const official = ['jordan', 'sharjah', 'bahrain', 'algeria'];
  for (const id of official) {
    const flag = page.locator(`.rd-card[data-id=${id}] .rd-fl img`);
    assert.equal(await flag.getAttribute('src'), `/art/radio-logo-${id}.png`);
    await flag.scrollIntoViewIfNeeded();
    await page.waitForFunction(id => document.querySelector(`.rd-card[data-id=${id}] img`).naturalWidth > 0, id);
  }
  assert.equal(scripts.length, 0, 'hls.js downloaded before any station needs it');

  const hero = page.locator('.rd-hero');
  const live = id => page.waitForFunction(id => {
    const hero = document.querySelector('.rd-hero');
    return hero.dataset.station === id && hero.dataset.state === 'live';
  }, id, { timeout: 15000 });
  for (const id of ['jordan', 'sharjah', 'bahrain']) {
    await page.locator(`[data-listen=${id}]`).click();
    await live(id);
  }
  assert.equal(scripts.length, 1, 'hls.js should load once');
  // عنوان الأردن بالذات: quranradio.m3u8 فيه مسار فيديو فاضي بيوقف مشغّل آيفون
  assert.deepEqual([...new Set(streams)], [
    'jrtv-live.ercdn.net/jrradio/quranradiovideo.m3u8',
    'live.kwikmotion.com/smcquranlive/quranradiolive/playlist.m3u8',
    '5c7b683162943.streamlock.net/live/ngrp:radio-106-1_all/playlist.m3u8',
  ]);

  // الإيقاف بيقفل الاتصال: مفيش طلبات بعده
  await hero.locator('.rd-main').click();
  assert.equal(await hero.getAttribute('data-state'), 'idle');
  const after = streams.length;
  await page.waitForTimeout(6000);
  assert.equal(streams.length, after, 'stream keeps downloading after stop');

  // انقطاع البث: بيعيد المحاولة وبعدها رسالة واضحة، وبيرجع يشتغل لما الشبكة ترجع
  online = false;
  await page.locator('[data-listen=jordan]').click();
  await page.waitForFunction(() => document.querySelector('.rd-hero').dataset.state === 'err', null, { timeout: 60000 });
  online = true;
  await hero.locator('.rd-main').click();
  await live('jordan');
  assert.deepEqual(errors, []);
  console.log('official Arab Quran stations: flags, HLS play, switch, stop, outage and recovery — ok');
} finally {
  await browser.close();
  server.close();
}

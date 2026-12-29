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
const recitation = Buffer.from(files['dhikr/75.mp3'][1], 'base64');
// رد كل عنوان صوت: ok أو dead (مقطوع) أو hang (مابيردّش)
const reply = {};
// القايمة اللي على السيرفر، أحدث من المبنية في الكود
let remote = null;

try {
  const context = await browser.newContext({ viewport: { width: 393, height: 851 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [], scripts = [], streams = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (request.url().endsWith('/lib/hls.js')) scripts.push(request.url()); });
  await page.route(url => url.origin !== new URL(origin).origin, route => {
    const url = new URL(route.request().url());
    const media = /\.(m3u8|ts)$/.exec(url.pathname);
    if (!online) return route.abort();
    const audio = reply[url.hostname];
    if (audio) {
      streams.push(url.hostname + url.pathname);
      if (audio === 'hang') return;
      return audio === 'ok' ? route.fulfill({ contentType: 'audio/mpeg', body: recitation, headers: cors }) : route.abort();
    }
    if (!media) return route.abort();
    if (media[1] === 'm3u8') streams.push(url.hostname + url.pathname);
    return media[1] === 'm3u8'
      ? route.fulfill({ body: fixture('live.m3u8'), headers: cors, contentType: 'application/vnd.apple.mpegurl' })
      : route.fulfill({ body: fixture(url.pathname.split('/').pop()), headers: cors, contentType: 'video/mp2t' });
  });
  await page.route('**/api/radio/sources', route => remote
    ? route.fulfill({ contentType: 'application/json', body: JSON.stringify(remote) }) : route.fulfill({ status: 503, body: '' }));
  await page.addInitScript(() => {
    if (localStorage.getItem('wird-setup-done')) return;
    for (const [key, value] of Object.entries({ 'wird-setup-done': '1', 'wird-onboarded': '1', 'wird-welcome': String(Date.now()) })) localStorage.setItem(key, value);
  });
  const radioArt = [];
  page.on('request', req => {
    if (req.resourceType() === 'image' && /\/(?:qari-shuraim|radio-logo-jordan)\.png$/.test(req.url())) radioArt.push(req.url());
  });
  await page.goto(origin);
  await page.waitForFunction(() => window.__goTab && document.querySelector('.bottom-nav svg'));
  assert.deepEqual(radioArt, [], 'hidden radio downloads station artwork on home');
  await page.evaluate(() => { window.__goTab('radio'); });
  await page.waitForSelector('.rd-card[data-id=jordan]');

  await page.waitForFunction(() => document.querySelector('.rd-hero > img')?.naturalWidth > 0);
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
  await hero.locator('.rd-main').click();

  // الرابط الأساسي مقطوع: ينقل على الاحتياطي لوحده
  Object.assign(reply, { 'backup.qurango.net': 'dead', 'qurango.net': 'ok' });
  streams.length = 0;
  await page.locator('[data-listen=minsh]').click();
  await live('minsh');
  assert.deepEqual(streams.slice(0, 2), ['backup.qurango.net/radio/mohammed_siddiq_alminshawi', 'qurango.net/radio/mohammed_siddiq_alminshawi']);
  // ونفس الجلسة: يبدأ من اللي اشتغل
  await hero.locator('.rd-main').click();
  streams.length = 0;
  await page.locator('[data-listen=minsh]').click();
  await live('minsh');
  assert.equal(new URL('https://' + streams[0]).hostname, 'qurango.net');
  await hero.locator('.rd-main').click();

  // الأساسي مابيردّش خالص: مانستناش أكتر من ٨ ثواني
  reply['backup.qurango.net'] = 'hang';
  let started = Date.now();
  await page.locator('[data-listen=husr]').click();
  await live('husr');
  assert.ok(Date.now() - started > 7000 && Date.now() - started < 13000, `switch took ${Date.now() - started} ms`);
  await hero.locator('.rd-main').click();

  // النت مقطوع: مايعدّش محاولات، ويكمّل لوحده لما يرجع. واللي المستخدم وقّفه مايرجعش
  online = false;
  await context.setOffline(true);
  await page.locator('[data-listen=bahrain]').click();
  await page.waitForFunction(() => document.querySelector('.rd-hero').dataset.state === 'off', null, { timeout: 15000 });
  online = true;
  await context.setOffline(false);
  await live('bahrain');
  await hero.locator('.rd-main').click();
  await context.setOffline(true);
  await context.setOffline(false);
  await page.waitForTimeout(1500);
  assert.equal(await hero.getAttribute('data-state'), 'idle', 'stopped station came back by itself');

  // عنوان اتغيّر على السيرفر: بيوصل ويتحفظ، والعناوين المش آمنة بتترفض
  const built = JSON.parse(files['radio-sources.json'][1]);
  remote = { version: built.version + 1, stations: { ...built.stations, saudi: ['https://new.example/quran'], cairo: ['http://plain.example/x', 'javascript:1'] } };
  reply['new.example'] = 'ok';
  await page.goto(origin);
  await page.waitForFunction(() => window.__goTab && document.querySelector('.rd-card'));
  await page.evaluate(() => { window.__goTab('radio'); });
  await page.waitForFunction(version => JSON.parse(localStorage.getItem('wird-radio-src'))?.version === version, remote.version);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('wird-radio-src')));
  assert.deepEqual(saved.stations.cairo, built.stations.cairo);
  streams.length = 0;
  await page.locator('[data-listen=saudi]').click();
  await live('saudi');
  assert.equal(streams[0], 'new.example/quran');

  // صفحة السرعة: أرقام حقيقية من التشغيل اللي فات
  await page.evaluate(() => { window.__openRadioTimes(); });
  const times = await page.locator('.rd-times').innerText();
  assert.match(times, /إذاعة القرآن الكريم السعودية/);
  assert.match(times, /محمود خليل الحصري · مرتّل[\s\S]*من الرابط الاحتياطي/);
  assert.deepEqual(errors, []);
  console.log('official Arab Quran stations: flags, HLS play, switch, stop, outage, backup, offline resume, remote addresses and timing — ok');
} finally {
  await browser.close();
  server.close();
}

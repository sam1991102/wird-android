// أي ضغطة على الشريط السفلي لازم توصل، حتى والحركة شغالة، وآخر ضغطة هي اللي تكسب.
// اللمس هنا من CDP (مكان على الشاشة) مش click()، لأن click() بيعدّي على أي طبقة فوق الزرار ومايكشفش المشكلة.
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
const wait = ms => new Promise(done => setTimeout(done, ms));

async function open({ reduced = false, look, native = false, cpu = 1 } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  const errors = [];
  // ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
  await page.clock.setFixedTime(new Date('2026-12-22T07:00:00Z'));
  // السيرفر هنا بيقدّم ملفات الواجهة بس، فتحميل خطوط المصحف بيفشل: ده الخطأ الوحيد المتوقع
  page.on('pageerror', error => { if (error.message !== 'A network error occurred.') errors.push(error.message); });
  await page.route(url => url.origin !== new URL(origin).origin, route => route.abort());
  await page.addInitScript(([look, native]) => {
    if (native) window.__WIRD_NATIVE = true;
    const seed = { 'wird-setup-done': '1', 'wird-onboarded': '1', 'wird-welcome': String(Date.now()), 'wird-theme-v2': '1',
      'wird-theme-mode': 'manual', 'wird-dark': 'false', 'wird-look-i2': '1', 'wird-look-a2': '1', 'wird-look-f2': '1', 'wird-look-b2': '1' };
    if (look) seed['wird-look'] = JSON.stringify(look);
    for (const [key, value] of Object.entries(seed)) localStorage.setItem(key, value);
    window.__moves = 0;
    const animate = Element.prototype.animate;
    Element.prototype.animate = function () { if (this.id === 'main') window.__moves++; return animate.apply(this, arguments); };
  }, [look, native]);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  await page.goto(origin);
  await page.waitForFunction(() => window.__goTab && window.__openQibla && !document.getElementById('wSplash') && document.querySelector('.bottom-nav .is-lit'));
  await wait(1600); // setCategory بيتجاهل أول ثانية ونص من التشغيل
  const spots = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.bottom-nav [data-tab]')].map(tab => {
    const box = tab.getBoundingClientRect();
    return [tab.dataset.tab, { x: box.x + box.width / 2, y: box.y + box.height / 2 }];
  })));
  const touch = point => Promise.all([
    cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] }),
    cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  ]);
  async function taps(tabs, gap) {
    const sent = [];
    for (const [i, tab] of tabs.entries()) { if (i) await wait(gap); sent.push(touch(spots[tab])); }
    await Promise.all(sent);
    await settle();
  }
  const settle = async () => { await wait(500); await page.waitForFunction(() => !document.getElementById('main').getAnimations().length); };
  const state = () => page.evaluate(() => ({
    view: document.documentElement.dataset.view, tab: document.querySelector('.bottom-nav [aria-current=page]').dataset.tab,
    path: decodeURI(location.pathname), scroll: Math.round(scrollY), overlay: !!window.__wOverlayOpen(), wide: document.documentElement.scrollWidth > innerWidth
  }));
  return { context, page, errors, taps, touch, settle, state };
}
const at = (view, path) => ({ view, tab: view, path, scroll: 0, overlay: false, wide: false });
const HOME = at('home', '/');

try {
  // ١) ضغطتين ورا بعض بكل الفواصل، على سرعة عادية وعلى جهاز بطيء، وبالحركة ومن غيرها
  for (const options of [{}, { cpu: 4 }, { reduced: true }, { look: { motion: 'off' } }]) {
    const { context, page, errors, taps, state } = await open(options);
    for (const gap of [0, 20, 50, 100, 200, 300, 450]) for (let i = 0; i < 3; i++) {
      await taps(['library', 'home'], gap);
      assert.deepEqual(await state(), HOME, `${JSON.stringify(options)}: second tap lost after ${gap}ms`);
    }
    // آخر ضغطة تكسب مهما كان عددهم
    await taps(['library', 'mushaf', 'prayer', 'radio', 'mushaf'], 60);
    assert.equal((await state()).view, 'mushaf', `${JSON.stringify(options)}: the last of five taps must win`);
    assert.equal((await state()).tab, 'mushaf');
    if (options.reduced) assert.equal(await page.evaluate(() => window.__moves), 0, 'reduced motion must not animate');
    assert.deepEqual(errors, []);
    await context.close();
  }

  // ٢) سجل الرجوع بعد التنقل السريع هو نفسه بعد التنقل البطيء
  const trails = [];
  for (const gap of [900, 40]) {
    const { context, page, taps, settle, state } = await open();
    await taps(['library', 'prayer', 'mushaf'], gap);
    const trail = [await state()];
    for (let i = 0; i < 2; i++) { await page.goBack(); await settle(); trail.push(await state()); }
    trails.push(trail);
    await context.close();
  }
  assert.deepEqual(trails[1], trails[0], 'Back must behave the same after fast taps');

  // ٣) الحركة لسه شغالة بعد ضغطة على الشريط (nav-fast بيقفل حركات CSS)، والتبديل نفسه فوري
  {
    const { context, page, touch, settle, state } = await open();
    const during = await page.evaluate(() => {
      document.querySelector('.bottom-nav [data-tab=library]').click();
      const { opacity, transform } = getComputedStyle(document.getElementById('main'));
      return { view: document.documentElement.dataset.view, opacity: +opacity, moved: transform !== 'none' };
    });
    assert.equal(during.view, 'library', 'the view must switch in the same task as the tap');
    assert.ok(during.moved && during.opacity < 1, 'the entrance must be visible');
    // محتوى الصفحة نفسه بيستقبل اللمس أثناء الحركة
    await page.evaluate(() => { addEventListener('click', event => { window.__hit = !!event.target.closest('main'); }, true); });
    await touch(await page.evaluate(() => { const box = document.querySelector('#library .l2-t').getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; }));
    await settle();
    assert.equal(await page.evaluate(() => window.__hit), true, 'page content must receive taps during the entrance');
    assert.equal((await state()).view, 'library');

    // العناصر الثابتة جوه الصفحة ماتتحركش من مكانها: التمرير أثناء الحركة بيقفلها
    await page.evaluate(() => { window.__goTab('mushaf'); scrollTo({ top: 900, behavior: 'instant' }); });
    await page.waitForFunction(() => scrollY > 0 && !document.getElementById('main').getAnimations().length, null, { timeout: 250 });
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('main')).transform), 'none');
    await context.close();
  }

  // ٤) الضغط على تبويب وفيه صفحة أو إعدادات مفتوحة فوقه
  {
    const { context, page, errors, taps, state } = await open();
    for (const openLayer of ['__openQibla', '__openSettings', '__openTools']) {
      await page.evaluate(name => window[name](), openLayer);
      await page.waitForFunction(() => window.__wOverlayOpen());
      await taps(['library', 'prayer', 'home'], 60);
      assert.deepEqual(await state(), HOME, `${openLayer}: fast taps over an open layer`);
    }
    assert.deepEqual(errors, []);
    await context.close();
  }

  // قفل أي نافذة بيرجّع نفس مكان الصفحة فورًا، مش بتمرير ناعم من فوق
  {
    const { context, page, settle } = await open();
    await page.evaluate(() => window.__goTab('library'));
    await wait(500);
    await page.evaluate(() => scrollTo({ top: 700, behavior: 'instant' }));
    await page.waitForFunction(() => scrollY === 700);
    for (const [openLayer, close] of [['__openQibla', '.wp-back'], ['__openSettings', '.st [aria-label="إغلاق"]']]) {
      await page.evaluate(name => window[name](), openLayer);
      await page.waitForFunction(() => document.documentElement.classList.contains('ov-lock'));
      const seen = await page.evaluate(close => new Promise(done => {
        const seen = [];
        document.querySelector(close).click();
        (function look() {
          if (!document.documentElement.classList.contains('ov-lock')) seen.push(Math.round(scrollY));
          if (seen.length < 12) requestAnimationFrame(look); else done(seen);
        })();
      }), close);
      assert.deepEqual([...new Set(seen)], [700], `${openLayer}: the page must not travel back to its place (${seen})`);
      await settle();
    }
    await context.close();
  }

  // ٥) تطبيق أندرويد: تنقل مباشر من غير حركة
  {
    const { context, page, taps, state } = await open({ native: true });
    await taps(['library', 'home'], 50);
    assert.equal((await state()).view, 'home');
    assert.equal(await page.evaluate(() => window.__moves), 0, 'the Android app switches directly');
    await context.close();
  }
  console.log('Every tab tap lands, the last one wins, and the entrance never blocks input');
} finally { await browser.close(); server.close(); }

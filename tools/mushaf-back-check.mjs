// فحص الرجوع في المصحف: من الجزء أو السورة للقارئ ثم رجوع المتصفح، زر الرجوع داخل القارئ، والشريط السفلي. وفحص عنوان «الأجزاء الثلاثون».
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8800, CHROME = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => { try { srv.kill(); } catch {} });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
const W = ms => new Promise(r => setTimeout(r, ms));

for (const [name, vp] of [['m', { width: 393, height: 851 }], ['d', { width: 1280, height: 800 }]]) {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.addInitScript(() => { try { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); localStorage.setItem('wird-welcome', String(Date.now())); } catch {} });
  const page = await ctx.newPage(); await page.clock.setFixedTime(CLOCK); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
  // The web server has no bundled Mushaf index. This test opens Al-Fatihah,
  // so provide only its surah-to-page mapping without relying on the network.
  await page.route('**/mushaf/meta.json', route => route.fulfill({
    json: { p: [[1]] },
  }));
  const p = `[${name}] `;
  const st = () => page.evaluate(() => ({ url: location.pathname, view: document.documentElement.dataset.view, reader: [...document.querySelectorAll('.mp-bar')].filter(e => e.getClientRects().length).length, pages: [...document.querySelectorAll('.wp-page')].filter(e => e.getClientRects().length).length }));
  await page.goto(`http://localhost:${PORT}/`); await W(1800);
  await page.evaluate(() => window.__goTab('mushaf')); await W(1800);
  const s0 = await st(); ok(s0.view === 'mushaf', p + 'المصحف ما فتحش: ' + JSON.stringify(s0));
  /* عنوان الأجزاء وتسمية البلاطات */
  const lab = await page.evaluate(() => ({ h: document.querySelector('.mh-jh b')?.textContent, g: document.querySelector('.mh-strip')?.getAttribute('aria-label'), n: document.querySelectorAll('.mh-strip button').length, t2: document.querySelectorAll('.mh-strip button b')[1]?.textContent, surahs: document.querySelectorAll('[data-k=all] .mh-sc').length }));
  ok(lab.h === 'الأجزاء الثلاثون' && lab.g === 'الأجزاء الثلاثون' && lab.n === 30 && lab.t2 === 'الْجُزْءُ ٢' && lab.surahs === 0, p + 'عنوان الأجزاء أو البلاطات: ' + JSON.stringify(lab));
  /* جزء ← قارئ ← رجوع المتصفح */
  await page.evaluate(() => document.querySelector('.mh-strip button[data-j="5"]').click()); await W(1800);
  const s1 = await st(); ok(s1.url !== s0.url || s1.pages > s0.pages || s1.reader > 0, p + 'القارئ ما فتحش من الجزء: ' + JSON.stringify([s0, s1]));
  /* رجوع المتصفح الأول من القارئ بيظهر تنبيه (حماية من الخروج بالغلط)، والتاني بيقفله */
  await page.goBack(); await W(700); const s1b = await st(); ok(s1b.reader === 1, p + 'الرجوع الأول لازم يفضل في القارئ (حماية): ' + JSON.stringify(s1b));
  await page.goBack(); await W(1200); const s2 = await st();
  ok(s2.view === 'mushaf' && s2.reader === 0 && s2.pages === s0.pages, p + 'رجوع المتصفح من القارئ ما رجّعش المصحف: ' + JSON.stringify(s2));
  const choose=key=>page.locator('[data-index="'+key+'"]').click();
  /* الأقسام المخفية بتتبني أول ما تتفتح بس، ومرة واحدة، والبحث بيشتغل قبل ما تتفتح */
  const built = () => page.evaluate(() => ['[data-k=all] .mh-chapter', '[data-quarter]', '.mh-wheel [role=option]'].map(q => document.querySelectorAll(q).length).join());
  ok(await built() === '0,0,0', p + 'أقسام مخفية اتبنت قبل فتحها: ' + await built());
  await page.locator('.mh-find input').fill('الكهف');
  ok(await page.locator('[data-k=all] .mh-sc:visible').count() === 1 && (await page.locator('[data-k=matches]').innerText()) === '١ من ١١٤', p + 'البحث قبل فتح قسم السور');
  await page.locator('.mh-find input').clear();
  ok(await page.locator('#mh-juz').isVisible() && (await page.locator('[data-k=matches]').textContent()) === '١١٤ سورة', p + 'الرجوع للأجزاء بعد مسح البحث');
  for (let i = 0; i < 2; i++) { await choose('hizb'); await choose('surahs'); }
  ok(await built() === '114,240,0', p + 'السور أو الأحزاب اتبنت ناقصة أو مكررة: ' + await built());
  const type = await page.locator('.mh-strip button b,.mh-script,.mh-hname,.mh-part').evaluateAll(nodes =>
    nodes.map(el=>{const s=getComputedStyle(el);return [s.fontFamily,s.fontWeight]}));
  ok(type.length===234 && type.every(([family,weight])=>family.split(",")[0].replaceAll('"','')==='Amiri Quran' && weight==='400'),p+'خط عناوين المصحف');
  await choose('hizb');
  ok(await page.locator('[data-hizb]:visible').count()===60,p+'عدد الأحزاب');
  ok(await page.locator('[data-quarter]').count()===240,p+'أرباع الأحزاب');
  await choose('pages');
  ok(await page.locator('.mh-wheel [role=option]').count()===604,p+'عجلة الصفحات');
  await page.locator('.mh-pick input').fill('٦٠٤');
  ok(await page.locator('#mh-p-604').getAttribute('aria-selected')==='true',p+'اختيار آخر صفحة');
  await page.locator('.mh-find input').fill('البقرة');
  ok(await page.locator('[data-k=all] [data-s="2"]').isVisible(),p+'البحث عن سورة من تبويب الصفحات');
  await page.locator('.mh-find input').clear();
  ok(await page.locator('#mh-p-604').getAttribute('aria-selected')==='true',p+'استعادة الصفحة بعد مسح البحث');
  await page.locator('.mh-save-page').click();
  ok(await page.locator('.mh-saved-pages [data-page="604"]').isVisible(),p+'حفظ الصفحة');
  await page.locator('.mh-save-page').click();
  ok(await page.locator('.mh-saved-pages [data-page]').count()===0,p+'إزالة الصفحة');
  await choose('surahs');
  /* سورة ← قارئ ← زر الرجوع جوّه القارئ */
  await page.locator('[data-k=all] .mh-sc').first().click(); await W(1800);
  const s3 = await st();
  const back = await page.evaluate(() => { const b = [...document.querySelectorAll('.mp-bar [data-m=close]')].find(x => x.getClientRects().length); if (b) b.click(); return !!b; }); await W(1200);
  const s4 = await st(); ok(back && s4.view === 'mushaf' && s4.reader === 0, p + 'زر الرجوع جوّه القارئ: ' + JSON.stringify({ back, s3, s4 }));
  // Use the bundled first page and font while external requests are blocked.
  const cors = { 'Access-Control-Allow-Origin': '*' };
  await page.route(/\/verses\/by_page\/1\?/, route => route.fulfill({
    path:'app-data/qdata/p/1.json',headers:cors
  }));
  await page.route('**/woff2/p1.woff2', route => route.fulfill({
    path:'app-data/qdata/f/p1.woff2',headers:cors
  }));
  // A reader behind the khatma dialog can still report the correct page.
  await page.locator('.mh-khc').click();
  await page.locator('.kh-page #khDays').fill('55');
  await page.locator('.kh-page #khStart').click();
  await page.locator('.mh-kx-go').click();
  await page.locator('.kh-page').waitFor({state:'detached',timeout:3000});
  await page.locator('.mp-book .mp-num').filter({hasText:/^١$/}).first().waitFor({timeout:6000});
  await page.locator('.mp-bar [data-m=close]').click({timeout:3000});
  await W(600);
  ok((await st()).reader===0 && await page.evaluate(()=>window.__khatma.load().pos===0),p+'فتح وِرد اليوم والعودة دون احتساب القراءة');
  /* سورة ← قارئ ← الشريط السفلي (الرئيسية) */
  await page.locator('[data-k=all] .mh-sc').first().click(); await W(1500);
  await page.evaluate(() => window.__goTab('home')); const tab = true; await W(1500);
  const s5 = await st(); ok(tab && s5.reader === 0 && s5.view === 'home', p + 'الشريط السفلي من القارئ: ' + JSON.stringify({ tab, s5 }));
  await page.goBack(); await W(800); const s6 = await st(); ok(s6.reader === 0, p + 'رجوع بعد الشريط السفلي فتح قارئ قديم: ' + JSON.stringify(s6));
  ok(errs.length === 0, p + 'أخطاء جافاسكريبت: ' + errs.join(' | ')); await ctx.close();
}
/* Fresh mobile sessions on a slow connection: setup must wait for Home. */
for (const colorScheme of ['light', 'dark']) {
  const ctx = await browser.newContext({
    viewport: { width: 320, height: 520 }, isMobile: true, hasTouch: true, colorScheme,
  });
  try {
    // Set only the theme preference. Onboarding storage stays empty.
    await ctx.addInitScript(() => {
      localStorage.setItem('wird-theme-v2', '1');
      localStorage.setItem('wird-theme-mode', 'device');
    });
    const page = await ctx.newPage(); await page.clock.setFixedTime(CLOCK);
    await page.route(url => url.hostname !== 'localhost', route => route.abort());
    const network = await ctx.newCDPSession(page);
    await network.send('Network.enable');
    await network.send('Network.emulateNetworkConditions', {
      offline: false, latency: 400, downloadThroughput: 160000, uploadThroughput: 25000,
    });
    await page.goto(`http://localhost:${PORT}/القرآن-الكريم`, {
      waitUntil: 'domcontentloaded', timeout: 90000,
    });
    const tile = page.getByRole('button', { name: /^الجزء ١،/ });
    const setup = page.getByRole('heading', { name: 'أهلًا بك في وِرد', exact: true });
    const close = page.locator('.mp-bar [data-m=close]');
    // Give the default 600 ms setup timer and first-visit welcome time to run.
    await tile.waitFor({ state: 'visible' });
    await W(1200);
    if (await setup.isVisible()) throw new Error('Setup covered the first Mushaf visit');
    const welcome = page.locator('.wl-later:visible');
    if (await welcome.count()) await welcome.tap();
    await page.waitForFunction(() => !document.documentElement.classList.contains('ov-lock'));
    const dark = await page.locator('html').evaluate(el => el.classList.contains('dark'));
    if (dark !== (colorScheme === 'dark')) throw new Error('Unexpected theme');
    // Check the initial viewport before Playwright can scroll an obscured action into view.
    const readable = await page.locator('.mh-stage .mh-go').evaluate(button => {
      const rect = button.getBoundingClientRect();
      const nav = document.querySelector('.bottom-nav').getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= nav.top && rect.height >= 44 &&
        button.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
    });
    if (!readable) throw new Error('Reading action is covered on the initial screen');
    await tile.tap();
    await close.waitFor({ state: 'visible' });
    if (await setup.isVisible()) throw new Error('Setup covered the open reader');
    await close.tap();
    await close.waitFor({ state: 'hidden' });
    if (await setup.isVisible()) throw new Error('Setup appeared after closing the reader');
    const install = page.locator('.wd-x:visible');
    if (await install.count()) await install.first().tap();
    await page.locator('.bottom-nav').getByRole('link', { name: 'الرئيسية', exact: true }).tap();
    await setup.waitFor({ state: 'visible', timeout: 10000 });
    console.log(`✓ First Mushaf visit at 320×520, slow connection, ${colorScheme}`);
  } catch (error) {
    fails.push(`[first Mushaf visit / ${colorScheme}] ${error.message}`);
  } finally {
    await ctx.close();
  }
}
await browser.close();
if (fails.length) { console.error('✗ المصحف\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
console.log('✓ المصحف: عنوان الأجزاء الثلاثون، والرجوع من القارئ (المتصفح وزر القارئ والشريط السفلي) — موبايل وكمبيوتر');
process.exit(0);

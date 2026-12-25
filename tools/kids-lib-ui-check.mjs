// فحص واجهة ركن الأطفال (٥٣ قصة): سماء النجوم، الأقسام، روابط مستقلة، بحث، «كمّل» لنفس المشهد، أسئلة، لعبة الترتيب، رجوع بخطوة واحدة، تحميل كسول للفيديو.
// التشغيل: node tools/kids-lib-ui-check.mjs   (SHOTS=/tmp/x يحفظ لقطات)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8794, CHROME = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
const SHOTS = process.env.SHOTS; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
/* فيديو تجربة صغير مكان فيديو «أصحاب الفيل»، متكمّل بصندوق free لنفس الحجم المسجّل، عشان نجرّب السيرفر الحقيقي (Range) من غير ما نحفظ الفيديوهات في المستودع */
const SIZE = JSON.parse(readFileSync('web/site/kids/lib/index.json', 'utf8')).stories.find(s => s.slug === 'fil').vb;
const CLIPS = mkdtempSync(path.join(tmpdir(), 'kids-'));
{ const c = readFileSync('tools/fixtures/kids-clip.mp4'), pad = Buffer.alloc(SIZE - c.length); pad.writeUInt32BE(pad.length, 0); pad.write('free', 4); writeFileSync(path.join(CLIPS, 'fil.mp4'), Buffer.concat([c, pad])); }
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT), KIDS_VIDEOS: CLIPS }, stdio: 'ignore' });
process.on('exit', () => { try { srv.kill(); } catch {} rmSync(CLIPS, { recursive: true, force: true }); });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
const W = ms => new Promise(r => setTimeout(r, ms));
{ /* أجزاء الفيديو: آيفون بيطلب بايتين الأول، والتقديم بيطلب من نص الملف */
  const raw = readFileSync(path.join(CLIPS, 'fil.mp4')), get = range => fetch(`http://localhost:${PORT}/kids/video/fil.mp4`, { headers: range ? { range } : {} });
  for (const [range, a, b] of [['bytes=0-1', 0, 1], ['bytes=0-', 0, SIZE - 1], ['bytes=70000-150000', 70000, 150000], [`bytes=${SIZE - 5000}-`, SIZE - 5000, SIZE - 1], ['bytes=-700', SIZE - 700, SIZE - 1]]) {
    const r = await get(range), body = Buffer.from(await r.arrayBuffer());
    ok(r.status === 206 && r.headers.get('content-range') === `bytes ${a}-${b}/${SIZE}` && r.headers.get('content-type') === 'video/mp4' && body.equals(raw.subarray(a, b + 1)), 'جزء الفيديو ' + range + ' غلط: ' + r.status + ' ' + r.headers.get('content-range') + ' ' + body.length);
  }
  const full = await get(); ok(full.status === 200 && (await full.arrayBuffer()).byteLength === SIZE, 'الفيديو كامل');
  ok((await get(`bytes=${SIZE}-`)).status === 416, 'طلب بعد آخر الملف لازم يرجع 416');
  ok((await fetch(`http://localhost:${PORT}/kids/video/nope.mp4`)).status === 404, 'فيديو مش موجود لازم يرجع 404');
}

async function run(name, vp, dark) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: vp.width < 600, hasTouch: vp.width < 600 });
  await ctx.addInitScript(d => { try { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); localStorage.setItem('wird-welcome', String(Date.now()));  } catch {} }, dark);
  const page = await ctx.newPage(); await page.clock.setFixedTime(CLOCK); const errs = [], ext = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => { ext.push(r.request().url()); r.abort(); });
  const vids = []; page.on('request', r => { if (/\/kids\/video\//.test(r.url())) vids.push(r.url()); });
  /* قصة من غير فيديو لازم تفضل شغالة */
  await page.route('**/kids/lib/index.json', async r => { const j = await (await r.fetch()).json(), g = j.stories.find(s => s.slug === 'ghasl'); delete g.v; delete g.vb; r.fulfill({ json: j }); });
  const T = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${n}.png` }); };
  const st = () => page.evaluate(() => ({ url: location.pathname, subs: document.querySelectorAll('.kd-sub').length, root: !!document.getElementById('kidsCorner'), count: (document.querySelector('.kl-count:not([hidden])') || {}).textContent, cats: document.querySelectorAll('#kidsCorner .kl-cat').length, cards: ([...document.querySelectorAll('.kd-page')].pop() || document).querySelectorAll('.kl-card').length, h1: [...document.querySelectorAll('.kd-sub h1')].pop()?.textContent }));
  const p = `[${name}] `;

  /* ١) الرئيسية: سماء بنجمة لكل قصة + القصة الجاية + ٦ أقسام و«تعلّم عبادتك» الأول */
  await page.goto(`http://localhost:${PORT}/kids`); await W(2500);
  if (dark) { await page.evaluate(() => { const b = document.getElementById('themeBtn'); for (let i = 0; i < 3 && b && !document.documentElement.classList.contains('dark'); i++) b.click(); }); await W(400); ok(await page.evaluate(() => document.documentElement.classList.contains('dark')), p + 'الوضع الليلي ما اتفعّلش'); }
  let s = await st();
  ok(s.root && s.subs === 0 && s.cats === 6 && s.cards === 0, p + 'الركن لازم يفتح على ٦ أقسام: ' + JSON.stringify(s));
  ok(await page.evaluate(() => document.querySelector('.kl-cat').dataset.sec === 'ibadah'), p + '«تعلّم عبادتك» لازم تبقى أول بطاقة');
  ok(await page.evaluate(() => document.querySelectorAll('.kl-stars circle').length === 53 && !document.querySelector('.kl-stars .on')), p + 'سماء النجوم لازم يبقى فيها ٥٣ نجمة مطفية في الأول');
  ok(await page.evaluate(() => { const v = document.querySelector('.kl-stars').getBoundingClientRect(); return [...document.querySelectorAll('.kl-stars circle')].every(c => { const r = c.getBoundingClientRect(); return r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom; }); }), p + 'فيه نجمة برّه السما');
  ok(await page.evaluate(() => /قصة اليوم/.test(document.querySelector('.kl-go').textContent)), p + 'قصة اليوم غايبة');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), p + 'فيه تمرير أفقي');
  await T('home');
  /* بحث (همزة وتشكيل) */
  await page.fill('.kl-search', 'اغسل'); await W(200); s = await st(); ok(s.cards === 1 && s.count === 'قصة واحدة', p + 'البحث «اغسل» لازم يلاقي أغسل يديّ: ' + JSON.stringify(s));
  await page.fill('.kl-search', 'xyz'); await W(200); s = await st(); ok(s.cards === 0 && /مفيش/.test(await page.textContent('.kl-empty')), p + 'مفيش رسالة لما البحث فاضي');
  await page.fill('.kl-search', 'عليه السلام'); await W(200); s = await st(); ok(s.cards === 24 && s.count === '٢٤ قصة', p + 'البحث «عليه السلام»: ' + JSON.stringify(s));
  await page.fill('.kl-search', ''); await W(200);
  /* صفحة القسم، والقصة جوّاها، والرجوع خطوة خطوة */
  await page.click('[data-sec="habits"]'); await W(900); s = await st(); ok(s.cards === 11 && s.url === '/kids/library/habits' && s.subs === 1 && s.h1 === 'عادات وآداب', p + 'صفحة القسم: ' + JSON.stringify(s));
  await page.click('.kl-card[data-slug="tabaq"]'); await W(1200); s = await st(); ok(s.url === '/kids/story/tabaq' && s.subs === 2, p + 'القصة من القسم: ' + JSON.stringify(s));
  await page.goBack(); await W(900); s = await st(); ok(s.url === '/kids/library/habits' && s.subs === 1, p + 'الرجوع من القصة لازم يرجّع القسم: ' + JSON.stringify(s));
  await page.goBack(); await W(900); s = await st(); ok(s.url === '/kids' && s.subs === 0 && s.cats === 6, p + 'الرجوع من القسم لازم يرجّع الأقسام: ' + JSON.stringify(s));
  /* لعبة الترتيب: الغلط ما بيتحسبش، والصح بيتعدّ لحد الآخر */
  for (const g of ['wudu', 'salat']) {
   await page.click('[data-sec="ibadah"]'); await W(900); await page.click(`[data-game="${g}"]`); await W(1200);
   ok(await page.evaluate(() => { const t = i => document.querySelector(`.kl-tl[data-i="${i}"]`); t(5).click(); if (t(5).dataset.ok) return false; for (let i = 0; i < 9; i++) t(i).click(); return document.querySelectorAll('.kl-tl[data-ok]').length === 9 && !!document.querySelector('.kl-again'); }), p + 'لعبة الترتيب ' + g);
   ok(await page.evaluate(() => [...document.querySelectorAll('.kl-tl span')].every(x => x.textContent && !/مشهد/.test(x.textContent))), p + 'أسماء خطوات اللعبة ' + g);
   if (g === 'wudu') await T('game');
   await page.goBack(); await W(700); await page.goBack(); await W(700);
  }
  await page.fill('.kl-search', 'فيل'); await W(200);
  /* ٢) فتح قصة */
  await page.click('#kidsCorner .kl-card'); await W(1200); s = await st();
  ok(s.url === '/kids/story/fil' && s.subs === 1, p + 'فتح القصة: ' + JSON.stringify(s));
  const hasText = await page.evaluate(() => document.querySelectorAll('.kl-sc .kd-text').length > 10 && !!document.querySelector('.kd-learn li') && !!document.querySelector('.kl-quiz [data-q="show"]'));
  ok(hasText, p + 'نص القصة أو الدروس أو الأسئلة ناقصة');
  ok(await page.evaluate(() => !document.querySelector('.kl-story video') && !!document.querySelector('.kl-play') && document.querySelector('.kl-play').getAttribute('aria-label').includes('أصحاب الفيل')), p + 'لازم يبقى فيه زر تشغيل بدون فيديو قبل الضغط');
  ok(!vids.length, p + 'الفيديو اتحمّل قبل الضغط على التشغيل');
  ok(await page.evaluate(() => !document.querySelector('[data-k="legacy"]')), p + 'زر القارئ القديم لسه موجود');
  await T('story');
  /* تشغيل بلوحة المفاتيح */
  const vid = () => page.evaluate(() => { const v = document.querySelector('.kl-story video'); return v && { t: v.currentTime, paused: v.paused, w: v.videoWidth, d: v.duration, err: v.error && v.error.code, label: v.getAttribute('aria-label') }; });
  const until = async f => { for (let i = 0; i < 40; i++) { const v = await vid(); if (v && f(v)) return v; await W(150); } return vid(); };
  await page.evaluate(() => { window.__radio0 = 0; window.__wAudioFocus.claim(new Audio(), () => { window.__radio0 = 1; }); });
  await page.focus('.kl-play'); await page.keyboard.press('Enter');
  let v = await until(v => v.t > 0.3);
  ok(v && v.t > 0.3 && !v.paused && v.w === 320 && v.label.includes('أصحاب الفيل'), p + 'الفيديو ما اشتغلش بعد Enter: ' + JSON.stringify(v));
  ok(await page.evaluate(() => window.__radio0 === 1), p + 'الفيديو لازم يوقّف أي صوت تاني شغال');
  await T('video');
  await page.evaluate(() => { document.querySelector('.kl-story video').currentTime = 30; }); v = await until(v => v.t > 30.3);
  ok(v.t > 30.3 && !v.err, p + 'التقديم في الفيديو: ' + JSON.stringify(v));
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('wird-kids-vid')).fil >= 30), p + 'مكان الفيديو ما اتسجّلش');
  /* الرجوع بيوقّف الفيديو، والفتح تاني بيكمّل من مكانه */
  const h = await page.evaluateHandle(() => document.querySelector('.kl-story video'));
  await page.goBack(); await W(900); ok(await h.evaluate(v => v.paused), p + 'الفيديو فضل شغال بعد الرجوع');
  await page.click('#kidsCorner .kl-card'); await W(1200);
  ok(await page.evaluate(() => /كمّل الفيديو/.test(document.querySelector('.kl-play .kl-vt').textContent)), p + 'زر «كمّل الفيديو» غايب');
  await page.click('.kl-play'); v = await until(v => v.t > 29); ok(v && v.t > 29, p + 'الفيديو ما كمّلش من مكانه: ' + JSON.stringify(v));
  /* آخر الفيديو بينوّر نجمة القصة */
  await page.evaluate(() => { document.querySelector('.kl-story video').currentTime = 59; });
  for (let i = 0; i < 40 && await page.evaluate(() => document.querySelector('.kl-fin').getAttribute('aria-pressed') !== 'true'); i++) await W(150);
  ok(await page.evaluate(() => document.querySelector('.kl-fin').getAttribute('aria-pressed') === 'true' && !JSON.parse(localStorage.getItem('wird-kids-vid')).fil), p + 'آخر الفيديو لازم ينوّر نجمة القصة');
  await page.click('.kl-fin'); await W(100);
  /* من غير إنترنت: رسالة واضحة والزر يرجع */
  await page.goBack(); await W(900); await page.click('#kidsCorner .kl-card'); await W(1200);
  await page.route('**/kids/video/**', r => r.abort()); await page.click('.kl-play'); await W(900);
  ok(await page.evaluate(() => /إنترنت/.test((document.querySelector('.kl-ve') || {}).textContent) && !!document.querySelector('.kl-play')), p + 'رسالة انقطاع الإنترنت غايبة');
  await page.unroute('**/kids/video/**'); await page.click('.kl-play'); v = await until(v => v.t > 0.2); ok(v && v.t > 0.2, p + 'إعادة المحاولة بعد رجوع الإنترنت');
  /* الأسئلة: الإجابة مستخبّية لحد ما يطلبها، و«تاني بعدين» بترجّع السؤال في الآخر */
  ok(await page.evaluate(() => { const q = s => document.querySelector('.kl-quiz ' + s), n = document.querySelectorAll('.kl-pips i').length, first = q('.kl-qq').textContent; if (q('.kl-qa').textContent) return false; q('[data-q="show"]').click(); if (!q('.kl-qa').textContent) return false; q('[data-q="later"]').click(); if (q('.kl-qq').textContent === first) return false; let last; for (let i = 0; i < n; i++) { last = q('.kl-qq').textContent; q('[data-q="show"]').click(); q('[data-q="yes"]').click(); } return last === first && document.querySelectorAll('.kl-pips .on').length === n && !!q('[data-q="again"]'); }), p + 'أسئلة القصة');
  /* «خلّصت القصة» */
  await page.click('.kl-fin'); await W(150);
  ok(await page.evaluate(() => document.querySelector('.kl-fin').getAttribute('aria-pressed') === 'true' && JSON.parse(localStorage.getItem('wird-kids-read')).fil === 1), p + 'زر خلّصت القصة ما اشتغلش');
  /* رجوع واحد: لقائمة المكتبة بنفس البحث وبالتقدّم المحدّث */
  await page.goBack(); await W(900); s = await st();
  ok(s.url === '/kids' && s.subs === 0 && s.cards === 1 && await page.inputValue('.kl-search') === 'فيل', p + 'الرجوع من القصة ما رجّعش القايمة بحالتها: ' + JSON.stringify(s));
  ok(await page.evaluate(() => !!document.querySelector('.kl-done')), p + 'نجمة القصة مش باينة على بطاقتها');
  await page.fill('.kl-search', ''); await W(200);
  ok(await page.evaluate(() => document.querySelectorAll('.kl-stars .on').length === 1 && /نجمة واحدة من ٥٣/.test(document.querySelector('.kl-pt').textContent)), p + 'السما ما نوّرتش بعد ما خلّص القصة');
  /* «كمّل» بترجّع لنفس المشهد */
  await page.click('[data-sec="quran"]'); await W(900); await page.click('.kl-card[data-slug="kahf"]'); await W(1500);
  await page.evaluate(() => { const x = document.querySelectorAll('.kl-story .kl-sc')[8], g = x.closest('.kd-page'); g.scrollTop += x.getBoundingClientRect().top - 140; }); await W(700);
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('wird-kids-pos')).kahf === 8), p + 'مكان القصة ما اتسجّلش');
  await page.goBack(); await W(900); await page.goBack(); await W(900);
  ok(await page.evaluate(() => /كمّل القصة/.test(document.querySelector('.kl-go').textContent) && /أصحاب الكهف/.test(document.querySelector('.kl-go').textContent)), p + 'بطاقة «كمّل» غايبة');
  await page.click('.kl-go'); await W(1800);
  ok(await page.evaluate(() => { const t = document.querySelectorAll('.kl-story .kl-sc')[8].getBoundingClientRect().top; return t > 60 && t < 200; }), p + '«كمّل» ما رجّعتش لنفس المشهد: ' + await page.evaluate(() => document.querySelectorAll('.kl-story .kl-sc')[8].getBoundingClientRect().top));
  await page.goBack(); await W(900);
  await page.goBack(); await W(900); s = await st();
  ok(!s.root, p + 'الرجوع من الركن ما قفلوش: ' + JSON.stringify(s));
  /* ٣) روابط مباشرة */
  await page.goto(`http://localhost:${PORT}/kids/library/sahaba`); await W(2500); s = await st();
  ok(s.root && s.cards === 5 && s.subs === 1 && s.url === '/kids/library/sahaba', p + 'رابط القسم المباشر: ' + JSON.stringify(s));
  await page.goto(`http://localhost:${PORT}/kids/story/kahf`); await W(2800); s = await st();
  ok(s.url === '/kids/story/kahf' && s.subs === 1 && s.h1 === 'أصحاب الكهف', p + 'رابط القصة المباشر: ' + JSON.stringify(s));
  await page.goBack(); await W(900); s = await st(); ok(s.root && s.subs === 0 && s.cats === 6, p + 'الرجوع من الرابط المباشر لازم يرجّع المكتبة: ' + JSON.stringify(s));
  await page.goto(`http://localhost:${PORT}/kids/story/nope`); await W(2500); s = await st(); ok(s.url === '/kids' && s.root && s.cats === 6, p + 'رابط قصة غلط لازم يرجع للمكتبة: ' + JSON.stringify(s));
  /* التالية والسابقة جوّه نفس القسم */
  await page.goto(`http://localhost:${PORT}/kids/story/ghasl`); await W(2500);
  ok(await page.evaluate(() => !document.querySelector('.kl-play') && !!document.querySelector('.kl-fig .kl-cv') && document.querySelectorAll('.kl-sc').length === 16 && new Set([...document.querySelectorAll('.kl-fig img, .kl-sf img')].map(i => i.src)).size === 16 && document.querySelectorAll('.kl-fig img, .kl-sf img').length === 16), p + 'قصة من غير فيديو: ١٦ مشهد و١٦ صورة من غير تكرار');
  await page.evaluate(() => { for (const i of document.querySelectorAll('.kl-sf img')) i.loading = 'eager'; }); await W(2500);
  ok(await page.evaluate(() => [...document.querySelectorAll('.kl-sf img')].every(i => i.complete && i.naturalWidth > 0)), p + 'فيه صورة مشهد مش بتتحمّل');
  await T('novideo');
  ok(await page.evaluate(() => /مصدر القصة/.test(document.querySelector('.kd-src').textContent)), p + 'مصدر القصة مش باين');
  await page.click('[data-k="next"]'); await W(900); s = await st();
  ok(s.url === '/kids/story/fursha' && s.h1 === 'فرشاة أسناني' && s.subs === 1, p + 'التالية: ' + JSON.stringify(s));
  await page.click('[data-k="prev"]'); await W(900); s = await st(); ok(s.url === '/kids/story/ghasl', p + 'السابقة: ' + JSON.stringify(s));
  ok(errs.length === 0, p + 'أخطاء جافاسكريبت: ' + errs.join(' | '));
  await ctx.close();
}
await run('m-light', { width: 393, height: 851 }, false);
await run('m-dark', { width: 393, height: 851 }, true);
await run('d-light', { width: 1280, height: 800 }, false);
await browser.close();
if (fails.length) { console.error('✗ مكتبة القصص\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
console.log('✓ مكتبة القصص: روابط مستقلة، بحث وتصفية، رجوع، تحميل كسول للفيديو — ٣ حالات (موبايل فاتح/داكن وكمبيوتر)');
process.exit(0);

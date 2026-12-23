// فحص واجهة ركن الأطفال (مكتبة واحدة بـ٥٣ قصة): روابط مستقلة، بحث وتصفية، عدّاد، رجوع بخطوة واحدة، تحميل كسول للفيديو.
// التشغيل: node tools/kids-lib-ui-check.mjs   (SHOTS=/tmp/x يحفظ لقطات)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8794, CHROME = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
const SHOTS = process.env.SHOTS; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => { try { srv.kill(); } catch {} });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
const W = ms => new Promise(r => setTimeout(r, ms));
const YT = 'aqz-KE-bpKQ';

async function run(name, vp, dark) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: vp.width < 600, hasTouch: vp.width < 600 });
  await ctx.addInitScript(d => { try { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); localStorage.setItem('wird-welcome', String(Date.now()));  } catch {} }, dark);
  const page = await ctx.newPage(); await page.clock.setFixedTime(CLOCK); const errs = [], ext = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => { ext.push(r.request().url()); r.abort(); });
  /* الفهرس بمعرّف يوتيوب لأول قصة، عشان نجرّب الواجهة بالفيديو */
  await page.route('**/kids/lib/index.json', async r => { const j = await (await r.fetch()).json(); j.stories.find(s => s.slug === 'fil').yt = YT; r.fulfill({ json: j }); });
  const T = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${n}.png` }); };
  const st = () => page.evaluate(() => ({ url: location.pathname, subs: document.querySelectorAll('.kd-sub').length, root: !!document.getElementById('kidsCorner'), count: (document.querySelector('.kl-count') || {}).textContent, cards: document.querySelectorAll('.kl-card').length, h1: [...document.querySelectorAll('.kd-sub h1')].pop()?.textContent }));
  const p = `[${name}] `;

  /* ١) الركن = المكتبة: كل القصص متجمّعة بأقسامها */
  await page.goto(`http://localhost:${PORT}/kids`); await W(2500);
  if (dark) { await page.evaluate(() => { const b = document.getElementById('themeBtn'); for (let i = 0; i < 3 && b && !document.documentElement.classList.contains('dark'); i++) b.click(); }); await W(400); ok(await page.evaluate(() => document.documentElement.classList.contains('dark')), p + 'الوضع الليلي ما اتفعّلش'); }
  let s = await st();
  ok(s.root && s.subs === 0 && s.cards === 53, p + 'الركن لازم يفتح على مكتبة فيها ٥٣ قصة: ' + JSON.stringify(s));
  ok(s.count === 'عدد القصص: ٥٣', p + 'العدّاد غلط: ' + s.count);
  ok(await page.evaluate(() => document.querySelectorAll('.kl-sec').length === 6 && [...document.querySelectorAll('.kl-sh small')].every(x => /^عدد القصص: [٠-٩]+/.test(x.textContent))), p + 'أقسام المكتبة أو عدّاد كل قسم ناقص');
  ok(await page.evaluate(() => /قرأت ٠ من ٥٣/.test(document.querySelector('.kl-pt').textContent) && !document.querySelector('.kl-go')), p + 'شريط التقدّم الابتدائي غلط');
  ok(!await page.evaluate(() => document.querySelector('.kl-entry,.kd-stars,.kd-cat')), p + 'فيه بقايا من التصميم القديم');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), p + 'فيه تمرير أفقي');
  ok(!ext.some(u => /youtube/.test(u)), p + 'اتطلب يوتيوب قبل الضغط');
  await T('home');
  /* بحث (همزة وتشكيل) */
  await page.fill('.kl-search', 'اغسل'); await W(200); s = await st(); ok(s.cards === 1 && s.count === 'عدد القصص: ١', p + 'البحث «اغسل» لازم يلاقي أغسل يديّ: ' + JSON.stringify(s));
  await page.fill('.kl-search', 'xyz'); await W(200); s = await st(); ok(s.cards === 0 && /مفيش/.test(await page.textContent('.kl-empty')), p + 'مفيش رسالة لما البحث فاضي');
  await page.fill('.kl-search', 'عليه السلام'); await W(200); s = await st(); ok(s.cards === 24 && s.count === 'عدد القصص: ٢٤', p + 'البحث «عليه السلام»: ' + JSON.stringify(s));
  await page.fill('.kl-search', ''); await W(200);
  /* تصفية قسم */
  await page.click('.kl-chip[data-s="habits"]'); await W(200); s = await st(); ok(s.cards === 11 && s.url === '/kids/library/habits' && s.count === 'عدد القصص: ١١', p + 'تصفية القسم: ' + JSON.stringify(s));
  await page.click('.kl-chip[data-s=""]'); await W(200); s = await st(); ok(s.url === '/kids' && s.cards === 53, p + 'الرجوع لـ«الكل»: ' + JSON.stringify(s));
  await page.fill('.kl-search', 'فيل'); await W(200);
  /* ٢) فتح قصة */
  await page.click('.kl-card'); await W(1200); s = await st();
  ok(s.url === '/kids/story/fil' && s.subs === 1, p + 'فتح القصة: ' + JSON.stringify(s));
  const hasText = await page.evaluate(() => document.querySelectorAll('.kl-sc .kd-text').length > 10 && !!document.querySelector('.kd-learn li') && document.querySelectorAll('.kl-q').length > 3);
  ok(hasText, p + 'نص القصة أو الدروس أو الأسئلة ناقصة');
  ok(await page.evaluate(() => !document.querySelector('.kl-story iframe') && !!document.querySelector('.kl-play') && document.querySelector('.kl-play').getAttribute('aria-label').includes('أصحاب الفيل')), p + 'لازم يبقى فيه زر تشغيل بدون iframe قبل الضغط');
  ok(!ext.some(u => /youtube/.test(u)), p + 'اتطلب يوتيوب قبل الضغط على التشغيل');
  ok(await page.evaluate(() => !document.querySelector('[data-k="legacy"]')), p + 'زر القارئ القديم لسه موجود');
  await T('story');
  /* تشغيل بلوحة المفاتيح */
  await page.focus('.kl-play'); await page.keyboard.press('Enter'); await W(500);
  const fr = await page.evaluate(() => { const f = document.querySelector('.kl-story iframe'); return f && { src: f.src, title: f.title }; });
  ok(fr && fr.src.startsWith('https://www.youtube-nocookie.com/embed/' + YT) && /autoplay=1/.test(fr.src) && fr.title.includes('أصحاب الفيل'), p + 'مشغّل يوتيوب مش اتبنى صح بعد Enter: ' + JSON.stringify(fr));
  /* «خلّصت القصة» */
  await page.click('.kl-fin'); await W(150);
  ok(await page.evaluate(() => document.querySelector('.kl-fin').getAttribute('aria-pressed') === 'true' && JSON.parse(localStorage.getItem('wird-kids-read')).fil === 1), p + 'زر خلّصت القصة ما اشتغلش');
  /* رجوع واحد: لقائمة المكتبة بنفس البحث وبالتقدّم المحدّث */
  await page.goBack(); await W(900); s = await st();
  ok(s.url === '/kids' && s.subs === 0 && s.cards === 1 && await page.inputValue('.kl-search') === 'فيل', p + 'الرجوع من القصة ما رجّعش القايمة بحالتها: ' + JSON.stringify(s));
  ok(await page.evaluate(() => /قرأت ١ من ٥٣/.test(document.querySelector('.kl-pt').textContent) && !!document.querySelector('.kl-done')), p + 'التقدّم ما اتحدّثش بعد الرجوع');
  await page.fill('.kl-search', ''); await W(200);
  /* «كمّل» لقصة اتفتحت ومخلّصتش */
  await page.click('.kl-card[data-slug="kahf"]'); await W(900); await page.goBack(); await W(900);
  ok(await page.evaluate(() => /كمّل: أصحاب الكهف/.test((document.querySelector('.kl-go') || {}).textContent || '')), p + 'زر «كمّل» غايب');
  await page.goBack(); await W(900); s = await st();
  ok(!s.root, p + 'الرجوع من الركن ما قفلوش: ' + JSON.stringify(s));
  /* ٣) روابط مباشرة */
  await page.goto(`http://localhost:${PORT}/kids/library/sahaba`); await W(2500); s = await st();
  ok(s.root && s.cards === 5 && s.count === 'عدد القصص: ٥' && s.url === '/kids/library/sahaba', p + 'رابط القسم المباشر: ' + JSON.stringify(s));
  await page.goto(`http://localhost:${PORT}/kids/story/kahf`); await W(2800); s = await st();
  ok(s.url === '/kids/story/kahf' && s.subs === 1 && s.h1 === 'أصحاب الكهف', p + 'رابط القصة المباشر: ' + JSON.stringify(s));
  await page.goBack(); await W(900); s = await st(); ok(s.root && s.subs === 0 && s.cards === 53, p + 'الرجوع من الرابط المباشر لازم يرجّع المكتبة: ' + JSON.stringify(s));
  await page.goto(`http://localhost:${PORT}/kids/story/nope`); await W(2500); s = await st(); ok(s.url === '/kids' && s.root && s.cards === 53, p + 'رابط قصة غلط لازم يرجع للمكتبة: ' + JSON.stringify(s));
  /* التالية والسابقة جوّه نفس القسم */
  await page.goto(`http://localhost:${PORT}/kids/story/ghasl`); await W(2500);
  ok(await page.evaluate(() => !document.querySelector('.kl-play') && !!document.querySelector('.kl-fig .kl-cv') && document.querySelectorAll('.kl-sc').length === 16 && document.querySelectorAll('.kl-sc .kl-sf img').length === 16), p + 'قصة من غير فيديو: لازم غلاف + ١٦ مشهد بصورة لكل مشهد');
  await page.evaluate(() => { for (const i of document.querySelectorAll('.kl-sf img')) i.loading = 'eager'; }); await W(2500);
  ok(await page.evaluate(() => [...document.querySelectorAll('.kl-sf img')].every(i => i.complete && i.naturalWidth > 0)), p + 'فيه صورة مشهد مش بتتحمّل');
  await T('novideo');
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

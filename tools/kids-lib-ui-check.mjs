// فحص واجهة مكتبة القصص: روابط مستقلة، بحث وتصفية، عدّاد، رجوع بخطوة واحدة، تحميل كسول للفيديو.
// التشغيل: node tools/kids-lib-ui-check.mjs   (SHOTS=/tmp/x يحفظ لقطات)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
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
  await ctx.addInitScript(d => { try { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1');  } catch {} }, dark);
  const page = await ctx.newPage(); const errs = [], ext = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => { ext.push(r.request().url()); r.abort(); });
  /* الفهرس بمعرّف يوتيوب لأول قصة، عشان نجرّب الواجهة بالفيديو */
  await page.route('**/kids/lib/index.json', async r => { const j = await (await r.fetch()).json(); j.stories.find(s => s.slug === 'fil').yt = YT; r.fulfill({ json: j }); });
  const T = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${n}.png` }); };
  const st = () => page.evaluate(() => ({ url: location.pathname, subs: document.querySelectorAll('.kd-sub').length, root: !!document.getElementById('kidsCorner'), count: (document.querySelector('.kl-count') || {}).textContent, cards: document.querySelectorAll('.kl-card').length, h1: [...document.querySelectorAll('.kd-sub h1')].pop()?.textContent }));
  const p = `[${name}] `;

  /* ١) رابط مكتبة مباشر */
  await page.goto(`http://localhost:${PORT}/kids/library`); await W(2500);
  if (dark) { await page.evaluate(() => { const b = document.getElementById('themeBtn'); for (let i = 0; i < 3 && b && !document.documentElement.classList.contains('dark'); i++) b.click(); }); await W(400); ok(await page.evaluate(() => document.documentElement.classList.contains('dark')), p + 'الوضع الليلي ما اتفعّلش'); }
  let s = await st();
  ok(s.root && s.subs === 1 && s.cards === 3, p + 'رابط المكتبة ما فتحش القايمة بـ٣ قصص: ' + JSON.stringify(s));
  ok(s.count === 'عدد القصص: ٣', p + 'العدّاد غلط: ' + s.count);
  ok(!ext.some(u => /youtube/.test(u)), p + 'اتطلب يوتيوب قبل الضغط');
  await T('lib');
  /* بحث (همزة وتشكيل) */
  await page.fill('.kl-search', 'اغسل'); await W(200); s = await st(); ok(s.cards === 1 && s.count === 'عدد القصص: ١', p + 'البحث «اغسل» لازم يلاقي أغسل يديّ: ' + JSON.stringify(s));
  await page.fill('.kl-search', 'xyz'); await W(200); s = await st(); ok(s.cards === 0 && /لا|مفيش/.test(await page.textContent('.kl-empty')), p + 'مفيش رسالة لما البحث فاضي');
  await page.fill('.kl-search', ''); await W(200);
  /* تصفية قسم */
  await page.click('.kl-chip[data-s="habits"]'); await W(200); s = await st(); ok(s.cards === 1 && s.url === '/kids/library/habits' && s.count === 'عدد القصص: ١', p + 'تصفية القسم: ' + JSON.stringify(s));
  await page.click('.kl-chip[data-s=""]'); await W(200);
  await page.fill('.kl-search', 'فيل'); await W(200);
  /* ٢) فتح قصة */
  await page.click('.kl-card'); await W(1200); s = await st();
  ok(s.url === '/kids/story/fil' && s.subs === 2, p + 'فتح القصة: ' + JSON.stringify(s));
  const hasText = await page.evaluate(() => document.querySelectorAll('.kl-sc .kd-text').length > 10 && !!document.querySelector('.kd-learn li') && document.querySelectorAll('.kl-q').length > 3);
  ok(hasText, p + 'نص القصة أو الدروس أو الأسئلة ناقصة');
  ok(await page.evaluate(() => !document.querySelector('.kl-story iframe') && !!document.querySelector('.kl-play') && document.querySelector('.kl-play').getAttribute('aria-label').includes('أصحاب الفيل')), p + 'لازم يبان زر التشغيل من غير iframe');
  ok(!ext.some(u => /youtube/.test(u)), p + 'اتطلب يوتيوب قبل الضغط على التشغيل');
  await T('story');
  /* تشغيل بلوحة المفاتيح */
  await page.focus('.kl-play'); await page.keyboard.press('Enter'); await W(500);
  const fr = await page.evaluate(() => { const f = document.querySelector('.kl-story iframe'); return f && { src: f.src, title: f.title }; });
  ok(fr && fr.src.startsWith('https://www.youtube-nocookie.com/embed/' + YT) && /autoplay=1/.test(fr.src) && fr.title.includes('أصحاب الفيل'), p + 'مشغّل يوتيوب مش اتبنى صح بعد Enter: ' + JSON.stringify(fr));
  /* رجوع واحد: لقائمة المكتبة بنفس البحث */
  await page.goBack(); await W(900); s = await st();
  ok(s.url === '/kids/library' && s.subs === 1 && s.cards === 1 && await page.inputValue('.kl-search') === 'فيل', p + 'الرجوع من القصة ما رجّعش القايمة بحالتها: ' + JSON.stringify(s));
  await page.goBack(); await W(900); s = await st();
  ok(s.url === '/kids' && s.subs === 0 && s.root, p + 'الرجوع من المكتبة ما رجّعش أول الركن: ' + JSON.stringify(s));
  ok(await page.evaluate(() => !!document.querySelector('#kidsCorner .kl-entry') && /عدد القصص: ٣/.test(document.querySelector('.kl-entry').textContent)), p + 'مدخل المكتبة مش ظاهر في أول الركن بالعدّاد');
  await T('kids-home');
  /* ٣) رابط قصة مباشر ثم رجوع خطوة خطوة */
  await page.goto(`http://localhost:${PORT}/kids/story/kahf`); await W(2800); s = await st();
  ok(s.url === '/kids/story/kahf' && s.subs === 2 && s.h1 === 'أصحاب الكهف', p + 'رابط القصة المباشر: ' + JSON.stringify(s));
  ok(await page.evaluate(() => !!document.querySelector('[data-k="legacy"]')), p + 'زر «اقرأها بالرسوم» (القارئ القديم) غايب');
  await page.click('[data-k="legacy"]'); await W(1200);
  ok(await page.evaluate(() => /ركن|الكهف/.test([...document.querySelectorAll('.kd-sub h1')].pop().textContent) && !!document.querySelector('.kd-read .kd-scene')), p + 'القارئ القديم ما اتفتحش');
  await page.goto(`http://localhost:${PORT}/kids/story/nope`); await W(2500); s = await st(); ok(s.url === '/kids' && s.root, p + 'رابط قصة غلط لازم يرجع للركن: ' + JSON.stringify(s));
  ok(errs.length === 0, p + 'أخطاء جافاسكريبت: ' + errs.join(' | '));
  /* ٤) قصة من غير فيديو: غلاف ثابت + النص */
  await page.goto(`http://localhost:${PORT}/kids/story/ghasl`); await W(2500);
  ok(await page.evaluate(() => !document.querySelector('.kl-play') && !!document.querySelector('.kl-fig .kl-cv') && document.querySelectorAll('.kl-sc').length === 16), p + 'قصة من غير فيديو: لازم غلاف + ١٦ مشهد');
  await T('novideo');
  await ctx.close();
}
await run('m-light', { width: 393, height: 851 }, false);
await run('m-dark', { width: 393, height: 851 }, true);
await run('d-light', { width: 1280, height: 800 }, false);
await browser.close();
if (fails.length) { console.error('✗ مكتبة القصص\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
console.log('✓ مكتبة القصص: روابط مستقلة، بحث وتصفية، رجوع، تحميل كسول للفيديو — ٣ حالات');
process.exit(0);

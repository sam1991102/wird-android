// فحص تخطيط شاشة قارئ الأذكار على كل المقاسات (موبايل رأسي وأفقي، تابلت، كمبيوتر، شاشات تلفزيون)
// بنفتح الذكر الطويل (آية الكرسي) والقصير، نهاري وليلي، ونتأكد إن:
//   - مفيش زرين في الصف السفلي (السابق / العدّاد / التالي / ⋯) راكبين على بعض أو طالعين برّه الشاشة
//   - أزرار الشريط العلوي مش راكبة على بعض ولا برّه الشاشة
//   - زر «باقي النص» مش راكب على أزرار الصف السفلي
// التشغيل: node tools/focus-layout-check.mjs  (محتاج playwright-core ومتصفح كروم؛ PW_CHROME بيحدد مكان الكروم)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); }
catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }

const PORT = 8791;
const CHROME = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
const ALL_SIZES = [
  [320, 520], [320, 568], [360, 640], [375, 667], [393, 851], [430, 932],   // موبايل رأسي
  [568, 320], [667, 375], [844, 390], [932, 430],                            // موبايل أفقي
  [600, 960], [768, 1024], [820, 1180], [1024, 768], [1180, 820], [1366, 1024], // تابلت
  [1280, 720], [1440, 900], [1920, 1080], [2560, 1440],                      // كمبيوتر
  [3840, 2160], [1920, 1080]                                                 // تلفزيون
];
const SIZES = process.env.ONLY ? ALL_SIZES.filter(([w, h]) => process.env.ONLY.split(',').includes(w + 'x' + h)) : ALL_SIZES; // ONLY=320x520,393x851 لتجربة سريعة
const MIN_GAP = 4;

const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
const stop = () => { try { srv.kill(); } catch {} };
process.on('exit', stop);
for (let i = 0; i < 40; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const fails = []; let checks = 0;

function overlap(a, b) { return a.l < b.r + MIN_GAP && b.l < a.r + MIN_GAP && a.t < b.b + MIN_GAP && b.t < a.b + MIN_GAP; }

for (const [w, h] of SIZES) {
  for (const dark of [false, true]) {
    for (const kind of ['long', 'short', 'shortFresh']) {
      const page = await browser.newPage({ viewport: { width: w, height: h } }); await page.clock.setFixedTime(CLOCK);
      await page.addInitScript(() => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); });
      await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
      const errs = []; page.on('pageerror', e => errs.push(e.message));
      await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'load' });
      await page.waitForTimeout(400);
      if (dark) await page.evaluate(() => document.documentElement.classList.add('dark'));
      const r = await page.evaluate(async kind => {
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        openFocus('evening'); await sleep(250);
        // الطويل = أطول ذكر في القائمة، والقصير = أقصرها، والقصير بنفتحه بعد الطويل عشان نمسك أي حالة «طويل» عالقة
        const len = x => (x.text || '').length;
        const iL = F.list.reduce((m, x, k) => len(x) > len(F.list[m]) ? k : m, 0);
        const iS = F.list.reduce((m, x, k) => len(x) < len(F.list[m]) ? k : m, 0);
        if (kind !== 'shortFresh') { F.i = iL; renderFocus(); await sleep(300); }
        if (kind === 'short') { F.i = iS; renderFocus(); await sleep(450); }
        if (kind === 'shortFresh') { F.i = iS; renderFocus(); await sleep(450); }
        const box = s => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return null; const q = e.getBoundingClientRect(); if (!q.width || !q.height) return null; return { l: q.left, r: q.right, t: q.top, b: q.bottom }; };
        return {
          vw: innerWidth, vh: innerHeight,
          long: document.getElementById('focus').classList.contains('f-long'),
          bottom: { next: box('#fNext'), ring: box('#fRing'), prev: box('#fPrev'), dots: box('#focus .f-dots') },
          top: { close: box('#fClose'), font: box('#fFont'), more: box('#focus .f-more'), list: box('#focus .focus-top .icon-btn:last-child') },
          topAll: [...document.querySelectorAll('#focus .focus-top .icon-btn')].map(e => { const q = e.getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom }; }),
          more: box('#focus .f-more')
        };
      }, kind);
      const tag = `${w}x${h} ${dark ? 'dark' : 'light'} ${kind}`;
      checks++;
      if (r.err) { fails.push(`${tag}: ${r.err}`); await page.close(); continue; }
      if (errs.length) fails.push(`${tag}: pageerror ${errs[0]}`);
      const inView = (b, n) => { if (b && (b.l < -0.5 || b.r > r.vw + 0.5 || b.t < -0.5 || b.b > r.vh + 0.5)) fails.push(`${tag}: ${n} برّه الشاشة`); };
      const bs = Object.entries(r.bottom).filter(([, b]) => b);
      bs.forEach(([n, b]) => inView(b, n));
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++)
        if (overlap(bs[i][1], bs[j][1])) fails.push(`${tag}: ${bs[i][0]} راكب على ${bs[j][0]}`);
      r.topAll.forEach((b, i) => inView(b, 'زر علوي ' + i));
      for (let i = 0; i < r.topAll.length; i++) for (let j = i + 1; j < r.topAll.length; j++)
        if (overlap(r.topAll[i], r.topAll[j])) fails.push(`${tag}: زرين علويين راكبين`);
      if (r.more) for (const [n, b] of bs) if (overlap(r.more, b)) fails.push(`${tag}: «باقي النص» راكب على ${n}`);
      // الذكر القصير لازم يبان بنفس الحالة سواء فتحناه بعد ذكر طويل أو من الأول (كان «طويل» بيفضل عالق)
      const key = `${w}x${h}${dark}`; (globalThis.__st ||= {})[key + kind] = r.long;
      if (kind === 'shortFresh' && globalThis.__st[key + 'short'] !== r.long) fails.push(`${tag}: وضع «طويل» عالق بعد ذكر طويل`);
      await page.close();
    }
  }
}
await browser.close(); stop();
const uniq = [...new Set(fails)];
if (uniq.length) { console.error(`✗ تخطيط قارئ الأذكار: ${uniq.length} مشكلة من ${checks} فحص`); uniq.forEach(f => console.error('  - ' + f)); process.exit(1); }
console.log(`✓ تخطيط قارئ الأذكار سليم في ${checks} حالة (${SIZES.length} مقاس × نهاري/ليلي × طويل/قصير)`);

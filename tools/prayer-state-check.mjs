// فحص حالة «الآن / القادمة» في قائمة المواقيت: قبل الفجر، وقت الفجر، بين الشروق والظهر، بين الصلوات، بعد العشاء، بعد منتصف الليل، الجمعة، ومنطقة زمنية تانية.
// التشغيل: node tools/prayer-state-check.mjs
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8797, CHROME = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => { try { srv.kill(); } catch {} });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
const W = ms => new Promise(r => setTimeout(r, ms));
const ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

const PLACES = [
  { name: 'الرياض', lat: 24.7136, lng: 46.6753, tz: 'Asia/Riyadh', method: 'uq', browserTz: 'UTC' },
  { name: 'نيويورك', lat: 40.7128, lng: -74.006, tz: 'America/New_York', method: 'isna', browserTz: 'Asia/Tokyo' }
];
/* الجمعة ١١ ديسمبر ٢٠٢٦ (جمعة) و٩ ديسمبر (أربعاء) */
const DAYS = [['2026-12-11', true], ['2026-12-09', false]];

async function open(place, time) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 851 }, timezoneId: place.browserTz });
  await ctx.addInitScript(p => { try { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); localStorage.setItem('wird-prayer', JSON.stringify({ name: p.name, lat: p.lat, lng: p.lng, tz: p.tz, method: p.method, mUser: 1, asr: 1 })); } catch {} }, place);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
  await page.clock.install({ time });
  await page.goto(`http://localhost:${PORT}/`); await W(1800);
  return { ctx, page, errs };
}
const read = page => page.evaluate(() => {
  const li = [...document.querySelectorAll('#prayerList li')];
  const by = c => li.find(x => x.classList.contains(c));
  const k = x => x ? ORDER_[li.indexOf(x)] : null;
  const ORDER_ = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const nowLi = li.filter(x => x.classList.contains('cur') && x.querySelector('.pl-st')?.textContent === 'الآن');
  return {
    now: nowLi.map(k), next: k(by('next')),
    st: Object.fromEntries(li.map((x, i) => [ORDER_[i], x.querySelector('.pl-st')?.textContent || ''])),
    time: Object.fromEntries(li.map((x, i) => [ORDER_[i], x.querySelector('strong')?.textContent || ''])),
    dhuhrName: li[2]?.querySelector('span:not(.pl-ic)')?.textContent, nextName: document.getElementById('nextName')?.textContent
  };
});

for (const place of PLACES) for (const [date, fri] of DAYS) {
  /* ميعاد كل حدث من نفس محرك التطبيق */
  const probe = await open(place, Date.parse(date + 'T09:00:00Z'));
  const ev = await probe.page.evaluate(() => { const d = prayerDay(0, Date.now()), n = prayerDay(1, Date.now()); return { e: d.events, tf: n.events.fajr, fri: d.isFri }; });
  await probe.ctx.close();
  const M = 60000, label = `${place.name} ${fri ? 'جمعة' : 'عادي'}`;
  ok(ev.fri === fri, `[${label}] محرك التطبيق شايف الجمعة غلط`);
  const cases = [
    ['قبل الفجر', ev.e.fajr - 30 * M, { now: ['isha'], next: 'fajr', st: { fajr: 'القادمة', isha: 'الآن' } }],
    ['وقت الفجر', ev.e.fajr + 5 * M, { now: ['fajr'], next: 'dhuhr', st: { fajr: 'الآن', dhuhr: 'القادمة' } }],
    ['بين الشروق والظهر', ev.e.sunrise + 60 * M, { now: [], next: 'dhuhr', st: { fajr: '', dhuhr: 'القادمة' } }],
    ['وقت الظهر', ev.e.dhuhr + 5 * M, { now: ['dhuhr'], next: 'asr', st: { dhuhr: 'الآن', asr: 'القادمة' } }],
    ['وقت العصر', ev.e.asr + 5 * M, { now: ['asr'], next: 'maghrib', st: { asr: 'الآن', maghrib: 'القادمة' } }],
    ['وقت المغرب', ev.e.maghrib + 5 * M, { now: ['maghrib'], next: 'isha', st: { maghrib: 'الآن', isha: 'القادمة' } }],
    ['بعد العشاء', ev.e.isha + 5 * M, { now: ['isha'], next: 'fajr', st: { isha: 'الآن', fajr: 'القادمة غدًا' }, fajrTomorrow: true }]
  ];
  for (const [name, t, want] of cases) {
    const { ctx, page, errs } = await open(place, t); const s = await read(page); const p = `[${label} · ${name}] `;
    ok(JSON.stringify(s.now) === JSON.stringify(want.now), p + 'الصلاة «الآن» غلط: ' + JSON.stringify(s.now));
    ok(s.next === want.next, p + 'القادمة غلط: ' + s.next);
    for (const [k, v] of Object.entries(want.st)) ok(s.st[k] === v, p + `حالة ${k}: «${s.st[k]}» بدل «${v}»`);
    if (fri) ok(s.dhuhrName === 'الجمعة', p + 'اسم الظهر في القائمة: ' + s.dhuhrName); else ok(s.dhuhrName === 'الظهر', p + 'اسم الظهر: ' + s.dhuhrName);
    if (want.next === 'dhuhr' || want.next === 'asr') ok(s.nextName === (want.next === 'dhuhr' && fri ? 'الجمعة' : want.next === 'dhuhr' ? 'الظهر' : 'العصر'), p + 'الاسم في العدّاد (#nextName): ' + s.nextName);
    if (want.fajrTomorrow) {
      const tom = await page.evaluate(() => __ar(fmtT(prayerDay(1).t.fajr))); ok(s.time.fajr === tom, p + `ميعاد فجر بكرة لازم يتعرض: ${s.time.fajr} ≠ ${tom}`);
    }
    ok(errs.length === 0, p + 'أخطاء جافاسكريبت: ' + errs.join(' | ')); await ctx.close();
  }
  /* بعد منتصف الليل وقبل الفجر: القادمة فجر النهارده (مش بكرة) */
  const mid = ev.tf - 24 * 3600000 - 3 * 3600000; /* ٣ ساعات قبل فجر النهارده */
  const { ctx, page } = await open(place, mid); const s = await read(page);
  ok(s.next === 'fajr' && s.st.fajr === 'القادمة' && JSON.stringify(s.now) === '["isha"]', `[${label} · بعد منتصف الليل] ` + JSON.stringify(s)); await ctx.close();
}
await browser.close();
if (fails.length) { console.error('✗ حالة المواقيت\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
console.log('✓ حالة «الآن/القادمة»: ٨ حالات × مدينتين (جمعة وغير جمعة) بنفس التوقيت وبمنطقة زمنية للمتصفح مختلفة');
process.exit(0);

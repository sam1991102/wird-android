// صورة كارت اليوم لكل مدينة: صورتها الخاصة، وإلا عاصمة دولتها، وإلا منطقتها. ومكة والمدينة والقدس ما يتاخدوش لمدينة تانية.
// التشغيل: node tools/city-art-check.mjs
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
const page = await (await browser.newContext({ viewport: { width: 393, height: 851 }, timezoneId: 'Asia/Riyadh', serviceWorkers: 'block' })).newPage();
await page.addInitScript(() => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); });
await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
await page.goto(`http://localhost:${PORT}/`); await page.waitForSelector('#skyCard[data-ph]');
const fails = [];
/* [الاسم، الحالة المحفوظة، الصورة المتوقعة] */
const cases = [
  ['المنصورة من قايمة المدن', { city: 'geo', pick: 1, countryCode: 'EG', lat: 31.0409, lng: 31.3785, tz: 'Africa/Cairo' }, 'cairo'],
  ['المنصورة محفوظة من زمان', { city: 'mansoura', countryCode: null, lat: 31.0409, lng: 31.3785, tz: 'Africa/Cairo' }, 'cairo'],
  ['أسوان بتحديد الموقع', { city: 'geo', pick: 0, countryCode: null, lat: 24.0889, lng: 32.8998, tz: 'Africa/Cairo' }, 'cairo'],
  ['القاهرة', { city: 'cairo', countryCode: null, lat: 30.0444, lng: 31.2357, tz: 'Africa/Cairo' }, 'cairo'],
  ['جدة', { city: 'geo', pick: 1, countryCode: 'SA', lat: 21.4858, lng: 39.1925, tz: 'Asia/Riyadh' }, 'riyadh'],
  ['الدمام بتحديد الموقع', { city: 'geo', pick: 0, countryCode: null, lat: 26.4207, lng: 50.0888, tz: 'Asia/Riyadh' }, 'riyadh'],
  ['مكة المكرمة', { city: 'geo', pick: 1, countryCode: 'SA', lat: 21.3891, lng: 39.8579, tz: 'Asia/Riyadh' }, 'makkah'],
  ['المدينة المنورة', { city: 'geo', pick: 1, countryCode: 'SA', lat: 24.5247, lng: 39.5692, tz: 'Asia/Riyadh' }, 'madinah'],
  ['القدس', { city: 'geo', pick: 1, countryCode: 'PS', lat: 31.7683, lng: 35.2137, tz: 'Asia/Jerusalem' }, 'jerusalem'],
  ['القدس محفوظة من زمان', { city: 'jerusalem', countryCode: null, lat: 31.7683, lng: 35.2137, tz: 'Asia/Jerusalem' }, 'jerusalem'],
  ['غزة', { city: 'geo', pick: 1, countryCode: 'PS', lat: 31.5016, lng: 34.4667, tz: 'Asia/Gaza' }, 'region-levant'],
  ['الخليل', { city: 'geo', pick: 1, countryCode: 'PS', lat: 31.5294, lng: 35.0938, tz: 'Asia/Hebron' }, 'region-levant'],
  ['دبي', { city: 'geo', pick: 1, countryCode: 'AE', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai' }, 'region-gulf'],
  ['إربد', { city: 'geo', pick: 1, countryCode: 'JO', lat: 32.5556, lng: 35.85, tz: 'Asia/Amman' }, 'region-levant'],
  ['بانكوك بتحديد الموقع', { city: 'geo', pick: 0, countryCode: null, lat: 13.7563, lng: 100.5018, tz: 'Asia/Bangkok' }, 'region-seasia']
];
for (const [name, state, want] of cases) {
  const got = await page.evaluate(s => { P = Object.assign({}, P, { name: 'x' }, s); savePrayer(); const c = document.getElementById('skyCard'); return new Promise(r => setTimeout(() => r({ art: c.dataset.landmark || (c.dataset.region ? 'region-' + c.dataset.region : ''), url: getComputedStyle(c).getPropertyValue('--landmark-day') }), 250)); }, state);
  if (got.art !== want) fails.push(`${name}: المتوقع ${want} والظاهر ${got.art || 'من غير صورة'}`);
  const file = /url\(["']?([^"')]+)/.exec(got.url)?.[1];
  if (!file || !(await page.evaluate(u => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth > 0); i.onerror = () => r(false); i.src = u; }), file))) fails.push(`${name}: الصورة ${file} مش بتتحمّل`);
}
/* اسم المدينة على الكارت بيتغيّر فورًا حتى لو المدينة الجديدة بنفس التوقيت */
for (const [name, lat, lng] of [['جدة', 21.4858, 39.1925], ['الدمام', 26.4207, 50.0888]]) {
  await page.evaluate(c => __wirdCityApply(c), { name, lat, lng, tz: 'Asia/Riyadh', country: 'SA' });
  await page.waitForTimeout(1500);
  const shown = await page.textContent('#skyCard .sk-city');
  if (shown !== name) fails.push(`اسم المدينة على الكارت «${shown}» بدل «${name}»`);
}
await browser.close();
if (fails.length) { console.error('✗ صورة المدينة\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
console.log(`✓ صورة المدينة: ${cases.length} حالة (العاصمة للمدن الفرعية، ومكة والمدينة والقدس لأنفسهم)`);
process.exit(0);

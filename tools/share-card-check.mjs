// كروت المشاركة: كل ذكر وحديث بيتكتب كامل وبترتيبه، ومفيش سطر بيطلع بره الكارت، والمعاينة بتفتح وتتقفل.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const PORT = 8812, URL_ = `http://localhost:${PORT}/`;
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => srv.kill());
for (let i = 0; i < 80; i++) { try { if ((await fetch(URL_)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 393, height: 851 }, serviceWorkers: 'block' });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.route(u => u.hostname !== 'localhost', r => r.abort());
await page.addInitScript(() => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); });
await page.goto(URL_, { waitUntil: 'load' });
await page.waitForFunction(() => window.__shareCard && window.__shareDhikr && document.querySelector('#hdText')?.dataset.full);

const hadith = [['nawawi', 'الأربعون النووية'], ['qudsi', 'الأحاديث القدسية']].flatMap(([f, title]) =>
  JSON.parse(fs.readFileSync(`web/site/${f}.json`, 'utf8')).map(h => ({ kind: 'hadith', title, text: h.text, source: 'الحديث ' + h.n + ' — ' + h.src })));
const bad = await page.evaluate(async hadith => {
  const proto = CanvasRenderingContext2D.prototype, fill = proto.fillText;
  let log = [];
  proto.fillText = function (t, x, y) {
    const w = this.measureText(t).width, r = this.textAlign === 'right';
    if (this.canvas.width === 1080 && this.canvas.height > 1000) log.push({ t, font: this.font, l: r ? x - w : x - w / 2, r: r ? x : x + w / 2, y, H: this.canvas.height });
    return fill.apply(this, arguments);
  };
  HTMLCanvasElement.prototype.toBlob = function (cb) { cb(new Blob(['x'])); }; // الترميز مش موضوع الفحص
  const bare = s => s.replace(/[\s\u00a0]+/g, ''), out = [];
  const specs = [
    ...adhkar.map(t => ({ kind: 'dhikr', text: t.text, fadl: t.fadl, source: t.source, repeat: t.repeat, title: categories.find(c => c.id === t.cat)?.name, time: t.cat })),
    ...hadith,
    { kind: 'ayah', text: document.querySelector('#ayText').textContent.trim(), surah: 2, name: 'البقرة', number: 286 }
  ];
  for (const s of specs) for (const size of ['post', 'story']) {
    log = [];
    const files = await __shareCard.files(s, size), name = s.kind + ' ' + size + ' ' + s.text.slice(0, 40);
    const body = log.filter(x => /^(normal )?(400 |700 |bold )?[\d.]+px Amiri/.test(x.font));
    if (bare(body.map(x => x.t).join('')) !== bare(s.text)) out.push('نص ناقص: ' + name);
    if (s.source && !bare(log.map(x => x.t).join('')).includes(bare(s.source))) out.push('مصدر ناقص: ' + name);
    for (const x of log) if (x.l < 60 || x.r > 1020 || x.y < 60 || x.y > x.H - 40) { out.push('بره الكارت: ' + name + ' | ' + x.t.slice(0, 30) + ' ' + [x.l, x.r, x.y].map(Math.round)); break; }
    const small = Math.min(...body.map(x => +/([\d.]+)px/.exec(x.font)[1]));
    if (small < 28) out.push('خط صغير ' + small + ': ' + name);
    if (files.length > 4) out.push(files.length + ' صور: ' + name);
  }
  proto.fillText = fill;
  return { out, count: specs.length };
}, hadith);
assert.deepEqual(bad.out, []);

await page.reload();
await page.waitForFunction(() => document.querySelector('.hadith-day .img-sh') && document.querySelector('.ayah-day:not(.hadith-day) .img-sh'));
for (const sel of ['.ayah-day:not(.hadith-day) .img-sh', '.hadith-day .img-sh']) {
  await page.evaluate(s => document.querySelector(s).click(), sel);
  for (const [size, h] of [['post', 1350], ['story', 1920]]) {
    await page.click(`.sc-sheet [data-size="${size}"]`);
    await page.waitForFunction(h => { const i = document.querySelector('.sc-view img'); return i?.complete && i.naturalWidth === 1080 && i.naturalHeight === h; }, h);
    const r = await page.evaluate(() => { const c = document.querySelector('.sc-card').getBoundingClientRect(), v = document.querySelector('.sc-act').getBoundingClientRect(); return c.left >= 0 && c.right <= innerWidth && v.bottom <= innerHeight; });
    assert.ok(r, 'المعاينة بره الشاشة: ' + size);
  }
  await page.click('.sc-sheet [data-x]');
  assert.equal(await page.locator('.sc-sheet').count(), 0);
}
assert.deepEqual(errors, []);
await browser.close();
console.log('✓ كروت المشاركة: ' + bad.count + ' نص بمقاسين كاملين، والمعاينة سليمة');
process.exit(0);

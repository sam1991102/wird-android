// فحص الأسماء المحسوبة (accessible name) لأزرار القايمة الجانبية على الديسكتوب، مطوية ومفتوحة، لأن النص بيتخفي لما القايمة تتطوي
// التشغيل: node tools/sidebar-names-check.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8820, srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
for (let i = 0; i < 80; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break } catch {} await new Promise(r => setTimeout(r, 250)) }
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let bad = 0;
for (const full of [0, 1]) {
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await c.addInitScript(() => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1') });
  const p = await c.newPage(); await p.clock.setFixedTime(CLOCK); await p.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
  await p.goto(`http://localhost:${PORT}/`); await new Promise(r => setTimeout(r, 2200));
  const open = await p.evaluate(() => !!document.querySelector('.sb-glass.full'));
  if (open !== !!full) { await p.evaluate(() => document.querySelector('[data-tog]').click()); await new Promise(r => setTimeout(r, 700)) }
  const btns = await p.evaluate(() => [...document.querySelectorAll('.sb-glass button, .sb-glass [data-tog]')].filter(x => x.offsetParent).map(x => ({ n: x.dataset.n || (x.hasAttribute('data-dark') ? 'dark' : x.className), label: x.getAttribute('aria-label'), text: x.textContent.trim() })));
  const missing = btns.filter(x => !x.label && (!full || !x.text));
  const state = await p.evaluate(() => document.querySelector('.sb-glass.full') ? 'مفتوحة' : 'مطوية');
  const ok = btns.length > 5 && missing.length === 0;
  if (!ok) bad++;
  console.log(ok ? '✓' : '✗', `القايمة الجانبية (${state}): ${btns.length} زر، من غير اسم: ${missing.length}`, ok ? '' : JSON.stringify(missing));
  await c.close();
}
await b.close(); srv.kill();
console.log(bad ? '✗ أسماء القايمة الجانبية' : '✓ أسماء القايمة الجانبية: كل زر له اسم'); process.exit(bad ? 1 : 0);

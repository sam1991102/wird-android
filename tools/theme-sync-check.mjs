// فحص مالك المظهر الواحد: زر الشريط وقايمة الجنب وصفحة الإعدادات بيقروا ويكتبوا نفس الحالة
// التشغيل: node tools/theme-sync-check.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8812, srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
for (let i = 0; i < 80; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break } catch {} await new Promise(r => setTimeout(r, 250)) }
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 393, height: 851 } });
await c.addInitScript(() => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); localStorage.setItem('wird-theme-v2', '1'); localStorage.setItem('wird-theme-mode', 'manual'); localStorage.setItem('wird-dark', 'false') });
const p = await c.newPage(); await p.clock.setFixedTime(CLOCK); await p.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
await p.goto(`http://localhost:${PORT}/`); await new Promise(r => setTimeout(r, 2000));
const W = ms => new Promise(r => setTimeout(r, ms));
const st = () => p.evaluate(() => { const R = document.documentElement; const seg = [...document.querySelectorAll('#st-look [data-seg="theme"],#st-look .st-auto')].filter(x => x.getAttribute('aria-checked') === 'true').map(x => x.dataset.v || x.dataset.seg); return { mode: R.classList.contains('dark') ? 'dark' : R.classList.contains('sepia') ? 'sepia' : 'light', saved: localStorage.getItem('wird-theme-mode'), seg } });
let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? '✓' : '✗', n) };
await p.evaluate(() => window.__openSettingsPage('st-look')); await W(1200);
await p.click('#st-look [data-seg="theme"][data-v="dark"]'); await W(400);
let s = await st(); ok('الإعدادات ← ليلي: الصفحة ليلية والاختيار ظاهر', s.mode === 'dark' && s.saved === 'manual' && s.seg.includes('dark'));
await p.click('#st-look .st-auto[data-v="auto"]'); await W(400);
s = await st(); ok('تلقائي: الوضع محفوظ تلقائي والاختيار ظاهر', s.saved === 'auto' && s.seg.length === 1 && s.seg[0] === 'auto');
await p.evaluate(() => document.getElementById('themeBtn').click()); await W(400);
s = await st(); ok('زر الشريط: بيحوّل ليدوي والإعدادات بتتبع', s.saved === 'manual' && s.seg.includes(s.mode));
await p.evaluate(() => window.__setTheme('sepia')); await W(300);
s = await st(); ok('ورقي', s.mode === 'sepia' && s.seg.includes('sepia'));
await b.close(); srv.kill();
console.log(bad ? '✗ مزامنة المظهر' : '✓ مزامنة المظهر: الزر والإعدادات والقايمة مالك واحد'); process.exit(bad ? 1 : 0);

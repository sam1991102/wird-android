// التثبيت باختيار المستخدم فقط.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');

const PORT = 8817;
const server = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break } catch {} await new Promise(r => setTimeout(r, 250)) }

const cases = {
  home: [() => {}, true],
  qibla: [() => window.__openQibla(), false],
  settings: [() => window.__openSettings(), false],
  tools: [() => window.__openTools(), false],
  confirm: [() => { window.__wConfirm('؟') }, false],
  prayer: [() => window.__setView('prayer'), false]
};
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME });
try {
  for (const [name, [open, expected]] of Object.entries(cases)) {
    const context = await browser.newContext({ viewport: { width: 393, height: 851 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
    const page = await context.newPage(); await page.clock.setFixedTime(CLOCK);
    await page.route(url => url.hostname !== 'localhost', route => route.abort());
    await page.addInitScript(() => {
      localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1');
    });
    await page.goto(`http://localhost:${PORT}/`);
    await page.waitForFunction(() => window.__wInstallChoice && window.__openQibla && window.__openTools);
    await page.evaluate(open);
    await page.waitForTimeout(4500);
    assert.equal(await page.locator('.wl-sheet').count(), 0, 'unexpected automatic prompt: ' + name);
    if (name === 'home') await page.locator('#installBtn').tap();
    else assert.equal(await page.evaluate(() => window.__wInstallChoice()), false, name);
    assert.equal(await page.locator('.wl-sheet').count() > 0, expected, name);
    await context.close();
  }
  console.log('Install prompt opens on request and never over an open screen');
} finally { await browser.close(); server.kill() }

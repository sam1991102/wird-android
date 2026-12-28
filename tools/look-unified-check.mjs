// كل الصفحات خلفيتها وعناوينها وأيقوناتها من إعدادات المظهر، مش قيم خاصة بكل صفحة.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { chromium } from 'playwright-core';
import { build } from '../web/build.mjs';

const files = build();
const server = createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1) || 'index.html';
  const file = files[name];
  if (!file) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': file[0] });
  res.end(file[1]);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME });

async function open(look, theme = 'light') {
  const context = await browser.newContext({ viewport: { width: 393, height: 851 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const page = await context.newPage();
  // ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
  await page.clock.setFixedTime(new Date('2026-12-22T07:00:00Z'));
  await page.route(url => url.origin !== new URL(origin).origin, route => route.abort());
  await page.addInitScript(([look, theme]) => {
    if (localStorage.getItem('look-seeded')) return;
    const seed = { 'look-seeded': '1', 'wird-setup-done': '1', 'wird-onboarded': '1', 'wird-welcome': String(Date.now()),
      'wird-theme-v2': '1', 'wird-theme-mode': 'manual', 'wird-dark': String(theme === 'dark'), 'wird-look-i2': '1', 'wird-look-a2': '1', 'wird-look-f2': '1' };
    if (look) seed['wird-look'] = JSON.stringify(look);
    for (const [key, value] of Object.entries(seed)) localStorage.setItem(key, value);
  }, [look, theme]);
  await page.goto(origin);
  await page.waitForFunction(() => window.__openSettingsPage && window.__openTools && window.__setView && document.querySelector('.bottom-nav svg'));
  return { context, page };
}
const contrast = page => page.evaluate(() => {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const light = color => {
    canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1);
    return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
      .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  };
  const probe = document.createElement('i');
  probe.style.cssText = 'color:var(--icon-ink);background:var(--bg)';
  document.body.append(probe);
  const { color, backgroundColor } = getComputedStyle(probe);
  probe.remove();
  const a = light(color), b = light(backgroundColor);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
});
const views = ['library', 'mushaf', 'prayer', 'tasbih'];

try {
  // ١) الترقية: «كريمي» القديم (كان الافتراضي) يبقى أبيض مرة واحدة، والاختيارات التانية زي ما هي
  for (const [saved, want] of [[null, null], [{ bg: 'cream' }, null], [{ bg: 'gray' }, 'bg-gray'], [{ bg: 'white' }, 'bg-white']]) {
    const { context, page } = await open(saved);
    const classes = await page.evaluate(() => [...document.documentElement.classList].filter(name => name.startsWith('bg-')));
    assert.deepEqual(classes, want ? [want] : [], `migration of ${JSON.stringify(saved)}`);
    await context.close();
  }

  // ٢) خلفية وعنوان واحد في كل الصفحات، والإعداد بيوصل لها كلها
  for (const look of [{}, { bg: 'gray', title: 'large', talign: 'center' }, { bg: 'custom', bgc: '#ffe9ef', title: 'small' }]) {
    const { context, page } = await open(look);
    const seen = [];
    for (const view of views) {
      await page.evaluate(view => window.__setView(view), view);
      seen.push([view, await page.evaluate(view => {
        const title = [...document.querySelectorAll('main h1,main h2')].find(e => e.offsetWidth && !e.closest('.hero'));
        const { fontSize, textAlign, fontFamily } = getComputedStyle(title);
        return [getComputedStyle(document.body).backgroundColor, fontSize, textAlign, fontFamily].join('|');
      }, view)]);
    }
    for (const [name, call] of [['tools', '__openTools'], ['qibla', '__openQibla'], ['month', '__openMonth'], ['storage', '__openStorage'], ['appearance', '__openSettingsPage']]) {
      await page.evaluate(call => window[call]('st-look'), call);
      await page.waitForSelector('.wp-page .wp-h h1');
      seen.push([name, await page.evaluate(() => {
        const layer = [...document.querySelectorAll('.wp-page')].pop();
        const { fontSize, textAlign, fontFamily } = getComputedStyle(layer.querySelector('.wp-h h1'));
        return [getComputedStyle(layer).backgroundColor, fontSize, textAlign, fontFamily].join('|');
      })]);
      await page.evaluate(() => [...document.querySelectorAll('.wp-page')].pop().querySelector('.wp-back').click());
      await page.waitForFunction(() => !document.querySelector('.wp-page'));
    }
    for (const [name, style] of seen) assert.equal(style, seen[0][1], `${name} differs from ${seen[0][0]} with ${JSON.stringify(look)}`);
    await context.close();
  }

  // أقسام الإعدادات جوه بطاقة، ومفيش عنصر لازق في حافتها أو خارج منها
  {
    const { context, page } = await open({});
    await page.evaluate(() => window.__openSettings());
    for (const id of ['st-adhan', 'st-alarm', 'st-dr', 'st-fast', 'st-remind', 'st-qari', 'st-data', 'st-about']) {
      await page.evaluate(id => window.__openSettingsPage(id), id);
      const problems = await page.evaluate(id => {
        const section = document.getElementById(id), box = section.getBoundingClientRect(), bad = [];
        if (parseFloat(getComputedStyle(section).borderTopWidth) < 1) bad.push('no card border');
        for (const e of section.querySelectorAll('button,select,h3,strong,small,li,p,.st-sw')) {
          const range = document.createRange(); range.selectNodeContents(e);
          const r = e.matches('button,select,.st-sw') ? e.getBoundingClientRect() : range.getBoundingClientRect();
          if (r.width && (r.left < box.left + 10 || r.right > box.right - 10)) bad.push(e.tagName + ' ' + e.textContent.trim().slice(0, 25));
        }
        return bad;
      }, id);
      assert.deepEqual(problems, [], `${id}: content touches the card edge`);
      await page.evaluate(() => [...document.querySelectorAll('.wp-page')].pop().querySelector('.wp-back').click());
      await page.waitForFunction(() => !document.querySelector('.wp-page'));
    }
    await context.close();
  }

  // Default tab hues are distinct. A saved user colour overrides all of them.
  for (const theme of ['light', 'dark']) {
    const { context, page } = await open({}, theme);
    const colors = () => page.evaluate(() => {
      const palette = sel => [...document.querySelectorAll(sel)].map(e => getComputedStyle(e).color);
      const tabs = palette('.bottom-nav .ni svg');
      const settings = palette('.sh-hub .sh-row .nt-ic svg');
      return { tabs, settings, labels: palette('.bottom-nav .nt'), colors: [...new Set([...tabs,...settings])] };
    });
    await page.evaluate(() => { window.__setView('library'); window.__openSettings(); });
    const before = await colors();
    assert.equal(before.tabs.length, 6);
    assert.equal(new Set(before.tabs).size, 6);
    assert.equal(new Set(before.labels).size, 1);
    assert.ok(before.settings.length > 9);
    assert.equal(new Set(before.settings).size, 1);
    await page.evaluate(() => window.__openSettingsPage('st-look'));
    await page.click('[data-row="icl"] .lk-rh');
    await page.click('[data-lk="icl"][data-v="#22303c"]');
    const after = await colors();
    assert.equal(after.colors.length, 1, `icon colours after choosing: ${after.colors}`);
    assert.notEqual(after.colors[0], before.settings[0]);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()), '', 'the accent must not change');
    await page.goto(origin);
    await page.waitForFunction(() => document.documentElement.classList.contains('icl-on'));
    assert.deepEqual((await colors()).tabs, after.tabs);
    await context.close();
  }

  // ٤) أي لون، حتى الفاتح جدًا أو الغامق جدًا، يفضل واضح على الخلفية
  for (const theme of ['light', 'dark']) for (const icl of ['', '#765936', '#22303c', '#ffee88', '#ffffff', '#000000']) {
    const { context, page } = await open({ icl }, theme);
    const themes = theme === 'light' ? ['', 'sepia'] : [''];
    for (const extra of themes) {
      if (extra) await page.evaluate(name => document.documentElement.classList.add(name), extra);
      const ratio = await contrast(page);
      assert.ok(ratio >= 3, `icon ${icl || 'default'} in ${extra || theme}: ${ratio.toFixed(2)}`);
    }
    await context.close();
  }
  console.log('Background, titles and icon colour are one system controlled from Appearance');
} finally { await browser.close(); server.close(); }

// لون واحد متدرج لكل الأزرار من إعدادات المظهر، وكلامها مقروء مع أي لون، وأزرار المسح حمرا دايمًا.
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

const screens = {
  home: "__goTab('home')", library: "__goTab('library')", mushaf: "__goTab('mushaf')", prayer: "__goTab('prayer')",
  radio: "__goTab('radio')", tasbih: "__setView('tasbih')", khatma: '__openKhatma()', hadith: '__openHadith()', storage: '__openStorage()',
};
// كل زرار ظاهر: لون خلفيته، وأقل تباين لكلامه وأيقوناته على طرفين التدرج
const scan = page => page.evaluate(() => {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const light = color => {
    canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1);
    return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
      .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  };
  const contrast = (a, b) => { a = light(a); b = light(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
  const probe = document.createElement('i');
  document.body.append(probe);
  const color = name => { probe.style.color = `var(${name})`; return getComputedStyle(probe).color; };

  const ends = [color('--btn-1'), color('--btn-2')];
  probe.style.background = 'var(--btn-fill)';
  const fill = getComputedStyle(probe).backgroundImage;
  probe.remove();
  const layer = [...document.querySelectorAll('.wp-page,dialog[open]')].filter(e => e.offsetWidth).pop() || document.querySelector('main');
  const visible = [...layer.querySelectorAll('button')].filter(e => e.offsetWidth);
  const name = e => e.className + (e.id ? '#' + e.id : '');
  const other = [], faint = [];
  let painted = 0;
  for (const button of visible) {
    const daily = button.matches('#skyCard .da-go') && matchMedia('(max-width:760px)').matches && !document.documentElement.style.getPropertyValue('--btn-1');
    const style = getComputedStyle(button);
    const own = daily ? style.backgroundImage.includes('radial-gradient') && style.backgroundColor !== 'rgba(0, 0, 0, 0)' : style.backgroundImage === fill;
    if (button.matches('.btn:not(.btn-danger),.da-go,.mh-go,.rd-main,.l2-all,.rt-nav,.wp-back,.pc-city,[role=tab][aria-selected=true]') && !own) other.push(name(button));
    if (!own) continue;
    painted++;
    for (const e of [button, ...button.querySelectorAll('*')]) {
      const text = [...e.childNodes].some(node => node.nodeType === 3 && node.data.trim());
      const shape = e instanceof SVGGeometryElement;
      if (!e.getClientRects().length || !(text || shape)) continue;
      const style = getComputedStyle(e);
      const inks = shape ? [style.fill, style.stroke].filter(value => value !== 'none') : [style.color];
      // خلفية داخلية مصمتة (زي عدّاد كارت الأذكار) هي اللي تحت الكلام مش التدرج
      let under = ends;
      if (daily) {
        // Composite the glass over white, including the highlight behind the label.
        for (const layer of ['white', getComputedStyle(button).backgroundColor, 'rgba(255,255,255,.1)']) {
          canvas.fillStyle = layer;
          canvas.fillRect(0, 0, 1, 1);
        }
        under = ['rgb(' + [...canvas.getImageData(0,0,1,1).data].slice(0,3).join(',') + ')'];
      }
      for (let box = e; box !== button; box = box.parentElement) {
        const back = getComputedStyle(box).backgroundColor;
        if (/^rgb\(/.test(back)) { under = [back]; break; }
      }
      const least = Math.min(...inks.flatMap(ink => under.map(back => contrast(back, ink))));
      if (least < 4.5) faint.push(`${name(button)} ${e.tagName} ${least.toFixed(2)}`);
    }
  }
  const danger = visible.filter(e => e.matches('.btn-danger')).map(e => getComputedStyle(e).backgroundImage);
  return { other, faint, painted, danger, ends };
});

try {
  for (const [look, theme] of [[null, 'light'], [{ btn: '#e3b341' }, 'light'], [{ btn: '#8a1f6b', ac: '#2f5d8c', icl: '#765936' }, 'light'], [{ btn: '#e3b341' }, 'dark'], [null, 'dark']]) {
    const { context, page } = await open(look, theme);
    for (const [screen, go] of Object.entries(screens)) {
      await page.evaluate(go + ';0');
      await page.waitForTimeout(500);
      const label = `${screen} ${theme} ${JSON.stringify(look)}`, got = await scan(page);
      assert.ok(got.painted > 0, `no buttons found on ${label}`);
      assert.deepEqual(got.other, [], `buttons with another colour on ${label}`);
      assert.deepEqual(got.faint, [], `unreadable buttons on ${label}`);
      assert.ok(got.danger.every(image => image === 'none'), `delete button uses the button colour on ${label}`);
      if (screen === 'storage') assert.ok(got.danger.length > 0, 'no delete buttons in storage');
      await page.evaluate(() => { window.__closeOverlays(true); document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
    }
    await context.close();
  }

  // من صفحة المظهر: الاختيار بيتطبق فورًا، وبيفضل بعد إعادة الفتح، وأي لون من المنتقي كلامه مقروء
  const { context, page } = await open(null);
  const look = async () => {
    await page.evaluate(() => { window.__openSettings(); window.__openSettingsPage('st-look'); });
    await page.waitForSelector('[data-lk=btn-pick]', { state: 'attached' });
  };
  const ends = async () => (await scan(page)).ends;
  await look();
  const green = await ends();
  await page.evaluate(() => document.querySelector('[data-lk=btn][data-v="#e3b341"]').click());
  const gold = await ends();
  assert.notDeepEqual(gold, green);
  await page.evaluate(() => document.querySelector('[data-lk=btng][data-v=flat]').click());
  const flat = await ends();
  assert.equal(flat[0], flat[1], 'flat still has a gradient');
  await page.evaluate(() => document.querySelector('[data-lk=btng][data-v=clear]').click());
  await page.reload();
  await page.waitForFunction(() => window.__openSettingsPage && window.__openSettings);
  assert.deepEqual(await ends(), gold, 'button colour lost after reload');
  await look();
  for (const custom of ['#ffffff', '#000000', '#ffff00', '#808080', '#7f7f7f', '#ff0000', '#00a878', '#e67300', '#6a7fdb']) {
    await page.evaluate(value => {
      const input = document.querySelector('[data-lk=btn-pick]');
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }, custom);
    const got = await scan(page);
    assert.notDeepEqual(got.ends, gold, `${custom} not applied`);
    assert.deepEqual(got.faint, [], `unreadable with ${custom}`);
  }
  await page.evaluate(() => document.querySelector('[data-lk=reset]').click());
  assert.deepEqual(await ends(), green, 'reset does not restore the default');
  await context.close();
  console.log('button colour: one colour everywhere, readable with any colour, delete stays red, saved and reset — ok');
} finally {
  await browser.close();
  server.close();
}

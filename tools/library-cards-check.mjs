// فحص صفحة الأذكار على 320×520 (فاتح/ليلي، الافتراضي/البسيط): كل بطاقة بتعريفها وأيقونتها، رمز «الله» لأسماء الله بس،
// الترتيب (البحث و«وِردي» ← وقتها الآن ← أقسام وِرد ← اليوم والليلة)، الشعار في النص من غير تداخل مع «تثبيت»، والبحث (كل النتائج + عرض المزيد + الرجوع).
// التشغيل: node tools/library-cards-check.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8815, srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
for (let i = 0; i < 80; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break } catch {} await new Promise(r => setTimeout(r, 250)) }
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const W = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (n, v, extra = '') => { if (!v) bad++; console.log(v ? '✓' : '✗', n, v ? '' : extra) };
const KEYS = ['hajj', 'ruqya', 'names', 'kids', 'learn', 'tools', 'hadith'];
for (const dark of [0, 1]) for (const skin of ['classic', 'ios']) {
  const tag = `${dark ? 'ليلي' : 'نهاري'}/${skin}`;
  const c = await b.newContext({ viewport: { width: 320, height: 520 } });
  await c.addInitScript(([dark, skin]) => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); localStorage.setItem('wird-theme-v2', '1'); localStorage.setItem('wird-theme-mode', 'manual'); localStorage.setItem('wird-dark', JSON.stringify(!!dark)); localStorage.setItem('wird-skin', skin) }, [dark, skin]);
  const p = await c.newPage(); await p.clock.setFixedTime(CLOCK); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
  await p.goto(`http://localhost:${PORT}/`); await W(2200);
  // الهيدر
  const h = await p.evaluate(() => { const R = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.right] }; return { brand: R('.tb-row .brand'), inst: R('#installBtn'), search: R('#searchBtn'), menu: R('#menuBtn'), w: innerWidth, label: (document.getElementById('installBtn') || {}).ariaLabel } });
  const bc = (h.brand[0] + h.brand[1]) / 2;
  ok(`${tag} الشعار في النص`, Math.abs(bc - h.w / 2) <= 2, JSON.stringify(h));
  ok(`${tag} «تثبيت» مش متداخل مع الشعار ولا الأزرار`, !h.inst || (h.inst[1] <= h.brand[0] - 4 && h.inst[0] >= h.search[1] - 1 && h.brand[1] <= h.menu[0]), JSON.stringify(h));
  ok(`${tag} «تثبيت» له اسم`, !h.inst || !!h.label);
  await p.evaluate(() => window.__goTab('library')); await W(1500);
  const info = await p.evaluate(() => [...document.querySelectorAll('#lib2 .l2-sh .l2-shb')].map(x => { const si = x.querySelector('.l2-si'), sk = si.querySelector('[data-sidebar-icon]'); return { k: x.dataset.sp, t: (x.querySelector('b') || {}).textContent, s: (x.querySelector('small') || {}).textContent, icon: !!si.querySelector('svg,img,.sb-symbol'), art: sk ? sk.dataset.sidebarIcon : null } }));
  ok(`${tag} كل البطاقات (${KEYS.length}) بالترتيب وبمفاتيحها`, JSON.stringify(info.map(x => x.k)) === JSON.stringify(KEYS), JSON.stringify(info.map(x => x.k)));
  ok(`${tag} كل بطاقة بأيقونتها`, info.every(x => x.icon), JSON.stringify(info.filter(x => !x.icon)));
  ok(`${tag} عناوين وأوصاف مختلفة`, new Set(info.map(x => x.t)).size === info.length && new Set(info.map(x => x.s)).size === info.length);
  ok(`${tag} أيقونة كل بطاقة تخصها (رمز «الله» لأسماء الله بس)`, info.every(x => !x.art || x.art === x.k) && info.filter(x => x.art === 'names').length === 1 && info.find(x => x.k === 'names').art === 'names', JSON.stringify(info.map(x => [x.k, x.art])));
  const order = await p.evaluate(() => [...document.querySelectorAll('#lib2 > *')].map(e => e.classList.contains('l2-now') ? 'now' : e.classList.contains('l2-search-row') ? 'search' : e.classList.contains('l2-sh') ? 'shortcuts' : e.classList.contains('l2-grp') ? 'grp:' + (e.querySelector('h2,summary') || {}).textContent : e.className));
  const iNow = order.indexOf('now'), iS = order.indexOf('search'), iSh = order.indexOf('shortcuts'), iG = order.findIndex(x => x.startsWith('grp:'));
  ok(`${tag} الترتيب: وقتها الآن ← البحث (ومعاه «وِردي») ← أقسام وِرد ← اليوم والليلة`, iNow >= 0 && iNow < iS && iS < iSh && iSh < iG && order[iG] === 'grp:اليوم والليلة', JSON.stringify(order));
  ok(`${tag} زر «وِردي» جنب البحث`, await p.evaluate(() => !!document.querySelector('#lib2 .l2-search-row [data-sp="mine"]')));
  if (await p.locator('#lib2 .l2-jump').isVisible()) {
    await p.locator('#lib2 .l2-jump').click();
    ok(`${tag} الوصول لليوم والليلة بضغطة`, await p.evaluate(() => {
      const el = document.querySelector('#lib2 .l2-daily');
      const y = el.getBoundingClientRect().top;
      return document.activeElement === el && y >= 0 && y < innerHeight / 2;
    }));
    await p.evaluate(() => scrollTo({top:0,behavior:'instant'}));
  }
  // البحث
  const total = await p.evaluate(() => adhkar.filter(a => { const N = t => String(t).replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase(); return N(a.text).indexOf(N('الله')) > -1 || N(catName(a.cat)).indexOf(N('الله')) > -1 }).length);
  await p.fill('#l2q', 'الله'); await W(400);
  let st = await p.evaluate(() => ({ shown: document.querySelectorAll('#l2r .l2-res').length, more: !!document.querySelector('#l2r .l2-more:not([hidden])'), now: getComputedStyle(document.querySelector('#lib2 .l2-now')).display, cnt: (document.querySelector('#l2r .l2-cnt') || {}).textContent }));
  ok(`${tag} البحث: العدد الكامل (${total}) معروف وأول دفعة ٤٠ وفيه «عرض المزيد»`, total > 40 && st.shown === 40 && st.more && /\S/.test(st.cnt || ''), JSON.stringify([total, st]));
  ok(`${tag} «وقتها الآن» مخفي أثناء البحث`, st.now === 'none');
  await p.click('#l2r .l2-more'); await W(300);
  st = await p.evaluate(() => ({ shown: document.querySelectorAll('#l2r .l2-res').length }));
  ok(`${tag} «عرض المزيد» بيضيف دفعة`, st.shown === Math.min(80, total), JSON.stringify([st, total]));
  while ((await p.evaluate(() => document.querySelectorAll('#l2r .l2-res').length)) < total) { await p.click('#l2r .l2-more'); await W(120) }
  ok(`${tag} كل النتائج بتظهر في الآخر`, (await p.evaluate(() => document.querySelectorAll('#l2r .l2-res').length)) === total && await p.evaluate(() => document.querySelector('#l2r .l2-more').hidden));
  // فتح ذكر من دفعة إضافية والرجوع
  const pick = await p.evaluate(() => { const r = [...document.querySelectorAll('#l2r .l2-res')][55]; r.scrollIntoView({ block: 'center', behavior: 'instant' }); return { id: r.dataset.id, cat: r.dataset.go, y: scrollY } });
  await W(1200); const y0 = await p.evaluate(() => scrollY);
  await p.click(`#l2r .l2-res[data-id="${pick.id}"]`); await W(600);
  const opened = await p.evaluate(() => ({ hidden: document.getElementById('focus').hidden, id: String(F.list[F.i].id) }));
  ok(`${tag} الذكر المفتوح هو نفسه (من الدفعة الثانية)`, !opened.hidden && opened.id === String(pick.id), JSON.stringify([opened, pick.id]));
  await p.click('#fClose'); await W(900);
  const back = await p.evaluate(() => ({ q: document.getElementById('l2q').value, shown: document.querySelectorAll('#l2r .l2-res').length, y: scrollY, focused: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.id : null }));
  ok(`${tag} الرجوع: نفس الكلمة والنتائج ومكان التمرير والنتيجة`, back.q === 'الله' && back.shown === total && Math.abs(back.y - y0) <= 3 && back.focused === String(pick.id), JSON.stringify([back, y0]));
  await p.fill('#l2q', ''); await W(300);
  ok(`${tag} مسح البحث بيرجّع «وقتها الآن» والاختصارات`, await p.evaluate(() => getComputedStyle(document.querySelector('#lib2 .l2-now')).display !== 'none' && getComputedStyle(document.querySelector('#lib2 .l2-sh')).display !== 'none'));
  ok(`${tag} مفيش أخطاء صفحة`, errs.length === 0, errs.join('|'));
  await c.close();
}
await b.close(); srv.kill();
console.log(bad ? `✗ ${bad} فشل في صفحة الأذكار` : '✓ صفحة الأذكار على 320×520: البطاقات والترتيب والهيدر والبحث'); process.exit(bad ? 1 : 0);

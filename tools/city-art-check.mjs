// صورة كارت اليوم لكل مدينة: صورتها الخاصة، وإلا عاصمة دولتها، وإلا منطقتها. ومكة والمدينة والقدس ما يتاخدوش لمدينة تانية.
// التشغيل: node tools/city-art-check.mjs
import { readFileSync } from 'node:fs';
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
/* [الاسم، الحالة المحفوظة، الصورة المتوقعة (ملف في /masajid/ لو صورة حقيقية)، الوقت] */
const cases = [
  ['المنصورة من قايمة المدن', { city: 'geo', pick: 1, countryCode: 'EG', lat: 31.0409, lng: 31.3785, tz: 'Africa/Cairo' }, 'eg', 'day'],
  ['المنصورة محفوظة من زمان', { city: 'mansoura', countryCode: null, lat: 31.0409, lng: 31.3785, tz: 'Africa/Cairo' }, 'eg', 'day'],
  ['أسوان بتحديد الموقع', { city: 'geo', pick: 0, countryCode: null, lat: 24.0889, lng: 32.8998, tz: 'Africa/Cairo' }, 'eg', 'day'],
  ['القاهرة', { city: 'cairo', countryCode: null, lat: 30.0444, lng: 31.2357, tz: 'Africa/Cairo' }, 'eg', 'day'],
  ['جدة', { city: 'geo', pick: 1, countryCode: 'SA', lat: 21.4858, lng: 39.1925, tz: 'Asia/Riyadh' }, 'd/jd', 'day'],
  ['الرياض بالليل', { city: 'geo', pick: 1, countryCode: 'SA', lat: 24.7136, lng: 46.6753, tz: 'Asia/Riyadh' }, 'kk', 'day'],
  ['حائل الضهر', { city: 'geo', pick: 1, countryCode: 'SA', lat: 27.51, lng: 41.72, tz: 'Asia/Riyadh' }, 'rj', 'day'],
  ['حائل بالليل', { city: 'geo', pick: 1, countryCode: 'SA', lat: 27.51, lng: 41.72, tz: 'Asia/Riyadh' }, 'rj', 'night'],
  ['الشارقة', { city: 'geo', pick: 1, countryCode: 'AE', lat: 25.3463, lng: 55.4209, tz: 'Asia/Dubai' }, 'ae', 'day'],
  ['الدمام بتحديد الموقع', { city: 'geo', pick: 0, countryCode: null, lat: 26.4207, lng: 50.0888, tz: 'Asia/Riyadh' }, 'jd', 'night'],
  ['مكة المكرمة', { city: 'geo', pick: 1, countryCode: 'SA', lat: 21.3891, lng: 39.8579, tz: 'Asia/Riyadh' }, 'mk', 'day'],
  ['مكة المكرمة بالليل', { city: 'geo', pick: 1, countryCode: 'SA', lat: 21.3891, lng: 39.8579, tz: 'Asia/Riyadh' }, 'n/mk', 'night'],
  ['المدينة المنورة', { city: 'geo', pick: 1, countryCode: 'SA', lat: 24.5247, lng: 39.5692, tz: 'Asia/Riyadh' }, 'md', 'day'],
  ['القدس', { city: 'geo', pick: 1, countryCode: 'PS', lat: 31.7683, lng: 35.2137, tz: 'Asia/Jerusalem' }, 'js2', 'day'],
  ['القدس محفوظة من زمان', { city: 'jerusalem', countryCode: null, lat: 31.7683, lng: 35.2137, tz: 'Asia/Jerusalem' }, 'n/js2', 'night'],
  ['غزة', { city: 'geo', pick: 1, countryCode: 'PS', lat: 31.5016, lng: 34.4667, tz: 'Asia/Gaza' }, 'ps', 'day'],
  ['الخليل', { city: 'geo', pick: 1, countryCode: 'PS', lat: 31.5294, lng: 35.0938, tz: 'Asia/Hebron' }, 'ps', 'day'],
  ['دبي', { city: 'geo', pick: 1, countryCode: 'AE', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai' }, 'ae2', 'day'],
  ['دبي بالليل', { city: 'geo', pick: 1, countryCode: 'AE', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai' }, 'ae2', 'night'],
  ['إربد', { city: 'geo', pick: 1, countryCode: 'JO', lat: 32.5556, lng: 35.85, tz: 'Asia/Amman' }, 'n/jo', 'night'],
  ['بانكوك بتحديد موقع من غير رمز بلد (التوقيت مشترك) فالكعبة', { city: 'geo', pick: 0, countryCode: null, lat: 13.7563, lng: 100.5018, tz: 'Asia/Bangkok' }, 'mk', 'day'],
  ['برلين بالليل', { city: 'geo', pick: 1, countryCode: 'DE', lat: 52.52, lng: 13.405, tz: 'Europe/Berlin' }, 'germany', 'night'],
  ['برلين الضهر', { city: 'geo', pick: 1, countryCode: 'DE', lat: 52.52, lng: 13.405, tz: 'Europe/Berlin' }, 'd/germany', 'day'],
  ['بلغراد الضهر', { city: 'geo', pick: 1, countryCode: 'RS', lat: 44.8, lng: 20.46, tz: 'Europe/Belgrade' }, 'd/serbia', 'day'],
  ['أثينا', { city: 'geo', pick: 1, countryCode: 'GR', lat: 37.98, lng: 23.73, tz: 'Europe/Athens' }, 'gr', 'day'],
  ['يريفان ملهاش مسجد سني فالكعبة', { city: 'geo', pick: 1, countryCode: 'AM', lat: 40.18, lng: 44.51, tz: 'Asia/Yerevan' }, 'mk', 'day'],
  ['بلد مش معروف فالكعبة بالليل', { city: 'geo', pick: 1, countryCode: '', lat: -21.1, lng: -175.2, tz: 'Pacific/Tongatapu' }, 'n/mk', 'night'],
  ['المالديف الضهر (صورتها بالليل بس)', { city: 'geo', pick: 1, countryCode: 'MV', lat: 4.17, lng: 73.5, tz: 'Indian/Maldives' }, 'mv', 'day']
];
const real = await page.evaluate(() => { window.__h0 = __nowH; return typeof __nowH; }); if (real !== 'function') fails.push('__nowH مش موجودة');
for (const [name, state, want, at] of cases) {
  await page.evaluate(([s, at]) => { __nowH = at ? () => ({ day: 12.6, night: 23.5 })[at] : window.__h0; P = Object.assign({}, P, { name: 'x' }, s); savePrayer(); }, [state, at]);
  const result = await page.waitForFunction(expected => {
    const c = document.getElementById('skyCard');
    const current = { art: c.dataset.landmark === 'photo' ? /masajid\/([\w\/-]+)\.webp/.exec(c.style.getPropertyValue('--prayer-art'))?.[1] : c.dataset.landmark || (c.dataset.region ? 'region-' + c.dataset.region : ''), url: getComputedStyle(c).getPropertyValue(c.style.getPropertyValue('--prayer-art') ? '--prayer-art' : '--landmark-day') };
    return current.art === expected && current;
  }, want, { timeout: 5000 }).catch(error => { throw new Error(name + ": " + want + " — " + error.message); });
  const got = await result.jsonValue();
  await result.dispose();
  if (got.art !== want) fails.push(`${name}: المتوقع ${want} والظاهر ${got.art || 'من غير صورة'}`);
  const file = /url\(["']?([^"')]+)/.exec(got.url)?.[1];
  if (!file || !(await page.evaluate(u => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth > 0); i.onerror = () => r(false); i.src = u; }), file))) fails.push(`${name}: الصورة ${file} مش بتتحمّل`);
}
for (const light of ['dawn','day','asr','sunset','night']) {
  await page.evaluate(light => {
    Object.assign(P, {city:'geo', pick:1, name:'الرياض', countryCode:'SA', lat:24.71, lng:46.67, tz:'Asia/Riyadh'});
    const t = prayerDay(0).t;
    const hour = {dawn:t.fajr, day:t.dhuhr, asr:t.asr+.1, sunset:t.maghrib, night:23}[light];
    __nowH = () => hour;
    savePrayer();
    dispatchEvent(new Event('wird-masajid-ready'));
  }, light);
  await page.waitForSelector('#skyCard[data-panorama][data-light="'+light+'"]',{timeout:4000});
  await page.evaluate(async light => {
    const bg = getComputedStyle(document.querySelector('#skyCard .sk-bg'));
    const img = new Image();
    img.src = '/art/kk-sky-'+light+'.webp';
    await img.decode();
    if (!bg.getPropertyValue('--home-light').includes(img.getAttribute('src')) || !getComputedStyle(document.querySelector('#skyCard .sk-bg'),'::after').backgroundImage.includes('/art/khalid-'+(['night','dawn'].includes(light)?'night':'day')+'.webp') || bg.backgroundBlendMode.includes('multiply') || bg.filter !== 'none') throw Error(light+' artwork not displayed');
  },light);
}
// A wider phone used to crop the Riyadh facade behind the action button.
for (const [width,height] of [[320,520],[483,852]]) {
  await page.setViewportSize({width,height});
  const clearance = await page.evaluate(async () => {
    const card = document.querySelector('#skyCard');
    const info = card.querySelector('.sk-info');
    const style = getComputedStyle(info,'::after');
    const base = parseFloat(style.getPropertyValue('--wide-base'));
    const photo = getComputedStyle(card.querySelector('.sk-bg'),'::after');
    const facade = card.querySelector('.sk-bg').getBoundingClientRect().bottom - parseFloat(photo.bottom) - parseFloat(photo.height)*(1-base);
    return card.querySelector('.da-go').getBoundingClientRect().top - facade;
  });
  if (!(clearance > 0)) fails.push('Riyadh facade obscured at ' + width);
}
await page.setViewportSize({width:393,height:851});
// The automatic city banner must keep the same mosque across the five light states.
for (const [city, countryCode, id] of [['makkah','SA','mk'],['madinah','SA','md'],['cairo','EG','eg'],['jeddah','SA','jd'],['jerusalem','PS','js2']]) {
  for (const light of ['dawn','day','asr','sunset','night']) {
    await page.evaluate(({city,countryCode,light}) => {
      Object.assign(P,{city,countryCode});
      const t=prayerDay(0).t;
      __nowH=()=>({dawn:t.fajr,day:t.dhuhr,asr:t.asr+.1,sunset:t.maghrib,night:23})[light];
      dispatchEvent(new Event('wird-masajid-ready'));
    },{city,countryCode,light});
    await page.waitForFunction(({id,light})=>{
      const card=document.querySelector('#skyCard');
      if(card.dataset.light!==light)return false;
      if(card.dataset.mosque!==id || !card.dataset.panorama)return false;
      const photo=getComputedStyle(card.querySelector('.sk-info'),'::after');
      const evening=['dawn','sunset','night'].includes(light);
      const path=evening && (id==='mk'||id==='md')?'/art/'+(id==='mk'?'makkah':'medina')+'-evening.webp':id==='jd'?'/art/rahma-'+(['night','dawn'].includes(light)?'night':'day')+'.webp':'/masajid/w/'+card.dataset.panorama+'.webp';
      if(!photo.backgroundImage.includes(path)||parseFloat(photo.height)<=0)return false;
      const bg=card.querySelector('.sk-bg');
      if(['mk','md','js2'].includes(id)) return card.dataset.scene==='series' && getComputedStyle(bg).getPropertyValue('--home-light').includes('/art/'+id+'-sky-'+light+'.webp');
      return card.dataset.scene==='photo' && getComputedStyle(bg,'::before').backgroundImage.includes('/'+id+'.webp') &&
       !getComputedStyle(bg).backgroundBlendMode.includes('multiply');
    },{id,light},{timeout:4000});
    if (['mk','md','js2'].includes(id)) await page.evaluate(async path=>{
      const image=new Image();
      image.src=path;
      await image.decode();
      if(image.naturalWidth<390 || image.naturalHeight<600) throw Error(path);
    },'/art/'+id+'-sky-'+light+'.webp');
  }
}
/* القمر فوق الصورة ما يدخلش تحت خانة الطقس ولا اسم اليوم */
await page.evaluate(() => { __nowH = () => 22; Object.assign(P, { city: 'geo', pick: 1, name: 'الرياض', countryCode: 'SA', lat: 24.71, lng: 46.67 }); savePrayer(); });
await page.waitForSelector('#skyCard .sk-moon', { state: 'attached' }); // المشهد بيترسم مع عدّاد الثانية، مش فورًا
const hit = await page.evaluate(() => {
  const card = document.getElementById('skyCard');
  let wx = card.querySelector('.sk-wx');
  if (!wx) { wx = document.createElement('span'); wx.className = 'sk-wx'; card.append(wx); }
  wx.hidden = false; wx.innerHTML = '<svg viewBox="0 0 24 24"></svg><b>١٧°</b><span>غائم جزئيًا</span>';
  const wd = document.createRange(); wd.selectNodeContents(card.querySelector('.sk-wd'));
  const m = card.querySelector('.sk-moon').getBoundingClientRect(), out = [];
  for (const [n, r] of [['خانة الطقس', wx.getBoundingClientRect()], ['اسم اليوم', wd.getBoundingClientRect()]])
    if (m.left < r.right && m.right > r.left && m.top < r.bottom && m.bottom > r.top) out.push('القمر فوق ' + n);
  return out;
});
fails.push(...hit);
/* اسم المسجد جنب المدينة: بمدينته لو غير مدينة المستخدم، ومن غيرها لو نفس المدينة، والكعبة لأي بلد من غير صورة */
for (const [name, countryCode, lat, lng, want] of [['الرياض', 'SA', 24.71, 46.67, 'جامع الملك خالد'], ['تبوك', 'SA', 28.38, 36.56, 'جامع الوالدين'], ['الدمام', 'SA', 26.42, 50.09, 'مسجد الرحمة، جدة'], ['مكة المكرمة', 'SA', 21.42, 39.82, 'المسجد الحرام'], ['أثينا', 'GR', 37.98, 23.73, 'مسجد الفتحية'], ['يريفان', 'AM', 40.18, 44.51, 'المسجد الحرام، مكة المكرمة']]) {
  await page.evaluate(s => { __nowH = () => 12.6; Object.assign(P, { city: 'geo', pick: 1 }, s); savePrayer(); }, { name, countryCode, lat, lng });
  await page.waitForTimeout(600);
  const shown = await page.evaluate(() => { const b = document.querySelector('#skyCard .sk-msj'); return b.hidden ? '' : b.textContent; });
  if (shown !== want) fails.push(`اسم المسجد في ${name}: «${shown}» بدل «${want}»`);
}
/* البنر العريض: راس المسجد جوه البنر وجزء معقول منه باين، وكل صورة بيستخدمها الكارت مكان مسجدها متسجّل */
// Cover tablet and effective desktop sizes at 125%, 100% and 80% zoom.
for (const width of [768,1024,1152,1440,1800]) {
  await page.setViewportSize({width,height:900});
  await page.evaluate(() => {
    Object.assign(P,{city:'riyadh',countryCode:'SA'});
    __nowH=()=>23;
    savePrayer();
    dispatchEvent(new Event('wird-masajid-ready'));
  });
  await page.waitForSelector('#skyCard[data-mosque="kk"][data-light="night"][data-panorama="kk"]');
  const ok=await page.evaluate(()=>{
    const card=document.querySelector('#skyCard');
    const box=s=>card.querySelector(s).getBoundingClientRect();
    return box('.sk-meta').top >= box('.sk-cd').bottom &&
      box('.da-go').right <= box('.da-labels').left &&
      getComputedStyle(card).backgroundImage.includes('/art/khalid-night.webp') &&
      getComputedStyle(card).backgroundImage.includes('linear-gradient') &&
      card.dataset.khalid === 'night' &&
      document.body.scrollWidth <= innerWidth;
  });
  if (!ok) fails.push('Wide daily card at '+width);
}
for (const width of [768,1440]) for (const night of [false,true]) {
  await page.setViewportSize({width,height:900});
  await page.evaluate(n => {
    Object.assign(P,{city:'islamabad',countryCode:'PK',tz:'Asia/Karachi'});
    __nowH=()=>n?23:12;
    savePrayer();
    dispatchEvent(new Event('wird-masajid-ready'));
  },night);
  const shot=night?'n-pk2':'pk2';
  await page.waitForSelector('#skyCard[data-panorama="'+shot+'"]');
  await page.evaluate(async id=>{
    const c=document.querySelector('#skyCard'), bg=getComputedStyle(c.querySelector('.sk-bg'),'::after');
    const img=new Image();img.src='/masajid/w/'+id+'.webp';await img.decode();
    if (id.startsWith('n-') && getComputedStyle(c).getPropertyValue('--tint').includes('#071531')) throw Error('Night panorama dimmed');
    if (!bg.backgroundImage.includes(img.src)||bg.maskImage.includes('90deg')||img.naturalWidth<=img.naturalHeight)throw Error('Invalid panoramic photo '+id);
  },shot);
}
// Cold and failed landscape loads must leave the original visible.
const wideRoute = '**/masajid/w/ae2.webp';
await page.route(wideRoute, route => route.abort());
const failedPhoto = page.waitForEvent('requestfailed', r => r.url().endsWith('/masajid/w/ae2.webp'));
await page.evaluate(() => {
  Object.assign(P,{city:'dubai',countryCode:'AE',tz:'Asia/Dubai'});
  __nowH=()=>12;
  savePrayer();
  dispatchEvent(new Event('wird-masajid-ready'));
});
await failedPhoto;
if (!await page.evaluate(()=>{
 const card=document.querySelector('#skyCard');
 return !card.dataset.panorama && getComputedStyle(card.querySelector('.sk-bg'),'::after').backgroundImage.includes('/masajid/ae2.webp');
})) fails.push('Failed panorama hid the original photo');
await page.unroute(wideRoute);
await page.setViewportSize({width:393,height:850});
await page.waitForFunction(()=>!matchMedia('(min-width:761px)').matches);
await page.setViewportSize({width:820,height:900});
await page.waitForSelector('#skyCard[data-panorama="ae2"]');
// Exercise the real stylesheet with every catalogue entry, without fetching
// hundreds of off-screen images. The asset audit below checks the files.
for (const width of [393, 820, 1440]) {
 await page.setViewportSize({width,height:900});
 const missing = await page.evaluate(async () => {
  const items = await window.__masajid();
  const sample = document.querySelector('#skyCard');
  const test = document.createElement('div');
  test.id='skyCard'; test.className=sample.className;
  test.style.cssText='--prayer-art:none;--wide-image:none;--wide-y:50%;--y:0px;--w:100%;--h:100%;--sky-crop:50%;--base:.8;--top:.1';test.dataset.landmark='photo';test.dataset.scene='photo';
  test.innerHTML='<div class="sk-bg"></div><div class="sk-info"></div>';
  sample.after(test);
  const errors=[];
  try {
   for(const item of items){
    test.dataset.mosque=item.id;
    test.dataset.shot=item.s==='n'?'night':'day';
    if(item.wide) test.dataset.panorama=item.id;
    else delete test.dataset.panorama;
    if(item.wide?.day) test.dataset.wideDay='true';
    else delete test.dataset.wideDay;
    const layers=new Set();
    for(const state of ['dawn','day','asr','sunset','night']){
     test.dataset.light=state;
     const mobilePhoto=innerWidth<=760 && item.wide;
     const s=getComputedStyle(test.querySelector(mobilePhoto?'.sk-info':'.sk-bg'),innerWidth>760||mobilePhoto?'::after':'::before');
     layers.add(s.backgroundImage);
     if(s.filter.includes('blur(')) errors.push(item.id+' blur');
    }
    if(layers.size!==5) errors.push(item.id);
   }
  } finally {test.remove()}
  return errors;
 });
 if(missing.length) fails.push('Daily light '+width+': '+missing.slice(0,5).join(', '));
}
const src38 = readFileSync(new URL('../web/ui/core/38-sky-live.js', import.meta.url), 'utf8');
for (const m of src38.match(/: "[\w/-]*\|[\w/-]*"/g) || []) for (const f of m.slice(3, -1).split('|')) if (f && !new RegExp('[" ]' + f + ':\\d+-\\d+').test(src38)) fails.push(`مكان المسجد في ${f} مش متسجّل`);
await page.setViewportSize({ width: 1440, height: 900 });
for (const [name, countryCode, lat, lng] of [['الشارقة', 'AE', 25.3463, 55.4209], ['الرياض', 'SA', 24.71, 46.67], ['الدوحة', 'QA', 25.3, 51.5], ['إسطنبول', 'TR', 41, 29], ['مكة المكرمة', 'SA', 21.42, 39.82], ['المنامة', 'BH', 26.2, 50.6]]) for (const h of [12.6, 23]) {
  await page.evaluate(([s, h]) => { __nowH = () => h; Object.assign(P, { city: 'geo', pick: 1 }, s); savePrayer(); }, [{ name, countryCode, lat, lng }, h]);
  await page.waitForTimeout(500);
  await page.waitForSelector('#skyCard[data-panorama]');
  const fit = await page.evaluate(() => {
    const card=document.querySelector('#skyCard'), box=s=>card.querySelector(s).getBoundingClientRect();
    const b=box('.sk-bg'), t=box('.sk-info');
    const ratio = card.hasAttribute('data-khalid') ? 1/2.25 : card.hasAttribute('data-sharjah') ? .5 : Number(card.style.getPropertyValue('--wide-ratio'));
    const cap = Math.max(230, Math.min(innerHeight * .43, 460));
    return Math.abs(b.height - Math.min(b.width * ratio, cap)) < 1 &&
      (Math.abs(b.width-card.clientWidth)<2 && t.bottom<=b.top+1) && b.bottom<=box('#homeAlerts').top+1;
  });
  if(!fit) fails.push('صورة المسجد خارج الإطار في '+name+' الساعة '+h);
}
await page.setViewportSize({ width: 393, height: 851 });
/* كل صورة في فهرس «مساجد العالم» موجودة ومعاها اسم مصورها ورخصتها، وكل صورة بيستخدمها الكارت ليها بيانات في الفهرس */
const bad = await page.evaluate(async src => {
  const items = (await (await fetch('/masajid/index.json')).json()).items, known = new Set(), out = [];
  for (const id of ['hl','sd2','ph','iq','tz','ga','mz','tg','pr']) {
    const wide=items.find(x=>x.id===id)?.wide?.day;
    if (!wide?.extended || wide.id!==id || wide.ratio>.36) out.push('Missing extended panorama '+id);
  }
  for (const x of items) {
    const all = [[x.id, x], ['t/' + x.id, x]].concat(x.x ? [[x.x.s + '/' + x.id, x.x]] : []);
    for (const [f, c] of all) {
      known.add(f);
      if (f===x.id) for(const wide of Object.values(x.wide || {})){
        const photo=new Image();photo.src='/masajid/w/'+wide.id+'.webp';
        await photo.decode();
        if (wide.at && (!(wide.at[0] < wide.at[1]) || wide.at[0]<0 || wide.at[1]>100 || Math.abs(wide.ratio-photo.height/photo.width)>.002)) out.push('Invalid panorama bounds '+wide.id);
        if (wide.f && (!wide.by || !wide.li)) out.push('Missing panorama credit '+wide.id);
        if(photo.width<=photo.height)out.push('Not landscape '+wide.id);
      }
      if (!f.startsWith('t/') && !src.includes('"' + f + ':') && !src.includes(' ' + f + ':')) out.push('Missing photo framing: ' + f);
      if (!c.by || !c.li || !c.f) out.push(f + ' من غير بيانات المصور');
      const i = new Image(); i.src = '/masajid/' + f + '.webp';
      await i.decode().catch(() => out.push(f + ' مش بتتحمّل'));
    }
  }
  for (const m of src.match(/: "[\w/-]*\|[\w/-]*"/g) || []) {
    const pair=m.slice(3,-1).split('|').filter(Boolean);
    if (new Set(pair.map(f=>f.split('/').pop())).size>1) out.push('المسجد يتغير بتغير الوقت: '+pair.join(', '));
    for (const f of pair) if (!known.has(f)) out.push('الكارت بيستخدم ' + f + ' ومش في الفهرس');
  }
  return out;
}, readFileSync(new URL('../web/ui/core/38-sky-live.js', import.meta.url), 'utf8'));
fails.push(...bad);
/* اسم المدينة على الكارت بيتغيّر فورًا حتى لو المدينة الجديدة بنفس التوقيت */
for (const [name, lat, lng] of [['جدة', 21.4858, 39.1925], ['الدمام', 26.4207, 50.0888]]) {
  await page.evaluate(c => __wirdCityApply(c), { name, lat, lng, tz: 'Asia/Riyadh', country: 'SA' });
  await page.waitForTimeout(1500);
  const shown = await page.textContent('#skyCard .sk-city');
  if (shown !== name) fails.push(`اسم المدينة على الكارت «${shown}» بدل «${name}»`);
}
// Cold index, day/night selection, viewer cleanup and missing offline photo.
let probe = await page.context().newPage();
await probe.setViewportSize({width:320,height:520});
await probe.route(u => u.hostname !== 'localhost', r => r.abort());
let release, requests = 0;
const gate = new Promise(resolve => { release = resolve; });
await probe.route('**/masajid/index.json', async r => { requests++; await gate; await r.continue(); });
await probe.goto(page.url(), {waitUntil:'domcontentloaded'});
await probe.waitForSelector('#skyCard[data-ph]');
const city = (name,lat,lng) => probe.evaluate(s => {
  __nowH = () => 12.6;
  Object.assign(P, {city:'geo',pick:1,countryCode:'SA',tz:'Asia/Riyadh'},s);
  savePrayer();
}, {name,lat,lng});
await city('جدة',21.4858,39.1925);
await probe.evaluate(() => { window.loadedBoth = Promise.all([__masajid(),__masajid()]); });
await probe.waitForFunction(() => document.querySelector('#skyCard').style.getPropertyValue('--prayer-art').includes('/d/jd.webp'));
release();
await probe.evaluate(() => loadedBoth.then(() => true));
if (requests !== 1) fails.push('duplicate index requests: ' + requests);
await probe.waitForSelector('#skyCard .sk-msj:visible');
await probe.evaluate(() => {
  window.resizeHandlers = new Set();
  for (const [method,op] of [['addEventListener','add'],['removeEventListener','delete']]) {
    const original = window[method];
    window[method] = function(type,fn,...rest) {
      if (type === 'resize') resizeHandlers[op](fn);
      return original.call(this,type,fn,...rest);
    };
  }
  document.querySelector('#skyCard .sk-msj').click();
});
const article = probe.locator('.mj-view article[data-m="jd"]');
await article.waitFor();
for (const [file,by] of [['d/jd','Sammy Six'],['jd','Ilmarry']]) {
  if (!(await article.locator('img').getAttribute('src')).endsWith('/masajid/'+file+'.webp') ||
      !(await article.locator('.mj-cr').textContent()).includes(by)) fails.push('shot or credit: '+file);
  await article.locator('.mj-sw').click();
}
for (const cls of ['.mj-view','.mj-page']) {
  await probe.locator(cls+' .wp-back').click();
  await probe.locator(cls).waitFor({state:'detached'});
}
if (await probe.evaluate(() => resizeHandlers.size)) fails.push('viewer retains resize listener');
await probe.route('**/masajid/tb.webp',r => r.abort());
await Promise.all([probe.waitForEvent('requestfailed',r => r.url().endsWith('/tb.webp')),city('تبوك',28.38,36.56)]);
await probe.waitForFunction(() => document.querySelector('#skyCard').dataset.landmark === 'riyadh' && document.querySelector('#skyCard .sk-msj').hidden);
await probe.unroute('**/masajid/tb.webp');
await probe.evaluate(() => dispatchEvent(new Event('online')));
await probe.waitForSelector('#skyCard .sk-msj:visible');
// Metered connections: open the exact daytime shot without preloading either neighbour.
await probe.evaluate(() => Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:true}}));
await probe.evaluate(() => __openMasajid('jd','/masajid/d/jd.webp'));
const pick = async sel => probe.locator(sel).click({timeout:5000});
const closePage = async cls => {
  await pick(cls+' .wp-back');
  await probe.locator(cls).waitFor({state:'detached'});
};
const checkArt = path => probe.waitForFunction(path => document.querySelector('#skyCard').style.getPropertyValue('--prayer-art').includes(path),path);
await probe.waitForSelector('.mj-actions');
if (await probe.locator('.mj-view article img[src]').count() !== 1) fails.push('gallery preloaded full images on metered connection');
await pick('.mj-actions [data-fav]');
await pick('.mj-actions [data-pin]');
await checkArt('/d/jd.webp');
await pick('.mj-view article[data-m=jd] .mj-sw');
if (await probe.locator('.mj-actions [data-pin]').getAttribute('aria-pressed') !== 'true' ||
    await probe.locator('.mj-actions [data-fav]').getAttribute('aria-pressed') !== 'false') fails.push('pin should follow mosque, favorite should follow shot');
await closePage('.mj-view');
await pick('.mj-weather input');
await pick('.mj-f [data-r="fav"]');
if (await probe.locator('.mj-g [data-m="jd"]').count() !== 1) fails.push('day shot missing from favorites');
await closePage('.mj-page');
await probe.close();
probe = await page.context().newPage();
await probe.setViewportSize({width:320,height:520});
await probe.route(u => u.hostname !== 'localhost', r => r.abort());
await probe.goto(page.url());
await checkArt('/d/jd.webp');
// A saved gallery shot identifies the mosque across layouts and light changes.
const originalHour = await probe.evaluateHandle(() => __nowH);
for (const [width, night, panorama] of [[320,false,'d-jd'],[820,false,'d-jd'],[1440,true,'jd'],[760,true,'jd'],[761,false,'d-jd'],[320,false,'d-jd']]) {
  await probe.setViewportSize({width,height:width===320?520:900});
  await probe.evaluate(night => {
    document.documentElement.classList.toggle('dark',night);
    __nowH = () => night ? 23 : 12;
    dispatchEvent(new Event('wird-masajid-ready'));
  },night);
  await probe.waitForFunction(({night,panorama}) => {
    const c=document.querySelector('#skyCard'), d=c.dataset;
    return d.mosque==='jd' && d.scene==='photo' && d.light===(night?'night':'day') &&
      d.panorama===panorama && !d.rahma && d.framed &&
      getComputedStyle(c.querySelector(innerWidth<=760?'.sk-info':'.sk-bg'),'::after').backgroundImage.includes('/masajid/w/'+panorama+'.webp');
  },{night,panorama},{timeout:5000});
  await checkArt('/d/jd.webp');
}
await probe.evaluate(hour => { __nowH = hour; }, originalHour);
await originalHour.dispose();
if (!(await probe.evaluate(() => document.documentElement.classList.contains('mj-no-weather')))) fails.push('weather preference lost');
await probe.evaluate(() => __openMasajid());
await pick('.mj-f [data-r="fav"]');
await pick('.mj-g [data-m="jd"]');
if ((await probe.locator('.mj-view article[data-m=jd] img').getAttribute('src')) !== '/masajid/d/jd.webp') fails.push('favorite reopened wrong photo');
await pick('.mj-actions [data-fav]');
await closePage('.mj-view');
if (await probe.locator('.mj-g [data-m]').count()) fails.push('removed favorite still listed');
await probe.clock.setFixedTime(new Date('2026-12-23T20:59:00Z'));
await probe.evaluate(() => { P.tz = 'Asia/Riyadh'; });
await pick('[data-mode="daily"]');
const beforeMidnight = await probe.evaluate(() => __mosqueBanner('day').src);
await probe.clock.setFixedTime(new Date('2026-12-23T21:01:00Z'));
await probe.evaluate(() => dispatchEvent(new Event('wird-masajid-ready')));
const afterMidnight = await probe.evaluate(() => __mosqueBanner('day').src);
if (beforeMidnight === afterMidnight) fails.push('daily image did not change at city midnight');
await checkArt('/'+afterMidnight.split('/').pop());
await pick('[data-mode="city"]');
await city('تبوك',28.38,36.56);
await checkArt('/tb.webp');
await closePage('.mj-page');
await browser.close();
if (fails.length) { console.error('✗ صورة المدينة\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
console.log(`✓ صورة المدينة: ${cases.length} حالة (العاصمة للمدن الفرعية، ومكة والمدينة والقدس لأنفسهم)`);
process.exit(0);

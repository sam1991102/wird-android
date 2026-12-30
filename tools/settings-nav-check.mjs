// فحص تنقل الإعدادات: (١) الضغط على «الإعدادات» وهي مفتوحة ما يقفلهاش ويروّح للرئيسية،
// (٢) معالج الإعداد لما يتفتح من الإعدادات بيفتح فوقها من غير ما يقفلها، ولما يخلص بيرجع لها مش للرئيسية.
// التشغيل: node tools/settings-nav-check.mjs  (محتاج playwright-core وكروم؛ PW_CHROME بيحدد مكانه)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8793;
const CHROME = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => { try { srv.kill(); } catch {} });
for (let i = 0; i < 40; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); localStorage.setItem('wird-welcome', String(Date.now())); });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'load' });
await page.waitForTimeout(2500);
const st = () => page.evaluate(() => ({ settings: [...document.querySelectorAll('.st')].some(x => !x.hidden && x.offsetHeight > 200), wizard: !!document.querySelector('.su-ov') }));
const fails = [];
async function checkSettingsBar(p) {
 const result=await p.evaluate(()=>{
  const bar=document.querySelector('.topbar.tb2');
  const bg=getComputedStyle(bar).backgroundColor;
  const visible=['menuBtn','searchBtn'].map(id=>document.getElementById(id)).filter(b=>b?.offsetWidth);
  const ctx=document.createElement('canvas').getContext('2d');
  const pixel=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data)};
  const lum=color=>{
   const rgb=pixel(color).slice(0,3).map(n=>+n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
   return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  };
  const ratios=visible.map(b=>{
   const l=lum(getComputedStyle(b.querySelector('svg')||b).color), back=lum(bg);
   return (Math.max(l,back)+.05)/(Math.min(l,back)+.05);
  });
  return {bg,opaque:pixel(bg)[3]===255,ratios,width:innerWidth};
 });
 if(!result.opaque || result.ratios.length!==2 || result.ratios.some(v=>!(v>=3)))
  fails.push('تباين أزرار إعدادات وِرد '+JSON.stringify(result));
}
const tap = () => page.locator('.bottom-nav.nav5 >> text=الإعدادات').first().click();
await tap(); await page.waitForTimeout(800);
if (!(await st()).settings) fails.push('الضغطة الأولى ما فتحتش الإعدادات');
await checkSettingsBar(page);
for (let i = 2; i <= 3; i++) { await tap(); await page.waitForTimeout(800); if (!(await st()).settings) fails.push(`الضغطة ${i} قفلت الإعدادات`); }
const opened = await page.locator('.sh-hero [data-id="x-setup"]').isVisible();
if(opened) await page.locator('.sh-hero [data-id="x-setup"]').tap();
if (!opened) fails.push('مفيش صف «معالج الإعداد» في الإعدادات');
else {
  await page.waitForTimeout(500);
  let s = await st();
  if (!s.wizard) fails.push('المعالج ما اتفتحش');
  if (!s.settings) fails.push('الإعدادات اتقفلت لما المعالج اتفتح (بيظهر الرئيسية لحظة)');
  for (let i = 0; i < 5 && (await st()).wizard; i++) {
    await page.evaluate(() => { const m = document.querySelector('.su-ov [data-su="quick"],.su-ov [data-su="apply"],.su-ov [data-su="next"],.su-ov [data-su="later"],.su-ov [data-su="end"]'); if (m) m.click(); });
    await page.waitForTimeout(400);
  }
  s = await st();
  if (s.wizard) fails.push('المعالج ما خلصش');
  else if (!s.settings) fails.push('بعد المعالج رجع للرئيسية بدل الإعدادات');
}
// Full path on a small screen. Deny web notifications and preserve an existing reading plan.
await page.setViewportSize({width:320,height:520});
await ctx.grantPermissions([], {origin:'http://localhost:'+PORT});
const press=async action=>page.locator('.su-ov [data-su="'+action+'"]:visible').first().tap({timeout:5000});
for(const mode of ['light','dark']){
 await page.evaluate(m=>{window.__setTheme(m);window.__openSetup(true)},mode);
 for(const action of ['custom','next','apply','back','apply','apply','enable'])await press(action);
 await page.waitForFunction(()=>!!document.querySelector('.su-adhan .su-msg')?.textContent,null,{timeout:5000});
 await press('later');
 await press('apply');
 if(mode==='light')await page.selectOption('#su-plan','p2');
 else if(await page.locator('#su-plan').count())fails.push('خطة قائمة قابلة للاستبدال');
 await press('apply');
 await press('apply');
 if(await page.locator('[data-su-summary="notifications"]').innerText()==='مفعّلة')fails.push('التنبيهات مفعلة رغم الرفض');
 if(await page.evaluate(()=>window.__khatma.load()?.days)!==302)fails.push('خطة الصفحتين لم تحفظ');
 await press('end');
}
if (errs.length) fails.push('أخطاء جافاسكريبت: ' + errs.join(' | '));
async function checkSheets(dark){
 const p=await browser.newPage({viewport:{width:320,height:520},isMobile:true,hasTouch:true,locale:'ar',colorScheme:dark?'dark':'light'});
 p.setDefaultTimeout(11000);
 p.on('pageerror',e=>fails.push(e.message));
 await p.route(u=>!/^https?:\/\/localhost/.test(u.href),r=>r.abort());
 await p.addInitScript(d=>{
  localStorage.setItem('wird-onboarded','1');localStorage.setItem('wird-setup-done','1');
  localStorage.setItem('wird-theme-v2','1');localStorage.setItem('wird-theme-mode','device');
 },dark);
 if(!dark)await p.clock.install({time:new Date('2026-12-15T07:30:00Z')});
 await p.goto('http://localhost:'+PORT+'/');
 const capture=async name=>{if(process.env.WIRD_SHOTS)await p.screenshot({path:process.env.WIRD_SHOTS+'/'+name+(dark?'D':'L')+'.png'})};
 const check=(ok,msg)=>{if(!ok)fails.push(msg+' dark='+dark)};
 const install=p.locator('.wl-sheet');
 await p.locator('#installBtn').tap();
 await install.waitFor();await p.waitForTimeout(450);
 await capture('install');
 check(await install.evaluate(el=>el.contains(document.elementFromPoint(160,480)) && el.contains(document.activeElement)),'التثبيت خلف الشريط');
 check(await p.locator('.wl-later').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),'زر لاحقًا خارج الشاشة');
 await p.locator('.wl-later').tap();
 await p.locator('.bottom-nav [data-tab="mushaf"]').tap();await p.waitForTimeout(850);
 await capture('mushaf');
 check(await p.locator('.mh-stage .mh-go').evaluate(el=>{
   const r=el.getBoundingClientRect();
   return r.top>=0 && r.bottom<=document.querySelector('.bottom-nav.nav5').getBoundingClientRect().top && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
 }),'زر القراءة محجوب');
 await p.locator('.bottom-nav [data-tab="settings"]').tap();await p.waitForTimeout(700);
 check(await p.evaluate(()=>document.documentElement.classList.contains('dark'))===dark,'وضع العرض غير مطابق');
 await capture('settings-header');
 await checkSettingsBar(p);
 check(await p.evaluate(()=>!!document.activeElement.closest('.st')),'التركيز خارج الإعدادات');
 await p.locator('.sh-row[data-id="st-adhan"]').first().focus();
 await p.evaluate(()=>{window.__showAlarm()});
 await p.getByRole('alertdialog',{name:'منبّه الفجر'}).waitFor();
 await capture('alarm');
 check(await p.evaluate(()=>document.activeElement.matches('.al-up')),'زر استيقظت');
 for(const key of ['Tab','Tab','Shift+Tab','Escape']){
  await p.keyboard.press(key);
  check(await p.evaluate(()=>!!document.activeElement.closest('.al-ov')),'التركيز خلف المنبّه '+key);
 }
 // A ringing alarm must stay actionable until an explicit choice, like Escape.
 await p.waitForTimeout(150);
 check(await p.evaluate(()=>window.__wAndroidBack()),'رجوع أندرويد لم يُستهلك');
 const alarmVisible=()=>p.evaluate(()=>!!document.querySelector('dialog.al-ov[open]:not([hidden]) .al-up')?.offsetWidth);
 if(!await alarmVisible())throw Error('Android Back hid the ringing modal');
 await p.evaluate(()=>history.back());
 await p.waitForTimeout(300);
 if(!await alarmVisible())throw Error('Browser Back hid the ringing modal');
 await p.locator('.al-up').tap();
 check(await p.locator('dialog.al-ov').count()===0,'المنبّه ما اتقفلش');
 await p.waitForTimeout(350);
 await p.evaluate(()=>window.__showAlarm());
 await p.locator('.al-snz').tap();
 check(await p.locator('dialog.al-ov').count()===0,'الغفوة تركت المنبّه مفتوحًا');
 // مفيش اشتراك إشعارات هنا، فالغفوة محفوظة في الصفحة بس، ولازم نقول كده
 await p.waitForFunction(()=>/أبقِ وِرد مفتوحًا/.test(document.body.innerText),null,{timeout:4000}).catch(()=>check(false,'الغفوة وعدت بالرنين من غير ما تتسجّل'));
 check(await p.evaluate(()=>document.activeElement.matches('.sh-row[data-id="st-adhan"]')),'رجوع التركيز');
 const search=p.locator('.sh-search input');
 await search.fill('الأيام البيض');
 check(await p.locator('.sh-entry:visible').count()===1,'فلترة تذكير الصيام');
 const toggle=p.locator('[data-toggle="st-fast"]');
 await toggle.tap();
 check(await toggle.getAttribute('aria-checked')==='true','مفتاح الصيام');
 await p.locator('[data-id="st-fast"]').tap();
 check(await p.locator('.sh-page [data-hf="on"]').isChecked(),'تزامن الصيام');
 await p.locator('.sh-page .wp-back').tap();
 await p.locator('.sh-page').waitFor({state:'detached'});
 check(await search.inputValue()==='الأيام البيض','حفظ البحث');
 await toggle.tap();
 check(!await p.evaluate(()=>JSON.parse(localStorage.getItem('wird-hijri')).on),'حفظ الإيقاف');
 await search.fill('');
 await p.evaluate(()=>window.__openSettingsPage('st-alarm'));
 await p.locator('.sh-page #alOn').waitFor({state:'attached'});
 await p.keyboard.press('Escape');
 await p.locator('.sh-page').waitFor({state:'detached'});
 check(await p.locator('.st-body > #st-alarm').count()===1,'استعادة القسم');
 await p.close();
}
for(const dark of [false,true])await checkSheets(dark);
await browser.close();
if (fails.length) { console.error('✗ تنقل الإعدادات\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
console.log('✓ تنقل الإعدادات: الضغط المتكرر ثابت والمعالج بيرجع للإعدادات');
process.exit(0);

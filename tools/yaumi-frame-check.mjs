import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { ({ chromium } = require('/tmp/node_modules/playwright-core')); }
const PORT = 8975, CHROME = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
const srv = spawn(process.execPath, ['web/serve.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
process.on('exit', () => { try { srv.kill(); } catch {} });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 393, height: 851 }, timezoneId: 'Asia/Riyadh', serviceWorkers: 'block' })).newPage();
await page.addInitScript(() => { localStorage.setItem('wird-setup-done', '1'); localStorage.setItem('wird-onboarded', '1'); });
await page.route(u => !/^https?:\/\/localhost/.test(u.href), r => r.abort());
await page.goto(`http://localhost:${PORT}/`); await page.waitForSelector('#skyCard[data-ph]');
// Capture actual photo choices through the gallery hook, then exercise each
// resulting scene at multiple viewport sizes without re-downloading the photos.
try {
 await page.waitForSelector('#skyCard[data-panorama]');
 const count=await page.evaluate(async()=>{
  const items=await window.__masajid(), c=document.querySelector('#skyCard');
  const t=prayerDay(0).t;
  window.samples=[];
  for(const item of items){
   window.__mosqueBanner=()=>({src:'/masajid/'+item.id+'.webp',night:item.s==='n'});
   if(!item.wide?.day)throw Error(item.id+' missing daylight image');
   const lights=new Set();
   for(const [light,h] of Object.entries({dawn:t.fajr,day:t.dhuhr,asr:t.asr+.1,sunset:t.maghrib,night:23})){
    __nowH=()=>h;
    dispatchEvent(new Event('wird-masajid-ready'));
    const deadline=performance.now()+6000;
    while(c.dataset.mosque!==item.id||c.dataset.light!==light||!c.dataset.panorama){
     if(performance.now()>deadline)throw Error(item.id+' '+light+' failed to load');
     await new Promise(r=>setTimeout(r,8));
    }
    const css=getComputedStyle(c.querySelector('.sk-info'),'::after');
    if(!css.backgroundImage.includes('/masajid/w/'+c.dataset.panorama+'.webp'))throw Error(item.id+' missing image');
    lights.add(css.backgroundImage);
    window.samples.push(c.cloneNode(true));
   }
   if(lights.size!==5)throw Error('Missing exposure '+item.id);
  }
  return window.samples.length;
 });
 let errors=0;
 for(const width of [320,390,760,761,820,1024,1280,1600]){
  await page.setViewportSize({width,height:width===320?520:900});
  for(const night of [false,true]){
   const bad=await page.evaluate(async night=>{
    document.documentElement.classList.toggle('dark',night);
    await document.fonts.ready;
    const original=document.querySelector('#skyCard'),out=new Set();
    let last=original;
    try{
     for(const c of window.samples){
      last.replaceWith(c);last=c;
      const box=s=>c.querySelector(s).getBoundingClientRect(),info=box('.sk-info'),b=box('.sk-bg'),card=c.getBoundingClientRect();
      const mobile=innerWidth<=760,style=getComputedStyle(c.querySelector(mobile?'.sk-info':'.sk-bg'),'::after');
      const ratio=Number(c.style.getPropertyValue('--wide-ratio'));
      const fail=why=>out.add(c.dataset.mosque+' '+why);
      if(style.display==='none'||!style.backgroundImage.includes('/masajid/w/'+c.dataset.panorama+'.webp'))fail('hidden');
      if(Math.abs(parseFloat(style.height)-parseFloat(style.width)*ratio)>1 || !(parseFloat(style.width)>0))fail('aspect');
      if(card.left < -1||card.right>innerWidth+1||c.scrollWidth>c.clientWidth+1)fail('width');
      if(!mobile){
       if(Math.abs(b.width-card.width)>2)fail('not full width');
       if(b.bottom>box('#homeAlerts').top+1 || (b.right>info.left+1 && info.bottom>b.top+1))fail('overlap');
       if(b.left<card.left-1 || b.right>card.right+1 || b.top<card.top-1)fail('crop');
      }else{
       const space=box('.sk-pl').top-box('.sk-meta').bottom;
       if(space+1<parseFloat(style.height)||box('.sk-pl').bottom>box('#homeAlerts').top+1)fail('order');
      }
     }
    }finally{last.replaceWith(original)}
    return [...out];
   },night);
   errors+=bad.length;
   console.log(width,night,count,bad.length,bad.slice(0,5).join(', '));
  }
 }
 if(errors)throw Error(errors+' layout failures');
}finally{await browser.close();srv.kill()}

// Run after app-bundle.mjs. Serve the same bundled QCF pages to both renderers.
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const root=resolve(process.env.READER_BUILD||'www');
const browser=await chromium.launch({executablePath:process.env.PW_CHROME,args:['--no-sandbox']});
const origin='https://wird-azkar.pages.dev';
const issues=[];
async function run(native){
 const mode=native?'Android WebView simulation':'web';
 const page=await browser.newPage({viewport:native?{width:390,height:844}:{width:1366,height:850},hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(10000);
 page.on('pageerror',e=>issues.push(mode+' '+e.message));
 let rejectPage=true;
 let hold,slow=new Promise(r=>hold=r);
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url());
  const p=url.pathname.match(/\/(?:by_page|qdata\/p)\/(\d+)/),f=url.pathname.match(/\/p(\d+)\.woff2$/);
  if(p?.[1]==='111'&&rejectPage)return route.fulfill({json:{verses:[]},headers:{'access-control-allow-origin':'*'}});
  if(p?.[1]==='301')await slow;
  if(url.pathname==='/__wird_reader_state')return route.fulfill({json:null});
  const path=p?'qdata/p/'+p[1]+'.json':f?'qdata/f/p'+f[1]+'.woff2':url.origin===origin?url.pathname.slice(1)||'index.html':null;
  const file=path&&resolve(root,path);
  if(!file?.startsWith(root+'/')||!existsSync(file))return route.abort();
  return route.fulfill({path:file,headers:{'access-control-allow-origin':'*'}});
 });
 await page.addInitScript(native=>{
  if(native)window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{}};
  for(const key of ['setup-done','onboarded','ww-off'])localStorage['wird-'+key]='1';
  window.seen=[];addEventListener('wird-mp-page',e=>seen.push(e.detail));
 },native);
 await page.goto(origin);await page.waitForFunction(()=>!!window.__openPage);
 const open=n=>page.evaluate(n=>window.__openPage(n),n);
 const state=()=>page.evaluate(()=>{
  const p=document.querySelector('.mp-page:not(.mp-out):not(.mp-companion)'),s=document.querySelector('.mp-stage');
  return {n:Number(p?.dataset.p),saved:Number(localStorage['wird-mushaf-page']),seen:window.seen.slice(-4),
   rows:p?.querySelectorAll('.mp-line').length,wrap:p?[...p.querySelectorAll('.mp-line')].filter(l=>new Set([...l.querySelectorAll('.mp-w')].map(w=>Math.round(w.getBoundingClientRect().top))).size>1).length:-1,
   width:p?.getBoundingClientRect().width,scroll:s.scrollWidth-s.clientWidth,top:s.scrollTop,zoom:localStorage['wird-mp-zoom']};
 });
 const check=(ok,desc,s)=>{if(!ok)issues.push(mode+' '+desc+' '+JSON.stringify(s))};
 const click=m=>page.evaluate(m=>document.querySelector('.mp [data-m="'+m+'"]').click(),m);
 await open(3);
 const start=await state();
 for(let i=0;i<7;i++)await click('zin');
 let s=await state();
 check(s.wrap===0&&s.rows===15&&Math.abs(s.width/start.width-2.4)<.02,'240% layout',s);
 for(let i=0;i<7;i++)await click('zout');
 await page.evaluate(()=>{__mpFlip(1);__mpFlip(1);__mpFlip(1)});
 await page.waitForSelector('.mp-page[data-p="6"]:not(.mp-out)');
 s=await state();check(s.n===6&&s.saved===6,'three turns',s);
 await page.evaluate(()=>{window.pendingOpen=window.__openPage(301)});
 await click('close');await open(80);hold();
 await page.evaluate(()=>window.pendingOpen);
 s=await state();check(s.n===80&&s.saved===80&&!s.seen.includes(301),'stale load',s);
 check(!await open(111)&& (await state()).saved===80,'failed page changed progress',await state());
 rejectPage=false;
 check(await open(111),'retry',await state());
 const verify=async n=>{
  const data=JSON.parse(readFileSync(resolve(root,'qdata/p/'+n+'.json'),'utf8'));
  const rows=Array(15).fill('');
  for(const v of data.verses)for(const w of v.words){
   if(w.page_number==null||+w.page_number===n)rows[w.line_number-1]+=w.code_v2;
  }
  const actual=await page.evaluate(async n=>{
   await document.fonts.ready;
   const p=document.querySelector('.mp-page[data-p="'+n+'"]'),box=p.querySelector('.mp-lines');
   const font=[...document.fonts].some(f=>f.family==='qcf'+n&&f.status==='loaded')&&getComputedStyle(box).fontFamily==='qcf'+n;
   const lines=[...box.children].map(l=>[...l.querySelectorAll('.mp-w')].map(w=>w.textContent).join('')).filter(Boolean);
   const titles=[...box.querySelectorAll('.mp-sura span')].every(t=>t.scrollWidth<=t.clientWidth+1&&t.offsetHeight<=t.parentElement.clientHeight+1);
   return {font,lines,titles};
  },n);
  const st=await state();
  check(actual.font&&actual.titles&&st.wrap===0&&JSON.stringify(actual.lines)===JSON.stringify(rows.filter(Boolean)),'QCF '+n,{...st,font:actual.font,titles:actual.titles,lines:actual.lines.length});
 };
 for(const n of [1,2,3,30,177,582,600,604]){
  await open(n);await verify(n);
  for(let i=0;i<7;i++)await click('zin');
  await verify(n);
  for(let i=0;i<7;i++)await click('zout');
 }
 await open(1);
 if(!native){
  await click('spread');
  await page.waitForSelector('.mp-companion[data-p="2"]');
  await verify(2);
  await click('zin');
  check(!await page.locator('.mp-companion').count(),'single zoom',await state());
  await click('zout');
  await page.waitForSelector('.mp-companion[data-p="2"]');
  await click('next');
  await page.waitForSelector('.mp-companion[data-p="4"]');
  await verify(3);await verify(4);
 }else{
  const gesture=(start,end)=>page.evaluate(({start,end})=>{
   const target=document.querySelector('.mp-stage');
   function send(type,xs){
    const points=xs.map((clientX,identifier)=>new Touch({target,identifier,clientX,clientY:250}));
    target.dispatchEvent(new TouchEvent(type,{touches:type==='touchend'?[]:points,changedTouches:points,bubbles:true,cancelable:true}));
   }
   send('touchstart',start);send('touchmove',end);send('touchend',end);
  },{start,end});
  await gesture([100,200],[50,250]);
  await gesture([10],[155]);
  s=await state();
  check(s.zoom==='2'&&s.n===1&&s.scroll>0,'pinch and pan',s);
  await gesture([50,250],[100,200]);
  await gesture([10],[155]);
  await page.waitForSelector('.mp-page[data-p="2"]:not(.mp-out)');
  check((await state()).n===2,'one edge swipe',await state());
  await page.setViewportSize({width:844,height:390});
  await open(3);await verify(3);
 }
 console.log(mode,issues.filter(x=>x.startsWith(mode)));
 await page.close();
}
try{await run(true);await run(false);assert.deepEqual(issues,[])}finally{await browser.close()}

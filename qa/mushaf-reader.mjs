// Run after app-bundle.mjs. Serve the same bundled QCF pages to both renderers.
import {createRequire} from 'node:module';
import {resolve,sep} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const root=resolve(process.env.READER_BUILD||'www');
const origin='https://wird-azkar.pages.dev';
// Use packaged files as the only network source and an isolated Cache API.
async function verifyOffline(){
 const window={},data=new Map(),key=path=>new URL(path,origin).href;
 const cache={
  keys:async()=>Array.from(data.keys(),url=>({url})),
  match:async path=>data.get(key(path))?.clone(),
  put:async(path,res)=>data.set(key(path),res)
 };
 let online=true,count=0;
 async function fetch(url){
  assert.ok(online,'Unexpected network access while offline');
  count++;
  const page=url.match(/by_page\/(\d+)/),font=url.match(/\/p(\d+)\.woff2/);
  const path=page?'qdata/p/'+page[1]+'.json':font?'qdata/f/p'+font[1]+'.woff2':url.slice(1);
  return new Response(readFileSync(resolve(root,path)));
 }
 const src=readFileSync(new URL('../web/ui/00d-qlocal.js',import.meta.url),'utf8');
 runInNewContext(src,{window,caches:{open:async()=>cache},fetch,location:{origin},URL});
 const files=window.__wMushafFiles;
 await files.download(new AbortController().signal,()=>{});
 assert.equal(data.size,1323);
 online=false;
 for(let n=1;n<=604;n++)assert.ok((await files.page(n)).verses.length);
 for(let n=1;n<=114;n++)assert.ok((await window.__mushafText(n)).length);
 data.delete(key(files.font(86)));
 online=true;
 await files.download(new AbortController().signal,()=>{});
 assert.equal(count,1324);
 console.log('Offline pages, surahs and single-file recovery passed');
}
await verifyOffline();
const browser=await chromium.launch({executablePath:process.env.PW_CHROME,args:['--no-sandbox']});
const issues=[];
async function run(native){
 const mode=native?'Android WebView simulation':'web';
 const page=await browser.newPage({viewport:native?{width:390,height:844}:{width:1366,height:850},hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(10000);
 page.on('pageerror',e=>issues.push(mode+' '+e.message));
 let rejectPage=true;
 const delays=new Map(),failing=new Set();
 let hold,slow=new Promise(r=>hold=r);
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url());
  const p=url.pathname.match(/\/(?:by_page|qdata\/p)\/(\d+)/),f=url.pathname.match(/\/p(\d+)\.woff2$/);
  if(p?.[1]==='111'&&rejectPage)return route.fulfill({json:{verses:[]},headers:{'access-control-allow-origin':'*'}});
  if(p?.[1]==='301')await slow;
  if(p&&delays.has(p[1]))await delays.get(p[1]);
  if(p&&failing.has(p[1]))return route.fulfill({json:{verses:[]},headers:{'access-control-allow-origin':'*'}});
  if(url.pathname==='/__wird_reader_state')return route.fulfill({json:null});
  const path=p?'qdata/p/'+p[1]+'.json':f?'qdata/f/p'+f[1]+'.woff2':url.origin===origin?url.pathname.slice(1)||'index.html':null;
  const file=path&&resolve(root,path);
  if(!file?.startsWith(root+sep)||!existsSync(file))return route.abort();
  return route.fulfill({path:file,headers:{'access-control-allow-origin':'*'}});
 });
 await page.addInitScript(native=>{
  if(native)window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{}};
  for(const key of ['setup-done','onboarded','ww-off'])localStorage['wird-'+key]='1';
  // No audio leaves the test browser. Track the media element and its cursor.
  window.tracks=[];
  window.Audio=class extends EventTarget{
   constructor(){super();this.currentTime=0;this.paused=true;this.starts=0;tracks.push(this)}
   set src(value){this.url=value;this.currentTime=0}
   get src(){return this.url}
   play(){this.starts++;this.paused=false;return Promise.resolve()}
   pause(){this.paused=true}
   removeAttribute(){this.src=""}
   load(){}
  };
  window.seen=[];addEventListener('wird-mp-page',e=>seen.push(e.detail));
 },native);
 await page.goto(origin);await page.waitForFunction(()=>!!window.__openPage);
 const open=n=>page.evaluate(n=>window.__openPage(n),n);
 const state=()=>page.evaluate(()=>{
  const p=document.querySelector('.mp-page:not(.mp-out):not(.mp-companion)'),s=document.querySelector('.mp-stage');
  return {n:Number(p?.dataset.p),saved:Number(localStorage['wird-mushaf-page']),seen:window.seen.slice(-4),
   rows:p?.querySelectorAll('.mp-line').length,wrap:p?[...p.querySelectorAll('.mp-line')].filter(l=>new Set([...l.querySelectorAll('.mp-w')].map(w=>Math.round(w.getBoundingClientRect().top))).size>1).length:-1,
   width:p?.getBoundingClientRect().width,scroll:s.scrollWidth-s.clientWidth,room:s.scrollHeight-s.clientHeight,top:s.scrollTop,zoom:localStorage['wird-mp-zoom'],
   fs:p?parseFloat(getComputedStyle(p.querySelector('.mp-lines')).fontSize):0,sura:p?.querySelector('.mp-sura')?.getBoundingClientRect().height??0,
   out:p?[...p.querySelectorAll('.mp-w')].filter(w=>{const r=w.getBoundingClientRect(),b=s.getBoundingClientRect();return r.left<b.left-1||r.right>b.right+1}).length:-1};
 });
 const check=(ok,desc,s)=>{if(!ok)issues.push(mode+' '+desc+' '+JSON.stringify(s))};
 const click=m=>page.evaluate(m=>document.querySelector('.mp [data-m="'+m+'"]').click(),m);
 // الوضع الكامل: مكان الشريطين بيروح للصفحة بنفس أسطرها، والرجوع بيرجّع كل حاجة
 await open(293);await page.waitForFunction(()=>document.querySelectorAll('.mp-page:not(.mp-out) .mp-line').length===15);await page.waitForTimeout(700);
 const area=()=>page.evaluate(()=>{const p=document.querySelector('.mp-page:not(.mp-out):not(.mp-companion)'),l=[...p.querySelectorAll('.mp-line')].map(x=>x.getBoundingClientRect());return {top:l[0].top,bottom:innerHeight-l.at(-1).bottom,overlap:l.some((x,i)=>i&&x.top<l[i-1].bottom-1),text:p.querySelector('.mp-lines').textContent}});
 const tap=async()=>{await page.evaluate(()=>(document.querySelector('.mp.mp-imm .mp-page:not(.mp-out) .mp-w[data-s]')||document.querySelector('.mp .mp-full')).click());await page.waitForTimeout(400)};
 const normal=await area();await tap();const full=await area(),fullState=await state();await tap();const back=await area();
 check(await page.evaluate(()=>!document.querySelector('.mp.mp-imm')&&!document.querySelector('.wd-sheet:not([hidden])')),'a tap on a word in full screen only brings the bars back',back.top);
 check(full.top<normal.top-30&&full.bottom<normal.bottom-30&&(!native||full.top<50&&full.bottom<50),'full screen must use the bars space',{normal:[normal.top,normal.bottom],full:[full.top,full.bottom]});
 check(!full.overlap&&fullState.wrap===0&&fullState.out===0&&fullState.rows===15&&full.text===normal.text,'full screen keeps the same lines',fullState);
 check(Math.abs(back.top-normal.top)<1&&Math.abs(back.bottom-normal.bottom)<1,'leaving full screen restores the page',[back.top,normal.top]);
 await open(3);
 await click('play');
 await page.evaluate(()=>{window.track=tracks.find(t=>!t.paused&&t.onended);track.currentTime=8});
 await click('play');await click('play');
 check(await page.evaluate(()=>track.currentTime===8&&track.starts===2&&!track.paused),'resume cursor',await state());
 await page.evaluate(()=>track.onended());
 check(await page.evaluate(()=>track.starts===3&&track.currentTime===0),'advance recitation',await state());
 await click('close');
 check(await page.evaluate(()=>track.paused&&!track.src),'release on close',await state());
 await open(3);
 const start=await state();
 for(let i=0;i<7;i++)await click('zin');
 let s=await state();
 // التكبير = الخط نفسه يكبر والكلام يكمل في السطر التالي: عرض الصفحة ثابت، من غير تمرير أفقي، وكل كلمة جوه عرضها
 check(s.rows===15&&s.scroll===0&&s.out===0&&Math.abs(s.width/start.width-1)<.02&&s.fs>start.fs*1.8&&s.room>0,'240% layout',{...s,startFs:start.fs});
 for(let i=0;i<7;i++)await click('zout');
 check((await state()).fs===start.fs&&(await state()).wrap===0,'zoom out restores original lines',await state());
 // شريط اسم السورة بحجمه الأصلي مهما كان التكبير
 await open(2);
 const banner=(await state()).sura;
 for(let i=0;i<7;i++)await click('zin');
 s=await state();check(banner>0&&Math.abs(s.sura-banner)<1&&s.out===0,'surah banner keeps its size when zoomed',{banner,...s});
 for(let i=0;i<7;i++)await click('zout');
 await open(3);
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
  const fits=+st.zoom>1?st.scroll===0&&st.out===0:st.wrap===0;
  check(actual.font&&actual.titles&&fits&&JSON.stringify(actual.lines)===JSON.stringify(rows.filter(Boolean)),'QCF '+n,{...st,font:actual.font,titles:actual.titles,lines:actual.lines.length});
 };
 for(const n of [1,2,3,30,177,582,600,604]){
  await open(n);await verify(n);
  for(let i=0;i<7;i++)await click('zin');
  await verify(n);
  for(let i=0;i<7;i++)await click('zout');
 }
 if(!native){
  // زرار التقليب من الجنب شغّال والصفحة مكبّرة ومتمرّرة لتحت
  await open(3);
  for(let i=0;i<5;i++)await click('zin');
  // Words under the page-turn strips still belong to the verse, even near the device edge.
  const desktop=page.viewportSize();
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.querySelector('.mp.qw-zoom .mp-edge').getBoundingClientRect().width<=86);
  await page.evaluate(()=>document.fonts.ready);
  const word=await page.evaluate(()=>{
   const stage=document.querySelector('.mp-stage').getBoundingClientRect();
   for(const w of document.querySelectorAll('.mp-page[data-p="3"]:not(.mp-out) .mp-w[data-s]:not(.mp-e)')){
    const r=w.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    if(r.width>4&&x>stage.right-stage.width*.21&&x<stage.right&&y>stage.top+5&&y<stage.bottom-5)
     return {x,y,s:w.dataset.s,a:w.dataset.a};
   }
  });
  assert.ok(word,'expected a visible word in the zoomed edge strip');
  await page.touchscreen.tap(word.x,word.y);
  await page.waitForSelector('.wd-sheet:not([hidden]) .wd-x');
  const selected=await page.evaluate(()=>document.querySelector('.mp-w.wd-on')?.dataset);
  assert.equal(selected?.s,word.s);
  assert.equal(selected?.a,word.a);
  assert.equal((await state()).n,3);
  await page.locator('.wd-sheet:not([hidden]) .wd-x').first().tap();
  await page.setViewportSize(desktop);
  await page.waitForFunction(()=>document.querySelector('.mp.qw-zoom .mp-edge').getBoundingClientRect().width>86);
  await page.evaluate(()=>document.querySelector('.mp-stage').scrollTo(0,400));
  const edge=await page.evaluate(()=>{const e=document.querySelector('.mp-edge.mp-next'),r=e.getBoundingClientRect(),s=document.querySelector('.mp-stage').getBoundingClientRect();return {x:r.left+4,y:r.top+r.height/2,w:r.width,inside:r.top>=s.top-1&&r.bottom<=s.bottom+1}});
  check(edge.w>0&&edge.inside,'edge buttons stay on the visible stage when zoomed',edge);
  await page.mouse.click(edge.x,edge.y);
  await page.waitForSelector('.mp-page[data-p="4"]:not(.mp-out)');
  s=await state();check(s.n===4&&s.zoom==='2'&&s.top===0,'edge button turns the page while zoomed',s);
  for(let i=0;i<5;i++)await click('zout');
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
  // Turning while the companion page is still loading must show it first, never jump over it.
  const watch=()=>page.evaluate(()=>{window.views=[];const f=()=>{const p=document.querySelector('.mp-page:not(.mp-out):not(.mp-companion)')?.dataset.p,c=document.querySelector('.mp-companion')?.dataset.p||'-',v=p+'/'+c;if(window.views.at(-1)!==v)window.views.push(v)};window.viewObserver?.disconnect();window.viewObserver=new MutationObserver(f);viewObserver.observe(document.body,{childList:true,subtree:true});f()});
  const views=()=>page.evaluate(()=>window.views.join(' '));
  const settle=ms=>page.waitForTimeout(ms);
  let release;delays.set('8',new Promise(r=>release=r));
  await open(7);await watch();await click('next');await settle(300);
  check(await page.evaluate(()=>!document.querySelector('.mp-companion')),'companion still loading',await views());
  release();delays.delete('8');
  await page.waitForSelector('.mp-page[data-p="9"]:not(.mp-out)');
  check(/7\/8 9\//.test(await views()),'page 8 shown before 9',await views());
  await page.waitForSelector('.mp-companion[data-p="10"]');
  // Fast repeated presses while the companion loads count once each, in order.
  delays.set('12',new Promise(r=>release=r));
  await open(11);await watch();await click('next');await click('next');await settle(300);release();delays.delete('12');
  await page.waitForSelector('.mp-page[data-p="15"]:not(.mp-out)');
  check(/11\/12/.test(await views())&&(await state()).n===15,'two quick presses',{views:await views(),...await state()});
  // A pending turn belongs to the old reader session.
  delays.set('32',new Promise(r=>release=r));
  await open(31);await click('next');await open(45);
  await page.waitForSelector('.mp-companion[data-p="46"]');
  release();delays.delete('32');await settle(600);
  check((await state()).n===45,'jump cancels pending turn',await state());
  delays.set('36',new Promise(r=>release=r));
  await page.evaluate(()=>localStorage['wird-khatma']=JSON.stringify({d0:Math.floor(Date.now()/864e5)-1,days:30,sp:1,pos:34,count:0}));
  await open(35);await click('next');release();delays.delete('36');
  await page.waitForSelector('.mp-page[data-p="37"]');
  check(await page.evaluate(()=>JSON.parse(localStorage['wird-khatma']).pos===35),'late companion gets no credit',await state());
  // Last spread: 604 loads late, the button waits and then stays disabled.
  delays.set('604',new Promise(r=>release=r));
  await open(603);await watch();await click('next');await settle(300);release();delays.delete('604');
  await page.waitForSelector('.mp-companion[data-p="604"]');await settle(300);
  check((await state()).n===603&&await page.evaluate(()=>document.querySelector('.mp [data-m="next"]').disabled),'end of Quran',{views:await views(),...await state()});
  // A companion that fails falls back to single pages without losing the turn.
  failing.add('61');
  await open(60);await settle(800);
  check(await page.evaluate(()=>!document.querySelector('.mp-companion')&&!document.querySelector('.mp').classList.contains('mp-spread')),'failed companion falls back',await state());
  failing.delete('61');
  await click('next');await page.waitForSelector('.mp-page[data-p="61"]:not(.mp-out)');
  check((await state()).n===61,'turn after failed companion',await state());
  // Khatma progress follows the pages actually shown, two at a time in a spread.
  const khatmaPos=()=>page.evaluate(()=>JSON.parse(localStorage['wird-khatma']).pos);
  await page.evaluate(()=>{localStorage['wird-khatma']=JSON.stringify({d0:Math.floor(Date.now()/864e5)-1,days:30,sp:1,pos:0,count:0})});
  await open(1);await page.waitForSelector('.mp-companion[data-p="2"]');
  check(await khatmaPos()===0,'opening counts nothing',{pos:await khatmaPos()});
  await click('next');await page.waitForSelector('.mp-companion[data-p="4"]');
  check(await khatmaPos()===2,'spread turn counts 1 and 2',{pos:await khatmaPos()});
  await click('next');await page.waitForSelector('.mp-companion[data-p="6"]');
  check(await khatmaPos()===4,'second spread turn counts 3 and 4',{pos:await khatmaPos()});
  await click('prev');await page.waitForSelector('.mp-companion[data-p="4"]');await click('next');await page.waitForSelector('.mp-companion[data-p="6"]');
  check(await khatmaPos()===4,'going back never duplicates',{pos:await khatmaPos()});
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
  s=await state();
  check(s.zoom==='2'&&s.n===1&&s.scroll===0&&s.room>0&&s.out===0,'pinch zoom scrolls vertically only',s);
  // التقليب بالسحب من الجنب شغّال والصفحة مكبّرة، والتكبير بيفضل ويرجع لأول الصفحة
  await page.evaluate(()=>document.querySelector('.mp-stage').scrollTo(0,200));
  await gesture([10],[155]);
  await page.waitForSelector('.mp-page[data-p="2"]:not(.mp-out)');
  s=await state();
  check(s.n===2&&s.zoom==='2'&&s.top===0&&s.fs>0,'swipe turns the page while zoomed',s);
  await gesture([50,250],[100,200]);
  await gesture([10],[155]);
  await page.waitForSelector('.mp-page[data-p="3"]:not(.mp-out)');
  check((await state()).n===3,'one edge swipe',await state());
  await page.setViewportSize({width:844,height:390});
  await open(3);await verify(3);
 }
 for(let n=10;n<=25;n++)await open(n);
 await open(1);await verify(1);
 const resident=await page.evaluate(()=>[...document.fonts].filter(f=>f.family.startsWith('qcf')).length);
 check(resident<=12,'font retention',{resident});
 // موبايل بالعرض: نفس الـ١٥ سطر بعرض الشاشة وتمرير رأسي، والرجوع للطول زي ما كان
 if(native){
  const size={width:390,height:844};await page.setViewportSize(size);await open(50);const upright=await state();
  await page.setViewportSize({width:720,height:330});await page.waitForFunction(()=>document.querySelector('.mp.mp-land .mp-tall'));
  s=await state();
  check(s.rows===15&&s.wrap===0&&s.out===0&&s.scroll===0&&s.fs>30&&s.room>500,'landscape fits the width',s);
  check(await page.evaluate(()=>{const stage=document.querySelector('.mp-stage'),end=document.querySelector('.mp-num');stage.scrollTop=1e5;return end.getBoundingClientRect().bottom<=stage.getBoundingClientRect().bottom+1}),'landscape reaches the last line',s);
  await click('next');await page.waitForFunction(()=>document.querySelector('.mp-page:not(.mp-out)')?.dataset.p==='51');
  s=await state();check(s.top===0&&s.n===51&&s.fs>30,'landscape next page starts at the top',s);
  await click('prev');await page.waitForFunction(()=>document.querySelector('.mp-page:not(.mp-out)')?.dataset.p==='50');
  await page.setViewportSize(size);await page.waitForFunction(()=>!document.querySelector('.mp-land'));
  s=await state();check(Math.abs(s.fs/upright.fs-1)<.02&&s.room===0,'portrait restored after rotation',{...s,before:upright.fs});
 }
 console.log(mode,issues.filter(x=>x.startsWith(mode)));
 await page.close();
}
try{await run(true);await run(false);assert.deepEqual(issues,[])}finally{await browser.close()}

import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {build} from "../web/build.mjs";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const files=build();
const browser=await chromium.launch({executablePath:process.env.PW_CHROME,args:["--mute-audio"]});
try{
 const page=await browser.newPage({viewport:{width:320,height:520},hasTouch:true,isMobile:true,serviceWorkers:"block"});
 page.setDefaultTimeout(10000);
 await page.route("**/*",route=>{
  const url=new URL(route.request().url());
  const f=files[url.pathname.slice(1)||"index.html"];
  if(route.request().resourceType()==="media"&&!f){
   // Use a local fixture instead of requiring a live radio stream or reciter CDN.
   const data=Buffer.from(files["dhikr/75.mp3"][1],"base64");
   const range=/^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range||"");
   const headers={"Accept-Ranges":"bytes"};
   if(!range)return route.fulfill({contentType:"audio/mpeg",headers,body:data});
   const start=Number(range[1]),end=Math.min(data.length-1,Number(range[2]||data.length-1));
   if(start>end)return route.fulfill({status:416,headers:{"Content-Range":"bytes */"+data.length}});
   headers["Content-Range"]="bytes "+start+"-"+end+"/"+data.length;
   return route.fulfill({status:206,contentType:"audio/mpeg",headers,body:data.subarray(start,end+1)});
  }
  return f?route.fulfill({contentType:f[0],body:f[2]?Buffer.from(f[1],"base64"):f[1]}):route.abort();
 });
 await page.addInitScript(()=>{
  localStorage.setItem("wird-setup-done","1");
  localStorage.setItem("wird-onboarded","1");
  const Native=Audio;
  window.players=[];
  window.Audio=function(...args){const a=new Native(...args);players.push(a);return a};
 });
 await page.goto("http://localhost:8795/");
 // On compact screens a layout pass moves playback from the toolbar to the footer.
 const tapListen=async()=>{
  await page.waitForFunction(()=>{
   const f=document.querySelector("#focus");
   return !f.hidden && f._h0>0 && f.querySelectorAll("[data-a=audio]:not([hidden])").length===2;
  });
  await page.evaluate(async()=>{
   const f=document.querySelector("#focus");
   await Promise.allSettled(f.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished));
  });
  await page.locator("#focus [data-a=audio]:visible").tap();
 };
 // The shell tracks reader overlays in history asynchronously.
 const close=async()=>{
  await page.waitForFunction(()=>history.state?.ov);
  await page.evaluate(()=>closeFocus());
  await page.waitForFunction(()=>!history.state?.ov);
 };
 const open=async()=>{
  await page.evaluate(()=>{
   openFocus("prayer");
   F.i=F.list.findIndex(t=>t.id===44);
   renderFocus();
  });
  await page.waitForFunction(()=>history.state?.ov);
 };
 await open();
 await page.evaluate(()=>{progress[44]=32;renderFocus()});
 await tapListen();
 await page.waitForFunction(()=>F.list[F.i].id===45);
 assert.equal(await page.evaluate(()=>progress[44]),33);
 await close();
 await page.waitForFunction(()=>progress[45]>=1);
 await page.locator(".rd-bar .rd-bo").tap();
 assert.equal(await page.evaluate(()=>F.list[F.i].id),45);
 await close();
 await page.evaluate(()=>{__goTab("mushaf")});
 const only=async fragment=>{
  await page.waitForFunction(key=>{
   const active=players.filter(a=>!a.paused);
   return active.length===1&&active[0].src.includes(key);
  },fragment);
 };
 await only("/dhikr/");
 await page.evaluate(()=>document.querySelector("[data-listen]").click());
 await only("mp3quran");
 const panel=page.locator(".rd-player");
 await page.locator(".rd-bt").tap();
 await panel.locator("[data-toggle]").tap();
 assert.equal(await page.evaluate(()=>players.every(a=>a.paused)),true);
 await panel.locator("[data-toggle]").tap();
 await only("mp3quran");
 await panel.locator("[data-speed]").selectOption("1.25");
 assert.equal(await page.evaluate(()=>players.find(a=>!a.paused).playbackRate),1.25);
 await panel.locator("[data-next]").tap();
 await only("/002.mp3");
 await panel.locator("[data-prev]").tap();
 await only("/001.mp3");
 const seek=panel.locator("[data-seek]");
 // Resolve the live control and wait for layout stability after changing tracks.
 await seek.tap({trial:true});
 const position=await seek.evaluate(el=>({x:el.clientWidth*0.35,y:el.clientHeight/2}));
 await seek.tap({position});
 await page.waitForFunction(()=>{
  const a=players.find(t=>!t.paused);
  const fraction=a.currentTime/a.duration;
  const bars=document.querySelectorAll(".rp-wave i");
  const lit=document.querySelectorAll(".rp-wave i.rp-elapsed");
  return fraction>0.29&&fraction<0.42&&Math.abs(lit.length/bars.length-fraction)<0.04;
 });
 await page.waitForFunction(()=>document.querySelector(".rd-player img").naturalWidth>0);
 await page.waitForFunction(()=>[...document.querySelectorAll(".rp-voices img")].every(img=>img.naturalWidth>0));
 assert.equal(await panel.evaluate(p=>p.scrollWidth<=p.clientWidth),true);
 if(process.env.WIRD_SHOTS){
  await page.setViewportSize({width:390,height:844});
  for(const dark of [true,false]){
   await page.evaluate(value=>document.documentElement.classList.toggle("dark",value),dark);
   await page.waitForTimeout(300);
   await page.screenshot({path:process.env.WIRD_SHOTS+"/player-"+dark+".png"});
  }
  await page.setViewportSize({width:320,height:520});
 }
 await panel.locator('[data-pane="chapters"]').tap();
 assert.equal(await panel.locator(".rp-chapters button:visible").count(),114);
 await panel.locator(".rp-chapters button").nth(1).tap();
 await only("/002.mp3");
 await panel.locator("[data-prev]").tap();
 await only("/001.mp3");
 await panel.locator('[data-pane="settings"]').tap();
 await panel.locator("[data-cycle]").tap();
 assert.equal(await panel.locator("[data-repeat]").getAttribute("aria-pressed"),"true");
 await panel.locator("[data-cycle]").tap();
 await panel.locator('[data-pane="controls"]').tap();
 assert.equal(await panel.locator(".rp-voices button").count(),4);
 await panel.locator(".rp-voices button").nth(1).tap();
 await only("/mahmoud-husary/r1/001.mp3");
 await panel.locator(".rp-queue button").nth(1).tap();
 await only("/mahmoud-husary/r1/003.mp3");
 await panel.locator("[data-repeat]").tap();
 await page.evaluate(()=>players.find(a=>!a.paused).dispatchEvent(new Event("ended")));
 await only("/mahmoud-husary/r1/003.mp3");
 await panel.locator("[data-repeat]").tap();
 await panel.locator("[data-follow]").tap();
 await page.evaluate(()=>players.find(a=>!a.paused).dispatchEvent(new Event("ended")));
 await only("/mahmoud-husary/r1/004.mp3");
 await panel.locator("[data-down]").tap();
 await page.setViewportSize({width:1280,height:800});
 const sidebar=page.locator(".sb-glass:visible");
 await sidebar.waitFor();
 for(let i=0;i<2;i++){
  await sidebar.locator("[data-tog]").first().click();
  await page.waitForTimeout(350);
  const bar=await page.locator(".rd-bar").boundingBox();
  assert.ok(bar.x+bar.width<=(await sidebar.boundingBox()).x,"sidebar overlaps audio controls");
  await page.locator(".rd-bp").click({trial:true});
 }
 await page.locator(".rd-bp").click();
 assert.equal(await page.evaluate(()=>players.every(a=>a.paused)),true);
 await page.setViewportSize({width:320,height:520});
 await open();
 await tapListen();
 await only("/dhikr/");
 await close();
 await page.evaluate(()=>__openRadio());
 const hero=page.locator(".rd-hero");
 assert.equal(await hero.getAttribute("data-state"),"idle");
 await hero.locator(".rd-main").tap();
 await only("makkah");
 await hero.locator("[data-open-player]").tap();
 assert.equal(await panel.locator("[data-seek]").isVisible(),false);
 assert.equal(await panel.locator(".rp-wave .rp-elapsed").count(),0);
 assert.equal(await panel.locator(".rp-voices img:visible").count(),0);
 await page.waitForFunction(()=>[".rd-card .rd-fl img",".rp-picks img"].every(sel=>{
  const images=[...document.querySelectorAll(sel)];
  return images.length===(sel.includes("rd-card")?25:28)&&images.every(img=>img.naturalWidth>0&&/^\/(landing\/|art\/(qari-|radio-))/.test(new URL(img.src).pathname));
 }));
 assert.equal(await panel.locator(".rp-info img").getAttribute("src"),"/landing/pilgrimage.webp");
 await panel.locator("[data-next]").tap();
 await only("cairo");
 await page.waitForFunction(()=>localStorage.getItem("wird-radio-last")==="cairo");
 assert.equal(await hero.getAttribute("data-station"),"cairo");
 assert.equal(await hero.locator(".rd-logo").getAttribute("src"),"/art/radio-logo-cairo.webp");
 const liveColor=await hero.locator(".rd-badge").evaluate(b=>getComputedStyle(b).backgroundColor);
 const [red,green,blue]=liveColor.match(/\d+/g).map(Number);
 assert.ok(red>green*2&&red>blue*2,"Live badge must be red");
 assert.equal(await page.locator(".rd-thumb").getAttribute("src"),"/art/radio-logo-cairo.webp");
 await panel.locator("[data-star]").tap();
 assert.equal(await panel.locator("[data-star]").getAttribute("aria-pressed"),"true");
 await panel.locator("[data-timer]").selectOption("15");
 assert.match(await panel.locator(".rp-info p").innerText(),/يتوقف/);
 await panel.locator("[data-timer]").selectOption("0");
 await panel.locator("[data-prev]").tap();
 await only("makkah");
 assert.equal(await panel.evaluate(p=>p.scrollWidth<=p.clientWidth),true);
 if(process.env.WIRD_SHOTS){
  await page.setViewportSize({width:390,height:844});
  for(const dark of [false,true]){
   await page.evaluate(value=>document.documentElement.classList.toggle("dark",value),dark);
   await page.waitForTimeout(350);
   await page.screenshot({path:process.env.WIRD_SHOTS+"/stations-"+dark+".png"});
  }
  await page.setViewportSize({width:320,height:520});
 }
 await panel.locator("[data-down]").tap();
 await hero.locator(".rd-main").tap();
 assert.equal(await hero.getAttribute("data-state"),"idle");
 assert.equal(await hero.getAttribute("data-station"),"makkah");
 assert.equal(await hero.locator(".rd-status").innerText(),"آخر استماع");
 assert.notEqual(await hero.locator(".rd-badge").evaluate(b=>getComputedStyle(b).backgroundColor),liveColor);
 await page.locator('.rd-filters [data-cat=readers]').tap();
 assert.equal(await page.locator('.rd-card[data-id=basit] [data-listen]').count(),2);
 await page.locator('[data-fav=basitm]').tap();
 await page.locator('.rd-filters [data-cat=saved]').tap();
 assert.ok(await page.locator('[data-listen=basitm]').isVisible());
 assert.ok(await page.locator('[data-listen=basit]').isHidden());
 await page.locator('[data-fav=basitm]').tap();
 await page.locator('.rd-filters [data-cat=all]').tap();
 const find=page.locator(".rd-find");
 await find.fill("القاهره");
 assert.equal(await page.locator(".rd-card:visible:not([data-id=cairo])").count(),0);
 assert.ok(await page.locator(".rd-card:visible").count());
 await find.fill("ناصر القطامي");
 assert.equal(await page.locator(".rd-card:visible").getAttribute("data-id"),"qatami");
 for(const name of ["احمد طالب حميد","إمام المسجد النبوي"]){
  await find.fill(name);
  assert.equal(await page.locator(".rd-card:visible").getAttribute("data-id"),"binhameed");
 }
 await find.fill("الرقية");
 assert.equal(await page.locator(".rd-card:visible").getAttribute("data-id"),"ruqya");
 await find.fill("");
 await hero.locator(".rd-main").tap();
 await only("makkah");
 await open();
 await tapListen();
 await only("/dhikr/");
 await close();
 await page.locator(".rd-bar .rd-bp").tap();
 assert.equal(await page.evaluate(()=>players.every(a=>a.paused)),true);
 // Exercise the end of a short queue with a missing middle recording.
 await page.evaluate(()=>{
  openFocus("all");
  F.list=[44,12,45].map(id=>F.list.find(t=>t.id===id));
  F.i=0;
  progress[44]=progress[45]=32;
  renderFocus();
 });
 await tapListen();
 await page.waitForFunction(()=>progress[45]===33);
 assert.deepEqual(await page.evaluate(()=>[progress[44],progress[12]||0,players.every(a=>a.paused)]),[33,0,true]);
 console.log("Continuous dhikr, reopen, Quran, radio and shared stop passed");
}finally{await browser.close()}

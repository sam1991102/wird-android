/* One recording per completed recitation. Keep playback tied to this reader. */
(function(){
 const bar=document.getElementById("fActs"), reader=document.getElementById("focus");
 if(!bar||!reader)return;
 const btn=document.createElement("button");
 btn.type="button";
 btn.dataset.a="audio";
 btn.hidden=true;
 btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg><span></span>';
 bar.prepend(btn);
 // Compact readers collapse the action bar. Keep playback reachable beside the counter.
 const compact=btn.cloneNode(true);
 compact.className="icon-btn lg f-listen";
 reader.querySelector(".focus-bottom").prepend(compact);
 let map=null,active=null;
 function current(){
  if(reader.hidden||!document.getElementById("fDone").hidden||typeof F==="undefined")return null;
  return F?.list?.[F.i];
 }
 function file(t){return t&&map?.items?.[t.id]}
 function paint(){
  const t=current();
  if(active&&active.item!==t)stop();
  for(const button of [btn,compact]){
   button.hidden=!file(t);
   const on=!!active;
   button.classList.toggle("on",on);
   button.setAttribute("aria-pressed",String(on));
   button.querySelector("span").textContent=on?"إيقاف":"استماع";
   button.setAttribute("aria-label",on?"إيقاف الاستماع":"استماع");
   button.querySelector("path").setAttribute("d",on?"M6 6h12v12H6z":"M7 4v16l13-8z");
  }
 }
 function stop(){
  if(!active)return;
  const old=active;
  active=null;
  old.audio.pause();
  old.audio.removeAttribute("src");
  old.audio.load();
  paint();
 }
 function play(item){
  // The bundled URL is local to the WebView, not a native radio stream.
  const audio=new Audio(map.base+file(item));
  const session=active={item,audio};
  function fail(){
   if(active!==session)return;
   stop();
   window.toast?.("تعذّر تشغيل التسجيل، جرّب مرة أخرى");
  }
  function start(){
   try{audio.play().catch(fail)}catch(e){fail()}
  }
  audio.addEventListener("error",fail);
  audio.addEventListener("ended",()=>{
   if(active!==session)return;
   if(current()!==item||document.hidden)return stop();
   const before=progress[item.id]||0;
   if(before<item.repeat)focusTap();
   const after=progress[item.id]||0;
   if(active!==session)return;
   if(after<=before||after>=item.repeat||current()!==item)return stopIfCurrent();
   audio.currentTime=0;
   start();
  });
  function stopIfCurrent(){if(active===session)stop()}
  audio.addEventListener("pause",()=>{if(audio.paused&&!audio.ended)stopIfCurrent()});
  paint();
  start();
 }
 for(const button of [btn,compact])button.addEventListener("click",event=>{
  event.stopPropagation();
  if(active)return stop();
  const item=current();
  if(file(item))play(item);
 });
 // Stop before a manual count, reset or reader navigation.
 reader.addEventListener("click",e=>{
  if(!btn.contains(e.target)&&e.target.closest("#fRing,#fPrev,#fNext,[data-a=reset]"))stop();
 },true);
 const render=window.renderFocus,close=window.closeFocus;
 window.renderFocus=function(){const result=render.apply(this,arguments);paint();return result};
 window.closeFocus=function(){stop();return close.apply(this,arguments)};
 window.addEventListener("pagehide",stop);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
 fetch("/dhikr-audio.json").then(r=>r.ok?r.json():null).then(data=>{
  if(!data?.items)return;
  map=data;
  btn.title=compact.title=map.credit;
  paint();
 }).catch(()=>{btn.hidden=true});
})();

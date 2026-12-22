/* The queue keeps its own position when the reader is closed. */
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
 const hub=window.__wAudioFocus;
 let nativeAssets=false;
 if(window.__BgAudio){
  const media=window.Capacitor?.Plugins?.WirdMedia;
  media?.dhikrAssets?.().then(()=>{nativeAssets=true}).catch(()=>{});
 }
 function visible(s){return current()&&F===s.reader}
 function paint(){
  const t=current(),s=active;
  for(const button of [btn,compact]){
   button.hidden=!file(t);
   const on=!!s&&!!visible(s)&&s.index===F.i;
   button.classList.toggle("on",on);
   button.setAttribute("aria-pressed",String(on));
   button.querySelector("span").textContent=on?"إيقاف":"استماع";
   button.setAttribute("aria-label",on?"إيقاف الاستماع":"استماع");
   button.querySelector("path").setAttribute("d",on?"M6 6h12v12H6z":"M7 4v16l13-8z");
  }
  if(!s)return;
  const title=catName(s.reader.cat);
  const adjacent=step=>{
   let i=s.index+step;
   while(i>=0&&i<s.reader.list.length&&!file(s.reader.list[i]))i+=step;
   return i>=0&&i<s.reader.list.length?()=>{if(active===s)track(s,i)}:null;
  };
  hub.present(s.audio,title,"ذكر "+__ar(s.index+1)+" من "+__ar(s.reader.list.length)+" · "+map.credit,
   visible(s)?null:()=>{if(active!==s)return;openFocus(s.reader.cat);F=s.reader;F.i=s.index;renderFocus()},true,{portrait:"/art/settings-dhikr.webp",prev:adjacent(-1),next:adjacent(1)});
 }
 function stop(){
  const s=active;
  if(!s)return;
  active=null;
  hub.release(s.audio);
  s.audio.pause();
  s.audio.removeAttribute("src");
  s.audio.load();
  paint();
 }
 function track(s,index){
  const list=s.reader.list;
  while(index<list.length&&!file(list[index]))index++;
  if(index>=list.length){
   if(visible(s))renderFocus();
   const done=visible(s)&&catDone(s.reader.cat);
   stop();
   if(done)showFocusDone();
   else window.toast?.("انتهت التسجيلات المتاحة");
   return;
  }
  s.index=index;
  const item=list[index];
  s.left=Math.max(1,item.repeat-(progress[item.id]||0));
  if(visible(s)&&F.i!==index){F.i=index;renderFocus()}
  const src=(s.native?"asset:///public":"")+map.base+file(item);
  if(s.src!==src){s.src=src;s.audio.src=src}
  else s.audio.currentTime=0;
  start(s);
 }
 function start(s){
  paint();
  const turn=++s.turn;
  s.audio.play().catch(()=>{if(active===s&&turn===s.turn)fail(s)});
 }
 function fail(s){
  if(active!==s)return;
  stop();
  window.toast?.("تعذّر تشغيل التسجيل، جرّب مرة أخرى");
 }
 function play(){
  const audio=nativeAssets?new window.__BgAudio():new Audio();
  const s={reader:F,index:F.i,audio,native:nativeAssets,turn:0};
  hub.claim(audio,stop);
  active=s;
  audio.addEventListener("error",()=>fail(s));
  audio.addEventListener("superseded",()=>{if(active===s)stop()});
  audio.addEventListener("ended",()=>{
   if(active!==s)return;
   const item=s.reader.list[s.index];
   if((progress[item.id]||0)<item.repeat)countOne(item.id);
   if(--s.left>0){if(visible(s))renderFocus();audio.currentTime=0;start(s)}
   else track(s,s.index+1);
  });
  if(F.list.slice(F.i).some(t=>!file(t)))window.toast?.("التشغيل يشمل الأذكار المسجّلة فقط");
  track(s,F.i);
 }
 for(const button of [btn,compact])button.addEventListener("click",event=>{
  event.stopPropagation();
  if(active&&visible(active)&&active.index===F.i)return stop();
  if(file(current()))play();
 });
 window.__wListeningManual=()=>{if(active&&visible(active))stop()};
 reader.addEventListener("click",e=>{
  if(active&&visible(active)&&e.target.closest("[data-a=reset]"))stop();
 },true);
 const render=window.renderFocus,close=window.closeFocus;
 window.renderFocus=function(){
  const result=render.apply(this,arguments);
  if(active&&visible(active)&&active.index!==F.i){
   stop();
   if(file(current()))play();
  }else paint();
  return result;
 };
 window.closeFocus=function(){const result=close.apply(this,arguments);paint();return result};
 window.addEventListener("pagehide",stop);
 fetch("/dhikr-audio.json").then(r=>r.ok?r.json():null).then(data=>{
  if(!data?.items)return;
  map=data;
  btn.title=compact.title=map.credit;
  paint();
 }).catch(()=>{btn.hidden=true});
})();

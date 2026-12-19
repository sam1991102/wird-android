/* تشغيل في الخلفية داخل تطبيق أندرويد: كائن بنفس واجهة Audio يشغّل الصوت من خدمة أندرويد (WirdMedia)
   فيستمر مع قفل الشاشة والخروج من التطبيق، وله إشعار تحكم. على الويب لا يُعرَّف ويُستخدم Audio العادي. */
(function(){"use strict";
// Web and native playback share focus, including a word preview over a recitation.
let focus=null,bar,panel;
function controls(){
 if(!panel||!focus)return;
 const {player,options}=focus;
 const toggle=panel.querySelector("[data-toggle]");
 toggle.hidden=!options;
 toggle.textContent=player.paused?"استئناف":"إيقاف مؤقت";
 const seek=panel.querySelector("[data-seek]");
 seek.hidden=!options||!Number.isFinite(player.duration)||player.duration<=0;
 const timing=panel.querySelector(".rd-time");
 timing.hidden=seek.hidden;
 const speed=panel.querySelector("[data-speed]");
 speed.hidden=!options||!("playbackRate" in player);
 if(!speed.hidden)speed.value=String(player.playbackRate);
 if(!seek.hidden){
  const stamp=t=>__ar(Math.floor(t/60))+":"+__ar(String(Math.floor(t%60)).padStart(2,"0"));
  timing.textContent="\u202D"+stamp(player.currentTime)+" / "+stamp(player.duration)+"\u202C";
  seek.max=player.duration;
  seek.value=player.currentTime;
  seek.setAttribute("aria-valuetext",__ar(Math.floor(player.currentTime))+" ثانية");
 }
}
function expand(){
 if(!focus?.open)return;
 if(!panel){
  panel=document.createElement("dialog");
  panel.className="rd-player";
  panel.setAttribute("aria-label","المشغّل الصوتي");
  panel.innerHTML='<button data-down aria-label="تصغير المشغّل">⌄</button><img alt="" hidden><h2></h2><p></p><input type="range" data-seek aria-label="موضع الاستماع" min="0" step="any" dir="ltr" hidden><span class="rd-time" dir="ltr" hidden></span><select dir="ltr" data-speed aria-label="سرعة التشغيل" hidden><option value="0.75">٠٫٧٥×</option><option value="1">١×</option><option value="1.25">١٫٢٥×</option><option value="1.5">١٫٥×</option><option value="2">٢×</option></select><div><button data-prev>السابقة</button><button data-toggle></button><button data-next>التالية</button></div><button data-source>فتح المصدر</button><button data-stop>إنهاء التشغيل</button>';
  document.body.append(panel);
  panel.querySelector("[data-down]").onclick=()=>panel.close();
  panel.querySelector("[data-stop]").onclick=()=>focus?.stop();
  panel.querySelector("[data-source]").onclick=()=>{panel.close();focus?.open?.()};
  panel.querySelector("[data-toggle]").onclick=()=>{
   const session=focus;
   if(!session?.options)return;
   if(!session.player.paused)session.player.pause();
   else session.player.play().catch(()=>{if(focus===session)window.toast?.("تعذّر استئناف التشغيل")});
   controls();
  };
  panel.querySelector("[data-speed]").onchange=e=>{if(focus?.options)focus.player.playbackRate=Number(e.target.value)};
  panel.querySelector("[data-seek]").oninput=e=>{if(focus?.options)focus.player.currentTime=Number(e.target.value)};
 }
 const {metadata,options}=focus;
 panel.querySelector("h2").textContent=metadata.title;
 panel.querySelector("p").textContent=metadata.artist;
 const img=panel.querySelector("img");
 img.hidden=!options?.portrait;
 if(!img.hidden)img.src=options.portrait;
 for(const key of ["prev","next"]){
  const button=panel.querySelector("[data-"+key+"]");
  button.hidden=!options?.[key];
  button.onclick=options?.[key]||null;
 }
 controls();
 if(!panel.open)panel.showModal();
}
const events=["playing","pause","timeupdate","durationchange"];
function detach(){
 if(focus?.options)for(const event of events)focus.player.removeEventListener(event,controls);
}
function clear(){
 if(panel?.open)panel.close();
 if(bar)bar.hidden=true;
 try{
  const m=navigator.mediaSession;
  if(m){m.metadata=null;for(const action of ["play","pause","stop"])m.setActionHandler(action,null)}
 }catch(e){}
}
window.__wAudioFocus={
 claim(player,stop){
  if(focus?.player===player)return;
  const prior=focus;
  detach();
  focus={player,stop};
  prior?.stop();
  clear();
 },
 release(player){if(focus?.player===player){detach();focus=null;clear()}},
 present(player,title,detail,open,live=true,options=null){
  if(focus?.player!==player)return;
  if(options&&!focus.options)for(const event of events)player.addEventListener(event,controls);
  focus.options=options;
  focus.open=open;
  focus.metadata={title,artist:detail};
  if(panel?.open){if(open)expand();else panel.close()}
  if(!bar){
   bar=document.createElement("div");
   bar.className="rd-bar";
   bar.innerHTML='<button type="button" class="rd-bp" aria-label="إيقاف">■</button><button class="rd-bt" type="button" aria-label="توسيع المشغّل"><b></b><small></small></button><button type="button" class="rd-bo" aria-label="فتح مصدر الصوت"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>';
   bar.querySelector(".rd-bp").onclick=()=>focus?.stop();
   bar.querySelector(".rd-bt").onclick=expand;
   document.body.appendChild(bar);
  }
  bar.hidden=!open;
  bar.querySelector(".rd-bo").onclick=open;
  bar.querySelector("b").textContent=title;
  bar.querySelector("small").textContent=detail;
  bar.classList.toggle("live",live);
  try{
   const m=navigator.mediaSession;
   if(m){
    m.metadata=new MediaMetadata({title,artist:detail});
    m.setActionHandler("stop",()=>focus?.stop());
   }
  }catch(e){}
 }
};
var P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdMedia;
if(!window.__WIRD_NATIVE||!P)return;
// Native media has a single controller. Each source owns a unique session.
let seq=0,current=null,hooked=false;
function hook(){
 if(hooked)return;
 hooked=true;
 P.addListener("media",event=>{
  if(!current||!event||current._id!==event.owner)return;
  current._on(event.type);
 });
}
function release(player){
 player._dog(false);
 player._played="";
 player._live=false;
 player._id="";
 if(current===player)current=null;
 player._on("pause");
}
function meta(){if(focus?.player===current&&focus.metadata)return focus.metadata;var m=navigator.mediaSession&&navigator.mediaSession.metadata;return{title:(m&&m.title)||document.title.split("|")[0].trim()||"وِرد",artist:(m&&m.artist)||"وِرد"}}
function BgAudio(src){this._id="";this._src=src||"";this._played="";this._t=0;this._ended=false;this._ls={};
 this.paused=true;this.preload="auto";this.dataset={};this.volume=1;this.duration=NaN;hook()}
var B=BgAudio.prototype;
Object.defineProperty(B,"src",{get:function(){return this._src},set:function(v){const src=String(v||"");
 if(this._src!==src)this._t=0;
 this._src=src;
 if(!src&&current===this){release(this);P.stop().catch(()=>{})}}});
Object.defineProperty(B,"currentTime",{get:function(){return this._t},set:function(v){this._t=+v||0;if(current===this&&this._played===this._src&&this._played)P.seek({t:this._t}).catch(function(){})}});
Object.defineProperty(B,"ended",{get:function(){return this._ended}});
["playing","pause","waiting","ended","error","play"].forEach(function(n){var k="_h"+n;Object.defineProperty(B,"on"+n,{get:function(){return this[k]||null},set:function(f){this[k]=f}})});
B.addEventListener=function(n,f){(this._ls[n]=this._ls[n]||[]).push(f)};
B.removeEventListener=function(n,f){var l=this._ls[n];if(l){var i=l.indexOf(f);if(i>=0)l.splice(i,1)}};
B._fire=function(n){var ev={type:n,target:this,currentTarget:this},self=this;(this._ls[n]||[]).slice().forEach(function(f){try{f.call(self,ev)}catch(x){setTimeout(function(){throw x})}});var h=this["_h"+n];if(h)try{h.call(this,ev)}catch(x){setTimeout(function(){throw x})}};
B._dog=function(on){var self=this;clearTimeout(this._startupTimer);if(on)this._startupTimer=setTimeout(function(){if(current===self&&!self.paused&&!self._live){console.warn("[WirdMedia] timeout");self._on("error")}},25000)};
B._on=function(t){if(t!=="waiting")this._dog(false);if(t==="playing"){this._live=true;this.paused=false;this._ended=false;this._fire("playing")}
 else if(t==="pause"){if(this.paused)return;this.paused=true;this._fire("pause")}
 else if(t==="waiting")this._fire("waiting");
 else if(t==="ended"){this.paused=true;this._ended=true;this._fire("ended")}
 else if(t==="error"){this.paused=true;this._played="";this._live=false;if(current===this){current=null;P.stop().catch(()=>{})}this._fire("error")}};
B.play=async function(){
 const src=this._src;
 if(!src)throw Error("no src");
 const resume=current===this&&this._played===src;
 if(current&&current!==this){
  const old=current;
  release(old);
  old._fire("superseded");
 }
 current=this;
 if(!resume)this._id="a"+(++seq);
 const owner=this._id;
 if(!resume)this._played="";
 this._ended=false;
 this.paused=false;
 this._live=false;
 this._dog(true);
 this._fire("play");
 try{
  // Allow synchronous MediaSession metadata updates before invoking the bridge.
  await Promise.resolve();
  if(current!==this||owner!==this._id||this.paused||src!==this._src)return;
  if(resume)await P.resume();
  else{
   this._played=src;
   await P.play({...meta(),src,owner});
   if(current===this&&this._id===owner&&this._t>0)await P.seek({t:this._t});
  }
 }catch(error){
  if(current!==this||owner!==this._id)return;
  release(this);
  throw error;
 }
};
B.pause=function(){
 this._dog(false);
 if(current!==this||this.paused)return;
 this.paused=true;
 P.pause().catch(()=>{});
 this._fire("pause");
};
B.load=function(){};
B.removeAttribute=function(n){if(n==="src")this.src=""};B.setAttribute=function(n,v){if(n==="src")this.src=v};B.getAttribute=function(n){return n==="src"?this._src||null:null};
B.canPlayType=function(){return"maybe"};
window.__BgAudio=BgAudio;
/* إيقاف من خارج المشغلات (زر الإيقاف العام) */
window.__bgAudioStop=function(){P.stop().catch(function(){});if(current){const old=current;release(old);old._fire("superseded")}};
})();

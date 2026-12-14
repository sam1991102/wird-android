
/*radio*/(function(){
var ST=[
 {id:"makkah",native:"https://stream.radiojar.com/4wqre23fytzuv",name:"إذاعة القرآن الكريم — مكة المكرمة",sub:"بث مباشر من مكة المكرمة",flag:"🕋",g:0,u:["/api/radio/makkah","https://edge.mixlr.com/channel/rwumx"]},
 {id:"cairo",native:"https://stream.radiojar.com/8s5u5tpdtwzuv",nativeFallback:["https://stream.radiojar.com/8s5u5tpdtwzuv","https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eCxOS4PStqG9DuEjAr2ZjZQtvS3d4y9r0cvRhvS17SGN/a_7a4vuubc6mo8.m3u8","/api/radio/cairo","https://stream.zeno.fm/tv0x28xvyc9uv"],name:"إذاعة القرآن الكريم من القاهرة",sub:"مصر — بث مباشر",flag:"🇪🇬",g:0,u:["/api/radio/cairo"]},
 {id:"saudi",name:"إذاعة القرآن الكريم السعودية",sub:"هيئة الإذاعة والتلفزيون · الرياض",flag:"🇸🇦",g:0,u:["https://stream.radiojar.com/0tpy1h0kxtzuv"]},
 {id:"minsh",name:"محمد صديق المنشاوي",sub:"مرتّل",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/mohammed_siddiq_alminshawi"]},
 {id:"minshm",name:"محمد صديق المنشاوي",sub:"مجوّد",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/mohammed_siddiq_alminshawi_mojawwad"]},
 {id:"husr",name:"محمود خليل الحصري",sub:"مرتّل",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/mahmoud_khalil_alhussary"]},
 {id:"husrm",name:"محمود خليل الحصري",sub:"مجوّد",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/mahmoud_khalil_alhussary_mojawwad"]},
 {id:"basit",name:"عبد الباسط عبد الصمد",sub:"مرتّل",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/abdulbasit_abdulsamad"]},
 {id:"basitm",name:"عبد الباسط عبد الصمد",sub:"مجوّد",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad"]},
 {id:"afasy",name:"مشاري العفاسي",sub:"مرتّل",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/mishary_alafasi"]},
 {id:"sudais",name:"عبد الرحمن السديس",sub:"إمام الحرم المكي",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/abdulrahman_alsudaes"]},
 {id:"shuraim",name:"سعود الشريم",sub:"إمام الحرم المكي",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/saud_alshuraim"]},
 {id:"maher",name:"ماهر المعيقلي",sub:"إمام الحرم المكي",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/maher"]},
 {id:"huthq",name:"علي الحذيفي",sub:"رواية قالون عن نافع",flag:"🎙️",g:1,u:["https://backup.qurango.net/radio/ali_alhuthaifi_qalon"]},
 {id:"tarateel",name:"تراتيل قصيرة متميزة",sub:"تلاوات متنوعة هادئة",flag:"🌙",g:1,u:["https://backup.qurango.net/radio/tarateel"]},
 {id:"mukh",name:"المختصر في السيرة النبوية",sub:"سيرة",flag:"📜",g:2,u:["https://backup.qurango.net/radio/almukhtasar_fi_alsiyra"]},
 {id:"zilal",name:"في ظلال السيرة النبوية",sub:"٤٠٠ حلقة",flag:"📜",g:2,u:["https://backup.qurango.net/radio/fi_zilal_alsiyra"]},
 {id:"sahaba",name:"صور من حياة الصحابة والتابعين",sub:"قصص",flag:"📜",g:2,u:["https://backup.qurango.net/radio/sahabah"]}];
// Media3 can follow RadioJar directly; keep the site endpoint as an Android fallback.
if(window.__BgAudio)ST.forEach(function(station){if(station.native)station.u.unshift(station.native)});
var GN=["بث مباشر","القرّاء","السيرة والقصص"];
var FK="wird-radio-fav";function favs(){try{return JSON.parse(localStorage.getItem(FK)||"[]")}catch(e){return[]}}function togFav(id){var f=favs(),i=f.indexOf(id);i<0?f.push(id):f.splice(i,1);try{localStorage.setItem(FK,JSON.stringify(f))}catch(e){}}
var A=null,cur=null,ui=0,tries=0,retryT=0,sleepT=null,sleepAt=0,state="idle";
function sources(s){return window.__BgAudio&&s.nativeFallback?s.nativeFallback:s.u}
function st(id){return ST.filter(function(s){return s.id===id})[0]}
function toastx(m){try{toast(m)}catch(e){}}
function play(id){var s=st(id);if(!s)return;if(cur===id&&A&&!A.paused){stop();return}
 stopAudio();cur=id;ui=0;tries=0;start();}
function start(){var s=st(cur);if(!A){A=new (window.__BgAudio||Audio)();A.addEventListener("playing",function(){state="live";tries=0;clearTimeout(A._w);render()});A.addEventListener("waiting",function(){if(state!=="live")return;state="buf";render();clearTimeout(A._w);A._w=setTimeout(function(){if(state==="buf")retry()},20000)});A.addEventListener("error",retry);A.addEventListener("superseded",stop);A.preload="auto"}
 window.__wAudioFocus.claim(A,stop);
 state="load";render();var source=sources(s)[ui],url=new URL(source,location.origin);if(source.indexOf("/api/")===0)url.searchParams.set("t",String(Date.now()));A.src=url.href;A.play().catch(function(){if(A.src===url.href)retry()});
 if("mediaSession" in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:s.name,artist:"وِرد — بث مباشر",artwork:[{src:"/icon-512.png",sizes:"512x512",type:"image/png"}]});navigator.mediaSession.setActionHandler("pause",stop);navigator.mediaSession.setActionHandler("stop",stop);navigator.mediaSession.setActionHandler("play",function(){start()})}catch(e){}}
function retry(){if(state==="idle"||!cur||retryT)return;var id=cur,s=st(id),list=sources(s),max=window.__BgAudio&&s.nativeFallback?list.length:7;tries++;if(tries>=max){state="err";render();toastx("تعذّر الاتصال بالبث، حاول لاحقًا");return}ui=(ui+1)%list.length;retryT=setTimeout(function(){retryT=0;if(state!=="idle"&&cur===id)start()},1500)}
function stopAudio(){clearTimeout(retryT);retryT=0;if(A){clearTimeout(A._w);try{A.pause();A.removeAttribute("src");A.load()}catch(e){}}}
function stop(){window.__wAudioFocus.release(A);stopAudio();state="idle";cur=null;setSleep(0);render()}
function setSleep(m){clearTimeout(sleepT);sleepAt=0;if(m>0){sleepAt=Date.now()+m*60000;sleepT=setTimeout(function(){stop();toastx("توقفت الإذاعة (مؤقت النوم)")},m*60000)}render()}
var AR=__ar;
/* شريط التشغيل المصغّر */
var bar=document.createElement("div");bar.className="rd-bar";bar.hidden=true;bar.innerHTML='<button type="button" class="rd-bp" aria-label="إيقاف">■</button><div class="rd-bt"><b></b><small></small></div><button type="button" class="rd-bo" aria-label="فتح الإذاعة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>';
bar.querySelector(".rd-bp").onclick=stop;bar.querySelector(".rd-bo").onclick=function(){openPage()};
function mountBar(){if(!bar.isConnected&&document.body)document.body.appendChild(bar)}
var page=null;
function render(){mountBar();var lbl=function(){return state==="live"?"مباشر":state==="buf"?"جارٍ التحميل…":state==="err"?"تعذّر الاتصال":"جارٍ الاتصال…"};bar.hidden=!cur;if(cur){var s=st(cur);bar.querySelector("b").textContent=s.name;bar.querySelector("small").textContent=lbl()+(sleepAt?" · يتوقف بعد "+AR(Math.max(1,Math.round((sleepAt-Date.now())/60000)))+" د":"");bar.classList.toggle("live",state==="live")}
 if(page&&page.isConnected){page.querySelectorAll(".rd-card").forEach(function(c){var on=c.dataset.id===cur;c.classList.toggle("on",on);c.querySelector(".rd-st").textContent=on?lbl():"";c.classList.toggle("live",on&&state==="live")});
  page.querySelectorAll("[data-sl]").forEach(function(b){var m=+b.dataset.sl;b.setAttribute("aria-checked",m===0?!sleepAt:Math.abs((sleepAt-Date.now())/60000-m)<1&&!!sleepAt)})}}
/* الإذاعة تبويب حقيقي زي الرئيسية والمصحف والمواقيت: قسم جوه main بيظهر لما data-view="radio"،
   بيشترك معاهم في الشريط العلوي والسفلي وحركة الانتقال، من غير طبقة فوقية ولا قياس لمكان الشريط بالكود */
var view=null;
function fill(){var b=view.querySelector(".nt-body");var RI={"live": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path d=\"M14 6h-4C6.229 6 4.343 6 3.172 7.172S2 10.229 2 14s0 5.657 1.172 6.828S6.229 22 10 22h4c3.771 0 5.657 0 6.828-1.172S22 17.771 22 14s0-5.657-1.172-6.828S17.771 6 14 6\"/><path d=\"M17.464 12a4 4 0 0 1-6.927 4m6.926-4a4 4 0 0 0-6.927 4m6.928-4l-6.927 4M17 2L6.5 6m-.375 4H6m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0\"/></g>", "mic": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M7 6.5a4.5 4.5 0 0 1 9 0v5a4.5 4.5 0 1 1-9 0zM11.5 19h-.417A7.18 7.18 0 0 1 4 13m7.5 6h.417A7.18 7.18 0 0 0 19 13m-7.5 6v3\"/>", "story": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M8 3.5H6.6c-2.168 0-3.252 0-3.926.674C2 4.847 2 5.93 2 8.1v5.3c0 2.168 0 3.253.674 3.926C3.347 18 4.43 18 6.6 18h2.35A3.11 3.11 0 0 1 12 20.5v-15c-.944-1.259-2-2-4-2m8 0h1.4c2.168 0 3.252 0 3.926.674C22 4.847 22 5.93 22 8.1v5.3c0 2.168 0 3.253-.674 3.926C20.653 18 19.568 18 17.4 18h-2.35A3.11 3.11 0 0 0 12 20.5v-15c.944-1.259 2-2 4-2\"/>"};var icon=function(s){return'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">'+(s.g===0?RI.live:s.g===2?RI.story:RI.mic)+'</svg>'};
 var card=function(s){var f=favs().indexOf(s.id)>=0;return'<div class="rd-card" data-id="'+s.id+'"><span class="rd-fl" data-icon="'+["radio","microphone","library"][s.g]+'">'+icon(s)+'</span><div class="rd-tx"><b>'+s.name+'</b><small>'+s.sub+'</small><span class="rd-st"></span></div><button type="button" class="rd-fav'+(f?' on':'')+'" data-fav="'+s.id+'" aria-label="مفضلة" aria-pressed="'+(f?'true':'false')+'">'+(f?'★':'☆')+'</button><span class="rd-play" aria-hidden="true"><i class="rd-pl">▶</i><i class="rd-eq"><b></b><b></b><b></b></i></span></div>'};
 var fv=favs(),html=fv.length?'<h3 class="rd-h"><span class="rd-h-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 6 6.5.7-4.8 4.4 1.3 6.4-5.8-3.3-5.8 3.3 1.3-6.4L2.7 9.7l6.5-.7Z"/></svg></span> المفضلة</h3><div class="rd-grp">'+ST.filter(function(s){return fv.indexOf(s.id)>=0}).map(card).join("")+'</div>':"";
 GN.forEach(function(n,gi){html+=(gi===0?"":"")+'<h3 class="rd-h">'+n+'</h3><div class="rd-grp">'+ST.filter(function(s){return s.g===gi}).map(card).join("")+'</div>'});b.innerHTML=html+'<div class="rd-sl"><b><span class="rd-sl-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 14.4a8.2 8.2 0 0 1-11-11A8.8 8.8 0 1 0 20.7 14.4Z"/></svg></span> مؤقت النوم</b><div class="skin-seg">'+[[0,"بدون"],[15,"١٥ د"],[30,"٣٠ د"],[60,"٦٠ د"]].map(function(x){return'<button type="button" data-sl="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div></div>'+
 '<p class="rd-note">البث المباشر من الإذاعات الرسمية (misrquran.gov.eg — aloula.sa)، وإذاعات القرّاء والسيرة من موقع mp3quran.net. قد يتوقف الصوت على الآيفون عند قفل الشاشة.</p>';
 page=view;render()}
function mount(){if(view)return view;var main=document.querySelector("main");if(!main)return null;
 view=document.createElement("section");view.id="radioView";view.className="container rd-page rd-tab";view.dataset.v="radio";
 view.innerHTML='<header class="rd-top"><h1>الإذاعة</h1><p>إذاعات القرآن الكريم والتلاوات، بث مباشر</p></header><div class="nt-body"></div>';
 view.querySelector(".nt-body").addEventListener("click",function(e){var fb=e.target.closest("[data-fav]");if(fb){togFav(fb.dataset.fav);fill();return}var c=e.target.closest(".rd-card");if(c){play(c.dataset.id);return}var s=e.target.closest("[data-sl]");if(s)setSleep(+s.dataset.sl)});
 main.appendChild(view);fill();return view}
function openPage(){mount();if(window.__goTab)__goTab("radio");else if(window.__setView)__setView("radio")}
window.__openRadio=openPage;
/* مداخل: كارت في الرئيسية بعد بطاقة القرآن، وزر في تبويب المصحف */
function entries(){if(document.getElementById("rdTile"))return;var k=document.getElementById("kidsTile")||document.getElementById("quranCard");if(!k)return;var t=document.createElement("button");t.type="button";t.id="rdTile";t.className="kd-tile container rd-home";t.innerHTML='<span class="kd-art rd-art"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M7 8l9-5"/><circle cx="15.5" cy="14" r="2.5"/><path d="M6.5 12.5h4M6.5 15.5h4"/></svg></span><span><b>إذاعة القرآن الكريم</b><small>مكة · القاهرة · السعودية · القرّاء · السيرة</small></span>';t.onclick=openPage;k.after(t)}
__wOnDom(function(){entries();mount()});entries();mount();setTimeout(entries,1500);
__wEvery(30,function(){if(sleepAt)render()});
})();

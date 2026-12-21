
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
 {id:"binhameed",name:"أحمد بن طالب بن حميد",sub:"إمام المسجد النبوي",g:1,u:["https://backup.qurango.net/radio/a_binhameed"]},
 {id:"qatami",name:"ناصر القطامي",sub:"مرتّل",g:1,u:["https://backup.qurango.net/radio/nasser_alqatami"]},
 {id:"dosari",name:"ياسر الدوسري",sub:"مرتّل",g:1,u:["https://backup.qurango.net/radio/yasser_aldosari"]},
 {id:"ajmy",name:"أحمد العجمي",sub:"مرتّل",g:1,u:["https://backup.qurango.net/radio/ahmad_alajmy"]},
 {id:"ghamdi",name:"سعد الغامدي",sub:"مرتّل",g:1,u:["https://backup.qurango.net/radio/saad_alghamdi"]},
 {id:"joh",name:"عبد الله عواد الجهني",sub:"مرتّل",g:1,u:["https://backup.qurango.net/radio/abdullah_aljohany"]},
 {id:"tarateel",name:"تراتيل قصيرة متميزة",sub:"تلاوات متنوعة هادئة",flag:"🌙",g:1,u:["https://backup.qurango.net/radio/tarateel"]},
 {id:"mukh",name:"المختصر في السيرة النبوية",sub:"سيرة",flag:"📜",g:2,u:["https://backup.qurango.net/radio/almukhtasar_fi_alsiyra"]},
 {id:"zilal",name:"في ظلال السيرة النبوية",sub:"٤٠٠ حلقة",flag:"📜",g:2,u:["https://backup.qurango.net/radio/fi_zilal_alsiyra"]},
 {id:"sahaba",name:"صور من حياة الصحابة والتابعين",sub:"قصص",flag:"📜",g:2,u:["https://backup.qurango.net/radio/sahabah"]},
 {id:"tafsir",name:"المختصر في تفسير القرآن الكريم",sub:"MP3Quran",g:3,u:["https://backup.qurango.net/radio/mukhtasartafsir"]},
 {id:"ruqya",name:"الرقية الشرعية",sub:"MP3Quran",g:3,u:["https://backup.qurango.net/radio/roqiah"]},
 {id:"sabah",name:"أذكار الصباح",sub:"MP3Quran",g:3,u:["https://backup.qurango.net/radio/athkar_sabah"]},
 {id:"masa",name:"أذكار المساء",sub:"MP3Quran",g:3,u:["https://backup.qurango.net/radio/athkar_masa"]}];
// Media3 can follow RadioJar directly; keep the site endpoint as an Android fallback.
if(window.__BgAudio)ST.forEach(function(station){if(station.native)station.u.unshift(station.native)});
// Cairo: Hesham Ebaid, CC0 https://commons.wikimedia.org/wiki/File:Muhamed_Ali_Mosque.jpg
const covers={
 makkah:"/landing/pilgrimage.webp",cairo:"/art/radio-cairo.webp",saudi:"/landing/prayer.webp",
 minsh:"/art/qari-Elminshwey.jpg",minshm:"/art/qari-Elminshwey.jpg",
 husr:"/art/qari-Hussary.jpg",husrm:"/art/qari-Hussary.jpg",
 basit:"/art/qari-basit250.png",basitm:"/art/qari-basit250.png",afasy:"/art/qari-afasy.jpg",
 sudais:"/art/qari-sudais.webp",shuraim:"/art/qari-shuraim.png",maher:"/art/qari-Maher_Al_Mueaqly.jpg",
 binhameed:"/art/qari-binhameed.jpg",
 qatami:"/art/qari-qatami.webp",dosari:"/art/qari-dosari.webp",ajmy:"/art/qari-ajmy.webp",
 ghamdi:"/art/qari-ghamdi.webp",joh:"/art/qari-joh.webp",
 tafsir:"/landing/reading.webp",ruqya:"/landing/book.webp",sabah:"/landing/dawn.webp",masa:"/landing/beads.webp",
 huthq:"/art/qari-huthq.webp",tarateel:"/landing/book.webp",mukh:"/landing/library.webp",
 zilal:"/landing/dawn.webp",sahaba:"/landing/reading.webp"
};
// Station identities from https://misrquran.gov.eg/ and https://www.sba.sa/RadioChannel
const logos={cairo:"/art/radio-logo-cairo.webp",saudi:"/art/radio-logo-saudi.png"};
const backdrop=s=>covers[s.id]||"/landing/listen.webp";
const cover=s=>logos[s.id]||backdrop(s);
function radioControls(s){
 const index=ST.indexOf(s);
 return {portrait:cover(s),favorite:favs().includes(s.id),minutes:sleepMinutes,
  prev:()=>play(ST[(index+ST.length-1)%ST.length].id),
  next:()=>play(ST[(index+1)%ST.length].id),
  toggle(){togFav(s.id);if(view?.isConnected)fill();else render()},
  timer:setSleep,stations:ST,cover,play,current:s
 };
}
var GN=["بث مباشر","القرّاء","السيرة والقصص","التفسير والرقية والأذكار"];
var FK="wird-radio-fav";function favs(){try{return JSON.parse(localStorage.getItem(FK)||"[]")}catch(e){return[]}}function togFav(id){var f=favs(),i=f.indexOf(id);i<0?f.push(id):f.splice(i,1);try{localStorage.setItem(FK,JSON.stringify(f))}catch(e){}}
var A=null,cur=null,ui=0,tries=0,retryT=0,sleepT=null,sleepAt=0,sleepMinutes=0,state="idle";
function sources(s){return window.__BgAudio&&s.nativeFallback?s.nativeFallback:s.u}
function st(id){return ST.filter(function(s){return s.id===id})[0]}
function toastx(m){try{toast(m)}catch(e){}}
const lastKey="wird-radio-last";
let last=null,elapsed=0,started=0;
try{last=st(localStorage.getItem(lastKey))||null}catch{}
function onPlaying(){
 if(!cur||state==="idle"||state==="err")return;
 clearTimeout(retryT);retryT=0;
 if(!started)started=Date.now();
 last=st(cur);
 try{localStorage.setItem(lastKey,cur)}catch{}
 state="live";tries=0;clearTimeout(A._w);render();
}
function pauseClock(){
 if(started)elapsed+=Math.max(0,Date.now()-started);
 started=0;
}
function featured(){return st(cur)||last||ST[0]}
function updateElapsed(){
 if(!page||!page.isConnected)return;
 const minutes=Math.floor((elapsed+(started?Math.max(0,Date.now()-started):0))/60000);
 const time=page.querySelector(".rd-duration");
 time.textContent=state==="live"&&minutes>0?" · "+AR(minutes)+" د":"";
}
function updateHero(label){
 const hero=page.querySelector(".rd-hero"),station=featured();
 if(hero.dataset.station!==station.id){
  hero.dataset.station=station.id;
  hero.classList.toggle("portrait",cover(station).includes("/qari-"));
  hero.querySelector("img").src=backdrop(station);
  const logo=hero.querySelector(".rd-logo");
  logo.hidden=!logos[station.id];
  if(!logo.hidden)logo.src=logos[station.id];else logo.removeAttribute("src");
  hero.querySelector("h2").textContent=station.name.replace(" — مكة المكرمة","").replace(" من القاهرة","");
  hero.querySelector(".rd-place").textContent=station.id==="makkah"?"مكة المكرمة":station.id==="cairo"?"القاهرة · مصر":station.sub;
 }
 hero.dataset.state=state;
 hero.querySelector(".rd-status").textContent=cur?label:last?"آخر استماع":"محطة مقترحة";
 const btn=hero.querySelector("button");
 const stopping=cur&&state!=="err";
 btn.setAttribute("aria-label",(stopping?"إيقاف ":"استمع إلى ")+station.name);
 btn.classList.toggle("stopping",!!stopping);
 hero.parentElement.querySelector(".rd-label").textContent="مؤقت النوم"+(sleepAt?" · يتوقف بعد "+AR(Math.max(1,Math.ceil((sleepAt-Date.now())/60000)))+" د":"");
 updateElapsed();
}
function filterStations(){
 const normalize=text=>text.replace(/[ً-ٟـ]/g,"").replace(/[إأآ]/g,"ا").replace(/ة/g,"ه").trim();
 const words=normalize(view.querySelector(".rd-find").value).split(/\s+/);
 let found=false;
 for(const group of view.querySelectorAll(".rd-grp")){
  let match=false;
  for(const item of group.querySelectorAll(".rd-card")){
   const station=st(item.dataset.id);
   const text=normalize(station.name+" "+station.sub);
   item.hidden=!words.every(word=>text.includes(word));
   if(!item.hidden)match=found=true;
  }
  group.hidden=group.previousElementSibling.hidden=!match;
 }
 view.querySelector(".rd-empty").hidden=found;
}
function play(id){var s=st(id);if(!s)return;if(cur===id&&state!=="err"){stop();return}
 stopAudio();elapsed=started=0;cur=id;ui=0;tries=0;start();}
function start(){var s=st(cur);if(!A){A=new (window.__BgAudio||Audio)();A.addEventListener("playing",onPlaying);A.addEventListener("waiting",function(){if(state!=="live")return;pauseClock();state="buf";render();clearTimeout(A._w);A._w=setTimeout(function(){if(state==="buf")retry()},20000)});A.addEventListener("error",retry);A.addEventListener("superseded",stop);A.preload="auto"}
 window.__wAudioFocus.claim(A,stop);
 state="load";render();var source=sources(s)[ui],url=new URL(source,location.origin);if(source.indexOf("/api/")===0)url.searchParams.set("t",String(Date.now()));A.src=url.href;A.play().catch(function(){if(A.src===url.href)retry()});
 if("mediaSession" in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:s.name,artist:"وِرد — بث مباشر",artwork:[{src:cover(s)}]});navigator.mediaSession.setActionHandler("pause",stop);navigator.mediaSession.setActionHandler("stop",stop);navigator.mediaSession.setActionHandler("play",function(){start()})}catch(e){}}
function retry(){if(state==="idle"||state==="err"||!cur||retryT)return;pauseClock();state="buf";render();var id=cur,s=st(id),list=sources(s),max=window.__BgAudio&&s.nativeFallback?list.length:7;tries++;if(tries>=max){state="err";stopAudio();render();toastx("تعذّر الاتصال بالبث، حاول لاحقًا");return}ui=(ui+1)%list.length;retryT=setTimeout(function(){retryT=0;if(state!=="idle"&&cur===id)start()},1500)}
function stopAudio(){clearTimeout(retryT);retryT=0;if(A){clearTimeout(A._w);try{A.pause();A.removeAttribute("src");A.load()}catch(e){}}}
function stop(){window.__wAudioFocus.release(A);stopAudio();elapsed=started=0;state="idle";cur=null;setSleep(0);render()}
function setSleep(m){sleepMinutes=m;clearTimeout(sleepT);sleepAt=0;if(m>0){sleepAt=Date.now()+m*60000;sleepT=setTimeout(function(){stop();toastx("توقفت الإذاعة (مؤقت النوم)")},m*60000)}render()}
var AR=__ar;
/* شريط التشغيل المصغّر */
var page=null;
function render(){var lbl=function(){return state==="live"?"مباشر":state==="buf"?"جارٍ التحميل…":state==="err"?"تعذّر الاتصال":"جارٍ الاتصال…"};if(cur){var s=st(cur);window.__wAudioFocus.present(A,s.name,lbl()+(sleepAt?" · يتوقف بعد "+AR(Math.max(1,Math.round((sleepAt-Date.now())/60000)))+" د":""),openPage,state==="live",null,radioControls(s))}
 if(page&&page.isConnected){updateHero(lbl());page.querySelectorAll(".rd-card").forEach(function(c){var on=c.dataset.id===cur;c.classList.toggle("on",on);c.querySelector(".rd-st").textContent=on?lbl():"";c.classList.toggle("live",on&&state==="live")});
  page.querySelectorAll("[data-sl]").forEach(function(b){var m=+b.dataset.sl;var selected=m===0?!sleepAt:m===sleepMinutes&&!!sleepAt;b.setAttribute("aria-pressed",selected)})}}
/* الإذاعة تبويب حقيقي زي الرئيسية والمصحف والمواقيت: قسم جوه main بيظهر لما data-view="radio"،
   بيشترك معاهم في الشريط العلوي والسفلي وحركة الانتقال، من غير طبقة فوقية ولا قياس لمكان الشريط بالكود */
var view=null;
function fill(){var b=view.querySelector(".nt-body");
 var card=function(s){var f=favs().indexOf(s.id)>=0;return'<div class="rd-card" data-id="'+s.id+'"><span class="rd-fl"><img alt="" src="'+cover(s)+'"></span><div class="rd-tx"><b>'+s.name+'</b><small>'+s.sub+'</small><span class="rd-st"></span></div><button type="button" class="rd-fav'+(f?' on':'')+'" data-fav="'+s.id+'" aria-label="مفضلة" aria-pressed="'+(f?'true':'false')+'">'+(f?'★':'☆')+'</button><span class="rd-play" aria-hidden="true"><i class="rd-pl">▶</i><i class="rd-eq"><b></b><b></b><b></b></i></span></div>'};
 var fv=favs(),html=fv.length?'<h3 class="rd-h"><span class="rd-h-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 6 6.5.7-4.8 4.4 1.3 6.4-5.8-3.3-5.8 3.3 1.3-6.4L2.7 9.7l6.5-.7Z"/></svg></span> المفضلة</h3><div class="rd-grp">'+ST.filter(function(s){return fv.indexOf(s.id)>=0}).map(card).join("")+'</div>':"";
 GN.forEach(function(n,gi){html+=(gi===0?"":"")+'<h3 class="rd-h">'+n+'</h3><div class="rd-grp">'+ST.filter(function(s){return s.g===gi}).map(card).join("")+'</div>'});b.innerHTML=html+
 '<p class="rd-note">البث المباشر من الإذاعات الرسمية (misrquran.gov.eg — aloula.sa)، وإذاعات القرّاء والسيرة من موقع mp3quran.net. قد يتوقف الصوت على الآيفون عند قفل الشاشة.</p>';
 page=view;filterStations();render()}
function mount(){if(view)return view;var main=document.querySelector("main");if(!main)return null;
 view=document.createElement("section");view.id="radioView";view.className="container rd-page rd-tab";view.dataset.v="radio";
 view.innerHTML='<header class="rd-top"><h1>الإذاعة</h1></header>'+
 '<div class="rd-feature"><div class="rd-hero"><img alt=""><div class="rd-identity"><div class="rd-badge"><span class="rd-eq" aria-hidden="true"><b></b><b></b><b></b></span><span class="rd-status" role="status"></span></div><img class="rd-logo" hidden alt=""></div>'+
 '<div class="rd-caption"><div><h2></h2><span class="rd-place"></span><span class="rd-duration"></span></div>'+
 '<button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3L21 12 6 21Z"/><rect x="5" y="5" width="14" height="14" rx="2"/></svg></button></div></div>'+
 '<details class="rd-clock"><summary><span class="rd-sl-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 14.4a8.2 8.2 0 0 1-11-11A8.8 8.8 0 1 0 20.7 14.4Z"/></svg></span><span class="rd-label">مؤقت النوم</span></summary><div class="rd-sl"><div class="skin-seg">'+[[0,"بدون"],[15,"١٥ د"],[30,"٣٠ د"],[60,"٦٠ د"]].map(function(x){return'<button type="button" aria-pressed="false" data-sl="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div></div></details>'+
 '<input type="search" class="rd-find" placeholder="ابحث عن إذاعة أو قارئ" aria-label="ابحث عن إذاعة أو قارئ"><p class="rd-empty" role="status" hidden>لا توجد محطة مطابقة</p></div><div class="nt-body"></div>';
 view.querySelector(".rd-find").addEventListener("input",filterStations);
 view.querySelector(".rd-hero button").onclick=function(){
  if(cur&&state!=="err")stop();else play(featured().id);
 };
 view.addEventListener("click",function(e){var fb=e.target.closest("[data-fav]");if(fb){togFav(fb.dataset.fav);fill();return}var c=e.target.closest(".rd-card");if(c){play(c.dataset.id);return}var s=e.target.closest("[data-sl]");if(s)setSleep(+s.dataset.sl)});
 main.appendChild(view);fill();return view}
function openPage(){mount();if(window.__goTab)__goTab("radio");else if(window.__setView)__setView("radio")}
window.__openRadio=openPage;
/* مداخل: كارت في الرئيسية بعد بطاقة القرآن، وزر في تبويب المصحف */
function entries(){if(document.getElementById("rdTile"))return;var k=document.getElementById("kidsTile")||document.getElementById("quranCard");if(!k)return;var t=document.createElement("button");t.type="button";t.id="rdTile";t.className="kd-tile container rd-home";t.innerHTML='<span class="kd-art rd-art"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M7 8l9-5"/><circle cx="15.5" cy="14" r="2.5"/><path d="M6.5 12.5h4M6.5 15.5h4"/></svg></span><span><b>إذاعة القرآن الكريم</b><small>مكة · القاهرة · السعودية · القرّاء · السيرة</small></span>';t.onclick=openPage;k.after(t)}
__wOnDom(function(){entries();mount()});entries();mount();setTimeout(entries,1500);
__wEvery(30,function(){if(sleepAt)render();else if(started)updateElapsed()});
})();

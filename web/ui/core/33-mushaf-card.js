
;(function(){/* v239: بطاقة المصحف الموحّدة — أكمل القراءة + الختمة (الوحدة الأصلية) + التحميل بدون إنترنت؛ تظهر في الرئيسية والمصحف فقط */
var G=function(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},S=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
var AR=__ar;
try{var ok=JSON.parse(G("wird-khatma","null"));if(ok&&ok.d0==null){localStorage.removeItem("wird-khatma")}localStorage.removeItem("wird-khatma-read")}catch(e){}
var API=window.__mushafPageUrl,FONT=function(n){return"https://static.qurancdn.com/fonts/quran/hafs/v2/woff2/p"+n+".woff2"};
var dl={on:false,n:0};
async function download(){if(dl.on){dl.on=false;return}dl.on=true;dl.n=0;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}var c=await caches.open("wird-mushaf-v1");var next=1,fail=0;
 async function cache(url,options){if(await c.match(url))return;var response=await fetch(url,options);if(!response.ok)throw Error("Mushaf download failed");await c.put(url,response)}
 async function one(n){try{await cache(API(n));await cache(FONT(n),{mode:"cors"})}catch(e){fail++}dl.n++;if(dl.n%6===0||dl.n===604)top()}
 async function worker(){while(dl.on&&next<=604){var n=next++;await one(n)}}
 top();await Promise.all([worker(),worker(),worker(),worker()]);if(dl.on&&!fail)try{await cache("/mushaf/meta.json");for(var s=1;s<=114&&dl.on;s+=8){await Promise.all(Array.from({length:Math.min(8,115-s)},(_,i)=>cache("/mushaf/"+(s+i)+".json")))}}catch(e){fail++}
 var ok=dl.on&&fail===0;dl.on=false;if(ok)S("wird-mushaf-offline","2");top();typeof toast==="function"&&toast(ok?"المصحف كله متاح الآن بدون إنترنت":fail?"توقف التحميل لانقطاع الاتصال، اضغط للمتابعة":"أُوقف التحميل")}
var el=null,tp=null;
function ensure(){if(el)return el;el=document.createElement("div");el.className="qk";el.id="quranCard";el.setAttribute("role","region");el.setAttribute("aria-label","المصحف");tp=document.createElement("div");tp.className="qk-top";el.appendChild(tp);
 el.addEventListener("click",function(e){var b=e.target.closest("[data-q]");if(!b)return;if(b.dataset.q==="cont")window.__openPage&&__openPage(+G("wird-mushaf-page",1)||1,b);else if(b.dataset.q==="dl")download()});return el}
function top(){ensure();var last=+G("wird-mushaf-page",0),sura=G("wird-mushaf-sura",""),off=G("wird-mushaf-offline","")==="2";
 var h='<div class="qk-h"><h2>المصحف</h2><button type="button" class="qk-dl'+(off?" ok":"")+'" data-q="dl" '+(off?"disabled":"")+'>'+(dl.on?"جارٍ التحميل "+AR(dl.n)+" من ٦٠٤ · إيقاف":off?"متاح بدون إنترنت ✓":"حمّله للقراءة بلا إنترنت")+'</button></div>';
 if(dl.on)h+='<div class="qk-bar"><i style="width:'+(dl.n/6.04)+'%"></i></div>';
 /* «تابع القراءة»: سطر من الصفحة نفسها بخط المصحف (لو نصها متاح) + السورة والصفحة والجزء + مكانك في المصحف كله */
 if(last){var jz=window.__mushafJuz?__mushafJuz(last):0;
  h+='<button type="button" class="qk-cont" data-q="cont"><span class="qk-leaf" aria-hidden="true"><span class="qk-ln"></span></span>'+
   '<span class="qk-meta"><b>أكمل القراءة</b><span class="qk-page">صفحة '+AR(last)+'</span><small class="qk-location">'+(jz?"الجزء "+AR(jz):"")+'</small>'+
   '<span class="qk-prog" role="img" aria-label="'+AR(Math.round(last/6.04))+'٪ من المصحف"><i style="width:'+(last/6.04).toFixed(1)+'%"></i></span></span>'+
   '<span class="qk-go" aria-hidden="true">تابع</span></button>'}
 /* أول مرة (لسه مقراش): نفس البطاقة بس «ابدأ من الفاتحة»، بدل ما البطاقة تبان عنوان لوحده */
 else h+='<button type="button" class="qk-cont" data-q="cont"><span class="qk-leaf" aria-hidden="true"><span class="qk-ln"></span></span>'+
   '<span class="qk-meta"><b>ابدأ من الفاتحة</b><span class="qk-page">صفحة ١</span><small class="qk-location">الجزء ١</small></span>'+
   '<span class="qk-go" aria-hidden="true">ابدأ</span></button>';
 tp.innerHTML=h;
 var location=tp.querySelector(".qk-location");
 if(last&&sura&&enabled()){
  tp.querySelector(".qk-meta b").textContent="سورة "+sura;
  tp.querySelector(".qk-go").textContent="تابع القراءة"
 }else if(last&&sura)location.prepend(document.createTextNode("سورة "+sura+(location.textContent?" · ":"")));
 location.hidden=!location.textContent;
 if(window.__mushafLeaf)__mushafLeaf(last||1).then(function(r){var ln=tp.querySelector(".qk-ln");if(!ln||!r||!r.t)return;
  ln.textContent=r.t.split(/\s+/).slice(0,14).join(" ")+"…";ln.parentNode.classList.add("on")})}
function place(){ensure();var v=document.documentElement.dataset.view||"home",kh=document.getElementById("khatma");if(kh&&kh.parentNode!==el)el.appendChild(kh);
 var hp=document.getElementById("homePlus")||document.querySelector(".hero");
 if(hp&&el.previousElementSibling!==hp){hp.after(el);el.classList.add("container")}
 el.hidden=v!=="home";if(!el.hidden)sync()}

 var mq=matchMedia("(display-mode: browser) and (min-width:1100px)");
 function enabled(){return mq.matches&&!window.__WIRD_NATIVE&&!document.documentElement.matches(".native-app,.is-app")}
 function discover(card){
  var drawer=window.__wDrawer;
  if(!drawer||!window.__wSidebarIcon||document.getElementById("webDiscover"))return;
  var section=document.createElement("section");
  section.id="webDiscover";section.dataset.v="home";section.setAttribute("aria-labelledby","discoverTitle");
  section.innerHTML='<h2 id="discoverTitle">اكتشف وِرد</h2><div class="wd-grid"></div>';
  var labels=new Map();
  drawer.G.forEach(function(g){g[1].forEach(function(pair){labels.set(pair[1],pair[0])})});
  [["kids","قصص الأنبياء والسيرة"],["learn","الوضوء والصلاة خطوة بخطوة"],["names","تعرّف على معاني الأسماء"],["hajj","دليل المناسك والأدعية"]].forEach(function(item){
   var key=item[0],button=document.createElement("button");
   button.type="button";button.dataset.discover=key;
   button.innerHTML='<img loading="lazy" alt="" src="/art/drawer-'+key+'.webp"><span class="wd-icon" aria-hidden="true">'+window.__wSidebarIcon(key)+'</span><b></b><small></small>';
   button.querySelector("b").textContent=labels.get(key);
   button.querySelector("small").textContent=item[1];
   button.addEventListener("click",function(){drawer.act[key]()});
   section.lastElementChild.appendChild(button)
  });
  card.after(section)
 }
 function progress(){
  var api=window.__khatma,card=document.getElementById("quranCard");
  if(!enabled()||!card||!api)return;
  var b=card.querySelector(".wd-plan");
  if(!b){
   b=document.createElement("button");b.className="wd-plan";b.setAttribute("type","button");
   b.addEventListener("click",function(){window.__openKhatma()});card.appendChild(b)
  }
  var k=api.load(),ar=__ar,html;
  if(!k||![k.sp,k.pos,k.d0,k.days].every(Number.isInteger)||k.sp<1||k.sp>api.TOT||k.days<1||k.days>365||k.pos<k.sp-1||k.pos>api.TOT){
   html='<span><b>ختمة القرآن</b><strong>ابدأ ختمة ←</strong></span><small>اختر المدة وحدّد صفحة البداية لحساب وِردك اليومي.</small>'
  }else{
   var plan=api.plan(k),d=Math.min(plan.d,k.days-1);
   var start=Math.min(k.pos,d===0?k.sp-1:plan.endFor(d-1));
   var total=plan.target-start,read=Math.min(total,k.pos-start);
   var title=plan.done?"أتممت الختمة":plan.ahead?"أنجزت وِرد اليوم":"وِرد اليوم";
   var left=plan.done?"عرض الختمة":plan.ahead?"واصل القراءة":"المتبقي اليوم "+ar(total-read)+" صفحة";
   if(!total)html='<span><b>'+title+'</b><small>تقدّم الختمة　'+ar(plan.pct)+'٪</small></span>';
   else html='<span><b>'+title+'</b><small>'+ar(read)+' من '+ar(total)+' صفحة</small></span>'+
    '<progress aria-label="تقدّم وِرد اليوم" max="'+total+'" value="'+read+'"></progress>'+
    '<span><small>'+left+'</small><small>تقدّم الختمة　'+ar(plan.pct)+'٪</small></span>'
  }
  if(b.innerHTML!==html)b.innerHTML=html
 }
 function sync(){
  var card=document.getElementById("quranCard");
  if(!enabled()||!card)return;
  discover(card);progress()
 }
 if(!window.__WIRD_NATIVE&&!document.documentElement.matches(".native-app,.is-app")&&matchMedia("(display-mode: browser)").matches){
  mq.addEventListener("change",function(){if(el){top();sync()}});
  addEventListener("wird-khatma",progress);
  // يتبدّل الورد عند منتصف الليل حتى لو فضلت الرئيسية مفتوحة.
  __wEvery(60,function(){
   if(enabled()&&document.documentElement.dataset.view==="home")progress()
  });
  addEventListener("storage",function(e){if(!e.key||e.key==="wird-khatma")progress()});
 }
function draw(){top();place()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",draw);else draw();
__wOnView(place);
addEventListener("wird-mp-page",top);document.addEventListener("visibilitychange",function(){if(!document.hidden&&!dl.on){top();sync()}});addEventListener("storage",top);
})();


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
 if(last&&sura)location.prepend(document.createTextNode("سورة "+sura+(location.textContent?" · ":"")));
 location.hidden=!location.textContent;
 if(window.__mushafLeaf)__mushafLeaf(last||1).then(function(r){var ln=tp.querySelector(".qk-ln");if(!ln||!r||!r.t)return;
  ln.textContent=r.t.split(/\s+/).slice(0,14).join(" ")+"…";ln.parentNode.classList.add("on")})}
function place(){ensure();var v=document.documentElement.dataset.view||"home",kh=document.getElementById("khatma");if(kh&&kh.parentNode!==el)el.appendChild(kh);
 var hp=document.getElementById("homePlus")||document.querySelector(".hero");
 if(hp&&el.previousElementSibling!==hp){hp.after(el);el.classList.add("container")}
 el.hidden=v!=="home"}
function draw(){top();place()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",draw);else draw();
__wOnView(place);
addEventListener("wird-mp-page",top);document.addEventListener("visibilitychange",function(){if(!document.hidden&&!dl.on)top()});addEventListener("storage",top);
})();


;(function(){/* v239: بطاقة المصحف الموحّدة — أكمل القراءة + الختمة (الوحدة الأصلية) + التحميل بدون إنترنت؛ تظهر في الرئيسية والمصحف فقط */
var G=function(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},S=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
var AR=__ar;
try{var ok=JSON.parse(G("wird-khatma","null"));if(ok&&ok.d0==null){localStorage.removeItem("wird-khatma")}localStorage.removeItem("wird-khatma-read")}catch(e){}
var API=function(n){return"https://api.quran.com/api/v4/verses/by_page/"+n+"?words=true&word_fields=code_v2,line_number&fields=verse_key,juz_number&per_page=60&mushaf=1"},FONT=function(n){return"https://static.qurancdn.com/fonts/quran/hafs/v2/woff2/p"+n+".woff2"};
var dl={on:false,n:0};
async function download(){if(dl.on){dl.on=false;return}dl.on=true;dl.n=0;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}var c=await caches.open("wird-mushaf-v1");var next=1,fail=0;
 async function one(n){try{if(!(await c.match(API(n)))){var r=await fetch(API(n));if(!r.ok)throw 0;await c.put(API(n),r)}if(!(await c.match(FONT(n)))){var f=await fetch(FONT(n),{mode:"cors"});if(!f.ok)throw 0;if(!(await c.match(FONT(n))))await c.put(FONT(n),f)}}catch(e){fail++}dl.n++;if(dl.n%6===0||dl.n===604)top()}
 async function worker(){while(dl.on&&next<=604){var n=next++;await one(n)}}
 top();await Promise.all([worker(),worker(),worker(),worker()]);var ok=dl.on&&fail===0;dl.on=false;if(ok)S("wird-mushaf-offline","1");top();typeof toast==="function"&&toast(ok?"المصحف كله متاح الآن بدون إنترنت":fail?"توقف التحميل لانقطاع الاتصال، اضغط للمتابعة":"أُوقف التحميل")}
var el=null,tp=null;
function ensure(){if(el)return el;el=document.createElement("div");el.className="qk";el.id="quranCard";el.setAttribute("role","region");el.setAttribute("aria-label","المصحف");tp=document.createElement("div");tp.className="qk-top";el.appendChild(tp);
 el.addEventListener("click",function(e){var b=e.target.closest("[data-q]");if(!b)return;if(b.dataset.q==="cont")window.__openPage&&__openPage(+G("wird-mushaf-page",1)||1,b);else if(b.dataset.q==="dl")download()});return el}
function top(){ensure();var last=+G("wird-mushaf-page",0),sura=G("wird-mushaf-sura",""),off=G("wird-mushaf-offline","")==="1";
 var h='<div class="qk-h"><h2>المصحف</h2><button type="button" class="qk-dl'+(off?" ok":"")+'" data-q="dl" '+(off?"disabled":"")+'>'+(dl.on?"جارٍ التحميل "+AR(dl.n)+" من ٦٠٤ · إيقاف":off?"متاح بدون إنترنت ✓":"حمّله للقراءة بلا إنترنت")+'</button></div>';
 if(dl.on)h+='<div class="qk-bar"><i style="width:'+(dl.n/6.04)+'%"></i></div>';
 /* «تابع القراءة»: سطر من الصفحة نفسها بخط المصحف (لو نصها متاح) + السورة والصفحة والجزء + مكانك في المصحف كله */
 if(last){var jz=window.__mushafJuz?__mushafJuz(last):0;
  h+='<button type="button" class="qk-cont" data-q="cont"><span class="qk-leaf" aria-hidden="true"><span class="qk-ln"></span></span>'+
   '<span class="qk-meta"><b>'+(sura?"سورة "+sura:"أكمل القراءة")+'</b><small>صفحة '+AR(last)+(jz?" · الجزء "+AR(jz):"")+'</small>'+
   '<span class="qk-prog" role="img" aria-label="'+AR(Math.round(last/6.04))+'٪ من المصحف"><i style="width:'+(last/6.04).toFixed(1)+'%"></i></span></span>'+
   '<span class="qk-go" aria-hidden="true">تابع</span></button>'}
 /* أول مرة (لسه مقراش): نفس البطاقة بس «ابدأ من الفاتحة»، بدل ما البطاقة تبان عنوان لوحده */
 else h+='<button type="button" class="qk-cont" data-q="cont"><span class="qk-leaf" aria-hidden="true"><span class="qk-ln"></span></span>'+
   '<span class="qk-meta"><b>ابدأ من الفاتحة</b><small>صفحة ١ · الجزء ١</small></span>'+
   '<span class="qk-go" aria-hidden="true">ابدأ</span></button>';
 tp.innerHTML=h;
 if(window.__mushafLeaf)__mushafLeaf(last||1).then(function(r){var ln=tp.querySelector(".qk-ln");if(!ln||!r||!r.t)return;
  ln.textContent=r.t.split(/\s+/).slice(0,14).join(" ")+"…";ln.parentNode.classList.add("on")})}
function place(){ensure();var v=document.documentElement.dataset.view||"home",kh=document.getElementById("khatma");if(kh&&kh.parentNode!==el)el.appendChild(kh);
 var mv=document.getElementById("mushafView"),hp=document.getElementById("homePlus")||document.querySelector(".hero");
 if(hp&&el.previousElementSibling!==hp){hp.after(el);el.classList.add("container")}
 el.hidden=v!=="home"}
function draw(){top();place()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",draw);else draw();
__wOnView(place);
addEventListener("wird-mp-page",top);document.addEventListener("visibilitychange",function(){if(!document.hidden&&!dl.on)top()});addEventListener("storage",top);
})();
/*qk-day*/;(function(){function put(){var c=document.getElementById("quranCard");if(!c||c.querySelector(".qk-day"))return;var top=c.querySelector(".qk-top");if(!top)return;
 var d=new Date(),h=d.getHours(),L=[];if(h>=18||h<4)L.push(["الملك","سورة الملك قبل النوم"]);if(!L.length)return;
 var w=document.createElement("div");w.className="qk-day";w.innerHTML=L.map(function(x){return'<a href="/'+encodeURIComponent("سورة-"+x[0])+'">'+x[1]+'</a>'}).join("");top.appendChild(w)}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(put,0)});else setTimeout(put,0);setTimeout(put,1500)})();

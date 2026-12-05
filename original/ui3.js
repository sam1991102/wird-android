;(function(){/* الحركة: انتقال ناعم بين التبويبات بـ View Transitions (خاصية في المتصفح، من غير مكتبات).
  الاتجاه حسب ترتيب التبويب في الشريط السفلي، والشريطين العلوي والسفلي ثابتين مش بيتحركوا.
  بيتقفل لوحده مع «تقليل الحركة» أو لو المتصفح مش بيدعمه، فيرجع للتبديل العادي. */
var R=document.documentElement;
var orig=window.__setView;if(typeof orig!=="function"||!document.startViewTransition)return;
function idx(v){var a=[].slice.call(document.querySelectorAll(".bottom-nav [data-tab]")).map(function(x){return x.dataset.tab});var i=a.indexOf(v);return i<0?0:i}
window.__setView=function(v,top){
 if(R.dataset.view===v||!__wMotionEnabled()||document.hidden)return orig.apply(this,arguments);
 var args=arguments,self=this;R.dataset.vtDir=idx(v)>idx(R.dataset.view)?"fwd":"back";
 var t=document.startViewTransition(function(){orig.apply(self,args)});
 /* انتقال اتلغى عشان جه بعده انتقال تاني: طبيعي، مش خطأ */
 [t.ready,t.updateCallbackDone].forEach(function(p){p&&p.catch(function(){})});
 t.finished.catch(function(){}).finally(function(){delete R.dataset.vtDir});
};
})();
;(function(){/* تحديث تطبيق الأندرويد: التطبيق شايل ملفات الموقع جواه، فالتحديث مش بييجي من الموقع زي الآيفون،
  بييجي مع APK جديد. هنا بنقارن رقم النسخة المتسجل جوه التطبيق (app-version.json من app-bundle.mjs)
  برقم البناء في آخر إصدار رسمي على GitHub (tag v<الإصدار>-b<البناء>)، ولو فيه أحدث بنعرض تنزيله.
  النسخ التجريبية (Pre-release اسمه test) مبتظهرش هنا. بيشتغل جوه التطبيق بس. */
var C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
var REPO="sam1991102/wird-android",APK="https://github.com/"+REPO+"/releases/latest/download/wird.apk",KEY="wird-apk-seen";
var T=function(m){typeof toast==="function"&&toast(m)},ar=function(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[+d]})};
var mine=function(){return fetch("/app-version.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){return{code:+j.code||0,rel:+j.rel||0}}).catch(function(){return{code:0,rel:0}})};
var nm=function(v){return v.rel?"إصدار "+ar(v.rel):"نسخة تجريبية "+ar(v.code)};
var latest=function(){return fetch("https://api.github.com/repos/"+REPO+"/releases/latest",{cache:"no-store",headers:{Accept:"application/vnd.github+json"}}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var t=String(j.tag_name),m=t.match(/^v(\d+)-b(\d+)$/);return m?{rel:+m[1],code:+m[2]}:{rel:0,code:+((t.match(/(\d+)$/)||[])[1]||0)}}).catch(function(){return{code:0,rel:0}})};
/* Capacitor بيفتح أي رابط برّه التطبيق في المتصفح، والمتصفح بينزّل الـAPK */
var get=function(){location.href=APK};
function bar(n){if(document.querySelector(".upd-bar.apk-bar"))return;var b=document.createElement("div");b.className="upd-bar apk-bar";b.setAttribute("role","status");
 b.innerHTML='<span>نسخة جديدة من التطبيق ('+nm(n)+')</span><button type="button" class="btn btn-sm">نزّلها</button><button type="button" class="upd-x" aria-label="لاحقًا">×</button>';
 b.querySelector(".btn").onclick=function(){get();b.remove()};b.querySelector(".upd-x").onclick=function(){try{localStorage.setItem(KEY,String(n.code))}catch(e){}b.remove()};document.body.appendChild(b)}
async function check(loud){var r=await Promise.all([mine(),latest()]),m=r[0],l=r[1];
 if(!l.code){loud&&T("تعذّر التحقق، تأكد من الاتصال بالإنترنت");return}
 if(m.code&&l.code>m.code){if(loud||String(l.code)!==localStorage.getItem(KEY))bar(l);loud&&T("فيه نسخة جديدة ("+nm(l)+")");return}
 loud&&T("أنت على أحدث نسخة"+(m.code?" ("+nm(m)+")":""))}
/* القائمة الجانبية وزرار الإعدادات بيستخدموا نفس الفحص */
window.__wirdCheck=function(){T("جارٍ التحقق من التحديث…");check(true)};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#updChk");if(!b)return;e.preventDefault();e.stopImmediatePropagation();window.__wirdCheck()},true);
/* فحص هادي مرة كل يوم لما التطبيق يتفتح */
setTimeout(function(){var d=new Date().toDateString();try{if(localStorage.getItem("wird-apk-chk")===d)return;localStorage.setItem("wird-apk-chk",d)}catch(e){}check(false)},6000);
})();
/*look*/;(function(){/* صفحة المظهر بطريقة الإعدادات الحديثة: قايمة مجمّعة، كل سطر فيه اسمه وقيمته الحالية،
  والضغط عليه بيفتح اختياراته تحته في نفس المكان، والمعاينة اللي فوق بتتغير مع كل اختيار.
  كل اختيار محفوظ في wird-look وبيتطبق كلاس أو رمز على html (css/25-look.css). الافتراضي من غير أي كلاس.
  «الافتراضي» و«عصري» (على مدرسة نسك) مجموعات جاهزة، و«بسيط» (خطوط وألوان النظام) (wird-skin=ios، ui/09-skin-ios.js).
  الصفوف اللي بتبنيها ملفات تانية (الوضع، حجم خط الأذكار، الأرقام، الاهتزاز، القراءة الهادئة) بتتحط في مجموعاتها. */
var R=document.documentElement,K="wird-look";
var DEF={ac:"",bg:"cream",bgc:"",card:"white",ink:"normal",bar:"color",onTab:"primary",
 font:"plex",deco:"diwani",textf:"amiri",weight:"normal",size:100,lh:"normal",
 rd:"normal",shadow:"normal",border:"on",density:"normal",icons:"wird",labels:"on",motion:"full",art:"wc"};
var PRE={classic:{},hadi:{bg:"gray",bar:"light",onTab:"gold",font:"plex",weight:"light",rd:"round",shadow:"soft",border:"off",icons:"wird",art:"wc"}};
var ACS=[["","أخضر وِرد"],["#32735c","أخضر هادي"],["#0f5c46","زمردي غامق"],["#2f5d8c","أزرق"],["#7d2e3a","عنابي"],["#7a5a3a","بني"],["#5b4b8a","بنفسجي"],["#22303c","كحلي"]];
var T={"--t-2xs":11,"--t-xs":12,"--t-sm":13,"--t-md":14,"--t-base":16,"--t-lg":18,"--t-xl":20,"--t-glyph":22,"--t-2xl":24,"--t-3xl":28,"--t-4xl":32};
var SP={"--s2":2,"--s4":4,"--s6":6,"--s8":8,"--s10":10,"--s12":12,"--s14":14,"--s16":16,"--s20":20,"--s24":24,"--s28":28,"--s32":32,"--s40":40,"--s48":48};
var CLS={bg:["white","gray","custom"],card:["tint"],ink:["soft","strong"],bar:["light"],onTab:["gold"],font:["plex"],deco:["ui"],textf:["ui"],weight:["light","bold"],lh:["tight","airy"],rd:["sharp","round"],shadow:["none","soft","strong"],border:["off"],icons:["wird","thin","fill"],labels:["off"],motion:["off"],art:["wc"]};
var PFX={bg:"bg-",card:"cd-",ink:"ink-",bar:"tb-",onTab:"on-",font:"f-",deco:"dc-",textf:"tx-",weight:"w-",lh:"lh-",rd:"rd-",shadow:"sh-",border:"bd-",icons:"ic-",labels:"nl-",motion:"mo-",art:"art-"};

/* القايمة: [المجموعة، [[المفتاح، الاسم، الشرح، النوع، الاختيارات]]] */
var G=[
 ["النمط",[["preset","نمط جاهز","بداية سريعة، وبعدها عدّل اللي تحبه","pre",[["classic","الافتراضي"],["hadi","عصري"],["ios","بسيط"]]]]],
 ["الوضع",[["@theme","الوضع","فاتح أو ورقي أو ليلي، أو حسب الجهاز أو وقت اليوم","host"]]],
 ["الألوان",[
  ["ac","اللون الأساسي","الأزرار والتبويب المختار والعناوين المميزة","color"],
  ["bg","لون الخلفية","","tiles",[["cream","كريمي"],["white","أبيض"],["gray","رمادي"],["custom","من اختيارك"]]],
  ["card","لون البطاقات","","seg",[["white","أبيض"],["tint","بلون الخلفية"]]],
  ["art","رسومات مائية","هلال وفانوس وقبة مرسومين بالألوان المائية في بعض البطاقات","seg",[["off","بدون"],["wc","مائية"]]],
  ["ink","لون الكلام","","seg",[["soft","هادي"],["normal","عادي"],["strong","غامق"]]],
  ["bar","الشريط العلوي","","tiles",[["color","ملوّن"],["light","فاتح"]]],
  ["onTab","لون التبويب المختار","في الشريط السفلي","seg",[["primary","اللون الأساسي"],["gold","دهبي"]]]]],
 ["الخطوط",[
  ["font","خط التطبيق","القوائم والأزرار والكلام","tiles",[["plex","بلكس"],["tajawal","تجوّل"]]],
  ["deco","خط العناوين المميزة","اسم اليوم وعناوين الصفحات","tiles",[["diwani","ديواني"],["ui","نفس خط التطبيق"]]],
  ["textf","خط نص الأذكار","","tiles",[["amiri","أميري"],["ui","نفس خط التطبيق"]]],
  ["weight","سُمك الخط","","seg",[["light","خفيف"],["normal","عادي"],["bold","عريض"]]],
  ["size","حجم خط التطبيق","العناوين والقوائم والأزرار","range"],
  ["@size","حجم خط الأذكار","","host"],
  ["lh","المسافة بين سطور الأذكار","","seg",[["tight","قريبة"],["normal","عادية"],["airy","واسعة"]]]]],
 ["الشكل",[
  ["rd","الزوايا","","tiles",[["sharp","حادة"],["normal","عادية"],["round","مدوّرة"]]],
  ["shadow","ظل البطاقات","","seg",[["none","بدون"],["soft","خفيف"],["normal","عادي"],["strong","واضح"]]],
  ["border","إطار البطاقات","","seg",[["on","يظهر"],["off","مخفي"]]],
  ["density","المسافات","بين العناصر وجوه البطاقات","seg",[["compact","متقاربة"],["normal","عادية"],["comfy","واسعة"]]]]],
 ["الأيقونات والتنقّل",[
  ["icons","شكل الأيقونات","","tiles",[["wird","وِرد"],["thin","رفيعة"],["regular","عادية"],["fill","مليانة"]]],
  ["labels","أسماء التبويبات","تحت أيقونات الشريط السفلي","seg",[["on","تظهر"],["off","مخفية"]]],
  ["motion","الحركة","الانتقالات وحركة الأزرار والسما","seg",[["full","كاملة"],["off","بدون"]]]]],
 ["الأرقام والعدّ",[["@digits","الأرقام","","host"],["@vib","الاهتزاز عند العدّ","","host"],["@calm","وضع القراءة الهادئة","","host"]]]
];
var NAME={};G.forEach(function(g){g[1].forEach(function(r){if(r[4])NAME[r[0]]=r[4]})});

function load(){try{var o=JSON.parse(localStorage.getItem(K)||"null");if(o){/* النسخة اللي فاتت كانت بتحفظ rd/icons/bar بأسماء تانية */
  if(o.rd==="round"&&!o.shadow)o.shadow="soft";/* بلكس بقى الخط الافتراضي: مرة واحدة للي كان محفوظ عنده تجوّل */
  /* أيقونات وِرد بقت الافتراضي: مرة واحدة للي كان محفوظ عنده «عادية» (الافتراضي القديم) */
  try{if(!localStorage.getItem("wird-look-i2")){localStorage.setItem("wird-look-i2","1");if(!o.icons||o.icons==="regular"){o.icons="wird";localStorage.setItem(K,JSON.stringify(o))}}}catch(e){}
  /* الرسومات المائية بقت الافتراضي: اللي عنده "بدون" محفوظة من قبل كده (القيمة القديمة الافتراضية) يتحوّل مرة واحدة */
  try{if(!localStorage.getItem("wird-look-a2")){localStorage.setItem("wird-look-a2","1");if(!o.art||o.art==="off"){o.art="wc";localStorage.setItem(K,JSON.stringify(o))}}}catch(e){}
  try{if(!localStorage.getItem("wird-look-f2")){localStorage.setItem("wird-look-f2","1");if(o.font==="tajawal"){o.font="plex";localStorage.setItem(K,JSON.stringify(o))}}}catch(e){}
  return Object.assign({},DEF,o)}}catch(e){}
 try{if(localStorage.getItem("wird-skin")==="hadi"){localStorage.setItem("wird-skin","classic");var h=Object.assign({},DEF,PRE.hadi);localStorage.setItem(K,JSON.stringify(h));return h}}catch(e){}
 return Object.assign({},DEF)}
var S=load();
function scale(map,k){Object.keys(map).forEach(function(n){if(k===1)R.style.removeProperty(n);else R.style.setProperty(n,Math.round(map[n]*k*10)/10+"px")})}
function apply(){var c=R.classList;
 Object.keys(CLS).forEach(function(k){CLS[k].forEach(function(v){c.toggle(PFX[k]+v,S[k]===v)})});
 c.toggle("ac-on",!!S.ac);c.remove("hadi");
 if(S.ac)R.style.setProperty("--ac",S.ac);else R.style.removeProperty("--ac");
 if(S.bg==="custom"&&S.bgc)R.style.setProperty("--bgc",S.bgc);else R.style.removeProperty("--bgc");
 scale(T,S.size/100);scale(SP,S.density==="compact"?.82:S.density==="comfy"?1.18:1);
 window.__iconsRedraw&&__iconsRedraw();sync()}
function save(){try{localStorage.setItem("wird-look-a2","1");localStorage.setItem(K,JSON.stringify(S))}catch(e){}apply()}
function skin(){try{return localStorage.getItem("wird-skin")||"classic"}catch(e){return"classic"}}
function setSkin(v){try{localStorage.setItem("wird-skin",v)}catch(e){}R.classList.toggle("ios",v==="ios")}
function preset(){if(skin()==="ios")return"ios";for(var p in PRE){var o=Object.assign({},DEF,PRE[p]),ok=true;for(var q in DEF)if(o[q]!==S[q]){ok=false;break}if(ok)return p}return""}
var ar=function(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[+d]})};
function val(k){if(k==="preset"){var p=preset();return p?NAME.preset.filter(function(o){return o[0]===p})[0][1]:"مخصّص"}
 if(k==="ac"){var a=ACS.filter(function(o){return o[0]===S.ac})[0];return a?a[1]:"من اختيارك"}
 if(k==="size")return ar(S.size)+"٪";var o=(NAME[k]||[]).filter(function(x){return x[0]===S[k]})[0];return o?o[1]:""}

/* أشكال الاختيارات */
var HOUSE={thin:'<path d="M217.9,110.1l-80-80a14,14,0,0,0-19.8,0l-80,80A13.92,13.92,0,0,0,34,120v96a6,6,0,0,0,6,6h64a6,6,0,0,0,6-6V158h36v58a6,6,0,0,0,6,6h64a6,6,0,0,0,6-6V120A13.92,13.92,0,0,0,217.9,110.1ZM210,210H158V152a6,6,0,0,0-6-6H104a6,6,0,0,0-6,6v58H46V120a2,2,0,0,1,.58-1.42l80-80a2,2,0,0,1,2.84,0l80,80A2,2,0,0,1,210,120Z"/>',
 regular:'<path d="M218.83,103.77l-80-75.48a1.14,1.14,0,0,1-.11-.11,16,16,0,0,0-21.53,0l-.11.11L37.17,103.77A16,16,0,0,0,32,115.55V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V160h32v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V115.55A16,16,0,0,0,218.83,103.77ZM208,208H160V160a16,16,0,0,0-16-16H112a16,16,0,0,0-16,16v48H48V115.55l.11-.1L128,40l79.9,75.43.11.1Z"/>',
 fill:'<path d="M224,115.55V208a16,16,0,0,1-16,16H168a16,16,0,0,1-16-16V168a8,8,0,0,0-8-8H112a8,8,0,0,0-8,8v40a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V115.55a16,16,0,0,1,5.17-11.78l80-75.48.11-.11a16,16,0,0,1,21.53,0,1.14,1.14,0,0,0,.11.11l80,75.48A16,16,0,0,1,224,115.55Z"/>'};
function thumb(k,v){if(k==="icons")return'<svg viewBox="0 0 256 256" class="lk-ic">'+HOUSE[v]+"</svg>";if(k==="font"||k==="textf"||k==="deco")return k==="deco"?"الجمعة":"بسم الله";return""}
function ctl(r){var k=r[0],t=r[3],o=r[4];
 if(t==="seg")return'<div class="st-seg lk-seg" role="radiogroup" aria-label="'+r[1]+'">'+o.map(function(x){return'<button type="button" role="radio" data-lk="'+k+'" data-v="'+x[0]+'">'+x[1]+"</button>"}).join("")+"</div>";
 if(t==="tiles"||t==="pre")return'<div class="lk-tiles" role="radiogroup" aria-label="'+r[1]+'">'+o.map(function(x){return'<button type="button" role="radio" class="lk-tile" data-lk="'+k+'" data-v="'+x[0]+'"><span class="lk-th lk-th-'+k+'-'+x[0]+'" aria-hidden="true">'+thumb(k,x[0])+'</span><span class="lk-tl">'+x[1]+"</span></button>"}).join("")+(k==="bg"?'<input type="color" class="lk-bgc" data-lk="bgc" aria-label="لون خلفية من اختيارك">':"")+"</div>";
 if(t==="color")return'<div class="lk-sw" role="radiogroup" aria-label="'+r[1]+'">'+ACS.map(function(a){return'<button type="button" role="radio" data-lk="ac" data-v="'+a[0]+'" aria-label="'+a[1]+'" title="'+a[1]+'" style="--sw:'+(a[0]||"var(--lk-def)")+'"></button>'}).join("")+'<label class="lk-pick" title="لون من اختيارك"><input type="color" data-lk="acc" aria-label="لون من اختيارك"></label></div>';
 if(t==="range")return'<div class="lk-range"><span class="lk-a lk-a-s">أ</span><input type="range" min="85" max="130" step="5" data-lk="size" aria-label="'+r[1]+'"><span class="lk-a lk-a-l">أ</span></div>';
 return""}
function rowH(r){var k=r[0];if(r[3]==="host")return'<div class="lk-r lk-host" data-host="'+k.slice(1)+'"></div>';
 return'<div class="lk-r" data-row="'+k+'"><button type="button" class="lk-rh" aria-expanded="false"><span class="lk-rt"><strong>'+r[1]+"</strong>"+(r[2]?"<small>"+r[2]+"</small>":"")+'</span><span class="lk-rv" data-val="'+k+'"></span><svg class="lk-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><div class="lk-rb"><div class="lk-rbi">'+ctl(r)+"</div></div></div>"}
var LIVE='<div class="lk-live" aria-hidden="true"><div class="lk-lv-bar"><i></i><b>وِرْد</b><i></i></div><div class="lk-lv-strip">الصلاة القادمة <b>العصر</b> بعد ساعة</div><div class="lk-lv-body"><div class="lk-lv-card"><span class="lk-lv-ic"><svg viewBox="0 0 256 256" class="lk-ic lk-lv-house">'+HOUSE.regular+'</svg></span><div><strong>أذكار الصباح</strong><small>٢٠ ذكر · ١٠ دقايق</small></div></div><div class="lk-lv-row"><span class="lk-lv-btn">ابدأ</span><span class="lk-lv-chip">الكهف</span></div></div><div class="lk-lv-dh">سُبْحَانَ اللهِ وَبِحَمْدِهِ</div></div>';
function ui(){var s=document.getElementById("st-look");if(!s)return;var L=s.querySelector(".lk");
 if(!L){[].forEach.call(s.querySelectorAll(".skin-row,.lk-box"),function(x){x.remove()});
  L=document.createElement("div");L.className="lk";
  L.innerHTML=LIVE+G.map(function(g){return'<section class="lk-g"><h3>'+g[0]+'</h3><div class="lk-list">'+g[1].map(rowH).join("")+"</div></section>"}).join("")+'<button type="button" class="lk-reset" data-lk="reset">رجوع للإعدادات الافتراضية</button>';
  var h2=s.querySelector("h2");h2?h2.after(L):s.prepend(L)}
 adopt(s,L);sync()}
/* صف من ملف تاني بيروح لمكانه حسب محتواه */
function adopt(s,L){[].slice.call(s.children).forEach(function(c){if(c===L||c.tagName==="H2")return;
 var h=c.querySelector('[data-seg="theme"]')?"theme":c.querySelector('[data-seg="size"]')?"size":c.querySelector('[data-seg="digits"]')?"digits":c.id==="stLook"||c.querySelector("#tpOn")?"calm":"vib";
 var box=L.querySelector('[data-host="'+h+'"]');(box||L.querySelector(".lk-g:last-of-type .lk-list")).appendChild(c)})}
function sync(){var p=preset();
 document.querySelectorAll("[data-val]").forEach(function(e){e.textContent=val(e.dataset.val)});
 document.querySelectorAll("[data-lk]").forEach(function(b){var k=b.dataset.lk;
  if(k==="preset")b.setAttribute("aria-checked",String(b.dataset.v===p));
  else if(k==="size")b.value=String(S.size);
  else if(k==="acc")b.value=S.ac||"#127a4f";
  else if(k==="bgc")b.value=S.bgc||"#f5f2ec";
  else if(b.dataset.v!==undefined)b.setAttribute("aria-checked",String(String(S[k])===b.dataset.v))})}
function set(k,v){if(k==="reset"){setSkin("classic");S=Object.assign({},DEF);return save()}
 if(k==="preset"){if(v==="ios"){setSkin("ios");S=Object.assign({},DEF)}else{setSkin("classic");S=Object.assign({},DEF,PRE[v])}return save()}
 if(k==="bg"&&v==="custom"&&!S.bgc){var i=document.querySelector(".lk-bgc");if(i)i.click()}
 S[k]=k==="size"?+v:v;save()}
document.addEventListener("click",function(e){var t=e.target;if(!t.closest)return;
 var h=t.closest(".lk-rh");if(h){var r=h.parentElement,open=!r.classList.contains("open");r.classList.toggle("open",open);h.setAttribute("aria-expanded",String(open));return}
 var b=t.closest("button[data-lk]");if(!b)return;e.preventDefault();set(b.dataset.lk,b.dataset.v)});
document.addEventListener("input",function(e){var t=e.target;if(!t.dataset||!t.dataset.lk)return;var k=t.dataset.lk;
 if(k==="size")set("size",t.value);else if(k==="acc")set("ac",t.value);else if(k==="bgc"){S.bgc=t.value;set("bg","custom")}});
window.__wirdLook={get:function(){return Object.assign({},S)},set:set};
apply();__wOnDom(ui);ui();
})();
/*appshell*/;(function(){/* الموقع والتطبيق: كود واحد. "/" بيفتح التطبيق في المتصفح على طول، وصفحة /download للتعريف والتنزيل،
  ونافذة «ثبّت وِرد» في ui/core/19-adhan-sound.js بتعرض التطبيق على زوار الموبايل.
  جوه التطبيق (متثبت على الشاشة الرئيسية، أو تطبيق الأندرويد) html.is-app: من غير زرار «تثبيت» ولا روابط الموقع اللي تحت. */
var C=window.Capacitor;
var app=(C&&C.isNativePlatform&&C.isNativePlatform())||matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
document.documentElement.classList.toggle("is-app",!!app);
/* امسح كوكي التطبيق القديمة: التمييز بقى بالمسار /app/ */
try{document.cookie="wird_pwa=; path=/; max-age=0"}catch(e){}
})();
/*webhome*/(function(){
/* واجهة الويب: لما وِرد يتفتح من المتصفح (مش متثبت ولا تطبيق أندرويد) الرئيسية بتبدأ بشريط تعريف قصير
   — مين إحنا، وزرار يبدأ أذكار الوقت الحالي، وروابط الأقسام. نفس التطبيق تحته. بيتقفل بـ× ويفضل مقفول. */
var R=document.documentElement,K="wird-ww-off";
function off(){try{return localStorage.getItem(K)==="1"}catch(e){return false}}
/* الشريط بييجي جاهز من السيرفر في HTML الصفحة (worker/routes.js → WEB_BAND) عشان ما يزقّش الصفحة وهي بتتحمّل؛
   هنا بنظبط زرار الوقت الحالي و«كمّل من حيث وقفت» ونربط الأزرار، أو نشيله في التطبيق المتثبت/لو الزائر قفله */
function build(){
 var s=document.getElementById("webWelcome");if(!s)return;
 var used=false;try{var hh=JSON.parse(localStorage.getItem("wird-history"))||{};used=Object.keys(hh).some(function(k){return hh[k]&&hh[k].n>0})}catch(e){}
 /* اللي استخدم وِرد قبل كده مش محتاج تعريف: الرئيسية تبدأ بأذكاره على طول */
 if(R.classList.contains("is-app")||off()||used){s.remove();return}
 if(s.dataset.on)return;s.dataset.on="1";
 var hs=document.getElementById("heroStart"),cat=(hs&&hs.dataset.focus)||"morning",lbl=(document.getElementById("heroStartText")||{}).textContent||"ابدأ أذكار الصباح";
 var resume="";try{var its=catItems(cat),dn=its.filter(function(x){return (progress[x.id]||0)>=x.repeat}).length,st=its.some(function(x){return (progress[x.id]||0)>0});
  if(st&&dn<its.length)resume='كمّلت '+__ar(dn)+' من '+__ar(its.length)+' — كمّل من حيث وقفت'}catch(e){}
 var go=s.querySelector(".ww-go");if(go){go.dataset.focus=cat;go.textContent=resume?lbl.replace(/^ابدأ/,"كمّل"):lbl}
 var rp=s.querySelector(".ww-resume");if(rp){rp.textContent=resume;rp.hidden=!resume}
 s.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.classList.contains("ww-x")){try{localStorage.setItem(K,"1")}catch(x){}s.remove();return}
  if(b.dataset.ww==="lib"){window.__goTab&&window.__goTab("library");return}
  if(b.dataset.focus&&window.openFocus){e.stopPropagation();window.openFocus(b.dataset.focus)}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(build,0)});else setTimeout(build,0);
})();
/*homeprayers*/(function(){
/* الكمبيوتر: مواقيت اليوم كلها تحت السما في الرئيسية — نسخة من #prayerList (نفس الحساب ونفس المدينة)، بتتحدث كل دقيقة */
/* بتشتغل كمان لو الشاشة كبرت بعد ما الصفحة فتحت صغيرة */var MQ=matchMedia("(min-width:1100px)");
function paint(){if(!MQ.matches)return;var src=document.getElementById("prayerList"),sky=document.getElementById("skyCard");if(!src||!sky)return;
 var box=document.getElementById("homePrayers");
 if(!box){box=document.createElement("section");box.id="homePrayers";box.className="hpr container";box.dataset.v="home";box.setAttribute("aria-labelledby","hprH");
  box.innerHTML='<div class="hpr-h"><h2 id="hprH">مواقيت اليوم</h2><a href="/مواقيت-الصلاة" data-hpr="go">كل المواقيت</a></div><ol class="hpr-l"></ol>';
  /* عمود جانبي ثابت فيه السما ومواقيت اليوم (الكمبيوتر بس؛ الموبايل ما بيوصلش هنا) */
  var aside=document.createElement("aside");aside.id="homeAside";aside.dataset.v="home";aside.setAttribute("aria-label","اليوم والمواقيت");
  sky.before(aside);aside.append(sky,box);box.addEventListener("click",function(e){if(e.target.closest("[data-hpr]")){e.preventDefault();window.__goTab&&__goTab("prayer")}})}
 var as=document.getElementById("homeAside");if(as){if(box.previousElementSibling!==sky)sky.after(box);[].slice.call(as.children).forEach(function(x){if(x!==sky&&x!==box)as.after(x)})}
 var html=[].map.call(src.children,function(li){var n=(li.querySelector("span:not(.pl-ic)")||{}).textContent||"",t=(li.querySelector("strong")||{}).textContent||"";
  var k=(li.className.match(/^(\w+)/)||[])[1]||"";return '<li class="'+k+(/\bnext\b/.test(li.className)?" next":"")+(/\bpast\b/.test(li.className)?" past":"")+'"><span>'+n+'</span><b>'+t+'</b></li>'}).join("");
 var ol=box.querySelector(".hpr-l");if(ol.innerHTML!==html)ol.innerHTML=html}
__wOnDom(paint);__wEvery(60,paint);try{MQ.addEventListener("change",paint)}catch(e){}
})();
/*surahday*/(function(){
/* سورة اليوم في الرئيسية: الكهف يوم الجمعة، والملك بعد المغرب. نص الفضل من site/quran.js نفسه (SURAHS.kahf.when وSURAHS.mulk.when) */
var K={18:["الكهف","يُستحب قراءتها يوم الجمعة"],67:["الملك","كان النبي ﷺ لا ينام حتى يقرأها"]};
function pick(){if(new Date().getDay()===5)return 18;var m=document.querySelector("#prayerList li.maghrib");return m&&/\bpast\b/.test(m.className)?67:0}
function paint(){var n=pick(),el=document.getElementById("surahDay");
 if(!n){if(el)el.remove();return}
 if(el&&el.dataset.n===String(n))return;
 var ay=document.getElementById("ayCard");if(!ay)return;
 if(!el){el=document.createElement("section");el.id="surahDay";el.className="sd container";el.dataset.v="home";el.addEventListener("click",function(e){var b=e.target.closest("[data-sd]");if(b&&window.__openSurahN)__openSurahN(+el.dataset.n)});ay.before(el)}
 el.dataset.n=String(n);el.innerHTML='<div class="sd-t"><h2>سورة '+K[n][0]+'</h2><p>'+K[n][1]+'</p></div><button type="button" class="btn btn-primary btn-sm" data-sd="1">اقرأها الآن</button>'}
__wOnDom(paint);__wEvery(60,paint);
})();

/*mine-first*/(function(){function f(){var t=document.querySelector('.l2-sh .l2-si[data-t^="وِردي"]');if(!t)return;var b=t.closest(".l2-shb");if(!b)return;var on=!/^[٠0]\s/.test((b.querySelector("small,.l2-ss,span:last-child")||b).textContent.replace(/^.*?الخاص/,"").trim());if(b.classList.contains("is-mine-on")!==on)b.classList.toggle("is-mine-on",on)}window.__wOnDom&&__wOnDom(f);f()})();
;(function(){/* اسم المدينة الحقيقي بدل «موقعي الحالي»: بيتنفّذ لما الموقع يتغيّر (حدث wird-prayer) أو التطبيق يرجع */
function km(a,b,c,d){var r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a*r)*Math.cos(c*r)*y*y))}
var busy=0;function set(n,k){P.name=n;P.geoKey=k;try{savePrayer()}catch(e){}}
function fix(){try{if(busy||typeof P==="undefined"||P.city!=="geo"||P.lat==null)return;var k=(+P.lat).toFixed(2)+","+(+P.lng).toFixed(2);if(P.geoKey===k&&P.name&&P.name!=="موقعي الحالي")return;var best=null,bd=1e9;(typeof CITIES!=="undefined"?CITIES:[]).forEach(function(c){var d=km(+P.lat,+P.lng,c[2],c[3]);if(d<bd){bd=d;best=c}});if(best&&bd<35)return set(best[1],k);if(!navigator.onLine)return;busy=1;fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?latitude="+(+P.lat).toFixed(1)+"&longitude="+(+P.lng).toFixed(1)+"&localityLanguage=ar").then(function(r){return r.json()}).then(function(j){var n=j.city||j.locality||j.principalSubdivision;if(n)set(n,k);else P.geoKey=k}).catch(function(){}).then(function(){busy=0})}catch(e){}}
fix();addEventListener("wird-prayer",fix);document.addEventListener("visibilitychange",function(){if(!document.hidden)fix()})})();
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

;(function(){/* v242: ركن الأطفال — قصص السيرة مع رسوم (بلا وجوه) */
var AR=__ar;
var G=function(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},S=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
/* الرسوم (34a) والقصص (34b) في ملف منفصل /kids-data.js بيتحمّل أول ما الطفل يفتح الركن بس، عشان ميتقلش فتح التطبيق */
var ART={},K=[];function need(cb){if(window.__kidsStories){K=window.__kidsStories;ART=window.__kidsArt||{};return cb()}var s=document.createElement("script");s.src="/kids-data.js";s.onload=function(){K=window.__kidsStories||[];ART=window.__kidsArt||{};cb()};s.onerror=function(){s.remove();try{toast("تعذّر تحميل القصص، اتأكد من الاتصال")}catch(e){}};document.head.appendChild(s)}
var GRP=function(){var C=["قصص الأنبياء","قصص من القرآن","السيرة النبوية","تعلّم عبادتك"],o=[];C.forEach(function(c){var f=1;K.forEach(function(s,i){if(s.cat===c){o.push({s:s,i:i,h:f?c:""});f=0}})});return o};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var /* صور حقيقية من Pixabay (رخصة Pixabay، من غير ناس) للمشاهد الطبيعية والأماكن؛ المعاني والأشخاص فاضلين رسوم (tools/kids-photos.json) */
PH={a_book:"p-book.jpg",a_cave:"p-cave.jpg",a_cloud:"p-cloud.jpg",a_coins:"p-coins.jpg",a_earth:"p-earth.jpg",a_fire:"p-fire.jpg",a_flood:"p-flood.jpg",a_garden:"p-garden.jpg",a_hills2:"p-hills2.jpg",a_lamp:"p-lamp.jpg",a_light:"p-light.jpg",a_mbirds:"p-mbirds.jpg",a_mihrab:"p-mihrab.jpg",a_palace:"p-palace.jpg",a_palm:"p-palm.jpg",a_rock:"p-rock.jpg",a_sheep:"p-sheep.jpg",a_spring:"p-spring.jpg",a_stars:"p-stars.jpg",a_storm:"p-storm.jpg",a_sunrise:"p-sunrise.jpg",a_town:"p-town.jpg",a_tree:"p-tree.jpg",a_well:"p-well.jpg",a_whale:"p-whale.jpg",a_wheat:"p-wheat.jpg",a_wind:"p-wind.jpg",i_kaaba:"kaaba",i_desert:"desert",i_camel:"y4",i_caravan:"desert",i_mosque:"mosque",f2:"f2",f3:"f3",f4:"f4",f5:"f5",y1:"y1",y4:"y4",y5:"desert",w8:"w8",f6:"kaaba",y3:"desert",w1:"p-water.jpg",p1:"rug",cfil:"fil",cyatim:"desert","cwudu-k":"p-water.jpg","csalah-k":"mosque",tile:"kaaba"};var svg=function(k){if(PH[k])return'<span class="kd-art kd-ph'+(/\.jpg$/.test(PH[k])?' kd-photo':'')+'"><img src="/kids/'+(/\.jpg$/.test(PH[k])?PH[k]:PH[k]+'.png')+'" alt="" loading="lazy" decoding="async"></span>';return'<svg viewBox="0 0 320 200" class="kd-art" role="img" aria-label="رسم توضيحي" preserveAspectRatio="xMidYMid slice">'+(ART[k]||"")+'</svg>'};
var stars0=function(){try{return JSON.parse(G("wird-kids-stars","{}"))||{}}catch(e){return{}}};
var root=null;
function close(silent){if(!root)return;document.querySelectorAll(".kd-sub").forEach(function(x){x.remove()});root.remove();root=null;document.documentElement.classList.remove("wp-open");if(!silent&&history.state&&history.state.kd)history.back()}
addEventListener("popstate",function(){if(root&&!(history.state&&history.state.kd))close(true)});
function shell(title,sub){if(root)close(true);root=document.createElement("div");root.className="wp-page tl-page kd-page";root.id="kidsCorner";
 root.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>'+title+'</h1><p>'+sub+'</p></div></header><div class="wp-body kd-body"></div>';
 document.body.appendChild(root);document.documentElement.classList.add("wp-open");root.querySelector(".wp-back").onclick=function(){close()};requestAnimationFrame(function(){root&&root.classList.add("in")});setTimeout(function(){root&&root.classList.add("in")},60);
 if(!history.state||!history.state.kd)try{history.pushState({kd:1},"","/kids")}catch(e){}
 return root.querySelector(".kd-body")}
var CATS=[["تعلّم عبادتك","الوضوء والصلاة خطوة بخطوة","cwudu-k"],["قصص الأنبياء","من آدم إلى عيسى عليهم السلام","a_flood"],["قصص من القرآن","أصحاب الكهف ولقمان وذو القرنين","a_cave"],["السيرة النبوية","قصص من حياة النبي ﷺ","tile"]];
function inCat(c){var o=[];K.forEach(function(s,i){if(s.cat===c)o.push(i)});return o}
function top(){try{root.scrollTo(0,0)}catch(e){}var bb=root.querySelector(".kd-body");if(bb)bb.scrollTop=0;window.scrollTo(0,0)}
function list(){need(list0)}function list0(){document.querySelectorAll(".kd-sub").forEach(function(x){x.remove()});var b=shell("رُكن الأطفال","تعلّم وقصص من القرآن والسيرة"),st=stars0(),n=Object.keys(st).length;b.className="wp-body kd-body kd-home";
 b.innerHTML='<div class="kd-stars" aria-label="نجومك"><span>نجومك</span><b>'+AR(n)+' ★</b></div>'+CATS.map(function(c,ci){var ids=inCat(c[0]),done=ids.filter(function(i){return st[K[i].id]}).length;return'<button type="button" class="kd-card kd-cat" data-c="'+ci+'">'+svg(c[2])+'<span class="kd-ct"><b>'+c[0]+'</b><small>'+c[1]+'</small><small class="kd-n">'+AR(ids.length)+(ids.length>10?' قصة':' قصص')+' · ★ '+AR(done)+'</small></span></button>'}).join("")+'<p class="kd-note">كل القصص من القرآن الكريم والسنة الصحيحة، ومكان كل آية مذكور في آخر القصة.</p>';
 b.onclick=function(e){var c=e.target.closest(".kd-cat");if(c)cat(+c.dataset.c)};top()}
function sub(t,s,cls){var el=document.createElement("div");el.className="wp-page tl-page kd-page kd-sub";el.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1></h1><p></p></div></header><div class="wp-body kd-body '+cls+'"></div>';el.querySelector("h1").textContent=t;el.querySelector("p").textContent=s;el.querySelector(".wp-back").onclick=function(){el.classList.remove("in");setTimeout(function(){el.remove()},180)};document.body.appendChild(el);requestAnimationFrame(function(){el.classList.add("in")});setTimeout(function(){el.classList.add("in")},60);return{el:el,b:el.querySelector(".kd-body"),back:function(){el.querySelector(".wp-back").click()}}}
function cat(ci){var c=CATS[ci],st=stars0(),pg=sub(c[0],c[1],"kd-lib"),b=pg.b;
 b.innerHTML='<button type="button" class="kd-up" data-k="home">→ كل الأقسام</button>'+inCat(c[0]).map(function(i){var s=K[i];return'<button type="button" class="kd-card" data-i="'+i+'">'+svg(PH["c"+s.id]?"c"+s.id:s.scenes[0][0])+'<span class="kd-ct"><b>'+s.title+(st[s.id]?' <i class="kd-done">★</i>':'')+'</b><small>'+s.sub+'</small><small class="kd-n">'+AR(s.scenes.length)+(s.scenes.length>10?' مشهدًا':' مشاهد')+'</small></span></button>'}).join("");
 b.onclick=function(e){var k=e.target.closest(".kd-card");if(k)return story(+k.dataset.i,ci);if(e.target.closest("[data-k=home]"))pg.back()}}
function story(i,ci,pg){var s=K[i];if(!pg)pg=sub(s.title,s.sub,"kd-read");else{pg.el.querySelector("h1").textContent=s.title;pg.el.querySelector("p").textContent=s.sub}var b=pg.b;
 var ids=inCat(s.cat),pos=ids.indexOf(i),nx=ids[pos+1];
 b.innerHTML='<button type="button" class="kd-up" data-k="cat">→ '+esc(s.cat)+'</button>'+s.scenes.map(function(sc){return'<article class="kd-sc"><figure class="kd-scene">'+svg(sc[0])+'<figcaption>'+esc(sc[1])+'</figcaption></figure><p class="kd-text">'+esc(sc[2])+'</p></article>'}).join('<div class="kd-sep" aria-hidden="true">✦</div>')+
 '<section class="kd-learn"><h2>ماذا تعلّمنا؟</h2><ul>'+s.learn.map(function(l){return'<li>'+esc(l)+'</li>'}).join("")+'</ul></section>'+s.quiz.map(function(q,qi){return'<section class="kd-q" data-q="'+qi+'"><h3>'+esc(q[0])+'</h3><div>'+q[1].map(function(o,oi){return'<button type="button" class="kd-o" data-o="'+oi+'">'+esc(o)+'</button>'}).join("")+'</div></section>'}).join("")+
 '<p class="kd-src">المصادر: '+esc(s.src)+'</p><div class="kd-nav"><button type="button" class="btn btn-ghost" data-k="cat">كل القصص</button>'+(nx!=null?'<button type="button" class="btn btn-primary" data-k="next">القصة التالية: '+esc(K[nx].title)+'</button>':'')+'</div>';
 b.onclick=function(e){var o=e.target.closest(".kd-o");if(o){var sec=o.closest(".kd-q"),q=s.quiz[+sec.dataset.q],ok=+o.dataset.o===q[2];if(sec.dataset.done)return;o.classList.add(ok?"ok":"no");if(ok){sec.dataset.done=1;if(b.querySelectorAll(".kd-q[data-done]").length===s.quiz.length){var st=stars0();st[s.id]=1;S("wird-kids-stars",JSON.stringify(st));try{toast("أحسنت! ربحت نجمة ★")}catch(x){}}}else setTimeout(function(){o.classList.remove("no")},700);return}
  var k=e.target.closest("[data-k]");if(!k)return;if(k.dataset.k==="cat")pg.back();else if(k.dataset.k==="next")story(nx,ci,pg)};try{pg.el.scrollTo(0,0)}catch(e){}b.scrollTop=0}
window.__openKids=function(){list()};
function tile(){if(document.getElementById("kidsTile"))return;var hp=document.getElementById("homePlus")||document.querySelector(".hero");if(!hp)return;var t=document.createElement("button");t.type="button";t.id="kidsTile";t.className="kd-tile container";t.innerHTML=svg("tile")+'<span><b>رُكن الأطفال</b><small>قصص الأنبياء والقرآن والسيرة</small></span>';t.onclick=function(){list()};
 var place=function(){var v=document.documentElement.dataset.view||"home";t.hidden=v!=="home";var q=document.getElementById("quranCard");if(q&&q.parentNode===hp.parentNode&&t.previousElementSibling!==q)q.after(t);else if(!t.parentNode)hp.after(t)};place();__wOnView(place)}
function drawer(){var p=document.querySelector(".dr2 .dr-p");if(!p||p.querySelector('[data-n="kids"]'))return;var ref=p.querySelector('[data-n="tools"]')||p.querySelector('[data-n="ruqya"]');if(!ref)return;var a=ref.cloneNode(true);a.dataset.n="kids";a.removeAttribute("id");a.removeAttribute("href");var l=a.querySelector(".dr-l");if(l)l.textContent="رُكن الأطفال";var s=a.querySelector("svg");if(s)s.innerHTML='<path d="M12 3l2.6 5.6 6 .7-4.5 4 1.3 6L12 16.4 6.6 19.3l1.3-6-4.5-4 6-.7z"/>';ref.after(a);a.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();var x=p.querySelector(".dr-x");x&&x.click();setTimeout(list,150)},true)}
function homeTile(){if(document.getElementById("kdHome"))return;var top=[].find.call(document.querySelectorAll("#lib2 .l2-sh .l2-shb"),function(x){return /أسماء الله/.test(x.textContent)});if(!top)return;var c=top.cloneNode(true);c.id="kdHome";c.removeAttribute("href");c.removeAttribute("data-open");c.removeAttribute("data-tile");var leaves=[].filter.call(c.querySelectorAll("*"),function(n){return n.children.length===0&&n.textContent.trim()});if(leaves[0])leaves[0].textContent="رُكن الأطفال";if(leaves[1])leaves[1].textContent="قصص السيرة بالرسوم";c.querySelector(".l2-si")&&delete c.querySelector(".l2-si").dataset.t;c.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();list()},true);top.parentElement.insertBefore(c,top.nextSibling)}
function boot(){tile();drawer();homeTile();if(location.pathname.replace(/\/$/,"")==="/kids")setTimeout(list,300)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
var kdT;__wOnDom(function(){clearTimeout(kdT);kdT=setTimeout(function(){drawer();homeTile();if(!document.getElementById("kidsTile"))tile()},0)});
})();
;(function(){/* v249: تعليم العبادات — الوضوء، الصلاة، التيمم، الغسل */
var AR=__ar;
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var IC={drop:'<path d="M12 3c-3 4.5-6 7.8-6 11a6 6 0 0 0 12 0c0-3.2-3-6.5-6-11z"/>',hand:'<path d="M7 11V5a1.5 1.5 0 0 1 3 0v5M10 10V3.5a1.5 1.5 0 0 1 3 0V10M13 10V4.5a1.5 1.5 0 0 1 3 0V12M16 9a1.5 1.5 0 0 1 3 0v5c0 4-3 7-7 7s-6-2-7-5l-2-4a1.5 1.5 0 0 1 2.5-1.5L7 13"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',stand:'<path d="M12 4v16M8 20h8"/><circle cx="12" cy="4" r="1.5"/>',bow:'<path d="M4 9h12M16 9v11M4 9v2"/>',down:'<path d="M3 19h18M6 19l4-6h6"/>',sit:'<path d="M5 19h14M8 19v-6h6l3 6"/>',book:'<path d="M4 5h7v14H4zM13 5h7v14h-7z"/>',salam:'<path d="M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0M12 4v16"/>',earth:'<path d="M3 17h18M6 17c1-4 3-6 6-6s5 2 6 6"/>',check:'<path d="M5 12l5 5 9-10"/>'};
var ic=function(k){return'<svg viewBox="0 0 24 24" class="lr-ic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(IC[k]||IC.check)+'</svg>'};
var L=[
{id:"wudu",title:"الوضوء",sub:"كما توضّأ النبي ﷺ",intro:"عن حُمرانَ مولى عثمان أنّ عثمانَ رضي الله عنه دعا بوَضوء فتوضّأ، ثم قال: رأيتُ رسولَ الله ﷺ توضّأ نحوَ وضوئي هذا. (متفق عليه: البخاري ١٥٩، ومسلم ٢٢٦)",steps:[
{k:"heart",t:"النيّة",d:"تنوي بقلبك أنك تتوضأ لرفع الحدث. محلّ النية القلب، ولا يُشرع التلفّظ بها.",tag:"لازم",src:"«إنما الأعمال بالنيات» متفق عليه"},
{k:"drop",t:"التسمية",d:"تقول قبل البدء:",say:"بِسْمِ اللهِ",tag:"سنة",src:"أبو داود ١٠١، وابن ماجه ٣٩٧"},
{k:"hand",t:"غسل الكفّين",d:"تغسل كفّيك ثلاث مرات.",tag:"سنة",src:"البخاري ١٥٩، ومسلم ٢٢٦"},
{k:"drop",t:"المضمضة والاستنشاق",d:"تأخذ الماء بيدك اليمنى فتُدخله في فمك وتحرّكه ثم تمجّه، وتستنشق الماء بأنفك ثم تستنثره باليسرى. ثلاث مرات.",tag:"مأمور به",src:"البخاري ١٥٩، ومسلم ٢٢٦"},
{k:"drop",t:"غسل الوجه",d:"تغسل وجهك ثلاث مرات، من منابت شعر الرأس إلى أسفل اللحية طولًا، ومن الأذن إلى الأذن عرضًا.",tag:"ركن",src:"﴿فَاغْسِلُوا وُجُوهَكُمْ﴾ المائدة ٦"},
{k:"hand",t:"غسل اليدين إلى المرفقين",d:"تغسل يدك اليمنى من أطراف الأصابع حتى المرفق ثلاثًا، ثم اليسرى ثلاثًا.",tag:"ركن",src:"﴿وَأَيْدِيَكُمْ إِلَى الْمَرَافِقِ﴾ المائدة ٦"},
{k:"hand",t:"مسح الرأس والأذنين",d:"تمسح رأسك بيديك المبلولتين مرة واحدة: تبدأ من مقدّمه إلى قفاه ثم تردّهما إلى المكان الذي بدأت منه، ثم تمسح أذنيك.",tag:"ركن",src:"﴿وَامْسَحُوا بِرُءُوسِكُمْ﴾؛ البخاري ١٨٥، ومسلم ٢٣٥"},
{k:"drop",t:"غسل الرجلين إلى الكعبين",d:"تغسل رجلك اليمنى إلى الكعبين ثلاثًا، ثم اليسرى ثلاثًا، وتخلّل بين الأصابع.",tag:"ركن",src:"﴿وَأَرْجُلَكُمْ إِلَى الْكَعْبَيْنِ﴾ المائدة ٦"},
{k:"check",t:"الدعاء بعد الوضوء",d:"تقول بعد الفراغ:",say:"أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",tag:"سنة",src:"مسلم ٢٣٤"}],
notes:["الترتيب والموالاة (عدم التأخير الطويل بين الأعضاء) من صفة وضوء النبي ﷺ.","يجوز الوضوء مرة مرة، ومرتين مرتين، والأكمل ثلاثًا (البخاري ١٥٧–١٥٩).","نواقض الوضوء: الخارج من السبيلين، والنوم المستغرق، وزوال العقل، وأكل لحم الإبل (مسلم ٣٦٠)."]},
{id:"salah",title:"صفة الصلاة",sub:"«صلّوا كما رأيتموني أصلّي»",intro:"قال النبي ﷺ: «صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي». (البخاري ٦٣١). هذه صفة ركعتين، كصلاة الفجر.",steps:[
{k:"stand",t:"استقبال القبلة والنية",d:"تقف متوضّئًا مستقبل القبلة، وتنوي بقلبك الصلاة التي تريدها.",tag:"شرط",src:"﴿فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ﴾ البقرة ١٤٤"},
{k:"hand",t:"تكبيرة الإحرام",d:"ترفع يديك حذو منكبيك أو أذنيك وتقول:",say:"اللهُ أَكْبَرُ",tag:"ركن",src:"البخاري ٧٣٥، ومسلم ٣٩٠"},
{k:"stand",t:"دعاء الاستفتاح",d:"تضع يدك اليمنى على اليسرى على صدرك، وتقول سرًّا:",say:"سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ",tag:"سنة",src:"أبو داود ٧٧٥، والترمذي ٢٤٣"},
{k:"book",t:"قراءة الفاتحة",d:"تستعيذ وتبسمل سرًّا، ثم تقرأ سورة الفاتحة، ثم تقرأ ما تيسّر من القرآن في الركعتين الأوليين.",tag:"ركن",src:"«لا صلاة لمن لم يقرأ بفاتحة الكتاب» متفق عليه"},
{k:"bow",t:"الركوع",d:"تكبّر وتركع، فتضع يديك على ركبتيك ويستوي ظهرك، وتقول ثلاثًا:",say:"سُبْحَانَ رَبِّيَ الْعَظِيمِ",tag:"ركن",src:"مسلم ٧٧٢"},
{k:"stand",t:"الرفع من الركوع",d:"ترفع وأنت تقول: «سَمِعَ اللهُ لِمَنْ حَمِدَهُ»، فإذا استويت قائمًا قلت:",say:"رَبَّنَا وَلَكَ الْحَمْدُ",tag:"ركن",src:"البخاري ٧٨٩، ومسلم ٣٩٢"},
{k:"down",t:"السجود",d:"تكبّر وتسجد على سبعة أعضاء: الجبهة مع الأنف، والكفّين، والركبتين، وأطراف القدمين، وتقول ثلاثًا:",say:"سُبْحَانَ رَبِّيَ الْأَعْلَى",tag:"ركن",src:"البخاري ٨١٢، ومسلم ٤٩٠ و٧٧٢"},
{k:"sit",t:"الجلسة بين السجدتين",d:"تكبّر وترفع رأسك وتجلس مطمئنًّا، وتقول:",say:"رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي",tag:"ركن",src:"أبو داود ٨٧٤، وابن ماجه ٨٩٧"},
{k:"down",t:"السجدة الثانية",d:"تكبّر وتسجد مرة أخرى مثل الأولى، ثم تكبّر وتقوم للركعة الثانية فتصلّيها مثل الأولى (بلا استفتاح).",tag:"ركن",src:"البخاري ٧٥٧ (حديث المسيء صلاته)"},
{k:"sit",t:"التشهّد",d:"بعد الركعة الثانية تجلس وتقول:",say:"التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",tag:"ركن",src:"البخاري ٨٣١، ومسلم ٤٠٢"},
{k:"sit",t:"الصلاة على النبي ﷺ",d:"ثم تقول:",say:"اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ",tag:"ركن",src:"البخاري ٣٣٧٠"},
{k:"salam",t:"التسليم",d:"تلتفت إلى اليمين ثم إلى اليسار وتقول في كل مرة:",say:"السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ",tag:"ركن",src:"أبو داود ٩٩٦، والترمذي ٢٩٥"}],
notes:["عدد الركعات: الفجر ٢، الظهر ٤، العصر ٤، المغرب ٣، العشاء ٤.","في الصلاة الرباعية والثلاثية: بعد التشهد الأول تقوم للركعة الثالثة، وتقرأ الفاتحة فقط في الركعتين الأخيرتين، ثم تتشهّد التشهّد الأخير وتسلّم.","الطمأنينة في كل ركن واجبة: «ارجع فصلِّ فإنك لم تصلِّ» (البخاري ٧٥٧)."]},
{id:"tayammum",title:"التيمم",sub:"عند فقد الماء أو العجز عن استعماله",intro:"قال تعالى: ﴿فَلَمْ تَجِدُوا مَاءً فَتَيَمَّمُوا صَعِيدًا طَيِّبًا فَامْسَحُوا بِوُجُوهِكُمْ وَأَيْدِيكُمْ مِنْهُ﴾ (المائدة ٦).",steps:[
{k:"heart",t:"النية",d:"تنوي بقلبك التيمم بدل الوضوء أو الغسل.",tag:"لازم",src:"«إنما الأعمال بالنيات» متفق عليه"},
{k:"earth",t:"الضرب على الأرض",d:"تسمّي، ثم تضرب بكفّيك الأرض الطاهرة (التراب) ضربة واحدة.",tag:"ركن",src:"البخاري ٣٤٧، ومسلم ٣٦٨"},
{k:"hand",t:"مسح الوجه والكفّين",d:"تنفخ فيهما أو تنفضهما، ثم تمسح بهما وجهك، ثم تمسح كفّيك ظاهرهما وباطنهما.",tag:"ركن",src:"حديث عمار: البخاري ٣٤٧، ومسلم ٣٦٨"}],
notes:["يبطل التيمم بما يبطل الوضوء، وبوجود الماء لمن تيمّم لفقده."]},
{id:"ghusl",title:"الغسل",sub:"صفة غسل النبي ﷺ",intro:"عن عائشة رضي الله عنها في صفة غسل النبي ﷺ من الجنابة. (البخاري ٢٤٨، ومسلم ٣١٦)",steps:[
{k:"heart",t:"النية والتسمية",d:"تنوي بقلبك رفع الحدث الأكبر، وتقول: بسم الله.",tag:"لازم",src:"«إنما الأعمال بالنيات» متفق عليه"},
{k:"hand",t:"غسل الكفّين والفرج",d:"تغسل كفّيك، ثم تغسل فرجك وما أصابه الأذى.",tag:"سنة",src:"البخاري ٢٤٩، ومسلم ٣١٧"},
{k:"drop",t:"الوضوء",d:"تتوضأ وضوءك للصلاة.",tag:"سنة",src:"البخاري ٢٤٨"},
{k:"drop",t:"إفاضة الماء على الرأس",d:"تخلّل شعرك بالماء حتى تُروي أصوله، ثم تصبّ على رأسك ثلاث مرات.",tag:"سنة",src:"البخاري ٢٤٨"},
{k:"drop",t:"تعميم الجسد",d:"تفيض الماء على سائر جسدك، تبدأ بالشقّ الأيمن ثم الأيسر، حتى يعمّ الماء جميع البدن.",tag:"ركن",src:"البخاري ٢٤٨، ومسلم ٣١٦"}],
notes:["الركن في الغسل: النية وتعميم البدن بالماء، وما سوى ذلك من الكمال والسنة."]},
{id:"sahw",title:"سجود السهو",sub:"إذا زدت أو نقصت أو شككت في صلاتك",intro:"سجود السهو سجدتان كسجود الصلاة، يجبر بهما المصلي ما وقع في صلاته من زيادة أو نقص أو شك.",steps:[
{k:"sit",t:"إذا نقصت واجبًا",d:"مثل أن تنسى التشهد الأول وتقوم للركعة الثالثة: تُكمل صلاتك، فإذا انتهيت من التشهد الأخير سجدت سجدتين قبل أن تسلّم، ثم تسلّم.",tag:"سنة",src:"حديث عبد الله بن بُحينة: البخاري ٨٢٩، ومسلم ٥٧٠"},
{k:"salam",t:"إذا سلّمت قبل التمام أو زدت",d:"إذا سلّمت قبل تمام صلاتك ثم تذكّرت قريبًا، تقوم فتأتي بما بقي، ثم تسلّم، ثم تسجد سجدتين، ثم تسلّم.",tag:"سنة",src:"حديث ذي اليدين: البخاري ١٢٢٩، ومسلم ٥٧٣"},
{k:"heart",t:"إذا شككت",d:"إذا شككت كم صلّيت: ثلاثًا أم أربعًا، فاطرح الشكّ وابنِ على الأقل لأنه المتيقَّن، ثم اسجد سجدتين قبل أن تسلّم.",tag:"سنة",src:"«فليطرح الشك وليبنِ على ما استيقن» مسلم ٥٧١"},
{k:"down",t:"صفة السجدتين",d:"تكبّر وتسجد، وتقول ما تقوله في سجود الصلاة، ثم تكبّر وتجلس، ثم تسجد الثانية كذلك.",tag:"سنة",src:"البخاري ١٢٢٩"}],
notes:["من سها عن واجب أو زاد سهوًا جبره بسجود السهو، أما الأركان كالركوع والسجود فلا بد من الإتيان بها.","المأموم يتابع إمامه في سجود السهو."]},
{id:"janaza",title:"صلاة الجنازة",sub:"أربع تكبيرات بلا ركوع ولا سجود",intro:"عن أبي هريرة رضي الله عنه أن رسول الله ﷺ نعى النجاشي في اليوم الذي مات فيه، فصفّ بهم وكبّر عليه أربع تكبيرات. (البخاري ١٣٣٣)",steps:[
{k:"stand",t:"النية والتكبيرة الأولى",d:"تقف مستقبل القبلة والجنازة أمامك، وتنوي بقلبك، وتكبّر، ثم تستعيذ وتقرأ الفاتحة سرًّا.",say:"اللهُ أَكْبَرُ",tag:"ركن",src:"البخاري ١٣٣٥؛ النسائي ١٩٨٩"},
{k:"stand",t:"التكبيرة الثانية",d:"تكبّر، ثم تصلّي على النبي ﷺ بالصلاة الإبراهيمية كما في التشهد.",say:"اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ...",tag:"ركن",src:"حديث أبي أمامة بن سهل عن رجل من الصحابة: رواه الشافعي في «الأم» والبيهقي (٤/٣٩)، وصحح إسناده الألباني في «إرواء الغليل»"},
{k:"heart",t:"التكبيرة الثالثة",d:"تكبّر، ثم تدعو للميت بإخلاص، ومن الوارد:",say:"اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ",tag:"ركن",src:"مسلم ٩٦٣"},
{k:"salam",t:"التكبيرة الرابعة والتسليم",d:"تكبّر، وتقف قليلًا، ثم تسلّم عن يمينك.",say:"السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ",tag:"ركن",src:"النسائي ١٩٨٩"}],
notes:["تقول للأنثى: «اللهم اغفر لها وارحمها...» بضمير المؤنث.","صلاة الجنازة فرض كفاية، وفيها أجر عظيم: «من شهد الجنازة حتى يُصلَّى عليها فله قيراط» (متفق عليه)."]},
{id:"safar",title:"صلاة المسافر",sub:"القصر والجمع",intro:"قال النبي ﷺ عن القصر: «صَدَقَةٌ تَصَدَّقَ اللهُ بِهَا عَلَيْكُمْ، فَاقْبَلُوا صَدَقَتَهُ». (مسلم ٦٨٦)",steps:[
{k:"stand",t:"القصر",d:"تصلّي الصلاة الرباعية (الظهر والعصر والعشاء) ركعتين. أما الفجر والمغرب فلا تُقصران.",tag:"سنة",src:"مسلم ٦٨٦"},
{k:"check",t:"الجمع",d:"يجوز للمسافر أن يجمع بين الظهر والعصر، وبين المغرب والعشاء، في وقت إحداهما.",tag:"رخصة",src:"البخاري ١١٠٧، ومسلم ٧٠٥"},
{k:"salam",t:"متى يبدأ ومتى ينتهي",d:"تبدأ رخصة القصر إذا خرجت من بلدك مسافرًا، وتنتهي إذا رجعت إليه. وإذا صلّيت خلف إمام مقيم أتممت معه.",tag:"تنبيه",src:"فعل النبي ﷺ والصحابة"}],
notes:["مسافة القصر عند جمهور العلماء نحو ٨٠ كيلومترًا، وفي المسألة خلاف بين أهل العلم."]},
{id:"marid",title:"صلاة المريض",sub:"«فاتقوا الله ما استطعتم»",intro:"قال النبي ﷺ لعمران بن حصين: «صَلِّ قَائِمًا، فَإِنْ لَمْ تَسْتَطِعْ فَقَاعِدًا، فَإِنْ لَمْ تَسْتَطِعْ فَعَلَى جَنْبٍ». (البخاري ١١١٧)",steps:[
{k:"stand",t:"قائمًا إن استطعت",d:"إذا استطعت القيام صلّيت قائمًا، ولو مستندًا إلى جدار أو عصا.",tag:"ركن",src:"البخاري ١١١٧"},
{k:"sit",t:"قاعدًا",d:"إذا شقّ عليك القيام صلّيت جالسًا، وتركع وتسجد إن استطعت، وإلا أومأت برأسك وجعلت السجود أخفض من الركوع.",tag:"رخصة",src:"البخاري ١١١٧"},
{k:"down",t:"على جنبك",d:"إذا لم تستطع الجلوس صلّيت على جنبك الأيمن ووجهك إلى القبلة، وتومئ برأسك.",tag:"رخصة",src:"البخاري ١١١٧"},
{k:"heart",t:"لا تترك الصلاة",d:"لا تسقط الصلاة عن المريض ما دام عقله معه، فيصلّي على قدر استطاعته، ويجوز له الجمع إذا شقّ عليه أداء كل صلاة في وقتها.",tag:"تنبيه",src:"﴿فَاتَّقُوا اللَّهَ مَا اسْتَطَعْتُمْ﴾ التغابن ١٦"}],
notes:["إذا عجز المريض عن الوضوء تيمّم."]}
];
window.__learnData=L;
var root=null;
function close(silent){if(!root)return;root.remove();root=null;document.documentElement.classList.remove("wp-open");if(!silent&&history.state&&history.state.lr)history.back()}
addEventListener("popstate",function(){if(root&&!(history.state&&history.state.lr))close(true)});
function shell(t,s){if(root)close(true);root=document.createElement("div");root.className="wp-page tl-page lr-page";root.id="learnPage";root.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>'+t+'</h1><p>'+s+'</p></div></header><div class="wp-body kd-body"></div>';document.body.appendChild(root);document.documentElement.classList.add("wp-open");root.querySelector(".wp-back").onclick=function(){close()};requestAnimationFrame(function(){root&&root.classList.add("in")});setTimeout(function(){root&&root.classList.add("in")},60);if(!history.state||!history.state.lr)try{history.pushState({lr:1},"","/learn")}catch(e){}return root.querySelector(".kd-body")}
function list(){var b=shell("تعليم العبادات","خطوة بخطوة من القرآن والسنة");b.innerHTML=L.map(function(x,i){return'<button type="button" class="lr-card" data-i="'+i+'"><span class="lr-num">'+ic(x.steps[0].k==="heart"?"drop":"stand")+'</span><span class="kd-ct"><b>'+x.title+'</b><small>'+x.sub+' · '+AR(x.steps.length)+' خطوات</small></span></button>'}).join("")+'<p class="kd-note">مأخوذ من نصوص القرآن والصحيحين والسنن، مع ذكر المصدر تحت كل خطوة.</p>';b.onclick=function(e){var c=e.target.closest(".lr-card");if(c)one(+c.dataset.i,-1)}}
function one(i,p){var x=L[i],N=x.steps.length,b=root.querySelector(".kd-body");root.querySelector(".wp-h h1").textContent=x.title;root.querySelector(".wp-h p").textContent=x.sub;
 function prog(){return'<div class="kd-prog">'+x.steps.map(function(_,k){return'<i class="'+(k<=p?"on":"")+'"></i>'}).join("")+'</div>'}
 function draw(){if(p<0){b.innerHTML='<section class="lr-intro">'+esc(x.intro)+'</section><ol class="lr-list">'+x.steps.map(function(s,k){return'<li><button type="button" data-go="'+k+'"><span class="lr-n">'+AR(k+1)+'</span><span>'+esc(s.t)+'</span><em class="lr-tag t-'+s.tag+'">'+s.tag+'</em></button></li>'}).join("")+'</ol>'+(x.notes?'<section class="kd-learn"><h2>تنبيهات</h2><ul>'+x.notes.map(function(n){return'<li>'+esc(n)+'</li>'}).join("")+'</ul></section>':'')+'<div class="kd-nav"><button type="button" class="btn btn-primary" data-k="next">ابدأ خطوة بخطوة</button></div>'}
  else if(p<N){var s=x.steps[p];b.innerHTML=prog()+'<section class="lr-step"><div class="lr-big">'+ic(s.k)+'<span>'+AR(p+1)+'</span></div><h2>'+esc(s.t)+' <em class="lr-tag t-'+s.tag+'">'+s.tag+'</em></h2><p class="kd-text">'+esc(s.d)+'</p>'+(s.say?'<p class="lr-say">'+esc(s.say)+'</p>':'')+'<p class="kd-src">المصدر: '+esc(s.src)+'</p></section><div class="kd-nav"><button type="button" class="btn btn-ghost" data-k="prev">السابق</button><button type="button" class="btn btn-primary" data-k="next">'+(p<N-1?"التالي":"تمّ ✓")+'</button></div>'}
  else{b.innerHTML=prog()+'<section class="kd-learn"><h2>أحسنت! أتممت «'+esc(x.title)+'»</h2><ul>'+(x.notes||[]).map(function(n){return'<li>'+esc(n)+'</li>'}).join("")+'</ul></section><div class="kd-nav"><button type="button" class="btn btn-ghost" data-k="restart">من البداية</button><button type="button" class="btn btn-primary" data-k="list">كل الدروس</button></div>'}
  try{root.scrollTo(0,0)}catch(e){}}
 b.onclick=function(e){var g=e.target.closest("[data-go]");if(g){p=+g.dataset.go;draw();return}var k=e.target.closest("[data-k]");if(!k)return;var a=k.dataset.k;if(a==="next"){p++;draw()}else if(a==="prev"){p--;draw()}else if(a==="restart"){p=-1;draw()}else if(a==="list")list()};
 var sx=null;b.ontouchstart=function(e){sx=e.touches[0].clientX};b.ontouchend=function(e){if(sx==null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60){if(dx>0&&p<N){p++;draw()}else if(dx<0&&p>-1){p--;draw()}}};
 draw()}
window.__openLearn=function(id){list();if(id){for(var i=0;i<L.length;i++)if(L[i].id===id)one(i,-1)}};
function drawer(){var p=document.querySelector(".dr2 .dr-p");if(!p||p.querySelector('[data-n="learn"]'))return;var ref=p.querySelector('[data-n="kids"]')||p.querySelector('[data-n="tools"]');if(!ref)return;var a=ref.cloneNode(true);a.dataset.n="learn";a.removeAttribute("id");a.removeAttribute("href");var l=a.querySelector(".dr-l");if(l)l.textContent="تعليم العبادات";var s=a.querySelector("svg");if(s)s.innerHTML=IC.drop;ref.after(a);a.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();var x=p.querySelector(".dr-x");x&&x.click();setTimeout(list,150)},true)}
function tile(){if(document.getElementById("lrTile"))return;var ref=document.getElementById("kdHome");if(!ref)return;var c=ref.cloneNode(true);c.id="lrTile";var leaves=[].filter.call(c.querySelectorAll("*"),function(n){return n.children.length===0&&n.textContent.trim()});if(leaves[0])leaves[0].textContent="تعليم العبادات";if(leaves[1])leaves[1].textContent="الوضوء والصلاة";c.querySelector(".l2-si")&&delete c.querySelector(".l2-si").dataset.t;c.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();list()},true);ref.parentElement.insertBefore(c,ref.nextSibling)}
function boot(){drawer();tile();if(location.pathname.replace(/\/$/,"")==="/learn")setTimeout(list,300)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
var T;__wOnDom(function(){clearTimeout(T);T=setTimeout(function(){drawer();tile()},0)});
})();

/*mv-tidy*/(function(){
function dl(){if(window.__WIRD_NATIVE){document.documentElement.classList.add("mv-offline");return}/* التطبيق فيه المصحف كامل */var b=document.querySelector("#quranCard .qk-dl");if(!b||b.dataset.ck)return;b.dataset.ck=1;try{caches.open("wird-mushaf-v1").then(function(c){return c.keys()}).then(function(k){if(k.length>=600)document.documentElement.classList.add("mv-offline")})}catch(e){}}
function run(){dl()}
__wOnDom(run);
})();

/*mv-jump*/(function(){
var N=["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"],META=null;
function nz(s){return String(s).replace(/[\u064B-\u0652\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/^(سوره|سورة)\s*/,"").replace(/^ال/,"").trim()}
var NZ=N.map(nz);
function dg(s){return String(s).replace(/[٠-٩]/g,__en).replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d)})}
var ar=__ar;
async function meta(){if(!META)META=await (await fetch("/mushaf/meta.json")).json();return META}
async function resolve(q){q=dg(q).trim();if(!q)return null;var m=await meta(),P=m.p,J=m.j;
 var jm=q.match(/^(?:الجزء|جزء|ج)\s*(\d+)$/);if(jm){var k=+jm[1];if(k<1||k>30)return {err:"الأجزاء من ١ إلى ٣٠"};for(var s=0;s<114;s++)for(var a=0;a<J[s].length;a++)if(J[s][a]===k)return {p:P[s][a],l:"الجزء "+ar(k)}}
 var sa=q.match(/^(\d+)\s*[:：\-\/ ]\s*(\d+)$/);if(sa)return ay(+sa[1],+sa[2],P);
 if(/^\d+$/.test(q)){var p=+q;return p>=1&&p<=604?{p:p,l:"صفحة "+ar(p)}:{err:"الصفحات من ١ إلى ٦٠٤"}}
 var nm=q.match(/^(.*?)\s*(\d+)?$/),key=nz(nm[1]),i=NZ.indexOf(key);if(i<0)i=NZ.findIndex(function(x){return x.indexOf(key)===0});if(i<0)return {err:"لم أجد سورة بهذا الاسم"};
 return ay(i+1,nm[2]?+nm[2]:1,P)}
function ay(s,a,P){if(s<1||s>114)return {err:"السور من ١ إلى ١١٤"};if(a<1||a>P[s-1].length)return {err:"سورة "+N[s-1]+" "+ar(P[s-1].length)+" آية"};return {p:P[s-1][a-1],l:"سورة "+N[s-1]+" · آية "+ar(a)}}

window.__mvResolve=resolve;
})();

/*mp-hint*/(function(){function h(){var b=document.querySelector(".mp-book .mp-w");if(!b)return;try{if(localStorage.getItem("wird-mp-hint"))return;localStorage.setItem("wird-mp-hint","1")}catch(e){return}var t=document.createElement("div");t.className="mp-hint";t.textContent="اضغط على أي كلمة لعرض الآية وتفسيرها الميسّر";document.body.appendChild(t);setTimeout(function(){t.classList.add("out")},4200);setTimeout(function(){t.remove()},5000)}
__wOnDom(h)})();

/*nt-pro*/(function(){
var AR=__ar;
var PRS=[["fajr","الفجر","#3fb27f"],["dhuhr","الظهر","#f0a03c"],["asr","العصر","#4aa3df"],["maghrib","المغرب","#c058c9"],["isha","العشاء","#7d7ff0"]];
var EXT=[["sunrise","قبل الشروق","تنبيه قبل خروج وقت الفجر بـ١٥ دقيقة","#f3c13a"],["morning","أذكار الصباح","بعد الفجر","#5cc0e8"],["duha","صلاة الضحى","منتصف الضحى","#f0a03c"],["evening","أذكار المساء","بعد العصر","#8a8cf5"],["kahf","سورة الكهف","يوم الجمعة","#3fb27f"],["sleep","أذكار النوم","قبل النوم","#6b7cd6"],["lastthird","الثلث الأخير","وقت الدعاء والقيام","#4f6fd8"],["white","الأيام البيض","تذكير بالصيام ليلة ١٣ و١٤ و١٥","#41c3b0"]];
var IC={fajr:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M9.5 6.5 12 4l2.5 2.5"/>',dhuhr:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',asr:'<path d="M17 18H7a4 4 0 1 1 1-7.9A5 5 0 0 1 18 11a3.5 3.5 0 0 1-1 7z"/><path d="M16 4v1.5M20 6.5l-1 1"/>',maghrib:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 9V4M9.5 6.5 12 9l2.5-2.5"/>',isha:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',sunrise:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v3M5 11l2 1M19 11l-2 1"/>',morning:'<path d="M4 17h16M4 20h16M7 14a5 5 0 0 1 10 0"/>',duha:'<circle cx="12" cy="12" r="3.5"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/>',evening:'<path d="M4 17h16M4 20h16M15 7a5 5 0 1 0 2 7 4 4 0 0 1-2-7z"/>',kahf:'<path d="M4 19V9a8 6 0 0 1 16 0v10M9 19v-5a3 3 0 0 1 6 0v5"/>',sleep:'<path d="M18 15A7 7 0 1 1 9 5a5.5 5.5 0 0 0 9 10zM15 4h3l-3 3h3"/>',lastthird:'<path d="M17 14A7 7 0 1 1 9 5a5.5 5.5 0 0 0 8 9zM18 4l.6 1.4L20 6l-1.4.6L18 8l-.6-1.4L16 6l1.4-.6z"/>',white:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/><circle cx="12" cy="15" r="2"/>'};
var ic=function(k,c){return'<span class="nt-ic" style="--c:'+c+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg></span>'};
function St(){var s=window.__wirdPush&&__wirdPush.state();if(!s){try{s=JSON.parse(localStorage.getItem("wird-push")||"{}")}catch(e){s={}}}s.pr=s.pr||{};s.cfg=s.cfg||{};return s}
var syncT;function save(){var s=St();try{localStorage.setItem("wird-push",JSON.stringify(s))}catch(e){}clearTimeout(syncT);syncT=setTimeout(function(){try{if(s.on&&window.__wirdPush)__wirdPush.sync(true)}catch(e){}},600)}
function C(p){var s=St();return s.cfg[p]||(s.cfg[p]={})}
function A(){return window.__ADHANS||{}}
function sndName(k){var a=A()[k];if(!a)return"";return a.n.replace(/ \(.*\)$/,"").replace(/^تكبير فقط — (.*)$/,"$1 · تكبير")}
function effSnd(p){var c=C(p);return c.sound||St().sound||"none"}
function fmt(h){if(!isFinite(h))return"";h=((h%24)+24)%24;var H=Math.floor(h),m=Math.round((h-H)*60);if(m===60){H=(H+1)%24;m=0}var ap=H<12?"ص":"م",h12=H%12||12;return AR(h12+":"+(m<10?"0":"")+m)+" "+ap}
function times(){try{return prayerDay(0).t}catch(e){return{}}}
function page(t,s,cls){var el=document.createElement("div");el.className="wp-page tl-page nt-page "+(cls||"");el.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1></h1><p></p></div></header><div class="wp-body nt-body"></div>';el.querySelector("h1").textContent=t;el.querySelector("p").textContent=s;el.querySelector(".wp-back").onclick=function(){stopPv();el.classList.remove("in");setTimeout(function(){el.remove();if(!document.querySelector(".wp-page"))document.documentElement.classList.remove("wp-open");refresh()},180)};document.body.appendChild(el);document.documentElement.classList.add("wp-open");requestAnimationFrame(function(){el.classList.add("in")});setTimeout(function(){el.classList.add("in")},60);return{el:el,b:el.querySelector(".nt-body")}}
var pv=null;function stopPv(){if(pv){pv.pause();pv=null}document.querySelectorAll(".nt-play.on").forEach(function(b){b.classList.remove("on")})}
function play(p,k,btn){if(btn.classList.contains("on")){stopPv();return}stopPv();var u=(window.__adhanFor&&__adhanFor(p,k))||(A()[k]&&A()[k].u);if(!u)return;pv=new Audio(u);pv.play().catch(function(){});btn.classList.add("on");pv.onended=pv.onpause=function(){btn.classList.remove("on")}}
var sw=function(on,attr){return'<button type="button" class="nt-sw'+(on?" on":"")+'" role="switch" aria-checked="'+(!!on)+'" '+attr+'><i></i></button>'};
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
var main=null;
function cardP(p){var s=St(),c=C(p),t=times(),on=!!s.pr[p[0]];var k=p[0],pre=c.pre!=null?+c.pre:(+s.pre||0),iq=+c.iq||0;var tags=[];if(pre)tags.push("قبل "+AR(pre)+" د");if(iq)tags.push("إقامة +"+AR(iq));return'<div class="nt-card'+(on?"":" off")+'" data-p="'+k+'" role="button" tabindex="0">'+ic(k,p[2])+'<div class="nt-tx"><b>'+p[1]+'</b><span class="nt-time">'+fmt(t[k])+'</span><small>'+(on?(sndName(effSnd(k))||"صامت")+(tags.length?" · "+tags.join(" · "):""):"متوقف")+'</small></div>'+sw(on,'data-t="'+k+'" aria-label="تنبيه '+p[1]+'"')+'</div>'}
function cardE(e){var s=St(),on=!!s[e[0]];return'<div class="nt-card nt-e'+(on?"":" off")+'" role="button" tabindex="0" aria-pressed="'+on+'">'+ic(e[0],e[3])+'<div class="nt-tx"><b>'+e[1]+'</b><small>'+e[2]+'</small></div>'+sw(on,'data-x="'+e[0]+'" aria-label="'+e[1]+'"')+'</div>'}
function renderMain(){if(!main)return;var b=main.b;b.innerHTML='<div class="nt-rdy"></div>'+'<h2 class="nt-h">الصلوات</h2><div class="nt-grid">'+PRS.map(cardP).join("")+cardE(EXT[0])+'</div><h2 class="nt-h">الأذكار والتذكيرات</h2><div class="nt-grid">'+EXT.slice(1).map(cardE).join("")+'</div>'+(ios?'<p class="nt-note">على الآيفون يصل إشعار الأذان بصوت التنبيه المعتاد في جهازك، لأن أبل لا تسمح لتطبيقات الويب بصوت خاص. افتح الإشعار ليُشغَّل الأذان الذي اخترته كاملًا.</p>':'<p class="nt-note">الأذان الذي تختاره لكل صلاة يُشغَّل عند دخول الوقت والتطبيق مفتوح، أو عند فتح الإشعار.</p>');bindRdy()}
function bindRdy(){var r=main&&main.b.querySelector(".nt-rdy");if(r&&window.__wirdReady)__wirdReady.card(r,{off:true})}
function refresh(){renderMain()}
function openMain(){main=page("تنبيهات كل صلاة","لكل صلاةٍ أذانُها وتنبيهُها");main.el.querySelector(".wp-back").addEventListener("click",function(){main=null});renderMain();main.b.addEventListener("click",function(e){var s=St(),t=e.target.closest("[data-t]"),x=e.target.closest("[data-x]");if(t){e.stopPropagation();var k=t.dataset.t;s.pr[k]=s.pr[k]?0:1;save();renderMain();return}if(x){e.stopPropagation();var q=x.dataset.x;s[q]=s[q]?0:1;save();renderMain();return}var c=e.target.closest(".nt-card[data-p]");if(c)detail(c.dataset.p)})}
function chips(cur,list,attr,lbl){return'<div class="nt-chips">'+list.map(function(v){return'<button type="button" class="nt-chip'+(+cur===v?" on":"")+'" '+attr+'="'+v+'">'+lbl(v)+'</button>'}).join("")+'</div>'}
function detail(k){var P=PRS.find(function(x){return x[0]===k}),pg=page("صلاة "+P[1],"اليوم "+fmt(times()[k]),"nt-d");function draw(){var s=St(),c=C(k),on=!!s.pr[k],pre=c.pre!=null?+c.pre:(+s.pre||0),iq=+c.iq||0,cur=c.sound||"";var keys=Object.keys(A()).filter(function(x){return x!=="none"});
 pg.b.innerHTML='<div class="nt-row nt-big">'+ic(k,P[2])+'<div class="nt-tx"><b>تنبيه صلاة '+P[1]+'</b><small>'+(on?"مفعّل":"متوقف")+'</small></div>'+sw(on,'data-t="1" aria-label="تنبيه"')+'</div>'+
 '<section class="nt-sec'+(on?"":" dim")+'"><h3>تنبيه قبل الوقت</h3>'+chips(pre,[0,5,10,15,20,30],"data-pre",function(v){return v?AR(v)+" د":"لا"})+'<p class="nt-hint">'+(pre?"سيصلك تنبيهان: قبل الوقت بـ"+AR(pre)+" دقائق، وعند الأذان.":"تنبيه واحد عند دخول الوقت.")+'</p></section>'+
 '<section class="nt-sec'+(on?"":" dim")+'"><h3>صوت الأذان</h3><div class="nt-list">'+
 '<div class="nt-opt'+(cur===""?" on":"")+'" data-s=""><span class="nt-rd"></span><div class="nt-tx"><b>الافتراضي</b><small>'+(sndName(s.sound)||"صامت")+'</small></div>'+(s.sound&&s.sound!=="none"?'<button type="button" class="nt-play" data-pl="'+s.sound+'" aria-label="استماع"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>':'')+'</div>'+
 keys.map(function(x){return'<div class="nt-opt'+(cur===x?" on":"")+'" data-s="'+x+'"><span class="nt-rd"></span><div class="nt-tx"><b>'+sndName(x)+'</b>'+(k==="fajr"&&/^m/.test(x)&&(window.__ADHL||[]).some(function(a){return"m"+a.id===x&&a.fajr})?'<small>أذان الفجر</small>':'')+'</div><button type="button" class="nt-play" data-pl="'+x+'" aria-label="استماع"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button></div>'}).join("")+
 '<div class="nt-opt'+(cur==="none"?" on":"")+'" data-s="none"><span class="nt-rd"></span><div class="nt-tx"><b>بدون أذان</b><small>إشعار فقط</small></div></div></div>'+(k==="fajr"?'<p class="nt-hint">إن كان للمؤذن أذانٌ للفجر مرفوع، يُشغَّل تلقائيًا في الفجر.</p>':'')+'</section>'+
 '<section class="nt-sec'+(on?"":" dim")+'"><h3>تنبيه الإقامة</h3>'+chips(iq,[0,10,15,20,25,30],"data-iq",function(v){return v?"+"+AR(v)+" د":"لا"})+'<p class="nt-hint">'+(iq?"الإقامة "+fmt(times()[k]+iq/60)+"، ويصلك تنبيه قبلها بـ٥ دقائق.":"المعتاد في السعودية: الفجر ٢٥، المغرب ١٠، والباقي ٢٠ دقيقة.")+'</p></section>'+
 '<button type="button" class="btn btn-ghost nt-all" data-all="1">تطبيق هذه الإعدادات على كل الصلوات</button>'+(ios?'<p class="nt-note">على الآيفون: الإشعار بصوت جهازك، والأذان المختار يُشغَّل عند فتحه.</p>':'')}
 draw();pg.b.addEventListener("click",function(e){var s=St(),c=C(k),pl=e.target.closest("[data-pl]");if(pl){e.stopPropagation();play(k,pl.dataset.pl,pl);return}var t=e.target.closest("[data-t]");if(t){s.pr[k]=s.pr[k]?0:1;save();draw();return}var pr=e.target.closest("[data-pre]");if(pr){c.pre=+pr.dataset.pre;save();draw();return}var iq=e.target.closest("[data-iq]");if(iq){c.iq=+iq.dataset.iq;save();draw();return}var o=e.target.closest("[data-s]");if(o){stopPv();c.sound=o.dataset.s;if(!c.sound)delete c.sound;save();draw();return}if(e.target.closest("[data-all]")){PRS.forEach(function(x){if(x[0]===k)return;var d=C(x[0]);d.pre=c.pre;d.iq=c.iq;if(c.sound)d.sound=c.sound;else delete d.sound});save();try{toast("تم تطبيقها على كل الصلوات")}catch(x){}}})}
window.__openNotif=openMain;
/* صفحة «صوت الأذان»: رابط لإعدادات كل صلاة تحت بطاقة الجاهزية */
function entry(){var sec=document.getElementById("st-adhan");if(!sec||sec.querySelector(".nt-entry"))return;var a=document.createElement("button");a.type="button";a.className="nt-entry";a.innerHTML='<span class="nt-ic" style="--c:#d8b86c"><svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/></svg></span><span class="nt-tx"><b>إعدادات كل صلاة</b><small>أذان أو تنبيه، والتنبيه قبل الأذان، والإقامة، وتذكيرات الأذكار</small></span><span class="nt-ch">‹</span>';a.onclick=openMain;(sec.querySelector("#azReady")||sec.firstElementChild).after(a)}
__wOnDom(entry);
})();
/* بطاقة التذكير كلها تقلب المفتاح (مش المفتاح الصغير بس)، زي بطاقات الصلوات */
document.addEventListener("click",function(e){var c=e.target.closest&&e.target.closest(".nt-card.nt-e");if(!c||e.target.closest("[data-x]"))return;var x=c.querySelector("[data-x]");if(x)x.click()});
document.addEventListener("keydown",function(e){if(e.key!=="Enter"&&e.key!==" ")return;var c=e.target.closest&&e.target.closest(".nt-card.nt-e");if(!c||e.target!==c)return;e.preventDefault();var x=c.querySelector("[data-x]");if(x)x.click()});

/*st-hub*/(function(){
var P=function(d){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'};
var G=[["الصلاة والأذان",[
 ["st-prayer","الموقع والمواقيت","المدينة وطريقة حساب المواقيت","#3fb27f",'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'],
 ["st-adhan","الأذان","التفعيل والصوت والخطوات الناقصة","#f0a03c",'<path d="M4 10v4h4l5 4V6L8 10H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'],
 ["notif","تنبيهات كل صلاة","أذان أو تنبيه، قبل الأذان، الإقامة، والأذكار","#d8b86c",'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/>'],
 ["st-alarm","منبّه الفجر","تنبيه مستمر مع غفوة حتى تستيقظ","#ff9f0a",'<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 2M5 4 3 6M19 4l2 2"/>'],
 ["st-dr","ذكر الساعة","ذكر قصير كل ساعة يُعدّ من الإشعار","#5cc0e8",'<path d="M12 3a9 9 0 1 0 9 9M12 7v5l3 3M17 3v4h4"/>'],
 ["st-fast","تذكير الصيام","الإثنين والخميس والأيام البيض والمواسم","#41c3b0",'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>'],
 ["st-remind","إضافة إلى التقويم","الأذكار والصلاة والسنن في تقويم جهازك","#8a8cf5",'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M12 13v4M10 15h4"/>']]],
["القراءة والمظهر",[
 ["st-look","المظهر","الألوان والخطوط والشكل والوضع الليلي","#c058c9",'<path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z"/>'],
 ["st-qari","المصحف والقارئ","صوت التلاوة واتجاه تقليب الصفحات","#4aa3df",'<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13"/>']]],
["البيانات والتطبيق",[
 ["st-data","النسخ الاحتياطي والبيانات","حفظ وِردك واستعادته ومسح التقدّم","#7d7ff0",'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3 3 7 3s7-1.3 7-3"/>'],
 ["x-setup","معالج الإعداد","المواقيت والأذان والتذكيرات خطوة بخطوة","#2f8a64",'<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/><path d="M12 8v4l3 2"/>'],
 ["st-about","عن وِرد","المبادئ والمصادر والتواصل","#9aa3ad",'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>']]]];
/* أي صفحة إعدادات تتقفل بأي طريقة (رجوع، الشريط السفلي، إغلاق الكل) لازم قسمها يرجع مكانه، وإلا يضيع ومتفتحش مرة أخرى */
var live=[];__wOnDom(function(){for(var i=live.length-1;i>=0;i--)if(!live[i][0].isConnected){live[i][1]();live.splice(i,1)}});
function open(id,t,s){if(id==="notif"){window.__openNotif&&__openNotif();return}if(id==="st-prayer"){window.__openPrayerSettings&&__openPrayerSettings();return}if(id==="x-setup"){window.__closeOverlays&&__closeOverlays();setTimeout(function(){window.__openSetup&&__openSetup()},250);return}var sec=document.getElementById(id);if(!sec)return;/* مكان القسم الأصلي: تعليق من غير id، لكي ما يبقاش فيه نسختين بنفس الاسم (الكود اللي بيدوّر بالـid كان بيلاقي المكان الفاضي ويبني فيه نسخة مرة أخرىة مخفية، والحفظ يروح لها) */var ph=document.createComment("sh:"+id);sec.before(ph);var el=document.createElement("div");el.className="wp-page tl-page nt-page sh-page";el.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1></h1><p></p></div></header><div class="wp-body nt-body"></div>';el.querySelector("h1").textContent=t;el.querySelector("p").textContent=s;var b=el.querySelector(".nt-body");sec.hidden=false;b.appendChild(sec);function back(){if(ph.parentNode)ph.replaceWith(sec)}live.push([el,back]);/* الشريط السفلي و«إغلاق الكل» بيشيلوا الصفحة بـ remove(): نرجّع القسم في نفس اللحظة قبل ما أي كود يلاحظ غيابه */el.remove=function(){back();Element.prototype.remove.call(el)};el.querySelector(".wp-back").onclick=function(){el.classList.remove("in");setTimeout(function(){back();el.remove();if(!document.querySelector(".wp-page"))document.documentElement.classList.remove("wp-open")},180)};document.body.appendChild(el);document.documentElement.classList.add("wp-open");requestAnimationFrame(function(){el.classList.add("in")});setTimeout(function(){el.classList.add("in")},60)}
function build(st){if(st.querySelector(".sh-hub"))return;var body=st.querySelector(".st-body");if(!body)return;st.classList.add("hub");var h=document.createElement("div");h.className="sh-hub";var v=(st.querySelector(".st-ver")||{}).textContent||"";h.innerHTML=G.map(function(g){return'<div class="sh-g"><h2>'+g[0]+'</h2><div class="sh-list">'+g[1].filter(function(r){return window.__WIRD_NATIVE||(r[0]!=="st-alarm"&&r[0]!=="st-fast")}).map(function(r){return'<button type="button" class="sh-row" data-id="'+r[0]+'"><span class="nt-ic" style="--c:'+r[3]+'">'+P(r[4])+'</span><span class="sh-tx"><b>'+r[1]+'</b><small>'+r[2]+'</small></span><span class="sh-ch">‹</span></button>'}).join("")+'</div></div>'}).join("")+'<p class="sh-ver">'+v+'</p>';h.addEventListener("click",function(e){var r=e.target.closest(".sh-row");if(!r)return;var x=G.flatMap(function(g){return g[1]}).find(function(q){return q[0]===r.dataset.id});open(x[0],x[1],x[2])});body.prepend(h);body.scrollTop=0;/* حالة الأذان فوق القائمة: تظهر بس لو فيه حاجة ناقصة */if(window.__wirdReady){var rc=document.createElement("div");h.prepend(rc);__wirdReady.card(rc,{hideOk:true})}}
/* لازم يتبني في نفس اللحظة اللي الإعدادات بتظهر فيها (مش الفريم اللي بعده) لكي ما يتحركش قدام المستخدم */
new MutationObserver(function(){var st=document.querySelector(".st");st&&build(st)}).observe(document.body,{childList:true});
var s0=document.querySelector(".st");s0&&build(s0);
})();
/*w-mirror*/(function(){if(!window.__WIRD_NATIVE)return;var K=["wird-prayer","wird-mushaf-page","wird-mushaf-sura","wird-last-surah","wird-khatma"];function pl(){return window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdAdhan}var T;function send(){clearTimeout(T);T=setTimeout(function(){var p=pl();if(!p||!p.setData)return;var o={};K.forEach(function(k){o[k]=localStorage.getItem(k)});try{p.setData({items:o})}catch(e){}},400)}var si=Storage.prototype.setItem,ri=Storage.prototype.removeItem;Storage.prototype.setItem=function(k,v){si.apply(this,arguments);if(this===localStorage&&K.indexOf(k)>=0)send()};Storage.prototype.removeItem=function(k){ri.apply(this,arguments);if(this===localStorage&&K.indexOf(k)>=0)send()};send();setTimeout(send,3000);document.addEventListener("visibilitychange",function(){if(document.hidden)send()})})();

/*w-ongoing*/(function(){if(!window.__WIRD_NATIVE)return;
function pl(){return window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdAdhan}
var K="wird-ongoing";function on(){try{return localStorage.getItem(K)==="1"}catch(e){return false}}
function push(){var p=pl();if(p&&p.setOngoing)try{p.setOngoing({on:on()})}catch(e){}}
setTimeout(push,2500);
function add(pg){if(pg.querySelector(".og-box"))return;var h=pg.querySelector("h1");if(!h||h.textContent.trim()!=="الإشعارات")return;var b=pg.querySelector(".nt-body");if(!b)return;
var d=document.createElement("div");d.className="sh-list og-box";d.style.margin="12px 0";
d.innerHTML='<label class="sh-row" data-icon="ongoing" style="cursor:pointer"><span class="nt-ic" style="--c:#41c3b0"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 6h4M9 12h6M12 12v4"/></svg></span><span class="sh-tx"><b>الصلاة القادمة على شاشة القفل</b><small>إشعار ثابت بالصلاة القادمة والوقت المتبقي</small></span><input type="checkbox" class="og-sw"></label>';
var c=d.querySelector("input");c.checked=on();c.onchange=function(){try{localStorage.setItem(K,c.checked?"1":"0")}catch(e){}push();try{toast(c.checked?"سيظهر إشعار الصلاة القادمة":"تم إيقاف الإشعار الثابت")}catch(e){}};
var first=b.firstElementChild;first&&first.nextSibling?b.insertBefore(d,first.nextSibling):b.appendChild(d)}
var KS="wird-respect-silent";function onS(){try{return localStorage.getItem(KS)==="1"}catch(e){return false}}
function pushS(){var p=pl();if(p&&p.setRespectSilent)try{p.setRespectSilent({on:onS()})}catch(e){}}
setTimeout(pushS,2600);
function addS(pg){var og=pg.querySelector(".og-box");if(!og||pg.querySelector(".sl-box"))return;var p=pl();if(!p||!p.setRespectSilent)return;
var d=document.createElement("div");d.className="sh-list sl-box";d.style.margin="12px 0";
d.innerHTML='<label class="sh-row" data-icon="silent" style="cursor:pointer"><span class="nt-ic" style="--c:#8a8cf5"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10H4zM17 9l4 6M21 9l-4 6"/></svg></span><span class="sh-tx"><b>احترام الوضع الصامت</b><small>إذا كان الهاتف صامتًا أو هزّازًا يظهر إشعار الصلاة بدون صوت الأذان</small></span><input type="checkbox"></label>';
var c=d.querySelector("input");c.checked=onS();c.onchange=function(){try{localStorage.setItem(KS,c.checked?"1":"0")}catch(e){}pushS();try{toast(c.checked?"لن يُرفع الأذان والهاتف صامت":"سيُرفع الأذان حتى والهاتف صامت")}catch(e){}};
og.parentNode.insertBefore(d,og.nextSibling)}
__wOnDom(function(){document.querySelectorAll(".nt-page").forEach(function(pg){add(pg);addS(pg)})});
})();
/*sh-seg*/(function(){
/* صفحات الإعدادات الفرعية تُفتح خارج نافذة الإعدادات، فأزرار الاختيار [data-seg] (المظهر، حجم الخط، الأرقام، اتجاه التقليب…)
   تفقد المستمع المفوَّض على النافذة. نمرّر الضغطة إلى زر وسيط داخل النافذة ليعمل نفس المنطق. */
function proxy(){var st=document.querySelector(".st");if(!st)return null;var p=st.querySelector(".sh-proxy");if(!p){p=document.createElement("div");p.className="sh-proxy";p.hidden=true;p.innerHTML='<button type="button"></button>';(st.querySelector(".st-body")||st).appendChild(p)}return p.firstChild}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".sh-page [data-seg]");if(!b)return;var x=proxy();if(!x)return;
b.parentElement.querySelectorAll("button").forEach(function(o){o.setAttribute("aria-checked",o===b)});
x.dataset.seg=b.dataset.seg;x.dataset.v=b.dataset.v;x.click()},true);
})();

/*skin-ios*/(function(){var K="wird-skin";function get(){try{return localStorage.getItem(K)||"classic"}catch(e){return"classic"}}
document.documentElement.classList.toggle("ios",get()==="ios");
/* صف «نمط التصميم» اتنقل لصفحة تخصيص المظهر (ui/core/47-look.js) */
})();
(function(){var R=document.documentElement;function btn(t){var s=document.getElementById("st-look");if(!s)return null;return[].find.call(s.querySelectorAll("button"),function(b){return b.textContent.trim()===t})}
function fix(){var p=btn("ورقي");if(p)p.classList.add("m-sepia");if(R.classList.contains("ios")&&R.classList.contains("sepia")){var l=btn("فاتح");if(l){l.click()}else{R.classList.remove("sepia");try{localStorage.setItem("wird-sepia","false")}catch(e){}}}}
__wOnDom(fix);new MutationObserver(fix).observe(R,{attributes:true,attributeFilter:["class"]});fix()})();
/*radio*/(function(){
var ST=[
 {id:"makkah",name:"إذاعة القرآن الكريم — مكة المكرمة",sub:"بث مباشر من مكة المكرمة",flag:"🕋",g:0,u:["https://stream.radiojar.com/4wqre23fytzuv","https://edge.mixlr.com/channel/rwumx"]},
 {id:"cairo",name:"إذاعة القرآن الكريم من القاهرة",sub:"مصر — بث مباشر",flag:"🇪🇬",g:0,u:["https://stream.radiojar.com/8s5u5tpdtwzuv"]},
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
var GN=["بث مباشر","القرّاء","السيرة والقصص"];
var FK="wird-radio-fav";function favs(){try{return JSON.parse(localStorage.getItem(FK)||"[]")}catch(e){return[]}}function togFav(id){var f=favs(),i=f.indexOf(id);i<0?f.push(id):f.splice(i,1);try{localStorage.setItem(FK,JSON.stringify(f))}catch(e){}}
var A=null,cur=null,ui=0,tries=0,sleepT=null,sleepAt=0,state="idle";
function st(id){return ST.filter(function(s){return s.id===id})[0]}
function toastx(m){try{toast(m)}catch(e){}}
function play(id){var s=st(id);if(!s)return;if(cur===id&&A&&!A.paused){stop();return}
 stopAudio();cur=id;ui=0;tries=0;start();}
function start(){var s=st(cur);if(!A){A=new (window.__BgAudio||Audio)();A.addEventListener("playing",function(){state="live";tries=0;clearTimeout(A._w);render()});A.addEventListener("waiting",function(){if(state!=="live")return;state="buf";render();clearTimeout(A._w);A._w=setTimeout(function(){if(state==="buf")retry()},20000)});A.addEventListener("error",retry);A.preload="auto"}
 state="load";render();A.src=s.u[ui]+(s.u[ui].indexOf("?")<0?"?":"&")+"t="+Date.now();A.play().catch(function(){retry()});
 if("mediaSession" in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:s.name,artist:"وِرد — بث مباشر",artwork:[{src:"/icon-512.png",sizes:"512x512",type:"image/png"}]});navigator.mediaSession.setActionHandler("pause",stop);navigator.mediaSession.setActionHandler("stop",stop);navigator.mediaSession.setActionHandler("play",function(){start()})}catch(e){}}
function retry(){if(state==="idle"||!cur)return;var s=st(cur);tries++;if(tries>6){state="err";render();toastx("تعذّر الاتصال بالبث، حاول لاحقًا");return}ui=(ui+1)%s.u.length;setTimeout(function(){if(state!=="idle")start()},1500)}
function stopAudio(){if(A){try{A.pause();A.removeAttribute("src");A.load()}catch(e){}}}
function stop(){stopAudio();state="idle";cur=null;setSleep(0);render()}
function setSleep(m){clearTimeout(sleepT);sleepAt=0;if(m>0){sleepAt=Date.now()+m*60000;sleepT=setTimeout(function(){stop();toastx("توقفت الإذاعة (مؤقت النوم)")},m*60000)}render()}
var AR=__ar;
/* شريط التشغيل المصغّر */
var bar=document.createElement("div");bar.className="rd-bar";bar.hidden=true;bar.innerHTML='<button type="button" class="rd-bp" aria-label="إيقاف">■</button><div class="rd-bt"><b></b><small></small></div><button type="button" class="rd-bo" aria-label="فتح الإذاعة">‹</button>';
bar.querySelector(".rd-bp").onclick=stop;bar.querySelector(".rd-bo").onclick=function(){openPage()};
function mount(){if(!bar.isConnected&&document.body)document.body.appendChild(bar)}
var page=null;
function render(){mount();var lbl=function(){return state==="live"?"مباشر":state==="buf"?"جارٍ التحميل…":state==="err"?"تعذّر الاتصال":"جارٍ الاتصال…"};bar.hidden=!cur;if(cur){var s=st(cur);bar.querySelector("b").textContent=s.name;bar.querySelector("small").textContent=lbl()+(sleepAt?" · يتوقف بعد "+AR(Math.max(1,Math.round((sleepAt-Date.now())/60000)))+" د":"");bar.classList.toggle("live",state==="live")}
 if(page&&page.isConnected){page.querySelectorAll(".rd-card").forEach(function(c){var on=c.dataset.id===cur;c.classList.toggle("on",on);c.querySelector(".rd-st").textContent=on?lbl():"";c.classList.toggle("live",on&&state==="live")});
  page.querySelectorAll("[data-sl]").forEach(function(b){var m=+b.dataset.sl;b.setAttribute("aria-checked",m===0?!sleepAt:Math.abs((sleepAt-Date.now())/60000-m)<1&&!!sleepAt)})}}
/* الإذاعة تبويب حقيقي زي الرئيسية والمصحف والمواقيت: قسم جوه main بيظهر لما data-view="radio"،
   بيشترك معاهم في الشريط العلوي والسفلي وحركة الانتقال، من غير طبقة فوقية ولا قياس لمكان الشريط بالكود */
var view=null;
function fill(){var b=view.querySelector(".nt-body");var RI={"live": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path d=\"M14 6h-4C6.229 6 4.343 6 3.172 7.172S2 10.229 2 14s0 5.657 1.172 6.828S6.229 22 10 22h4c3.771 0 5.657 0 6.828-1.172S22 17.771 22 14s0-5.657-1.172-6.828S17.771 6 14 6\"/><path d=\"M17.464 12a4 4 0 0 1-6.927 4m6.926-4a4 4 0 0 0-6.927 4m6.928-4l-6.927 4M17 2L6.5 6m-.375 4H6m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0\"/></g>", "mic": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M7 6.5a4.5 4.5 0 0 1 9 0v5a4.5 4.5 0 1 1-9 0zM11.5 19h-.417A7.18 7.18 0 0 1 4 13m7.5 6h.417A7.18 7.18 0 0 0 19 13m-7.5 6v3\"/>", "story": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M8 3.5H6.6c-2.168 0-3.252 0-3.926.674C2 4.847 2 5.93 2 8.1v5.3c0 2.168 0 3.253.674 3.926C3.347 18 4.43 18 6.6 18h2.35A3.11 3.11 0 0 1 12 20.5v-15c-.944-1.259-2-2-4-2m8 0h1.4c2.168 0 3.252 0 3.926.674C22 4.847 22 5.93 22 8.1v5.3c0 2.168 0 3.253-.674 3.926C20.653 18 19.568 18 17.4 18h-2.35A3.11 3.11 0 0 0 12 20.5v-15c.944-1.259 2-2 4-2\"/>"};var icon=function(s){return'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">'+(s.g===0?RI.live:s.g===2?RI.story:RI.mic)+'</svg>'};
 var card=function(s){var f=favs().indexOf(s.id)>=0;return'<div class="rd-card" data-id="'+s.id+'"><span class="rd-fl">'+icon(s)+'</span><div class="rd-tx"><b>'+s.name+'</b><small>'+s.sub+'</small><span class="rd-st"></span></div><button type="button" class="rd-fav'+(f?' on':'')+'" data-fav="'+s.id+'" aria-label="مفضلة" aria-pressed="'+(f?'true':'false')+'">'+(f?'★':'☆')+'</button><span class="rd-play" aria-hidden="true"><i class="rd-pl">▶</i><i class="rd-eq"><b></b><b></b><b></b></i></span></div>'};
 var fv=favs(),html=fv.length?'<h3 class="rd-h">⭐ المفضلة</h3><div class="rd-grp">'+ST.filter(function(s){return fv.indexOf(s.id)>=0}).map(card).join("")+'</div>':"";
 GN.forEach(function(n,gi){html+=(gi===0?"":"")+'<h3 class="rd-h">'+n+'</h3><div class="rd-grp">'+ST.filter(function(s){return s.g===gi}).map(card).join("")+'</div>'});b.innerHTML=html+'<div class="rd-sl"><b>مؤقت النوم</b><div class="skin-seg">'+[[0,"بدون"],[15,"١٥ د"],[30,"٣٠ د"],[60,"٦٠ د"]].map(function(x){return'<button type="button" data-sl="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div></div>'+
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
/*icons*/(function(){
var R={"home": "<path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z\"/>", "library": "<path d=\"M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64ZM160,88h40a8,8,0,0,1,0,16H160a8,8,0,0,1,0-16Zm48,40a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,128Zm0,32a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,160Z\"/>", "mushaf": "<path d=\"M208,24H72A32,32,0,0,0,40,56V224a8,8,0,0,0,8,8H192a8,8,0,0,0,0-16H56a16,16,0,0,1,16-16H208a8,8,0,0,0,8-8V32A8,8,0,0,0,208,24ZM120,40h48v72L148.79,97.6a8,8,0,0,0-9.6,0L120,112Zm80,144H72a31.82,31.82,0,0,0-16,4.29V56A16,16,0,0,1,72,40h32v88a8,8,0,0,0,12.8,6.4L144,114l27.21,20.4A8,8,0,0,0,176,136a8,8,0,0,0,8-8V40h16Z\"/>", "prayer": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z\"/>", "settings": "<path d=\"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z\"/>", "set": "<path d=\"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z\"/>", "qibla": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM172.42,72.84l-64,32a8.05,8.05,0,0,0-3.58,3.58l-32,64A8,8,0,0,0,80,184a8.1,8.1,0,0,0,3.58-.84l64-32a8.05,8.05,0,0,0,3.58-3.58l32-64a8,8,0,0,0-10.74-10.74ZM138,138,97.89,158.11,118,118l40.15-20.07Z\"/>", "hijri": "<path d=\"M240,96a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V104H184a8,8,0,0,1,0-16h16V72a8,8,0,0,1,16,0V88h16A8,8,0,0,1,240,96ZM144,56h8v8a8,8,0,0,0,16,0V56h8a8,8,0,0,0,0-16h-8V32a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16Zm72.77,97a8,8,0,0,1,1.43,8A96,96,0,1,1,95.07,37.8a8,8,0,0,1,10.6,9.06A88.07,88.07,0,0,0,209.14,150.33,8,8,0,0,1,216.77,153Zm-19.39,14.88c-1.79.09-3.59.14-5.38.14A104.11,104.11,0,0,1,88,64c0-1.79,0-3.59.14-5.38A80,80,0,1,0,197.38,167.86Z\"/>", "alarm": "<path d=\"M128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm0,176a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,216ZM61.66,37.66l-32,32A8,8,0,0,1,18.34,58.34l32-32A8,8,0,0,1,61.66,37.66Zm176,32a8,8,0,0,1-11.32,0l-32-32a8,8,0,0,1,11.32-11.32l32,32A8,8,0,0,1,237.66,69.66ZM184,128a8,8,0,0,1,0,16H128a8,8,0,0,1-8-8V80a8,8,0,0,1,16,0v48Z\"/>", "khatma": "<path d=\"M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"/>", "bm": "<path d=\"M160,56H64A16,16,0,0,0,48,72V224a8,8,0,0,0,12.65,6.51L112,193.83l51.36,36.68A8,8,0,0,0,176,224V72A16,16,0,0,0,160,56Zm0,152.46-43.36-31a8,8,0,0,0-9.3,0L64,208.45V72h96ZM208,40V192a8,8,0,0,1-16,0V40H88a8,8,0,0,1,0-16H192A16,16,0,0,1,208,40Z\"/>", "tools": "<path d=\"M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z\"/>", "radio": "<path d=\"M104,168a8,8,0,0,1-8,8H64a8,8,0,0,1,0-16H96A8,8,0,0,1,104,168Zm-8-40H64a8,8,0,0,0,0,16H96a8,8,0,0,0,0-16Zm0-32H64a8,8,0,0,0,0,16H96a8,8,0,0,0,0-16ZM232,80V192a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V72a8,8,0,0,1,5.7-7.66l160-48a8,8,0,0,1,4.6,15.33L86.51,64H216A16,16,0,0,1,232,80ZM216,192V80H40V192H216Zm-16-56a40,40,0,1,1-40-40A40,40,0,0,1,200,136Zm-16,0a24,24,0,1,0-24,24A24,24,0,0,0,184,136Z\"/>", "kids": "<path d=\"M92,140a12,12,0,1,1,12-12A12,12,0,0,1,92,140Zm72-24a12,12,0,1,0,12,12A12,12,0,0,0,164,116Zm-12.27,45.23a45,45,0,0,1-47.46,0,8,8,0,0,0-8.54,13.54,61,61,0,0,0,64.54,0,8,8,0,0,0-8.54-13.54ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88.11,88.11,0,0,0-84.09-87.91C120.32,56.38,120,71.88,120,72a8,8,0,0,0,16,0,8,8,0,0,1,16,0,24,24,0,0,1-48,0c0-.73.13-14.3,8.46-30.63A88,88,0,1,0,216,128Z\"/>", "learn": "<path d=\"M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z\"/>", "hadith": "<path d=\"M231.65,194.55,198.46,36.75a16,16,0,0,0-19-12.39L132.65,34.42a16.08,16.08,0,0,0-12.3,19l33.19,157.8A16,16,0,0,0,169.16,224a16.25,16.25,0,0,0,3.38-.36l46.81-10.06A16.09,16.09,0,0,0,231.65,194.55ZM136,50.15c0-.06,0-.09,0-.09l46.8-10,3.33,15.87L139.33,66Zm6.62,31.47,46.82-10.05,3.34,15.9L146,97.53Zm6.64,31.57,46.82-10.06,13.3,63.24-46.82,10.06ZM216,197.94l-46.8,10-3.33-15.87L212.67,182,216,197.85C216,197.91,216,197.94,216,197.94ZM104,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32ZM56,48h48V64H56Zm0,32h48v96H56Zm48,128H56V192h48v16Z\"/>", "hajj": "<path d=\"M223.68,66.15,135.68,18h0a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32h0l80.34,44L128,120,47.66,76ZM40,90l80,43.78v85.79L40,175.82Zm96,129.57V133.82L216,90v85.78Z\"/>", "ruqya": "<path d=\"M188,88a27.75,27.75,0,0,0-12,2.71V60a28,28,0,0,0-41.36-24.6A28,28,0,0,0,80,44v6.71A27.75,27.75,0,0,0,68,48,28,28,0,0,0,40,76v76a88,88,0,0,0,176,0V116A28,28,0,0,0,188,88Zm12,64a72,72,0,0,1-144,0V76a12,12,0,0,1,24,0v44a8,8,0,0,0,16,0V44a12,12,0,0,1,24,0v68a8,8,0,0,0,16,0V60a12,12,0,0,1,24,0v68.67A48.08,48.08,0,0,0,120,176a8,8,0,0,0,16,0,32,32,0,0,1,32-32,8,8,0,0,0,8-8V116a12,12,0,0,1,24,0Z\"/>", "names": "<path d=\"M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z\"/>", "adhan": "<path d=\"M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216ZM48,184c7.7-13.24,16-43.92,16-80a64,64,0,1,1,128,0c0,36.05,8.28,66.73,16,80Z\"/>", "update": "<path d=\"M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1,0-16H211.4L184.81,71.64l-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,0,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60L224,85.8V56a8,8,0,1,1,16,0Z\"/>", "install": "<path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z\"/>", "share": "<path d=\"M176,160a39.89,39.89,0,0,0-28.62,12.09l-46.1-29.63a39.8,39.8,0,0,0,0-28.92l46.1-29.63a40,40,0,1,0-8.66-13.45l-46.1,29.63a40,40,0,1,0,0,55.82l46.1,29.63A40,40,0,1,0,176,160Zm0-128a24,24,0,1,1-24,24A24,24,0,0,1,176,32ZM64,152a24,24,0,1,1,24-24A24,24,0,0,1,64,152Zm112,72a24,24,0,1,1,24-24A24,24,0,0,1,176,224Z\"/>", "search": "<path d=\"M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z\"/>", "tasbih": "<circle cx=\"128\" cy=\"40\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\"/><circle cx=\"78\" cy=\"58\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\"/><circle cx=\"178\" cy=\"58\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\"/><circle cx=\"52\" cy=\"104\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\"/><circle cx=\"204\" cy=\"104\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\"/><circle cx=\"62\" cy=\"156\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\"/><circle cx=\"194\" cy=\"156\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\"/><circle cx=\"96\" cy=\"196\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\"/><circle cx=\"160\" cy=\"196\" r=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"14\"/><path d=\"M120 206h16v22l10 18h-36l10-18z\"/>"},F={"home": "<path d=\"M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z\"/>", "library": "<path d=\"M232,48H168a32,32,0,0,0-32,32v87.73a8.17,8.17,0,0,1-7.47,8.25,8,8,0,0,1-8.53-8V80A32,32,0,0,0,88,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,23.94,7.9,7.9,0,0,0,5.12,7.55A8,8,0,0,0,136,232a24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM208,168H168.27a8.17,8.17,0,0,1-8.25-7.47,8,8,0,0,1,8-8.53h39.73a8.17,8.17,0,0,1,8.25,7.47A8,8,0,0,1,208,168Zm0-32H168.27a8.17,8.17,0,0,1-8.25-7.47,8,8,0,0,1,8-8.53h39.73a8.17,8.17,0,0,1,8.25,7.47A8,8,0,0,1,208,136Zm0-32H168.27A8.17,8.17,0,0,1,160,96.53,8,8,0,0,1,168,88h39.73A8.17,8.17,0,0,1,216,95.47,8,8,0,0,1,208,104Z\"/>", "mushaf": "<path d=\"M208,24H72A32,32,0,0,0,40,56V224a8,8,0,0,0,8,8H192a8,8,0,0,0,0-16H56a16,16,0,0,1,16-16H208a8,8,0,0,0,8-8V32A8,8,0,0,0,208,24Zm-24,96-25.61-19.2a4,4,0,0,0-4.8,0L128,120V40h56Z\"/>", "prayer": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm56,112H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48a8,8,0,0,1,0,16Z\"/>", "settings": "<path d=\"M216,130.16q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.6,107.6,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.29,107.29,0,0,0-26.25-10.86,8,8,0,0,0-7.06,1.48L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.6,107.6,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\"/>", "set": "<path d=\"M216,130.16q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.6,107.6,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.29,107.29,0,0,0-26.25-10.86,8,8,0,0,0-7.06,1.48L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.6,107.6,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\"/>", "qibla": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm51.58,57.79-32,64a4.08,4.08,0,0,1-1.79,1.79l-64,32a4,4,0,0,1-5.37-5.37l32-64a4.08,4.08,0,0,1,1.79-1.79l64-32A4,4,0,0,1,179.58,81.79Z\"/>", "hijri": "<path d=\"M240,96a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V104H184a8,8,0,0,1,0-16h16V72a8,8,0,0,1,16,0V88h16A8,8,0,0,1,240,96ZM144,56h8v8a8,8,0,0,0,16,0V56h8a8,8,0,0,0,0-16h-8V32a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16Zm65.14,94.33A88.07,88.07,0,0,1,105.67,46.86a8,8,0,0,0-10.6-9.06A96,96,0,1,0,218.2,160.93a8,8,0,0,0-9.06-10.6Z\"/>", "alarm": "<path d=\"M61.66,37.66l-32,32A8,8,0,0,1,18.34,58.34l32-32A8,8,0,0,1,61.66,37.66Zm176,20.68-32-32a8,8,0,0,0-11.32,11.32l32,32a8,8,0,0,0,11.32-11.32ZM224,136a96,96,0,1,1-96-96A96.11,96.11,0,0,1,224,136Zm-32,0a8,8,0,0,0-8-8H136V80a8,8,0,0,0-16,0v56a8,8,0,0,0,8,8h56A8,8,0,0,0,192,136Z\"/>", "khatma": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z\"/>", "bm": "<path d=\"M160,56H64A16,16,0,0,0,48,72V224a8,8,0,0,0,12.65,6.51L112,193.83l51.36,36.68A8,8,0,0,0,176,224V72A16,16,0,0,0,160,56Z\"/><path d=\"M192,24H88a8,8,0,0,0,0,16H192V192a8,8,0,0,0,16,0V40A16,16,0,0,0,192,24Z\"/>", "tools": "<path d=\"M120,56v48a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40h48A16,16,0,0,1,120,56Zm80-16H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm-96,96H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm96,0H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Z\"/>", "radio": "<path d=\"M216,64H86.51L194.3,31.67a8,8,0,0,0-4.6-15.33l-160,48h0A8,8,0,0,0,24,72V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64ZM104,176H64a8,8,0,0,1,0-16h40a8,8,0,0,1,0,16Zm0-32H64a8,8,0,0,1,0-16h40a8,8,0,0,1,0,16Zm0-32H64a8,8,0,0,1,0-16h40a8,8,0,0,1,0,16Zm64,56a32,32,0,1,1,32-32A32,32,0,0,1,168,168Z\"/>", "kids": "<path d=\"M134.16,24.1a4,4,0,0,0-3.56,1.81C120.3,41.48,120,55.79,120,56a8,8,0,0,0,9.68,7.79A8.24,8.24,0,0,0,136,55.68,8,8,0,0,1,144.8,48a8.14,8.14,0,0,1,7.2,8.23,24,24,0,0,1-48-.27c0-.63.09-10.78,5.44-24a4,4,0,0,0-4.59-5.39A104.16,104.16,0,0,0,24.07,131.66C26,186.72,71.23,231,126.32,231.9a104,104,0,0,0,7.84-207.8ZM80,127.91a12,12,0,1,1,12,12A12,12,0,0,1,80,127.91Zm80.27,54.77a61,61,0,0,1-64.54,0,8,8,0,0,1,8.54-13.54,45,45,0,0,0,47.46,0,8,8,0,0,1,8.54,13.54ZM164,139.91a12,12,0,1,1,12-12A12,12,0,0,1,164,139.91Z\"/>", "learn": "<path d=\"M176,207.24a119,119,0,0,0,16-7.73V240a8,8,0,0,1-16,0Zm11.76-88.43-56-29.87a8,8,0,0,0-7.52,14.12L171,128l17-9.06Zm64-29.87-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V130.67L171,128l-43,22.93L43.83,106l0,0L25,96,128,41.07,231,96l-18.78,10-.06,0L188,118.94a8,8,0,0,1,4,6.93v73.64a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12Z\"/>", "hadith": "<path d=\"M231.65,194.55,198.46,36.75a16,16,0,0,0-19-12.39L132.65,34.42a16.08,16.08,0,0,0-12.3,19l33.19,157.8A16,16,0,0,0,169.16,224a16.25,16.25,0,0,0,3.38-.36l46.81-10.06A16.09,16.09,0,0,0,231.65,194.55ZM136,50.15c0-.06,0-.09,0-.09l46.8-10,3.33,15.87L139.33,66Zm10,47.38-3.35-15.9,46.82-10.06,3.34,15.9Zm70,100.41-46.8,10-3.33-15.87L212.67,182,216,197.85C216,197.91,216,197.94,216,197.94ZM104,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32ZM56,48h48V64H56Zm48,160H56V192h48v16Z\"/>", "hajj": "<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,120,47.65,76,128,32l80.35,44Zm8,99.64V133.83l80-43.78v85.76Z\"/>", "ruqya": "<path d=\"M216,104v48a88,88,0,0,1-176,0V64a16,16,0,0,1,32,0v56a8,8,0,0,0,16,0V32a16,16,0,0,1,32,0v80a8,8,0,0,0,16,0V48a16,16,0,0,1,32,0v80.67A48.08,48.08,0,0,0,128,176a8,8,0,0,0,16,0,32,32,0,0,1,32-32,8,8,0,0,0,8-8V104a16,16,0,0,1,32,0Z\"/>", "names": "<path d=\"M208,144a15.78,15.78,0,0,1-10.42,14.94L146,178l-19,51.62a15.92,15.92,0,0,1-29.88,0L78,178l-51.62-19a15.92,15.92,0,0,1,0-29.88L78,110l19-51.62a15.92,15.92,0,0,1,29.88,0L146,110l51.62,19A15.78,15.78,0,0,1,208,144ZM152,48h16V64a8,8,0,0,0,16,0V48h16a8,8,0,0,0,0-16H184V16a8,8,0,0,0-16,0V32H152a8,8,0,0,0,0,16Zm88,32h-8V72a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16h8v8a8,8,0,0,0,16,0V96h8a8,8,0,0,0,0-16Z\"/>", "adhan": "<path d=\"M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216Z\"/>", "update": "<path d=\"M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1-5.66-13.66l17-17-10.55-9.65-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,1,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60l10.93,10L226.34,50.3A8,8,0,0,1,240,56Z\"/>", "install": "<path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40A8,8,0,0,0,168,96H136V32a8,8,0,0,0-16,0V96H88a8,8,0,0,0-5.66,13.66Z\"/>", "share": "<path d=\"M212,200a36,36,0,1,1-69.85-12.25l-53-34.05a36,36,0,1,1,0-51.4l53-34a36.09,36.09,0,1,1,8.67,13.45l-53,34.05a36,36,0,0,1,0,24.5l53,34.05A36,36,0,0,1,212,200Z\"/>", "search": "<path d=\"M168,112a56,56,0,1,1-56-56A56,56,0,0,1,168,112Zm61.66,117.66a8,8,0,0,1-11.32,0l-50.06-50.07a88,88,0,1,1,11.32-11.31l50.06,50.06A8,8,0,0,1,229.66,229.66ZM112,184a72,72,0,1,0-72-72A72.08,72.08,0,0,0,112,184Z\"/>", "tasbih": "<circle cx=\"128\" cy=\"40\" r=\"16\"/><circle cx=\"78\" cy=\"58\" r=\"16\"/><circle cx=\"178\" cy=\"58\" r=\"16\"/><circle cx=\"52\" cy=\"104\" r=\"16\"/><circle cx=\"204\" cy=\"104\" r=\"16\"/><circle cx=\"62\" cy=\"156\" r=\"16\"/><circle cx=\"194\" cy=\"156\" r=\"16\"/><circle cx=\"96\" cy=\"196\" r=\"16\"/><circle cx=\"160\" cy=\"196\" r=\"16\"/><path d=\"M120 206h16v22l10 18h-36l10-18z\"/>"};
/* أيقونات رفيعة (تخصيص المظهر): نفس الأيقونات بالوزن الرفيع (Phosphor Light) بدل العادي والمليان */
var L={"home": "<path d=\"M217.9,110.1l-80-80a14,14,0,0,0-19.8,0l-80,80A13.92,13.92,0,0,0,34,120v96a6,6,0,0,0,6,6h64a6,6,0,0,0,6-6V158h36v58a6,6,0,0,0,6,6h64a6,6,0,0,0,6-6V120A13.92,13.92,0,0,0,217.9,110.1ZM210,210H158V152a6,6,0,0,0-6-6H104a6,6,0,0,0-6,6v58H46V120a2,2,0,0,1,.58-1.42l80-80a2,2,0,0,1,2.84,0l80,80A2,2,0,0,1,210,120Z\"/>", "library": "<path d=\"M232,50H160a38,38,0,0,0-32,17.55A38,38,0,0,0,96,50H24a6,6,0,0,0-6,6V200a6,6,0,0,0,6,6H96a26,26,0,0,1,26,26,6,6,0,0,0,12,0,26,26,0,0,1,26-26h72a6,6,0,0,0,6-6V56A6,6,0,0,0,232,50ZM96,194H30V62H96a26,26,0,0,1,26,26V204.31A37.86,37.86,0,0,0,96,194Zm130,0H160a37.87,37.87,0,0,0-26,10.32V88a26,26,0,0,1,26-26h66ZM160,90h40a6,6,0,0,1,0,12H160a6,6,0,0,1,0-12Zm46,38a6,6,0,0,1-6,6H160a6,6,0,0,1,0-12h40A6,6,0,0,1,206,128Zm0,32a6,6,0,0,1-6,6H160a6,6,0,0,1,0-12h40A6,6,0,0,1,206,160Z\"/>", "mushaf": "<path d=\"M208,26H72A30,30,0,0,0,42,56V224a6,6,0,0,0,6,6H192a6,6,0,0,0,0-12H54v-2a18,18,0,0,1,18-18H208a6,6,0,0,0,6-6V32A6,6,0,0,0,208,26ZM118,38h52v78L147.59,99.2a6,6,0,0,0-7.2,0L118,116Zm84,148H72a29.87,29.87,0,0,0-18,6V56A18,18,0,0,1,72,38h34v90a6,6,0,0,0,9.6,4.8L144,111.5l28.41,21.3A6,6,0,0,0,182,128V38h20Z\"/>", "prayer": "<path d=\"M128,26A102,102,0,1,0,230,128,102.12,102.12,0,0,0,128,26Zm0,192a90,90,0,1,1,90-90A90.1,90.1,0,0,1,128,218Zm62-90a6,6,0,0,1-6,6H128a6,6,0,0,1-6-6V72a6,6,0,0,1,12,0v50h50A6,6,0,0,1,190,128Z\"/>", "settings": "<path d=\"M128,82a46,46,0,1,0,46,46A46.06,46.06,0,0,0,128,82Zm0,80a34,34,0,1,1,34-34A34,34,0,0,1,128,162ZM214,130.84c.06-1.89.06-3.79,0-5.68L229.33,106a6,6,0,0,0,1.11-5.29A105.34,105.34,0,0,0,219.76,74.9a6,6,0,0,0-4.53-3l-24.45-2.71q-1.93-2.07-4-4l-2.72-24.46a6,6,0,0,0-3-4.53,105.65,105.65,0,0,0-25.77-10.66A6,6,0,0,0,150,26.68l-19.2,15.37c-1.89-.06-3.79-.06-5.68,0L106,26.67a6,6,0,0,0-5.29-1.11A105.34,105.34,0,0,0,74.9,36.24a6,6,0,0,0-3,4.53L69.23,65.22q-2.07,1.94-4,4L40.76,72a6,6,0,0,0-4.53,3,105.65,105.65,0,0,0-10.66,25.77A6,6,0,0,0,26.68,106l15.37,19.2c-.06,1.89-.06,3.79,0,5.68L26.67,150.05a6,6,0,0,0-1.11,5.29A105.34,105.34,0,0,0,36.24,181.1a6,6,0,0,0,4.53,3l24.45,2.71q1.94,2.07,4,4L72,215.24a6,6,0,0,0,3,4.53,105.65,105.65,0,0,0,25.77,10.66,6,6,0,0,0,5.29-1.11L125.16,214c1.89.06,3.79.06,5.68,0l19.21,15.38a6,6,0,0,0,3.75,1.31,6.2,6.2,0,0,0,1.54-.2,105.34,105.34,0,0,0,25.76-10.68,6,6,0,0,0,3-4.53l2.71-24.45q2.07-1.93,4-4l24.46-2.72a6,6,0,0,0,4.53-3,105.49,105.49,0,0,0,10.66-25.77,6,6,0,0,0-1.11-5.29Zm-3.1,41.63-23.64,2.63a6,6,0,0,0-3.82,2,75.14,75.14,0,0,1-6.31,6.31,6,6,0,0,0-2,3.82l-2.63,23.63A94.28,94.28,0,0,1,155.14,218l-18.57-14.86a6,6,0,0,0-3.75-1.31h-.36a78.07,78.07,0,0,1-8.92,0,6,6,0,0,0-4.11,1.3L100.87,218a94.13,94.13,0,0,1-17.34-7.17L80.9,187.21a6,6,0,0,0-2-3.82,75.14,75.14,0,0,1-6.31-6.31,6,6,0,0,0-3.82-2l-23.63-2.63A94.28,94.28,0,0,1,38,155.14l14.86-18.57a6,6,0,0,0,1.3-4.11,78.07,78.07,0,0,1,0-8.92,6,6,0,0,0-1.3-4.11L38,100.87a94.13,94.13,0,0,1,7.17-17.34L68.79,80.9a6,6,0,0,0,3.82-2,75.14,75.14,0,0,1,6.31-6.31,6,6,0,0,0,2-3.82l2.63-23.63A94.28,94.28,0,0,1,100.86,38l18.57,14.86a6,6,0,0,0,4.11,1.3,78.07,78.07,0,0,1,8.92,0,6,6,0,0,0,4.11-1.3L155.13,38a94.13,94.13,0,0,1,17.34,7.17l2.63,23.64a6,6,0,0,0,2,3.82,75.14,75.14,0,0,1,6.31,6.31,6,6,0,0,0,3.82,2l23.63,2.63A94.28,94.28,0,0,1,218,100.86l-14.86,18.57a6,6,0,0,0-1.3,4.11,78.07,78.07,0,0,1,0,8.92,6,6,0,0,0,1.3,4.11L218,155.13A94.13,94.13,0,0,1,210.85,172.47Z\"/>", "set": "<path d=\"M128,82a46,46,0,1,0,46,46A46.06,46.06,0,0,0,128,82Zm0,80a34,34,0,1,1,34-34A34,34,0,0,1,128,162ZM214,130.84c.06-1.89.06-3.79,0-5.68L229.33,106a6,6,0,0,0,1.11-5.29A105.34,105.34,0,0,0,219.76,74.9a6,6,0,0,0-4.53-3l-24.45-2.71q-1.93-2.07-4-4l-2.72-24.46a6,6,0,0,0-3-4.53,105.65,105.65,0,0,0-25.77-10.66A6,6,0,0,0,150,26.68l-19.2,15.37c-1.89-.06-3.79-.06-5.68,0L106,26.67a6,6,0,0,0-5.29-1.11A105.34,105.34,0,0,0,74.9,36.24a6,6,0,0,0-3,4.53L69.23,65.22q-2.07,1.94-4,4L40.76,72a6,6,0,0,0-4.53,3,105.65,105.65,0,0,0-10.66,25.77A6,6,0,0,0,26.68,106l15.37,19.2c-.06,1.89-.06,3.79,0,5.68L26.67,150.05a6,6,0,0,0-1.11,5.29A105.34,105.34,0,0,0,36.24,181.1a6,6,0,0,0,4.53,3l24.45,2.71q1.94,2.07,4,4L72,215.24a6,6,0,0,0,3,4.53,105.65,105.65,0,0,0,25.77,10.66,6,6,0,0,0,5.29-1.11L125.16,214c1.89.06,3.79.06,5.68,0l19.21,15.38a6,6,0,0,0,3.75,1.31,6.2,6.2,0,0,0,1.54-.2,105.34,105.34,0,0,0,25.76-10.68,6,6,0,0,0,3-4.53l2.71-24.45q2.07-1.93,4-4l24.46-2.72a6,6,0,0,0,4.53-3,105.49,105.49,0,0,0,10.66-25.77,6,6,0,0,0-1.11-5.29Zm-3.1,41.63-23.64,2.63a6,6,0,0,0-3.82,2,75.14,75.14,0,0,1-6.31,6.31,6,6,0,0,0-2,3.82l-2.63,23.63A94.28,94.28,0,0,1,155.14,218l-18.57-14.86a6,6,0,0,0-3.75-1.31h-.36a78.07,78.07,0,0,1-8.92,0,6,6,0,0,0-4.11,1.3L100.87,218a94.13,94.13,0,0,1-17.34-7.17L80.9,187.21a6,6,0,0,0-2-3.82,75.14,75.14,0,0,1-6.31-6.31,6,6,0,0,0-3.82-2l-23.63-2.63A94.28,94.28,0,0,1,38,155.14l14.86-18.57a6,6,0,0,0,1.3-4.11,78.07,78.07,0,0,1,0-8.92,6,6,0,0,0-1.3-4.11L38,100.87a94.13,94.13,0,0,1,7.17-17.34L68.79,80.9a6,6,0,0,0,3.82-2,75.14,75.14,0,0,1,6.31-6.31,6,6,0,0,0,2-3.82l2.63-23.63A94.28,94.28,0,0,1,100.86,38l18.57,14.86a6,6,0,0,0,4.11,1.3,78.07,78.07,0,0,1,8.92,0,6,6,0,0,0,4.11-1.3L155.13,38a94.13,94.13,0,0,1,17.34,7.17l2.63,23.64a6,6,0,0,0,2,3.82,75.14,75.14,0,0,1,6.31,6.31,6,6,0,0,0,3.82,2l23.63,2.63A94.28,94.28,0,0,1,218,100.86l-14.86,18.57a6,6,0,0,0-1.3,4.11,78.07,78.07,0,0,1,0,8.92,6,6,0,0,0,1.3,4.11L218,155.13A94.13,94.13,0,0,1,210.85,172.47Z\"/>", "qibla": "<path d=\"M128,26A102,102,0,1,0,230,128,102.12,102.12,0,0,0,128,26Zm0,192a90,90,0,1,1,90-90A90.1,90.1,0,0,1,128,218ZM173.32,74.63l-64,32a6,6,0,0,0-2.69,2.69l-32,64A6,6,0,0,0,80,182a6.06,6.06,0,0,0,2.68-.63l64-32a6,6,0,0,0,2.69-2.69l32-64a6,6,0,0,0-8.05-8.05Zm-33.79,64.9L93.42,162.58l23-46.11,46.11-23Z\"/>", "hijri": "<path d=\"M238,96a6,6,0,0,1-6,6H214v18a6,6,0,0,1-12,0V102H184a6,6,0,0,1,0-12h18V72a6,6,0,0,1,12,0V90h18A6,6,0,0,1,238,96ZM144,54h10V64a6,6,0,0,0,12,0V54h10a6,6,0,0,0,0-12H166V32a6,6,0,0,0-12,0V42H144a6,6,0,0,0,0,12Zm71.25,100.28a6,6,0,0,1,1.07,6A94,94,0,1,1,95.76,39.68a6,6,0,0,1,7.94,6.79A90.11,90.11,0,0,0,192,154a90.9,90.9,0,0,0,17.53-1.7A6,6,0,0,1,215.25,154.28Zm-14.37,11.34q-4.42.38-8.88.38A102.12,102.12,0,0,1,90,64q0-4.45.38-8.88a82,82,0,1,0,110.5,110.5Z\"/>", "alarm": "<path d=\"M128,42a94,94,0,1,0,94,94A94.11,94.11,0,0,0,128,42Zm0,176a82,82,0,1,1,82-82A82.1,82.1,0,0,1,128,218ZM60.24,36.24l-32,32a6,6,0,1,1-8.48-8.48l32-32a6,6,0,1,1,8.48,8.48Zm176,32a6,6,0,0,1-8.48,0l-32-32a6,6,0,0,1,8.48-8.48l32,32A6,6,0,0,1,236.24,68.24ZM184,130a6,6,0,0,1,0,12H128a6,6,0,0,1-6-6V80a6,6,0,0,1,12,0v50Z\"/>", "khatma": "<path d=\"M172.24,99.76a6,6,0,0,1,0,8.48l-56,56a6,6,0,0,1-8.48,0l-24-24a6,6,0,0,1,8.48-8.48L112,151.51l51.76-51.75A6,6,0,0,1,172.24,99.76ZM230,128A102,102,0,1,1,128,26,102.12,102.12,0,0,1,230,128Zm-12,0a90,90,0,1,0-90,90A90.1,90.1,0,0,0,218,128Z\"/>", "bm": "<path d=\"M160,58H64A14,14,0,0,0,50,72V224a6,6,0,0,0,9.49,4.88L112,191.37l52.52,37.51A6,6,0,0,0,174,224V72A14,14,0,0,0,160,58Zm2,154.34-46.52-33.22a6,6,0,0,0-7,0L62,212.34V72a2,2,0,0,1,2-2h96a2,2,0,0,1,2,2ZM206,40V192a6,6,0,0,1-12,0V40a2,2,0,0,0-2-2H88a6,6,0,0,1,0-12H192A14,14,0,0,1,206,40Z\"/>", "tools": "<path d=\"M104,42H56A14,14,0,0,0,42,56v48a14,14,0,0,0,14,14h48a14,14,0,0,0,14-14V56A14,14,0,0,0,104,42Zm2,62a2,2,0,0,1-2,2H56a2,2,0,0,1-2-2V56a2,2,0,0,1,2-2h48a2,2,0,0,1,2,2Zm94-62H152a14,14,0,0,0-14,14v48a14,14,0,0,0,14,14h48a14,14,0,0,0,14-14V56A14,14,0,0,0,200,42Zm2,62a2,2,0,0,1-2,2H152a2,2,0,0,1-2-2V56a2,2,0,0,1,2-2h48a2,2,0,0,1,2,2Zm-98,34H56a14,14,0,0,0-14,14v48a14,14,0,0,0,14,14h48a14,14,0,0,0,14-14V152A14,14,0,0,0,104,138Zm2,62a2,2,0,0,1-2,2H56a2,2,0,0,1-2-2V152a2,2,0,0,1,2-2h48a2,2,0,0,1,2,2Zm94-62H152a14,14,0,0,0-14,14v48a14,14,0,0,0,14,14h48a14,14,0,0,0,14-14V152A14,14,0,0,0,200,138Zm2,62a2,2,0,0,1-2,2H152a2,2,0,0,1-2-2V152a2,2,0,0,1,2-2h48a2,2,0,0,1,2,2Z\"/>", "radio": "<path d=\"M102,104a6,6,0,0,1-6,6H64a6,6,0,0,1,0-12H96A6,6,0,0,1,102,104Zm-6,26H64a6,6,0,0,0,0,12H96a6,6,0,0,0,0-12Zm0,32H64a6,6,0,0,0,0,12H96a6,6,0,0,0,0-12ZM230,80V192a14,14,0,0,1-14,14H40a14,14,0,0,1-14-14V72a6,6,0,0,1,4.28-5.75l160-48a6,6,0,0,1,3.44,11.5L72.88,66H216A14,14,0,0,1,230,80Zm-12,0a2,2,0,0,0-2-2H38V192a2,2,0,0,0,2,2H216a2,2,0,0,0,2-2Zm-20,56a38,38,0,1,1-38-38A38,38,0,0,1,198,136Zm-12,0a26,26,0,1,0-26,26A26,26,0,0,0,186,136Z\"/>", "kids": "<path d=\"M92,138a10,10,0,1,1,10-10A10,10,0,0,1,92,138Zm72-20a10,10,0,1,0,10,10A10,10,0,0,0,164,118Zm-11.2,44.92a47,47,0,0,1-49.6,0,6,6,0,0,0-6.4,10.16,59,59,0,0,0,62.4,0,6,6,0,1,0-6.4-10.16ZM230,128A102,102,0,1,1,128,26,102.12,102.12,0,0,1,230,128Zm-12,0a90.11,90.11,0,0,0-87.07-89.95C118.3,55.23,118,71.85,118,72a10,10,0,0,0,20,0,6,6,0,0,1,12,0,22,22,0,0,1-44,0c0-.75.15-15.82,10.14-33.22A90,90,0,1,0,218,128Z\"/>", "learn": "<path d=\"M250.82,90.71l-120-64a5.94,5.94,0,0,0-5.64,0l-120,64a6,6,0,0,0,0,10.58L34,116.67v49.62a14,14,0,0,0,3.55,9.32C50.42,189.94,79.29,214,128,214a127.21,127.21,0,0,0,50-9.73V240a6,6,0,0,0,12,0V198.35a113.18,113.18,0,0,0,28.45-22.75,13.91,13.91,0,0,0,3.55-9.31V116.67l28.82-15.38a6,6,0,0,0,0-10.58ZM128,202c-44,0-70-21.56-81.52-34.41a2,2,0,0,1-.48-1.3V123.07l79.18,42.22a6,6,0,0,0,5.64,0L178,140.13v51C165,197.35,148.45,202,128,202Zm82-35.71a2,2,0,0,1-.48,1.3A100.25,100.25,0,0,1,190,184.3V133.73l20-10.66Zm-22.15-45a6.27,6.27,0,0,0-1-.71l-56-29.86a6,6,0,0,0-5.64,10.58L175.25,128,128,153.2,20.75,96,128,38.8,235.25,96Z\"/>", "hadith": "<path d=\"M104,34H56A14,14,0,0,0,42,48V208a14,14,0,0,0,14,14h48a14,14,0,0,0,14-14V48A14,14,0,0,0,104,34ZM54,78h52V178H54Zm2-32h48a2,2,0,0,1,2,2V66H54V48A2,2,0,0,1,56,46Zm48,164H56a2,2,0,0,1-2-2V190h52v18A2,2,0,0,1,104,210Zm125.7-15L196.51,37.16a14,14,0,0,0-16.63-10.85L133.07,36.37A14.09,14.09,0,0,0,122.3,53l33.19,157.81a14,14,0,0,0,6.1,8.9,13.85,13.85,0,0,0,7.57,2.26,13.55,13.55,0,0,0,3-.32l46.81-10.05A14.09,14.09,0,0,0,229.7,195Zm-82.81-83.32,50.73-10.9,14.12,67.16L161,178.81Zm-6.63-31.56L191,69.19,195.15,89l-50.73,10.9Zm-4.66-32,46.8-10.05a2.18,2.18,0,0,1,.42,0,1.89,1.89,0,0,1,1.05.32,2,2,0,0,1,.89,1.31l3.75,17.82L137.79,68.34l-3.74-17.78A2.07,2.07,0,0,1,135.6,48.1Zm80.81,151.8L169.6,210a1.92,1.92,0,0,1-1.47-.27,2,2,0,0,1-.89-1.31l-3.75-17.82,50.72-10.9L218,197.43A2.07,2.07,0,0,1,216.41,199.9Z\"/>", "hajj": "<path d=\"M222.72,67.9l-88-48.17a13.9,13.9,0,0,0-13.44,0l-88,48.18A14,14,0,0,0,26,80.18v95.64a14,14,0,0,0,7.28,12.27l88,48.18a13.92,13.92,0,0,0,13.44,0l88-48.18A14,14,0,0,0,230,175.82V80.18A14,14,0,0,0,222.72,67.9ZM127,30.25a2,2,0,0,1,1.92,0L212.51,76,128,122.24,43.49,76ZM39,177.57a2,2,0,0,1-1-1.75V86.66l84,46V223Zm177.92,0L134,223V132.64l84-46v89.16A2,2,0,0,1,217,177.57Z\"/>", "ruqya": "<path d=\"M188,90a25.8,25.8,0,0,0-14,4.11V60a26,26,0,0,0-40.59-21.51A26,26,0,0,0,82,44V54.11A26,26,0,0,0,42,76v76a86,86,0,0,0,172,0V116A26,26,0,0,0,188,90Zm14,62a74,74,0,0,1-148,0V76a14,14,0,0,1,28,0v44a6,6,0,0,0,12,0V44a14,14,0,0,1,28,0v68a6,6,0,0,0,12,0V60a14,14,0,0,1,28,0v70.39A46.07,46.07,0,0,0,122,176a6,6,0,0,0,12,0,34,34,0,0,1,34-34,6,6,0,0,0,6-6V116a14,14,0,0,1,28,0Z\"/>", "names": "<path d=\"M196.89,130.94,144.4,111.6,125.06,59.11a13.92,13.92,0,0,0-26.12,0L79.6,111.6,27.11,130.94a13.92,13.92,0,0,0,0,26.12L79.6,176.4l19.34,52.49a13.92,13.92,0,0,0,26.12,0L144.4,176.4l52.49-19.34a13.92,13.92,0,0,0,0-26.12Zm-4.15,14.86-55.08,20.3a6,6,0,0,0-3.56,3.56l-20.3,55.08a1.92,1.92,0,0,1-3.6,0L89.9,169.66a6,6,0,0,0-3.56-3.56L31.26,145.8a1.92,1.92,0,0,1,0-3.6l55.08-20.3a6,6,0,0,0,3.56-3.56l20.3-55.08a1.92,1.92,0,0,1,3.6,0l20.3,55.08a6,6,0,0,0,3.56,3.56l55.08,20.3a1.92,1.92,0,0,1,0,3.6ZM146,40a6,6,0,0,1,6-6h18V16a6,6,0,0,1,12,0V34h18a6,6,0,0,1,0,12H182V64a6,6,0,0,1-12,0V46H152A6,6,0,0,1,146,40ZM246,88a6,6,0,0,1-6,6H230v10a6,6,0,0,1-12,0V94H208a6,6,0,0,1,0-12h10V72a6,6,0,0,1,12,0V82h10A6,6,0,0,1,246,88Z\"/>", "adhan": "<path d=\"M220.07,176.94C214.41,167.2,206,139.73,206,104a78,78,0,1,0-156,0c0,35.74-8.42,63.2-14.08,72.94A14,14,0,0,0,48,198H90.48a38,38,0,0,0,75,0H208a14,14,0,0,0,12.06-21.06ZM128,218a26,26,0,0,1-25.29-20h50.58A26,26,0,0,1,128,218Zm81.71-33a1.9,1.9,0,0,1-1.7,1H48a1.9,1.9,0,0,1-1.7-1,2,2,0,0,1,0-2C53.87,170,62,139.69,62,104a66,66,0,1,1,132,0c0,35.68,8.14,65.95,15.71,79A2,2,0,0,1,209.71,185Z\"/>", "update": "<path d=\"M238,56v48a6,6,0,0,1-6,6H184a6,6,0,0,1,0-12h32.55l-30.38-27.8c-.06-.06-.12-.13-.19-.19a82,82,0,1,0-1.7,117.65,6,6,0,0,1,8.24,8.73A93.46,93.46,0,0,1,128,222h-1.28A94,94,0,1,1,194.37,61.4L226,90.35V56a6,6,0,1,1,12,0Z\"/>", "install": "<path d=\"M222,144v64a6,6,0,0,1-6,6H40a6,6,0,0,1-6-6V144a6,6,0,0,1,12,0v58H210V144a6,6,0,0,1,12,0Zm-98.24,4.24a6,6,0,0,0,8.48,0l40-40a6,6,0,0,0-8.48-8.48L134,129.51V32a6,6,0,0,0-12,0v97.51L92.24,99.76a6,6,0,0,0-8.48,8.48Z\"/>", "share": "<path d=\"M176,162a37.91,37.91,0,0,0-28.3,12.67L98.8,143.24a37.89,37.89,0,0,0,0-30.48l48.9-31.43a38,38,0,1,0-6.5-10.09L92.3,102.67a38,38,0,1,0,0,50.66l48.9,31.43A38,38,0,1,0,176,162Zm0-132a26,26,0,1,1-26,26A26,26,0,0,1,176,30ZM64,154a26,26,0,1,1,26-26A26,26,0,0,1,64,154Zm112,72a26,26,0,1,1,26-26A26,26,0,0,1,176,226Z\"/>", "search": "<path d=\"M228.24,219.76l-51.38-51.38a86.15,86.15,0,1,0-8.48,8.48l51.38,51.38a6,6,0,0,0,8.48-8.48ZM38,112a74,74,0,1,1,74,74A74.09,74.09,0,0,1,38,112Z\"/>"};
/* أيقونات وِرد (الافتراضي): من Hugeicons (ترخيص MIT، عن طريق Iconify) — خط مدوّر ناعم وفيه أيقونات إسلامية (جامع، كعبة، مصحف، سبحة، سجادة، لفظ الجلالة). بلون النص */
/* Phosphor Icons Core 2.1.1 · https://github.com/phosphor-icons/core
MIT License

Copyright (c) 2023 Phosphor Icons

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
var W={
 home:"<path d=\"M216,120v96H40V120a8,8,0,0,1,2.34-5.66l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,216,120Z\" class=\"w-tone\"/><path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8H216a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H48V120l80-80,80,80Z\"/>",
 library:"<path d=\"M208,32V192H72a24,24,0,0,0-24,24V56A24,24,0,0,1,72,32h40v96l32-24,32,24V32Z\" class=\"w-tone\"/><path d=\"M208,24H72A32,32,0,0,0,40,56V224a8,8,0,0,0,8,8H192a8,8,0,0,0,0-16H56a16,16,0,0,1,16-16H208a8,8,0,0,0,8-8V32A8,8,0,0,0,208,24ZM120,40h48v72L148.79,97.6a8,8,0,0,0-9.6,0L120,112Zm80,144H72a31.82,31.82,0,0,0-16,4.29V56A16,16,0,0,1,72,40h32v88a8,8,0,0,0,12.8,6.4L144,114l27.21,20.4A8,8,0,0,0,176,136a8.1,8.1,0,0,0,3.58-.84A8,8,0,0,0,184,128V40h16Z\"/>",
 mushaf:"<path d=\"M232,56V200H160a32,32,0,0,0-32,32V88a32,32,0,0,1,32-32Z\" class=\"w-tone\"/><path d=\"M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64ZM160,88h40a8,8,0,0,1,0,16H160a8,8,0,0,1,0-16Zm48,40a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,128Zm0,32a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,160Z\"/>",
 prayer:"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" class=\"w-tone\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z\"/>",
 settings:"<path d=\"M230.1,108.76,198.25,90.62c-.64-1.16-1.31-2.29-2-3.41l-.12-36A104.61,104.61,0,0,0,162,32L130,49.89c-1.34,0-2.69,0-4,0L94,32A104.58,104.58,0,0,0,59.89,51.25l-.16,36c-.7,1.12-1.37,2.26-2,3.41l-31.84,18.1a99.15,99.15,0,0,0,0,38.46l31.85,18.14c.64,1.16,1.31,2.29,2,3.41l.12,36A104.61,104.61,0,0,0,94,224l32-17.87c1.34,0,2.69,0,4,0L162,224a104.58,104.58,0,0,0,34.08-19.25l.16-36c.7-1.12,1.37-2.26,2-3.41l31.84-18.1A99.15,99.15,0,0,0,230.1,108.76ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" class=\"w-tone\"/><path d=\"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm109.94-52.79a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A111.92,111.92,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.63a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21Zm-15,34.91-28.57,16.25a8,8,0,0,0-3,3c-.58,1-1.19,2.06-1.81,3.06a7.94,7.94,0,0,0-1.22,4.21l-.15,32.25a95.89,95.89,0,0,1-25.37,14.3L134,199.13a8,8,0,0,0-3.91-1h-.19c-1.21,0-2.43,0-3.64,0a8.1,8.1,0,0,0-4.1,1l-28.84,16.1A96,96,0,0,1,67.88,201l-.11-32.2a8,8,0,0,0-1.22-4.22c-.62-1-1.23-2-1.8-3.06a8.09,8.09,0,0,0-3-3.06l-28.6-16.29a90.49,90.49,0,0,1,0-28.26L61.67,97.63a8,8,0,0,0,3-3c.58-1,1.19-2.06,1.81-3.06a7.94,7.94,0,0,0,1.22-4.21l.15-32.25a95.89,95.89,0,0,1,25.37-14.3L122,56.87a8,8,0,0,0,4.1,1c1.21,0,2.43,0,3.64,0a8,8,0,0,0,4.1-1l28.84-16.1A96,96,0,0,1,188.12,55l.11,32.2a8,8,0,0,0,1.22,4.22c.62,1,1.23,2,1.8,3.06a8.09,8.09,0,0,0,3,3.06l28.6,16.29A90.49,90.49,0,0,1,222.9,142.12Z\"/>",
 set:"<path d=\"M128,80a24,24,0,1,1-24-24A24,24,0,0,1,128,80Zm40,72a24,24,0,1,0,24,24A24,24,0,0,0,168,152Z\" class=\"w-tone\"/><path d=\"M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24A16,16,0,1,1,88,80,16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z\"/>",
 qibla:"<path d=\"M128,32a96,96,0,1,0,96,96A96,96,0,0,0,128,32Zm16,112L80,176l32-64,64-32Z\" class=\"w-tone\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM172.42,72.84l-64,32a8.05,8.05,0,0,0-3.58,3.58l-32,64A8,8,0,0,0,80,184a8.1,8.1,0,0,0,3.58-.84l64-32a8.05,8.05,0,0,0,3.58-3.58l32-64a8,8,0,0,0-10.74-10.74ZM138,138,97.89,158.11,118,118l40.15-20.07Z\"/>",
 hijri:"<path d=\"M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z\" class=\"w-tone\"/><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-68-76a12,12,0,1,1-12-12A12,12,0,0,1,140,132Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,132ZM96,172a12,12,0,1,1-12-12A12,12,0,0,1,96,172Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,140,172Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,172Z\"/>",
 alarm:"<path d=\"M216,136a88,88,0,1,1-88-88A88,88,0,0,1,216,136Z\" class=\"w-tone\"/><path d=\"M128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm0,176a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,216ZM61.66,37.66l-32,32A8,8,0,0,1,18.34,58.34l32-32A8,8,0,0,1,61.66,37.66Zm176,32a8,8,0,0,1-11.32,0l-32-32a8,8,0,0,1,11.32-11.32l32,32A8,8,0,0,1,237.66,69.66ZM184,128a8,8,0,0,1,0,16H128a8,8,0,0,1-8-8V80a8,8,0,0,1,16,0v48Z\"/>",
 khatma:"<path d=\"M232,128c0,12.51-17.82,21.95-22.68,33.69-4.68,11.32,1.42,30.65-7.78,39.85s-28.53,3.1-39.85,7.78C150,214.18,140.5,232,128,232s-22-17.82-33.69-22.68c-11.32-4.68-30.65,1.42-39.85-7.78s-3.1-28.53-7.78-39.85C41.82,150,24,140.5,24,128s17.82-22,22.68-33.69C51.36,83,45.26,63.66,54.46,54.46S83,51.36,94.31,46.68C106.05,41.82,115.5,24,128,24S150,41.82,161.69,46.68c11.32,4.68,30.65-1.42,39.85,7.78s3.1,28.53,7.78,39.85C214.18,106.05,232,115.5,232,128Z\" class=\"w-tone\"/><path d=\"M225.86,102.82c-3.77-3.94-7.67-8-9.14-11.57-1.36-3.27-1.44-8.69-1.52-13.94-.15-9.76-.31-20.82-8-28.51s-18.75-7.85-28.51-8c-5.25-.08-10.67-.16-13.94-1.52-3.56-1.47-7.63-5.37-11.57-9.14C146.28,23.51,138.44,16,128,16s-18.27,7.51-25.18,14.14c-3.94,3.77-8,7.67-11.57,9.14C88,40.64,82.56,40.72,77.31,40.8c-9.76.15-20.82.31-28.51,8S41,67.55,40.8,77.31c-.08,5.25-.16,10.67-1.52,13.94-1.47,3.56-5.37,7.63-9.14,11.57C23.51,109.72,16,117.56,16,128s7.51,18.27,14.14,25.18c3.77,3.94,7.67,8,9.14,11.57,1.36,3.27,1.44,8.69,1.52,13.94.15,9.76.31,20.82,8,28.51s18.75,7.85,28.51,8c5.25.08,10.67.16,13.94,1.52,3.56,1.47,7.63,5.37,11.57,9.14C109.72,232.49,117.56,240,128,240s18.27-7.51,25.18-14.14c3.94-3.77,8-7.67,11.57-9.14,3.27-1.36,8.69-1.44,13.94-1.52,9.76-.15,20.82-.31,28.51-8s7.85-18.75,8-28.51c.08-5.25.16-10.67,1.52-13.94,1.47-3.56,5.37-7.63,9.14-11.57C232.49,146.28,240,138.44,240,128S232.49,109.73,225.86,102.82Zm-11.55,39.29c-4.79,5-9.75,10.17-12.38,16.52-2.52,6.1-2.63,13.07-2.73,19.82-.1,7-.21,14.33-3.32,17.43s-10.39,3.22-17.43,3.32c-6.75.1-13.72.21-19.82,2.73-6.35,2.63-11.52,7.59-16.52,12.38S132,224,128,224s-9.15-4.92-14.11-9.69-10.17-9.75-16.52-12.38c-6.1-2.52-13.07-2.63-19.82-2.73-7-.1-14.33-.21-17.43-3.32s-3.22-10.39-3.32-17.43c-.1-6.75-.21-13.72-2.73-19.82-2.63-6.35-7.59-11.52-12.38-16.52S32,132,32,128s4.92-9.15,9.69-14.11,9.75-10.17,12.38-16.52c2.52-6.1,2.63-13.07,2.73-19.82.1-7,.21-14.33,3.32-17.43S70.51,56.9,77.55,56.8c6.75-.1,13.72-.21,19.82-2.73,6.35-2.63,11.52-7.59,16.52-12.38S124,32,128,32s9.15,4.92,14.11,9.69,10.17,9.75,16.52,12.38c6.1,2.52,13.07,2.63,19.82,2.73,7,.1,14.33.21,17.43,3.32s3.22,10.39,3.32,17.43c.1,6.75.21,13.72,2.73,19.82,2.63,6.35,7.59,11.52,12.38,16.52S224,124,224,128,219.08,137.15,214.31,142.11ZM173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34Z\"/>",
 bm:"<path d=\"M192,48V224l-64-40L64,224V48a8,8,0,0,1,8-8H184A8,8,0,0,1,192,48Z\" class=\"w-tone\"/><path d=\"M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z\"/>",
 tools:"<path d=\"M208,56V200a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H200A8,8,0,0,1,208,56Z\" class=\"w-tone\"/><path d=\"M200,40H56A16,16,0,0,0,40,56V200a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,80H136V56h64ZM120,56v64H56V56ZM56,136h64v64H56Zm144,64H136V136h64v64Z\"/>",
 radio:"<path d=\"M216,72H32V192a8,8,0,0,0,8,8H216a8,8,0,0,0,8-8V80A8,8,0,0,0,216,72Zm-56,96a32,32,0,1,1,32-32A32,32,0,0,1,160,168Z\" class=\"w-tone\"/><path d=\"M104,168a8,8,0,0,1-8,8H64a8,8,0,0,1,0-16H96A8,8,0,0,1,104,168Zm-8-40H64a8,8,0,0,0,0,16H96a8,8,0,0,0,0-16Zm0-32H64a8,8,0,0,0,0,16H96a8,8,0,0,0,0-16ZM232,80V192a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V72a8,8,0,0,1,5.7-7.66l160-48a8,8,0,0,1,4.6,15.33L86.51,64H216A16,16,0,0,1,232,80ZM216,192V80H40V192H216Zm-16-56a40,40,0,1,1-40-40A40,40,0,0,1,200,136Zm-16,0a24,24,0,1,0-24,24A24,24,0,0,0,184,136Z\"/>",
 kids:"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" class=\"w-tone\"/><path d=\"M92,140a12,12,0,1,1,12-12A12,12,0,0,1,92,140Zm72-24a12,12,0,1,0,12,12A12,12,0,0,0,164,116Zm-12.27,45.23a45,45,0,0,1-47.46,0,8,8,0,0,0-8.54,13.54,61,61,0,0,0,64.54,0,8,8,0,0,0-8.54-13.54ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88.11,88.11,0,0,0-84.09-87.91C120.32,56.38,120,71.88,120,72a8,8,0,0,0,16,0,8,8,0,0,1,16,0,24,24,0,0,1-48,0c0-.73.13-14.3,8.46-30.63A88,88,0,1,0,216,128Z\"/>",
 learn:"<path d=\"M216,113.07v53.22a8,8,0,0,1-2,5.31c-11.3,12.59-38.9,36.4-86,36.4s-74.68-23.81-86-36.4a8,8,0,0,1-2-5.31V113.07L128,160Z\" class=\"w-tone\"/><path d=\"M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z\"/>",
 hadith:"<path d=\"M200,176H104s8,6,8,16a24,24,0,0,1-48,0V64A24,24,0,0,0,40,40H176a24,24,0,0,1,24,24Z\" class=\"w-tone\"/><path d=\"M96,104a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H104A8,8,0,0,1,96,104Zm8,40h64a8,8,0,0,0,0-16H104a8,8,0,0,0,0,16Zm128,48a32,32,0,0,1-32,32H88a32,32,0,0,1-32-32V64a16,16,0,0,0-32,0c0,5.74,4.83,9.62,4.88,9.66h0A8,8,0,0,1,24,88a7.89,7.89,0,0,1-4.79-1.61h0C18.05,85.54,8,77.61,8,64A32,32,0,0,1,40,32H176a32,32,0,0,1,32,32V168h8a8,8,0,0,1,4.8,1.6C222,170.46,232,178.39,232,192ZM96.26,173.48A8.07,8.07,0,0,1,104,168h88V64a16,16,0,0,0-16-16H67.69A31.71,31.71,0,0,1,72,64V192a16,16,0,0,0,32,0c0-5.74-4.83-9.62-4.88-9.66A7.82,7.82,0,0,1,96.26,173.48ZM216,192a12.58,12.58,0,0,0-3.23-8h-94a26.92,26.92,0,0,1,1.21,8,31.82,31.82,0,0,1-4.29,16H200A16,16,0,0,0,216,192Z\"/>",
 hajj:"<path d=\"M200,24V232H152V184H104v48H56V24Z\" class=\"w-tone\"/><path d=\"M232,224H208V32h8a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16h8V224H24a8,8,0,0,0,0,16H232a8,8,0,0,0,0-16ZM64,32H192V224H160V184a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v40H64Zm80,192H112V192h32ZM88,64a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H96A8,8,0,0,1,88,64Zm48,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H144A8,8,0,0,1,136,64ZM88,104a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H96A8,8,0,0,1,88,104Zm48,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H144A8,8,0,0,1,136,104ZM88,144a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H96A8,8,0,0,1,88,144Zm48,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H144A8,8,0,0,1,136,144Z\"/>",
 ruqya:"<path d=\"M216,56v56c0,96-88,120-88,120S40,208,40,112V56a8,8,0,0,1,8-8H208A8,8,0,0,1,216,56Z\" class=\"w-tone\"/><path d=\"M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm0,72c0,37.07-13.66,67.16-40.6,89.42A129.3,129.3,0,0,1,128,223.62a128.25,128.25,0,0,1-38.92-21.81C61.82,179.51,48,149.3,48,112l0-56,160,0ZM82.34,141.66a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32l-56,56a8,8,0,0,1-11.32,0Z\"/>",
 names:"<path d=\"M226.76,135.48l-66.94,24.34-24.34,66.94a8,8,0,0,1-15,0L96.18,159.82,29.24,135.48a8,8,0,0,1,0-15L96.18,96.18l24.34-66.94a8,8,0,0,1,15,0l24.34,66.94,66.94,24.34A8,8,0,0,1,226.76,135.48Z\" class=\"w-tone\"/><path d=\"M229.5,113,166.06,89.94,143,26.5a16,16,0,0,0-30,0L89.94,89.94,26.5,113a16,16,0,0,0,0,30l63.44,23.07L113,229.5a16,16,0,0,0,30,0l23.07-63.44L229.5,143a16,16,0,0,0,0-30ZM157.08,152.3a8,8,0,0,0-4.78,4.78L128,223.9l-24.3-66.82a8,8,0,0,0-4.78-4.78L32.1,128l66.82-24.3a8,8,0,0,0,4.78-4.78L128,32.1l24.3,66.82a8,8,0,0,0,4.78,4.78L223.9,128Z\"/>",
 adhan:"<path d=\"M208,192H48a8,8,0,0,1-6.88-12C47.71,168.6,56,147.81,56,112a72,72,0,0,1,144,0c0,35.82,8.3,56.6,14.9,68A8,8,0,0,1,208,192Z\" class=\"w-tone\"/><path d=\"M224,71.1a8,8,0,0,1-10.78-3.42,94.13,94.13,0,0,0-33.46-36.91,8,8,0,1,1,8.54-13.54,111.46,111.46,0,0,1,39.12,43.09A8,8,0,0,1,224,71.1ZM35.71,72a8,8,0,0,0,7.1-4.32A94.13,94.13,0,0,1,76.27,30.77a8,8,0,1,0-8.54-13.54A111.46,111.46,0,0,0,28.61,60.32,8,8,0,0,0,35.71,72Zm186.1,103.94A16,16,0,0,1,208,200H167.2a40,40,0,0,1-78.4,0H48a16,16,0,0,1-13.79-24.06C43.22,160.39,48,138.28,48,112a80,80,0,0,1,160,0C208,138.27,212.78,160.38,221.81,175.94ZM150.62,200H105.38a24,24,0,0,0,45.24,0ZM208,184c-10.64-18.27-16-42.49-16-72a64,64,0,0,0-128,0c0,29.52-5.38,53.74-16,72Z\"/>",
 update:"<path d=\"M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z\" class=\"w-tone\"/><path d=\"M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z\"/>",
 install:"<path d=\"M216,48V208H40V48A16,16,0,0,1,56,32H200A16,16,0,0,1,216,48Z\" class=\"w-tone\"/><path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z\"/>",
 share:"<path d=\"M208,200a32,32,0,1,1-32-32A32,32,0,0,1,208,200ZM176,88a32,32,0,1,0-32-32A32,32,0,0,0,176,88Z\" class=\"w-tone\"/><path d=\"M176,160a39.89,39.89,0,0,0-28.62,12.09l-46.1-29.63a39.8,39.8,0,0,0,0-28.92l46.1-29.63a40,40,0,1,0-8.66-13.45l-46.1,29.63a40,40,0,1,0,0,55.82l46.1,29.63A40,40,0,1,0,176,160Zm0-128a24,24,0,1,1-24,24A24,24,0,0,1,176,32ZM64,152a24,24,0,1,1,24-24A24,24,0,0,1,64,152Zm112,72a24,24,0,1,1,24-24A24,24,0,0,1,176,224Z\"/>",
 search:"<path d=\"M192,112a80,80,0,1,1-80-80A80,80,0,0,1,192,112Z\" class=\"w-tone\"/><path d=\"M229.66,218.34,179.6,168.28a88.21,88.21,0,1,0-11.32,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z\"/>",
 close:"<path d=\"M216,56V200a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40H200A16,16,0,0,1,216,56Z\" class=\"w-tone\"/><path d=\"M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"/>",
 back:"<path d=\"M216,128l-72,72V56Z\" class=\"w-tone\"/><path d=\"M221.66,122.34l-72-72A8,8,0,0,0,136,56v64H40a8,8,0,0,0,0,16h96v64a8,8,0,0,0,13.66,5.66l72-72A8,8,0,0,0,221.66,122.34ZM152,180.69V75.31L204.69,128Z\"/>",
 play:"<path d=\"M228.23,134.69,84.15,222.81A8,8,0,0,1,72,216.12V39.88a8,8,0,0,1,12.15-6.69l144.08,88.12A7.82,7.82,0,0,1,228.23,134.69Z\" class=\"w-tone\"/><path d=\"M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z\"/>",
 pause:"<path d=\"M208,48V208a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8h40A8,8,0,0,1,208,48ZM96,40H56a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8H96a8,8,0,0,0,8-8V48A8,8,0,0,0,96,40Z\" class=\"w-tone\"/><path d=\"M200,32H160a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm0,176H160V48h40ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Zm0,176H56V48H96Z\"/>",
 stop:"<path d=\"M208,56V200a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H200A8,8,0,0,1,208,56Z\" class=\"w-tone\"/><path d=\"M200,40H56A16,16,0,0,0,40,56V200a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,160H56V56H200V200Z\"/>",
 copy:"<path d=\"M216,40V168H168V88H88V40Z\" class=\"w-tone\"/><path d=\"M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z\"/>",
 previous:"<path d=\"M176,128,96,208V48Z\" class=\"w-tone\"/><path d=\"M181.66,122.34l-80-80A8,8,0,0,0,88,48V208a8,8,0,0,0,13.66,5.66l80-80A8,8,0,0,0,181.66,122.34ZM104,188.69V67.31L164.69,128Z\"/>",
 next:"<path d=\"M160,48V208L80,128Z\" class=\"w-tone\"/><path d=\"M163.06,40.61a8,8,0,0,0-8.72,1.73l-80,80a8,8,0,0,0,0,11.32l80,80A8,8,0,0,0,168,208V48A8,8,0,0,0,163.06,40.61ZM152,188.69,91.31,128,152,67.31Z\"/>",
 tasbih:"<g transform=\"scale(10.666667)\"><path class=\"w-tone\" d=\"M12 4.2a6.7 6.7 0 1 0 0 13.4 6.7 6.7 0 0 0 0-13.4Z\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" d=\"M12 17.1v2.1m0 0-1.4 2.4m1.4-2.4 1.4 2.4\"/><circle cx=\"12\" cy=\"4.4\" r=\"1.9\"/><circle cx=\"17.6\" cy=\"7.5\" r=\"1.9\"/><circle cx=\"17.6\" cy=\"14\" r=\"1.9\"/><circle cx=\"12\" cy=\"17.2\" r=\"1.9\"/><circle cx=\"6.4\" cy=\"14\" r=\"1.9\"/><circle cx=\"6.4\" cy=\"7.5\" r=\"1.9\"/></g>"
};
/* شكل الأيقونات من صفحة المظهر: رفيعة (Light) أو عادية أو مليانة (Fill) */
function M(){var c=document.documentElement.classList;return c.contains("ic-wird")?"w":c.contains("ic-thin")?"l":c.contains("ic-fill")?"f":""}
L.tasbih='<svg class="ph" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="12" cy="3.5" r="1.6"/><circle cx="17.8" cy="5.9" r="1.6"/><circle cx="20" cy="11.6" r="1.6"/><circle cx="17.7" cy="17.1" r="1.6"/><circle cx="12" cy="19.1" r="1.6"/><circle cx="6.3" cy="17.1" r="1.6"/><circle cx="4" cy="11.6" r="1.6"/><circle cx="6.2" cy="5.9" r="1.6"/><path d="M12 20.7v2"/></g></svg>';
var own=Object.prototype.hasOwnProperty;
function H(){return M()}
/* تبسيط الأشكال الخضراء والذهبية من معاينة Canva لشبكة ٢٤ بكسل. */
var navArt={
 home:'<path fill-rule="evenodd" d="M3 9.5 12 3l9 6.5V19a2 2 0 0 1-2 2h-4v-5.5a3 3 0 0 0-6 0V21H5a2 2 0 0 1-2-2z"/><path class="w-nav-gold" d="m2.2 9.1 9.2-6.8a1 1 0 0 1 1.2 0l9.2 6.8-1.1 1.5L12 4.2l-8.7 6.4z"/>',
 library:'<path fill-rule="evenodd" d="M6 3h11a2 2 0 0 1 2 2v13H8a1 1 0 0 0 0 2h11v1.7H8a2.7 2.7 0 0 1-2.7-2.7V4A1 1 0 0 1 6 3Zm1.3 13.5.7-.2h9V5H7.3z"/><path class="w-nav-gold" d="M9.1 7.6h6.2V9H9.1zm0 3h4.7V12H9.1z"/>',
 mushaf:'<path fill-rule="evenodd" d="M2.5 4.3a10 10 0 0 1 9.5 2 10 10 0 0 1 9.5-2v9.2a11.5 11.5 0 0 0-9.5 2.3 11.5 11.5 0 0 0-9.5-2.3zm1.7 1.4v6.2a13 13 0 0 1 6.9 1.4v-6a9.7 9.7 0 0 0-6.9-1.6zm8.7 1.6v6a13 13 0 0 1 6.9-1.4V5.7a9.7 9.7 0 0 0-6.9 1.6z"/><path class="w-nav-gold" d="m4.1 16 7.9 3 7.9-3 .6 1.5-6.3 2.4 3.8 1.4-.6 1.4-5.4-2-5.4 2-.6-1.4 3.8-1.4-6.3-2.4z"/>',
 radio:'<path class="w-nav-gold" d="m4.8 7.3 13-4.6.6 1.5-13 4.7z"/><path fill-rule="evenodd" d="M5 8h14a3 3 0 0 1 3 3v6.7a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3zm.4 4v1.5h5.1V12zm0 3.2v1.5h4.2v-1.5zm11.7-3.3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/><circle class="w-nav-gold" cx="17.1" cy="14.4" r="1"/>',
 prayer:'<path fill-rule="evenodd" d="M12 4a8.8 8.8 0 1 0 0 17.6A8.8 8.8 0 0 0 12 4zm0 1.8a7 7 0 1 1 0 14 7 7 0 0 1 0-14z"/><path d="M11.15 8h1.7v4.2l3 1.8-.9 1.45-3.8-2.3z"/><path class="w-nav-gold" d="M9.3 2.1h5.4v1.6H9.3z"/><circle class="w-nav-gold" cx="12" cy="12.8" r="1"/>',
 settings:'<path d="M4 5.1h16v1.8H4zm0 6h16v1.8H4zm0 6h16v1.8H4z"/><rect class="w-nav-gold" x="7" y="3.6" width="3" height="4.8" rx="1"/><rect class="w-nav-gold" x="14.5" y="9.6" width="3" height="4.8" rx="1"/><rect class="w-nav-gold" x="8.5" y="15.6" width="3" height="4.8" rx="1"/>'
};
navArt.set=navArt.settings;
navArt.bm='<path class="w-bookmark-solid" d="M6 3.5h12v17l-6-3.7-6 3.7z"/><path fill-rule="evenodd" d="M6 3.5h12v17l-6-3.7-6 3.7zm1.7 1.7v12.3l4.3-2.6 4.3 2.6V5.2z"/><path class="w-nav-gold" d="M10 7h4v1.7h-4z"/>';
navArt.copy='<path fill-rule="evenodd" d="M9 7h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm0 1.8a.2.2 0 0 0-.2.2v10a.2.2 0 0 0 .2.2h10a.2.2 0 0 0 .2-.2V9a.2.2 0 0 0-.2-.2z"/><path class="w-nav-gold" d="M5 3h11v1.8H5a.2.2 0 0 0-.2.2v11H3V5a2 2 0 0 1 2-2z"/>';
navArt.share='<path d="m7.6 10.5 7.8-4.4.8 1.5-7.8 4.5zm.8 1.5 7.8 4.5-.8 1.5-7.8-4.5z"/><circle cx="6" cy="12" r="3"/><circle class="w-nav-gold" cx="18" cy="5.5" r="3"/><circle cx="18" cy="18.5" r="3"/>';
navArt.appearance='<path d="M20.8 15.4a8.9 8.9 0 0 1-12-12A9 9 0 1 0 20.8 15.4z"/><path class="w-nav-gold" d="M17.6 3.5l.9 2.5 2.5.9-2.5.9-.9 2.5-.9-2.5-2.5-.9 2.5-.9z"/>';
navArt.data='<path d="M4 7v10c0 2.2 3.6 4 8 4s8-1.8 8-4V7l-1.7-.1V17c0 1-2.6 2.3-6.3 2.3S5.7 18 5.7 17V6.9zM5.4 12c0 1 2.9 2.3 6.6 2.3s6.6-1.3 6.6-2.3v2.1c-1.3 1.2-3.8 1.9-6.6 1.9s-5.3-.7-6.6-1.9z"/><path class="w-nav-gold" fill-rule="evenodd" d="M12 3c4.4 0 8 1.8 8 4s-3.6 4-8 4-8-1.8-8-4 3.6-4 8-4zm0 1.7C8.2 4.7 5.7 6 5.7 7s2.5 2.3 6.3 2.3S18.3 8 18.3 7 15.8 4.7 12 4.7z"/>';
navArt.about='<path fill-rule="evenodd" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 1.8a7.2 7.2 0 1 0 0 14.4 7.2 7.2 0 0 0 0-14.4z"/><path class="w-nav-gold" d="M11.1 10.8h1.8v6h-1.8z"/><circle class="w-nav-gold" cx="12" cy="8" r="1.1"/>';
function wirdIcon(k){
 if(own.call(navArt,k))return '<svg class="ph wi w-nav-art" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+navArt[k]+'</svg>';
 if(!own.call(W,k))return "";
 return '<svg class="ph wi w-duotone" viewBox="0 0 256 256" aria-hidden="true" focusable="false">'+W[k]+'</svg>';
}
function shape(k){
 var mode=M();
 if(mode==="w"&&own.call(W,k))return wirdIcon(k);
 var set=mode==="l"||mode==="w"?L:mode==="f"?F:R;
 return own.call(set,k)?set[k]:own.call(R,k)?R[k]:own.call(F,k)?F[k]:"";
}
function svg(p){return !p?"":p.startsWith("<svg")?p:'<svg class="ph" viewBox="0 0 256 256" aria-hidden="true">'+p+'</svg>'}
var actionPaths={
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.2 15.2 5 5"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 back:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 play:'<path d="M8 5.5 19 12 8 18.5Z"/>',
 pause:'<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>',
 save:'<path d="M20.7 8.8c0 4-4.1 7-8.7 10.5C7.4 15.8 3.3 12.8 3.3 8.8a4.6 4.6 0 0 1 8.7-2.1 4.6 4.6 0 0 1 8.7 2.1Z"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H6a2 2 0 0 0-2 2v10"/>',
 share:'<path d="m8.7 10.6 6.6-3.8m-6.6 6.6 6.6 3.8"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5.5" r="3"/><circle cx="18" cy="18.5" r="3"/>',
 previous:'<path d="m9 6 6 6-6 6"/>',
 next:'<path d="m15 6-6 6 6 6"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="1"/>'
};
function actionIcon(name,cls){
 var key=name==="save"?"bm":name;
 var artwork=own.call(navArt,key)?'<g class="w-action-duotone w-nav-action">'+navArt[key]+'</g>':
  own.call(W,key)?'<g class="w-action-duotone" transform="scale(.09375)">'+W[key]+'</g>':"";
 return '<svg class="w-action-icon w-action-'+name+(cls?" "+cls:"")+(artwork?" w-has-duotone":"")+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+actionPaths[name]+artwork+'</svg>';
}
var actionSlots={
 search:'#searchBtn, .dr-search, .l2-s, .mh-find, #mushafView [data-a=find], .search:has(>#searchInput)>span, #emptyState>span',
 back:'.wp-back, .su-back, .sb-back>span, .lib-back',
 close:'.wd-x, .cp-x, .dr-x, .lp-x, .ww-x, .upd-x, #fClose, #clearSearch, .r-btn[aria-label="إغلاق"], .icon-btn[data-x][aria-label="إغلاق"]',
 play:'#focusCatBtn, .rd-pl',
 stop:'.rd-bp',
 save:'#saveDaily, button.favorite-button, button.rd-fav',
 copy:'#copyDaily, button[data-copy], button[data-ay=copy], button[data-hd=copy], button[data-a=copy]',
 share:'#shareDaily, #fDoneShare, button[data-share], button[data-ay=share], button[data-hd=share], button[data-a=share]',
 previous:'#fPrev, .rt-nav[data-r=prev], .mp-foot [data-m=prev], .pc-day button[data-d="-1"]',
 next:'#fNext, .rt-nav[data-r=next], .mp-foot [data-m=next], .pc-day button[data-d="1"]'
};
function renderActions(){
 Object.keys(actionSlots).forEach(function(name){
  document.querySelectorAll(actionSlots[name]).forEach(function(host){
   if(host.querySelector(':scope > .w-action-'+name))return;
   var existing=host.querySelector(':scope > svg,:scope > i[data-ic]');
   if(existing){existing.outerHTML=actionIcon(name);return}
   if(/^[×✕✖→←▶■›‹★☆♡♥]$/.test(host.textContent.trim()))host.replaceChildren();
   else if(name==="save"&&host.firstChild&&host.firstChild.nodeType===3){
    host.firstChild.textContent=host.firstChild.textContent.replace(/^\s*[♡♥]\s*/," ");
   }
   host.insertAdjacentHTML("afterbegin",actionIcon(name));
  });
 });
 document.querySelectorAll(".su-play,.nt-play,.mp .r-play").forEach(function(host){
  if(host.querySelector(":scope > .w-action-play"))return;
  var icons=actionIcon("play","w-action-idle")+actionIcon(host.matches(".su-play")?"stop":"pause","w-action-playing");
  var original=host.querySelector(":scope > svg");
  if(original)original.outerHTML=icons;
  else host.insertAdjacentHTML("afterbegin",icons);
 });
}
var pageIcons={
 "#mushafView .mh-ic[data-a=bm]":"bm",
 "#prayerSettingsBtn":"settings"
};
var settingsArt={
 "st-prayer":"prayer","st-adhan":"adhan",notif:"adhan","st-alarm":"alarm","st-dr":"tasbih",
 "st-fast":"hijri","st-remind":"hijri","st-look":"appearance","st-qari":"mushaf","st-data":"data",
 "x-setup":"settings","st-about":"about",updChk:"update",ongoing:"prayer",silent:"adhan"
};
var settingsPhotos={
 "st-prayer":"drawer-prayer","st-adhan":"settings-adhan",notif:"drawer-adhan",
 "st-alarm":"drawer-alarm","st-dr":"settings-dhikr","st-fast":"settings-fasting",
 "st-remind":"drawer-hijri","st-look":"settings-appearance","st-qari":"settings-recitation",
 "st-data":"settings-backup","x-setup":"settings-setup","st-about":"settings-about",updChk:"drawer-update"
};
function addRowPhoto(host,name){
 if(host.dataset.photo===name)return;
 host.dataset.photo=name;
 var image=new Image(44,44);
 image.className="w-row-photo";
 image.alt="";
 image.decoding="async";
 image.addEventListener("error",function(){image.remove()},{once:true});
 image.addEventListener("load",function(){image.classList.add("is-ready")},{once:true});
 image.src="/art/"+name+".webp";
 host.prepend(image);
}
var originalSettingsIcons=new WeakMap();
function drawSettingsArt(){
 var enabled=M()==="w";
 document.querySelectorAll(".sh-row .nt-ic,.st-sec h2").forEach(function(host){
  var row=host.closest(".sh-row"),key=row?(row.dataset.icon||row.dataset.id||row.id):host.closest(".st-sec").id;
  if(row&&own.call(settingsPhotos,key))addRowPhoto(host,settingsPhotos[key]);
  var name=settingsArt[key],icon=host.querySelector(":scope > svg");
  if(!name||!icon)return;
  var original=originalSettingsIcons.get(host);
  if(!enabled){if(original&&icon.classList.contains("w-settings-art"))icon.replaceWith(original);return}
  if(icon.classList.contains("w-settings-art"))return;
  var markup=wirdIcon(name);
  if(!markup)return;
  originalSettingsIcons.set(host,icon);
  icon.outerHTML=markup.replace('class="','class="w-settings-art ');
 });
}
var drawerPhotos={
 home:"home",library:"library",mushaf:"quran",tasbih:"tasbih",prayer:"prayer",
 qibla:"qibla",hijri:"hijri",alarm:"alarm",khatma:"khatma",bm:"bm",tools:"tools",
 radio:"radio",kids:"kids",learn:"learn",hadith:"hadith",hajj:"hajj",ruqya:"ruqya",
 names:"names",adhan:"adhan",set:"set",update:"update",install:"install",share:"share"
};
function drawDrawerIcons(){
 document.querySelectorAll(".dr2 .dr-i2[data-n]").forEach(function(button){
  var key=button.dataset.n,host=button.querySelector(".dr-ic"),version=key+H();
  if(!host||host.dataset.ph===version)return;
  var markup=svg(shape(key));
  if(!markup)return;
  host.innerHTML=markup;
  host.dataset.ph=version;
  delete host.dataset.photo;
  if(own.call(drawerPhotos,key))addRowPhoto(host,"drawer-"+drawerPhotos[key]);
 });
}
function draw(){
 Object.keys(pageIcons).forEach(function(selector){
  var k=pageIcons[selector],markup=svg(shape(k));if(!markup)return;
  document.querySelectorAll(selector).forEach(function(host){
   var version=k+H();if(host.dataset.ph===version)return;
   host.innerHTML=markup;host.dataset.ph=version;
  });
 });
 drawDrawerIcons();
 document.querySelectorAll(".l2-shb").forEach(function(b){if(b.dataset.ph)return;var t=b.textContent,k=/الحج/.test(t)?"hajj":/الرقية/.test(t)?"ruqya":/الأطفال/.test(t)?"kids":/أسماء/.test(t)?"names":/تعليم/.test(t)?"learn":/أدوات/.test(t)?"tools":/الأحاديث/.test(t)?"hadith":/ردي الخاص/.test(t)?"bm":null;var o=b.querySelector("svg,img");var markup=k&&svg(shape(k));if(markup){if(o)o.outerHTML=markup;else{var box=b.querySelector('[class*="ic"]')||b.firstElementChild;if(box)box.innerHTML=markup}}b.dataset.ph=1});
 document.querySelectorAll(".bottom-nav.nav5 .nv-radio .ni").forEach(function(ic){if(ic.dataset.ph||!F.radio)return;var on=ic.parentNode.classList.contains("rd-on");ic.innerHTML=svg(on&&M()!=="w"?F.radio:(shape("radio")||F.radio));ic.dataset.ph=1});
 document.querySelectorAll(".bottom-nav.nav5>[data-tab]").forEach(function(a){
  var k=a.dataset.tab,ni=a.querySelector(".ni"),markup=svg(shape(k)),version=k+(M()||"r");
  if(!ni||!markup||ni.dataset.ph===version)return;
  ni.innerHTML=markup;ni.dataset.ph=version;
 });
 renderActions();
 drawSettingsArt();
}
__wOnDom(draw);__wOnView(draw);
var pressMotion=new WeakMap();
var playbackPress=[actionSlots.play,actionSlots.stop,".su-play,.nt-play,.mp .r-play"].join(",");
var compactPress=[".dr2 .dr-i2[data-n],.sh-hub button.sh-row,#searchBtn,#menuBtn,.sb-back",
 actionSlots.back,actionSlots.close,playbackPress].join(",");
var pressTargets=[compactPress,actionSlots.copy,actionSlots.share].join(",");
document.addEventListener("click",function(e){
 var button=e.target.closest&&e.target.closest(pressTargets);
 if(!button||button.matches(":disabled,[aria-disabled=true]")||!window.__wMotionEnabled())return;
 var isCompact=button.matches(compactPress);
 var icon=button.querySelector(isCompact?":scope>svg,.w-row-photo.is-ready,.dr-ic>svg,.nt-ic>svg,.w-action-back,.w-action-close":".w-action-copy,.w-action-share");
 if(!icon||!icon.animate)return;
 var movement=isCompact?"translateY(1px) scale(.84)":
  icon.classList.contains("w-action-copy")?"translateY(1px) scale(.86)":"translateY(-2px) scale(1.13)";
 // Start on both glyphs so a synchronous playback toggle keeps the feedback visible.
 var icons=button.matches(playbackPress)?button.querySelectorAll(":scope>.w-action-icon"):[icon];
 icons.forEach(function(glyph){
  var previous=pressMotion.get(glyph);
  if(previous)previous.cancel();
  pressMotion.set(glyph,glyph.animate([
   {transform:"none"},{transform:movement,offset:.32},{transform:"none"}
  ],{duration:isCompact?150:210,easing:"ease-out"}));
 });
},true);
var saveMotion=new WeakMap();
document.addEventListener("click",function(e){
 var button=e.target.closest&&e.target.closest("#saveDaily,button.favorite-button,button.rd-fav");
 if(!button)return;
 if(!button.isConnected&&button.dataset.fav){
  var buttonClass=button.classList.contains("rd-fav")?"rd-fav":"favorite-button";
  button=document.querySelector('.'+buttonClass+'[data-fav="'+CSS.escape(button.dataset.fav)+'"]');
 }
 if(!button||!button.isConnected)return;
 renderActions();
 var icon=button.querySelector(".w-action-save");
 if(!icon||!icon.animate)return;
 var previous=saveMotion.get(icon);
 if(previous)previous.cancel();
 if(!window.__wMotionEnabled())return;
 var saved=button.getAttribute("aria-pressed")==="true"||button.classList.contains("saved");
 var movement=saved?"translateY(-2px) scale(1.14)":"scale(.88)";
 saveMotion.set(icon,icon.animate([
  {transform:"none"},{transform:movement,offset:.42},{transform:"none"}
 ],{duration:240,easing:"ease-out"}));
});
/* لما نمط التصميم يتغيّر (ui/09-skin-ios.js) نرسم الأيقونات من جديد بالوزن المناسب */
/* لأي مكان تاني بيرسم أيقونات بنفسه (بلاطات المكتبة في ui/25-polish.js): أيقونة وِرد لو الشكل المختار «وِرد» */
window.__wirdIcon=function(k){return M()==="w"?wirdIcon(k)||null:null};
window.__iconsRedraw=function(){
 document.querySelectorAll(".dr2 .dr-ic,.dr2 .dr-search,.l2-shb,.bottom-nav.nav5 .ni").forEach(function(e){delete e.dataset.ph});
 draw();
};
/* حالة أيقونات الشريط السفلي (صفحة مفتوحة/راديو شغّال) بتتغيّر بالـclass: مراقب على الشريط بس مش الصفحة كلها */
__wWait(function(){return document.querySelector(".bottom-nav")},function(n){/* في الفريم الجاي مش فورًا: لو استبدلنا الأيقونة جوه نفس الضغطة، الضغطة بتفقد هدفها والشريط ما يفتحش الصفحة */var q=0;new MutationObserver(function(){if(!q)q=requestAnimationFrame(function(){q=0;draw()})}).observe(n,{subtree:true,attributes:true,attributeFilter:["class","aria-current"]})},15000);
})();

/*nshare*/(function(){var C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
function has(){try{var h=(C.PluginHeaders||[]).find(function(x){return x.name==="WirdAdhan"});return!!(h&&h.methods.some(function(m){return m.name==="share"}))}catch(e){return false}}
if(!has())return;var P=C.Plugins.WirdAdhan;
function b64(f){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(",")[1]||"")};r.onerror=rej;r.readAsDataURL(f)})}
navigator.canShare=function(){return true};
navigator.share=async function(d){d=d||{};var fs=[];for(var f of(d.files||[]))fs.push({name:f.name||"wird.png",mime:f.type||"image/png",data:await b64(f)});var t=[d.text,d.url].filter(Boolean).join("\n");return P.share({files:fs,text:t,title:d.title||""})};
})();

/*laps*/(function(){var R=document.documentElement;
var toEn=__en;var ar=__ar;
/* 1) الضغط على عدّاد الأشواط لا يرجع الصفحة لأولها */
var keep=null;
function scroller(p){var best=p,bt=p.scrollTop;[].forEach.call(p.querySelectorAll("*"),function(e){if(e.scrollTop>bt){best=e;bt=e.scrollTop}});return best}
function restore(n){if(!keep)return;var k=keep;function go(){var el=n;if(k.cls&&k.cls!==n.className){var c=n.querySelector("."+k.cls.trim().split(/\s+/).join("."));if(c)el=c}el.scrollTop=k.y;if(k.win)window.scrollTo(0,k.win)}
n.classList.add("in","wp-noanim");go();requestAnimationFrame(go);
/* المحتوى ممكن يكبر بعد الرسم: نرجّع المكان كل ما الحجم يتغيّر، لمدة قصيرة بس */
var ro=window.ResizeObserver?new ResizeObserver(go):null;if(ro)ro.observe(n);setTimeout(function(){ro&&ro.disconnect();n.classList.remove("wp-noanim")},600)}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".wp-lap,.wp-lr,.wp-chk,.wp-page [data-tab],.wp-page .tl-b,.wp-page button");if(!b||b.closest(".lp-ov")||b.classList.contains("wp-back"))return;var p=b.closest(".wp-page");if(!p)return;
var sc=scroller(p);keep={y:sc.scrollTop,cls:sc===p?"":sc.className,win:window.scrollY,at:Date.now(),old:p,pc:p.className.replace(/\b(in|wp-noanim)\b/g,"").trim()};
setTimeout(function(){if(keep&&keep.old&&document.body.contains(keep.old)){keep=null}},700)},true);
new MutationObserver(function(ms){if(!keep||Date.now()-keep.at>1500)return;ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(keep&&n.classList&&n.classList.contains("wp-page")&&n!==keep.old){if(n.className.replace(/\b(in|wp-noanim)\b/g,"").trim()===keep.pc)restore(n);keep=null}})})}).observe(document.body,{childList:true});
/* 2) وضع العدّ بملء الشاشة */
function info(box){var lab=[].find.call(box.querySelectorAll("*"),function(e){return!e.children.length&&/[0-9٠-٩]+\s*\/\s*[0-9٠-٩]+/.test(e.textContent)});var m=lab?toEn(lab.textContent).match(/(\d+)\s*\/\s*(\d+)/):null;var li=box.closest("li")||box.parentElement;var t=li?(li.querySelector("strong,b,h3,h4")||{}).textContent||"":"";var all=li?li.textContent:"";return{n:m?+m[1]:0,tot:m?+m[2]:7,title:(t||"الأشواط").trim(),sai:/سعي|الصفا|المروة/.test(t+" "+all)&&!/طواف/.test(t)}}
var ov,wake,cur;
function findBox(){var p=[].slice.call(document.querySelectorAll(".wp-page")).pop();if(!p)return null;var bs=[].slice.call(p.querySelectorAll(".wp-laps"));return bs[cur.i]||null}
function render(){var box=findBox();if(!box){close();return}var I=info(box);cur.n=I.n;cur.tot=I.tot;var done=I.n>=I.tot,lap=Math.min(I.n+1,I.tot);
ov.querySelector(".lp-t").textContent=I.title;
ov.querySelector(".lp-n").textContent=ar(I.n);ov.querySelector(".lp-of").textContent="من "+ar(I.tot);
var C=2*Math.PI*118;ov.querySelector(".lp-arc").style.strokeDashoffset=C*(1-I.n/I.tot);
ov.querySelector(".lp-s").textContent=done?"أتممت "+ar(I.tot)+" أشواط، تقبّل الله":(I.sai?("الشوط "+ar(lap)+": "+(lap%2?"من الصفا إلى المروة":"من المروة إلى الصفا")):("أنت في الشوط "+ar(lap)));
ov.querySelector(".lp-tap").disabled=done;ov.querySelector(".lp-undo").disabled=I.n<=0;
ov.querySelector(".lp-dots").innerHTML=Array.from({length:I.tot},function(_,k){return'<i class="'+(k<I.n?"on":"")+'"></i>'}).join("")}
function press(sel){var box=findBox();var b=box&&box.querySelector(sel);if(b)b.click()}
function tap(){if(cur.n>=cur.tot)return;press(".wp-lap");setTimeout(render,120)}
function undo(){var n=cur.n;if(n<=0)return;press(".wp-lr");var k=0;(function step(){if(k>=n-1){setTimeout(render,120);return}k++;setTimeout(function(){press(".wp-lap");step()},90)})()}
function reset(){press(".wp-lr");setTimeout(render,120)}
async function lock(){try{if(navigator.wakeLock)wake=await navigator.wakeLock.request("screen")}catch(e){}}
function close(){if(ov)ov.hidden=true;R.classList.remove("lp-open");try{wake&&wake.release()}catch(e){}wake=null}
function open(i){cur={i:i,n:0,tot:7};if(!ov){ov=document.createElement("div");ov.className="lp-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","عدّاد الأشواط");
ov.innerHTML='<div class="lp-top"><button type="button" class="lp-x" aria-label="إغلاق">✕</button><b class="lp-t"></b><button type="button" class="lp-reset">إعادة</button></div>'+
'<button type="button" class="lp-tap" aria-label="اضغط لعدّ شوط"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="118" class="lp-bg"/><circle cx="130" cy="130" r="118" class="lp-arc" transform="rotate(-90 130 130)" stroke-dasharray="741.4" stroke-dashoffset="741.4"/></svg><span class="lp-in"><span class="lp-n">٠</span><span class="lp-of">من ٧</span></span></button>'+
'<div class="lp-dots"></div><p class="lp-s"></p><p class="lp-hint">اضغط في أي مكان على الدائرة بعد كل شوط</p><button type="button" class="lp-undo">تراجع عن آخر شوط</button>';
document.body.appendChild(ov);
ov.querySelector(".lp-x").onclick=close;ov.querySelector(".lp-tap").onclick=tap;ov.querySelector(".lp-undo").onclick=undo;ov.querySelector(".lp-reset").onclick=function(){(window.__wConfirm?__wConfirm:function(m){return Promise.resolve(confirm(m))})("إعادة العدّ من الصفر؟",{ok:"إعادة العدّ",danger:true}).then(function(y){y&&reset()})}}
ov.hidden=false;R.classList.add("lp-open");lock();render()}
document.addEventListener("visibilitychange",function(){if(!document.hidden&&ov&&!ov.hidden)lock()});
function addBtns(){[].forEach.call(document.querySelectorAll(".wp-page .wp-laps"),function(box,i){if(box.querySelector(".lp-open-b"))return;var b=document.createElement("button");b.type="button";b.className="lp-open-b";b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>وضع العدّ بملء الشاشة';
b.onclick=function(e){e.stopPropagation();var all=[].slice.call(box.closest(".wp-page").querySelectorAll(".wp-laps"));open(all.indexOf(box))};box.appendChild(b)})}
__wOnDom(function(){addBtns()});
})();
/*nav2*/(function(){
/* الشريط السفلي: مصدر واحد لحالة الزر المنوّر، وفتح الصفحات بدون رعشة */
var R=document.documentElement;
function bar(){return document.querySelector(".bottom-nav.nav5")}
function key(c){if(c.dataset.tab)return c.dataset.tab;var h=(c.getAttribute("href")||"").split("#")[1]||c.dataset.nav||"";return h==="top"?"home":h}
function settingsOpen(){return[].some.call(document.querySelectorAll(".st"),function(x){return!x.hidden&&x.offsetHeight>200})}
function current(){if(settingsOpen())return"settings";return R.dataset.view||"home"}
function paint(k){
 var n=bar();if(!n||n.dataset.lit===k&&n.querySelector(".is-lit"))return;
 var changed=!!n.dataset.lit&&n.dataset.lit!==k;
 n.dataset.lit=k;
 [].forEach.call(n.children,function(c){
  var on=key(c)===k;
  c.classList.toggle("is-lit",on);
  c.classList.toggle("active",on);
  c.classList.toggle("w-tab-enter",on&&changed&&window.__wMotionEnabled());
  on?c.setAttribute("aria-current","page"):c.removeAttribute("aria-current");
 });
}
var q=0;function update(){if(q)return;q=requestAnimationFrame(function(){q=0;paint(current())})}
/* data-view للتبويبات، و class لكي st-open/wp-open لما الإعدادات أو صفحة فوقية تتفتح */
new MutationObserver(update).observe(R,{attributes:true,attributeFilter:["data-view","class"]});
__wOnDom(update);
document.addEventListener("click",function(e){var c=e.target.closest&&e.target.closest(".bottom-nav.nav5>*");if(!c)return;var k=key(c);
if(k==="settings"&&settingsOpen()&&!document.querySelector(".wp-page"))return;
 /* أي صفحة مفتوحة تُقفل فورًا بدون حركة، ثم يكمل الضغط طبيعي */
 R.classList.add("nav-fast");window.__closeOverlays&&__closeOverlays(true);setTimeout(function(){R.classList.remove("nav-fast")},350);
 paint(k)},true);
paint(current());
})();
/*setup*/(function(){
/* معالج الإعداد الأول — ٤ شاشات: الموقع ← الأذان ← خطوات ضمان الأذان (الناقص فقط) ← جاهز.
   كل إذن بيتطلب في لحظته ومعاه سببه، وباقي الإعدادات (القارئ، المظهر، ذكر الساعة…) اختيارية بعدين. */
var R=document.documentElement,K="wird-setup-done",ov=null,cur=0,listPaint=null,stack=[];
var ar=__ar;
function done(){try{return localStorage.getItem(K)==="1"}catch(e){return true}}
function mark(){try{localStorage.setItem(K,"1");localStorage.setItem("wird-onboarded","1")}catch(e){}}
function RD(){return window.__wirdReady}
function dots(k){var h="";for(var j=0;j<4;j++)h+='<i class="'+(j<=k?"on":"")+'"></i>';return'<div class="su-dots" aria-hidden="true">'+h+"</div>"}
function svg(d){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+"</svg>"}
var IC={geo:svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
 adhan:svg('<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>'),ok:svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>')};
function city(){try{return P.name||"—"}catch(e){return"—"}}
function times(){try{var t=prayerDay(0).t;return"الفجر "+fmtT(t.fajr)+" · الظهر "+fmtT(t.dhuhr)+" · العصر "+fmtT(t.asr)}catch(e){return""}}
function snd(){var S=window.__wirdPush?__wirdPush.state():{},A=window.__ADHANS||{};return{S:S,A:A,k:S.sound&&A[S.sound]?S.sound:"none"}}
function show(html,cls){if(listPaint&&RD()){RD().off(listPaint);listPaint=null}ov&&ov.remove();ov=document.createElement("div");ov.className="su-ov "+(cls||"");ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.innerHTML=(stack.length?'<button type="button" class="su-back su-chip" data-su="back">رجوع</button>':"")+html;document.body.appendChild(ov);R.classList.add("su-on");var h=ov.querySelector("h1");h&&h.setAttribute("tabindex","-1");h&&h.focus({preventScroll:true})}

function geo(){cur=0;
 show(dots(0)+'<div class="su-ic">'+IC.geo+'</div><h1 id="su-geo-title">أين تصلّي؟</h1><p>نحسب مواقيت الصلاة والقبلة من مدينتك.</p>'+
  '<div class="su-card"><div class="su-cr"><div><b><bdi class="su-city"></bdi></b><small class="su-t"></small></div><button type="button" class="su-chip" data-su="city">تغيير المدينة</button></div></div>'+
  '<p class="su-msg" role="status"></p>'+
  '<div class="su-foot"><button type="button" class="su-main" data-su="next"></button><button type="button" class="su-chip su-locate" data-su="locate">'+IC.geo+'تحديد موقعي تلقائيًا</button><button type="button" class="su-link su-sm" data-su="restore">استعادة نسخة احتياطية</button></div>',"su-geo");
 ov.setAttribute("aria-labelledby","su-geo-title");
 paintGeo();
}
function paintGeo(msg){
 if(!ov||cur!==0)return;
 var name=city();
 ov.querySelector(".su-city").textContent=name;
 ov.querySelector(".su-t").textContent=times();
 var next=ov.querySelector('[data-su="next"]');
 next.textContent=name==="—"?"متابعة":"متابعة بمدينة "+name;
 next.disabled=name==="—";
 if(msg!=null)ov.querySelector(".su-msg").textContent=msg;
}

function adhan(){cur=1;var steps=RD()?RD().steps():[],on=steps[0]&&steps[0].ok;
 show(dots(1)+'<div class="su-ic">'+IC.adhan+'</div><h1 id="su-adhan-title">الأذان في وقته</h1><p>'+(on?"تنبيهات الأذان مفعّلة. اختر الصوت الذي تفضّله.":"اختر صوت الأذان، ثم اسمح بالإشعارات عند ظهور طلب الإذن.")+'</p>'+
  '<div class="su-card su-sound"><label for="su-adhan-sound">صوت الأذان</label><select id="su-adhan-sound" class="su-sel"></select>'+
  '<button type="button" class="su-chip su-play" data-su="play">'+svg('<path class="su-play-start" d="M8 5v14l11-7z"/><path class="su-play-stop" d="M6 6h12v12H6z"/>')+'<span>استمع</span></button></div>'+
  '<p class="su-sound-note" hidden>أصوات الأذان غير متاحة حاليًا.</p><p class="su-msg" role="status"></p>'+
  '<div class="su-foot"><button type="button" class="su-main" data-su="enable">'+(on?"متابعة":"فعّل تنبيهات الأذان")+'</button><button type="button" class="su-link" data-su="later">لاحقًا</button></div>',"su-adhan");
 ov.setAttribute("aria-labelledby","su-adhan-title");
 paintSounds();
}
function paintSounds(){
 if(!ov||cur!==1)return;
 var x=snd(),select=ov.querySelector(".su-sel");
 select.replaceChildren();
 select.add(new Option("بدون صوت","none"));
 Object.keys(x.A).filter(function(k){return k!=="none"&&x.A[k].u}).forEach(function(k){
  select.add(new Option(x.A[k].n,k));
 });
 select.value=x.k;
 if(!select.value)select.value="none";
 ov.querySelector(".su-play").disabled=select.value==="none";
 ov.querySelector(".su-sound-note").hidden=select.options.length>1;
}
window.addEventListener("wird-adhan-sounds",paintSounds);

function ready(){cur=2;
 show(dots(2)+'<h1 id="su-permissions-title">أذونات الأذان</h1><p>أكمل الخطوات المطلوبة على جهازك للمساعدة في وصول الأذان في وقته.</p>'+
  '<div class="su-card su-steps rdy-list" role="list" aria-label="الأذونات الناقصة"></div>'+
  '<p class="su-permissions-done" role="status" hidden>اكتملت أذونات الأذان.</p>'+
  '<div class="su-foot"><button type="button" class="su-main" data-su="fin">متابعة</button><button type="button" class="su-link su-skip" data-su="fin">لاحقًا</button>'+
  '<small class="su-permissions-hint">تقدر تكمل الأذونات من صفحة الأذان في الإعدادات.</small></div>',"su-permissions");
 var screen=ov,rd=RD(),box=screen.querySelector(".su-steps");
 screen.setAttribute("aria-labelledby","su-permissions-title");
 listPaint=function(){
  var missing=rd.list(box,true);
  box.hidden=!missing;
  screen.querySelector(".su-permissions-done").hidden=!!missing;
  screen.querySelector(".su-main").hidden=!!missing;
  screen.querySelector(".su-skip").hidden=!missing;
  screen.querySelector(".su-permissions-hint").hidden=!missing;
 };
 rd.on(listPaint);
 listPaint();
 rd.bindList(box);
 rd.refresh();
}

function fin(){cur=3;
 show(dots(3)+'<div class="su-ic su-okic">'+IC.ok+'</div><h1 id="su-finish-title">وِرد جاهز</h1>'+
  '<dl class="su-card su-summary">'+
  '<div><dt>المدينة</dt><dd><bdi data-su-summary="city"></bdi></dd></div>'+
  '<div><dt>تنبيهات الأذان</dt><dd data-su-summary="notifications"></dd></div>'+
  '<div><dt>صوت الأذان</dt><dd><bdi data-su-summary="sound"></bdi></dd></div>'+
  '</dl><p class="su-summary-note"></p>'+
  '<div class="su-foot"><button type="button" class="su-main" data-su="end">ابدأ وِردك</button></div>',"su-finish");
 ov.setAttribute("aria-labelledby","su-finish-title");
 paintSummary();
 if(RD()){listPaint=paintSummary;RD().on(listPaint)}
}
function paintSummary(){
 if(!ov||cur!==3)return;
 var rd=RD(),steps=rd?rd.steps():[],on=!!(steps[0]&&steps[0].ok);
 var pending=on&&steps.some(function(step){return !step.ok});
 var x=snd(),sound=x.S.sound;
 ov.querySelector('[data-su-summary="city"]').textContent=city();
 ov.querySelector('[data-su-summary="notifications"]').textContent=on?(pending?"مفعّلة · أذونات ناقصة":"مفعّلة"):"غير مفعّلة";
 ov.querySelector('[data-su-summary="sound"]').textContent=sound&&sound!=="none"?(x.A[sound]?x.A[sound].n:"الصوت المختار غير متاح حاليًا"):"بدون صوت";
 var note=ov.querySelector(".su-summary-note");
 note.textContent=pending?"تقدر تكمّل الأذونات من صفحة الأذان في الإعدادات.":on?"":"تقدر تفعّل التنبيهات لاحقًا من الإعدادات.";
 note.hidden=!note.textContent;
}
window.addEventListener("wird-adhan-sounds",paintSummary);

function go(k){stack.push(cur);if(k===2){/* لو الأذان مش مفعّل أو مافيش ناقص، نعدّي شاشة الخطوات */var L=RD()?RD().steps():[];if(!(L[0]&&L[0].ok)||!RD().missing()){fin();return}}[geo,adhan,ready,fin][k]()}
function end(){mark();stopPv();stack=[];if(listPaint&&RD())RD().off(listPaint);listPaint=null;ov&&ov.remove();ov=null;R.classList.remove("su-on");window.__wirdGo&&__wirdGo("home")}
var pv=null;
function stopPv(){
 if(pv){pv.pause();pv=null}
 var b=ov&&ov.querySelector(".su-play");
 if(b){b.classList.remove("on");b.querySelector("span").textContent="استمع"}
}

document.addEventListener("change",function(e){
 if(!ov||!ov.contains(e.target)||!e.target.classList.contains("su-sel"))return;
 stopPv();
 ov.querySelector(".su-play").disabled=e.target.value==="none";
 ov.querySelector(".su-msg").textContent="";
 var S=window.__wirdPush&&__wirdPush.state();
 if(!S)return;
 S.sound=e.target.value;
 try{
  localStorage.setItem("wird-push",JSON.stringify(S));
  if(S.sound==="none")localStorage.setItem("wird-snd-none","1");
  else localStorage.removeItem("wird-snd-none");
 }catch(x){}
 if(S.on)__wirdPush.sync(true).catch(function(){});
});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-su]");if(!b||!ov||!ov.contains(b))return;e.preventDefault();var a=b.dataset.su;
 if(a==="back")back();
 else if(a==="next")go(cur+1);
 else if(a==="city"){window.__wirdCity&&__wirdCity(function(){paintGeo("")})}
 else if(a==="locate"){
  var screen=ov;
  b.disabled=true;
  paintGeo("جارٍ تحديد موقعك…");
  var delay=setTimeout(function(){
   if(ov===screen)paintGeo("قد يستغرق تحديد الموقع قليلًا. يمكنك اختيار مدينتك يدويًا.");
  },6000);
  function finish(ok){
   clearTimeout(delay);
   if(ov!==screen)return;
   b.disabled=false;
   if(ok)paintGeo("تم تحديث المدينة.");
   else paintGeo("تعذّر تحديد موقعك. اختر مدينتك من زر «تغيير المدينة».");
  }
  (window.__wirdGeo?__wirdGeo(true):Promise.resolve(false)).then(finish,function(){finish(false)});
 }
 else if(a==="restore"){mark();ov.remove();ov=null;R.classList.remove("su-on");window.__openSettingsPage&&__openSettingsPage("st-data")}
 else if(a==="play"){
  if(pv){stopPv();return}
  var sound=snd().A[ov.querySelector(".su-sel").value];
  if(!sound||!sound.u)return;
  var audio=new Audio(sound.u),status=ov.querySelector(".su-msg");
  pv=audio;
  status.textContent="";
  b.classList.add("on");
  b.querySelector("span").textContent="أوقف الاستماع";
  audio.addEventListener("ended",function(){if(pv===audio)stopPv()});
  audio.play().catch(function(){
   if(pv!==audio)return;
   stopPv();
   status.textContent="تعذّر تشغيل معاينة الصوت.";
  });
 }
 else if(a==="enable"){
  stopPv();
  var adhanScreen=ov,readyState=RD(),msg=ov.querySelector(".su-msg");
  var unavailable="تعذّر تفعيل التنبيهات. جرّب مرة أخرى أو اضغط «لاحقًا».";
  if(!readyState){msg.textContent=unavailable;return}
  var current=readyState.steps()[0];
  if(current&&current.ok){go(2);return}
  b.disabled=true;
  msg.textContent="";
  readyState.act("on").then(function(){
   if(ov!==adhanScreen)return;
   b.disabled=false;
   var step=readyState.steps()[0];
   if(step&&step.ok){go(2);return}
   msg.textContent=(step&&step.block)||"لم يُسمح بالإشعارات. تقدر تفعّلها لاحقًا من الإعدادات.";
  },function(){
   if(ov!==adhanScreen)return;
   b.disabled=false;
   msg.textContent=unavailable;
  });
 }
 else if(a==="later"||a==="fin"){stopPv();go(3)}
 else if(a==="end")end()});
/* زرار الرجوع في الموبايل أثناء المعالج = الشاشة السابقة */
function back(){if(stack.length){stopPv();[geo,adhan,ready,fin][stack.pop()]()}}
window.__suBack=function(){
 if(!ov||document.querySelector(".cp-ov:not([hidden])"))return false;
 try{history.pushState(Object.assign({},history.state||{w:1,v:"home"},{w:1,ov:1,ovd:1}),"",location.href)}catch(x){}
 back();
 return true;
};
window.__openSetup=function(){stack=[];geo()};
/* يظهر مرة واحدة للمستخدم الجديد فقط */
function first(){var old=false;try{old=!!(localStorage.getItem("wird-onboarded")||localStorage.getItem("wird-history")||localStorage.getItem("wird-prayer"))}catch(e){}
 if(done())return;if(old){mark();return}setTimeout(geo,600)}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",first):first();
})();

/*shell*/
/* الإطار: الإذاعة في القائمة الجانبية، مدير الصفحات الفوقية، فتح صفحات الإعدادات مباشرة */
(function(){
var RAD='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M7 8l9-5"/><circle cx="15.5" cy="14" r="2.5"/><path d="M6.5 12.5h4M6.5 15.5h4"/></svg>';
function drawer(){var d=document.querySelector(".dr2 .dr-p");if(!d||d.querySelector('[data-n="radio"]'))return;var k=d.querySelector('[data-n="kids"]');if(!k)return;var r=document.createElement("button");r.type="button";r.className="dr-i2";r.dataset.n="radio";r.innerHTML='<span class="dr-ic">'+RAD+'</span><span class="dr-l">إذاعة القرآن الكريم</span>';r.onclick=function(e){e.stopPropagation();var x=document.querySelector(".dr2 [data-x]");x&&x.click();setTimeout(function(){window.__openRadio&&__openRadio()},200)};k.parentNode.insertBefore(r,k)}
__wOnDom(drawer);
})();
/* «الإعدادات» صفحة فوقية وليست view: لو اتضبطت كـ view نرجع للرئيسية */
(function(){var R=document.documentElement;function g(){if(R.dataset.view==="settings"&&window.__setView)__setView("home",false)}new MutationObserver(g).observe(R,{attributes:true,attributeFilter:["data-view"]});g()})();
(function(){var R=document.documentElement;
/* كل الطبقات اللي بتتفتح فوق الصفحة في مكان واحد: أي طبقة جديدة تتضاف هنا لكي الرجوع والشريط السفلي يقفلوها */
var SEL='.wp-page,.st,.wd-sheet:not(.dr2),#focus,.reader,.mp,.qx,.mt-sheet,.lp-ov';
function openOv(){return[].slice.call(document.querySelectorAll(SEL)).filter(function(o){if(o.hidden)return false;var c=getComputedStyle(o);return c.display!=="none"&&c.visibility!=="hidden"})}
/* fast: من غير ضغط زرار الرجوع (الشريط السفلي بيستخدمه لكي ما يحصلش history.back وسط التنقل) */
function closeAll(fast){openOv().forEach(function(o){var b=(!fast||o.classList.contains("st"))&&o.querySelector("[data-x],.wp-back,.wd-x,#fClose,[data-m=close]");if(b)b.click();if(o.classList.contains("wp-page")||o.classList.contains("lp-ov")||o.classList.contains("mt-sheet")||(o.classList.contains("wd-sheet")&&fast)){o.remove()}else if(!o.hidden&&getComputedStyle(o).display!=="none"){o.hidden=true}});R.classList.remove("ov-lock","reader-open","wp-open")}
window.__closeOverlays=closeAll;
function mushafOpen(){var m=document.querySelector(".mp:not([hidden]),#focus:not([hidden]),.lp-ov:not([hidden])");return!!(m&&getComputedStyle(m).display!=="none")}
function sp(k,v){if(R.style.getPropertyValue(k)!==v)R.style.setProperty(k,v)}function sync(){R.classList.toggle("nav-off",mushafOpen());var n=document.querySelector(".bottom-nav.nav5");if(n&&n.offsetHeight)sp("--nav-h",n.offsetHeight+"px");if(n){var so=[].some.call(document.querySelectorAll(".st"),function(x){return!x.hidden&&x.offsetHeight>200});R.classList.toggle("st-open",so);/* ارتفاع الشريط العلوي يتقاس مرة واحدة لما الإعدادات تتفتح: الصفحة بترجع «home» لحظة ورا الإعدادات فالشريط بيطول ويقصر وكانت الإعدادات بتتهز */var tb=document.querySelector(".topbar");if(so&&!tbLock&&tb&&tb.offsetHeight){tbLock=1;sp("--tb-h",tb.offsetHeight+"px")}if(!so){tbLock=0;if(tb&&tb.offsetHeight)sp("--tb-h",tb.offsetHeight+"px")}}}var tbLock=0;
var q=0;function later(){if(!q)q=requestAnimationFrame(function(){q=0;sync()})}new MutationObserver(later).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});addEventListener("resize",later);later();})();
(function(){function W(ms){return new Promise(function(r){setTimeout(r,ms)})}
async function page(id){if(!window.__openSettings)return null;__openSettings();await W(250);var st=[].find.call(document.querySelectorAll(".st"),function(x){return!x.hidden});var r=st&&st.querySelector('.sh-row[data-id="'+id+'"]');if(!r)return null;r.click();await W(450);return[].slice.call(document.querySelectorAll(".wp-page.sh-page")).pop()||null}
window.__openSettingsPage=page;
var MAP={update:function(){window.__wirdCheck?__wirdCheck():page("st-about")},adhan:function(){page("notif")},alarm:function(){page("st-alarm")}};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".dr2 [data-n]");if(!b||!MAP[b.dataset.n])return;e.preventDefault();e.stopImmediatePropagation();var x=document.querySelector(".dr2 [data-x],.dr2 .wd-x");x&&x.click();setTimeout(MAP[b.dataset.n],250)},true)})();
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".dr2 .dr-p [data-n]");if(!b||b.dataset.n==="set")return;[].forEach.call(document.querySelectorAll(".st"),function(s){if(!s.hidden){var x=s.querySelector(".st-bar [data-x]");x?x.click():s.hidden=true}});[].forEach.call(document.querySelectorAll(".wp-page.sh-page"),function(p){p.remove()})},true);
/* إخفاء شارة «إسناده ضعيف» الحمراء فقط (يبقى سطر التخريج كما هو) */
(function(){var q=0;function hide(){q=0;[].forEach.call(document.querySelectorAll("#focus span,#focus b,#focus em,#focus div,.wp-page span,.wp-page b,.wp-page div"),function(e){if(e.children.length===0&&e.dataset.wNoGrade!=="1"&&/^\s*إسناده\s+ضعيف\s*$/.test(e.textContent)){e.dataset.wNoGrade="1";e.style.display="none"}})}
__wOnDom(hide)})();/* صفحة الأذكار بتتبني على دفعتين: نحجز مكان صف المربعات بآخر ارتفاع ليه، فالقوايم اللي تحته ما تتحركش وقت البناء — من غير أي إخفاء أو وميض */
(function(){var lib=document.getElementById("library");if(!lib)return;/* بيقيس بس والأذكار ظاهرة: القياس وهي مخفية كان بيجبر المتصفح يرتّب الصفحة كلها مع كل تغيير في الصفحة */function keep(){if(document.documentElement.dataset.view!=="library")return;var sh=lib.querySelector(".l2-sh");if(sh&&sh.offsetHeight>40){var h=sh.offsetHeight+"px";if(lib.style.getPropertyValue("--l2sh")!==h)lib.style.setProperty("--l2sh",h)}}window.__wOnDom&&__wOnDom(keep);window.__wOnView&&__wOnView(keep);addEventListener("resize",keep)})();

/*home*/
/* الرئيسية: كارت اليوم، آية/حديث اليوم، أذكار اليوم، المصحف */
(function(){var R=document.documentElement;var ar=__ar;
var hm=__t12;

/* 3) آية وحديث اليوم في كارت واحد بتبويبين */
function findAy(main){var out=[];
[].forEach.call(main.querySelectorAll('.hadith-day,section.ay,[class*="ayah-day"],[class*="aya-day"],h2,h3,.eyebrow'),function(el){
 if(!el.classList.contains("hadith-day")&&!el.classList.contains("ay")&&!/day/.test(el.className)&&!/^\s*(آية|حديث) اليوم/.test(el.textContent))return;
 var box=/^(H2|H3|P)$/.test(el.tagName)?(el.closest(".card,[class*='-card'],section,aside")||el.parentNode):el;
 if(box===main||box.closest("#homeAlerts,#ayCard,.today-card,#skyCard,#library,#favoritesSection,#prayer,#surahs,#tasbih,#stats,#mushafView,.wp-page"))return;
 if(box.parentNode!==main){var top=box.closest("main>*");if(top&&top!==box&&!top.classList.contains("hero")&&!top.querySelector(".today-card"))box=top;else main.appendChild(box)}
 if(out.indexOf(box)<0&&!out.some(function(o){return o.contains(box)}))out.push(box)});
return out}
function card(list){var c=document.getElementById("ayCard");if(!c){c=document.createElement("section");c.id="ayCard";c.className="container";c.dataset.v="home";c.setAttribute("aria-label","آية وحديث اليوم")}
/* رسمة كارت اليوم بتتبع الوقت (CSS: #ayCard[data-tod]) */try{c.dataset.tod=timeCategory()}catch(e){}
if(!list.length)return c;
list.sort(function(x,y){return isHd(x)-isHd(y)});
list.forEach(function(x){if(x.parentNode!==c)c.appendChild(x)});
var w=c.querySelector(".ay-tabs");if(list.length>1&&!w){w=document.createElement("div");w.className="ay-tabs";w.setAttribute("role","tablist");
 list.forEach(function(sec,i){var b=document.createElement("button");b.type="button";b.setAttribute("role","tab");b.textContent=isHd(sec)?"حديث اليوم":"آية اليوم";
 b.onclick=function(){list.forEach(function(x,k){x.classList.toggle("ay-hide",k!==i)});[].forEach.call(w.children,function(t,k){t.setAttribute("aria-selected",String(k===i))})};w.appendChild(b)});
 c.insertBefore(w,c.firstChild);w.firstChild.click()}
return c}
function isHd(x){return x.classList.contains("hadith-day")||!!x.querySelector(".hadith-day")||/حديث اليوم/.test((x.querySelector("h2,h3,.eyebrow")||{}).textContent||"")?1:0}
/* 4) ترتيب الرئيسية */
function order(){var main=document.querySelector("main");if(!main)return;
var today=document.querySelector(".today-card"),tsec=today&&today.closest("main>*");
var ac0=document.getElementById("ayCard"),ays=ac0&&ac0.children.length>1?[]:findAy(main);
var ac=card(ays);
var al=document.getElementById("homeAlerts");if(!al){al=document.createElement("section");al.id="homeAlerts";al.className="container";al.dataset.v="home";al.setAttribute("aria-label","أذكار اليوم");window.__renderDayArc&&__renderDayArc(al)}
var prev=tsec&&tsec.parentNode===main?tsec:null;
/* أذكار اليوم بتتحط جوه مشهد السماء لو موجود (window.__placeDayArc تحت)، وإلا مكانها العادي */
var sky=document.getElementById("skyCard");if(sky&&al.parentElement!==sky)sky.appendChild(al);
(sky?[ac]:[al,ac]).forEach(function(x){var want=prev?prev.nextSibling:main.firstChild;if(x!==want)main.insertBefore(x,want);prev=x});
R.classList.add("home-v2")}
function run(){order()}
/* يعيد الترتيب كل ما محتوى الرئيسية يتغيّر (الحديث مثلًا بيوصل متأخر) — الترتيب نفسه ما بيحرّكش حاجة لو كل شيء في مكانه */
var q=0;function later(){if(!q)q=requestAnimationFrame(function(){q=0;run()})}
run();var M=document.querySelector("main");M&&new MutationObserver(later).observe(M,{childList:true,subtree:true});if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);

})();

/* ── أذكار اليوم: مسار الشمس ── */(function(){
/* أذكار اليوم «مسار اليوم»: قوس الشمس من الفجر للعشاء وعليه محطات الأذكار */
var R=document.documentElement,DUHA="<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><path d=\"M17 12a5 5 0 1 1-10 0a5 5 0 0 1 10 0Z\"/><path stroke-linecap=\"round\" d=\"M12 2v1.5m0 17V22m7.07-2.929l-1.06-1.06M5.99 5.989L4.928 4.93M22 12h-1.5m-17 0H2m17.071-7.071l-1.06 1.06M5.99 18.011l-1.06 1.06\"/></g>",NS="http://www.w3.org/2000/svg",IC={"sun": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"1.5\"><path stroke-linejoin=\"round\" d=\"M9.5 6.5C9.992 5.994 11.3 4 12 4m2.5 2.5C14.008 5.994 12.7 4 12 4m0 0v6\"/><path d=\"M18.363 10.636L16.95 12.05M3 17h2m.637-6.364L7.05 12.05M21 17h-2m2 3H3m13-3a4 4 0 0 0-8 0\"/></g>", "moon": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"1.5\"><path stroke-linejoin=\"round\" d=\"M9.5 7.5c.492.506 1.8 2.5 2.5 2.5m2.5-2.5c-.492.506-1.8 2.5-2.5 2.5m0 0V4\"/><path d=\"M18.363 10.636L16.95 12.05M3 17h2m.637-6.364L7.05 12.05M21 17h-2m2 3H3m13-3a4 4 0 0 0-8 0\"/></g>", "zz": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M21.5 14.078A8.557 8.557 0 0 1 9.922 2.5C5.668 3.497 2.5 7.315 2.5 11.873a9.627 9.627 0 0 0 9.627 9.627c4.558 0 8.376-3.168 9.373-7.422\"/>", "book": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"m19.648 5.437l-.659-1.043c-.364-.577-.546-.866-.785-.892c-.238-.027-.505.247-1.038.795c-1.722 1.77-3.444 1.508-5.166 4.691c-1.722-3.183-3.444-2.921-5.166-4.691c-.533-.548-.8-.822-1.038-.795c-.239.026-.421.315-.785.892l-.658 1.043c-.255.402-.382.604-.347.816c.034.212.217.357.584.647l6.182 4.898c.591.468.887.702 1.228.702s.637-.234 1.228-.702L19.41 6.9c.367-.29.55-.435.584-.647c.035-.212-.092-.414-.346-.816M22 8.5l-16 12v-4.696M2 8.5l16 12v-4.696\"/>"};
var ar=__ar;
var hm=__t12;
/* طرفي القوس جوّه بمسافة تكفي نصف قطر المحطة الحالية مع هالتها، عشان دائرة النوم/الصباح ما تطلعش بره الكارت */
var W=340,H=132,P0=[304,112],C=[170,-26],P2=[36,112];
function pt(t){var u=1-t;return[u*u*P0[0]+2*u*t*C[0]+t*t*P2[0],u*u*P0[1]+2*u*t*C[1]+t*t*P2[1]]}
function arc(a,b){var d="",n=40;for(var i=0;i<=n;i++){var p=pt(a+(b-a)*i/n);d+=(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)}return d}
function cat(rx){try{return(categories.find(function(c){return rx.test(c.name)})||{}).id}catch(e){return null}}
function hours(){return __nowH()}
/* محطة «أذكار اليوم»: أيقونة Solar مليانة (duotone) بلون دهبي — شروق/شمس/غروب/هلال ونجوم (رخصة MIT/CC-BY عبر Iconify) */
function render(box){if(!box)return;var t=null;try{t=prayerDay(0).t}catch(e){}
 if(!t){box.innerHTML="";return}
 var span=t.isha-t.fajr,pos=function(h){return Math.max(0,Math.min(1,(h-t.fajr)/span))},now=hours();
 var st=[{k:"morning",n:"الصباح",at:t.sunrise!=null?t.sunrise:t.fajr+1,from:t.fajr,to:t.asr,ic:"sun",rx:/الصباح/},
  {k:"duha",n:"الضحى",at:(t.sunrise+t.dhuhr)/2,from:t.sunrise+1/3,to:t.dhuhr-1/6,ic:"duha",rx:/الضحى/},
  {k:"evening",n:"المساء",at:t.asr,from:t.asr,to:t.isha,ic:"moon",rx:/المساء/},
  {k:"sleep",n:"النوم",at:t.isha,from:t.isha,to:t.fajr+24,ic:"zz",rx:/النوم/}];
 var night=now<t.fajr||now>=t.isha,gap=!night&&now>=t.dhuhr&&now<t.asr,/* بعد الظهر لحد العصر: الصباح خلص، والجاي المساء */cur=night?"sleep":(now>=t.asr||gap)?"evening":now>=t.sunrise+1/3&&now<t.dhuhr-1/6?"duha":"morning",sun=pos(now);
 var g='<svg class="da-svg" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="مسار اليوم">'
  +'<path class="da-track" d="'+arc(0,1)+'"/>'+(night?"":'<path class="da-done" d="'+arc(0,sun)+'"/>');
 if(!night&&now<t.maghrib){var s=pt(sun);/* بعد المغرب الشمس غربت: مفيش نقطة شمس */g+='<circle class="da-sun" cx="'+s[0].toFixed(1)+'" cy="'+s[1].toFixed(1)+'" r="5"/>'}
 st.forEach(function(x){var p=pt(pos(x.at)),on=x.k===cur,past=!on&&now>=t.fajr&&now<t.isha+24&&(x.k==="morning"?now>=t.sunrise+1/3:x.k==="duha"?now>=t.dhuhr-1/6:x.k==="evening"?now>=t.isha:false),r=on?21:16;
  g+='<g class="da-st'+(on?" is-now":"")+(past?" is-past":"")+'" data-k="'+x.k+'" tabindex="0" role="button" aria-label="أذكار '+x.n+'"><circle class="da-halo" cx="'+p[0]+'" cy="'+p[1]+'" r="'+(r+7)+'"/><circle class="da-dot" cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'"/><svg x="'+(p[0]-r*.6)+'" y="'+(p[1]-r*.6)+'" width="'+(r*1.2)+'" height="'+(r*1.2)+'" viewBox="0 0 24 24" fill="none" class="da-ic">'+(x.ic==="duha"?DUHA:IC[x.ic])+'</svg></g>'});
 g+="</svg>";
 var labels='<div class="da-labels">'+st.map(function(x){var on=x.k===cur,left=Math.max(13,Math.min(87,pt(pos(x.at))[0]/W*100));return'<button type="button" class="da-lb'+(on?" is-now":"")+'" data-k="'+x.k+'" style="left:'+left.toFixed(1)+'%"><b>'+x.n+'</b>'+(on?'<small>'+(gap?'بعد العصر':'الآن')+'</small>':'')+'</button>'}).join("")+"</div>";
 var curS=st.filter(function(x){return x.k===cur})[0],fri=new Date().getDay()===5;
 var sky=night?"sky-night":now>=t.asr?"sky-sunset":"sky-dawn";
 box.innerHTML='<div class="da-card '+sky+'"><div class="da-hd"><h2>أذكار اليوم</h2>'+(fri?'<button type="button" class="da-kahf" data-sura="18"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">'+IC.book+'</svg>سورة الكهف</button>':"")+'</div>'+g+labels+'<button type="button" class="da-go" data-k="'+cur+'">'+(cur==="duha"?"حان وقت صلاة الضحى":gap?"أذكار المساء تبدأ بعد العصر":"ابدأ أذكار "+curS.n)+'</button></div>';
 box.dataset.min=Math.floor(now*60);box._st=st;
 place()}
/* القوس جزء من مشهد السماء نفسه: نفس السماء ونفس الشمس، مش بطاقة منفصلة. كارت السماء بيتبني بعدين، فبنتأكد مع كل تغيير في الصفحة */
function place(){var box=document.getElementById("homeAlerts"),sky=document.getElementById("skyCard");if(box&&sky&&box.parentElement!==sky)sky.appendChild(box)}
window.__placeDayArc=place;place();
function open(k){var box=document.getElementById("homeAlerts"),x=(box&&box._st||[]).filter(function(s){return s.k===k})[0];if(!x)return;var id=cat(x.rx);if(!id&&k==='duha'){var g=box.querySelector('.da-go');if(g){g.textContent='صلاة الضحى: من ارتفاع الشمس حتى قبيل الظهر';g.classList.add('is-note')}return}try{openFocus(id||k)}catch(e){}}
document.addEventListener("click",function(e){var el=e.target.closest&&e.target.closest("#homeAlerts [data-k],#homeAlerts [data-sura]");if(!el)return;if(el.dataset.sura){window.__openSurahN&&__openSurahN(+el.dataset.sura,el,{side:true});return}open(el.dataset.k)});
document.addEventListener("keydown",function(e){if(e.key!=="Enter"&&e.key!==" ")return;var el=e.target.closest&&e.target.closest("#homeAlerts .da-st");if(el){e.preventDefault();open(el.dataset.k)}});
window.__renderDayArc=render;
function tick(){var b=document.getElementById("homeAlerts");if(!b||document.hidden)return;if((R.dataset.view||"home")!=="home")return;if(b.dataset.min!==String(Math.floor(hours()*60)))render(b)}
render(document.getElementById("homeAlerts"));__wEvery(60,tick);document.addEventListener("visibilitychange",tick);
})();

/* ── كارت اليوم: ميعاد الصلاة القادمة ── */(function(){
/* كارت اليوم: ميعاد الصلاة القادمة نفسه بخط كبير، وتحت اسمها «بعد كذا» */
var P=[["fajr","الفجر"],["dhuhr","الظهر"],["asr","العصر"],["maghrib","المغرب"],["isha","العشاء"]];
var ar=__ar;
function clock(h){var s=__t12(h).split(" ");return{t:s[0],p:s[1]}}
function next(){return __nextPrayer()}
function left(h){var s=Math.max(0,Math.round(h*3600));if(s<60)return"بعد "+ar(s)+" ثانية";var m=Math.ceil(s/60);if(m<60)return"بعد "+ar(m)+" دقيقة";var H=Math.floor(m/60),M=m%60;return"بعد "+ar(H)+" س"+(M?" "+ar(M)+" د":"")}
var last="";
function paint(){var box=document.querySelector("#skyCard .sk-next");if(!box)return;var x=next();if(!x)return;
 var el=box.querySelector(".sk-x");if(!el){el=document.createElement("div");el.className="sk-x";el.innerHTML='<div class="sk-x-n"><b></b><small></small></div><div class="sk-x-t"><span></span><i></i></div>';box.appendChild(el);box.classList.add("sk-x-on")}
 var c=clock(x.at),key=x.n+"|"+c.t+"|"+left(x.left);if(key===last)return;last=key;
 el.querySelector("b").textContent=x.n;el.querySelector("small").textContent=left(x.left);el.querySelector(".sk-x-t span").textContent=c.t;el.querySelector(".sk-x-t i").textContent=c.p;
 box.setAttribute("aria-label",x.n+" الساعة "+c.t+" "+c.p+"، "+left(x.left))}
__wEverySec(function(){if(!document.hidden&&(document.documentElement.dataset.view||"home")==="home")paint()});paint();
})();

/*reader*/(function(){
/* شاشة القراءة: لمسة على مكان فاضي تخفي/تظهر الشريطين، وزر للوضع الليلي */
var K="wird-mp-night";
function night(){try{return localStorage.getItem(K)==="1"}catch(e){return false}}
var MOON='<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M233.54 142.23a8 8 0 0 0-8-2 88.08 88.08 0 0 1-109.8-109.8 8 8 0 0 0-10-10 104.84 104.84 0 0 0-52.91 37A104 104 0 0 0 136 224a103.09 103.09 0 0 0 62.52-20.88 104.84 104.84 0 0 0 37-52.91 8 8 0 0 0-1.98-7.98Z"/></svg>';
function setup(mp){if(mp.dataset.wRd)return;mp.dataset.wRd=1;mp.classList.toggle("mp-night",night());
 var bar=mp.querySelector(".mp-foot"),rep=bar&&bar.querySelector(".mp-z");
 if(bar&&!bar.querySelector(".mp-nt")){var b=document.createElement("button");b.type="button";b.className="r-btn mp-nt";b.innerHTML=MOON;b.setAttribute("aria-pressed",String(night()));b.setAttribute("aria-label","الوضع الليلي للقراءة");
  b.onclick=function(e){e.stopPropagation();var on=!mp.classList.contains("mp-night");mp.classList.toggle("mp-night",on);b.setAttribute("aria-pressed",String(on));try{localStorage.setItem(K,on?"1":"0")}catch(x){}};
  rep?bar.insertBefore(b,rep):bar.appendChild(b)}
 mp.addEventListener("click",function(e){var t=e.target;if(t.closest("button,input,label,a,.mp-bar,.mp-foot,[role=button]"))return;var line=t.closest(".mp-lines");if(line&&t!==line&&t.textContent.trim())return;mp.classList.toggle("mp-imm")});}
function scan(){var mp=document.querySelector(".mp");if(mp)setup(mp)}
__wOnDom(scan);
})();
/*focus*/(function(){
/* قارئ الأذكار: النص الطويل يبدأ من أوله، حواف ناعمة مع «باقي النص»، والأزرار تتلم في «⋯» */
var q=0;
function els(){var f=document.getElementById("focus");return f&&{f:f,st:document.getElementById("fStage"),acts:document.getElementById("fActs"),bot:f.querySelector(".focus-bottom")}}
function ensure(e){
 if(!e.f.querySelector(".f-more")){var m=document.createElement("button");m.type="button";m.className="f-more";m.setAttribute("aria-label","باقي النص");m.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><span>باقي النص</span>';
  m.addEventListener("click",function(ev){ev.stopPropagation();e.st.scrollBy({top:e.st.clientHeight*.7,behavior:__wScrollBehavior()})});e.st.after(m);
  e.st.addEventListener("scroll",function(){paint(e)},{passive:true})}
 if(e.bot&&!e.bot.querySelector(".f-dots")){var d=document.createElement("button");d.type="button";d.className="icon-btn lg f-dots";d.setAttribute("aria-label","المزيد");d.setAttribute("aria-expanded","false");d.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
  d.addEventListener("click",function(ev){ev.stopPropagation();var o=!e.f.classList.contains("f-acts-open");e.f.classList.toggle("f-acts-open",o);d.setAttribute("aria-expanded",String(o))});e.bot.appendChild(d);
  e.acts.addEventListener("click",function(){e.f.classList.remove("f-acts-open");d.setAttribute("aria-expanded","false")})}}
/* «طويل» يتقاس دايمًا على ارتفاع المسرح في الوضع العادي (والأزرار ظاهرة)؛ لأن f-long بيخفي الأزرار فالمسرح بيكبر،
   ولو اتقاس بعدها النص يبان قصير فيتشال الكلاس وترجع الأزرار — حلقة كانت بترعش الشاشة كل فريم */
function paint(e){var st=e.st,lg=e.f.classList.contains("f-long");if(!lg||!e.f._h0)e.f._h0=st.clientHeight;
 var over=st.scrollHeight-e.f._h0>4,top=st.scrollTop>4,end=st.scrollTop+st.clientHeight>=st.scrollHeight-4;
 e.f.classList.toggle("f-long",over);st.classList.toggle("f-fade-t",over&&top);st.classList.toggle("f-fade-b",over&&!end);e.f.classList.toggle("f-has-more",over&&!end)}
function run(){q=0;var e=els();if(!e||!e.st||!e.acts)return;ensure(e);paint(e)}
function later(){if(!q)q=requestAnimationFrame(run)}
function bind(){var e=els();if(!e||e.f.dataset.wFx)return;e.f.dataset.wFx=1;
 new MutationObserver(later).observe(e.f,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["class","style","hidden"]});
 document.addEventListener("click",function(ev){if(!ev.target.closest("#fActs,.f-dots"))e.f.classList.remove("f-acts-open")});
 addEventListener("resize",function(){e.f._h0=0;e.f.classList.remove("f-long");later()});later()}
__wOnDom(bind);
})();

/*polish*/(function(){
/* ١) أيقونات بلاطات صفحة الأذكار: مجموعة Hugeicons بخط رفيع، كلها من نفس المجموعة ونفس السُمك والمقاس، ولونها --on-hero-acc (اللون الظاهر على المربع الغامق في كل مظهر) */
var T={"الحج والعمرة": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><path d=\"M3 22V5.99c0-.732 0-1.099.204-1.367c.204-.27.556-.367 1.26-.563l7-1.949c.267-.074.4-.111.536-.111s.27.037.535.111l7 1.949c.705.196 1.057.294 1.261.563S21 5.258 21 5.99V22\"/><path stroke-linecap=\"round\" d=\"M2 22h20\"/><path d=\"m3 9l8.566-1.951c.286-.065.582-.065.868 0L21 9\"/><path stroke-linecap=\"round\" d=\"M19.65 12.7L21 13m-5.4-1.2l.9.2m-3.6-.8L12 11l-.9.2m-6.75 1.5L3 13m5.4-1.2l-.9.2\"/><path d=\"M12 7v15\"/></g>", "الرقية الشرعية": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"1.5\"><path d=\"M21 17H6.5a2.5 2.5 0 0 0 0 5H21\"/><path d=\"M21 22a2.5 2.5 0 0 1 0-5\"/><path stroke-linejoin=\"round\" d=\"M13.672 6.672L12.5 5.5l-1.172 1.172H9.672v1.656L8.5 9.5l1.172 1.172v1.656h1.656L12.5 13.5l1.172-1.172h1.656v-1.656L16.5 9.5l-1.172-1.172V6.672z\"/><path stroke-linejoin=\"round\" d=\"M4 19.5v-14A3.5 3.5 0 0 1 7.5 2h10A3.5 3.5 0 0 1 21 5.5V17\"/></g>", "أسماء الله الحسنى": "<path fill=\"none\" stroke=\"currentColor\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"m15 2l.539 2.392a5.39 5.39 0 0 0 4.07 4.07L22 9l-2.392.539a5.39 5.39 0 0 0-4.07 4.07L15 16l-.539-2.392a5.39 5.39 0 0 0-4.07-4.07L8 9l2.392-.539a5.39 5.39 0 0 0 4.07-4.07zM7 12l.385 1.708a3.85 3.85 0 0 0 2.907 2.907L12 17l-1.708.385a3.85 3.85 0 0 0-2.907 2.907L7 22l-.385-1.708a3.85 3.85 0 0 0-2.907-2.907L2 17l1.708-.385a3.85 3.85 0 0 0 2.907-2.907z\"/>", "رُكن الأطفال": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M8 3.5H6.6c-2.168 0-3.252 0-3.926.674C2 4.847 2 5.93 2 8.1v5.3c0 2.168 0 3.253.674 3.926C3.347 18 4.43 18 6.6 18h2.35A3.11 3.11 0 0 1 12 20.5v-15c-.944-1.259-2-2-4-2m8 0h1.4c2.168 0 3.252 0 3.926.674C22 4.847 22 5.93 22 8.1v5.3c0 2.168 0 3.253-.674 3.926C20.653 18 19.568 18 17.4 18h-2.35A3.11 3.11 0 0 0 12 20.5v-15c.944-1.259 2-2 4-2\"/>", "تعليم العبادات": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"1.5\"><path stroke-linejoin=\"round\" d=\"M5 21h11c1.886 0 2.828 0 3.414-.586S20 18.886 20 17v-6c0-1.886 0-2.828-.586-3.414S17.886 7 16 7H8\"/><path d=\"M8 21H4a2 2 0 0 1-2-2m0 0a2 2 0 0 1 2-2c1.886 0 2.828 0 3.414-.586S8 14.886 8 13V8c0-1.886 0-2.828-.586-3.414S5.886 4 4 4a2 2 0 0 0-2 2z\"/><path stroke-linejoin=\"round\" d=\"M11 16.357h.331c.29 0 .435 0 .557.029c.122.028.355.145.82.377c1.602.802 2.671-.6 3.596-1.736c.464-.57.696-.855.696-1.027s-.232-.457-.696-1.027c-.925-1.136-1.994-2.539-3.596-1.736c-.465.232-.698.349-.82.377c-.122.03-.267.03-.557.03H11M20 16h2m-2 4h2m-2-8h2m-2-4h2\"/></g>", "وِردي الخاص": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M4 17.98V9.709c0-3.634 0-5.45 1.172-6.58S8.229 2 12 2s5.657 0 6.828 1.129C20 4.257 20 6.074 20 9.708v8.273c0 2.306 0 3.459-.773 3.871c-1.497.8-4.304-1.867-5.637-2.67c-.773-.465-1.16-.698-1.59-.698s-.817.233-1.59.698c-1.333.803-4.14 3.47-5.637 2.67C4 21.44 4 20.287 4 17.981\"/>", "أدوات المسلم": "<path fill=\"none\" stroke=\"currentColor\" stroke-linejoin=\"round\" stroke-width=\"1.5\" d=\"M3.889 9.663C4.393 10 5.096 10 6.5 10s2.107 0 2.611-.337a2 2 0 0 0 .552-.552C10 8.607 10 7.904 10 6.5s0-2.107-.337-2.611a2 2 0 0 0-.552-.552C8.607 3 7.904 3 6.5 3s-2.107 0-2.611.337a2 2 0 0 0-.552.552C3 4.393 3 5.096 3 6.5s0 2.107.337 2.611a2 2 0 0 0 .552.552Zm11 0C15.393 10 16.096 10 17.5 10s2.107 0 2.611-.337a2 2 0 0 0 .552-.552C21 8.607 21 7.904 21 6.5s0-2.107-.337-2.611a2 2 0 0 0-.552-.552C19.607 3 18.904 3 17.5 3s-2.107 0-2.611.337a2 2 0 0 0-.552.552C14 4.393 14 5.096 14 6.5s0 2.107.337 2.611a2 2 0 0 0 .552.552Zm-11 11C4.393 21 5.096 21 6.5 21s2.107 0 2.611-.337a2 2 0 0 0 .552-.552C10 19.607 10 18.904 10 17.5s0-2.107-.337-2.611a2 2 0 0 0-.552-.552C8.607 14 7.904 14 6.5 14s-2.107 0-2.611.337a2 2 0 0 0-.552.552C3 15.393 3 16.096 3 17.5s0 2.107.337 2.611a2 2 0 0 0 .552.552Zm11 0C15.393 21 16.096 21 17.5 21s2.107 0 2.611-.337c.218-.146.406-.334.552-.552C21 19.607 21 18.904 21 17.5s0-2.107-.337-2.611a2 2 0 0 0-.552-.552C19.607 14 18.904 14 17.5 14s-2.107 0-2.611.337a2 2 0 0 0-.552.552C14 15.393 14 16.096 14 17.5s0 2.107.337 2.611c.146.218.334.406.552.552Z\"/>", "مكتبة الأحاديث": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"1.5\"><path stroke-linejoin=\"round\" d=\"M2 15h13c.932 0 1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C18 16.602 18 17.068 18 18s0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C16.398 21 15.932 21 15 21H2M2 3h13c.932 0 1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C18 4.602 18 5.068 18 6s0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C16.398 9 15.932 9 15 9H2m20 0H9c-.932 0-1.398 0-1.765.152a2 2 0 0 0-1.083 1.083C6 10.602 6 11.068 6 12s0 1.398.152 1.765a2 2 0 0 0 1.083 1.083C7.602 15 8.068 15 9 15h13\"/><path d=\"M21 15c-1.105 0-2-1.343-2-3s.895-3 2-3M3 3c1.105 0 2 1.343 2 3s-.895 3-2 3m0 6c1.105 0 2 1.343 2 3s-.895 3-2 3\"/></g>"};
/* مع أيقونات وِرد (ui/12-icons.js) البلاطات بتاخد نفس الطقم */
var WK={"الحج والعمرة":"hajj","الرقية الشرعية":"ruqya","ركن الأطفال":"kids","أسماء الله الحسنى":"names","تعليم العبادات":"learn","وردي الخاص":"bm","مكتبة الأحاديث":"hadith"};
function tiles(){[].forEach.call(document.querySelectorAll(".l2-shb"),function(b){var t=(b.querySelector("b")||{}).textContent;t=t&&t.trim();if(!T[t])return;var box=b.querySelector(".l2-si");var tn=t.replace(/[\u064B-\u0652]/g,""),w=window.__wirdIcon&&WK[tn]?__wirdIcon(WK[tn]):null,key=t+(w?"|w":"");if(!box||box.dataset.t===key)return;box.dataset.t=key;box.innerHTML=w||'<svg class="w-hg" viewBox="0 0 24 24" fill="none" aria-hidden="true">'+T[t]+'</svg>'})}
/* ٢) صفحة المواقيت: ميعاد الصلاة القادمة نفسه، والأرقام بنفس شكل باقي الصفحة (لون الكارت: السما الحيّة في 38-sky-live.js) */

var ar=__ar;
var hhmm=__t12;
function prayer(){var card=document.querySelector("#prayer .prayer-card"),head=card&&card.querySelector(".prayer-head");if(!head)return;var t;try{t=prayerDay(0).t}catch(e){return}if(!t)return;
 var h=__nowH(),nx=(__nextPrayer()||{}).at;
 var at=head.querySelector(".ph-at");if(!at){at=document.createElement("p");at.className="ph-at";var h2=head.querySelector("#prayerTitle");h2&&h2.after(at)}
 var txt=nx!=null?"الساعة "+hhmm(nx):"";if(at.textContent!==txt)at.textContent=txt;
 var cd=document.getElementById("countdown");if(cd&&/[٠-٩]/.test(cd.textContent))[].forEach.call(document.querySelectorAll("#prayerList li *"),function(e){if(!e.children.length&&/\d/.test(e.textContent))e.textContent=ar(e.textContent)})}
var q=0;function run(){q=0;tiles();if((document.documentElement.dataset.view||"")==="prayer")prayer()}
function later(){if(!q)q=requestAnimationFrame(run)}
/* المربعات بتتبني من جديد في كل زيارة لصفحة الأذكار: نبدّل الأيقونة في نفس اللحظة (قبل الرسم) لكي ما تظهرش القديمة ثم الجديدة */
var L=document.getElementById("library");L&&new MutationObserver(tiles).observe(L,{childList:true,subtree:true});
__wOnDom(later);__wOnView(later);
__wEvery(30,function(){if(document.documentElement.dataset.view==="prayer")prayer()});run();
})();
/*ratb*/(function(){"use strict";
/* «اجعل لسانك رطبًا»: بطاقة في الرئيسية لذكر خفيف بالضغط، من أذكار الفضائل الموجودة في التطبيق بمصادرها.
   العدّ يومي ويُحفظ على الجهاز (wird-ratb). */
var L=[
 {t:"سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ",f:"كلمتان خفيفتان على اللسان، ثقيلتان في الميزان",s:"متفق عليه",g:100},
 {t:"سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ",f:"أحبّ الكلام إلى الله",s:"رواه مسلم",g:100},
 {t:"لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",f:"كنزٌ من كنوز الجنة",s:"متفق عليه",g:100},
 {t:"لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",f:"من قالها مائة مرة كانت له عدل عشر رقاب",s:"متفق عليه",g:100},
 {t:"أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",f:"الاستغفار في كل وقت",s:"",g:100}
];
var AR=function(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[d]})};
var K="wird-ratb";
function day(){var d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function load(){var o={};try{o=JSON.parse(localStorage.getItem(K))||{}}catch(e){}if(o.d!==day())o={d:day(),c:{},i:o.i||0};o.c=o.c||{};return o}
function save(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
var S=load(),el=null;
function total(){var t=0;for(var k in S.c)t+=S.c[k];return t}
/* حبّات سبحة (٣٣ حبّة) حوالين العدّاد: كل ضغطة بتنوّر حبّة، والحبّة اللي اتعدّت دلوقتي بتلمع لحظة.
   بعد ٣٣ بتبدأ لفّة جديدة، والرقم في النص هو العدد الكلي. فوق: «الإمام» (الحبّة الطويلة) علامة البداية. */
function beads(n,animate){var N=33,R=35,lit=n>0?((n-1)%N)+1:0,o='<svg class="rt-ring" viewBox="0 0 80 80" aria-hidden="true"><rect class="rt-imam" x="38" y="-1.5" width="4" height="7" rx="2"/>';
 for(var k=0;k<N;k++){var a=(k+.5)/N*2*Math.PI-Math.PI/2,x=40+R*Math.cos(a),y=40+R*Math.sin(a);
  o+='<circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="2.7" class="rt-b'+(k<lit?" on":"")+(k===lit-1?animate?" now step":" now":"")+'"/>'}
 return o+'</svg>'}
function draw(animate){if(!el)return;S=load();var i=S.i%L.length,x=L[i],n=S.c[i]||0;
 el.innerHTML='<div class="rt-h"><h2 class="rt-k">اجعل لسانك رطبًا بذكر الله</h2><span class="rt-day">اليوم <b>'+AR(total())+'</b></span></div>'+
 '<p class="rt-t" aria-live="polite">'+x.t+'</p><p class="rt-f">'+x.f+(x.s?' <span>· '+x.s+'</span>':'')+'</p>'+
 '<div class="rt-row"><button type="button" class="rt-nav" data-r="prev" aria-label="الذكر السابق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>'+
 '<button type="button" class="rt-tap" data-r="tap" aria-label="سبّح، العدد '+AR(n)+' من '+AR(x.g)+'">'+beads(n,animate)+'<span class="rt-action" aria-hidden="true">سبّح</span><span class="rt-n">'+AR(n)+'</span><small>من '+AR(x.g)+'</small></button>'+
 '<button type="button" class="rt-nav" data-r="next" aria-label="الذكر التالي"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></div>'+
 '<div class="rt-dots" aria-hidden="true">'+L.map(function(_,k){return'<i'+(k===i?' class="on"':'')+'></i>'}).join("")+'</div>'+
 '<p class="rt-src">«لا يزالُ لسانُك رطبًا من ذكرِ الله» · الترمذي وابن ماجه</p>'}
function ensure(){if(el&&el.isConnected)return;var sky=document.getElementById("skyCard");if(!sky)return;
 el=document.getElementById("ratbCard");if(!el){el=document.createElement("section");el.id="ratbCard";el.className="rt container";el.dataset.v="home";el.setAttribute("aria-label","اجعل لسانك رطبًا بذكر الله");
  el.addEventListener("click",function(e){var b=e.target.closest("[data-r]");if(!b)return;var r=b.dataset.r;S=load();var i=S.i%L.length;
   if(r==="tap"){S.c[i]=(S.c[i]||0)+1;try{navigator.vibrate&&navigator.vibrate(S.c[i]%L[i].g===0?[30,60,30]:8)}catch(x){}}
   else S.i=(i+(r==="next"?1:L.length-1))%L.length;
   var focused=document.activeElement===b;save(S);draw(r==="tap");
   if(focused)el.querySelector('[data-r="'+r+'"]').focus({preventScroll:true})})}
 sky.insertAdjacentElement("afterend",el);document.documentElement.classList.add("rt-on");draw()}
(window.__wOnDom||function(f){document.addEventListener("DOMContentLoaded",f)})(ensure);__wEvery(60,function(){if(el&&load().d!==S.d)draw()});
})();
/*view-guard*/(function(){"use strict";
/* كل قسم في الصفحة الرئيسية لازم يكون عليه data-v باسم الصفحة اللي يظهر فيها، وإلا بيظهر في كل الصفحات.
   أي قسم جديد يتضاف من غير data-v بيتعامل كقسم «الرئيسية» تلقائيًا، لكي المشكلة دي متتكررش. */
function fix(){var m=document.querySelector("main");if(!m)return;for(var i=0;i<m.children.length;i++){var s=m.children[i];if(s.tagName==="SECTION"&&!s.dataset.v){s.dataset.v="home";try{console.warn("[view-guard] قسم بدون data-v اتعامل كرئيسية:",s.id||s.className)}catch(e){}}}}
(window.__wOnDom||function(f){document.addEventListener("DOMContentLoaded",f)})(fix);
})();
/*oem*/(function(){"use strict";
/* شاومي وأوبو وفيفو وهواوي وغيرهم بيقفلوا التطبيق لما يتشال من «التطبيقات الأخيرة»، فيختفي إشعار الصلاة القادمة من شاشة القفل
   ويتأخر الأذان. على الأجهزة دي بس: بطاقة في صفحة الإشعارات تفتح صفحة «التشغيل التلقائي». */
var W=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdAdhan;
if(!window.__WIRD_NATIVE||!W)return;
var OEM=/xiaomi|redmi|poco|oppo|realme|oneplus|vivo|iqoo|huawei|honor|letv|asus/,K="wird-oem-ok",st=null;
function done(){try{return localStorage.getItem(K)==="1"}catch(e){return false}}
function add(){if(done()||!st)return;var pg=[].slice.call(document.querySelectorAll(".wp-page.nt-page")).filter(function(p){var h=p.querySelector("h1");return h&&/الإشعارات/.test(h.textContent)}).pop();
 if(!pg||pg.querySelector(".oem-card"))return;var b=pg.querySelector(".nt-body");if(!b)return;
 var c=document.createElement("div");c.className="oem-card";c.setAttribute("role","note");
 var brand=/xiaomi|redmi|poco/.test(st.oem)?"شاومي":/huawei|honor/.test(st.oem)?"هواوي":/oppo|realme|oneplus/.test(st.oem)?"أوبو":/vivo|iqoo/.test(st.oem)?"فيفو":"هاتفك";
 c.innerHTML='<b>اسمح لوِرد بالعمل في الخلفية</b><p>هواتف '+brand+' تُغلق التطبيق عند إزالته من التطبيقات الأخيرة، فيختفي إشعار الصلاة القادمة من شاشة القفل وقد يتأخر الأذان. فعّل «التشغيل التلقائي» لـ«وِرد» مرة واحدة فقط.</p><div class="oem-b"><button type="button" class="oem-go">افتح التشغيل التلقائي</button><button type="button" class="oem-done">فعّلته</button></div>';
 c.querySelector(".oem-go").onclick=function(){W.openAutostart().catch(function(){})};
 c.querySelector(".oem-done").onclick=function(){try{localStorage.setItem(K,"1")}catch(e){}c.remove()};
 b.insertBefore(c,b.firstChild)}
W.status().then(function(s){if(s&&s.oem&&OEM.test(s.oem)){st=s;__wOnDom(add)}}).catch(function(){});
})();

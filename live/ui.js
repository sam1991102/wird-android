/*dom*/
/* المراقب الواحد للصفحة كلها. أي وحدة محتاجة تعرف إن الصفحة اتغيّرت بتسجّل هنا بدل ما تعمل مراقب لنفسها:
   __wOnDom(fn)        fn تتنادى مرة واحدة في الفريم بعد أي إضافة/حذف عناصر (ولازم تكون آمنة لو اتنادت كذا مرة).
   __wOnView(fn)       fn تتنادى لما الصفحة الظاهرة تتغيّر (data-view على html).
   __wEverySec(fn)     ساعة واحدة كل ثانية لكل العدّادات، بتقف والتطبيق في الخلفية.
   __wEvery(sec,fn)    مؤقّت أبطأ (كل كذا ثانية) على نفس الساعة، وبيقف في الخلفية.
   __wWait(test,fn,ms) يستنى عنصر يظهر وينادي fn بيه مرة واحدة (بدل التكرار بمؤقّت).
   ليه: كان فيه أكتر من ٨٠ مراقب ومؤقّت مستقلّين، كل تغيير صغير بيصحّيهم كلهم — ده كان سبب التقطيع. */
(function(){
var fns=[],q=0,streak=0,quiet=0;
/* أجزاء بتتحدّث كل ثانية (العدّادات وبطاقة السما): تغييرها مش محتاج يصحّي باقي الوحدات */
var TICKING="#skyCard,.tb-strip,#countdown,#nextPillText,#nextName,#settingsBtn,#installBtn,#iqLine";
function run(){q=0;if(++streak>120){streak=0;quiet=Date.now()+500}for(var i=0;i<fns.length;i++){try{fns[i]()}catch(e){console.error(e)}}}
function inTicking(n){var e=n.nodeType===1?n:n.parentElement;return !!(e&&e.closest&&e.closest(TICKING))}
/* بنصحّي الوحدات بس لو اتضاف/اتشال عنصر فعلاً، وبرّه الأجزاء اللي بتعدّ */
function matters(rs){for(var i=0;i<rs.length;i++){var r=rs[i],j;if(inTicking(r.target))continue;for(j=0;j<r.addedNodes.length;j++)if(r.addedNodes[j].nodeType===1)return true;for(j=0;j<r.removedNodes.length;j++)if(r.removedNodes[j].nodeType===1)return true}return false}
new MutationObserver(function(rs){if(q||Date.now()<quiet||!matters(rs))return;q=requestAnimationFrame(run)}).observe(document.documentElement,{childList:true,subtree:true});
window.__wOnDom=function(fn){fns.push(fn);try{fn()}catch(e){console.error(e)}};

var views=[],lastView;
new MutationObserver(function(){var v=document.documentElement.dataset.view;if(v===lastView)return;lastView=v;for(var i=0;i<views.length;i++){try{views[i]()}catch(e){console.error(e)}}}).observe(document.documentElement,{attributes:true,attributeFilter:["data-view"]});
window.__wOnView=function(fn){views.push(fn)};

var secs=[];
function sec(){streak=0;if(document.hidden)return;for(var i=0;i<secs.length;i++){try{secs[i]()}catch(e){console.error(e)}}}
/* نبدأ على أول الثانية لكي كل العدّادات تتغيّر مع بعض */
setTimeout(function(){sec();setInterval(sec,1000)},1000-Date.now()%1000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)sec()});
window.__wEverySec=function(fn){secs.push(fn)};
/* __wEvery(ثواني, fn): مؤقّت أبطأ على نفس الساعة؛ بيقف في الخلفية، وأول ما الصفحة ترجع ينادي اللي فات ميعاده */
var slow=[];secs.push(function(){var t=Date.now();for(var i=0;i<slow.length;i++){var o=slow[i];if(t>=o.due){o.due=t+o.ms;try{o.fn()}catch(e){console.error(e)}}}});
window.__wEvery=function(s,fn){slow.push({ms:s*1000,due:Date.now()+s*1000,fn:fn})};

window.__wWait=function(test,fn,ms){var done=0,v;function chk(){if(done)return;try{v=test()}catch(e){v=null}if(!v)return;done=1;var i=fns.indexOf(chk);if(i>-1)fns.splice(i,1);fn(v)}
 chk();if(done)return;fns.push(chk);setTimeout(function(){if(done)return;done=1;var i=fns.indexOf(chk);if(i>-1)fns.splice(i,1)},ms||6000)};
})();
/*fetch-once*/;(function(){/* ملفات البيانات الثابتة (المصحف والأحاديث) بتتطلب من كذا مكان في نفس اللحظة: نجيبها مرة واحدة ونوزّع نسخة على الكل */
 var F=window.fetch,C={},RX=/^\/(mushaf\/\w+\.json|nawawi\.json|qudsi\.json)$/;
 window.fetch=function(u,o){if(typeof u==="string"&&!o&&RX.test(u)){
  var p=C[u]||(C[u]=F.call(window,u).then(function(r){if(!r.ok)delete C[u];return r},function(e){delete C[u];throw e}));
  return p.then(function(r){return r.clone()})}return F.apply(this,arguments)}})();
/*w-ui*/(function(){"use strict";
/* أشكال النوافذ الموحّدة في وِرد — ٣ أشكال بس:
   ١) صفحة كاملة  window.__wPage({title,sub,cls,html,onClose}) → {el,body,close}
      نفس شكل .wp-page: شريط أخضر بعنوان كبير وسهم رجوع على اليمين. للمحتوى اللي بيتقري أو بيتصفح.
   ٢) لوحة من تحت .wd-sheet (موجودة): للاختيارات السريعة، وزرار × على الشمال.
   ٣) رسالة تأكيد window.__wConfirm(msg,{ok,cancel,danger}) → Promise<boolean> بدل confirm() بتاع النظام. */
var R=document.documentElement;
var reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
window.__wMotionEnabled=function(){return !reducedMotion.matches&&!R.classList.contains("mo-off")};
window.__wScrollBehavior=function(){return window.__wMotionEnabled()?"smooth":"auto"};
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

window.__wPage=function(o){o=o||{};
 var el=document.createElement("div");el.className="wp-page tl-page "+(o.cls||"");if(o.id)el.id=o.id;
 el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",o.title||"");
 el.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>'+esc(o.title)+'</h1>'+(o.sub?'<p>'+esc(o.sub)+'</p>':'')+'</div></header><div class="wp-body"></div>';
 var body=el.querySelector(".wp-body");if(o.html)body.innerHTML=o.html;
 var closed=false;
 function close(){if(closed)return;closed=true;el.classList.remove("in");try{o.onClose&&o.onClose()}catch(e){}
  setTimeout(function(){el.remove();if(!document.querySelector(".wp-page"))R.classList.remove("wp-open")},180)}
 el.querySelector(".wp-back").onclick=close;
 el.addEventListener("click",function(e){if(e.target.closest("[data-x]"))close()});
 document.body.appendChild(el);R.classList.add("wp-open");
 requestAnimationFrame(function(){el.classList.add("in")});setTimeout(function(){el.classList.add("in")},60);
 return{el:el,body:body,close:close}};

var q=[],busy=false;
window.__wConfirm=function(msg,o){o=o||{};return new Promise(function(res){q.push({msg:msg,o:o,res:res});next()})};
function next(){if(busy||!q.length)return;busy=true;var it=q.shift(),o=it.o,prev=document.activeElement;
 var d=document.createElement("div");d.className="w-dlg";d.setAttribute("role","alertdialog");d.setAttribute("aria-modal","true");
 var lines=String(it.msg).split("\n"),head=o.title||lines.shift(),rest=lines.join("\n").trim();
 d.innerHTML='<div class="w-dlg-c"><h2 class="w-dlg-t">'+esc(head)+'</h2>'+(rest?'<p class="w-dlg-p">'+esc(rest)+'</p>':'')+
  '<div class="w-dlg-b"><button type="button" class="w-dlg-no" data-x>'+esc(o.cancel||"إلغاء")+'</button><button type="button" class="w-dlg-ok'+(o.danger?' danger':'')+'">'+esc(o.ok||"موافق")+'</button></div></div>';
 var t=d.querySelector(".w-dlg-t");t.id="wdlg"+Date.now();d.setAttribute("aria-labelledby",t.id);
 function done(v){if(!d.isConnected)return;d.classList.add("out");setTimeout(function(){d.remove();busy=false;try{prev&&prev.focus&&prev.focus()}catch(e){}next()},150);it.res(v)}
 d.querySelector(".w-dlg-ok").onclick=function(){done(true)};d.querySelector(".w-dlg-no").onclick=function(){done(false)};
 d.addEventListener("click",function(e){if(e.target===d)done(false)});
 d.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();done(false)}
  if(e.key==="Tab"){var b=d.querySelectorAll("button"),f=b[0],l=b[b.length-1];if(e.shiftKey&&document.activeElement===f){e.preventDefault();l.focus()}else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f.focus()}}});
 document.body.appendChild(d);setTimeout(function(){d.querySelector(o.danger?".w-dlg-no":".w-dlg-ok").focus()},30)}
/* زرار الرجوع في أندرويد يقفل رسالة التأكيد كإلغاء */
window.__wConfirmOpen=function(){return !!document.querySelector(".w-dlg:not(.out)")};
window.__wConfirmCancel=function(){var b=document.querySelector(".w-dlg:not(.out) .w-dlg-no");if(b){b.click();return true}return false};
})();
/* تشغيل في الخلفية داخل تطبيق أندرويد: كائن بنفس واجهة Audio يشغّل الصوت من خدمة أندرويد (WirdMedia)
   فيستمر مع قفل الشاشة والخروج من التطبيق، وله إشعار تحكم. على الويب لا يُعرَّف ويُستخدم Audio العادي. */
(function(){"use strict";
var P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdMedia;
if(!window.__WIRD_NATIVE||!P)return;
var seq=0,inst={},hooked=false;
function hook(){if(hooked)return;hooked=true;P.addListener("media",function(e){if(e&&e.msg)console.warn("[WirdMedia]",e.type,e.msg);var a=inst[e&&e.owner]||(e&&e.type==="error"&&!e.owner&&inst[B._cur]);if(a)a._on(e.type)})}
function meta(){var m=navigator.mediaSession&&navigator.mediaSession.metadata;return{title:(m&&m.title)||document.title.split("|")[0].trim()||"وِرد",artist:(m&&m.artist)||"وِرد"}}
function BgAudio(src){this._id="a"+(++seq);this._src=src||"";this._played="";this._t=0;this._ended=false;this._ls={};
 this.paused=true;this.preload="auto";this.dataset={};this.volume=1;this.duration=NaN;inst[this._id]=this;hook()}
var B=BgAudio.prototype;
Object.defineProperty(B,"src",{get:function(){return this._src},set:function(v){this._src=String(v||"");if(!this._src)this.pause()}});
Object.defineProperty(B,"currentTime",{get:function(){return this._t},set:function(v){this._t=+v||0;if(this._played===this._src&&this._played)P.seek({t:this._t}).catch(function(){})}});
Object.defineProperty(B,"ended",{get:function(){return this._ended}});
["playing","pause","waiting","ended","error","play"].forEach(function(n){var k="_h"+n;Object.defineProperty(B,"on"+n,{get:function(){return this[k]||null},set:function(f){this[k]=f}})});
B.addEventListener=function(n,f){(this._ls[n]=this._ls[n]||[]).push(f)};
B.removeEventListener=function(n,f){var l=this._ls[n];if(l){var i=l.indexOf(f);if(i>=0)l.splice(i,1)}};
B._fire=function(n){var ev={type:n,target:this,currentTarget:this},self=this;(this._ls[n]||[]).slice().forEach(function(f){try{f.call(self,ev)}catch(x){setTimeout(function(){throw x})}});var h=this["_h"+n];if(h)try{h.call(this,ev)}catch(x){setTimeout(function(){throw x})}};
B._dog=function(on){var self=this;clearTimeout(this._w);if(on)this._w=setTimeout(function(){if(!self.paused&&!self._live){console.warn("[WirdMedia] timeout");self._on("error")}},25000)};
B._on=function(t){if(t!=="waiting")this._dog(false);if(t==="playing"){this._live=true;this.paused=false;this._ended=false;this._fire("playing")}
 else if(t==="pause"){if(this.paused)return;this.paused=true;this._fire("pause")}
 else if(t==="waiting")this._fire("waiting");
 else if(t==="ended"){this.paused=true;this._ended=true;this._fire("ended")}
 else if(t==="error"){this.paused=true;this._played="";this._live=false;P.stop().catch(function(){});this._fire("error")}};
B.play=function(){var self=this;if(!this._src)return Promise.reject(new Error("no src"));
 this.paused=false;this._fire("play");
 if(this._played===this._src&&B._cur===this._id){this._ended=false;return P.resume().then(function(){})}
 var src=this._src;this._played=src;this._ended=false;this._live=false;B._cur=this._id;this._dog(true);
 return new Promise(function(ok){setTimeout(ok,0)}).then(function(){var m=meta();return P.play({src:src,title:m.title,artist:m.artist,owner:self._id})}).then(function(){if(self._t>0)P.seek({t:self._t}).catch(function(){})},function(e){self._dog(false);self.paused=true;self._played="";console.warn("[WirdMedia] play failed",e&&e.message);throw e})};
B.pause=function(){if(B._cur!==this._id){this.paused=true;return}var was=!this.paused;this.paused=true;P.pause().catch(function(){});if(was)this._fire("pause")};
B.load=function(){};
B.removeAttribute=function(n){if(n==="src")this.src=""};B.setAttribute=function(n,v){if(n==="src")this.src=v};B.getAttribute=function(n){return n==="src"?this._src||null:null};
B.canPlayType=function(){return"maybe"};
window.__BgAudio=BgAudio;
/* إيقاف من خارج المشغلات (زر الإيقاف العام) */
window.__bgAudioStop=function(){P.stop().catch(function(){});Object.keys(inst).forEach(function(k){inst[k]._on("pause")})};
})();
/* داخل تطبيق أندرويد: الآية وكلماتها والتفسير الميسر من الملفات المضمّنة (/qdata) بدل الإنترنت.
   يرجّع نفس شكل ردود quran.com: [{verse:{text_uthmani,words}}, {tafsir:{text}}] */
(function(){"use strict";
if(!window.__WIRD_NATIVE)return;
var meta=null,T={};
function J(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+" "+r.status);return r.json()})}
window.__qLocal=function(s,a){s=+s;a=+a;
 return (meta?Promise.resolve(meta):J("/mushaf/meta.json").then(function(m){return meta=m})).then(function(m){
  var pg=m.p&&m.p[s-1]&&m.p[s-1][a-1];if(!pg)throw new Error("no page");
  return Promise.all([J("/qdata/p/"+pg+".json"),T[s]||(T[s]=J("/qdata/t/"+s+".json").catch(function(e){delete T[s];throw e}))])})
 .then(function(r){var v=null;(r[0].verses||[]).forEach(function(x){if(x.verse_key===s+":"+a)v=x});if(!v)throw new Error("no verse");
  var t=r[1][a];if(t==null)throw new Error("no tafsir");
  return[{verse:v},{tafsir:{text:t}}]})};
})();
/* داخل تطبيق أندرويد: تحديد الموقع من النظام مباشرة (WirdGeo) بدل موقع المتصفح.
   لو خدمة الموقع مقفولة أو الإذن مرفوض نهائيًا، بنعرض فتح الإعدادات بدل ما يفشل بصمت. */
(function(){"use strict";
var G=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdGeo;
if(!window.__WIRD_NATIVE||!G||!navigator.geolocation)return;
var busy=null;
function err(code,msg){var e={code:code,message:msg,PERMISSION_DENIED:1,POSITION_UNAVAILABLE:2,TIMEOUT:3};return e}
function ask(msg,fn){setTimeout(function(){(window.__wConfirm?__wConfirm:function(m){return Promise.resolve(confirm(m))})(msg,{ok:"افتح الإعدادات",cancel:"لاحقًا"}).then(function(y){y&&fn()})},50)}
function get(){if(busy)return busy;busy=G.get().then(function(r){busy=null;return r},function(e){busy=null;throw e});return busy}
navigator.geolocation.getCurrentPosition=function(ok,fail){
 /* رسالة فتح الإعدادات تظهر بس لو المستخدم هو اللي ضغط، مش في التحديث التلقائي في الخلفية */
 var user=!navigator.userActivation||navigator.userActivation.isActive;
 get().then(function(r){ok&&ok({coords:{latitude:r.lat,longitude:r.lng,accuracy:r.acc,altitude:null,altitudeAccuracy:null,heading:null,speed:null},timestamp:r.t||Date.now()})},
 function(e){var c=e&&e.code;
  if(c==="off"){user&&ask("خدمة الموقع (GPS) متوقفة في الهاتف.\nهل تريد فتح الإعدادات لتشغيلها؟",function(){G.openSettings()});fail&&fail(err(2,"off"))}
  else if(c==="denied"){user&&G.state().then(function(s){if(s.perm==="denied")ask("إذن الموقع مرفوض لـ«وِرد».\nهل تريد فتح إعدادات التطبيق والسماح بالموقع؟",function(){G.openAppSettings()})}).catch(function(){});fail&&fail(err(1,"denied"))}
  else fail&&fail(err(3,(e&&e.message)||"timeout"))})};
navigator.geolocation.watchPosition=function(ok,fail,o){navigator.geolocation.getCurrentPosition(ok,fail,o);return 1};
navigator.geolocation.clearWatch=function(){};
var pq=navigator.permissions&&navigator.permissions.query&&navigator.permissions.query.bind(navigator.permissions);
if(navigator.permissions)try{navigator.permissions.query=function(d){if(d&&d.name==="geolocation")return G.state().then(function(s){return{state:s.perm,onchange:null,addEventListener:function(){},removeEventListener:function(){}}});return pq?pq(d):Promise.reject(new Error("unsupported"))}}catch(e){}
})();
/* البحث عن مدينة لمواقيت الصلاة: من قائمة المدن المحلية، وأي مدينة في العالم عبر Open-Meteo (بدون حساب).
   window.__wirdCity(done) يفتح النافذة؛ الاختيار يحفظ wird-prayer بنفس شكل «موقعي الحالي» مع pick:1 */
(function(){"use strict";
var N=function(s){return String(s||"").replace(/[ً-ٰٟـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").toLowerCase().trim()};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
function T(m){try{toast(m)}catch(e){}}
function apply(c){try{var near=window.__nearMethod&&!P.mUser?{method:c.method||__nearMethod(c.lat,c.lng)}:{};
 P=Object.assign({},P,{city:"geo",name:c.name,lat:+(+c.lat).toFixed(4),lng:+(+c.lng).toFixed(4),tz:c.tz||P.tz,geoT:Date.now(),pick:1},near);savePrayer();T("تم: المواقيت حسب "+c.name+" ✓");return true}catch(e){T("تعذّر حفظ المدينة");return false}}
window.__wirdCityApply=apply;
window.__wirdCity=function(done){
 var o=document.createElement("div");o.className="wd-sheet cp-ov";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","اختيار المدينة");
 o.innerHTML='<div class="wd-card cp-card"><div class="cp-h"><b>اختر مدينتك</b><button type="button" class="cp-x" data-x aria-label="إغلاق">×</button></div>'+
  '<input type="search" class="cp-q" placeholder="اكتب اسم مدينتك… مثال: القاهرة" autocomplete="off" enterkeyhint="search" aria-label="اسم المدينة">'+
  '<button type="button" class="cp-geo">'+(typeof ic==="function"?ic("pin"):"")+' <span>استخدم موقعي الحالي</span></button><ul class="cp-l" role="listbox"></ul><p class="cp-s" aria-live="polite"></p></div>';
 document.body.appendChild(o);
 var q=o.querySelector(".cp-q"),L=o.querySelector(".cp-l"),S=o.querySelector(".cp-s"),seq=0,tm=0,rows=[];
 function close(){o.remove();done&&done()}
 o.querySelector(".cp-x").onclick=close;o.addEventListener("click",function(e){if(e.target===o)close()});
 o.querySelector(".cp-geo").onclick=function(){var b=this;b.lastChild.textContent="جارٍ تحديد موقعك…";__wirdGeo(false).then(function(ok){if(ok)close();else{b.lastChild.textContent="استخدم موقعي الحالي";S.textContent="تعذّر تحديد موقعك — اكتب اسم مدينتك فوق"}})};
 function draw(){L.innerHTML=rows.map(function(r,i){return'<li><button type="button" role="option" data-i="'+i+'"><b>'+esc(r.name)+'</b><small>'+esc(r.sub||"")+'</small></button></li>'}).join("")}
 L.addEventListener("click",function(e){var b=e.target.closest("[data-i]");if(!b)return;if(apply(rows[+b.dataset.i]))close()});
 function local(v){var n=N(v);return (window.CITIES||CITIES).filter(function(c){return !n||N(c[1]).indexOf(n)>=0||c[0].indexOf(n)>=0}).map(function(c){return{name:c[1],sub:"",lat:c[2],lng:c[3],tz:c[4],method:c[5]}})}
 function run(){var v=q.value.trim(),my=++seq;rows=local(v);draw();S.textContent="";
  if(v.length<2)return;S.textContent="بنبحث…";
  fetch("https://geocoding-api.open-meteo.com/v1/search?count=15&language=ar&format=json&name="+encodeURIComponent(v)).then(function(r){return r.json()}).then(function(j){if(my!==seq)return;
      (j.results||[]).forEach(function(x){var nm=x.name;if(rows.some(function(r){return Math.hypot(r.lat-x.latitude,(r.lng-x.longitude)*Math.cos(x.latitude*Math.PI/180))<0.14}))return;rows.push({name:nm,sub:[x.admin1,x.country].filter(Boolean).join("، "),lat:x.latitude,lng:x.longitude,tz:x.timezone})});
   draw();S.textContent=rows.length?"":"لا توجد نتائج — جرّب كتابة الاسم بطريقة أخرى أو بالإنجليزية"},function(){if(my!==seq)return;S.textContent=rows.length?"":"البحث في كل المدن يحتاج إلى اتصال بالإنترنت"})}
 q.addEventListener("input",function(){clearTimeout(tm);tm=setTimeout(run,300)});
 run();setTimeout(function(){q.focus()},150);return o};
})();
/*qc-cache*/(function(){var F=window.fetch;if(!F||F.__qc)return;var RE=/^https:\/\/api\.quran\.com\/api\/v4\/(verses\/by_key|tafsirs\/\d+\/by_ayah)\//;function w(i,o){var u=typeof i==="string"?i:(i&&i.url)||"";if(!RE.test(u)||!window.caches)return F.apply(this,arguments);return caches.open("wird-tafsir-v1").then(function(c){return c.match(u).then(function(hit){var net=F(u,o).then(function(r){if(r.ok)c.put(u,r.clone());return r});if(!hit)return net;return Promise.race([net,new Promise(function(res){setTimeout(function(){res(hit.clone())},2500)})]).catch(function(){return hit})})})}w.__qc=1;window.fetch=w})();
;(function(){var P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){try{var m=/#t=([\d.]*),([\d.]+)/.exec(this.currentSrc||this.src||"");if(m&&!this.__tk){var el=this,end=+m[2];this.__tk=1;el.addEventListener("timeupdate",function(){var mm=/#t=([\d.]*),([\d.]+)/.exec(el.currentSrc||el.src||"");if(mm&&el.currentTime>=+mm[2]&&!el.paused){el.pause();el.dispatchEvent(new Event("ended"))}})}}catch(e){}return P0.apply(this,arguments)}})();
"use strict";(()=>{
/* أيقونات أقسام لم تكن في ICONS الأصلية (الجنازة، جوامع الدعاء، الاستغفار، الفضائل، الرزق، العلم) — تُضاف قبل أول رسم */
Object.assign(ICONS,{"janaza": "M7 21V9.5a5 5 0 0 1 10 0V21M4 21h16M10 12.5h4M10 15.5h4", "jawami": "M7 11V7.5a1.5 1.5 0 0 1 3 0V11M14 11V7.5a1.5 1.5 0 0 1 3 0V13a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 5 13.5V11M12 2.5v2M8.5 3.5l.8 1.6M15.5 3.5l-.8 1.6", "istighfar": "M12 3c2.8 3.4 5 6.3 5 9.2A5 5 0 0 1 12 17a5 5 0 0 1-5-4.8C7 9.3 9.2 6.4 12 3zM5 20.5h14M10 13.2a2.2 2.2 0 0 0 2 1.8", "fadail": "M10.4 4.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M5.4 7a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M15.4 7a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M3.9 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M16.9 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M5.9 16.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M14.9 16.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M12 18v4M10.5 22h3", "rizq": "M12 21V9M12 9c0-3 2-5 4-5 0 3-2 5-4 5zM12 9c0-3-2-5-4-5 0 3 2 5 4 5zM12 14c0-2.4 2-4 4-4 0 2.4-2 4-4 4zM12 14c0-2.4-2-4-4-4 0 2.4 2 4 4 4zM12 19c0-2.4 2-4 4-4 0 2.4-2 4-4 4zM12 19c0-2.4-2-4-4-4 0 2.4 2 4 4 4z", "ilm": "M3 5.5c3-1 6-1 9 1v13c-3-2-6-2-9-1zM21 5.5c-3-1-6-1-9 1v13c3-2 6-2 9-1z"});
const nav=document.getElementById("categories"),more=document.getElementById("chipsMore");
more.addEventListener("click",()=>{const o=nav.classList.toggle("open");more.setAttribute("aria-expanded",String(o));more.textContent=o?"عرض الأقسام الأساسية":"عرض كل الأقسام"});
const stats=document.getElementById("stats"),empty=document.getElementById("statsEmpty");
function check(){let h={};try{h=JSON.parse(localStorage.getItem("wird-history"))||{}}catch(e){}const any=Object.values(h).some(d=>d&&d.n>0);stats.classList.toggle("fresh",!any);empty.hidden=any}
check();document.addEventListener("click",()=>setTimeout(check,50));
empty.querySelector("[data-focus]").addEventListener("click",()=>document.querySelector('.mini-ring[data-focus="morning"]').click());
})();
(()=>{"use strict";
const root=document.documentElement;
const byName={};try{categories.forEach(c=>byName[c.name]=c.id)}catch(e){}
const THEMED={morning:1,evening:1,sleep:1,wake:1,prayer:1,wudu:1,masjid:1,food:1,home:1,kurb:1,travel:1,quran:1,istikhara:1,sick:1,weather:1,adhan:1,daily:1,general:1,friday:1,ramadan:1,hajj:1,family:1,grief:1,market:1,mine:1};
function setLib(){const a=document.querySelector("#categories .chip.active");const id=a&&a.dataset.cat;root.dataset.cat=THEMED[id]?id:""}
new MutationObserver(setLib).observe(document.getElementById("categories"),{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});setLib();
const focus=document.getElementById("focus"),fCat=document.getElementById("fCat"),fPos=document.getElementById("fPos"),fText=document.getElementById("fText"),stage=document.getElementById("fStage"),done=document.getElementById("fDone");
function setFocus(){const id=byName[fCat.textContent]||"";focus.dataset.theme=THEMED[id]?id:""}
new MutationObserver(setFocus).observe(fCat,{childList:true,characterData:true,subtree:true});
let last=0;new MutationObserver(()=>{const n=parseInt(fPos.textContent.replace(/[٠-٩]/g,__en))||0;if(__wMotionEnabled()&&last&&n!==last){fText.classList.remove("in-next","in-prev");void fText.offsetWidth;fText.classList.add(n>last?"in-next":"in-prev")}last=n}).observe(fPos,{childList:true,characterData:true,subtree:true});
stage.addEventListener("pointerdown",e=>{if(!__wMotionEnabled())return;const r=stage.getBoundingClientRect(),s=document.createElement("span");s.className="tap";s.style.left=(e.clientX-r.left)+"px";s.style.top=(e.clientY-r.top)+"px";stage.appendChild(s);setTimeout(()=>s.remove(),650)});
function celebrate(){if(!__wMotionEnabled())return;const c=document.createElement("canvas");c.className="fd-burst";done.prepend(c);const x=c.getContext("2d"),W=c.width=done.clientWidth*devicePixelRatio,H=c.height=done.clientHeight*devicePixelRatio;
 const P=Array.from({length:70},()=>{const a=Math.random()*Math.PI*2,v=(4+Math.random()*7)*devicePixelRatio;return{x:W/2,y:H*.36,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3*devicePixelRatio,r:(2+Math.random()*4)*devicePixelRatio,s:Math.random()<.5,rot:Math.random()*6,c:["#e2c27f","#c49a4b","#f3e2b3","#ffffff"][Math.random()*4|0]}});
 let t=0;(function f(){if(!__wMotionEnabled()||done.hidden){c.remove();return}x.clearRect(0,0,W,H);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.18*devicePixelRatio;p.vx*=.985;p.rot+=.1;x.globalAlpha=Math.max(0,1-t/90);x.fillStyle=p.c;x.save();x.translate(p.x,p.y);x.rotate(p.rot);if(p.s){x.beginPath();for(let i=0;i<8;i++){const rr=i%2?p.r*.45:p.r;x.lineTo(Math.cos(i*Math.PI/4)*rr,Math.sin(i*Math.PI/4)*rr)}x.fill()}else x.fillRect(-p.r/2,-p.r/2,p.r,p.r);x.restore()});if(++t<95)requestAnimationFrame(f);else c.remove()})()}
new MutationObserver(()=>{if(!done.hidden)celebrate()}).observe(done,{attributes:true,attributeFilter:["hidden"]});
})();
(()=>{"use strict";
const root=document.documentElement,btn=document.getElementById("themeBtn"),meta=document.querySelector('meta[name="theme-color"]');
const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function apply(m){root.classList.toggle("dark",m==="dark");root.classList.toggle("sepia",m==="sepia");set("wird-dark",m==="dark");set("wird-sepia",m==="sepia");meta.content=m==="dark"?"#0a110e":m==="sepia"?"#efe3c7":"#0d2a21";btn.setAttribute("aria-label",m==="light"?"المظهر: فاتح":m==="dark"?"المظهر: داكن":"المظهر: ورقي مريح للعين")}
btn.addEventListener("click",e=>{e.stopImmediatePropagation();const cur=root.classList.contains("dark")?"dark":root.classList.contains("sepia")?"sepia":"light";const next={light:"dark",dark:"sepia",sepia:"light"}[cur];apply(next);const t=document.getElementById("toast");t.textContent={light:"المظهر الفاتح",dark:"المظهر الداكن",sepia:"المظهر الورقي، مريح للقراءة ليلًا"}[next];t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),1800)},true);
})();
(()=>{"use strict";
const IMG='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM4 15l4.5-4.5 4 4 2.5-2.5L20 17M15.5 9.5h.01"/></svg>';
function addBtns(root){root.querySelectorAll(".dhikr-card").forEach(c=>{const a=c.querySelector(".dhikr-actions");if(!a||a.querySelector("[data-img]"))return;const b=document.createElement("button");b.dataset.img=c.dataset.card;b.title="مشاركة كصورة";b.setAttribute("aria-label","مشاركة الذكر كصورة");b.innerHTML=IMG;a.prepend(b)})}
["adhkarList","favoritesList"].forEach(id=>{const el=document.getElementById(id);if(!el)return;addBtns(el);new MutationObserver(()=>addBtns(el)).observe(el,{childList:true,subtree:true})});
function lines(x,text,max){const w=text.split(/\s+/),out=[];let cur="";for(const word of w){const t=cur?cur+" "+word:word;if(x.measureText(t).width>max&&cur){out.push(cur);cur=word}else cur=t}if(cur)out.push(cur);return out}
async function render(a){await Promise.all([document.fonts.load('700 60px Amiri'),document.fonts.load('400 60px Amiri'),document.fonts.load('700 30px Tajawal'),document.fonts.load('400 30px Tajawal')]);
 const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
 const theme={morning:["#1e4466","#9a6232","#ffd38a"],wake:["#1e4466","#9a6232","#ffd38a"],evening:["#2b2347","#5a2a2a","#ffc2a3"],sleep:["#0a1028","#151e3f","#c9d3ff"]}[a.cat]||["#145039","#071f17","#e2c27f"];
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,theme[0]);g.addColorStop(1,theme[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.strokeStyle="rgba(255,255,255,.06)";x.lineWidth=1.5;for(let py=0;py<H+120;py+=120)for(let px=0;px<W+120;px+=120){x.save();x.translate(px,py);x.strokeRect(-26,-26,52,52);x.rotate(Math.PI/4);x.strokeRect(-26,-26,52,52);x.restore()}x.restore();
 x.strokeStyle=theme[2]+"88";x.lineWidth=2;x.strokeRect(40,40,W-80,H-80);
 x.direction="rtl";x.textAlign="center";x.fillStyle=theme[2];x.font="700 34px Tajawal";x.fillText(a.catName,W/2,130);
 let size=92,ls;const maxW=W-200,top=200,bottom=H-330;do{x.font="400 "+size+"px Amiri";ls=lines(x,a.text,maxW);if(ls.length*size*1.9<=bottom-top)break;size-=3}while(size>26);
 const lh=size*1.9,blockH=ls.length*lh;let y=top+(bottom-top-blockH)/2+size;x.fillStyle="#ffffff";ls.forEach(l=>{x.fillText(l,W/2,y);y+=lh});
 x.font="700 30px Tajawal";x.fillStyle=theme[2];const fl=a.fadl?lines(x,a.fadl,maxW).slice(0,2):[];let fy=H-280;fl.forEach(l=>{x.fillText(l,W/2,fy);fy+=44});
 if(a.source){x.font="400 26px Tajawal";x.fillStyle="rgba(255,255,255,.7)";x.fillText(a.source,W/2,fy+8)}
 x.font="700 40px Amiri";x.fillStyle="#ffffff";x.fillText("وِرد",W/2,H-96);x.font="400 22px Tajawal";x.fillStyle="rgba(255,255,255,.6)";x.direction="ltr";x.fillText(location.host,W/2,H-62);
 return new Promise(r=>c.toBlob(r,"image/png"))}
document.addEventListener("click",async e=>{const b=e.target.closest("[data-img]");if(!b)return;e.stopPropagation();const id=+b.dataset.img;let a;try{a=adhkar.find(z=>z.id===id)}catch(_){}if(!a)return;
 const cn=(categories.find(c=>c.id===a.cat)||{}).name||"";const t=document.getElementById("toast");t.textContent="جارٍ تجهيز الصورة…";t.classList.add("show");
 try{const blob=await render({...a,catName:cn});const file=new File([blob],"wird-"+id+".png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"وِرد"});t.classList.remove("show")}
  else{const u=URL.createObjectURL(blob),l=document.createElement("a");l.href=u;l.download=file.name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);t.textContent="تم حفظ الصورة";setTimeout(()=>t.classList.remove("show"),1800)}}
 catch(err){if(err&&err.name==="AbortError")t.classList.remove("show");else{t.textContent="تعذّر تجهيز الصورة";setTimeout(()=>t.classList.remove("show"),1800)}}},true);
window.__wirdRender=render;
})();
(()=>{"use strict";
const KEY="wird-mine-order";let order=[];try{order=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
const saveOrder=()=>{try{localStorage.setItem(KEY,JSON.stringify(order))}catch(e){}};
const mineList=()=>{const fav=[...favorites];order=order.filter(id=>fav.includes(id));fav.forEach(id=>{if(!order.includes(id))order.push(id)});return order.map(id=>adhkar.find(a=>a.id===id)).filter(Boolean)};
const MINE={id:"mine",name:"وِردي الخاص",icon:"",desc:"أذكار اخترتها"};
categories.splice(1,0,MINE);catById.mine=MINE;
const orig=catItems;
// @ts-expect-error مقصود: بنلفّ دالة app.js عشان نضيف قسم «وِردي»
catItems=function(c){return c==="mine"?mineList():orig(c)};
document.getElementById("jumpFavorites").addEventListener("click",e=>{e.stopImmediatePropagation();setCategory("mine");document.getElementById("library").scrollIntoView({behavior:__wScrollBehavior()})},true);
const list=document.getElementById("adhkarList"),empty=document.getElementById("emptyState");
const UP='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',DN='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
function decorate(){const mine=activeCategory==="mine"&&!document.getElementById("searchInput").value.trim();list.classList.toggle("is-mine",mine);
 if(mine){list.querySelectorAll(".dhikr-card").forEach((c,i,all)=>{const a=c.querySelector(".dhikr-actions");if(!a||a.querySelector("[data-mv]"))return;const u=document.createElement("button");u.dataset.mv="-1";u.dataset.id=c.dataset.card;u.title="تقديم";u.setAttribute("aria-label","تقديم الذكر");u.innerHTML=UP;u.disabled=i===0;const d=document.createElement("button");d.dataset.mv="1";d.dataset.id=c.dataset.card;d.title="تأخير";d.setAttribute("aria-label","تأخير الذكر");d.innerHTML=DN;d.disabled=i===all.length-1;a.append(u,d)});
  if(!list.children.length){empty.querySelector("strong").textContent="وِردك الخاص فارغ";empty.querySelector("p").textContent="اضغط ♡ على أي ذكر في المكتبة ليُضاف هنا، ثم رتّبه واقرأه بالقراءة المتتابعة.";empty.querySelector("button").textContent="تصفّح كل الأذكار"}}
 else{empty.querySelector("strong").textContent="لا توجد نتائج";empty.querySelector("p").textContent="جرّب كلمة أخرى أو قسمًا مختلفًا.";empty.querySelector("button").textContent="عرض كل الأذكار"}}
new MutationObserver(decorate).observe(list,{childList:true});
list.addEventListener("click",e=>{const b=e.target.closest("[data-mv]");if(!b)return;e.stopPropagation();mineList();const id=+b.dataset.id,i=order.indexOf(id),j=i+(+b.dataset.mv);if(i<0||j<0||j>=order.length)return;[order[i],order[j]]=[order[j],order[i]];saveOrder();renderList();const el=list.querySelector('[data-card="'+id+'"]');el&&el.scrollIntoView({block:"nearest",behavior:__wScrollBehavior()})},true);
renderChips();decorate();
})();
(()=>{"use strict";
const tc=document.getElementById("trustCount");if(tc)tc.textContent=adhkar.length+" ذكرًا من القرآن والسنة";
let m=0,d=0;try{const p=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{day:"numeric",month:"numeric"}).formatToParts(new Date);m=+p.find(x=>x.type==="month").value;d=+p.find(x=>x.type==="day").value}catch(e){}
const wd=new Date().getDay(),S=[];
if(m===10&&d<=3)S.push(["hajj","عيد مبارك","تكبير العيد وأذكار الفرح"]);
if(m===12&&d<=13)S.push(["hajj",d===9?"يوم عرفة":d>=10?"أيام العيد والتشريق":"العشر الأوائل من ذي الحجة",d===9?"خير الدعاء دعاء يوم عرفة":"أكثِر من التكبير والتهليل"]);
if(m===9)S.push(["ramadan","رمضان مبارك","أذكار الصيام والإفطار وليلة القدر"]);
if(wd===5)S.push(["friday","يوم الجمعة","أكثِر من الصلاة على النبي ﷺ، واقرأ سورة الكهف"]);
/* أيام الصيام المستحب: عاشوراء، الأيام البيض، الاثنين والخميس (مش في رمضان ولا أيام التشريق) */
/* بعد المغرب التذكير يبقى عن بكرة (عشان النية والسحور)، ويوم الصيام نفسه يتشال بعد المغرب */
let ev=false;try{ev=new Date().getHours()+new Date().getMinutes()/60>=prayerDay(0).t.maghrib}catch(e){}
const F=(o)=>{let fm=m,fd=d,fw=wd;if(o){fw=(wd+1)%7;try{const q=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{day:"numeric",month:"numeric"}).formatToParts(new Date(Date.now()+864e5));fm=+q.find(x=>x.type==="month").value;fd=+q.find(x=>x.type==="day").value}catch(e){}}
 const pre=o?"غدًا ":"";if(fm===9)return;
 if(fm===1&&(fd===9||fd===10))return S.push(["fadail",pre+(fd===10?"يوم عاشوراء":"تاسوعاء"),"يُستحب صيامه"]);
 if(!(fm===12&&fd===13)&&fd>=13&&fd<=15)return S.push(["fadail",pre+"من الأيام البيض","يُستحب صيام ١٣ و١٤ و١٥ من كل شهر هجري"]);
 if(fw===1||fw===4)S.push(["fadail",pre+(fw===1?"يوم الاثنين":"يوم الخميس"),"يُستحب صيامه، وفيه تُعرض الأعمال"])};
F(ev);
const el=document.getElementById("season");if(!el||!S.length)return;const [cat,t,s]=S[0];
el.innerHTML='<span class="season-ico"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(ICONS[cat]||ICONS.friday)+'"/></svg></span><span class="season-txt"><strong></strong><small></small></span><button class="btn btn-ghost season-btn" type="button">افتح الأذكار</button>';
el.querySelector("strong").textContent=t;el.querySelector("small").textContent=s;el.hidden=false;
el.querySelector("button").addEventListener("click",()=>{setCategory(cat);document.getElementById("library").scrollIntoView({behavior:__wScrollBehavior()})});
})();
(()=>{"use strict";
const box=document.getElementById("remind");if(!box)return;const open=box.querySelector(".remind-open"),panel=box.querySelector(".remind-panel");
try{const s=JSON.parse(localStorage.getItem("wird-remind")||"null");if(s)for(const k in s){box.querySelector('[data-r="'+k+'"]').checked=s[k].on;box.querySelector('[data-t="'+k+'"]').value=s[k].t}}catch(e){}
open.addEventListener("click",()=>{panel.hidden=!panel.hidden;open.setAttribute("aria-expanded",!panel.hidden)});
const N={morning:"أذكار الصباح",evening:"أذكار المساء",sleep:"أذكار النوم"};
box.querySelector(".remind-add").addEventListener("click",()=>{
 const p=n=>String(n).padStart(2,"0"),d=new Date(),day=d.getFullYear()+p(d.getMonth()+1)+p(d.getDate()),st={};
 const ev=Object.keys(N).map(k=>{const on=box.querySelector('[data-r="'+k+'"]').checked,t=box.querySelector('[data-t="'+k+'"]').value||"06:00";st[k]={on,t};if(!on)return"";const [h,m]=t.split(":");
  return["BEGIN:VEVENT","UID:wird-"+k+"-"+day+"@"+location.host,"DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z","DTSTART:"+day+"T"+p(h)+p(m)+"00","DURATION:PT10M","RRULE:FREQ=DAILY","SUMMARY:"+N[k]+" — وِرد","DESCRIPTION:"+location.origin+"/"+k,"URL:"+location.origin+"/"+k,"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+N[k],"TRIGGER:PT0M","END:VALARM","END:VEVENT"].join("\r\n")}).filter(Boolean);
 try{localStorage.setItem("wird-remind",JSON.stringify(st))}catch(e){}
 if(!ev.length){alertMsg("اختر ذكرًا واحدًا على الأقل");return}
 const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//wird//ar","CALSCALE:GREGORIAN"].concat(ev,["END:VCALENDAR"]).join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar;charset=utf-8"}));a.download="wird-reminders.ics";document.body.append(a);a.click();a.remove();
 alertMsg("افتح الملف ليُضاف التذكير إلى تقويمك");panel.hidden=true;open.setAttribute("aria-expanded","false")});
function alertMsg(m){if(typeof toast==="function")toast(m);else{const t=document.createElement("div");t.className="remind-toast";t.textContent=m;t.setAttribute("role","status");document.body.append(t);setTimeout(()=>t.remove(),3200)}}
})();/* فتح أي سورة بيروح لمصحف المدينة بالصفحات (08-mushaf-pages.js) من أول صفحة في السورة.
   كان فيه قارئ نصّي قديم (سطر متصل) بيتفتح من كروت الكهف والملك والسجدة — اتشال، ومكانه دلوقتي القارئ الواحد. */
(()=>{"use strict";
const NAMED={kahf:18,mulk:67,sajdah:32};
document.addEventListener("click",e=>{const b=e.target.closest("[data-surah]");if(!b)return;const n=NAMED[b.dataset.surah]||+String(b.dataset.surah).replace(/^q/,"");if(n)window.__openSurahN(n,b,{side:true})});
const s=document.getElementById("season");if(s&&!s.hidden&&new Date().getDay()===5&&!s.querySelector("[data-surah]")){const b=document.createElement("button");b.type="button";b.className="btn btn-ghost season-btn";b.dataset.surah="kahf";b.textContent="اقرأ الكهف";s.append(b)}
})();
window.__MUSHAF_IDX=[["سُورَةُ ٱلْفَاتِحَةِ","m",7],["سُورَةُ البَقَرَةِ","d",286],["سُورَةُ آلِ عِمۡرَانَ","d",200],["سُورَةُ النِّسَاءِ","d",176],["سُورَةُ المَائـِدَةِ","d",120],["سُورَةُ الأَنۡعَامِ","m",165],["سُورَةُ الأَعۡرَافِ","m",206],["سُورَةُ الأَنفَالِ","d",75],["سُورَةُ التَّوۡبَةِ","d",129],["سُورَةُ يُونُسَ","m",109],["سُورَةُ هُودٍ","m",123],["سُورَةُ يُوسُفَ","m",111],["سُورَةُ الرَّعۡدِ","d",43],["سُورَةُ إِبۡرَاهِيمَ","m",52],["سُورَةُ الحِجۡرِ","m",99],["سُورَةُ النَّحۡلِ","m",128],["سُورَةُ الإِسۡرَاءِ","m",111],["سُورَةُ الكَهۡفِ","m",110],["سُورَةُ مَرۡيَمَ","m",98],["سُورَةُ طه","m",135],["سُورَةُ الأَنبِيَاءِ","m",112],["سُورَةُ الحَجِّ","d",78],["سُورَةُ المُؤۡمِنُونَ","m",118],["سُورَةُ النُّورِ","d",64],["سُورَةُ الفُرۡقَانِ","m",77],["سُورَةُ الشُّعَرَاءِ","m",227],["سُورَةُ النَّمۡلِ","m",93],["سُورَةُ القَصَصِ","m",88],["سُورَةُ العَنكَبُوتِ","m",69],["سُورَةُ الرُّومِ","m",60],["سُورَةُ لُقۡمَانَ","m",34],["سُورَةُ السَّجۡدَةِ","m",30],["سُورَةُ الأَحۡزَابِ","d",73],["سُورَةُ سَبَإٍ","m",54],["سُورَةُ فَاطِرٍ","m",45],["سُورَةُ يسٓ","m",83],["سُورَةُ الصَّافَّاتِ","m",182],["سُورَةُ صٓ","m",88],["سُورَةُ الزُّمَرِ","m",75],["سُورَةُ غَافِرٍ","m",85],["سُورَةُ فُصِّلَتۡ","m",54],["سُورَةُ الشُّورَىٰ","m",53],["سُورَةُ الزُّخۡرُفِ","m",89],["سُورَةُ الدُّخَانِ","m",59],["سُورَةُ الجَاثِيَةِ","m",37],["سُورَةُ الأَحۡقَافِ","m",35],["سُورَةُ مُحَمَّدٍ","d",38],["سُورَةُ الفَتۡحِ","d",29],["سُورَةُ الحُجُرَاتِ","d",18],["سُورَةُ قٓ","m",45],["سُورَةُ الذَّارِيَاتِ","m",60],["سُورَةُ الطُّورِ","m",49],["سُورَةُ النَّجۡمِ","m",62],["سُورَةُ القَمَرِ","m",55],["سُورَةُ الرَّحۡمَٰن","d",78],["سُورَةُ الوَاقِعَةِ","m",96],["سُورَةُ الحَدِيدِ","d",29],["سُورَةُ المُجَادلَةِ","d",22],["سُورَةُ الحَشۡرِ","d",24],["سُورَةُ المُمۡتَحنَةِ","d",13],["سُورَةُ الصَّفِّ","d",14],["سُورَةُ الجُمُعَةِ","d",11],["سُورَةُ المُنَافِقُونَ","d",11],["سُورَةُ التَّغَابُنِ","d",18],["سُورَةُ الطَّلَاقِ","d",12],["سُورَةُ التَّحۡرِيمِ","d",12],["سُورَةُ المُلۡكِ","m",30],["سُورَةُ القَلَمِ","m",52],["سُورَةُ الحَاقَّةِ","m",52],["سُورَةُ المَعَارِجِ","m",44],["سُورَةُ نُوحٍ","m",28],["سُورَةُ الجِنِّ","m",28],["سُورَةُ المُزَّمِّلِ","m",20],["سُورَةُ المُدَّثِّرِ","m",56],["سُورَةُ القِيَامَةِ","m",40],["سُورَةُ الإِنسَانِ","d",31],["سُورَةُ المُرۡسَلَاتِ","m",50],["سُورَةُ النَّبَإِ","m",40],["سُورَةُ النَّازِعَاتِ","m",46],["سُورَةُ عَبَسَ","m",42],["سُورَةُ التَّكۡوِيرِ","m",29],["سُورَةُ الانفِطَارِ","m",19],["سُورَةُ المُطَفِّفِينَ","m",36],["سُورَةُ الانشِقَاقِ","m",25],["سُورَةُ البُرُوجِ","m",22],["سُورَةُ الطَّارِقِ","m",17],["سُورَةُ الأَعۡلَىٰ","m",19],["سُورَةُ الغَاشِيَةِ","m",26],["سُورَةُ الفَجۡرِ","m",30],["سُورَةُ البَلَدِ","m",20],["سُورَةُ الشَّمۡسِ","m",15],["سُورَةُ اللَّيۡلِ","m",21],["سُورَةُ الضُّحَىٰ","m",11],["سُورَةُ الشَّرۡحِ","m",8],["سُورَةُ التِّينِ","m",8],["سُورَةُ العَلَقِ","m",19],["سُورَةُ القَدۡرِ","m",5],["سُورَةُ البَيِّنَةِ","d",8],["سُورَةُ الزَّلۡزَلَةِ","d",8],["سُورَةُ العَادِيَاتِ","m",11],["سُورَةُ القَارِعَةِ","m",11],["سُورَةُ التَّكَاثُرِ","m",8],["سُورَةُ العَصۡرِ","m",3],["سُورَةُ الهُمَزَةِ","m",9],["سُورَةُ الفِيلِ","m",5],["سُورَةُ قُرَيۡشٍ","m",4],["سُورَةُ المَاعُونِ","m",7],["سُورَةُ الكَوۡثَرِ","m",3],["سُورَةُ الكَافِرُونَ","m",6],["سُورَةُ النَّصۡرِ","d",3],["سُورَةُ المَسَدِ","m",5],["سُورَةُ الإِخۡلَاصِ","m",4],["سُورَةُ الفَلَقِ","m",5],["سُورَةُ النَّاسِ","m",6]];
(()=>{"use strict";
const AR=__ar;
const IDX=window.__MUSHAF_IDX||[];
const norm=t=>t.replace(/[ً-ٰٟۖ-ۭـ]/g,"").replace(/[ٱأإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/^سوره\s*/,"");
const meta=()=>window.__qMeta||(window.__qMeta=fetch("/mushaf/meta.json").then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{window.__qMeta=null;throw e}));
async function openSurahN(n,from,opt){
 let pg=0;try{const m=await meta();pg=m.p&&m.p[n-1]&&m.p[n-1][0]}catch(e){}
 if(!pg){typeof toast==="function"&&toast("تعذّر فتح السورة، تحقّق من الاتصال وأعد المحاولة");return}
 if(!(opt&&opt.side))try{localStorage.setItem("wird-last-surah",n)}catch(e){}
 if(ix&&!ix.hidden)closeIdx();window.__openPage(pg,from,opt);updateLast()}
let ix;
function buildIndex(){ix=document.createElement("div");ix.className="reader mushaf-index";ix.setAttribute("role","dialog");ix.setAttribute("aria-modal","true");ix.setAttribute("aria-label","فهرس المصحف");ix.hidden=true;
 ix.innerHTML='<header class="reader-bar"><button type="button" class="r-btn" data-x="close" aria-label="إغلاق"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="reader-title"><strong>المصحف الشريف</strong><small>114 سورة · برواية حفص عن عاصم</small></div><span style="width:42px"></span></header><div class="mi-search"><input type="search" placeholder="ابحث باسم السورة أو رقمها" aria-label="ابحث عن سورة"></div><div class="reader-body mi-body"><button type="button" class="mi-last" hidden></button><ol class="mi-list"></ol></div>';
 document.body.append(ix);
 ix.querySelector(".mi-list").innerHTML=IDX.map((m,i)=>'<li><button type="button" data-n="'+(i+1)+'"><span class="mi-num">'+(i+1)+'</span><span class="mi-name">'+m[0]+'</span><span class="mi-meta">'+(m[1]==="m"?"مكية":"مدنية")+" · "+(n=>n+(n>=3&&n<=10?" آيات":" آية"))(m[2])+'</span></button></li>').join("");
 const inp=ix.querySelector("input");inp.addEventListener("input",()=>{const q=norm(inp.value.trim());ix.querySelectorAll(".mi-list li").forEach((li,i)=>{li.hidden=!!q&&!(norm(IDX[i][0]).includes(q)||String(i+1)===q.replace(/[٠-٩]/g,__en))})});
 ix.addEventListener("click",e=>{if(e.target.closest('[data-x="close"]'))return closeIdx();const b=e.target.closest("[data-n]");if(b)openSurahN(+b.dataset.n,b)});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!ix.hidden&&document.querySelector(".reader:not(.mushaf-index):not([hidden])")==null)closeIdx()})}
function updateLast(){if(!ix)return;let n=0;try{n=+localStorage.getItem("wird-last-surah")}catch(e){}const b=ix.querySelector(".mi-last");if(n&&IDX[n-1]){b.hidden=false;b.dataset.n=n;b.textContent="تابع القراءة: "+IDX[n-1][0]}}
let lastFocus;
function openIdx(from){lastFocus=from;if(!ix)buildIndex();updateLast();ix.hidden=false;document.documentElement.classList.add("reader-open");ix.querySelector("input").focus({preventScroll:true})}
function closeIdx(){ix.hidden=true;if(!document.querySelector(".reader:not(.mushaf-index):not([hidden])"))document.documentElement.classList.remove("reader-open");lastFocus&&lastFocus.focus&&lastFocus.focus()}
new MutationObserver(()=>{if(ix&&!ix.hidden&&!document.documentElement.classList.contains("reader-open"))document.documentElement.classList.add("reader-open")}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
document.addEventListener("click",e=>{const b=e.target.closest("[data-mushaf]");if(b)openIdx(b)});
window.__openMushaf=openIdx;window.__openSurahN=openSurahN;
if(location.hash==="#mushaf")setTimeout(()=>openIdx(),300);
})();
(()=>{"use strict";
const MORE='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/></svg>';
function decorate(root){root.querySelectorAll(".dhikr-actions").forEach(a=>{const ex=a.querySelector(".act-extra");if(ex){a.querySelectorAll(":scope>[data-copy],:scope>[data-share],:scope>[data-img]").forEach(b=>ex.append(b));return}
 const sec=[...a.querySelectorAll("[data-copy],[data-share],[data-img]")];if(!sec.length)return;
 const wrap=document.createElement("div");wrap.className="act-extra";sec.forEach(b=>wrap.append(b));
 const m=document.createElement("button");m.type="button";m.className="act-more";m.setAttribute("aria-label","خيارات أخرى");m.setAttribute("aria-expanded","false");m.title="المزيد";m.innerHTML=MORE;
 a.prepend(m);a.prepend(wrap)})}
const list=document.getElementById("adhkarList");if(list){decorate(list);new MutationObserver(()=>decorate(list)).observe(list,{childList:true,subtree:true})}
document.addEventListener("click",e=>{const m=e.target.closest(".act-more");
 document.querySelectorAll(".dhikr-actions.open").forEach(a=>{if(!m||a!==m.parentElement){a.classList.remove("open");a.querySelector(".act-more").setAttribute("aria-expanded","false")}});
 if(m){const a=m.parentElement,o=a.classList.toggle("open");m.setAttribute("aria-expanded",o)}
 else if(e.target.closest(".act-extra button"))setTimeout(()=>document.querySelectorAll(".dhikr-actions.open").forEach(a=>a.classList.remove("open")),150)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".dhikr-actions.open").forEach(a=>a.classList.remove("open"))});
})();
(()=>{"use strict";
const R=document.documentElement,mq={matches:true,addEventListener(){},addListener(){}};
const secs=[...document.querySelectorAll("main>section")];
secs.forEach(s=>{const id=s.id;s.dataset.v=id==="library"||id==="favoritesSection"?"library":id==="prayer"?"prayer":id==="tasbih"?"tasbih":"home"});
function setView(v,top=true){if(R.dataset.view===v)return;R.dataset.view=v;if(top&&mq.matches)scrollTo({top:0,behavior:"instant"})}
window.__setView=setView;R.dataset.view="home";
const orig=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(...a){if(mq.matches){const s=this.closest&&this.closest("main>section[data-v]");if(s&&s.dataset.v!==R.dataset.view){setView(s.dataset.v,false);s.hidden=s.id==="favoritesSection"?s.hidden:false}}return orig.apply(this,a)};
document.addEventListener("click",e=>{if(!mq.matches)return;const l=e.target.closest('a[href^="#"]');if(l&&!l.closest(".bottom-nav")){const t=document.querySelector(l.getAttribute("href"));const s=t&&t.closest("main>section[data-v]");if(s&&s.dataset.v!==R.dataset.view){e.preventDefault();setView(s.dataset.v,false);orig.call(t,{behavior:__wScrollBehavior()})}}},true);
if(mq.matches&&slugFromPath())setView("library",false);
})();
document.addEventListener("click",async e=>{const b=e.target.closest("[data-share]");if(!b)return;const d=adhkar.find(x=>x.id===+b.dataset.share);if(!d)return;e.stopImmediatePropagation();e.preventDefault();
 const url=location.origin+"/d/"+d.id,text=d.text+(d.source?"\n\n— "+d.source:"");
 if(navigator.share){try{await navigator.share({title:"وِرد",text,url})}catch(err){if(err.name!=="AbortError")copyText(text+"\n"+url)}}else copyText(text+"\n"+url)},true);
(()=>{"use strict";
/* السبحة بملء الشاشة */
const sec=document.getElementById("tasbih"),dial=document.getElementById("dial"),fb=document.getElementById("fullBtn");let lock=null;
async function wake(on){try{if(on&&navigator.wakeLock)lock=await navigator.wakeLock.request("screen");else if(lock){await lock.release();lock=null}}catch(e){}}
function full(on){sec.classList.toggle("tasbih-full",on);document.documentElement.classList.toggle("reader-open",on);fb.setAttribute("aria-pressed",on);fb.setAttribute("aria-label",on?"خروج من ملء الشاشة":"ملء الشاشة");wake(on);if(on)dial.focus({preventScroll:true})}
fb.addEventListener("click",()=>full(!sec.classList.contains("tasbih-full")));
sec.addEventListener("click",e=>{if(!sec.classList.contains("tasbih-full"))return;if(e.target.closest("button,.phrase-chips,.seg"))return;dial.click()});
document.addEventListener("keydown",e=>{if(!sec.classList.contains("tasbih-full"))return;if(e.key==="Escape")full(false);else if((e.key===" "||e.key==="Enter")&&e.target===document.body){e.preventDefault();dial.click()}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&sec.classList.contains("tasbih-full"))wake(true)});
/* الذكر التالي */
const box=document.getElementById("nextd");
function render(){if(!box)return;const c=timeCategory(),items=catItems(c);if(!items.length){box.hidden=true;return}
 const done=items.filter(a=>(progress[a.id]||0)>=a.repeat).length,nx=items.find(a=>(progress[a.id]||0)<a.repeat),name=catName(c);
 box.hidden=false;
 if(!nx){box.innerHTML='<div class="nextd-head"><span>'+name+'</span><span class="nextd-ok">اكتملت ✓</span></div><p class="nextd-txt nextd-done">تقبّل الله منك. أتممت '+items.length+' ذكرًا.</p>';return}
 const left=nx.repeat-(progress[nx.id]||0);
 box.innerHTML='<div class="nextd-head"><span>التالي في '+name+'</span><span>'+(done)+' من '+items.length+'</span></div><p class="nextd-txt"></p><div class="nextd-foot"><span class="nextd-rep">'+(nx.repeat>1?"متبقٍّ "+left+" من "+nx.repeat:"مرة واحدة")+'</span><button type="button" class="btn btn-primary nextd-go">'+(done?'أكمل القراءة':'ابدأ الآن')+'</button></div><div class="nextd-bar"><span style="width:'+Math.round(done/items.length*100)+'%"></span></div>';
 box.querySelector(".nextd-txt").textContent=nx.text;box.querySelector(".nextd-go").onclick=()=>openFocus(c)}
render();document.addEventListener("visibilitychange",()=>{if(!document.hidden)render()});
const f=document.getElementById("focus");if(f)new MutationObserver(()=>{if(f.hidden)render()}).observe(f,{attributes:true,attributeFilter:["hidden"]});
__wEvery(60,render);
})();
(()=>{"use strict";
/* ===== بحث في آيات المصحف ===== */
const IDX=window.__MUSHAF_IDX||[];let ALL=null,loading=null;
const nq=t=>t.replace(/\u0648\u0670/g,"ا").replace(/\u06E5|\u06E6/g,"").replace(/\u06E7/g,"ي").replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g,"").replace(/[ٱأإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/\s+/g," ").trim().replace(/[اء\s]/g,"");
const AR=__ar;
function loadAll(){if(ALL)return Promise.resolve(ALL);if(loading)return loading;
 loading=Promise.all(IDX.map((_,i)=>fetch("/mushaf/"+(i+1)+".json").then(r=>r.json()))).then(arr=>{ALL=arr.map((a,i)=>a.map((t,j)=>({s:i+1,a:j+1,t,n:nq(t)})));return ALL});return loading}
function setup(){const ix=document.querySelector(".mushaf-index");if(!ix||ix.dataset.q)return;ix.dataset.q=1;
 const inp=ix.querySelector(".mi-search input"),body=ix.querySelector(".mi-body");inp.placeholder="ابحث باسم السورة أو بكلمة من آية";
 const res=document.createElement("div");res.className="mi-ayat";res.hidden=true;body.prepend(res);let tm;
 inp.addEventListener("input",()=>{clearTimeout(tm);const q=nq(inp.value);if(q.length<3||/^[0-9٠-٩]+$/.test(q)){res.hidden=true;return}
  tm=setTimeout(async()=>{res.hidden=false;if(!ALL)res.innerHTML='<p class="mi-note">جارٍ تحميل نص المصحف للبحث…</p>';
   try{await loadAll()}catch(e){res.innerHTML='<p class="mi-note">تعذّر تحميل المصحف للبحث. تأكد من الاتصال بالإنترنت.</p>';return}
   if(nq(inp.value)!==q)return;const hits=[];outer:for(const s of ALL)for(const v of s)if(v.n.includes(q)){hits.push(v);if(hits.length>=60)break outer}
   const total=hits.length;
   res.innerHTML='<h3 class="mi-h">في الآيات <small>'+(total>=60?"أول 60 نتيجة":total+" نتيجة")+'</small></h3>'+(total?'<ol class="mi-hits"></ol>':'<p class="mi-note">لا توجد آية بهذه الكلمة. جرّب كتابتها بطريقة أخرى، فالرسم العثماني يكتب بعض الكلمات بشكل مختلف (مثل: الصلوة، الزكوة).</p>');
   const ol=res.querySelector(".mi-hits");if(ol)hits.forEach(v=>{const li=document.createElement("li"),b=document.createElement("button");b.type="button";b.dataset.s=v.s;b.dataset.a=v.a;
    const m=document.createElement("span");m.className="mi-hm";m.textContent=IDX[v.s-1][0].replace(/^سُورَةُ\s*/,"")+" · آية "+v.a;const t=document.createElement("span");t.className="mi-ht";t.textContent=v.t;b.append(m,t);li.append(b);ol.append(li)})},300)});
 res.addEventListener("click",async e=>{const b=e.target.closest("[data-s]");if(!b)return;e.stopPropagation();await window.__openSurahN(+b.dataset.s,b);
  const ay=document.querySelectorAll(".reader:not(.mushaf-index) .ayah")[+b.dataset.a-1];if(ay){ay.scrollIntoView({block:"center"});ay.classList.add("ayah-hit");setTimeout(()=>ay.classList.remove("ayah-hit"),2600)}})}
document.addEventListener("click",e=>{if(e.target.closest("[data-mushaf]"))setTimeout(setup,50)});

/* ===== تثبيت التطبيق ===== */
const ib=document.getElementById("installBtn"),standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let dlg;
function guide(){if(!dlg){dlg=document.createElement("div");dlg.className="sheet";dlg.setAttribute("role","dialog");dlg.setAttribute("aria-modal","true");dlg.setAttribute("aria-labelledby","instT");dlg.hidden=true;
 const steps=ios?["افتح الموقع من متصفح Safari.","اضغط زر المشاركة <b>⬆︎</b> أسفل الشاشة.","اختر «إضافة إلى الشاشة الرئيسية».","اضغط «إضافة»، وسيظهر وِرد بين تطبيقاتك."]:["افتح قائمة المتصفح <b>⋮</b> أعلى الشاشة.","اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».","وافق على التثبيت، وسيظهر وِرد بين تطبيقاتك."];
 dlg.innerHTML='<div class="sheet-card"><h2 id="instT">ثبّت وِرد على هاتفك</h2><p class="muted">يفتح بلمسة من الشاشة الرئيسية، بلا شريط متصفح، ويعمل دون إنترنت.</p><ol class="steps">'+steps.map(s=>"<li>"+s+"</li>").join("")+'</ol><button type="button" class="btn btn-primary sheet-close">فهمت</button></div>';
 document.body.append(dlg);dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest(".sheet-close"))close()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!dlg.hidden)close()})}
 dlg.hidden=false;dlg.querySelector(".sheet-close").focus()}
function close(){dlg.hidden=true;ib&&ib.focus()}
if(ib&&!standalone){let native=false;window.addEventListener("beforeinstallprompt",()=>{native=true});
 ib.addEventListener("click",e=>{if(!native){e.stopImmediatePropagation();guide()}},true);
 if(ios||matchMedia("(max-width:760px)").matches)ib.hidden=false}

/* ===== نسخة احتياطية ===== */
const st=document.getElementById("stats");
if(st){const w=document.createElement("div");w.className="backup";w.innerHTML='<div><strong>نسخة احتياطية</strong><p class="muted small">احفظ وِردك وتقدّمك وإعداداتك في ملف، واسترجعها على أي جهاز. لا يُرفع شيء إلى أي خادم.</p></div><div class="backup-btns"><button type="button" class="btn btn-ghost" id="bkOut">تنزيل النسخة</button><button type="button" class="btn btn-ghost" id="bkIn">استرجاع من ملف</button><input type="file" accept="application/json,.json" id="bkFile" hidden></div>';st.append(w);
 const msg=m=>typeof toast==="function"?toast(m):alert(m);
 document.getElementById("bkOut").onclick=()=>{const data={app:"wird",v:1,date:new Date().toISOString(),data:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("wird-"))data.data[k]=localStorage.getItem(k)}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));a.download="wird-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.append(a);a.click();a.remove();msg("تم تنزيل النسخة الاحتياطية")};
 const fi=document.getElementById("bkFile");document.getElementById("bkIn").onclick=()=>fi.click();
 fi.onchange=async()=>{const f=fi.files[0];fi.value="";if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!=="wird"||!j.data)throw 0;
  if(!(await (window.__wConfirm?__wConfirm:function(m){return Promise.resolve(confirm(m))})("استرجاع النسخة الاحتياطية؟\nسيُستبدل تقدّمك الحالي بما في الملف.",{ok:"استرجاع",danger:true})))return;
  Object.keys(localStorage).filter(k=>k.startsWith("wird-")).forEach(k=>localStorage.removeItem(k));for(const k in j.data)if(k.startsWith("wird-"))localStorage.setItem(k,j.data[k]);
  msg("تم الاسترجاع، جارٍ إعادة التحميل…");setTimeout(()=>location.reload(),900)}catch(e){msg("الملف غير صالح. اختر ملف نسخة وِرد الاحتياطية.")}}}
})();
(()=>{const l=document.getElementById("adhkarList");if(!l)return;new MutationObserver(ms=>{for(const m of ms){const t=m.target;if(m.attributeName==="class"&&t.classList.contains("dhikr-card")&&t.classList.contains("done")&&!(m.oldValue||"").includes("done")){t.classList.remove("just-done");void t.offsetWidth;t.classList.add("just-done");setTimeout(()=>t.classList.remove("just-done"),900)}}}).observe(l,{subtree:true,attributes:true,attributeFilter:["class"],attributeOldValue:true})})();(()=>{"use strict";
/* قائمة مواقيت اليوم: أيقونة لكل صلاة، وحالة «الآن / القادمة». الكارت في 39-prayer-card.js والإعدادات في 40-prayer-page.js */
const card=document.querySelector(".prayer-card");if(!card)return;card.classList.add("pc2");
const list=document.getElementById("prayerList");
const IC={fajr:"M3 18h18M6 18a6 6 0 0 1 12 0M12 6V3M4.9 9.5 3.5 8M19.1 9.5 20.5 8",sunrise:"M3 18h18M7 18a5 5 0 0 1 10 0M12 9V4M9.5 6.5 12 4l2.5 2.5",dhuhr:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",asr:"M12 10a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 4v2M5 7l1.4 1.4M19 7l-1.4 1.4M3 21h18",maghrib:"M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M9.5 6.5 12 9l2.5-2.5",isha:"M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"};
const svg=d=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const eb=card.querySelector(".prayer-head .eyebrow");if(eb)eb.textContent="الصلاة القادمة";
const ORDER=["fajr","sunrise","dhuhr","asr","maghrib","isha"],PR=["fajr","dhuhr","asr","maghrib","isha"];
function cur(){if(typeof prayerCache==="undefined"||!prayerCache)return null;const t=prayerCache.t,now=localParts(P.tz,new Date).h;let c=null;for(const k of PR)if(t[k]<=now)c=k;return c||"isha"}
function decorate(){const c=cur();list.querySelectorAll("li").forEach((li,i)=>{const k=ORDER[i];if(!k)return;
 if(!li.querySelector(".pl-ic")){const s=document.createElement("span");s.className="pl-ic";s.innerHTML=svg(IC[k]);li.prepend(s);const st=document.createElement("em");st.className="pl-st";li.append(st)}
 li.classList.toggle("cur",k===c);const st=li.querySelector(".pl-st"),v=k==="sunrise"?"علامة وقت":li.classList.contains("next")?"القادمة":k===c?"الآن":"";if(st.textContent!==v)st.textContent=v})}
new MutationObserver(decorate).observe(list,{childList:true});decorate();__wEverySec(function(){if(!document.hidden&&document.documentElement.dataset.view==="prayer")decorate()});
})();
(()=>{"use strict";
const K={lat:21.4225,lng:39.8262},R=Math.PI/180;
const bearing=()=>{const f1=P.lat*R,f2=K.lat*R,dl=(K.lng-P.lng)*R;return(Math.atan2(Math.sin(dl)*Math.cos(f2),Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl))/R+360)%360};
const dist=()=>{const dp=(K.lat-P.lat)*R,dl=(K.lng-P.lng)*R,a=Math.sin(dp/2)**2+Math.cos(P.lat*R)*Math.cos(K.lat*R)*Math.sin(dl/2)**2;return Math.round(12742*Math.asin(Math.sqrt(a)))};
function dial(){let s='<svg class="qx-svg" viewBox="0 0 300 300" aria-hidden="true"><defs><radialGradient id="qxg" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#123a2d"/><stop offset="1" stop-color="#0a241b"/></radialGradient></defs><circle cx="150" cy="150" r="146" fill="url(#qxg)" stroke="#e2c27f55" stroke-width="2"/><g class="qx-rose">';
 for(let i=0;i<360;i+=5){const L=i%30===0?16:i%15===0?10:6,w=i%30===0?2:1,a=i*R,x1=150+Math.sin(a)*136,y1=150-Math.cos(a)*136,x2=150+Math.sin(a)*(136-L),y2=150-Math.cos(a)*(136-L);s+='<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="#e2c27f88" stroke-width="'+w+'" stroke-linecap="round"/>'}
 [[0,"ش","n"],[90,"شر",""],[180,"ج",""],[270,"غ",""]].forEach(([d,t,c])=>{const a=d*R,x=150+Math.sin(a)*104,y=150-Math.cos(a)*104;s+='<text x="'+x.toFixed(1)+'" y="'+(y+7).toFixed(1)+'" text-anchor="middle" class="qx-card '+c+'" transform="rotate('+d+' '+x.toFixed(1)+' '+y.toFixed(1)+')">'+t+'</text>'});
 for(let d=30;d<360;d+=30){if(d%90===0)continue;const a=d*R,x=150+Math.sin(a)*106,y=150-Math.cos(a)*106;s+='<text x="'+x.toFixed(1)+'" y="'+(y+4).toFixed(1)+'" text-anchor="middle" class="qx-deg-l" transform="rotate('+d+' '+x.toFixed(1)+' '+y.toFixed(1)+')">'+d+'</text>'}
 s+='<g class="qx-target"><line x1="150" y1="150" x2="150" y2="44" stroke="#e2c27f" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 7"/><g transform="translate(150 30)"><rect x="-15" y="-15" width="30" height="30" rx="4" fill="#1b1b1b" stroke="#e2c27f" stroke-width="2"/><rect x="-15" y="-7" width="30" height="5" fill="#e2c27f"/></g></g></g>';
 s+='<circle cx="150" cy="150" r="7" fill="#e2c27f"/><path class="qx-me" d="M150 2 l9 14 h-18z" fill="#ffffff"/></svg>';return s}
let ov,heading=null,live=false,hit=false,raf=0,shown=0;
function build(){ov=document.createElement("div");ov.className="qx";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-labelledby","qxT");ov.hidden=true;
 ov.innerHTML='<header class="qx-top"><button type="button" class="r-btn qx-close" aria-label="إغلاق"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="qx-title"><strong id="qxT">اتجاه القبلة</strong><small class="qx-city"></small></div><span style="width:42px"></span></header>'+
 '<div class="qx-body"><div class="qx-state" aria-live="polite"></div><div class="qx-wrap">'+dial()+'</div><div class="qx-num"><b class="qx-b"></b><span>درجة من الشمال</span></div><div class="qx-facts"><div><b class="qx-km"></b><span>إلى مكة المكرمة</span></div><div><b class="qx-hd">—</b><span>اتجاه هاتفك</span></div></div>'+
 '<button type="button" class="btn btn-gold qx-start">تفعيل البوصلة</button><p class="qx-tip"></p></div>';
 document.body.append(ov);ov.querySelector(".qx-close").onclick=close;document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!ov.hidden)close()});
 ov.querySelector(".qx-start").onclick=start}
function render(){const b=bearing(),rose=ov.querySelector(".qx-rose"),tgt=ov.querySelector(".qx-target");
 ov.querySelector(".qx-b").textContent=Math.round(b)+"°";ov.querySelector(".qx-km").textContent=dist().toLocaleString("en")+" كم";ov.querySelector(".qx-city").textContent="حسب موقع: "+P.name;
 tgt.setAttribute("transform","rotate("+b.toFixed(1)+" 150 150)");
 const st=ov.querySelector(".qx-state"),tip=ov.querySelector(".qx-tip");
 if(heading==null){rose.setAttribute("transform","");ov.classList.remove("ok");st.textContent=live?"جارٍ قراءة البوصلة…":"الكعبة على الدائرة بالنسبة للشمال";
  tip.textContent=live?"إن لم يتحرك القرص، حرّك الهاتف في الهواء على شكل رقم 8 لمعايرته.":"ضع الهاتف مستويًا، ثم فعّل البوصلة ليدور القرص مع هاتفك.";return}
 shown+=(((heading-shown+540)%360)-180)*.25;shown=(shown+360)%360;rose.setAttribute("transform","rotate("+(-shown).toFixed(2)+" 150 150)");ov.querySelector(".qx-hd").textContent=Math.round(heading)+"°";
 const diff=((b-heading+540)%360)-180,ok=Math.abs(diff)<5;ov.classList.toggle("ok",ok);
 st.textContent=ok?"أنت باتجاه القبلة":Math.abs(diff)<25?(diff>0?"قليلًا إلى اليمين":"قليلًا إلى اليسار"):(diff>0?"استدر إلى اليمين":"استدر إلى اليسار");
 tip.textContent=ok?"ثبّت الهاتف على هذا الاتجاه.":"أدر جسمك حتى تصبح الكعبة تحت المؤشر الذهبي أعلى القرص.";
 if(ok&&!hit){hit=true;navigator.vibrate&&navigator.vibrate([20,40,20])}if(!ok)hit=false}
function onOri(e){let h=null;if(typeof e.webkitCompassHeading==="number")h=e.webkitCompassHeading;else if(e.absolute&&e.alpha!=null)h=360-e.alpha;if(h==null)return;heading=(h+(screen.orientation?screen.orientation.angle:0)+360)%360;if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})}
async function start(){const btn=ov.querySelector(".qx-start");let perm="granted";
 try{if(typeof DeviceOrientationEvent!=="undefined"&&typeof DeviceOrientationEvent.requestPermission==="function")perm=await DeviceOrientationEvent.requestPermission()}catch(e){perm="error"}
 addEventListener("deviceorientationabsolute",onOri);addEventListener("deviceorientation",onOri);live=true;btn.hidden=true;render();
 setTimeout(()=>{if(heading==null){btn.hidden=false;ov.querySelector(".qx-state").textContent="البوصلة غير متاحة";ov.querySelector(".qx-tip").textContent=perm==="denied"?"لم يُسمح بالوصول إلى حساس الاتجاه. اسمح به من إعدادات المتصفح ثم أعد المحاولة.":"هذا الجهاز لا يوفّر بوصلة للمتصفح. استخدم الدرجة الموضحة مع تطبيق البوصلة في هاتفك."}},3500)}
let lastF;function open(){lastF=document.activeElement;if(!ov)build();ov.hidden=false;document.documentElement.classList.add("reader-open");if(!matchMedia("(pointer:coarse)").matches)ov.querySelector(".qx-start").hidden=true;render();ov.querySelector(".qx-close").focus()}
function close(){ov.hidden=true;document.documentElement.classList.remove("reader-open");lastF&&lastF.focus&&lastF.focus()}
window.__openQibla=open;
})();
(()=>{"use strict";
if((()=>{try{return localStorage.getItem("wird-digits")==="latin"}catch(e){return false}})())return;
const MAP="٠١٢٣٤٥٦٧٨٩",SKIP=/^(SCRIPT|STYLE|TEXTAREA|INPUT|NOSCRIPT|CODE)$/;
const cv=s=>s.replace(/[0-9]/g,d=>MAP[d]);
function walk(root){if(root.nodeType===3){fix(root);return}if(root.nodeType!==1||SKIP.test(root.nodeName)||root.closest&&root.closest("[data-latin]"))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;return !p||SKIP.test(p.nodeName)||p.closest("[data-latin]")?2:1}});let n;while(n=w.nextNode())fix(n)}
function fix(n){const v=n.nodeValue;if(v&&/[0-9]/.test(v)){const p=n.parentElement;if(p&&(SKIP.test(p.nodeName)||p.closest("[data-latin]")))return;n.nodeValue=cv(v)}}
walk(document.body);
new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")fix(m.target);else m.addedNodes.forEach(walk)}}).observe(document.body,{subtree:true,childList:true,characterData:true});
document.title=cv(document.title);
})();
(()=>{"use strict";
/* ===== المصحف المدني: نفس صفحات مصحف المدينة سطرًا بسطر (خطوط مجمع الملك فهد QCF) ===== */
const IDX=window.__MUSHAF_IDX||[];if(!IDX.length)return;
const AR=__ar;
const API=n=>"https://api.quran.com/api/v4/verses/by_page/"+n+"?words=true&word_fields=code_v2,line_number,page_number&fields=verse_key,juz_number&per_page=60&mushaf=1";
const FONT=n=>"https://static.qurancdn.com/fonts/quran/hafs/v2/woff2/p"+n+".woff2";
let META=null;const CACHE={},FONTS={};
async function meta(){if(META)return;META=await (await fetch("/mushaf/meta.json")).json()}
async function data(n){if(CACHE[n])return CACHE[n];let j=null;
 /* داخل التطبيق: الصفحة من الملفات المضمّنة أولًا */
 if(window.__WIRD_NATIVE)try{const r=await fetch("/qdata/p/"+n+".json");if(r.ok){j=await r.json();if(j&&j.verses&&j.verses.length)return CACHE[n]=j}}catch(e){}
 try{const c=await caches.open("wird-mushaf-v1"),hit=await c.match(API(n));if(hit)j=await hit.json();else{const r=await fetch(API(n));if(!r.ok)throw 0;c.put(API(n),r.clone());j=await r.json()}}catch(e){const r=await fetch(API(n));j=await r.json()}
 return CACHE[n]=j}
async function font(n){if(FONTS[n])return FONTS[n];const f=new FontFace("qcf"+n,(window.__WIRD_NATIVE?"url(/qdata/f/p"+n+".woff2) format(\"woff2\"),":"")+"url("+FONT(n)+")",{display:"block"});FONTS[n]=f.load().then(x=>{document.fonts.add(x);return x});return FONTS[n]}
const LAST="wird-mushaf-page";let cur=1,ov,busy=false,audio,curSura=1;
const nm=s=>IDX[s-1][0].replace(/^سُورَةُ\s*/,"");
function build(){ov=document.createElement("div");ov.className="mp";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","المصحف");ov.hidden=true;
 ov.innerHTML='<header class="mp-bar"><button type="button" class="r-btn" data-m="close" aria-label="إغلاق"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button type="button" class="mp-title" data-m="index" aria-label="فهرس السور"><strong></strong><small></small></button><button type="button" class="r-btn r-play" data-m="play" aria-label="استماع"><svg class="ic" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button><button type="button" class="mp-rep" data-m="rep" aria-label="تكرار الآية"></button></header>'+
 '<div class="mp-stage"><div class="mp-book"></div><button type="button" class="mp-edge mp-next" data-m="next" aria-label="الصفحة التالية"></button><button type="button" class="mp-edge mp-prev" data-m="prev" aria-label="الصفحة السابقة"></button></div>'+
 '<footer class="mp-foot"><button type="button" class="r-btn" data-m="prev" aria-label="الصفحة السابقة"><svg class="ic" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button><button type="button" class="r-btn mp-z" data-m="zout" aria-label="تصغير الخط">أ−</button><label class="mp-jump"><span>صفحة</span><input type="text" inputmode="numeric" maxlength="3" aria-label="رقم الصفحة" onfocus="this.select()"><span class="mp-of">من ٦٠٤</span></label><button type="button" class="r-btn" data-m="next" aria-label="الصفحة التالية"><svg class="ic" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="r-btn mp-z" data-m="zin" aria-label="تكبير الخط">أ+</button></footer>';
 document.body.append(ov);
 ov.addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;const m=b.dataset.m;
  if(m==="close")close();else if(m==="next")go(cur+1,1);else if(m==="prev")go(cur-1,-1);else if(m==="index"){close();window.__openMushaf&&window.__openMushaf()}else if(m==="play")play();else if(m==="rep"){const L=[1,2,3,5,7,10],v=+(localStorage.getItem("wird-mp-rep")||1);const nx=L[(L.indexOf(v)+1)%L.length];try{localStorage.setItem("wird-mp-rep",nx)}catch(_){}pl.c=1;repLbl();typeof toast==="function"&&toast(nx>1?"تكرار كل آية "+AR(nx)+" مرات":"بدون تكرار")}else if(m==="zin"||m==="zout")setZ(getZ()+(m==="zin"?.2:-.2))});
 const inp=ov.querySelector(".mp-jump input");inp.addEventListener("change",()=>{const v=+String(inp.value).replace(/[٠-٩]/g,__en);if(v>=1&&v<=604)go(v,v>cur?1:-1)});
 let sx=null,sy=0;const st=ov.querySelector(".mp-stage");
 st.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;const W=innerWidth;window.__mpEdge=(sx<32||sx>W-32)?{t:Date.now(),d:(sx<32?1:-1)*(localStorage.getItem("wird-swipe")==="ltr"?-1:1)}:null},{passive:true});
 st.addEventListener("touchend",e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3){let lt=false;try{lt=localStorage.getItem("wird-swipe")==="ltr"}catch(e){}const fw=lt?dx<0:dx>0;go(fw?cur+1:cur-1,fw?1:-1)}});
 document.addEventListener("keydown",e=>{if(ov.hidden)return;if(e.key==="Escape")close();else if(e.key==="ArrowLeft")go(cur+1,1);else if(e.key==="ArrowRight")go(cur-1,-1)});
 window.__mpFlip=d=>go(cur+d,d);
 let pd=0,pz=1;st.addEventListener("touchstart",e=>{if(e.touches.length===2){pd=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);pz=getZ();sx=null}},{passive:true});
 ["gesturestart","gesturechange","gestureend"].forEach(t=>ov.addEventListener(t,e=>e.preventDefault(),{passive:false}));ov.addEventListener("touchmove",e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
 st.addEventListener("touchmove",e=>{if(e.touches.length===2&&pd){sx=null;const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);const z=Math.min(2.4,Math.max(1,pz*d/pd));if(Math.abs(z-getZ())>=.1){try{localStorage.setItem("wird-mp-zoom",Math.round(z*10)/10)}catch(_){}layout(ov.querySelector(".mp-page:not(.mp-out)"))}}},{passive:true});
 st.addEventListener("touchend",e=>{if(pd&&e.touches.length<2){pd=0;setZ(getZ())}});
 addEventListener("resize",()=>{if(!ov.hidden)layout(ov.querySelector(".mp-page:not(.mp-out)"))})}
async function pageEl(n){const [j]=await Promise.all([data(n),font(n),n>1?font(1):0]);
 /* الآية اللي بتبدأ في الصفحة اللي قبلها بترجع كاملة: نسيب كلمات الصفحة دي بس، وإلا كلمات الصفحة التانية بتطلع بحروف غلط في آخر الصفحة */
 const vs=j.verses.map(v=>({...v,words:v.words.filter(w=>w.page_number==null||+w.page_number===n)})).filter(v=>v.words.length);
 const L={};let first=null;for(const v of vs){const [s,a]=v.verse_key.split(":").map(Number);if(!first)first=[s,a,v.juz_number];
  for(const w of v.words){(L[w.line_number]=L[w.line_number]||[]).push({c:w.code_v2,s,a,end:w.char_type_name==="end"})}}
 const H={};for(const v of vs){const [s,a]=v.verse_key.split(":").map(Number);if(a!==1)continue;const ln=v.words[0].line_number;
  if(s===1||s===9){H[ln-1]={t:"h",s}}else{H[ln-1]={t:"b",s};H[ln-2]={t:"h",s}}}
 const div=document.createElement("article");div.className="mp-page"+(n<=2?" mp-open":"");div.dataset.p=n;curSura=first[0];
 let h='<div class="mp-head"><span>'+nm(first[0])+'</span><span>الجزء '+AR(first[2])+'</span></div><div class="mp-lines" style="font-family:qcf'+n+'">';
 for(let i=1;i<=15;i++){if(L[i]){h+='<div class="mp-line">'+L[i].map(w=>'<span class="mp-w'+(w.end?' mp-e':'')+'" data-s="'+w.s+'" data-a="'+w.a+'">'+w.c+'</span>').join("")+'</div>'}
  else if(H[i]&&H[i].t==="h"){{const X=IDX[H[i].s-1]||[];h+='<div class="mp-line mp-sura"><i class="ms-t"><b>'+(X[1]==="d"?"مدنية":"مكية")+'</b></i><span>سُورَةُ '+nm(H[i].s)+'</span><i class="ms-n" aria-label="'+AR(X[2]||0)+(X[2]>=3&&X[2]<=10?' آيات':' آية')+'"><b>'+AR(X[2]||0)+'</b></i></div>'}}
  else if(H[i]&&H[i].t==="b"){/* البسملة بنفس رسم مصحف المدينة: كلماتها من خط صفحة الفاتحة */h+='<div class="mp-line mp-basm" aria-label="بسم الله الرحمن الرحيم"><span style="font-family:qcf1">\ufc41 \ufc42 \ufc43 \ufc44</span></div>'}
  else if(n>2)h+='<div class="mp-line mp-empty"></div>'}
 h+='</div><div class="mp-num">'+AR(n)+'</div>';div.innerHTML=h;return div}
function layout(p){if(!p)return;const box=p.querySelector(".mp-lines"),lines=[...box.querySelectorAll(".mp-line")];const W=box.clientWidth;
 const test=18;box.style.fontSize=test+"px";let maxw=1;lines.forEach(l=>{if(l.classList.contains("mp-sura")||l.classList.contains("mp-basm")||l.classList.contains("mp-empty"))return;l.style.justifyContent="center";const w=[...l.children].reduce((a,c)=>a+c.getBoundingClientRect().width,0);l._w=w;maxw=Math.max(maxw,w)});
 const head=p.querySelector(".mp-head").offsetHeight+p.querySelector(".mp-num").offsetHeight;const H=(p.classList.contains("mp-zoom")?ov.querySelector(".mp-stage").clientHeight-20:p.clientHeight)-head-26;const LH=1.85,rows=p.classList.contains("mp-open")?lines.length:15;
 let fs=Math.min(test*W*.985/maxw,H/(rows*LH));fs=Math.max(12,fs);box.style.fontSize=fs+"px";box.style.lineHeight=LH;
 lines.forEach(l=>{if(l._w==null)return;const natural=l._w*fs/test;l.style.justifyContent=(p.classList.contains("mp-open")||natural<W*.82)?"center":"space-between";l.style.gap=natural<W*.82?(fs*.25)+"px":"0"});mpZoom(p,fs)}
function getZ(){var z=1;try{z=+localStorage.getItem("wird-mp-zoom")||1}catch(e){}return Math.min(2.4,Math.max(1,z))}
function mpZoom(p,fs){var z=getZ(),on=z>1.01,box=p.querySelector(".mp-lines");p.classList.toggle("mp-zoom",on);ov.querySelector(".mp-stage").classList.toggle("mp-zs",on);if(!on)return;/* أول صفحتين خطهم أصغر في الوضع العادي؛ في التكبير ياخدوا نفس حجم باقي المصحف */if(p.classList.contains("mp-open"))fs*=1.6;box.style.fontSize=(fs*z)+"px";box.querySelectorAll(".mp-line").forEach(function(l){l.style.justifyContent="center";l.style.gap=(fs*z*.2)+"px"});ov.querySelectorAll("[data-m=zout]").forEach(function(b){b.disabled=!on})}
function setZ(z){z=Math.round(Math.min(2.4,Math.max(1,z))*10)/10;var st=ov.querySelector(".mp-stage"),r=st.scrollHeight>st.clientHeight?st.scrollTop/(st.scrollHeight-st.clientHeight):0;try{localStorage.setItem("wird-mp-zoom",z)}catch(e){}var p=ov.querySelector(".mp-page:not(.mp-out)");layout(p);st.scrollTop=r*(st.scrollHeight-st.clientHeight);ov.querySelectorAll("[data-m=zout]").forEach(function(b){b.disabled=z<=1});ov.querySelectorAll("[data-m=zin]").forEach(function(b){b.disabled=z>=2.4});typeof toast==="function"&&toast(z<=1?"حجم الصفحة الأصلي":"حجم الخط "+AR(Math.round(z*100))+"٪")}
function label(){const it=CACHE[cur].verses[0];const [s]=it.verse_key.split(":").map(Number);ov.querySelector(".mp-title strong").textContent="سورة "+nm(s);ov.querySelector(".mp-title small").textContent="صفحة "+AR(cur)+" · الجزء "+AR(it.juz_number);ov.querySelector(".mp-jump input").value=String(cur).replace(/\d/g,__ar);
 if(!side)try{localStorage.setItem(LAST,cur);localStorage.setItem("wird-mushaf-sura",nm(s));dispatchEvent(new CustomEvent("wird-mp-page",{detail:cur}))}catch(_){}
 ov.querySelectorAll(".mp-edge.mp-prev,[data-m=prev]").forEach(b=>b.disabled=cur<=1);ov.querySelectorAll("[data-m=next]").forEach(b=>b.disabled=cur>=604)}
async function go(n,dir){if(busy||n<1||n>604||n===cur&&ov.querySelector(".mp-page"))return;busy=true;const book=ov.querySelector(".mp-book"),old=book.querySelector(".mp-page");
 ov.classList.add("mp-loading");let el;try{el=await pageEl(n)}catch(e){busy=false;ov.classList.remove("mp-loading");typeof toast==="function"&&toast("تعذّر تحميل الصفحة. المصحف يحتاج اتصالًا بالإنترنت أول مرة.");return}
 ov.classList.remove("mp-loading");cur=n;book.prepend(el);layout(el);label();setTimeout(()=>{[n+1,n+2,n-1].forEach(x=>{if(x>=1&&x<=604){data(x).catch(()=>{});font(x).catch(()=>{})}})},800);if(pl.on)startPage();
 if(old&&dir&&__wMotionEnabled()){old.classList.add("mp-out",dir>0?"mp-turn-next":"mp-turn-prev");old.style.zIndex=2;await new Promise(r=>setTimeout(r,520))}
 if(old)old.remove();busy=false;
 [n+1,n-1].forEach(k=>{if(k>=1&&k<=604){data(k).catch(()=>{});font(k).catch(()=>{})}})}
let pl={on:false,list:[],i:0};const AU=id=>window.__qariUrl?__qariUrl(id):"https://cdn.islamic.network/quran/audio/128/ar.alafasy/"+id+".mp3";
function setBtn(on){const b=ov&&ov.querySelector(".r-play");if(!b)return;b.classList.toggle("on",on);b.setAttribute("aria-label",on?"إيقاف التلاوة":"استماع")}
function unmark(){ov&&ov.querySelectorAll(".ayah-play").forEach(e=>e.classList.remove("ayah-play"))}
function mark(v){unmark();const[s,a]=v.verse_key.split(":");const ws=ov.querySelectorAll('.mp-w[data-s="'+s+'"][data-a="'+a+'"]');ws.forEach(e=>e.classList.add("ayah-play"));if(ws[0]&&ws[0].scrollIntoView)ws[0].scrollIntoView({block:"nearest",behavior:__wScrollBehavior()})}
function ensureAudio(){if(audio)return;audio=new (window.__BgAudio||Audio)();audio.preload="auto";audio.onended=()=>{if(!pl.on)return;const RP=+(localStorage.getItem("wird-mp-rep")||1);pl.c=(pl.c||1)+1;if(RP>1&&pl.c<=RP){audio.currentTime=0;audio.play().catch(()=>stopPlay());repLbl();return}pl.c=1;pl.i++;playI();repLbl()};audio.onerror=()=>{if(!pl.on)return;stopPlay();typeof toast==="function"&&toast("تعذّر تشغيل التلاوة، تأكد من الاتصال بالإنترنت")}}
let pre;function playI(){if(!pl.on)return;const v=pl.list[pl.i];if(!v){if(cur<604)go(cur+1,1);else stopPlay();return}ensureAudio();audio.src=AU(v.id);audio.play().then(()=>setBtn(true)).catch(()=>{stopPlay()});mark(v);const nx=pl.list[pl.i+1];if(nx){pre=pre||new Audio();pre.preload="auto";pre.src=AU(nx.id)}}
function startPage(){const c=CACHE[cur];if(!c||!c.verses){return}pl.list=c.verses;pl.i=0;playI()}
function repLbl(){const b=ov&&ov.querySelector(".mp-rep");if(!b)return;const v=+(localStorage.getItem("wird-mp-rep")||1);b.classList.toggle("on",v>1);b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/></svg><span>'+(v>1?(pl.on&&pl.c>1?AR(pl.c)+"/":"")+AR(v):"")+'</span>';b.setAttribute("aria-label",v>1?"تكرار الآية "+v+" مرات":"تكرار الآية: متوقف")}
function stopPlay(){pl.on=false;pl.c=1;repLbl&&repLbl();if(audio)audio.pause();setBtn(false);unmark()}
function play(){if(pl.on){stopPlay();return}pl.on=true;setBtn(true);startPage()}
window.__mpReplay=()=>{if(pl.on)playI()};
/* side: فتح سورة من «سور اليوم» أو كروت السور: بتقرا من غير ما يتغيّر مكان «أكمل القراءة» ولا تتحسب في الختمة */
let lf,side=false;async function open(n,from,opt){side=!!(opt&&opt.side);lf=from||document.activeElement;if(!ov)build();repLbl();ov.hidden=false;document.documentElement.classList.add("reader-open");ov.querySelector(".mp-book").innerHTML="";cur=0;await go(n||1,0);ov.querySelector("[data-m=close]").focus()}
function close(){ov.hidden=true;stopPlay();if(!document.querySelector(".reader:not([hidden]),.mushaf-index:not([hidden])"))document.documentElement.classList.remove("reader-open");lf&&lf.focus&&lf.focus()}
window.__openPage=open;
document.addEventListener("click",async e=>{const ix=e.target.closest(".mushaf-index");if(!ix)return;const b=e.target.closest(".mi-list [data-n],.mi-last");if(!b)return;e.preventDefault();e.stopImmediatePropagation();
 await meta();const n=b.classList.contains("mi-last")?(+localStorage.getItem(LAST)||META.p[+b.dataset.n-1][0]):META.p[+b.dataset.n-1][0];ix.hidden=true;open(n,b)},true);
document.addEventListener("click",async e=>{const r=e.target.closest(".mi-hits [data-s]");if(!r)return;e.preventDefault();e.stopImmediatePropagation();await meta();const s=+r.dataset.s,a=+r.dataset.a;
 document.querySelector(".mushaf-index").hidden=true;await open(META.p[s-1][a-1],r);ov.querySelectorAll('.mp-page:not(.mp-out) .mp-w[data-s="'+s+'"][data-a="'+a+'"]').forEach(el=>{el.classList.add("ayah-hit");setTimeout(()=>el.classList.remove("ayah-hit"),2800)})},true);
new MutationObserver(()=>{const b=document.querySelector(".mi-last");let p=0;try{p=+localStorage.getItem(LAST)}catch(_){}if(b&&p&&!b.dataset.pg){b.dataset.pg=1;b.hidden=false;b.textContent="تابع القراءة من صفحة "+AR(p)}}).observe(document.body,{childList:true});
})();

(()=>{"use strict";
const R=document.documentElement,get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const AR=__ar;
const ic=d=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const I={gear:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
 sun:"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2",bell:"M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",clock:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",db:"M4 6c0 1.7 3.6 3 8 3s8-1.3 8-3-3.6-3-8-3-8 1.3-8 3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",info:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01"};
const ta=document.querySelector(".top-actions");if(!ta)return;
const gb=document.createElement("button");gb.className="icon-btn";gb.id="settingsBtn";gb.type="button";gb.title="الإعدادات";gb.setAttribute("aria-label","الإعدادات");gb.innerHTML=ic(I.gear);ta.prepend(gb);
let ov;
function sec(id,icon,title,body){return '<section class="st-sec" id="st-'+id+'"><h2>'+ic(icon)+title+'</h2>'+body+'</section>'}
function row(label,ctrl,hint){return '<div class="st-row"><div class="st-l"><strong>'+label+'</strong>'+(hint?'<small>'+hint+'</small>':'')+'</div><div class="st-c">'+ctrl+'</div></div>'}
function seg(name,opts,val){return '<div class="st-seg" role="radiogroup">'+opts.map(([v,t])=>'<button type="button" role="radio" data-seg="'+name+'" data-v="'+v+'" aria-checked="'+(v===val)+'"'+(v==="latin"?" data-latin":"")+'>'+t+'</button>').join("")+'</div>'}
function sw(id,on){return '<label class="st-sw"><input type="checkbox" id="'+id+'"'+(on?" checked":"")+'><span></span></label>'}
function tm(id,v){return '<input type="time" class="st-time" id="'+id+'" value="'+v+'">'}
function themeNow(){return R.classList.contains("dark")?"dark":R.classList.contains("sepia")?"sepia":"light"}
function build(){ov=document.createElement("div");ov.className="st";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-labelledby","stT");ov.hidden=true;
 const R1=JSON.parse(get("wird-rem2","{}"));const r=(k,d)=>R1[k]!=null?R1[k]:d;
 ov.innerHTML='<header class="st-bar"><button type="button" class="r-btn" data-x aria-label="إغلاق"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><strong id="stT">الإعدادات</strong><span style="width:42px"></span></header>'+
 '<nav class="st-tabs" aria-label="أقسام الإعدادات"><a href="#st-look">المظهر</a><a href="#st-remind">التذكيرات</a><a href="#st-data">البيانات</a><a href="#st-about">عن وِرد</a></nav><div class="st-body">'+
 sec("look",I.sun,"المظهر",row("الوضع",seg("theme",[["light","فاتح"],["sepia","ورقي"],["dark","ليلي"]],themeNow()))+row("حجم خط الأذكار",seg("size",[["0","صغير"],["1","عادي"],["2","كبير"],["3","أكبر"],["4","الأكبر"]],get("wird-fs","1")))+row("الأرقام",seg("digits",[["ar","١٢٣"],["latin","123"]],get("wird-digits","ar")),"يُطبَّق بعد إعادة تحميل الصفحة")+row("الاهتزاز عند العدّ",sw("stVib",get("wird-vib","1")!=="0"),"على الهواتف التي تدعمه"))+
 sec("remind",I.bell,"التذكيرات",'<p class="st-note">تُضاف التذكيرات إلى تقويم هاتفك فتصلك حتى لو لم تفتح الموقع. اختر ما تريد ثم اضغط «أضف إلى التقويم» وافتح الملف.</p>'+
  '<h3>الأذكار اليومية</h3>'+row("أذكار الصباح",sw("rm_m",r("m",1))+tm("rt_m",r("tm","06:30")))+row("أذكار المساء",sw("rm_e",r("e",1))+tm("rt_e",r("te","17:30")))+row("أذكار النوم",sw("rm_s",r("s",0))+tm("rt_s",r("ts","22:30")))+
  '<h3>الصلاة</h3>'+row("تنبيه عند كل صلاة",sw("rm_p",r("p",0)),"الفجر والظهر والعصر والمغرب والعشاء لمدة ٣٠ يومًا حسب مدينتك")+row("قبل الأذان بـ",'<select id="rt_pb" class="st-sel"><option value="0">عند الأذان</option><option value="5">٥ دقائق</option><option value="10">١٠ دقائق</option><option value="15">١٥ دقيقة</option></select>')+
  '<h3>السنن</h3>'+row("صيام الاثنين والخميس",sw("rm_mt",r("mt",0)),"تذكير مساء الأحد والأربعاء")+row("الأيام البيض",sw("rm_w",r("w",0)),"١٣ و١٤ و١٥ من كل شهر هجري")+row("سورة الكهف يوم الجمعة",sw("rm_k",r("k",1)))+row("سورة الملك قبل النوم",sw("rm_mu",r("mu",0)))+row("الثلث الأخير من الليل",sw("rm_q",r("q",0)),"يُحسب يوميًا من المغرب إلى الفجر")+
  '<button type="button" class="btn btn-primary st-add">أضف إلى التقويم</button>')+
 sec("data",I.db,"البيانات",'<div class="st-backup-slot"></div>'+row("مسح التقدّم",'<button type="button" class="btn btn-ghost st-reset">مسح</button>',"يحذف العدّ والإحصائيات من هذا الجهاز"))+
 sec("about",I.info,"عن وِرد",'<div class="ab-hero"><img class="ab-ic" src="/icon-512.png" alt="" width="84" height="84"><h3 class="ab-nm">وِرد</h3><p class="ab-tg">أذكارك ووِردك من القرآن ومواقيت الصلاة</p><p class="st-ver ab-ver">الإصدار '+AR(41)+'</p></div>'+
  '<blockquote class="ab-hd"><p>«لا يزالُ لسانُك رطبًا من ذكرِ الله»</p><cite>رواه الترمذي وابن ماجه</cite></blockquote>'+
  '<h3 class="ab-h">مبادئ وِرد</h3><ul class="ab-pr"><li><b>مجاني بالكامل</b><span>بلا إعلانات ولا اشتراكات</span></li><li><b>بلا حساب</b><span>تبدأ مباشرة دون تسجيل</span></li><li><b>تقدّمك على جهازك</b><span>العدّ والختمة والإعدادات ما بتتبعتش لأي سيرفر</span></li><li><b>المصادر موثّقة</b><span>كل ذكر وحديث مكتوب مصدره</span></li></ul>'+
  '<h3 class="ab-h">المصادر</h3><ul class="ab-src"><li><b>نص المصحف وخطوطه</b><span>مصحف المدينة النبوية من مجمع الملك فهد لطباعة المصحف الشريف، عن طريق <bdi data-latin dir="ltr">quran.com</bdi></span></li><li><b>التفسير الميسر</b><span>من مجمع الملك فهد، عن طريق <bdi data-latin dir="ltr">quran.com</bdi></span></li><li><b>التلاوات</b><span>عن طريق <bdi data-latin dir="ltr">islamic.network</bdi> و<bdi data-latin dir="ltr">quran.com</bdi></span></li><li><b>الإذاعات</b><span>روابط البث المباشر من <bdi data-latin dir="ltr">mp3quran.net</bdi> وغيره</span></li><li><b>مواقيت الصلاة</b><span>بتتحسب على جهازك بالمعادلات الفلكية وطريقة الحساب التي تختارها</span></li></ul>'+
  '<div class="ab-act"><button type="button" class="btn btn-primary ab-share">شارك وِرد</button><div class="st-links"><a href="/privacy.html">سياسة الخصوصية</a><a href="/contact.html">تواصل معنا</a><a href="/about.html">عن الموقع</a></div></div>'+
  '<p class="ab-dua">لا تنسونا من صالح دعائكم</p>')+'</div>';
 document.body.append(ov);
 const bk=document.querySelector(".backup");if(bk){ov.querySelector(".st-backup-slot").append(bk)}
 ov.querySelector("[data-x]").onclick=close;
 ov.addEventListener("click",e=>{const b=e.target.closest("[data-seg]");if(b){const g=b.dataset.seg,v=b.dataset.v;b.parentElement.querySelectorAll("button").forEach(x=>x.setAttribute("aria-checked",x===b));apply(g,v)}
  const a=e.target.closest(".st-tabs a");if(a){e.preventDefault();ov.querySelector(a.getAttribute("href")).scrollIntoView({behavior:__wScrollBehavior(),block:"start"})}});
 ov.querySelector("#stVib").onchange=e=>{put("wird-vib",e.target.checked?"1":"0")};
 ov.querySelector(".st-add").onclick=addAll;
 ov.querySelector(".ab-share").onclick=()=>window.__shareWird();
 ov.querySelector(".st-reset").onclick=()=>{(window.__wConfirm?__wConfirm:function(m){return Promise.resolve(confirm(m))})("حذف كل العدّ والإحصائيات؟\nستُحذف من هذا الجهاز ولا يمكن استرجاعها.",{ok:"حذف",danger:true}).then(y=>{if(!y)return;Object.keys(localStorage).filter(k=>/^wird-(day|progress|history|tasbih|counter)$/.test(k)).forEach(k=>localStorage.removeItem(k));location.reload()})};
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!ov.hidden)close()})}
function apply(g,v){if(g==="theme"){const tb=document.getElementById("themeBtn");for(let i=0;i<3&&themeNow()!==v;i++)tb&&tb.click()}
 else if(g==="size"){window.__setFS&&window.__setFS(+v)}
 else if(g==="digits"){put("wird-digits",v);typeof toast==="function"&&toast("سيتغيّر شكل الأرقام بعد إعادة التحميل");setTimeout(()=>location.reload(),900)}}
const pad=n=>String(n).padStart(2,"0");
const ymd=(y,m,d)=>y+pad(m)+pad(d);
function hm(h){h=((h%24)+24)%24;const m=Math.round(h*60);return[Math.floor(m/60)%24,m%60]}
function ev(uid,date,hh,mm,title,desc,rule){return["BEGIN:VEVENT","UID:"+uid+"@"+location.host,"DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z","DTSTART:"+date+"T"+pad(hh)+pad(mm)+"00","DURATION:PT10M",rule?"RRULE:"+rule:null,"SUMMARY:"+title,"DESCRIPTION:"+desc,"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+title,"TRIGGER:PT0M","END:VALARM","END:VEVENT"].filter(Boolean).join("\r\n")}
function hijri(d){try{const p=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{day:"numeric",month:"numeric"}).formatToParts(d);return{d:+p.find(x=>x.type==="day").value,m:+p.find(x=>x.type==="month").value}}catch(e){return null}}
function addAll(){const $=s=>ov.querySelector(s)||document.querySelector(s),on=id=>$("#"+id).checked,t=id=>($("#"+id).value||"06:00").split(":").map(Number);
 const S={m:on("rm_m"),e:on("rm_e"),s:on("rm_s"),p:on("rm_p"),mt:on("rm_mt"),w:on("rm_w"),k:on("rm_k"),mu:on("rm_mu"),q:on("rm_q"),tm:$("#rt_m").value,te:$("#rt_e").value,ts:$("#rt_s").value};put("wird-rem2",JSON.stringify(S));
 const now=new Date(),today=ymd(now.getFullYear(),now.getMonth()+1,now.getDate()),O=location.origin,E=[];
 if(S.m){const[h,m]=t("rt_m");E.push(ev("w-m",today,h,m,"أذكار الصباح — وِرد",O+"/morning","FREQ=DAILY"))}
 if(S.e){const[h,m]=t("rt_e");E.push(ev("w-e",today,h,m,"أذكار المساء — وِرد",O+"/evening","FREQ=DAILY"))}
 if(S.s){const[h,m]=t("rt_s");E.push(ev("w-s",today,h,m,"أذكار النوم — وِرد",O+"/sleep","FREQ=DAILY"))}
 if(S.mu){E.push(ev("w-mu",today,22,0,"سورة الملك قبل النوم — وِرد",O+"/#mushaf","FREQ=DAILY"))}
 if(S.k){E.push(ev("w-k",today,9,0,"سورة الكهف — يوم الجمعة",O+"/friday","FREQ=WEEKLY;BYDAY=FR"))}
 if(S.mt){E.push(ev("w-mt",today,21,0,"غدًا صيام سنّة (الاثنين/الخميس)","تذكير من وِرد","FREQ=WEEKLY;BYDAY=SU,WE"))}
 if(S.w){for(let i=0;i<370;i++){const d=new Date(now.getTime()+i*864e5),h=hijri(d);if(h&&h.d===12)E.push(ev("w-w-"+i,ymd(d.getFullYear(),d.getMonth()+1,d.getDate()),21,0,"غدًا أول الأيام البيض (١٣ و١٤ و١٥)","تذكير بصيام الأيام البيض — وِرد"))}}
 if((S.p||S.q)&&typeof prayerDay==="function"){const before=+$("#rt_pb").value||0;
  for(let k=0;k<30;k++){const{t:T,L}=prayerDay(k),D=ymd(L.y,L.m,L.d);
   if(S.p)["fajr","dhuhr","asr","maghrib","isha"].forEach(p=>{const[h,m]=hm(T[p]-before/60);E.push(ev("w-p-"+p+"-"+D,D,h,m,(before?"بعد "+before+" د: ":"")+"صلاة "+PNAMES[p],"مواقيت "+P.name+" — وِرد"))});
   if(S.q){const N=prayerDay(k+1).t.fajr+24,q=T.maghrib+2*(N-T.maghrib)/3;const[h,m]=hm(q);const dd=q>=24?(()=>{const x=prayerDay(k+1).L;return ymd(x.y,x.m,x.d)})():D;E.push(ev("w-q-"+D,dd,h,m,"الثلث الأخير من الليل","وقت النزول الإلهي والدعاء — وِرد"))}}}
 if(!E.length){typeof toast==="function"&&toast("اختر تذكيرًا واحدًا على الأقل");return}
 const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//wird//ar","CALSCALE:GREGORIAN","X-WR-CALNAME:وِرد"].concat(E,["END:VCALENDAR"]).join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar;charset=utf-8"}));a.download="wird-reminders.ics";document.body.append(a);a.click();a.remove();
 typeof toast==="function"&&toast("افتح الملف لإضافة "+AR(E.length)+" تذكيرًا إلى تقويمك")}
let lf;function open(sectionId){lf=document.activeElement;if(!ov)build();ov.hidden=false;R.classList.add("reader-open");
 ov.querySelectorAll('[data-seg="theme"]').forEach(b=>b.setAttribute("aria-checked",b.dataset.v===themeNow()));
 if(sectionId){const s=ov.querySelector("#st-"+sectionId);s&&setTimeout(()=>s.scrollIntoView({block:"start"}),30)}else ov.querySelector(".st-body").scrollTop=0;ov.querySelector("[data-x]").focus()}
function close(){ov.hidden=true;if(!document.querySelector(".reader:not([hidden]),.mp:not([hidden])"))R.classList.remove("reader-open");lf&&lf.focus&&lf.focus()}
window.__openSettings=open;
if(navigator.vibrate){const v0=navigator.vibrate.bind(navigator);navigator.vibrate=(...a)=>get("wird-vib","1")!=="0"&&v0(...a)}gb.onclick=()=>open();
if(location.hash==="#settings")setTimeout(()=>open(),300);
})();
(()=>{"use strict";
const R=document.documentElement,get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const SIZES=[20,24,28,32,36];
function applyFS(i){i=Math.max(0,Math.min(4,i|0));R.classList.remove("large-text");R.style.setProperty("--text-size",SIZES[i]+"px");R.style.setProperty("--focus-scale",(.85+i*.15).toFixed(2));put("wird-fs",i)}
let FS=+get("wird-fs",get("wird-large-text","false")==="true"?2:1);applyFS(FS);
const fb=document.getElementById("fontBtn");if(fb){const n=fb.cloneNode(true);fb.replaceWith(n);n.title="حجم الخط";n.setAttribute("aria-label","تكبير الخط");n.addEventListener("click",()=>{FS=(FS+1)%5;applyFS(FS);typeof toast==="function"&&toast("حجم الخط: "+["صغير","عادي","كبير","أكبر","الأكبر"][FS])})}
window.__setFS=i=>{FS=i;applyFS(i)};
const lib=document.getElementById("library");if(!lib)return;
const head=lib.querySelector(".section-head"),search=document.getElementById("searchInput");
const grid=document.createElement("div");grid.className="cat-grid";grid.id="catGrid";
const intro=document.createElement("div");intro.className="lib-intro";intro.innerHTML='<p>اختر قسمًا لتقرأ أذكاره بالعدّاد، أو ابحث في كل الأذكار.</p>';
const back=document.createElement("button");back.type="button";back.className="lib-back";back.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg> كل الأقسام';
const tb=lib.querySelector(".toolbar");head.before(back);head.after(intro);tb.after(grid);intro.after(tb);
const GROUPS=[["اليوم والليلة",["morning","evening","sleep","wake","prayer","adhan"]],["المسجد والعبادة",["wudu","masjid","quran","friday","istikhara"]],["أحوال الحياة",["home","food","travel","market","weather","family","daily"]],["الشدة والدعاء",["kurb","sick","grief","general"]],["المواسم",["ramadan","hajj"]]];
function tile(id){const c=categories.find(x=>x.id===id);if(!c)return"";const n=catItems(id).length,p=Math.round(typeof catPct==="function"?catPct(id):0);
 return '<button type="button" class="cat-tile" data-tile="'+id+'" style="--tp:'+p+'"><span class="ct-ic">'+ic(id)+'</span><span class="ct-tx"><strong>'+c.name+'</strong><small>'+n+' '+(n>=3&&n<=10?"أذكار":"ذكرًا")+(p?' · '+p+'٪':'')+'</small></span>'+(p>=100?'<span class="ct-done" aria-label="مكتمل">✓</span>':'')+'<span class="ct-bar"><i></i></span></button>'}
function renderGrid(){const fav=typeof favorites!=="undefined"?favorites.size:0;
 let h='<div class="cg-top"><button type="button" class="cat-tile wide" data-tile="mine"><span class="ct-ic">'+ic("mine")+'</span><span class="ct-tx"><strong>وِردي الخاص</strong><small>'+fav+' ذكرًا اخترته</small></span></button><button type="button" class="cat-tile wide" data-tile="all"><span class="ct-ic">'+ic("all")+'</span><span class="ct-tx"><strong>كل الأذكار</strong><small>'+adhkar.length+' ذكرًا</small></span></button></div>';
 const used=new Set(GROUPS.flatMap(g=>g[1]));const rest=categories.filter(c=>c.id!=="all"&&c.id!=="mine"&&!used.has(c.id)).map(c=>c.id);
 GROUPS.concat(rest.length?[["أقسام أخرى",rest]]:[]).forEach(([t,ids])=>{const tl=ids.map(tile).join("");if(tl)h+='<h3 class="cg-h">'+t+'</h3><div class="cg-list">'+tl+'</div>'});grid.innerHTML=h}
const lt=document.getElementById("libTitle");function mode(m){R.dataset.lib=m;if(m==="grid"){renderGrid();lt.textContent="أقسام الأذكار"}else if(lt.textContent==="أقسام الأذكار"&&typeof activeCategory!=="undefined")lt.textContent=activeCategory==="all"?"كل الأذكار":catName(activeCategory)}
grid.addEventListener("click",e=>{const t=e.target.closest("[data-tile]");if(!t)return;setCategory(t.dataset.tile);mode("list");scrollTo({top:0,behavior:"instant"})});
back.addEventListener("click",()=>{search.value="";search.dispatchEvent(new Event("input"));mode("grid");scrollTo({top:0,behavior:"instant"})});
const orig=setCategory;
// @ts-expect-error مقصود: بنلفّ دالة app.js عشان نفتح القائمة بعد اختيار القسم
window.setCategory=setCategory=function(...a){const r=orig.apply(this,a);if(R.dataset.lib==="grid")mode("list");return r};
search.addEventListener("input",()=>{if(search.value.trim())mode("list")});
document.addEventListener("click",e=>{if(e.target.closest('.bottom-nav.nav5 [data-tab="library"]')){search.value="";mode("grid")}},true);
mode(slugFromPath()?"list":"grid");
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&R.dataset.lib==="grid")renderGrid()});
const f=document.getElementById("focus");if(f)new MutationObserver(()=>{if(f.hidden&&R.dataset.lib==="grid")renderGrid()}).observe(f,{attributes:true,attributeFilter:["hidden"]});
})();
(()=>{"use strict";
const IOSA=window.__IOSA=(/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1))&&(navigator.standalone===true||matchMedia("(display-mode: standalone)").matches);
const _rs=history.replaceState.bind(history),_ps0=history.pushState.bind(history),_ps=IOSA?_rs:_ps0;
history.pushState=function(s,t,u){if(s&&s.w)return _ps(s,t,u);const h=history.state;if(h&&h.w)return;return _rs(s,t,u)};
history.replaceState=function(s,t,u){const h=history.state;if(s&&!s.w&&h&&h.w)return;return _rs(s,t,u)};

const R=document.documentElement,mq={matches:true,addEventListener(){},addListener(){}},$=s=>document.querySelector(s);
const ar=__ar;
const icon=n=>{try{return ic(n)}catch(e){return ""}};
const main=$("main");if(!main||$(".nav5"))return;
// الشريط السفلي: صفحات (روابط) + الإذاعة والإعدادات (أزرار تفتح صفحات فوقية). السبحة موجودة في القائمة الجانبية.
const TABS=[["home","الرئيسية","home"],["library","الأذكار","list"],["mushaf","المصحف","quran"],["radio","الإذاعة","radio"],["prayer","المواقيت","clock"],["settings","الإعدادات","settings",1]];
const nav=document.createElement("nav");nav.className="bottom-nav nav5";nav.setAttribute("aria-label","التنقل الرئيسي");
nav.innerHTML=TABS.map(([v,t,i,btn])=>btn?`<button type="button" class="nv-x${v==="radio"?" nv-radio":""}" data-tab="${v}" aria-label="${t}"><span class="ni" aria-hidden="true">${icon(i)}</span><span class="nt">${t}</span></button>`:`<a href="${v==="home"?"/":"/"+({library:"الأذكار",mushaf:"القرآن-الكريم",radio:"الإذاعة",prayer:"مواقيت-الصلاة"}[v]||"#"+v)}" data-tab="${v}" aria-label="${t}"${v==="radio"?' class="nv-radio"':""}><span class="ni" aria-hidden="true">${icon(i)}</span><span class="nt">${t}</span></a>`).join("");
nav.addEventListener("click",e=>{const b=e.target.closest(".nv-x");if(!b)return;e.preventDefault();
 if(b.dataset.tab==="settings"){window.__openSettings&&__openSettings();return}
});
(document.querySelector("footer")||main).after(nav);
const mv=document.createElement("section");mv.id="mushafView";mv.className="container mv";mv.dataset.v="mushaf";
/* محتوى صفحة المصحف بيتبني في 42-mushaf-home.js */
main.insertBefore(mv,$("#tasbih")||null);
const lib=$("#library"),grid=$("#catGrid");
if(grid&&!$(".mine-tile")){const t=document.createElement("button");t.type="button";t.className="mine-tile";
 t.innerHTML=`<span class="mt-ic">${icon("mine")}</span><span class="mt-tx"><strong>وِردي</strong><small>أذكارك المحفوظة بترتيبك</small></span><span class="mt-go" aria-hidden="true">‹</span>`;
 t.addEventListener("click",()=>setCategory("mine"));grid.before(t)}
const sub=document.createElement("div");sub.className="subbar";
sub.innerHTML=`<button type="button" class="sb-back" aria-label="رجوع إلى أقسام الأذكار"><span aria-hidden="true">→</span> الأقسام</button><strong class="sb-title"></strong>`;
lib&&lib.prepend(sub);
const sbTitle=sub.querySelector(".sb-title");
const syncTitle=()=>{try{sbTitle.textContent=activeCategory==="mine"?"وِردي":catName(activeCategory)}catch(e){}};
const libBack=$(".lib-back");
let restoring=0,skipPop=0,ovDepth=0,closingByPop=0;
const cur=()=>{const l=R.dataset.lib||"grid";return {w:1,v:R.dataset.view||"home",lib:l,cat:l==="list"&&typeof activeCategory!=="undefined"?activeCategory:""}};
const unrest=()=>setTimeout(()=>{restoring--},0);
/* رابط عربي لكل شاشة (نفس جدول السيرفر في worker/routes.js، وبييجي منه في __wirdBoot) */
const BOOT=window.__wirdBoot||{},SLUG=BOOT.slugs||{},VP=BOOT.views||{library:"الأذكار",prayer:"مواقيت-الصلاة",mushaf:"القرآن-الكريم",tasbih:"عداد-التسبيح",radio:"الإذاعة"};
const urlFor=s=>s.v==="library"&&s.lib==="list"&&s.cat&&!["all","mine"].includes(s.cat)?"/"+(SLUG[s.cat]||s.cat):(s.v==="home"?"/":VP[s.v]?"/"+VP[s.v]:"/#"+s.v);
const push=()=>{if(restoring)return;const s=cur();if(s.v==="settings")return;/* الإعدادات طبقة فوقية لها مدخل ov فقط */const h=history.state;if(h&&h.w&&!h.ov&&h.v===s.v&&h.lib===s.lib&&h.cat===s.cat)return;_ps(s,"",urlFor(s))};
const mark=()=>{};/* حالة الزر المنوّر في ui/15-nav2.js وحده */
const toGrid=()=>{if(R.dataset.lib==="list"&&libBack){restoring++;libBack.click();unrest()}};
function go(v){
 /* زرار من الشريط = رجوع لشاشة أساسية: اقفل أي صفحة فوقية (القبلة، الهجري، ركن الأطفال…) والرابط يبقى رابط الشاشة دي */
 {let o=openOv(),g=6;while(o.length&&g--){closeOv(o[o.length-1]);o=openOv()}}
 if(v===R.dataset.view&&v!=="library"){setTimeout(()=>{try{const u=urlFor(cur());if(decodeURI(location.pathname)!==u)_rs(cur(),"",u)}catch(e){}},0)}
 if(!mq.matches){const t=v==="home"?$("#top"):v==="mushaf"?mv:document.getElementById(v);t&&t.scrollIntoView({behavior:__wScrollBehavior()});return}
 if(v==="library"&&R.dataset.view==="library"&&R.dataset.lib==="list"){backFromList();return}
 if(R.dataset.view===v){scrollTo({top:0,behavior:__wScrollBehavior()});return}
 window.__setView(v);scrollTo({top:0,behavior:"instant"});
}
window.__goTab=go;
function backFromList(){const h=history.state;if(!window.__IOSA&&h&&h.w&&!h.ov&&h.v==="library"&&h.lib==="list")history.back();else{toGrid();push()}}
/* composedPath بيحتفظ بمسار الضغطة حتى لو الأيقونة اتبدّلت أثناءها */
nav.addEventListener("click",e=>{const a=(e.composedPath?e.composedPath():[e.target]).find(n=>n&&n.dataset&&n.dataset.tab&&nav.contains(n));if(!a)return;e.preventDefault();go(a.dataset.tab)});
sub.querySelector(".sb-back").addEventListener("click",backFromList);
new MutationObserver(ms=>{mark();if(ms.some(m=>m.attributeName==="data-lib"))syncTitle();
 push()}).observe(R,{attributes:true,attributeFilter:["data-view","data-lib"]});
const OV="#focus,.mp,.reader,.st,.qx,.sheet,.ig-sheet,.install-sheet,.adhan-ov,.wd-sheet,.wp-page,.w-dlg";
const vis=el=>{if(!el.isConnected||el.hidden||!el.getClientRects().length)return false;const s=getComputedStyle(el);return s.visibility!=="hidden"&&s.display!=="none"&&(s.animationName!=="none"||+s.opacity>0.05)&&s.pointerEvents!=="none"};
const openOv=()=>[...document.querySelectorAll(OV)].filter(el=>vis(el)&&!el.parentElement.closest(OV));
const closeOv=el=>{const b=el.querySelector("#fClose,[data-x],.close,[aria-label='إغلاق'],[aria-label='رجوع']");if(b)b.click();else el.hidden=true};
let lockY=0,locked=false;
const lock=()=>{if(locked)return;locked=true;lockY=scrollY;const b=document.body.style;b.position="fixed";b.top=-lockY+"px";b.left="0";b.right="0";b.width="100%";R.classList.add("ov-lock")};
const unlock=()=>{if(!locked)return;locked=false;const b=document.body.style;b.position=b.top=b.left=b.right=b.width="";R.classList.remove("ov-lock");scrollTo(0,lockY)};
const LOCKSEL=OV+",.tasbih-full";
/* Esc بيقفل الصفحات الفوقية العامة (wp-page) والبحث (wd-sheet) — الباقي (القارئ، القبلة، العدّاد…) ليه Esc بتاعه */
/* "/" بيفتح البحث على الكمبيوتر (لو مش بتكتب في خانة) */
addEventListener("keydown",e=>{if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey||openOv().length)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;if(window.__openSearch){e.preventDefault();__openSearch()}});
addEventListener("keydown",e=>{if(e.key!=="Escape"||e.defaultPrevented)return;const o=openOv(),t=o[o.length-1];if(t&&(t.classList.contains("wp-page")||t.classList.contains("wd-sheet"))){e.preventDefault();closeOv(t)}});
const needLock=()=>[...document.querySelectorAll(LOCKSEL)].some(vis);
let raf=0;const check=()=>{raf=0;const n=openOv().length;(n>0||needLock())?lock():unlock();
 if(n>ovDepth){for(let i=ovDepth;i<n;i++)_ps({...cur(),ov:1,ovd:i+1},"",location.href)}
 else if(n<ovDepth&&!closingByPop){const k=ovDepth-n;if(!IOSA){skipPop+=k;history.go(-k)}}
 /* آخر صفحة فوقية اتقفلت (القسم، القبلة، الهجري، ركن الأطفال… حتى لو اتفتحت من رابط مباشر): الرابط يرجع رابط الشاشة اللي تحتها */
 if(n===0&&ovDepth>0)setTimeout(()=>{if(openOv().length)return;try{const u=urlFor(cur());if(decodeURI(location.pathname)!==u)_rs(history.state,"",u)}catch(e){}},150);
 ovDepth=n};
const sched=()=>{if(!raf)raf=setTimeout(check,40)};new MutationObserver(sched).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden","class","style","open"]});new MutationObserver(sched).observe(R,{attributes:true,attributeFilter:["class","style","data-view","data-lib"]});document.addEventListener("click",()=>setTimeout(sched,350),true);document.addEventListener("transitionend",sched,true);
addEventListener("popstate",e=>{
 e.stopImmediatePropagation();
 if(skipPop>0){skipPop--;return}
 /* معالج الإعداد شغال: زرار الرجوع = «السابق» */
 if(window.__suBack&&__suBack())return;
 {const E=window.__mpEdge,top=openOv().pop();const __edge=E&&Date.now()-E.t<1500;if(top&&top.matches(".mp")&&(__edge||!(window.__mpBlk&&Date.now()-window.__mpBlk<2500))){if(__edge)window.__mpBlk=0;else window.__mpBlk=Date.now();_ps({...cur(),ov:1,ovd:ovDepth},"",location.href);if(E&&Date.now()-E.t<1500&&window.__mpFlip)__mpFlip(E.d);window.__mpEdge=null;__edge||typeof toast==="function"&&toast("للخروج من المصحف اضغط رجوع مرة أخرى أو زر الإغلاق");return}}
 const s=e.state&&e.state.w?e.state:{v:"home",lib:"grid"};
 const want=s.ov?(s.ovd||1):0;
 let open=openOv();
 if(open.length>want){closingByPop++;let guard=5;while(open.length>want&&guard--){closeOv(open[open.length-1]);open=openOv()}ovDepth=want;setTimeout(()=>{closingByPop--;const n=openOv().length;if(n<ovDepth){const k=ovDepth-n;ovDepth=n;if(!IOSA){skipPop+=k;history.go(-k)}}},150)}
 else ovDepth=Math.min(ovDepth,open.length);
 if(s.ov)return;
 restoring++;
 try{
  if(mq.matches&&R.dataset.view!==s.v){window.__setView(s.v);scrollTo({top:0,behavior:"instant"})}
  if(s.v==="library"){if(s.lib==="list"&&s.cat){if(R.dataset.lib!=="list"||activeCategory!==s.cat)setCategory(s.cat)}else if(s.lib!=="list")toGrid()}
 }finally{unrest()}
 mark();syncTitle();try{_rs(history.state&&history.state.w?history.state:cur(),"",urlFor(s))}catch(x){}
},true);
let booted=0;const _set=window.setCategory;window.setCategory=function(c,p){if(p===false&&booted&&!restoring)return;return _set.apply(this,arguments)};setTimeout(()=>{booted=1},1500);

restoring++;
const h=location.hash.slice(1),bv=BOOT.view||(["library","mushaf","tasbih","prayer","radio"].includes(h)?h:"");
if(mq.matches&&bv&&!slugFromPath())window.__setView(bv);
restoring--;
/* الرابط القديم بالـ hash (/#prayer) بيتكتب بالرابط العربي؛ أي رابط تاني (/kids و/learn وروابط الأقسام…) بيفضل زي ما هو */
_rs(cur(),"",!BOOT.view&&bv?urlFor(cur()):location.pathname+location.search);mark();syncTitle();
/* شاشات فوقية من الرابط: /اتجاه-القبلة و/التقويم-الهجري و/سورة-… */
/* /اذكار-الصباح/<ذكر>: القسم مفتوح على الذكر ده بالظبط */
if(BOOT.dhikr)setTimeout(()=>{try{if(typeof openFocus!=="function")return;openFocus(BOOT.cat);const i=F.list.findIndex(x=>x.id===BOOT.dhikr);if(i>=0){F.i=i;renderFocus()}}catch(e){}},500);
if(BOOT.open||BOOT.surah)setTimeout(()=>{try{if(BOOT.open==="qibla")window.__openQibla&&__openQibla();else if(BOOT.open==="hijri")window.__openHijri&&__openHijri();else if(BOOT.surah)window.__openSurahN&&__openSurahN(BOOT.surah)}catch(e){}},400);
window.__wirdGo=go;
})();

(()=>{if(!("serviceWorker"in navigator))return;const had=!!navigator.serviceWorker.controller;let done=0;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!had||done)return;done=1;if(performance.now()<20000&&!document.querySelector("#focus:not([hidden])"))location.reload();else window.__wirdUpd&&__wirdUpd()})})();

(()=>{"use strict";const nd=document.getElementById("nextd"),tc=document.querySelector(".today-card");if(nd&&tc&&tc.parentElement){tc.after(nd);nd.classList.add("nextd-moved")}const lib=[...document.querySelectorAll(".hero-actions a")].find(a=>/المكتبة/.test(a.textContent));if(lib)lib.classList.add("hero-lib")})();


(()=>{"use strict";
/* v62 — الأذان والإشعارات */
const KEY="BBryBL4-vPUiJfuOZGWBXOEawUBZ6TJfXuEiEyRJ3i-CgfbN7OS_iTfYA_EQgf-EZls4kx4xYiMGbHJe0bYyddU";
const ADHANS={none:{n:"بدون صوت",u:""}};window.__ADHANS=ADHANS;
const PR=["fajr","dhuhr","asr","maghrib","isha"];
const DEF={on:false,pr:{fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1},pre:0,morning:1,evening:1,kahf:1,sleep:0,sound:"none",inapp:1,last:0,sig:""};
const ar=__ar;
const load=()=>{try{const o=Object.assign({},DEF,JSON.parse(localStorage.getItem("wird-push")||"{}"));if(/^(a\d|t\d|e\d|u\d)$/.test(o.sound||""))o.sound="none";return o}catch(e){return {...DEF}}};
const save=s=>{try{localStorage.setItem("wird-push",JSON.stringify(s))}catch(e){}};
let S=load();
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const supported=("serviceWorker"in navigator)&&("PushManager"in window)&&("Notification"in window);
const u8=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const b=atob(s);return Uint8Array.from(b,c=>c.charCodeAt(0))};
const PN=(k,fri)=>k==="dhuhr"&&fri?"الجمعة":(typeof PNAMES!=="undefined"?PNAMES[k]:k);
const fmt=h=>{try{return fmtT(h)}catch(e){const m=Math.round(h*60);return ar(Math.floor(m/60)%24+":"+String(m%60).padStart(2,"0"))}};

/* ---- جدول الأحداث للأيام القادمة ---- */
function buildEvents(days=21){
  const ev=[],now=Date.now();
  for(let k=0;k<days;k++){
    let d;try{d=prayerDay(k)}catch(e){break}
    const {t,L,isFri}=d,base=Date.UTC(L.y,L.m-1,L.d),at=h=>Math.round(base+(h-L.off)*3600e3);
    for(const p of PR){if(!S.pr[p]||!isFinite(t[p]))continue;const name=PN(p,isFri);
      var C=(S.cfg&&S.cfg[p])||{},PRE=C.pre!=null?+C.pre:(+S.pre||0),IQ=+C.iq||0;if(PRE>0)ev.push({t:at(t[p])-PRE*60e3,title:"اقترب وقت "+name,body:"بعد "+ar(PRE)+" دقائق — "+fmt(t[p]),tag:"pre-"+p,url:"/#prayer"});
      ev.push({t:at(t[p]),title:"حان الآن وقت صلاة "+name,body:p==="fajr"?"الصلاة خير من النوم — "+fmt(t[p]):"حيّ على الصلاة — "+fmt(t[p]),tag:"adhan-"+p,url:"/?adhan="+p+"#prayer"});if(IQ>0)ev.push({t:at(t[p])+Math.max(0,IQ-5)*60e3,title:"إقامة صلاة "+name+(IQ>5?" بعد ٥ دقائق":""),body:"الإقامة "+fmt(t[p]+IQ/60)+" — استعدّ للصلاة",tag:"iq-"+p,url:"/#prayer"});}
    if(S.sunrise&&isFinite(t.sunrise))ev.push({t:at(t.sunrise)-15*60e3,title:"الشروق بعد ١٥ دقيقة",body:"أدرك صلاة الفجر قبل خروج وقتها — "+fmt(t.sunrise),tag:"sunrise",url:"/#prayer"});
    if(S.duha&&isFinite(t.sunrise)&&isFinite(t.dhuhr))ev.push({t:at((t.sunrise+t.dhuhr)/2),title:"صلاة الضحى",body:"صلاة الأوّابين، ولو ركعتين",tag:"duha",url:"/#prayer"});
    if(S.lastthird&&isFinite(t.maghrib)&&isFinite(t.fajr)){const ln=(t.fajr+24)-t.maghrib,h3=t.maghrib+ln*2/3;ev.push({t:at(h3),title:"الثلث الأخير من الليل",body:"ينزل ربنا إلى السماء الدنيا: هل من داعٍ فأستجيب له؟",tag:"third",url:"/"})}
    if(S.white&&isFinite(t.isha)){try{const hd=+new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{day:"numeric"}).format(new Date(base+36*3600e3)).replace(/\D/g,"");if(hd>=13&&hd<=15)ev.push({t:at(t.isha)+60*60e3,title:"غدًا من الأيام البيض",body:"صيام ثلاثة أيام من كل شهر كصيام الدهر — انوِ الصيام",tag:"white",url:"/"})}catch(e){}}
    if(S.morning&&isFinite(t.sunrise))ev.push({t:at(t.sunrise)-35*60e3,title:"أذكار الصباح",body:"ابدأ يومك بذكر الله",tag:"morning",url:"/morning"});
    if(S.evening&&isFinite(t.asr))ev.push({t:at(t.asr)+40*60e3,title:"أذكار المساء",body:"حصّن مساءك بأذكار المساء",tag:"evening",url:"/evening"});
    if(S.sleep&&isFinite(t.isha))ev.push({t:at(t.isha)+150*60e3,title:"أذكار النوم",body:"لا تنم قبل أذكار النوم",tag:"sleep",url:"/sleep"});
    if(S.kahf&&isFri)ev.push({t:base+(10-L.off)*3600e3,title:"سورة الكهف",body:"يوم الجمعة — نور ما بين الجمعتين",tag:"kahf",url:"/#mushaf"});
  }
  try{if(window.__khatmaEvents)ev.push(...window.__khatmaEvents(days))}catch(x){}
  try{if(window.__dhikrEvents)ev.push(...window.__dhikrEvents(days))}catch(x){}
  try{if(window.__hijriEvents)ev.push(...window.__hijriEvents(days))}catch(x){}
  try{if(window.__alarmEvents)ev.push(...window.__alarmEvents(days))}catch(x){}
  const out=ev.filter(e=>e.t>now+30e3).sort((a,b)=>a.t-b.t);
  if(out.length){const last=out[out.length-1].t;out.push({t:last+6*3600e3,title:"وِرد",body:"افتح وِرد لتحديث مواقيت التنبيهات",tag:"refresh",url:"/"})}
  return out.slice(0,380);
}
const sigNow=()=>JSON.stringify([S.pr,S.pre,S.morning,S.evening,S.kahf,S.sleep,typeof P!=="undefined"?[P.lat,P.lng,P.method,P.asr,P.tz]:0]);

async function getSub(create){
  /* التطبيق: الاشتراك محلي، من غير ما نستنى الـservice worker (ممكن ما يكونش جاهز من غير نت) */
  if(window.__WIRD_NATIVE&&window.__wirdNative&&__wirdNative.sub)return create||Notification.permission==="granted"?__wirdNative.sub:null;
  const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,j)=>setTimeout(()=>j(new Error("sw")),15000))]);let sub=await reg.pushManager.getSubscription();
  if(!sub&&create)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(KEY)});
  return sub;
}
async function sync(force){
  if(!S.on||!supported||Notification.permission!=="granted")return;
  const sig=sigNow();if(!force&&S.sig===sig&&Date.now()-S.last<12*3600e3)return;
  const sub=await getSub(true);if(!sub)return;
  const r=await fetch("/api/push/sync",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({sub:sub.toJSON(),events:buildEvents()})});
  if(r.ok){S.last=Date.now();S.sig=sig;save(S)}
  return r.ok;
}
async function enable(){
  if(!supported)throw new Error(isIOS&&!standalone?"ios":"unsupported");
  const perm=await Notification.requestPermission();
  if(perm!=="granted")throw new Error("denied");
  S.on=true;save(S);await sync(true);
}
async function disable(){
  S.on=false;save(S);
  try{const sub=await getSub(false);if(sub){await fetch("/api/push/remove",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({endpoint:sub.endpoint})});await sub.unsubscribe()}}catch(e){}
}
window.__wirdPush={sync,enable,disable,buildEvents,state:()=>S};

/* ---- الأذان داخل التطبيق ---- */
let audio=null,adhanBox=null;
let lockY=0;function lockScroll(){if(document.documentElement.classList.contains("adhan-open"))return;lockY=scrollY;const b=document.body.style;b.position="fixed";b.top=-lockY+"px";b.left="0";b.right="0";b.width="100%";document.documentElement.classList.add("adhan-open")}
function unlockScroll(){if(!document.documentElement.classList.contains("adhan-open"))return;const b=document.body.style;b.position=b.top=b.left=b.right=b.width="";document.documentElement.classList.remove("adhan-open");scrollTo(0,lockY)}
function stopAdhan(){if(audio){audio.pause();audio.currentTime=0}adhanBox&&adhanBox.remove();adhanBox=null}
function showAdhan(p,autoplay){
  stopAdhan();const fri=(()=>{try{return prayerDay(0).isFri}catch(e){return false}})();
  adhanBox=document.createElement("div");adhanBox.className="adhan-ov";adhanBox.setAttribute("role","dialog");adhanBox.setAttribute("aria-label","الأذان");
  adhanBox.innerHTML=`<div class="adhan-card"><p class="adhan-k">حان الآن وقت</p><h2>صلاة ${PN(p,fri)}</h2><p class="adhan-sub">${p==="fajr"?"الصلاة خير من النوم":"حيّ على الصلاة، حيّ على الفلاح"}</p><div class="adhan-act"><button type="button" class="btn btn-primary" data-ad="play">تشغيل الأذان</button><button type="button" class="btn btn-ghost" data-ad="x" aria-label="إغلاق">إغلاق</button></div><p class="adhan-dua">بعد الأذان: اللهم ربّ هذه الدعوة التامة، والصلاة القائمة، آتِ محمدًا الوسيلة والفضيلة، وابعثه مقامًا محمودًا الذي وعدته</p></div>`;
  document.body.appendChild(adhanBox);adhanBox.addEventListener("touchmove",e=>{if(!e.target.closest(".adhan-card"))e.preventDefault()},{passive:false});
  const pb=adhanBox.querySelector('[data-ad="play"]');
  const SND=(S.cfg&&S.cfg[p]&&S.cfg[p].sound)||S.sound;const src=(window.__adhanFor&&__adhanFor(p,SND))||(ADHANS[SND]||ADHANS.none).u;
  if(!src)pb.hidden=true;
  const play=()=>{if(!src)return;if(!audio)audio=new Audio();if(audio.src!==src)audio.src=src;audio.play().then(()=>{pb.textContent="إيقاف الأذان";pb.dataset.ad="stop"}).catch(()=>{pb.textContent="تشغيل الأذان";pb.dataset.ad="play"})};
  adhanBox.addEventListener("click",e=>{const b=e.target.closest("[data-ad]");if(!b)return;const a=b.dataset.ad;if(a==="x")stopAdhan();else if(a==="stop"){audio&&audio.pause();b.textContent="تشغيل الأذان";b.dataset.ad="play"}else play()});
  if(autoplay)play();
}
window.__wirdAdhan=showAdhan;
let lastFired="";
function tick(){
  if(!S.inapp||document.hidden)return;let d;try{d=prayerDay(0)}catch(e){return}
  const {t,L}=d;for(const p of PR){if(!S.pr[p])continue;const diff=(L.h-t[p])*60;const key=L.y+"-"+L.m+"-"+L.d+"-"+p;
    if(diff>=0&&diff<1.2&&lastFired!==key){lastFired=key;showAdhan(p,true);break}}
}
__wEvery(15,tick);
/* فتح من إشعار الأذان */
const qp=new URLSearchParams(location.search).get("adhan");
if(qp&&PR.includes(qp)){setTimeout(()=>showAdhan(qp,false),600);try{history.replaceState(history.state,"",location.pathname+location.hash)}catch(e){}}
navigator.serviceWorker&&navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.type==="adhan"&&PR.includes(e.data.p))showAdhan(e.data.p,false)});

/* ---- واجهة الإعدادات ---- */
const html=()=>`<section class="st-sec" id="st-adhan"><h2>الأذان</h2>
<div id="azReady"></div>
<div class="az-more" id="azMore">
<div class="st-row"><div class="st-l"><strong>الصوت الافتراضي</strong><small>يُشغَّل عند دخول الوقت والتطبيق مفتوح، أو عند فتح الإشعار</small></div><div class="st-c az-snd"><select id="azSound">${Object.entries(ADHANS).map(([k,v])=>`<option value="${k}" ${S.sound===k?"selected":""}>${v.n}</option>`).join("")}</select><button type="button" class="btn btn-ghost btn-sm" id="azPrev">استماع</button></div></div>
<div class="st-row"><div class="st-l"><strong>الأذان داخل التطبيق</strong></div><div class="st-c"><label class="az-chip"><input type="checkbox" data-o="inapp" ${S.inapp?"checked":""}><span>شاشة الأذان عند دخول الوقت</span></label></div></div>
<div class="st-row"><div class="st-l"><strong>تجربة</strong></div><div class="st-c"><button type="button" class="btn btn-ghost btn-sm" id="azTest">إرسال تنبيه تجريبي</button></div></div>
<p class="az-note">صوت الإشعار نفسه هو صوت تنبيهات جهازك؛ أما الأذان الكامل فيُشغَّل داخل وِرد. </p>
</div></section>`;
function paint(sec){
  /* الحالة والتفعيل والخطوات الناقصة كلها في بطاقة «جاهزية الأذان» (43-ready.js) — نفس قائمة معالج الإعداد */
  const rd=sec.querySelector("#azReady");if(rd&&window.__wirdReady&&!rd.dataset.rdyOn)__wirdReady.card(rd,{off:true});
  const ok=S.on&&supported&&Notification.permission==="granted";
  sec.querySelector("#azTest").disabled=!ok;
}
const repaint=()=>{const sec=document.getElementById("st-adhan");sec&&paint(sec)};
window.__wirdReady&&__wirdReady.on(repaint);
function inject(){
  const ov=document.querySelector(".st");if(!ov||document.getElementById("st-adhan"))return;/* ممكن يكون منقول لصفحته، فالفحص على الصفحة كلها */
  const body=ov.querySelector(".st-body");if(!body)return;
  body.insertAdjacentHTML("afterbegin",html());
  const tabs=ov.querySelector(".st-tabs");tabs&&tabs.insertAdjacentHTML("afterbegin",'<a href="#st-adhan">الأذان</a>');
  const sec=body.querySelector("#st-adhan");paint(sec);
  const changed=()=>{save(S);if(S.on)sync(true).catch(()=>{})};
  sec.addEventListener("change",e=>{const el=e.target;
    if(el.dataset.o){S[el.dataset.o]=el.checked?1:0;changed()}
    else if(el.id==="azSound"){S.sound=el.value;save(S)}});
  sec.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
    if(b.id==="azTest"){b.disabled=true;try{await sync(true);const sub=await getSub(false);const r=await fetch("/api/push/test",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({endpoint:sub&&sub.endpoint})}).then(r=>r.json());toast(r.ok?"أُرسل التنبيه — سيصلك خلال ثوانٍ":"تعذّر الإرسال")}catch(err){toast("تعذّر الإرسال")}b.disabled=false}
    if(b.id==="azPrev"){const k=(document.getElementById("azSound")||{}).value||S.sound,src=(ADHANS[k]||{}).u;if(!src){toast("اختر صوتًا أولًا");return}if(!window.__pv){const p=window.__pv=new Audio();p.preload="auto";p.addEventListener("playing",()=>{const x=document.getElementById("azPrev");if(x){x.textContent="إيقاف";x.disabled=false}});p.addEventListener("waiting",()=>{const x=document.getElementById("azPrev");if(x&&!p.paused)x.textContent="جارٍ التحميل…"});const rs=()=>{const x=document.getElementById("azPrev");if(x){x.textContent="استماع";x.disabled=false}};p.addEventListener("pause",rs);p.addEventListener("ended",rs);p.addEventListener("error",()=>{rs();toast("تعذّر التشغيل، تأكد من الاتصال بالإنترنت")})}const p=window.__pv;if(!p.paused&&p.dataset.k===k){p.pause();return}p.pause();p.dataset.k=k;p.src=src;b.textContent="جارٍ التحميل…";p.play().catch(e=>{if(e&&e.name!=="AbortError"){b.textContent="استماع";toast("تعذّر التشغيل")}})}
  });
}
new MutationObserver(()=>inject()).observe(document.body,{childList:true,subtree:false});
const o=window.__openSettings;if(o)window.__openSettings=function(){const r=o.apply(this,arguments);setTimeout(inject,0);return r};

/* مزامنة تلقائية عند الفتح وتغيّر المدينة/الطريقة */
const kick=()=>{sync(false).catch(()=>{})};
setTimeout(kick,4000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)kick()});
document.addEventListener("change",e=>{if(e.target&&/city|method|asr/i.test(e.target.id||""))setTimeout(()=>sync(true).catch(()=>{}),800)});
})();

(()=>{const R=document.documentElement;new MutationObserver(()=>{if(R.dataset.view!=="tasbih"){const b=document.getElementById("fullBtn");if(b&&b.getAttribute("aria-pressed")==="true")b.click()}}).observe(R,{attributes:true,attributeFilter:["data-view"]})})();

(()=>{"use strict";
const $=s=>document.querySelector(s);
const openAdhanSettings=()=>{window.__openSettingsPage&&__openSettingsPage("st-adhan")};
window.__openAdhanSettings=openAdhanSettings;
/* بطاقة «جاهزية الأذان» في تبويب المواقيت: تظهر بس لو الأذان متوقف أو فيه خطوة ناقصة */
const pc=$("#prayer .prayer-card");
if(pc&&!$("#prayer .rdy-card")&&window.__wirdReady){const c=document.createElement("div");pc.append(c);__wirdReady.card(c,{hideOk:true})}
/* زر "ذكّرني يوميًا" في الرئيسية يفتح التنبيهات الحديثة */
const rb=$("#remind .remind-open");
if(rb){rb.childNodes.forEach(n=>{if(n.nodeType===3&&/ذكّرني/.test(n.textContent))n.textContent=" تنبيهات الأذان والأذكار"});
 rb.addEventListener("click",e=>{e.stopImmediatePropagation();e.preventDefault();openAdhanSettings()},true);}
/* روابط داخلية (#library ...) على الكمبيوتر تفتح التبويب الصحيح */
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.closest(".nav5"))return;const id=a.getAttribute("href").slice(1);const t=id&&document.getElementById(id);const s=t&&t.closest("main>section[data-v]");if(s&&s.dataset.v!==document.documentElement.dataset.view&&window.__wirdGo){e.preventDefault();__wirdGo(s.dataset.v)}},true);
})();

(()=>{"use strict";
const $=s=>document.querySelector(s),ar=n=>String(n).replace(/\d/g,__ar);
const icon=n=>{try{return ic(n)}catch(e){return""}};
/* إزالة النسخة الاحتياطية و«عن المحتوى» من الرئيسية (موجودتان في الإعدادات/صفحة عن الموقع) */
const bk=$("#stats .backup");if(bk)bk.hidden=true;
document.querySelectorAll('main>section[data-v="home"] .note').forEach(n=>{const s=n.closest("main>section");if(s&&s.children.length<=2)s.classList.add("home-hide");else n.hidden=true});
const hero=$("main>section.hero");if(!hero||$("#homePlus"))return;
/* ---- الصلاة القادمة + اختصارات ---- */
const sec=document.createElement("section");sec.id="homePlus";sec.className="container section hp";sec.dataset.v="home";
sec.innerHTML=`<div class="hp-grid">
<button type="button" class="hp-prayer" data-hp="prayer"><span class="hp-k">الصلاة القادمة</span><strong id="hpName">—</strong><span class="hp-time" id="hpTime"></span><span class="hp-cd" id="hpCd"></span></button>
<div class="hp-tiles">
<button type="button" class="hp-tile" data-hp="mushaf"><span class="hp-ic">${icon("quran")}</span><strong>المصحف</strong><small id="hpPage">ابدأ القراءة</small></button>
<button type="button" class="hp-tile" data-hp="qibla"><span class="hp-ic">${icon("pin")}</span><strong>القبلة</strong><small>اتجاه الكعبة</small></button>
<button type="button" class="hp-tile" data-hp="tasbih"><span class="hp-ic">${icon("tasbih")}</span><strong>السبحة</strong><small>سبّح واستغفر</small></button>
<button type="button" class="hp-tile" data-hp="mine"><span class="hp-ic">${icon("mine")}</span><strong>وِردي</strong><small>أذكارك المحفوظة</small></button>
</div></div>`;
hero.after(sec);
const PN={fajr:"الفجر",sunrise:"الشروق",dhuhr:"الظهر",asr:"العصر",maghrib:"المغرب",isha:"العشاء"};
const fmtH=h=>{try{return fmtT(h)}catch(e){const m=Math.round(h*60)%1440;return ar(Math.floor(m/60)+":"+String(m%60).padStart(2,"0"))}};
function upd(){let d;try{d=prayerDay(0)}catch(e){return}const {t,L,isFri}=d;const order=["fajr","dhuhr","asr","maghrib","isha"];
 let k=order.find(p=>t[p]>L.h),tt,name;if(k){tt=t[k]-L.h;name=k==="dhuhr"&&isFri?"الجمعة":PN[k];$("#hpTime").textContent=fmtH(t[k])}
 else{const n=prayerDay(1);tt=24-L.h+n.t.fajr;name="الفجر";$("#hpTime").textContent=fmtH(n.t.fajr)}
 const m=Math.max(0,Math.round(tt*60));$("#hpName").textContent=name;$("#hpCd").textContent="بعد "+(m>=60?ar(Math.floor(m/60))+" س ":"")+ar(m%60)+" د";
 const p=parseInt(String(localStorage.getItem("wird-mushaf-page")||"").replace(/\D/g,""),10);$("#hpPage").textContent=p>1&&p<=604?"تابع من صفحة "+ar(p):"ابدأ القراءة";window.__khTile&&window.__khTile()}
upd();__wEvery(30,upd);document.addEventListener("visibilitychange",()=>{if(!document.hidden)upd()});
sec.addEventListener("click",e=>{const b=e.target.closest("[data-hp]");if(!b)return;const k=b.dataset.hp,go=window.__wirdGo||(()=>{});
 if(k==="prayer")go("prayer");else if(k==="tasbih")go("tasbih");
 else if(k==="mushaf"){const p=parseInt(String(localStorage.getItem("wird-mushaf-page")||"").replace(/\D/g,""),10);window.__openPage&&__openPage(p>=1&&p<=604?p:1)}
 else if(k==="qibla")window.__openQibla();
 else if(k==="mine"){go("library");setCategory("mine")}});
/* ---- آية اليوم ---- */
const AY=[[2,152,"البقرة"],[2,186,"البقرة"],[13,28,"الرعد"],[94,6,"الشرح"],[65,3,"الطلاق"],[3,139,"آل عمران"],[39,53,"الزمر"],[40,60,"غافر"],[33,41,"الأحزاب"],[2,153,"البقرة"],[9,51,"التوبة"],[12,87,"يوسف"],[20,25,"طه"],[21,87,"الأنبياء"],[3,8,"آل عمران"],[2,201,"البقرة"],[14,7,"إبراهيم"],[50,16,"ق"],[8,46,"الأنفال"],[29,69,"العنكبوت"],[30,21,"الروم"],[67,2,"الملك"],[16,128,"النحل"],[2,45,"البقرة"],[7,56,"الأعراف"],[93,5,"الضحى"],[42,19,"الشورى"]];
const day=Math.floor((Date.now()+3*3600e3)/864e5),[s,a,sn]=AY[day%AY.length];
const daily=$(".daily-card");const host=daily?daily.closest("main>section"):sec;
const ay=document.createElement("section");ay.className="container section ayah-day";ay.dataset.v="home";
ay.innerHTML=`<div class="dy-card"><div class="dy-head"><span class="dy-k">آية اليوم</span><span class="dy-ref">سورة ${sn} — الآية ${ar(a)}</span></div><p class="dy-text" id="ayText">…</p><p class="dy-tf" id="ayTf" hidden><b>التفسير الميسر: </b><span></span></p><div class="dy-act"><button type="button" class="btn btn-ghost btn-sm" data-ay="read">اقرأ السورة</button><button type="button" class="btn btn-ghost btn-sm" data-ay="copy">نسخ</button><button type="button" class="btn btn-ghost btn-sm" data-ay="share">مشاركة</button></div></div>`;
host.after(ay);
/* نص الآية من ملفات المصحف اللي جوّه الموقع، والتفسير مرة واحدة في اليوم ويتحفظ — عشان مليون مستخدم مايضربوش quran.com كل فتحة */
let txt="";const TK="wird-ayd-tf",tfKey=s+":"+a;
const showTf=t=>{if(!t)return;const e=$("#ayTf");e.querySelector("span").textContent=t;e.hidden=false};
fetch("/mushaf/"+s+".json").then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{txt=(j[a-1]||"").replace(/^۞\s*/,"");if(!txt)throw 0;$("#ayText").textContent="﴿"+txt+"﴾";
 let c=null;try{c=JSON.parse(localStorage.getItem(TK)||"null")}catch(e){}
 if(c&&c.k===tfKey){showTf(c.t);return}
 if(!navigator.onLine)return;
 fetch("https://api.quran.com/api/v4/tafsirs/16/by_ayah/"+tfKey).then(r=>r.ok?r.json():null).then(j=>{const t=((j&&j.tafsir&&j.tafsir.text)||"").replace(/<[^>]+>/g,"").trim();if(!t)return;try{localStorage.setItem(TK,JSON.stringify({k:tfKey,t:t}))}catch(e){}showTf(t)}).catch(()=>{})}).catch(()=>{ay.querySelector("#ayText").textContent="تعذّر تحميل آية اليوم.";ay.querySelector(".dy-act").hidden=true});
ay.addEventListener("click",e=>{const b=e.target.closest("[data-ay]");if(!b||!txt)return;const full="﴿"+txt+"﴾ ["+sn+": "+ar(a)+"]";
 if(b.dataset.ay==="read")window.__openSurahN&&__openSurahN(s);
 else if(b.dataset.ay==="copy"){try{copyText(full)}catch(x){navigator.clipboard&&navigator.clipboard.writeText(full);toast("تم النسخ")}}
 else if(navigator.share)navigator.share({text:full+"\n— من وِرد: "+location.origin}).catch(()=>{});else{try{copyText(full)}catch(x){}}});
})();

(()=>{"use strict";
const $=s=>document.querySelector(s),ar=n=>String(n).replace(/\d/g,__ar);
const fmt=h=>{let s;try{s=fmtT(h)}catch(e){const m=Math.round(h*60)%1440;s=ar(Math.floor(m/60)+":"+String(m%60).padStart(2,"0"))}return String(s).replace(/\s*[صم]\s*$/,"")};
const hijri=new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",{day:"numeric",month:"long",timeZone:"UTC"});
const greg=new Intl.DateTimeFormat("ar-EG",{weekday:"short",day:"numeric",month:"numeric",timeZone:"UTC"});
function open(){
 const rows=[];for(let k=0;k<30;k++){let d;try{d=prayerDay(k)}catch(e){break}const {t,L,isFri}=d,dt=new Date(Date.UTC(L.y,L.m-1,L.d));
  rows.push(`<tr class="${k===0?"today":""} ${isFri?"fri":""}"><th scope="row"><span>${greg.format(dt)}</span><small>${hijri.format(dt)}</small></th><td>${fmt(t.fajr)}</td><td>${fmt(t.sunrise)}</td><td>${fmt(t.dhuhr)}</td><td>${fmt(t.asr)}</td><td>${fmt(t.maghrib)}</td><td>${fmt(t.isha)}</td></tr>`)}
 const place=(typeof P!=="undefined"&&P.name)?P.name:"";
 const ov=document.createElement("div");ov.className="sheet mt-sheet";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","جدول مواقيت الشهر");
 ov.innerHTML=`<div class="mt-box"><header class="mt-head"><div><h2>مواقيت الصلاة — ٣٠ يومًا</h2><p>${place?"حسب توقيت "+place:""}</p></div><div class="mt-act"><button type="button" class="btn btn-ghost btn-sm" data-m="print">طباعة</button><button type="button" class="icon-btn" data-x aria-label="إغلاق">✕</button></div></header>
<div class="mt-scroll"><table class="mt"><thead><tr><th scope="col">اليوم</th><th scope="col">الفجر</th><th scope="col">الشروق</th><th scope="col">الظهر</th><th scope="col">العصر</th><th scope="col">المغرب</th><th scope="col">العشاء</th></tr></thead><tbody>${rows.join("")}</tbody></table></div></div>`;
 document.body.appendChild(ov);
 const close=()=>ov.remove();
 ov.addEventListener("click",e=>{if(e.target===ov||e.target.closest("[data-x]"))close();else if(e.target.closest('[data-m="print"]'))window.print()});
 addEventListener("keydown",function k(e){if(e.key==="Escape"){close();removeEventListener("keydown",k)}});
}
window.__openMonth=open;
})();
/*season-home*/;(function(){var s=document.getElementById("season"),k=document.getElementById("skyCard");if(!s||!k||s.hidden||!s.innerHTML)return;
 k.after(s);/* تحت كارت اليوم */s.classList.add("season-home","container");
 /* رمضان: الفانوس جنب الكلام */if(/رمضان/.test(s.textContent)&&!s.querySelector(".season-art")){var im=document.createElement("img");im.src="/art/wc-lantern.webp";im.alt="";im.className="season-art";s.insertBefore(im,s.firstChild)}
 var bs=s.querySelectorAll(".season-btn"),b=bs[0],fri=/الجمعة/.test(s.textContent);for(var i=1;i<bs.length;i++)bs[i].remove();
 /* الجمعة: كارت «سورة الكهف» موجود تحت، فالزرار هنا يتشال عشان ميتكررش */
 if(fri&&b)b.remove();
 else if(b)b.addEventListener("click",function(){var t=document.querySelector('.bottom-nav [data-tab="library"]');t&&t.click()},true)})();
/*last-third*/;(function(){/* بالليل: سطر صغير في كارت اليوم بموعد بداية الثلث الأخير من الليل (من المغرب للفجر) */
 var last="";function put(){var k=document.getElementById("skyCard");if(!k||typeof prayerDay!=="function")return;var c=k.querySelector(".sk-city");if(!c)return;
  var e=k.querySelector(".sk-third"),txt="";try{var n=new Date(),h=n.getHours()+n.getMinutes()/60,a=prayerDay(0).t,b=prayerDay(1).t,y=prayerDay(-1).t;
   /* الليلة الحالية: لو قبل الفجر فهي من مغرب امبارح، ولو بعد العشاء فهي لحد فجر بكرة */
   var mg=null,fj=null;if(h<a.fajr){mg=y.maghrib-24;fj=a.fajr}else if(h>=a.isha){mg=a.maghrib;fj=b.fajr+24}
   if(mg!==null){var st=fj-(fj-mg)/3;txt=h<a.fajr&&h>=st?"بدأ الثلث الأخير من الليل، وقت التهجد والدعاء":"الثلث الأخير من الليل يبدأ "+__t12(((st%24)+24)%24)}}catch(x){}
  if(txt===last)return;last=txt;if(!txt){e&&e.remove();return}
  if(!e){e=document.createElement("p");e.className="sk-occ sk-third";(k.querySelector(".sk-occ:not(.sk-third)")||c).insertAdjacentElement("afterend",e)}e.textContent=txt}
 __wEverySec(function(){if(!document.hidden)put()});setTimeout(put,0)})();


(()=>{"use strict";
const $=s=>document.querySelector(s),ar=n=>String(n).replace(/\d/g,__ar);
const KEY="wird-khatma",TOT=604;
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){return null}};
const save=k=>{try{k?localStorage.setItem(KEY,JSON.stringify(k)):localStorage.removeItem(KEY)}catch(e){}try{dispatchEvent(new Event("wird-khatma"))}catch(e){}};
const dayIdx=()=>{try{const L=prayerDay(0).L;return Math.floor(Date.UTC(L.y,L.m-1,L.d)/864e5)}catch(e){return Math.floor((Date.now()+3*3600e3)/864e5)}};
const curPage=()=>{const v=parseInt(String(localStorage.getItem("wird-mushaf-page")||"").replace(/\D/g,""),10);return v>=1&&v<=TOT?v:1};
function plan(k){const d=Math.max(0,dayIdx()-k.d0),span=TOT-k.sp+1;
 const endFor=i=>Math.min(TOT,k.sp-1+Math.ceil(span*(i+1)/k.days));
 const target=endFor(Math.min(d,k.days-1));const from=k.pos+1,to=Math.max(from,target);
 return {d,dayNo:Math.min(d+1,k.days),left:Math.max(0,k.days-d),target,from:Math.min(from,TOT),to:Math.min(to,TOT),pct:Math.round((k.pos-k.sp+1)/span*100),ahead:k.pos>=target,endFor,done:k.pos>=TOT}}
window.__khatmaEvents=days=>{const k=load();if(!k||k.pos>=TOT)return[];const out=[],p=plan(k);
 for(let i=0;i<days;i++){let d;try{d=prayerDay(i)}catch(e){break}const {t,L}=d,base=Date.UTC(L.y,L.m-1,L.d);const di=Math.floor(base/864e5)-k.d0;if(di<0||di>=k.days)continue;
  const prevEnd=di===0?k.sp-1:p.endFor(di-1),end=p.endFor(di),from=Math.max(prevEnd+1,i===0?k.pos+1:prevEnd+1);if(from>TOT||from>end)continue;
  out.push({t:Math.round(base+(t.fajr+0.75-L.off)*3600e3),title:"وِرد الختمة اليوم",body:"من صفحة "+ar(from)+" إلى "+ar(Math.max(from,end)),tag:"khatma",url:"/#mushaf"});
  if(t.isha)out.push({t:Math.round(base+(t.isha+0.5-L.off)*3600e3),title:"باقي من وِرد الختمة",body:"لم تُتم وِرد اليوم بعد: "+ar(end-from+1)+" صفحة، من صفحة "+ar(from)+" إلى "+ar(Math.max(from,end)),tag:"khatma-eve",url:"/#mushaf"})}
 return out};
const resync=()=>{try{window.__wirdPush&&__wirdPush.sync(true)}catch(e){}};
/* واجهة */
window.__khatma={load,plan,TOT};
if($("#khatma"))return;
/* كارت الختمة: بيتعرض في كارت المصحف في الرئيسية (33-mushaf-card.js)، وبيتفتح في صفحة لوحده من شريط الأجزاء في صفحة المصحف */
const box=document.createElement("div");box.id="khatma";box.className="kh";
window.__openKhatma=()=>{const home=box.parentNode;const pg=__wPage({title:"الختمة",sub:"وِرد يومي بالصفحات حتى تختم",cls:"kh-page",onClose:()=>{const q=$("#quranCard");(q||home)&&(q||home).appendChild(box)}});pg.body.appendChild(box);render()};
/* edit: تغيير مدة الختمة الحالية (من غير ما يضيع اللي قريته) */
let edit=false;
const dLbl=n=>ar(n)+" "+(n>=3&&n<=10?"أيام":"يومًا");
/* صفحة الختمة الكاملة: حلقة التقدّم، وِرد اليوم بالصفحات، والأجزاء الثلاثون (الستايل في css/21-mushaf-home.css) */
const JZ=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
const juzOf=pg=>{let j=1;JZ.forEach((x,i)=>{if(pg>=x)j=i+1});return j};
function full(k,p){const d=Math.min(p.d,k.days-1),prev=d===0?k.sp-1:p.endFor(d-1),end=p.endFor(d),tot=Math.max(1,end-prev),rd=Math.max(0,Math.min(tot,k.pos-prev)),cj=juzOf(Math.min(TOT,k.pos+1));
 const R=46,C=2*Math.PI*R,off=C*(1-Math.min(100,p.pct)/100);
 const leaves=tot<=40?Array.from({length:tot},(_,i)=>`<i class="${i<rd?"r":""}"></i>`).join(""):`<span class="mh-kx-bar"><i style="width:${Math.round(rd/tot*100)}%"></i></span>`;
 box.innerHTML=`<div class="mh-kx">
 <div class="mh-kx-hero"><div class="mh-kx-ring"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="${R}" class="t"/><circle cx="55" cy="55" r="${R}" class="v" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg><b>${ar(p.pct)}٪</b><small>من الختمة</small></div>
  <div class="mh-kx-st"><div><small>اليوم</small><b>${ar(p.dayNo)} من ${ar(k.days)}</b></div><div><small>وصلت إلى</small><b>صفحة ${ar(Math.max(1,k.pos))}</b></div><div><small>${p.left>0?"المتبقي":"المدة"}</small><b>${p.left>0?dLbl(p.left):"انتهت"}</b></div></div></div>
 <div class="mh-kx-today"><div class="mh-kx-th"><b>${p.ahead?"أنجزت وِرد اليوم ✓":"وِرد اليوم"}</b><span>صفحة ${ar(prev+1)} – ${ar(end)}</span></div>
  <div class="mh-kx-pages" aria-label="قرأت ${ar(rd)} من ${ar(tot)} صفحة">${leaves}</div>
  <small>${p.ahead?"أنت متقدّم على الخطة، بارك الله فيك":"قرأت "+ar(rd)+" من "+ar(tot)+" صفحة، والباقي "+ar(tot-rd)}</small>
  <button type="button" class="btn btn-primary mh-kx-go" data-k="read">${p.ahead?"واصل القراءة":"اقرأ وِرد اليوم"}</button></div>
 <div class="mh-kx-juz"><div class="mh-kx-th"><b>الأجزاء</b><span>الجزء ${ar(cj)}</span></div><div class="mh-kx-grid">${JZ.map((x,i)=>{const e=i<29?JZ[i+1]-1:TOT;return`<span class="${e<=k.pos?"d":i+1===cj?"c":""}">${ar(i+1)}</span>`}).join("")}</div></div>
 <div class="mh-kx-row">${p.ahead?"":`<button type="button" class="btn btn-ghost" data-k="mark">أتممت وِرد اليوم</button>`}<button type="button" class="btn btn-ghost" data-k="edit">تغيير المدة</button></div>
 <button type="button" class="mh-kx-stop" data-k="stop">إلغاء الختمة</button></div>`}
function render(){const k=load();
 if(!k||edit){const cur=edit&&k?k.days:30,from=edit&&k?k.pos+1:curPage();
  box.innerHTML=`<div class="kh-card kh-new"><div class="kh-top"><span class="kh-k">الختمة</span><strong>${edit?"غيّر مدة الختمة":"ابدأ ختمة جديدة"}</strong><small>${edit?"اختر المدة الجديدة، وسنقسّم الباقي من المصحف عليها.":"اختر مدة الختمة بالأيام، فنقسّم لك المصحف وِردًا يوميًا بالصفحات ونتابع تقدّمك أثناء القراءة."}</small></div>
 <div class="kh-opts" role="radiogroup" aria-label="مدة الختمة">${[3,7,10,15,20,30,40,60].map(n=>`<button type="button" role="radio" aria-checked="${n===cur}" data-days="${n}">${dLbl(n)}<small>${ar(Math.ceil((TOT-(edit?from:1)+1)/n))} ص/يوم</small></button>`).join("")}</div>
 <label class="kh-from kh-custom">مدة أخرى: <input type="number" id="khDays" min="1" max="365" inputmode="numeric" placeholder="${ar(cur)}"> يوم</label>
 <label class="kh-from"><input type="checkbox" id="khFromCur" ${edit?"checked":""}> ${edit?"أكمل من حيث وصلت في الختمة (صفحة "+ar(from)+")":"ابدأ من صفحتي الحالية ("+ar(from)+") بدل الفاتحة"}</label>
 <div class="kh-act"><button type="button" class="btn btn-primary" id="khStart">${edit?"احفظ المدة":"ابدأ الختمة"}</button>${edit?'<button type="button" class="btn btn-ghost" data-k="back">رجوع</button>':""}</div></div>`;return}
 const p=plan(k);
 if(p.done){box.innerHTML=`<div class="kh-card kh-done"><span class="kh-k">الختمة</span><strong>مبارك! أتممت ختم القرآن الكريم</strong><small>تقبّل الله منك. عدد ختماتك في وِرد: ${ar(k.count||1)}</small><div class="kh-act"><button type="button" class="btn btn-primary" data-k="new">ختمة جديدة</button></div></div>`;return}
 if(box.closest(".kh-page")){full(k,p);return}
 box.innerHTML=`<div class="kh-card"><div class="kh-row"><div><span class="kh-k">الختمة · اليوم ${ar(p.dayNo)} من ${ar(k.days)}</span><strong>${p.ahead?"أنجزت وِرد اليوم ✓":"وِرد اليوم: صفحة "+ar(p.from)+" – "+ar(p.to)}</strong><small>${p.ahead?"أنت متقدّم على الخطة، بارك الله فيك":"باقي "+ar(p.to-p.from+1)+" صفحة لإتمام وِرد اليوم"}</small></div><div class="kh-ring" style="--p:${p.pct}"><span>${ar(p.pct)}٪</span></div></div>
 <div class="kh-bar"><i style="width:${p.pct}%"></i></div>
 <div class="kh-meta"><span>وصلت إلى صفحة ${ar(k.pos)}</span><span>${p.left>0?"متبقٍ "+ar(p.left)+" يومًا":"انتهت المدة — أكمل بإذن الله"}</span></div>
 <div class="kh-act"><button type="button" class="btn btn-primary" data-k="read">${p.ahead?"واصل القراءة":"اقرأ وِرد اليوم"}</button>${p.ahead?"":`<button type="button" class="btn btn-ghost" data-k="mark">أتممت وِرد اليوم</button>`}<button type="button" class="btn btn-ghost" data-k="edit">غيّر المدة</button><button type="button" class="btn btn-ghost kh-x" data-k="stop" aria-label="إلغاء الختمة">إلغاء</button></div></div>`}
box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.days){box.querySelectorAll("[data-days]").forEach(x=>x.setAttribute("aria-checked",x===b));return}
 if(b.id==="khStart"){const sel=box.querySelector('[data-days][aria-checked="true"]'),cu=+String(box.querySelector("#khDays").value||"").replace(/[٠-٩]/g,__en);const days=cu>=1&&cu<=365?Math.round(cu):+(sel?sel.dataset.days:30);const fc=box.querySelector("#khFromCur").checked;const old=load();
  const sp=edit&&old?(fc?old.pos+1:1):(fc?curPage():1);const was=edit;edit=false;
  save({d0:dayIdx(),days,sp,pos:sp-1,count:(old&&old.count)||0});render();resync();toast((was?"تغيّرت المدة":"بدأت الختمة")+" — وِرد يومي "+ar(Math.ceil((TOT-sp+1)/days))+" صفحة");return}
 if(b.dataset.k==="edit"){edit=true;render();return}
 if(b.dataset.k==="back"){edit=false;render();return}
 const k=load();if(!k)return;const p=plan(k);
 if(b.dataset.k==="read"){window.__openPage&&__openPage(Math.min(TOT,k.pos+1))}
 else if(b.dataset.k==="mark"){k.pos=Math.max(k.pos,p.to);if(k.pos>=TOT)k.count=(k.count||0)+1;save(k);render();resync();toast("تقبّل الله")}
 else if(b.dataset.k==="stop"){(window.__wConfirm?__wConfirm:function(m){return Promise.resolve(confirm(m))})("إلغاء الختمة الحالية؟\nسيُحذف تقدّمك في هذه الختمة.",{ok:"إلغاء الختمة",cancel:"رجوع",danger:true}).then(y=>{if(y){save(null);render();resync()}})}
 else if(b.dataset.k==="new"){const c=k.count||1;save(null);render();const s=load();}});
/* تتبّع تلقائي: عند إغلاق صفحة المصحف نحدّث آخر صفحة مقروءة */
let wasOpen=false;
new MutationObserver(()=>{const mp=document.querySelector(".mp");const open=!!(mp&&!mp.hidden&&mp.getClientRects().length);
 if(wasOpen&&!open){const k=load();if(k&&k.pos<TOT){const pg=curPage();if(pg>k.pos&&pg<=k.pos+40){k.pos=pg;if(k.pos>=TOT)k.count=(k.count||0)+1;save(k);render();resync();if(k.pos>=plan(k).target)toast("أتممت وِرد الختمة اليوم")}}}
 wasOpen=open}).observe(document.body,{subtree:true,attributes:true,attributeFilter:["hidden","class","style"],childList:true});
render();document.addEventListener("visibilitychange",()=>{if(!document.hidden)render()});
__wOnView(()=>{if(document.documentElement.dataset.view==="mushaf")render()});
/* تتبّع حيّ: كل صفحة تالية مباشرةً تُحسب فور ظهورها */
let rsT;addEventListener("wird-mp-page",e=>{const k=load();if(!k||k.pos>=TOT)return;const pg=+e.detail;if(pg===k.pos+1){const before=k.pos>=plan(k).target;k.pos=pg;if(k.pos>=TOT)k.count=(k.count||0)+1;save(k);render();clearTimeout(rsT);rsT=setTimeout(resync,4000);if(!before&&k.pos>=plan(k).target)toast("أتممت وِرد الختمة اليوم، تقبّل الله")}});
/* بلاطة المصحف في الرئيسية */
const hp=$("#hpPage");const upd=window.__khTile=()=>{const k=load();if(hp&&k&&k.pos<TOT)hp.textContent="الختمة "+ar(plan(k).pct)+"٪"};upd();__wEvery(30,upd);
})();

(function(){
 if(!("serviceWorker" in navigator))return;
 window.__wirdUpd=function(){if(document.querySelector(".upd-bar"))return;const b=document.createElement("div");b.className="upd-bar";b.setAttribute("role","status");b.innerHTML='<span>يوجد تحديث جديد للتطبيق</span><button type="button" class="btn btn-sm">تحديث الآن</button><button type="button" class="upd-x" aria-label="لاحقًا">×</button>';b.querySelector(".btn").onclick=()=>location.reload();b.querySelector(".upd-x").onclick=()=>b.remove();document.body.appendChild(b)};
 const chk=()=>navigator.serviceWorker.getRegistration().then(r=>{if(!r)return;r.update().catch(()=>{});if(r.waiting&&navigator.serviceWorker.controller)r.waiting.postMessage&&r.waiting.postMessage("skip")}).catch(()=>{});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")chk()});
 window.addEventListener("focus",chk);__wEvery(1800,chk);setTimeout(chk,8000);
 /* حديث اليوم */
 const ar=__ar;
 const now=new Date(),doy=Math.floor((now-new Date(now.getFullYear(),0,0))/864e5),n=(doy%42)+1;
 const mk=()=>{const ay=document.querySelector(".ayah-day");if(!ay||document.querySelector(".hadith-day"))return!!ay;
  const h=document.createElement("section");h.className="container section ayah-day hadith-day";h.dataset.v="home";
  h.innerHTML='<div class="dy-card"><div class="dy-head"><span class="dy-k">حديث اليوم</span><span class="dy-ref">الأربعون النووية — الحديث '+ar(n)+'</span></div><p class="dy-text hd-text" id="hdText">…</p><div class="dy-act"><button type="button" class="btn btn-ghost btn-sm" data-hd="more" hidden>اقرأ كاملًا</button><button type="button" class="btn btn-ghost btn-sm" data-hd="copy">نسخ</button><button type="button" class="btn btn-ghost btn-sm" data-hd="share">مشاركة</button></div></div>';
  ay.after(h);let full="";const key="wird-hd-"+n;
  const show=t=>{full=t.replace(/<br\s*\/?>/gi,"\n").replace(/<[^>]+>/g,"").replace(/\n\s*(\[[^\]\n]*\]\s*[،,]?\s*)+$/,"").replace(/\n{2,}/g,"\n").trim();const el=h.querySelector("#hdText"),mb=h.querySelector('[data-hd="more"]');if(full.length>320){el.textContent=full.slice(0,300).replace(/\s\S*$/,"")+"…";mb.hidden=false}else el.textContent=full};
  let c=null;try{c=localStorage.getItem(key)}catch(e){}
  /* من ملف الأربعين النووية اللي جوّه الموقع — من غير أي خدمة خارجية */
  if(c)show(c);else fetch("/nawawi.json").then(r=>r.json()).then(L=>{const x=L.find(o=>o.n===n),t=x&&x.text||"";if(!t)throw 0;try{localStorage.setItem(key,t)}catch(e){}show(t)}).catch(()=>{h.hidden=true});
  h.addEventListener("click",e=>{const b=e.target.closest("[data-hd]");if(!b||!full)return;const msg=full+"\n[الأربعون النووية: "+ar(n)+"]";
   if(b.dataset.hd==="more"){h.querySelector("#hdText").textContent=full;b.hidden=true}
   else if(b.dataset.hd==="copy"){typeof copyText==="function"?copyText(msg):navigator.clipboard&&navigator.clipboard.writeText(msg);typeof toast==="function"&&toast("تم النسخ")}
   else{if(navigator.share)navigator.share({text:msg+"\n"+location.origin}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(msg);typeof toast==="function"&&toast("تم النسخ")}}});
  return true};
 if(!mk())__wWait(mk,()=>{})
})();

(function(){
 if(!("serviceWorker" in navigator))return;const ar=n=>__ar(String(n).replace(/\./g,"٫"));
 const ver=()=>caches.keys().then(k=>{const v=k.map(x=>(x.match(/^wird-v(\d+)$/)||[])[1]).filter(Boolean).map(Number);return v.length?Math.max(...v):0}).catch(()=>0);
 const ready=r=>new Promise(res=>{const w=r.installing||r.waiting;if(!w)return res(false);if(w.state==="installed"||w.state==="activated")return res(true);w.addEventListener("statechange",()=>{if(w.state==="installed"||w.state==="activated")res(true);if(w.state==="redundant")res(false)});setTimeout(()=>res(!!r.waiting),20000)});
 navigator.serviceWorker.getRegistration().then(r=>{if(r&&r.waiting&&navigator.serviceWorker.controller&&window.__wirdUpd)__wirdUpd()});
 const add=()=>{const ab=document.querySelector(".st .sh-hub");if(!ab||ab.querySelector(".st-upd"))return;
  /* «تحديث التطبيق» صف زي باقي صفوف الإعدادات (أيقونة + عنوان + حالة)، في آخر «البيانات والتطبيق» */
  const lists=[...ab.querySelectorAll(".sh-g")];const g=lists.find(x=>/البيانات/.test((x.querySelector("h2")||{}).textContent||""))||lists[lists.length-1];if(!g)return;
  const row=document.createElement("button");row.type="button";row.className="sh-row st-upd";row.id="updChk";
  row.innerHTML='<span class="nt-ic" style="--c:#3fa7d6"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg></span><span class="sh-tx"><b>تحديث التطبيق</b><small class="upd-s">اضغط للتحقق من وجود إصدار أحدث</small></span><span class="sh-ch upd-k" aria-hidden="true">‹</span>';
  g.querySelector(".sh-list").appendChild(row);
  const vp=ab.querySelector(".sh-ver");
  const VT=v=>"الإصدار "+ar((1+Math.floor(Math.max(0,v-131)/10))+"."+(Math.max(0,v-131)%10));
  ver().then(v=>{if(!v)return;const t=VT(v);if(vp)vp.textContent=t;document.querySelectorAll("#st-about .st-ver").forEach(x=>x.textContent=t)});
  /* الضغط بيتعامل معاه 17-perms-install (فحص الإصدار من الخادم) */};
 add();__wOnDom(add);
})();

(function(){
 const ar=__ar;let snd;
 const nm=s=>{try{const x=window.__MUSHAF_IDX&&__MUSHAF_IDX[s-1];return x?String(x[0]||x.n||"").replace(/^سُ?و?رَ?ةُ?\s*/,"").replace(/^سورة\s*/,""):""}catch(e){return""}};
 document.addEventListener("click",async e=>{const w=e.target.closest(".mp .mp-w");if(!w)return;const s=+w.dataset.s,a=+w.dataset.a;if(!s||!a)return;e.stopPropagation();
  const isEnd=w.classList.contains("mp-e");const pg=w.closest(".mp-page")||document;const same=[...pg.querySelectorAll('.mp-w[data-s="'+s+'"][data-a="'+a+'"]:not(.mp-e)')];const pos=isEnd?0:same.indexOf(w)+1;
  document.querySelectorAll(".mp-w.wd-on").forEach(x=>x.classList.remove("wd-on"));same.forEach(x=>x.classList.add("wd-on"));
  let sh=document.querySelector(".wd-sheet");if(!sh){sh=document.createElement("div");sh.className="wd-sheet";sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");document.body.appendChild(sh);
   sh.addEventListener("click",ev=>{if(ev.target===sh||ev.target.closest("[data-x]")){sh.hidden=true;document.querySelectorAll(".mp-w.wd-on").forEach(x=>x.classList.remove("wd-on"));snd&&snd.pause();return}
    const b=ev.target.closest("[data-wd]");if(!b)return;const k=b.dataset.wd;
    if(k==="w"||k==="a"){snd=snd||new Audio();snd.src=b.dataset.u;snd.play().catch(()=>typeof toast==="function"&&toast("تعذّر التشغيل"))}
    else if(k==="c"){const t=sh.dataset.copy;navigator.clipboard&&navigator.clipboard.writeText(t);typeof toast==="function"&&toast("تم النسخ")}})}
  sh.hidden=false;sh.innerHTML='<div class="wd-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button><div class="wd-load">جارٍ التحميل…</div></div>';
  try{const[vr,tf]=await (window.__qLocal?__qLocal(s,a):Promise.reject()).catch(()=>Promise.all([fetch("https://api.quran.com/api/v4/verses/by_key/"+s+":"+a+"?words=true&word_fields=text_uthmani&fields=text_uthmani").then(r=>r.json()),fetch("https://api.quran.com/api/v4/tafsirs/16/by_ayah/"+s+":"+a).then(r=>r.json())]));
   const v=vr.verse,ws=v.words.filter(x=>x.char_type_name==="word"),wd=pos?ws[pos-1]:null;const T=((tf.tafsir&&tf.tafsir.text)||"").replace(/<[^>]+>/g,"").trim();
   const ayah=v.text_uthmani||ws.map(x=>x.text_uthmani).join(" ");const ref=(nm(s)?"سورة "+nm(s)+" — ":"")+"الآية "+ar(a);sh.dataset.copy="﴿"+ayah+"﴾ ["+(nm(s)||ar(s))+": "+ar(a)+"]"+(T?"\nالتفسير الميسر: "+T:"");
   const esc=t=>String(t).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]);
   sh.querySelector(".wd-card").innerHTML='<button type="button" class="wd-x" data-x aria-label="إغلاق">×</button>'+
    (wd?'<div class="wd-word">'+esc(wd.text_uthmani)+'</div><div class="wd-meta">الكلمة '+ar(pos)+' من '+ar(ws.length)+' · '+esc(ref)+'</div>':'<div class="wd-meta">'+esc(ref)+'</div>')+
    '<p class="wd-ayah">﴿'+esc(ayah)+'﴾</p>'+(T?'<div class="wd-tf"><b>التفسير الميسر</b><p>'+esc(T)+'</p></div>':'')+
    '<div class="wd-act">'+(wd&&wd.audio_url?'<button type="button" class="btn btn-ghost btn-sm" data-wd="w" data-u="https://audio.qurancdn.com/'+esc(wd.audio_url)+'">نطق الكلمة</button>':'')+'<button type="button" class="btn btn-ghost btn-sm" data-wd="a" data-u="'+(window.__qariUrl?__qariUrl(v.id):"https://cdn.islamic.network/quran/audio/128/ar.alafasy/"+v.id+".mp3")+'">استماع للآية</button><button type="button" class="btn btn-ghost btn-sm" data-wd="c">نسخ</button></div>'}
  catch(x){sh.querySelector(".wd-load").textContent="تعذّر التحميل، تأكد من الاتصال بالإنترنت"}
 },true);
})();

;document.addEventListener("change",e=>{if(e.target&&e.target.id==="azSound"&&window.__pv)__pv.pause()});

(function(){const SITE="https://wird-azkar.pages.dev";const TAG="\n\n📿 تطبيق «وِرد» للأذكار والقرآن والأذان — مجاني وبدون إعلانات، ثبّته على شاشتك ليصلك الأذان:\n"+SITE+"/?i=1";
 const add=t=>{t=String(t||"");if(!t.trim()||t.includes("wird-azkar.pages.dev"))return t;t=t.replace(/\s*\n?https?:\/\/[^\s]*wird[^\s]*\s*$/,"").replace(/\s+$/,"");return t+TAG};
 if(navigator.share){const s=navigator.share.bind(navigator);navigator.share=d=>{d=Object.assign({},d||{});if(d.url&&!/wird-azkar\.pages\.dev/.test(d.url))d.url=SITE;if(!d.url&&!d.files)d.text=add(d.text||d.title||"");else if(d.text&&!d.files){d.text=add(d.text);delete d.url}return s(d)}}
 if(navigator.clipboard&&navigator.clipboard.writeText){const w=navigator.clipboard.writeText.bind(navigator.clipboard);navigator.clipboard.writeText=t=>w(String(t||"").length>15?add(t):t)}
 if(typeof window.copyText==="function"){const ct=window.copyText;window.copyText=function(t,...r){return ct.call(this,String(t||"").length>15?add(t):t,...r)}}
})();

(function(){
 const ar=__ar;const T=m=>typeof toast==="function"&&toast(m);
 const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
 /* ===== القرّاء ===== */
 const QARI={"ar.alafasy":["مشاري العفاسي",128],"ar.husary":["محمود خليل الحصري",128],"ar.husarymujawwad":["الحصري (مجوّد)",128],"ar.minshawi":["محمد صديق المنشاوي",128],"ar.minshawimujawwad":["المنشاوي (مجوّد)",64],"ar.abdulbasitmurattal":["عبد الباسط عبد الصمد",64],"ar.abdurrahmaansudais":["عبد الرحمن السديس",64],"ar.saoodshuraym":["سعود الشريم",64],"ar.mahermuaiqly":["ماهر المعيقلي",128],"ar.hudhaify":["علي الحذيفي",128],"ar.muhammadayyoub":["محمد أيوب",128],"ar.shaatree":["أبو بكر الشاطري",128],"ar.ahmedajamy":["أحمد العجمي",128]};
 const qk=()=>{const k=ls("wird-qari");return QARI[k]?k:"ar.alafasy"};window.__QARI=QARI;window.__qk=qk;
 window.__qariUrl=id=>{const k=qk();return "https://cdn.islamic.network/quran/audio/"+QARI[k][1]+"/"+k+"/"+id+".mp3"};
 /* ===== مشاركة كصورة ===== */
 /* مشاركة كصورة: ورقة كريمي بإطار دهبي، ورسمة مائية بتتغيّر مع الوقت (شروق/غروب/ليل/سجادة)، والنص بخط المصحف */
 const ART=()=>{let k="prayer";try{k=timeCategory()}catch(e){}return "/art/"+({morning:"wc-sunrise",evening:"wc-sunset",sleep:"wc-night"}[k]||"wc-rug")+".webp"};
 const img=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
 window.__shareImg=async(text,ref)=>{try{if(document.fonts&&document.fonts.load)await Promise.all([document.fonts.load("40px Amiri"),document.fonts.load("40px WirdNast")]).catch(()=>{});const W=1080,H=1350,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
  const INK="#123f30",GOLD="#b08a3e",PAPER="#f6f1e6";
  x.fillStyle=PAPER;x.fillRect(0,0,W,H);
  const vg=x.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,H*.75);vg.addColorStop(0,"rgba(255,255,255,0)");vg.addColorStop(1,"rgba(176,138,62,.10)");x.fillStyle=vg;x.fillRect(0,0,W,H);
  x.strokeStyle="rgba(176,138,62,.75)";x.lineWidth=3;x.strokeRect(50,50,W-100,H-100);x.strokeStyle="rgba(176,138,62,.35)";x.lineWidth=1.5;x.strokeRect(66,66,W-132,H-132);
  const art=await img(ART());let top=150;
  if(art){const aw=360,ah=Math.round(aw*art.height/art.width);x.drawImage(art,(W-aw)/2,96,aw,ah);top=96+ah+20}
  else{x.direction="rtl";x.textAlign="center";x.fillStyle=GOLD;x.font="56px WirdNast, Amiri, serif";x.fillText("وِرد",W/2,170);top=210}
  x.direction="rtl";x.textAlign="center";
  let fs=text.length>420?38:text.length>250?44:text.length>120?52:60;const wrap=(t,f)=>{x.font=f;const words=t.split(/\s+/),lines=[];let l="";for(const w of words){const tt=l?l+" "+w:w;if(x.measureText(tt).width>W-220&&l){lines.push(l);l=w}else l=tt}l&&lines.push(l);return lines};
  const bottom=H-250;let lines,lh;for(;;){const f="500 "+fs+"px Amiri, 'Noto Naskh Arabic', serif";lines=[];text.split("\n").forEach(p=>lines.push(...wrap(p,f)));lh=fs*1.75;if(lines.length*lh<bottom-top||fs<=26)break;fs-=3}
  x.font="500 "+fs+"px Amiri, 'Noto Naskh Arabic', serif";x.fillStyle=INK;let y=top+(bottom-top-lines.length*lh)/2+fs*.8;lines.forEach(l=>{x.fillText(l,W/2,y);y+=lh});
  if(ref){x.font="500 34px Amiri, serif";x.fillStyle=GOLD;x.fillText(ref,W/2,H-200)}
  x.fillStyle=INK;x.font="44px WirdNast, Amiri, serif";x.fillText("وِرد",W/2,H-128);
  x.font="500 24px system-ui, sans-serif";x.fillStyle="rgba(18,63,48,.6)";x.direction="ltr";x.fillText("wird-azkar.pages.dev",W/2,H-90);
  const blob=await new Promise(r=>cv.toBlob(r,"image/png"));window.__lastShareBlob=blob;const file=new File([blob],"wird.png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[file]}))await navigator.share({files:[file],text:"من تطبيق وِرد — ثبّته من هنا: https://wird-azkar.pages.dev/?i=1"}).catch(()=>{});
  else{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="wird.png";a.click();T("تم حفظ الصورة")}}catch(e){T("تعذّر إنشاء الصورة")}};
 const addImgBtn=()=>{[["#ayText",".ayah-day:not(.hadith-day)"],["#hdText",".hadith-day"]].forEach(([tx,sec])=>{const s=document.querySelector(sec);if(!s||s.querySelector(".img-sh"))return;const act=s.querySelector(".dy-act");if(!act)return;const b=document.createElement("button");b.type="button";b.className="btn btn-ghost btn-sm img-sh";b.textContent="شارك كصورة";b.onclick=()=>{const t=(s.querySelector(tx)||{}).textContent||"";const ref=(s.querySelector(".dy-ref")||{}).textContent||"";if(t.length>3)__shareImg(t.trim(),ref)};act.appendChild(b)});
  const wd=document.querySelector(".wd-sheet:not([hidden]) .wd-act");if(wd&&!wd.querySelector(".img-sh")){const b=document.createElement("button");b.type="button";b.className="btn btn-ghost btn-sm img-sh";b.textContent="شارك كصورة";b.onclick=()=>{const c=wd.closest(".wd-card");__shareImg((c.querySelector(".wd-ayah")||{}).textContent||"",(c.querySelector(".wd-meta")||{}).textContent.replace(/^.*·\s*/,""))};wd.appendChild(b)}
  const fc=document.querySelector("#focus:not([hidden])");if(fc&&!fc.querySelector(".img-sh")){const tx=fc.querySelector(".f-text,.focus-text,.dh-text,[class*=text]");const host=fc.querySelector(".f-actions,.focus-actions,.f-tools,footer")||null;if(tx&&host){const b=document.createElement("button");b.type="button";b.className="btn btn-ghost btn-sm img-sh";b.textContent="مشاركة كصورة";b.onclick=()=>__shareImg(tx.textContent.trim(),"");host.appendChild(b)}}};
 /* ===== الإعدادات ===== */
 const addSet=()=>{const st=document.querySelector(".st");if(!st)return;
  const look=st.querySelector("#st-look");if(look&&!document.getElementById("st-qari")){const sec=document.createElement("section");sec.className="st-sec";sec.id="st-qari";sec.innerHTML='<h2>القارئ</h2><div class="st-row"><div class="st-l"><strong>صوت التلاوة في المصحف</strong><small>يُستخدم عند الضغط على «استماع»</small></div><div class="st-c"><select id="qariSel">'+Object.entries(QARI).map(([k,v])=>'<option value="'+k+'"'+(k===qk()?" selected":"")+'>'+v[0]+'</option>').join("")+'</select></div></div>';look.after(sec);
   sec.insertAdjacentHTML("beforeend",'<div class="st-row"><div class="st-l"><strong>تقليب صفحات المصحف</strong><small>اتجاه السحب للانتقال للصفحة التالية</small></div><div class="st-c"><select id="swipeSel"><option value="rtl">كالمصحف الورقي: اسحب لليمين →</option><option value="ltr">اسحب لليسار ←</option></select></div></div>');{const sw=sec.querySelector("#swipeSel");try{sw.value=localStorage.getItem("wird-swipe")==="ltr"?"ltr":"rtl"}catch(e){}sw.onchange=e=>{try{localStorage.setItem("wird-swipe",e.target.value)}catch(x){}T("تم حفظ اتجاه التقليب")}}
   sec.querySelector("#qariSel").onchange=e=>{ls("wird-qari",e.target.value);T("القارئ: "+QARI[e.target.value][0])}}};
 const tick=()=>{addSet();addImgBtn()};tick();__wOnDom(()=>{clearTimeout(tick.t);tick.t=setTimeout(tick,120)});
})();

(function(){
 const T=m=>typeof toast==="function"&&toast(m);const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
 const sa=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 const sheet=(html)=>{const s=document.createElement("div");s.className="wd-sheet pm-sheet";s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");s.innerHTML='<div class="wd-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button>'+html+'</div>';s.addEventListener("click",e=>{if(e.target===s||e.target.closest("[data-x]"))s.remove()});document.body.appendChild(s);return s};
 window.addEventListener("appinstalled",()=>ls("wird-installed","1"));
 /* ===== دعوة التثبيت (آيفون وأندرويد) ===== */
 if(sa)return;let bip=null;window.addEventListener("beforeinstallprompt",e=>{bip=e});
 const snooze=+(ls("wird-inst-snz")||0);const visits=(+(ls("wird-visits")||0))+1;ls("wird-visits",String(visits));
 const iosGuide=()=>{sheet('<div class="wd-word" style="font-size:1.5rem">ثبّت وِرد على الآيفون</div><ol class="pm-ol"><li>اضغط زر <b>المشاركة</b> <svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg> في أسفل سفاري.</li><li>اختر <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>اضغط <b>«إضافة»</b>، ثم افتح وِرد من أيقونته.</li></ol><p class="wd-meta">بعد التثبيت ستعمل الإشعارات وتنبيه الأذان، ويفتح كتطبيق مستقل.</p>'+(/crios|fxios|edgios/i.test(navigator.userAgent)?'<p class="wd-meta" style="color:var(--gold)">ملاحظة: افتح الموقع من متصفح سفاري أولًا.</p>':'')+'<div style="text-align:center;margin-top:1rem"><button type="button" class="btn" data-x>فهمت</button></div>')};
 window.__wirdInstall=async()=>{if(bip){bip.prompt();const r=await bip.userChoice.catch(()=>({}));bip=null;document.querySelector(".inst-bar")&&document.querySelector(".inst-bar").remove();if(r&&r.outcome==="accepted")T("جارٍ التثبيت…")}else if(ios)iosGuide();else sheet('<div class="wd-word" style="font-size:1.4rem">ثبّت وِرد</div><p class="wd-meta">من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p><div style="text-align:center;margin-top:1rem"><button type="button" class="btn" data-x>فهمت</button></div>')};
 const bar=()=>{if(document.querySelector(".inst-bar")||document.querySelector(".upd-bar"))return;const b=document.createElement("div");b.className="upd-bar inst-bar";b.innerHTML='<img src="/icon-192.png" alt="" width="36" height="36" style="border-radius:9px"><span>ثبّت وِرد على شاشتك ليصلك تنبيه الأذان والأذكار</span><button type="button" class="btn btn-sm">تثبيت</button><button type="button" class="upd-x" aria-label="لاحقًا">×</button>';b.querySelector(".btn").onclick=()=>{b.remove();__wirdInstall()};b.querySelector(".upd-x").onclick=()=>{b.remove();ls("wird-inst-snz",String(Date.now()+7*864e5))};document.body.appendChild(b)};
 if(Date.now()>snooze&&(visits>=2||ios))setTimeout(()=>{if(ios||bip)bar()},ios?12000:6000);
 document.addEventListener("click",e=>{const ib=e.target.closest("#installBtn");if(ib&&ios&&!bip){e.stopImmediatePropagation();e.preventDefault();iosGuide()}},true);
})();

(function(){
 /* جوه تطبيق الأندرويد الملفات جوه الـAPK: التحديث هناك في 46-app-update.js */
 if(!("serviceWorker" in navigator)||(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()))return;const T=m=>typeof toast==="function"&&toast(m);const ar=n=>__ar(String(n).replace(/\./g,"٫"));const lbl=v=>ar((1+Math.floor(Math.max(0,v-131)/10))+"."+(Math.max(0,v-131)%10)).replace("٢٫١٠","٣٫٠");
 const localV=()=>caches.keys().then(k=>Math.max(0,...k.map(x=>+((x.match(/^wird-v(\d+)$/)||[])[1]||0)))).catch(()=>0);
 const serverV=()=>fetch("/sw.js?_="+Date.now(),{cache:"no-store"}).then(r=>r.text()).then(t=>+((t.match(/wird-v(\d+)/)||[])[1]||0)).catch(()=>0);
 const hard=async()=>{T("جارٍ تنزيل التحديث…");try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()));const ks=await caches.keys();await Promise.all(ks.filter(k=>!/mushaf/.test(k)).map(k=>caches.delete(k)))}catch(e){}const u=new URL(location.href);u.searchParams.set("u",Date.now());location.replace(u.href)};
 window.__wirdHardUpdate=hard;
 const banner=()=>{if(document.querySelector(".upd-bar:not(.inst-bar)"))return;const b=document.createElement("div");b.className="upd-bar";b.setAttribute("role","status");b.innerHTML='<span>يوجد تحديث جديد للتطبيق</span><button type="button" class="btn btn-sm">تحديث الآن</button><button type="button" class="upd-x" aria-label="لاحقًا">×</button>';b.querySelector(".btn").onclick=hard;b.querySelector(".upd-x").onclick=()=>b.remove();document.querySelector(".inst-bar")&&document.querySelector(".inst-bar").remove();document.body.appendChild(b)};
 window.__wirdUpd=banner;
 let busy=0;const check=async()=>{if(busy)return;busy=1;try{const[s,l]=await Promise.all([serverV(),localV()]);if(s&&l&&s>l)banner()}finally{busy=0}};
 /* نظّف رابط ?u= بعد التحديث */
 try{const u=new URL(location.href);if(u.searchParams.has("u")){u.searchParams.delete("u");history.replaceState(history.state,"",u.pathname+u.search+u.hash);setTimeout(()=>T("تم تحديث التطبيق"),1200)}}catch(e){}
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")check()});setTimeout(check,4000);__wEvery(1200,check);
 /* فحص من القائمة الجانبية: بيفحص في مكانه ويقول النتيجة، من غير ما يفتح صفحة */
 window.__wirdCheck=async()=>{T("جارٍ التحقق من التحديث…");const[sv,lv]=await Promise.all([serverV(),localV()]);
  if(!sv){T("تعذّر التحقق، تأكد من الاتصال بالإنترنت");return}
  if(sv>lv||!lv){banner();T("فيه إصدار جديد ("+lbl(sv)+")")}else T("أنت على أحدث إصدار ("+lbl(lv)+")")};
 /* زر الإعدادات: فحص حقيقي من الخادم */
 document.addEventListener("click",async e=>{const b=e.target.closest("#updChk");if(!b)return;e.stopImmediatePropagation();e.preventDefault();const s=b.closest(".st-upd")&&b.closest(".st-upd").querySelector(".upd-s");b.disabled=true;b.classList.add("is-busy");s&&(s.textContent="جارٍ التحقق…");
  const[sv,lv]=await Promise.all([serverV(),localV()]);b.disabled=false;b.classList.remove("is-busy");
  if(!sv){s&&(s.textContent="تعذّر التحقق، تأكد من الاتصال بالإنترنت");return}
  if(sv>lv||!lv){s&&(s.textContent="فيه إصدار جديد ("+lbl(sv)+")، اضغط للتحديث");const k=b.querySelector(".upd-k");if(k){k.textContent="حدّث";b.classList.add("is-ready")}else b.textContent="تحديث الآن";b.onclick=null;b.addEventListener("click",ev=>{ev.stopImmediatePropagation();hard()},{once:true,capture:true});banner()}
  else{s&&(s.textContent="أنت على أحدث إصدار ("+lbl(lv)+")");T("التطبيق محدّث لآخر إصدار")}},true);
})();(function(){
 const T=m=>typeof toast==="function"&&toast(m);const ar=__ar;
 const J=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
 const esc=t=>String(t).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]);
 const PG={"hj-sheet":"تقويم أم القرى وأيامه المميزة","nm-sheet":"تسعة وتسعون اسمًا ومعانيها","bm-sheet":"الآيات التي حفظتها من المصحف"};
 /* المحتوى اللي بيتقري بيفتح صفحة كاملة بنفس شكل باقي الصفحات؛ البحث يفضل لوحة سريعة */
 const open=(cls,html)=>{if(PG[cls]&&window.__wPage){document.querySelectorAll(".wp-page."+cls).forEach(x=>x.remove());
   const m=html.match(/^<div class="tl-h">([^<]*)<\/div>/);const title=m?m[1]:"";const body=m?html.slice(m[0].length):html;let s=null;
   const pg=__wPage({title:title,sub:PG[cls],cls:"tl-pg "+cls,html:'<div class="tl-pg-b">'+body+'</div>',onClose:()=>{s&&s.dispatchEvent(new Event("tlclose"))}});s=pg.el;return s}
  document.querySelectorAll(".wd-sheet."+cls).forEach(x=>x.remove());const s=document.createElement("div");s.className="wd-sheet tl-sheet "+cls;s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");s.innerHTML='<div class="wd-card tl-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button>'+html+'</div>';s.addEventListener("click",e=>{if(e.target===s||e.target.closest("[data-x]")){s.hidden=true;s.dispatchEvent(new Event("tlclose"));setTimeout(()=>s.remove(),50)}});document.body.appendChild(s);return s};
 /* ===== هجري ===== */
 const HF=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{day:"numeric",month:"numeric",year:"numeric"});
 const hj=d=>{const p={};HF.formatToParts(d).forEach(x=>p[x.type]=x.value);return{d:+p.day,m:+p.month,y:parseInt(p.year)}};
 const HM=["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
 const OCC={"1-1":"رأس السنة الهجرية","1-9":"تاسوعاء — يُستحب صيامه","1-10":"عاشوراء — صيامه يكفّر السنة الماضية","9-1":"أول رمضان","10-1":"عيد الفطر","12-1":"أول العشر من ذي الحجة","12-9":"يوم عرفة — صيامه يكفّر سنتين","12-10":"عيد الأضحى","12-11":"أيام التشريق","12-12":"أيام التشريق","12-13":"أيام التشريق"};
 const fastNote=(h,wd)=>{const o=OCC[h.m+"-"+h.d];if(o)return o;if(h.m===9)return"رمضان";if([13,14,15].includes(h.d)&&!(h.m===12&&h.d===13))return"من الأيام البيض — يُستحب صيامها";if(wd===1)return"الإثنين — يُستحب صيامه";if(wd===4)return"الخميس — يُستحب صيامه";return""};
 const HS=()=>Object.assign({on:false,mt:1,white:1,big:1},J("wird-hijri")||{});
 window.__hijriEvents=days=>{const s=HS();if(!s.on)return[];const out=[],now=new Date();for(let i=0;i<(days||3)+1;i++){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i+1,12),h=hj(d),wd=d.getDay(),o=OCC[h.m+"-"+h.d];let msg="";
  if(s.big&&o&&/صيام/.test(o))msg="غدًا "+o.split(" — ")[0]+"، "+o.split(" — ")[1];else if(s.white&&[13,14,15].includes(h.d)&&h.m!==9&&!(h.m===12&&h.d===13))msg="غدًا من الأيام البيض، يُستحب صيامها";else if(s.mt&&(wd===1||wd===4)&&h.m!==9)msg="غدًا "+(wd===1?"الإثنين":"الخميس")+"، يُستحب صيامه";
  if(msg)out.push({t:new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,20,30).getTime(),title:"تذكير بالصيام",body:msg,tag:"fast-"+i,url:"/"})}return out};
 const hijriSheet=()=>{let off=0;const s=open("hj-sheet",'<div class="tl-h">التقويم الهجري</div><div class="hj-today"></div><div class="hj-nav"><button type="button" class="btn btn-ghost btn-sm" data-h="p">الشهر السابق</button><b class="hj-title"></b><button type="button" class="btn btn-ghost btn-sm" data-h="n">الشهر التالي</button></div><div class="hj-grid"></div><div class="hj-list"></div><div class="tl-sub">تذكير بالصيام <small>(إشعار مساء اليوم السابق)</small></div><div class="hj-opts"></div><p class="wd-meta">التاريخ حسب تقويم أم القرى، وقد يختلف يومًا حسب رؤية الهلال في بلدك.</p>');
  const today=new Date();today.setHours(12,0,0,0);const th=hj(today);
  s.querySelector(".hj-today").innerHTML='<div class="hj-big">'+ar(th.d)+' '+HM[th.m-1]+' '+ar(th.y)+' هـ</div><div class="wd-meta">'+today.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+'</div>'+(fastNote(th,today.getDay())?'<div class="hj-note">'+fastNote(th,today.getDay())+'</div>':'');
  const draw=()=>{let d=new Date(today);let h=hj(d);d.setDate(d.getDate()-(h.d-1));let k=0;while(k<off){d.setDate(d.getDate()+30);h=hj(d);d.setDate(d.getDate()-(h.d-1));k++}while(k>off){d.setDate(d.getDate()-1);h=hj(d);d.setDate(d.getDate()-(h.d-1));k--}
   const m0=hj(d);s.querySelector(".hj-title").textContent=HM[m0.m-1]+" "+ar(m0.y);let g='';["أحد","إثنين","ثلاثاء","أربعاء","خميس","جمعة","سبت"].forEach(w=>g+='<span class="hj-w">'+w+'</span>');for(let i=0;i<d.getDay();i++)g+='<span></span>';const items=[];
   for(let x=new Date(d);;x.setDate(x.getDate()+1)){const h=hj(x);if(h.m!==m0.m)break;const n=fastNote(h,x.getDay()),o=OCC[h.m+"-"+h.d];const isT=x.toDateString()===today.toDateString();g+='<span class="hj-d'+(isT?" on":"")+(o?" occ":/البيض/.test(n)?" wh":"")+'" title="'+esc(n)+'"><b>'+ar(h.d)+'</b><small>'+ar(x.getDate())+'</small></span>';if(o)items.push('<li><b>'+ar(h.d)+' '+HM[h.m-1]+'</b> ('+x.toLocaleDateString("ar-EG",{day:"numeric",month:"short"})+'): '+o+'</li>')}
   s.querySelector(".hj-grid").innerHTML=g;s.querySelector(".hj-list").innerHTML=items.length?'<ul>'+items.join("")+'</ul>':'<p class="wd-meta">صيام الأيام البيض: ١٣ و١٤ و١٥ من الشهر.</p>'};
  const opts=()=>{const o=HS();s.querySelector(".hj-opts").innerHTML=[["on","تفعيل تذكير الصيام"],["mt","الإثنين والخميس"],["white","الأيام البيض"],["big","عرفة وعاشوراء وتاسوعاء"]].map(([k,l])=>'<label class="pm-row"><span>'+l+'</span><span class="st-sw"><input type="checkbox" data-o="'+k+'"'+(o[k]?" checked":"")+'><span></span></span></label>').join("")};
  draw();opts();s.addEventListener("click",e=>{const b=e.target.closest("[data-h]");if(b){off+=b.dataset.h==="n"?1:-1;draw()}});
  s.addEventListener("change",e=>{const k=e.target.dataset.o;if(!k)return;const o=HS();o[k]=e.target.checked?1:0;if(k==="on")o.on=e.target.checked;J("wird-hijri",o);try{__wirdPush.sync()}catch(x){}if(k==="on"&&o.on){const p=window.__wirdPush&&__wirdPush.state&&__wirdPush.state();T(p&&!p.on?"فعّل الإشعارات أولًا من الإعدادات":"تم تفعيل تذكير الصيام")}})};
 /* ===== الأدعية ===== */
 
 
 window.__openHijri=hijriSheet;
 /* ===== بطاقة الأدوات في الرئيسية ===== */
 const mk=()=>{const after=document.querySelector(".hadith-day")||document.querySelector(".ayah-day");if(!after||document.querySelector(".tools-day"))return!!after;const h=hj(new Date());const sec=document.createElement("section");sec.className="container section tools-day";sec.dataset.v="home";
  sec.innerHTML='<div class="tl-grid"><button type="button" class="tl-tile" data-t="h"><span class="tl-ic">🌙</span><b>التقويم الهجري</b><small>'+ar(h.d)+' '+HM[h.m-1]+'</small></button><button type="button" class="tl-tile" data-t="q"><span class="tl-ic">🧭</span><b>اتجاه القبلة</b><small>بالبوصلة</small></button><button type="button" class="tl-tile" data-t="d"><span class="tl-ic">🤲</span><b>الأدعية</b><small>من القرآن والسنة</small></button></div>';
  after.after(sec);sec.addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b)return;({h:hijriSheet,q:()=>window.__openQibla(),d:()=>window.__openDuas()})[b.dataset.t]()});return true};
 if(!mk())__wWait(mk,()=>{})
})();
(function(){
 const T=m=>typeof toast==="function"&&toast(m);const esc=t=>String(t).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]);
 const PG={"hj-sheet":"تقويم أم القرى وأيامه المميزة","nm-sheet":"تسعة وتسعون اسمًا ومعانيها","bm-sheet":"الآيات التي حفظتها من المصحف"};
 /* المحتوى اللي بيتقري بيفتح صفحة كاملة بنفس شكل باقي الصفحات؛ البحث يفضل لوحة سريعة */
 const open=(cls,html)=>{if(PG[cls]&&window.__wPage){document.querySelectorAll(".wp-page."+cls).forEach(x=>x.remove());
   const m=html.match(/^<div class="tl-h">([^<]*)<\/div>/);const title=m?m[1]:"";const body=m?html.slice(m[0].length):html;let s=null;
   const pg=__wPage({title:title,sub:PG[cls],cls:"tl-pg "+cls,html:'<div class="tl-pg-b">'+body+'</div>',onClose:()=>{s&&s.dispatchEvent(new Event("tlclose"))}});s=pg.el;return s}
  document.querySelectorAll(".wd-sheet."+cls).forEach(x=>x.remove());const s=document.createElement("div");s.className="wd-sheet tl-sheet "+cls;s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");s.innerHTML='<div class="wd-card tl-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button>'+html+'</div>';s.addEventListener("click",e=>{if(e.target===s||e.target.closest("[data-x]")){s.hidden=true;setTimeout(()=>s.remove(),50)}});document.body.appendChild(s);return s};
 const closeAll=()=>document.querySelectorAll(".wd-sheet").forEach(s=>{s.hidden=true;setTimeout(()=>s.remove(),50)});
 /* ===== الحج والعمرة ===== */
 
 
 
 /* أضف خانة الحج والعمرة لبطاقة الأدوات */
 const addTile=()=>{const g=document.querySelector(".tools-day .tl-grid");if(!g||g.querySelector('[data-t="u"]'))return;g.insertAdjacentHTML("beforeend",'<button type="button" class="tl-tile" data-t="u"><span class="tl-ic">🕋</span><b>الحج والعمرة</b><small>خطوة بخطوة</small></button>');g.querySelector('[data-t="u"]').addEventListener("click",e=>{e.stopPropagation();window.__openHajj()})};
 /* ===== البحث الشامل ===== */
 const norm=t=>String(t||"").replace(/[ً-ٰٟۖ-ۭـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").toLowerCase();
 const searchSheet=()=>{const s=open("se-sheet",'<div class="tl-h">بحث</div><input type="search" class="se-in" placeholder="ابحث في الأذكار والسور والأدعية…" aria-label="بحث" enterkeyhint="search"><div class="se-res"><p class="wd-meta">اكتب كلمة للبحث.</p></div>');const inp=s.querySelector(".se-in"),res=s.querySelector(".se-res");setTimeout(()=>inp.focus(),60);
  let tm;inp.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(run,150)});inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();run()}});
  function run(){const q=norm(inp.value.trim());if(q.length<2){res.innerHTML='<p class="wd-meta">اكتب كلمة للبحث.</p>';return}let h="";
   const sur=(window.__MUSHAF_IDX||[]).map((x,i)=>[i+1,String(x[0]||"")]).filter(([n,nm])=>norm(nm).includes(q)||String(n)===inp.value.trim()).slice(0,6);
   if(sur.length)h+='<div class="se-g">السور</div>'+sur.map(([n,nm])=>'<button type="button" class="se-r" data-sura="'+n+'"><b>'+esc(nm)+'</b></button>').join("");
   let ad=[];try{ad=(typeof adhkar!=="undefined"?adhkar:[]).filter(d=>norm(d.text+" "+(d.fadl||"")+" "+(d.source||"")).includes(q)).slice(0,25)}catch(e){}
   if(ad.length)h+='<div class="se-g">الأذكار ('+ad.length+(ad.length===25?"+":"")+')</div>'+ad.map(d=>{const t=String(d.text),k=norm(t).indexOf(q);return'<button type="button" class="se-r" data-dh="'+d.id+'"><span>'+esc(t.slice(0,140))+(t.length>140?"…":"")+'</span><small>'+esc(typeof catName==="function"?catName(d.cat):d.cat)+'</small></button>'}).join("");
   const pages=[["التقويم الهجري","hijri"],["اتجاه القبلة","qibla"],["الأدعية","duas"],["الحج والعمرة","hajj"],["الإعدادات","set"],["السبحة","tasbih"],["مواقيت الصلاة","prayer"],["المصحف","mushaf"]].filter(([n])=>norm(n).includes(q));
   if(pages.length)h+='<div class="se-g">الأقسام</div>'+pages.map(([n,k])=>'<button type="button" class="se-r" data-go="'+k+'"><b>'+n+'</b></button>').join("");
   h+='<button type="button" class="btn btn-ghost se-q" data-quran="1">ابحث عن «'+esc(inp.value.trim())+'» في آيات القرآن</button>';
   res.innerHTML=h}
  /* نتائج «الأقسام» في البحث: كل مفتاح بيفتح صفحته (كانت بتنادي go غير معرّفة فالضغط مكانش بيعمل حاجة) */
  const openSection=k=>{const O={hijri:window.__openHijri,qibla:window.__openQibla,duas:window.__openDuas,hajj:window.__openHajj,set:window.__openSettings,mushaf:window.__openMushaf};
   if(O[k])O[k]();else window.__wirdGo&&__wirdGo(k)};
  res.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
   if(b.dataset.sura){closeAll();window.__openSurahN&&__openSurahN(+b.dataset.sura)}
   else if(b.dataset.dh){const id=+b.dataset.dh,d=adhkar.find(x=>x.id===id);closeAll();if(d)setTimeout(()=>{try{openFocus(d.cat);const k=F.list.findIndex(x=>x.id===id);if(k>=0){F.i=k;renderFocus()}}catch(x){}},80)}
   else if(b.dataset.go){closeAll();setTimeout(()=>openSection(b.dataset.go),80)}
   else if(b.dataset.quran){const q=inp.value.trim();closeAll();setTimeout(()=>{window.__openMushaf&&__openMushaf();__wWait(()=>{const i=document.querySelector(".mi-search input");return i&&i.offsetParent!==null&&i},i=>{i.value=q;i.dispatchEvent(new Event("input",{bubbles:true}))})},80)}})};
 window.__openSearch=searchSheet;
 /* ===== القائمة الجانبية ===== */
 
 
 
 const SV=p=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
 const addTop=()=>{const ta=document.querySelector(".topbar .top-actions");if(!ta||document.getElementById("menuBtn"))return!!ta;ta.insertAdjacentHTML("afterbegin",'<button class="icon-btn" id="searchBtn" type="button" title="بحث" aria-label="بحث">'+SV('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')+'</button>');ta.insertAdjacentHTML("beforeend",'<button class="icon-btn" id="menuBtn" type="button" title="القائمة" aria-label="القائمة">'+SV('<path d="M4 6h16M4 12h16M4 18h16"/>')+'</button>');ta.querySelector("#searchBtn").onclick=searchSheet;ta.querySelector("#menuBtn").onclick=()=>window.__openDrawer();return true};
 const tick=()=>{addTop();addTile()};tick();__wOnDom(()=>{clearTimeout(tick.t);tick.t=setTimeout(tick,150)});
})();
(function(NAMES,RUM){
 const T=m=>typeof toast==="function"&&toast(m);const ar=__ar;const esc=t=>String(t).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]);
 const J=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
 const PG={"hj-sheet":"تقويم أم القرى وأيامه المميزة","nm-sheet":"تسعة وتسعون اسمًا ومعانيها","bm-sheet":"الآيات التي حفظتها من المصحف"};
 /* المحتوى اللي بيتقري بيفتح صفحة كاملة بنفس شكل باقي الصفحات؛ البحث يفضل لوحة سريعة */
 const open=(cls,html)=>{if(PG[cls]&&window.__wPage){document.querySelectorAll(".wp-page."+cls).forEach(x=>x.remove());
   const m=html.match(/^<div class="tl-h">([^<]*)<\/div>/);const title=m?m[1]:"";const body=m?html.slice(m[0].length):html;let s=null;
   const pg=__wPage({title:title,sub:PG[cls],cls:"tl-pg "+cls,html:'<div class="tl-pg-b">'+body+'</div>',onClose:()=>{s&&s.dispatchEvent(new Event("tlclose"))}});s=pg.el;return s}
  document.querySelectorAll(".wd-sheet."+cls).forEach(x=>x.remove());const s=document.createElement("div");s.className="wd-sheet tl-sheet "+cls;s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");s.innerHTML='<div class="wd-card tl-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button>'+html+'</div>';s.addEventListener("click",e=>{if(e.target===s||e.target.closest("[data-x]")){s.hidden=true;s.dispatchEvent(new Event("tlclose"));setTimeout(()=>s.remove(),50)}});document.body.appendChild(s);return s};
 /* ===== تحليلات Cloudflare (بلا كوكيز) ===== */
 try{if(RUM&&!document.querySelector("script[data-cf-beacon]")){const sc=document.createElement("script");sc.defer=true;sc.src="https://static.cloudflareinsights.com/beacon.min.js";sc.setAttribute("data-cf-beacon",JSON.stringify({token:RUM,spa:true}));document.head.appendChild(sc)}}catch(e){}
 /* ===== أسماء الله الحسنى ===== */
 const N=NAMES.split(";").map(x=>x.split("|"));
 const namesSheet=()=>{const s=open("nm-sheet",'<div class="tl-h">أسماء الله الحسنى</div><input type="search" class="se-in" placeholder="ابحث عن اسم…" aria-label="ابحث عن اسم"><div class="nm-grid"></div><p class="wd-meta" style="font-size:.8rem;margin-top:.8rem">قال ﷺ: «إِنَّ لِلَّهِ تِسْعَةً وَتِسْعِينَ اسْمًا، مِائَةً إِلَّا وَاحِدًا، مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ» متفق عليه. وهذا التعداد على رواية الترمذي المشهورة، وتعيين الأسماء فيها مُختلَف في ثبوته، وأسماء الله غير محصورة في هذا العدد.</p>');
  const g=s.querySelector(".nm-grid"),draw=q=>{g.innerHTML=N.map((x,i)=>[x,i]).filter(([x])=>!q||x[0].includes(q)).map(([x,i])=>'<div class="nm-c"><span class="nm-i">'+ar(i+1)+'</span><b>'+esc(x[0])+'</b><small>'+esc(x[1])+'</small></div>').join("")};draw("");s.querySelector(".se-in").addEventListener("input",e=>draw(e.target.value.trim().replace(/^ال/,"")))};
 window.__openNames=namesSheet;
 /* ===== الآيات المحفوظة + الملاحظات ===== */
 const BM=()=>J("wird-bm")||[];const saveBM=l=>J("wird-bm",l);
 const sname=s=>{try{const x=window.__MUSHAF_IDX[s-1];return String(x[0]||"").replace(/^سُ?و?رَ?ةُ?\s*/,"")}catch(e){return String(s)}};
 const bmSheet=()=>{const s=open("bm-sheet",'<div class="tl-h">آياتي المحفوظة</div><div class="bm-list"></div>');const L=s.querySelector(".bm-list");
  const draw=()=>{const l=BM();L.innerHTML=l.length?l.map((b,i)=>'<div class="du-item" data-i="'+i+'"><p class="du-t">﴿'+esc(b.t)+'﴾</p><div class="du-f"><span class="wd-meta">'+esc(sname(b.s))+' — '+ar(b.a)+'</span><span><button type="button" class="btn btn-ghost btn-sm" data-b="go">افتح</button><button type="button" class="btn btn-ghost btn-sm" data-b="del">حذف</button></span></div><textarea class="bm-n" placeholder="أضف ملاحظة أو تدبّرًا…" rows="2">'+esc(b.n||"")+'</textarea></div>').join(""):'<p class="wd-meta" style="text-align:center;padding:1.5rem 0">لا توجد آيات محفوظة بعد.<br>اضغط على أي كلمة في المصحف، ثم «حفظ الآية».</p>'};
  draw();L.addEventListener("click",e=>{const b=e.target.closest("[data-b]");if(!b)return;const i=+b.closest("[data-i]").dataset.i,l=BM(),x=l[i];if(b.dataset.b==="del"){l.splice(i,1);saveBM(l);draw();T("تم الحذف")}else{s.hidden=true;s.remove();window.__openMushaf&&__openMushaf();setTimeout(()=>{try{fetch("/mushaf/meta.json").then(r=>r.json()).then(m=>{const p=m.p&&m.p[x.s-1]&&m.p[x.s-1][x.a-1];if(p&&window.__openPage)__openPage(p)})}catch(e){}},200)}});
  L.addEventListener("input",e=>{if(!e.target.classList.contains("bm-n"))return;const i=+e.target.closest("[data-i]").dataset.i,l=BM();l[i].n=e.target.value;saveBM(l)})};
 window.__openBookmarks=bmSheet;
 /* ===== تكرار الآية للحفظ + حفظ الآية في نافذة الكلمة ===== */
 let rp=null;const stopRep=()=>{if(rp){rp.a.pause();rp=null}document.querySelectorAll(".wd-rep").forEach(b=>b.textContent="تكرار للحفظ")};
 const addWd=()=>{const card=document.querySelector(".wd-sheet:not([hidden]) .wd-card"),act=card&&card.querySelector(".wd-act");if(!act||act.querySelector(".wd-bm"))return;const ay=card.querySelector(".wd-ayah"),meta=card.querySelector(".wd-meta"),aud=act.querySelector('[data-wd="a"]');if(!ay||!aud)return;
  const m=aud.dataset.u.match(/\/(\d+)\.mp3/);const gid=m&&+m[1];const ref=(meta.textContent.match(/الآية\s*([٠-٩\d]+)/)||[])[1];const a=ref?+String(ref).replace(/[٠-٩]/g,__en):0;const sEl=document.querySelector(".mp-w.wd-on");const s=sEl?+sEl.dataset.s:0;
  const txt=ay.textContent.replace(/[﴿﴾]/g,"").trim();const has=()=>BM().some(b=>b.s===s&&b.a===a);
  const b1=document.createElement("button");b1.type="button";b1.className="btn btn-ghost btn-sm wd-bm";b1.textContent=has()?"✓ محفوظة":"حفظ الآية";b1.onclick=()=>{const l=BM();const k=l.findIndex(b=>b.s===s&&b.a===a);if(k>=0){l.splice(k,1);b1.textContent="حفظ الآية";T("أُزيلت من المحفوظات")}else{l.unshift({s,a,t:txt.slice(0,400),n:"",at:Date.now()});b1.textContent="✓ محفوظة";T("تم حفظ الآية")}saveBM(l)};
  const b2=document.createElement("button");b2.type="button";b2.className="btn btn-ghost btn-sm wd-rep";b2.textContent="تكرار للحفظ";const startRep=n=>{const au=new Audio(window.__qariUrl?__qariUrl(gid):aud.dataset.u);rp={a:au,left:Math.min(n,100)};b2.textContent="إيقاف ("+ar(rp.left)+")";au.onended=()=>{if(!rp)return;rp.left--;if(rp.left<=0){stopRep();T("انتهى التكرار");return}b2.textContent="إيقاف ("+ar(rp.left)+")";setTimeout(()=>{if(rp){au.currentTime=0;au.play().catch(stopRep)}},600)};au.play().catch(()=>{stopRep();T("تعذّر التشغيل")})};b2.onclick=()=>{if(rp){stopRep();return}let ch=act.querySelector(".rep-ch");if(ch){ch.remove();return}ch=document.createElement("div");ch.className="rep-ch";ch.innerHTML='<span>عدد مرات التكرار:</span>'+[3,5,7,10,20].map(n=>'<button type="button" data-n="'+n+'">'+ar(n)+'</button>').join("");ch.onclick=e=>{const x=e.target.closest("[data-n]");if(!x)return;ch.remove();startRep(+x.dataset.n)};act.after(ch)};
  if(s&&a)act.appendChild(b1);if(gid)act.appendChild(b2)};
 document.addEventListener("click",e=>{if(e.target.closest(".wd-sheet")&&(e.target.classList.contains("wd-sheet")||e.target.closest("[data-x]")))stopRep()},true);
 /* ===== ربط بالقائمة والأدوات ===== */
 const addUI=()=>{const g=document.querySelector(".tools-day .tl-grid");if(g&&!g.querySelector('[data-t="n"]')){g.insertAdjacentHTML("beforeend",'<button type="button" class="tl-tile" data-t="n"><span class="tl-ic">✨</span><b>أسماء الله الحسنى</b><small>مع المعاني</small></button><button type="button" class="tl-tile" data-t="b"><span class="tl-ic">🔖</span><b>آياتي المحفوظة</b><small>وملاحظاتي</small></button>');g.querySelector('[data-t="n"]').addEventListener("click",e=>{e.stopPropagation();namesSheet()});g.querySelector('[data-t="b"]').addEventListener("click",e=>{e.stopPropagation();bmSheet()})}
  const dp=document.querySelector(".dr-p");if(dp&&!dp.querySelector('[data-k2="n"]')){const h=dp.querySelector('[data-k="hajj"]');if(h){h.insertAdjacentHTML("afterend",'<button type="button" class="dr-i" data-k2="n"><span>✨</span>أسماء الله الحسنى</button><button type="button" class="dr-i" data-k2="b"><span>🔖</span>آياتي المحفوظة</button>');dp.querySelectorAll("[data-k2]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();const o=document.querySelector(".dr-ov");o&&o.remove();(b.dataset.k2==="n"?namesSheet:bmSheet)()}))}}
  addWd()};
 addUI();__wOnDom(()=>{clearTimeout(addUI.t);addUI.t=setTimeout(addUI,120)});
})("الله|الاسم الجامع لكل صفات الكمال، المعبود بحق;الرحمن|ذو الرحمة الواسعة لجميع الخلق;الرحيم|ذو الرحمة الخاصة بالمؤمنين;الملك|المالك لكل شيء المتصرف فيه;القدوس|المنزّه عن كل نقص وعيب;السلام|السالم من كل نقص، ومنه السلامة;المؤمن|المصدِّق رسله، والذي يؤمّن عباده;المهيمن|الرقيب الحافظ لكل شيء;العزيز|الغالب الذي لا يُغلب;الجبار|القاهر، الذي يجبر الكسير;المتكبر|المتعالي عن صفات الخلق;الخالق|الموجِد للأشياء من العدم;البارئ|المميِّز بين المخلوقات;المصور|المعطي كل مخلوق صورته;الغفار|كثير المغفرة للذنوب;القهار|الغالب لكل شيء;الوهاب|كثير العطاء بلا عوض;الرزاق|المتكفل بأرزاق الخلق;الفتاح|الذي يفتح أبواب الرحمة ويحكم بالحق;العليم|المحيط علمه بكل شيء;القابض|الذي يقبض الرزق والأرواح بحكمته;الباسط|الذي يوسّع الرزق لمن يشاء;الخافض|الذي يخفض من يشاء;الرافع|الذي يرفع من يشاء;المعز|الذي يهب العزة لمن يشاء;المذل|الذي يذل من يشاء;السميع|الذي يسمع كل شيء;البصير|الذي يرى كل شيء;الحكم|الحاكم بين عباده بالعدل;العدل|البالغ في العدل;اللطيف|العالم بدقائق الأمور، الرفيق بعباده;الخبير|العالم بحقائق الأشياء وبواطنها;الحليم|الذي لا يعجل بالعقوبة;العظيم|ذو العظمة في ذاته وصفاته;الغفور|الذي يستر الذنوب ويغفرها;الشكور|الذي يثيب على القليل بالكثير;العلي|العالي فوق خلقه;الكبير|العظيم الذي كل شيء دونه;الحفيظ|الحافظ لكل شيء;المقيت|المتكفل بالأقوات، المقتدر;الحسيب|الكافي، والمحاسب لعباده;الجليل|ذو الجلال والعظمة;الكريم|كثير الخير والعطاء;الرقيب|المطلع على كل شيء;المجيب|الذي يجيب دعاء من دعاه;الواسع|الواسع في علمه ورحمته وعطائه;الحكيم|ذو الحكمة في خلقه وأمره;الودود|المحب لأوليائه والمحبوب لهم;المجيد|ذو المجد والشرف;الباعث|الذي يبعث الخلق بعد الموت;الشهيد|الحاضر المطلع على كل شيء;الحق|الثابت الوجود، وكل ما منه حق;الوكيل|الكفيل بأمور عباده;القوي|التام القوة;المتين|الشديد القوة;الولي|الناصر المتولي لأمور عباده;الحميد|المحمود في ذاته وصفاته وأفعاله;المحصي|الذي أحصى كل شيء عددًا;المبدئ|الذي بدأ الخلق;المعيد|الذي يعيد الخلق بعد الفناء;المحيي|الذي يحيي الموتى;المميت|الذي يميت الأحياء;الحي|الدائم الحياة;القيوم|القائم بنفسه، المقيم لغيره;الواجد|الغني الذي لا يعوزه شيء;الماجد|الواسع الكرم والمجد;الواحد|المتفرد في ذاته وصفاته;الصمد|الذي تقصده الخلائق في حوائجها;القادر|ذو القدرة على كل شيء;المقتدر|التام القدرة;المقدم|الذي يقدّم من يشاء;المؤخر|الذي يؤخّر من يشاء;الأول|الذي ليس قبله شيء;الآخر|الذي ليس بعده شيء;الظاهر|الذي ليس فوقه شيء;الباطن|الذي ليس دونه شيء;الوالي|المالك المتصرف في الأمور;المتعالي|المنزّه المتعالي عن كل نقص;البر|المحسن إلى عباده;التواب|الذي يقبل التوبة ويوفق لها;المنتقم|الذي ينتقم من المجرمين بعدله;العفو|الذي يمحو الذنوب ويتجاوز عنها;الرؤوف|شديد الرحمة;مالك الملك|المتصرف في ملكه كيف يشاء;ذو الجلال والإكرام|صاحب العظمة والفضل;المقسط|العادل في حكمه;الجامع|الذي يجمع الخلق ليوم القيامة;الغني|المستغني عن كل أحد;المغني|الذي يغني من يشاء;المانع|الذي يمنع ما يشاء بحكمته;الضار|الذي يقدّر الضر بحكمته;النافع|الذي يقدّر النفع لمن يشاء;النور|منوّر السماوات والأرض;الهادي|الذي يهدي من يشاء;البديع|الخالق على غير مثال سابق;الباقي|الدائم الذي لا يفنى;الوارث|الباقي بعد فناء الخلق;الرشيد|الذي يرشد خلقه، الحكيم في تدبيره;الصبور|الذي لا يعاجل العصاة بالعقوبة","9122b70b9a074b8dac447ec03008049d");
(function(){
 const P={home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',library:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',mushaf:'<path d="M12 7v14M12 7c-2-2-5-3-9-3v14c4 0 7 1 9 3M12 7c2-2 5-3 9-3v14c-4 0-7 1-9 3"/>',tasbih:'<circle cx="12" cy="4.5" r="1.6"/><circle cx="17.3" cy="6.7" r="1.6"/><circle cx="19.5" cy="12" r="1.6"/><circle cx="17.3" cy="17.3" r="1.6"/><circle cx="6.7" cy="6.7" r="1.6"/><circle cx="4.5" cy="12" r="1.6"/><circle cx="6.7" cy="17.3" r="1.6"/><path d="M12 19v3"/>',prayer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',hijri:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',qibla:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',duas:'<path d="M7 12V7.5a1.5 1.5 0 0 1 3 0V12M14 12V7.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 5 14.5V12"/><path d="M10 12h4"/>',hajj:'<path d="M4 7.5 12 4l8 3.5v10L12 21l-8-3.5z"/><path d="M4 7.5 12 11l8-3.5M12 11v10M4 11.5l8 3.5 8-3.5"/>',names:'<path d="M12 3.5 14.4 9l5.9.5-4.5 3.9 1.4 5.8L12 16.1l-5.2 3.1 1.4-5.8L3.7 9.5 9.6 9z"/>',bm:'<path d="M6 3.5h12V21l-6-4-6 4z"/>',alarm:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.2 1.6M4.5 5.5 7 3.5M19.5 5.5 17 3.5"/>',khatma:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="m9.5 11 2 2 3.5-4"/>',adhan:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2.1-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2.1 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2.1 1.2L10 21h4l.5-2.6a7 7 0 0 0 2.1-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/>',update:'<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/>',install:'<path d="M12 3v12m-4.5-4.5L12 15l4.5-4.5M5 20h14"/>',share:'<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'};
 const I=k=>'<svg class="ic2" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(P[k]||P.info)+'</svg>';
 const T=m=>typeof toast==="function"&&toast(m);const ar=__ar;
 /* بطاقات الأدوات */
 const TM={h:"hijri",q:"qibla",d:"duas",u:"hajj",n:"names",b:"bm"};
 const fixTiles=()=>document.querySelectorAll(".tl-tile").forEach(t=>{const ic=t.querySelector(".tl-ic");const k=TM[t.dataset.t];if(ic&&k&&!ic.querySelector("svg"))ic.innerHTML=I(k)});
 /* القائمة الجانبية الجديدة */
 const act={home:()=>__wirdGo("home"),library:()=>__wirdGo("library"),mushaf:()=>__wirdGo("mushaf"),tasbih:()=>__wirdGo("tasbih"),prayer:()=>__wirdGo("prayer"),hijri:()=>__openHijri(),qibla:()=>__openQibla(),duas:()=>__openDuas(),hajj:()=>__openHajj(),names:()=>__openNames(),bm:()=>__openBookmarks(),alarm:()=>window.__openAlarm&&__openAlarm(),khatma:()=>{__wirdGo("mushaf");setTimeout(()=>{const k=document.querySelector("#mushafView .kh");k&&k.scrollIntoView({block:"start",behavior:__wScrollBehavior()})},300)},search:()=>__openSearch(),adhan:()=>__openAdhanSettings(),set:()=>__openSettings(),install:()=>__wirdInstall(),
  update:()=>{__openSettings();setTimeout(()=>{const b=document.getElementById("updChk");if(b){b.scrollIntoView({block:"center"});b.click()}},400)},
  share:()=>window.__shareWird()};
 const G=[["",[["الرئيسية","home"],["الأذكار والأدعية","library"],["المصحف الشريف","mushaf"],["السبحة","tasbih"],["مواقيت الصلاة","prayer"]]],["الصلاة",[["اتجاه القبلة","qibla"],["التقويم الهجري","hijri"],["منبّه الفجر","alarm"]]],["القرآن",[["الختمة","khatma"],["آياتي المحفوظة","bm"]]],["الأذكار",[["الحج والعمرة","hajj"],["أسماء الله الحسنى","names"]]],["التطبيق",[["التنبيهات","adhan"],["الإعدادات","set"],["تحقّق من التحديث","update"],["تثبيت التطبيق","install"],["شارك وِرد مع غيرك","share"]]]];
 const hijriToday=()=>{try{return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",{day:"numeric",month:"long"}).format(new Date())}catch(e){return""}};
 const drawer=()=>{document.querySelectorAll(".dr-ov").forEach(x=>x.remove());const sa=matchMedia("(display-mode: standalone)").matches||navigator.standalone;const view=document.documentElement.dataset.view||"home";
  const np=(document.getElementById("nextPillText")||{}).textContent||"";
  const o=document.createElement("div");o.className="wd-sheet dr-ov dr2";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","القائمة");
  o.innerHTML='<nav class="dr-p"><div class="dr-top"><div class="dr-brand"><img src="/logo-word.png" alt=""><div><b>وِرد</b><small>رفيق الذكر اليومي</small></div></div><button type="button" class="dr-x" data-x aria-label="إغلاق"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'+
   '<div class="dr-info"><div><small>اليوم</small><b>'+hijriToday()+'</b></div>'+(np?'<button type="button" class="dr-np" data-n="prayer"><small>الصلاة القادمة</small><b>'+np+'</b></button>':'')+'</div>'+
   '<button type="button" class="dr-search" data-n="search">'+I("search")+'<span>ابحث في الأذكار والسور والأدعية</span></button>'+
   G.map(([h,items])=>(h?'<div class="dr-gh">'+h+'</div>':'')+'<div class="dr-g">'+items.filter(([,k])=>!(sa&&k==="install")&&(k!=="alarm"||window.__WIRD_NATIVE)).map(([l,k])=>'<button type="button" class="dr-i2'+(k===view?" on":"")+'" data-n="'+k+'"><span class="dr-ic">'+I(k)+'</span><span class="dr-l">'+l+'</span></button>').join("")+'</div>').join("")+
   '<div class="dr-ft"><a href="/about.html">عن وِرد</a><span>·</span><a href="/privacy.html">الخصوصية</a><span>·</span><a href="/contact.html">تواصل معنا</a></div><div class="dr-ver"></div></nav>';
  try{caches.keys().then(k=>{const v=Math.max(0,...k.map(x=>+((x.match(/^wird-v(\d+)$/)||[])[1]||0)));if(v){const n=Math.max(0,v-131);o.querySelector(".dr-ver").textContent="الإصدار "+ar((1+Math.floor(n/10))+"."+(n%10)).replace(".","٫")}})}catch(e){}
  const close=cb=>{o.classList.add("closing");setTimeout(()=>{o.remove();cb&&cb()},180)};
  o.addEventListener("click",e=>{if(e.target===o||e.target.closest("[data-x]")){close();return}const b=e.target.closest("[data-n]");if(b){const k=b.dataset.n;close(()=>{try{act[k]()}catch(x){}})}});
  o.addEventListener("keydown",e=>{if(e.key==="Escape")close()});document.body.appendChild(o);setTimeout(()=>{const f=o.querySelector(".dr-i2.on")||o.querySelector(".dr-i2");f&&f.focus({preventScroll:true})},60)};
 window.__openDrawer=drawer;
 /* مشاركة وِرد: كلام بسيط زي ما واحد بيبعت لصاحبه، من غير رموز ولا دعاية. واحدة بس للقائمة والإعدادات */
 window.__shareWird=async()=>{const u="https://wird-azkar.pages.dev",t="وِرد: أذكار الصباح والمساء، والمصحف، ومواقيت الصلاة مع الأذان.";
  try{if(navigator.share){await navigator.share({title:"وِرد",text:t,url:u});return}}catch(e){if(e&&e.name==="AbortError")return}
  try{await navigator.clipboard.writeText(t+"\n"+u);T("اتنسخ الرابط، ابعته لمين ما تحب")}catch(e){T(u)}};
 const hook=()=>{const m=document.getElementById("menuBtn");if(m&&m.onclick!==drawer)m.onclick=drawer;fixTiles();const st=document.getElementById("searchBtn");if(st&&!st.dataset.f){st.dataset.f=1}};
 hook();__wOnDom(()=>{clearTimeout(hook.t);hook.t=setTimeout(hook,100)});
})();

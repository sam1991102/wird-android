/*dom*/
/* مفتاح اليوم المحلي في السجلات المحفوظة (الصلوات، الراتب، المتابعة). الشكل «2026-3-7» من غير أصفار:
   ممنوع يتغيّر لأن السجلات القديمة عند المستخدم متخزّنة بيه. */
window.__wDay=function(d){d=d||new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
/* إضافة الأذان الأصلية في أندرويد، أو undefined على الويب. */
window.__wAdhanPlugin=function(){return window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdAdhan};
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
function sec(){streak=0;if(document.hidden)return;for(const callback of secs.slice()){try{callback()}catch(e){console.error(e)}}}
/* نبدأ على أول الثانية لكي كل العدّادات تتغيّر مع بعض */
let tickTimer;
function schedule(){
 clearTimeout(tickTimer);
 if(!document.hidden)tickTimer=setTimeout(function(){
  tickTimer=setInterval(sec,1000);
  sec();
 },1000-Date.now()%1000);
}
schedule();
document.addEventListener("visibilitychange",function(){if(!document.hidden)sec();schedule()});
window.__wEverySec=function(fn){
 const tick=()=>fn();
 secs.push(tick);
 return function(){const i=secs.indexOf(tick);if(i>=0)secs.splice(i,1)};
};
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

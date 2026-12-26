/* التخزين وبدون إنترنت: صفحة في الإعدادات بتعرض المساحة المستخدمة لكل نوع، وتحميل المصحف كامل، ومسح كل نوع لوحده.
   المسح بيشيل الملفات المحفوظة بس، ومايلمسش الختمة ولا التقدّم ولا الإعدادات. */
(function(){"use strict";
var AR=window.__ar||String;
var TYPES=[
 {id:"mushaf",cache:"wird-mushaf-v1",name:"صفحات المصحف وخطوطه",sub:"للقراءة بدون إنترنت"},
 {id:"tafsir",cache:"wird-tafsir-v1",name:"التفسير المحفوظ",sub:"تفسير الآيات اللي فتحتها قبل كده"}
];
function mb(b){var m=b/1048576;return m>=1024?AR((m/1024).toFixed(1))+" ج.ب":AR(m.toFixed(m<10?1:0))+" م.ب"}
async function count(name){
 try{if(!(await caches.has(name)))return{n:0,pages:0,fonts:0};
  var cache=await caches.open(name),keys=await cache.keys();
  return{n:keys.length,complete:name===TYPES[0].cache&&await window.__wMushafFiles.complete(cache),pages:keys.filter(function(r){return /by_page\//.test(r.url)}).length,fonts:keys.filter(function(r){return /\.woff2/.test(r.url)}).length};
 }catch(_){return{n:0,pages:0,fonts:0}}
}
function row(t,info){
 var native=t.id==="mushaf"&&window.__WIRD_NATIVE,dl=window.__mushafDl,st=dl&&dl.state,line,acts="";
 if(native)line="مضمّن داخل التطبيق ✓";
 else if(t.id==="mushaf"){
  line=AR(info.pages)+" / ٦٠٤ صفحة · "+AR(info.fonts)+" / ٦٠٤ خط";
  var full=info.complete;
  acts+=dl?'<button type="button" class="btn btn-primary btn-sm" data-s="dl"'+(full&&!st.on?" disabled":"")+'>'+(st.on?"إيقاف التحميل ("+AR(st.n)+" / ٦٠٤)":full?"المصحف كامل ✓":"تحميل المصحف كاملًا")+'</button>':"";
 }else line=AR(info.n)+" عنصر";
 if(!native)acts+='<button type="button" class="btn btn-danger btn-sm" data-s="clear" data-c="'+t.cache+'"'+(info.n?"":" disabled")+'>مسح</button>';
 return '<div class="sg-row"><div class="sg-t"><b>'+t.name+'</b><small>'+t.sub+'</small><span class="sg-n">'+line+'</span></div><div class="sg-a">'+acts+'</div></div>';
}
async function paint(pg){
 const revision=pg.revision=(pg.revision||0)+1;
 var est={usage:0,quota:0},persist=false;
 try{est=await navigator.storage.estimate()}catch(_){}
 try{persist=await navigator.storage.persisted()}catch(_){}
 var infos=await Promise.all(TYPES.map(function(t){return count(t.cache)}));
 if(!pg.el.isConnected||revision!==pg.revision)return;
 var pct=est.quota?Math.min(100,est.usage/est.quota*100):0;
 pg.body.innerHTML='<div class="sg-sum"><b>'+mb(est.usage||0)+'</b><span>مستخدمة'+(est.quota?" من "+mb(est.quota)+" متاحة لوِرد":"")+'</span>'+
  '<div class="sg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(pct)+'"><i style="width:'+pct.toFixed(1)+'%"></i></div>'+
  '<p class="sg-p">'+(persist?"التخزين محمي: المتصفح مش هيمسح ملفاتك لوحده ✓":"المتصفح ممكن يمسح الملفات لو المساحة قلّت.")+(persist?"":' <button type="button" class="btn btn-ghost btn-sm" data-s="persist">احمِ التخزين</button>')+'</p></div>'+
  '<div class="sg-list">'+TYPES.map(function(t,i){return row(t,infos[i])}).join("")+'</div>'+
  '<p class="sg-note">المسح بيشيل الملفات المحفوظة بس. الختمة والتقدّم والمحفوظات والإعدادات مابتتمسحش.</p>';
}
window.__openStorage=function(){
 var pg=window.__wPage({title:"التخزين وبدون إنترنت",sub:"المساحة المستخدمة وتحميل المصحف",cls:"sh-page sg-page",onClose:function(){unsubscribe?.()}});
 var unsubscribe,last="";
 paint(pg);
 unsubscribe=window.__wEverySec(function(){if(!pg.el.isConnected){unsubscribe();return}var st=window.__mushafDl&&__mushafDl.state,k=st?st.on+":"+st.n:"";if(k!==last&&(st&&st.on||last)){last=k;paint(pg)}});
 pg.body.addEventListener("click",async function(e){var b=e.target.closest("[data-s]");if(!b)return;var k=b.dataset.s;
  if(k==="dl"){__mushafDl.download();setTimeout(function(){paint(pg)},300)}
  else if(k==="persist"){try{var ok=await navigator.storage.persist();window.toast&&toast(ok?"التخزين بقى محمي ✓":"المتصفح رفض الحماية دلوقتي")}catch(_){}paint(pg)}
  else if(k==="clear"){
   if(!(await __wConfirm("مسح الملفات المحفوظة؟\nهتحتاج إنترنت عشان تتحمّل تاني.",{ok:"مسح",danger:true})))return;
   var d=window.__mushafDl;if(b.dataset.c==="wird-mushaf-v1"&&d&&d.state.on)d.download();
   try{
    if(!await caches.delete(b.dataset.c)||await caches.has(b.dataset.c))throw Error("Cache not cleared");
   }catch(_){window.toast&&toast("تعذّر مسح الملفات. حاول مرة أخرى");paint(pg);return}
   window.__mushafDl&&__mushafDl.refresh();window.toast&&toast("اتمسحت ✓");paint(pg)}
 });
 return pg;
};
})();

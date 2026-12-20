/*setup*/(function(){
/* معالج الإعداد الأول — ٤ شاشات: الموقع ← الأذان ← خطوات ضمان الأذان (الناقص فقط) ← جاهز.
   كل إذن بيتطلب في لحظته ومعاه سببه، وباقي الإعدادات (القارئ، المظهر، ذكر الساعة…) اختيارية بعدين. */
var R=document.documentElement,K="wird-setup-done",ov=null,cur=0,listPaint=null,stack=[];
var ar=__ar;
var completed=false;
function done(){try{return completed||localStorage.getItem(K)==="1"}catch(e){return completed||!window.__WIRD_NATIVE}}
async function setupState(complete){
 if(!window.__WIRD_NATIVE)return false;
 try{
  var plugin=window.Capacitor?.Plugins?.WirdAdhan;
  if(!plugin||typeof plugin.setupState!=="function")return false;
  var state=await plugin.setupState({complete:complete});
  return state?.completed===true;
 }catch(e){return false} /* APK older than the optional bridge method */
}
function mark(){completed=true;try{localStorage.setItem(K,"1");localStorage.setItem("wird-onboarded","1")}catch(e){}}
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
  action("calc","طريقة الحساب والعصر")+'<p class="su-msg" role="status"></p>'+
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

var verified=false, attempted=false, waitingForSettings=false;
document.addEventListener("visibilitychange",async function(){
 if(document.hidden||!ov)return;
 if(cur===3){verifySchedule(ov);return}
 if(cur!==1||!waitingForSettings)return;
 waitingForSettings=false;
 var screen=ov,plugin=window.Capacitor?.Plugins?.WirdAdhan;
 try{
  if(plugin&&(await plugin.status()).notifications&&ov===screen){
   localStorage.setItem("wird-native-perm","granted");
   screen.querySelector('[data-su="enable"]').click();
  }
 }catch(e){/* يمكن إعادة المحاولة من نفس الشاشة. */}
});
function adhan(){cur=1;waitingForSettings=false;var steps=RD()?RD().steps():[],on=steps[0]&&steps[0].ok;
 show(dots(1)+'<div class="su-ic">'+IC.adhan+'</div><h1 id="su-adhan-title">الأذان في وقته</h1><p>'+(on?"اختر الصوت والصلوات التي تريد التنبيه لها.":"اختر صوت الأذان، ثم اسمح بالإشعارات عند ظهور طلب الإذن.")+'</p>'+
  '<div class="su-card">'+action("sound","اختيار صوت المؤذن")+action("prayers","اختيار الصلوات")+'</div><p class="su-msg" role="status"></p>'+
  '<div class="su-foot"><button type="button" class="su-main" data-su="enable">'+(on?"متابعة":"فعّل تنبيهات الأذان")+'</button><button type="button" class="su-link" data-su="later">لاحقًا</button></div>',"su-adhan");
 ov.setAttribute("aria-labelledby","su-adhan-title");
 ov.querySelector('[data-su="sound"]').textContent="صوت الأذان · "+(snd().A[snd().k]?.n||"بدون صوت");
}
function paintSounds(){
 if(!ov||cur!==4)return;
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
  var missing=rd.list(box,true,true);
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

function fin(){cur=3;verified=false;
 show(dots(3)+'<div class="su-ic su-okic">'+IC.ok+'</div><h1 id="su-finish-title">وِرد جاهز</h1>'+
  '<dl class="su-card su-summary">'+
  '<div><dt>المدينة</dt><dd><button class="su-link" data-su="edit-city" aria-label="تغيير المدينة"><bdi data-su-summary="city"></bdi></button></dd></div>'+
  '<div><dt>تنبيهات الأذان</dt><dd><button class="su-link" data-su="edit-adhan" aria-label="تعديل تنبيهات الأذان"><span data-su-summary="notifications"></span></button></dd></div>'+
  '<div><dt>صوت الأذان</dt><dd><button class="su-link" data-su="sound" aria-label="تغيير صوت الأذان"><bdi data-su-summary="sound"></bdi></button></dd></div>'+
  '</dl>'+action('reminders','تذكيرات الأذكار')+action('reading','مظهر القراءة')+'<p class="su-summary-note"></p>'+
  '<div class="su-foot"><button type="button" class="su-main" data-su="end">ابدأ وِردك</button></div>',"su-finish");
 ov.setAttribute("aria-labelledby","su-finish-title");
 paintSummary();
 if(RD()){
  listPaint=paintSummary;RD().on(listPaint);
  verifySchedule(ov);
 }
}
async function verifySchedule(screen){
 verified=false;paintSummary();
 try{
  var rd=RD();await rd.refresh();
  if(ov!==screen || rd.setupSteps().some(step=>!step.ok))return;
  var ok=await __wirdPush.sync(true);
  if(ov===screen)verified=ok===true;
 }catch(e){if(ov===screen)verified=false}
 if(ov===screen)paintSummary();
}
function paintSummary(){
 if(!ov||cur!==3)return;
 var rd=RD(),steps=rd?rd.steps():[],on=!!(steps[0]&&steps[0].ok);
 steps=rd?rd.setupSteps():[];
 var pending=on&&steps.some(function(step){return !step.ok});
 var x=snd(),sound=x.S.sound;
 ov.querySelector('[data-su-summary="city"]').textContent=city();
 ov.querySelector('[data-su-summary="notifications"]').textContent=on&&!pending&&verified?"مفعّلة":on||attempted?"الإعداد غير مكتمل":"مؤجّلة";
 ov.querySelector('[data-su-summary="sound"]').textContent=sound&&sound!=="none"?(x.A[sound]?x.A[sound].n:"الصوت المختار غير متاح حاليًا"):"بدون صوت";
 var note=ov.querySelector(".su-summary-note");
 note.textContent=pending?"تقدر تكمّل الأذونات من صفحة الأذان في الإعدادات.":on?"":"تقدر تفعّل التنبيهات لاحقًا من الإعدادات.";
 note.hidden=!note.textContent;
}
window.addEventListener("wird-adhan-sounds",paintSummary);

function action(key,label){
 return '<button type="button" class="su-chip" data-su="'+key+'">'+label+'</button>';
}
var prayerLabels={fajr:"الفجر",dhuhr:"الظهر",asr:"العصر",maghrib:"المغرب",isha:"العشاء"};
function selectField(label,key,options,value){
 var field=document.createElement("label"),select=document.createElement("select");
 select.id="su-"+key;select.className="su-sel";field.textContent=label;
 Object.entries(options).forEach(([k,v])=>select.add(new Option(v,k)));
 if(!options[value])select.add(new Option(String(value),value));
 select.value=value;field.append(select);ov.querySelector(".su-fields").append(field);
}
function detail(k){
 cur=k;var title=["اختيار المؤذن","اختيار الصلوات","طريقة الحساب والعصر","تذكيرات الأذكار","مظهر القراءة"][k-4];
 var content=k===4?('<div class="su-card su-sound"><label for="su-adhan-sound">صوت الأذان</label><select id="su-adhan-sound" class="su-sel"></select>'+
  '<button type="button" class="su-chip su-play" data-su="play">'+svg('<path class="su-play-start" d="M8 5v14l11-7z"/><path class="su-play-stop" d="M6 6h12v12H6z"/>')+'<span>استمع</span></button></div>'+
  '<p class="su-sound-note" hidden>أصوات الأذان غير متاحة حاليًا.</p><p class="su-msg" role="status"></p>'):'<div class="su-card su-fields"></div>';
 show('<h1>'+title+'</h1>'+content+'<div class="su-foot">'+action("apply","متابعة")+'</div>',"su-detail");
 ov.querySelector('[data-su="apply"]').className="su-main";
 if(k===4){paintSounds();return}
 var S=snd().S;
 if(k===6){
  selectField("طريقة الحساب","method",Object.assign({auto:"تلقائي حسب المدينة"},METHOD_NAMES),P.mUser?P.method:"auto");
  selectField("العصر","asr",{1:"الجمهور",2:"الحنفي"},String(P.asr||1));
 }else if(k===8){
  var mode=localStorage.getItem("wird-theme-mode")||"auto";
  selectField("المظهر","mode",{auto:"تلقائي",device:"حسب الجهاز",light:"نهاري",dark:"ليلي",sepia:"ورقي"},mode==="manual"?(R.classList.contains("dark")?"dark":R.classList.contains("sepia")?"sepia":"light"):mode);
  selectField("حجم النص","size",{90:"صغير",100:"متوسط",115:"كبير"},String(__wirdLook.get().size));
 }else{
  var values=k===5?S.pr:S,labels=k===5?prayerLabels:{morning:"أذكار الصباح",evening:"أذكار المساء"};
  Object.entries(labels).forEach(([key,label])=>{
   var row=document.createElement("label"),input=document.createElement("input");
   input.type="checkbox";input.name=key;input.checked=!!values[key];row.append(input,label);ov.querySelector(".su-fields").append(row);
  });
 }
}
function applyDetail(){
 var val=id=>ov.querySelector("#su-"+id).value;
 if(cur===6){var method=val("method");P.mUser=method==="auto"?0:1;P.method=P.mUser?method:__prayerAutoMethod();P.asr=+val("asr");savePrayer()}
 if(cur===8){window.__setTheme(val("mode"));__wirdLook.set("size",+val("size"))}
 if(cur===5||cur===7){
  var S=snd().S,values=cur===5?S.pr:S;
  var inputs=Array.from(ov.querySelectorAll("input"));
  if(cur===5&&!inputs.some(input=>input.checked)){window.toast&&toast("اختر صلاة واحدة على الأقل");return}
  inputs.forEach(input=>values[input.name]=input.checked);
  localStorage.setItem("wird-push",JSON.stringify(S));
  if(S.on)__wirdPush.sync(true).catch(()=>{});
 }
 back();
}
function go(k){
 stack.push(cur);
 if(k>=4){detail(k);return}
 if(k===2 && (!RD()||!RD().setupSteps().some(step=>!step.ok))){fin();return}
 [geo,adhan,ready,fin][k]();
}
function end(){mark();void setupState(true);stopPv();stack=[];if(listPaint&&RD())RD().off(listPaint);listPaint=null;ov&&ov.remove();ov=null;R.classList.remove("su-on");if(fromSt){fromSt=false;return}/* اتفتح من الإعدادات: نرجع لها، مش للرئيسية */window.__wirdGo&&__wirdGo("home")}
var pv=null,fromSt=false;
function stopPv(){
 if(pv){pv.pause();pv=null}
 var b=ov&&ov.querySelector(".su-play");
 if(b){b.classList.remove("on");b.querySelector("span").textContent="استمع"}
}

document.addEventListener("change",function(e){
 if(!ov||!ov.contains(e.target)||e.target.id!=="su-adhan-sound")return;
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
 var pages={sound:4,prayers:5,calc:6,reminders:7,reading:8};
 if(a==="edit-city"){window.__wirdCity&&__wirdCity(()=>fin())}
 else if(a==="edit-adhan")go(1);
 else if(pages[a])go(pages[a]);
 else if(a==="apply")applyDetail();
 else if(a==="back")back();
 else if(a==="next")go(cur+1);
 else if(a==="city"){window.__wirdCity&&__wirdCity(function(){paintGeo("")})}
 else if(a==="notification-settings"){waitingForSettings=true;RD().act("notifications")}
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
  attempted=true;
  if(current&&(current.ok||current.id==="notifications")){readyState.refresh().then(()=>{if(ov===adhanScreen)go(2)});return}
  b.disabled=true;
  msg.textContent="";
  readyState.act("on").then(function(){
   if(ov!==adhanScreen)return;
   b.disabled=false;
   var step=readyState.steps()[0];
   if(step&&(step.ok||step.id==="notifications")){go(2);return}
   if(window.__WIRD_NATIVE&&step&&!step.ok){
    msg.textContent="لم يتم منح إذن الإشعارات. يمكنك المتابعة لاحقًا أو فتح إعدادات الجهاز.";
    if(!ov.querySelector('[data-su="notification-settings"]'))msg.insertAdjacentHTML("afterend",action("notification-settings","إعدادات الإشعارات"));
    return;
   }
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
window.__openSetup=function(st){fromSt=st===true;verified=false;attempted=false;stack=[];geo()};
/* أجّل الإعداد التلقائي حتى يغادر المستخدم المصحف. */
var autoSetupPending=false;
function showAutoSetup(){
 if(!autoSetupPending||document.getElementById("hajj")||R.dataset.view==="mushaf"||R.classList.contains("reader-open"))return;
 autoSetupPending=false;
 if(!done()&&!ov)geo();
}
__wOnView(showAutoSetup);
window.addEventListener("wird-guide-closed",showAutoSetup);
/* يظهر مرة واحدة للمستخدم الجديد فقط */
function first(){var old=false;try{old=!!(localStorage.getItem("wird-onboarded")||localStorage.getItem("wird-history")||localStorage.getItem("wird-prayer"))}catch(e){}
 // Mirror legacy completion immediately, even if WebView loses its keys before the next start.
 if(old&&!done())mark();
 if(done()){void setupState(true);return}
 // Cold-start plugin work can take longer than the opening animation.
 // Treat missing or failed plugin methods as legacy APKs.
 var probe=window.__WIRD_NATIVE?setupState(false):null;
 setTimeout(async function(){
  var watchdog;
  var saved=probe&&await Promise.race([probe,new Promise(function(resolve){
   watchdog=setTimeout(function(){resolve(false)},10000);
  })]);
  if(watchdog)clearTimeout(watchdog);
  if(saved){
   mark();
   return;
  }
  if(done()||ov)return;
  autoSetupPending=true;showAutoSetup();
 },600)
}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",first):first();
})();

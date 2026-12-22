/*setup*/(function(){
/* مسارا الإعداد الأول وإعادة الضبط من الإعدادات */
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
var quick=false,editing=false,shortVoice=false;
var labels={9:"الترحيب",0:"المدينة",6:"المواقيت",4:"صوت الأذان",1:"الصلوات",2:"الأذونات",7:"الأذكار",10:"وِرد القرآن",8:"المظهر",3:"الملخص"};
function dots(){
 var flow=quick?[9,0,4,1,2,3]:[9,0,6,4,1,2,7,10,8,3];
 return '<div class="su-dots" aria-hidden="true">'+flow.map(k=>'<i class="'+(flow.indexOf(k)<=flow.indexOf(cur)?"on":"")+'"></i>').join("")+'</div>';
}
function modeButton(){
 var night=R.classList.contains("dark");
 return '<button class="su-mode" data-su="theme" aria-label="'+(night?'الوضع النهاري':'الوضع الليلي')+'">'+svg(night?'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>':'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>')+'</button>';
}
function welcome(){
 cur=9;editing=false;
 show('<div class="su-hero"><img src="/logo-word.png" alt="وِرد">'+modeButton()+'<div class="su-arch"></div></div>'+
 '<div class="su-intro"><h1>أهلًا بك في وِرد</h1><p>صلاتك وأذكارك ووِردك من القرآن<br>معك من الفجر إلى آخر اليوم.</p>'+
 '<button class="su-main" data-su="quick">ابدأ الإعداد السريع ←</button>'+action("custom","خصّص وِردك خطوة بخطوة")+
 '<button class="su-link" data-su="restore">استعادة نسخة احتياطية</button></div>',"su-welcome");
}
function cover(photo){return '<div class="su-cover" style="background-image:url(/landing/'+photo+'.webp)"></div>'}
function afterPermissions(){return editing||quick?3:7}
function afterPref(){try{return JSON.parse(localStorage.getItem("wird-after")||"{}")||{}}catch(e){return {}}}
function planLabel(){
 var k=window.__khatma?.load();
 if(!k||k.pos>=604)return "بدون خطة";
 return k.pages?ar(String(k.pages))+" ص يوميًا":"ختمة في "+ar(String(k.days))+" يومًا";
}
function goal(){
 cur=10;
 var k=window.__khatma?.load(),active=k&&k.pos<604;
 var summary="";
 if(active){
  var progress=window.__khatma.plan(k);
  var remaining=window.__khatma.TOT-k.pos;
  var today=progress.ahead?"أكملت وِرد اليوم":
   progress.from===progress.to?"اقرأ صفحة "+ar(String(progress.from)):
   "اقرأ من صفحة "+ar(String(progress.from))+" إلى "+ar(String(progress.to));
  summary='<section class="su-card su-plan" aria-label="خطتك الحالية"><strong>خطتك الحالية محفوظة</strong>'+
   '<p>'+planLabel()+' · المتبقي '+ar(String(remaining))+' صفحة</p>'+
   '<progress max="100" value="'+Math.max(0,Math.min(100,progress.pct))+'" aria-label="تقدّم الختمة"></progress>'+
   '<p><strong>وِرد اليوم</strong> · '+today+'</p></section>';
 }
 show('<h1>وِردك من القرآن</h1>'+cover("book")+(active?summary:'<p>اختر قدرًا تقدر تداوم عليه، أو ابدأ بدون خطة.</p><div class="su-card su-fields"></div>')+
 '<div class="su-foot"><button class="su-main" data-su="apply">متابعة</button></div>',active?"su-detail su-active-plan":"su-detail");
 if(!active)selectField("ابدأ من الفاتحة","plan",{none:"بدون خطة",p1:"صفحة يوميًا",p2:"صفحتان يوميًا",p4:"٤ صفحات يوميًا",d15:"ختمة في ١٥ يومًا",d30:"ختمة في ٣٠ يومًا",d60:"ختمة في ٦٠ يومًا"},"none");
}

function svg(d){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+"</svg>"}

function city(){try{return P.name||"—"}catch(e){return"—"}}

function snd(){var S=window.__wirdPush?__wirdPush.state():{},A=window.__ADHANS||{};return{S:S,A:A,k:S.sound&&A[S.sound]?S.sound:"none"}}
function show(html,cls){
 stopPv();
 if(listPaint&&RD()){RD().off(listPaint);listPaint=null}
 ov&&ov.remove();ov=document.createElement("div");ov.className="su-ov "+cls;
 ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label",labels[cur]);
 ov.innerHTML=cur===9?html:'<div class="su-top"><button type="button" class="su-link" data-su="back">رجوع</button><b>'+labels[cur]+'</b>'+modeButton()+'</div>'+dots()+'<div class="su-body">'+html+'</div>';
 var foot=ov.querySelector(".su-foot");if(foot)ov.append(foot);
 document.body.appendChild(ov);R.classList.add("su-on");
 var h=ov.querySelector("h1");h.setAttribute("tabindex","-1");h.focus({preventScroll:true});
}
function geo(){cur=0;
 show('<h1 id="su-geo-title">أين تصلّي؟</h1><p>اختَر مدينتك لضبط مواقيت الصلاة والقبلة.</p>'+cover("prayer")+
 '<div class="su-card su-cr"><bdi class="su-city"></bdi>'+action("city","تغيير المدينة")+'</div>'+
 '<button type="button" class="su-chip" data-su="locate">تحديد موقعي تلقائيًا</button><p class="su-msg" role="status"></p>'+
 '<h2>مواقيت اليوم</h2><div class="su-t"></div>'+(quick?action("calc","طريقة الحساب والعصر"):"")+
 '<div class="su-foot"><button type="button" class="su-main" data-su="next"></button></div>',"su-geo");
 paintGeo();
}

function paintGeo(msg){
 if(!ov||cur!==0)return;
 var name=city();
 ov.querySelector(".su-city").textContent=name;
 var t=prayerDay(0).t;
 ov.querySelector(".su-t").innerHTML=Object.entries(prayerLabels).map(([id,label])=>'<span>'+label+'<b>'+(isFinite(t[id])?ar(fmtT(t[id])):"—")+'</b></span>').join("");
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
function adhan(){
 cur=1;waitingForSettings=false;
 show('<h1>الأذان في وقته</h1><p>اختَر الصلوات التي تريد التنبيه لها.</p>'+cover("listen")+
 '<div class="su-card su-fields"></div><p>عند التفعيل، نراجع الأذونات المطلوبة على جهازك.</p><p class="su-msg" role="status"></p>'+
 '<div class="su-foot"><button class="su-main" data-su="enable">فعّل تنبيهات الأذان</button><button class="su-link" data-su="later">لاحقًا</button></div>',"su-adhan");
 checks(prayerLabels,snd().S.pr);
}
function sounds(){
 cur=4;shortVoice=/^k/.test(snd().k);
 show('<h1>بأي صوت تحب الأذان؟</h1><p>استمع أولًا، ثم اضغط على اسم المؤذن لاختياره.</p>'+
 '<div class="su-duo">'+action("full","الأذان كاملًا")+action("short","تكبير فقط")+'</div>'+
 '<div class="su-voices"></div><p class="su-msg" role="status"></p><div class="su-foot"><button class="su-main" data-su="apply">متابعة</button></div>',"su-detail");
 paintSounds();
}
function paintSounds(){
 if(!ov||cur!==4)return;
 stopPv();
 var x=snd(),box=ov.querySelector(".su-voices");
 box.replaceChildren();
 ov.querySelector('[data-su="short"]').setAttribute("aria-pressed",String(shortVoice));
 ov.querySelector('[data-su="full"]').setAttribute("aria-pressed",String(!shortVoice));
 Object.entries(x.A).forEach(([key,v])=>{
  if(key!=="none"&&(!v.u||shortVoice!==/^k/.test(key)))return;
  var line=document.createElement("div"),choose=document.createElement("button");
  line.className="su-card su-cr";choose.textContent=v.n.replace(/^تكبير فقط — /,"");
  choose.dataset.su="choose";choose.dataset.id=key;choose.setAttribute("aria-pressed",String(x.k===key));
  line.append(choose);
  if(v.u){
   var listen=document.createElement("button");listen.dataset.su="play";listen.dataset.id=key;
   listen.className="su-play";listen.innerHTML="<span>استمع</span>";listen.setAttribute("aria-label","استمع إلى "+v.n);line.append(listen);
  }
  box.append(line);
 });
 ov.querySelector(".su-msg").textContent=box.children.length<2?"لا توجد أصوات متاحة حاليًا. يمكنك المتابعة بدون صوت.":"";
 ov.querySelector(".su-main").textContent="متابعة · "+(x.A[x.k]?.n||"بدون صوت");
}
window.addEventListener("wird-adhan-sounds",paintSounds);

function ready(){cur=2;
 show('<h1 id="su-permissions-title">أذونات الأذان</h1><p>أكمل الخطوات المطلوبة على جهازك للمساعدة في وصول الأذان في وقته.</p>'+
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

function nextLabel(){
 var now=Date.now();
 for(var i=0;i<2;i++){
  var day=prayerDay(i,now);
  for(var key of Object.keys(prayerLabels)){
   if(day.events[key]>now)return "الصلاة القادمة · "+prayerLabels[key]+" "+ar(fmtT(day.t[key]));
  }
 }
 return "";
}
function fin(){cur=3;verified=false;
 var state=snd().S;
 var reminders=[state.morning,state.evening,state.sleep,afterPref().on].filter(Boolean).length;
 show('<h1 id="su-finish-title">وِرد جاهز</h1>'+
  '<div class="su-cover su-next"><bdi></bdi></div><dl class="su-card su-summary">'+
  '<div><dt>المدينة</dt><dd><button class="su-link" data-su="edit-city" aria-label="تغيير المدينة"><bdi data-su-summary="city"></bdi></button></dd></div>'+
  '<div><dt>تنبيهات الأذان</dt><dd><button class="su-link" data-su="edit-adhan" aria-label="تعديل تنبيهات الأذان"><span data-su-summary="notifications"></span></button></dd></div>'+
  '<div><dt>صوت الأذان</dt><dd><button class="su-link" data-su="sound" aria-label="تغيير صوت الأذان"><bdi data-su-summary="sound"></bdi></button></dd></div>'+
  '<div><dt>المواقيت</dt><dd>'+action("calc","تعديل")+'</dd></div>'+
  '<div><dt>الأذكار</dt><dd>'+action("reminders",ar(reminders)+" من ٤")+'</dd></div>'+
  '<div><dt>وِرد القرآن</dt><dd>'+action("goal",planLabel())+'</dd></div>'+
  '<div><dt>المظهر</dt><dd>'+action("reading",R.classList.contains("dark")?"ليلي":R.classList.contains("sepia")?"ورقي":"نهاري")+'</dd></div></dl>'+action("test","تجربة إشعار")+'<p class="su-summary-note"></p>'+
  '<div class="su-foot"><button type="button" class="su-main" data-su="end">ابدأ وِردك</button></div>',"su-finish");
 ov.setAttribute("aria-labelledby","su-finish-title");
 ov.querySelector(".su-next bdi").textContent=nextLabel();
 ov.querySelector('[data-su="calc"]').textContent=METHOD_NAMES[P.method]||"تلقائي";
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
 ov.querySelector('[data-su="test"]').hidden=!(on&&!pending&&verified);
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
function checks(labels,values){
 Object.entries(labels).forEach(([key,label])=>{
  var row=document.createElement("label"),input=document.createElement("input");
  input.type="checkbox";input.name=key;input.checked=!!values[key];
  row.append(label,input);ov.querySelector(".su-fields").append(row);
 });
}
function detail(k){
 cur=k;
 var title={6:"كيف تُحسب المواقيت؟",7:"تذكير بالأذكار",8:"كيف تفضّل القراءة؟"};
 show('<h1>'+title[k]+'</h1>'+(k===8?'<p>جرّب المظهر وحجم النص هنا.</p>':cover(k===7?"beads":"prayer"))+
 '<div class="su-card su-fields"></div>'+(k===8?'<div class="su-card su-sample">أهلًا بك في وِرد</div>':k===7?'<p>وصول التذكيرات يتطلب تفعيل التنبيهات والسماح بالإشعارات.</p>':'')+
 '<div class="su-foot"><button class="su-main" data-su="apply">متابعة</button></div>',"su-detail");
 if(k===6){
  selectField("طريقة الحساب","method",Object.assign({auto:"تلقائي حسب المدينة"},METHOD_NAMES),P.mUser?P.method:"auto");
  selectField("العصر","asr",{1:"الجمهور",2:"الحنفي"},String(P.asr||1));
 }else if(k===8){
  var mode=localStorage.getItem("wird-theme-mode")||"auto";
  selectField("المظهر","mode",{auto:"تلقائي",device:"حسب الجهاز",light:"نهاري",dark:"ليلي",sepia:"ورقي"},mode==="manual"?(R.classList.contains("dark")?"dark":R.classList.contains("sepia")?"sepia":"light"):mode);
  selectField("حجم النص","size",{90:"صغير",100:"متوسط",115:"كبير"},String(__wirdLook.get().size));
 }else checks({morning:"أذكار الصباح",evening:"أذكار المساء",after:"بعد الصلاة",sleep:"قبل النوم"},Object.assign({},snd().S,{after:afterPref().on}));
}
function saveChecks(){
 var S=snd().S,values=cur===1?S.pr:S,inputs=Array.from(ov.querySelectorAll("input"));
 if(cur===1&&!inputs.some(input=>input.checked)){ov.querySelector(".su-msg").textContent="اختر صلاة واحدة على الأقل";return false}
 inputs.forEach(input=>{
  if(input.name==="after")localStorage.setItem("wird-after",JSON.stringify(Object.assign(afterPref(),{on:input.checked})));
  else values[input.name]=input.checked;
 });
 localStorage.setItem("wird-push",JSON.stringify(S));
 return true;
}
function applyDetail(){
 var val=id=>ov.querySelector("#su-"+id)?.value;
 if(cur===6){var method=val("method");P.mUser=method==="auto"?0:1;P.method=P.mUser?method:__prayerAutoMethod();P.asr=+val("asr");savePrayer()}
 if(cur===7){saveChecks();if(snd().S.on)window.__wTry("adhan sync",()=>__wirdPush.sync(true))}
 if(cur===10&&val("plan")&&val("plan")!=="none"&&!window.__khatma.startSetup(val("plan")))return;
 if(editing||cur===6&&quick){back();return}
 go(({6:4,4:1,7:10,10:8,8:3})[cur]);
}
function openStep(k){
 if(k===6||k===7||k===8)detail(k);
 else ({9:welcome,0:geo,4:sounds,1:adhan,2:ready,10:goal,3:fin})[k]();
}
function go(k){
 stack.push(cur);
 if(k===2&&(!RD()||!RD().setupSteps().some(step=>!step.ok)))k=afterPermissions();
 if(k===3&&editing){while(stack.length&&stack.pop()!==3){}}
 if(k===3)editing=false;
 openStep(k);
}

function end(){mark();void setupState(true);stopPv();stack=[];if(listPaint&&RD())RD().off(listPaint);listPaint=null;ov&&ov.remove();ov=null;R.classList.remove("su-on");if(fromSt){fromSt=false;return}/* اتفتح من الإعدادات: نرجع لها، مش للرئيسية */window.__wirdGo&&__wirdGo("home")}
var pv=null,fromSt=false;
function stopPv(){
 if(pv){pv.pause();pv=null}
 var b=ov&&ov.querySelector(".su-play.on");
 if(b){b.classList.remove("on");b.querySelector("span").textContent="استمع"}
}

function chooseSound(id){
 stopPv();
 var S=snd().S;
 S.sound=id;
 localStorage.setItem("wird-push",JSON.stringify(S));
 if(id==="none")localStorage.setItem("wird-snd-none","1");else localStorage.removeItem("wird-snd-none");
 paintSounds();
 if(S.on)window.__wTry("adhan sync",()=>__wirdPush.sync(true));
}
function changeMode(mode){
 window.__setTheme(mode);
 ov.querySelector(".su-mode").outerHTML=modeButton();
 if(cur===8)ov.querySelector("#su-mode").value=mode;
}
document.addEventListener("change",function(e){
 if(!ov||!ov.contains(e.target))return;
 if(e.target.id==="su-mode")changeMode(e.target.value);
 if(e.target.id==="su-size")__wirdLook.set("size",+e.target.value);
});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-su]");if(!b||!ov||!ov.contains(b))return;e.preventDefault();var a=b.dataset.su;
 var pages={sound:4,calc:6,reminders:7,reading:8,goal:10,"edit-adhan":1};
 if(a==="quick"||a==="custom"){quick=a==="quick";go(0)}
 else if(a==="theme")changeMode(R.classList.contains("dark")?"light":"dark");
 else if(a==="choose")chooseSound(b.dataset.id);
 else if(a==="short"||a==="full"){shortVoice=a==="short";paintSounds()}
 else if(a==="test"){b.disabled=true;__wirdPush.test().then(msg=>{b.textContent=msg}).finally(()=>{b.disabled=false})}
 else if(a==="edit-city"){window.__wirdCity&&__wirdCity(()=>fin())}
 else if(pages[a]){editing=cur===3;go(pages[a])}
 else if(a==="apply")applyDetail();
 else if(a==="back")back();
 else if(a==="next")go(quick?4:6);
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
 else if(a==="restore"&&window.__openSettingsPage){fromSt=true;end();window.__openSettingsPage("st-data")}
 else if(a==="play"){
  var was=b.classList.contains("on");stopPv();if(was)return;
  var sound=snd().A[b.dataset.id];
  if(!sound||!sound.u)return;
  var audio=new Audio(sound.u),status=ov.querySelector(".su-msg");
  pv=audio;var limit=Number(sound.u.split("#t=0,")[1]);if(limit)audio.ontimeupdate=()=>{if(pv===audio&&audio.currentTime>=limit)stopPv()};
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
  if(!saveChecks())return;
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
 else if(a==="later"||a==="fin"){
  if(editing&&a==="later"){back();return}
  stopPv();go(afterPermissions());
 }
 else if(a==="end")end()});
/* زرار الرجوع في الموبايل أثناء المعالج = الشاشة السابقة */
function back(){if(stack.length){stopPv();var prev=stack.pop();editing=stack[stack.length-1]===3;openStep(prev)}}
window.__suBack=function(){
 if(!ov||document.querySelector(".cp-ov:not([hidden])"))return false;
 try{history.pushState(Object.assign({},history.state||{w:1,v:"home"},{w:1,ov:1,ovd:1}),"",location.href)}catch(x){}
 back();
 return true;
};
window.__openSetup=function(st){fromSt=st===true;verified=false;attempted=false;stack=[];welcome()};
/* أجّل الإعداد التلقائي حتى يغادر المستخدم المصحف. */
var autoSetupPending=false;
function showAutoSetup(){
 if(!autoSetupPending||document.getElementById("hajj")||R.dataset.view==="mushaf"||R.classList.contains("reader-open"))return;
 autoSetupPending=false;
 if(!done()&&!ov)welcome();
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



(function(){try{const d=new Date().toISOString().slice(0,10);if(localStorage.getItem("wird-ping")===d)return;let id=localStorage.getItem("wird-anon");if(!id){id=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,"0")).join("");localStorage.setItem("wird-anon",id)}const ua=navigator.userAgent;const os=/android/i.test(ua)?"android":/iphone|ipad|ipod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)?"ios":/windows/i.test(ua)?"windows":/mac/i.test(ua)?"mac":/linux/i.test(ua)?"linux":"other";const sa=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;setTimeout(()=>fetch("/api/ping",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id,os,sa}),keepalive:true}).then(()=>localStorage.setItem("wird-ping",d)).catch(()=>{}),3000)}catch(e){}})();

(function(){
 /* منع إيماءة الرجوع من حافة الشاشة داخل المصحف (آيفون/سفاري) وتحويلها لتقليب صفحة */
 const inMp=()=>{const m=document.querySelector(".mp");return m&&!m.hidden&&m.getClientRects().length>0&&!document.querySelector(".wd-sheet:not([hidden])")};
 document.addEventListener("touchstart",e=>{if(!inMp()||e.touches.length!==1)return;if(e.target.closest&&e.target.closest("button,a,input,select,textarea,label,[role=button],header,.mp-bar,.mp-top,.mp-foot"))return;const x=e.touches[0].clientX,W=innerWidth;if(x<28||x>W-28){if(e.cancelable)e.preventDefault();window.__mpEdge={t:Date.now(),d:(x<28?1:-1)*(localStorage.getItem("wird-swipe")==="ltr"?-1:1)}}},{passive:false,capture:true});
 /* سحب الحافة: نكمل التقليب بأنفسنا لأن منع الإيماءة قد يمنع وصول اللمسة للمسرح */
 let sx=null,sy=0;document.addEventListener("touchstart",e=>{if(!inMp())return;const x=e.touches[0].clientX;if(x<28||x>innerWidth-28){sx=x;sy=e.touches[0].clientY}else sx=null},{capture:true,passive:true});
 document.addEventListener("touchend",e=>{if(sx==null||!inMp())return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;const st=document.querySelector(".mp-stage");sx=null;if(st&&st.contains(e.target))return;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2&&window.__mpFlip){let lt=false;try{lt=localStorage.getItem("wird-swipe")==="ltr"}catch(x){}const fw=lt?dx<0:dx>0;__mpFlip(fw?1:-1)}},{capture:true,passive:true});
 /* overscroll أفقي ممنوع داخل المصحف */
 const s=document.createElement("style");s.textContent=".mp,.mp-stage{overscroll-behavior:contain;touch-action:pan-y pinch-zoom}";document.head.appendChild(s);
})();

(function(){
 const T=m=>typeof toast==="function"&&toast(m);
 const db=()=>new Promise((res,rej)=>{const r=indexedDB.open("wird-files",1);r.onupgradeneeded=()=>r.result.createObjectStore("f");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 const get=k=>db().then(d=>new Promise(res=>{const q=d.transaction("f").objectStore("f").get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}));
 const put=(k,v)=>db().then(d=>new Promise((res,rej)=>{const t=d.transaction("f","readwrite");v==null?t.objectStore("f").delete(k):t.objectStore("f").put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error)}));
 let url=null;const apply=b=>{const A=window.__ADHANS;if(!A)return;if(url){URL.revokeObjectURL(url);url=null}if(b){url=URL.createObjectURL(b.blob);A.custom={n:"صوتي: "+(b.name||"ملف من جهازي").replace(/\.[a-z0-9]+$/i,"").slice(0,28),u:url}}else delete A.custom;window.dispatchEvent(new Event("wird-adhan-sounds"))};
 get("adhan").then(b=>{apply(b);try{const S=JSON.parse(localStorage.getItem("wird-push")||"{}");if(S.sound==="custom"&&!b){S.sound="none";localStorage.setItem("wird-push",JSON.stringify(S))}}catch(e){}}).catch(()=>{});
 const row=()=>{const ad=document.querySelector("#st-adhan");if(!ad||ad.querySelector(".cu-row"))return;const sel=ad.querySelector("#azSound");if(!sel)return;
  const has=()=>!!(window.__ADHANS&&__ADHANS.custom);const syncOpt=()=>{let o=sel.querySelector('option[value="custom"]');if(has()){if(!o){o=document.createElement("option");o.value="custom";sel.appendChild(o)}o.textContent=__ADHANS.custom.n}else if(o)o.remove()};syncOpt();
  try{const S=JSON.parse(localStorage.getItem("wird-push")||"{}");if(S.sound==="custom"&&has())sel.value="custom"}catch(e){}
  const r=document.createElement("div");r.className="st-row cu-row";r.innerHTML='<div class="st-l"><strong>صوت أذان من جهازك</strong><small class="cu-s">'+(has()?"تم إضافة: "+esc(__ADHANS.custom.n.replace(/^صوتي: /,"")):"اختر ملفًا صوتيًا من هاتفك (حتى ١٥ ميجا) ليُستخدم عند الأذان")+'</small></div><div class="st-c"><button type="button" class="btn btn-ghost btn-sm" data-cu="pick">'+(has()?"تغيير":"اختيار ملف")+'</button>'+(has()?'<button type="button" class="btn btn-ghost btn-sm" data-cu="del">حذف</button>':'')+'<input type="file" hidden></div>';
  const host=sel.closest(".st-row")||sel.parentElement;host.after(r);const inp=r.querySelector("input");
  r.addEventListener("click",async e=>{const b=e.target.closest("[data-cu]");if(!b)return;if(b.dataset.cu==="pick")inp.click();else{const wc=sel.value==="custom";await put("adhan",null);apply(null);syncOpt();if(wc){sel.value="none";sel.dispatchEvent(new Event("change",{bubbles:true}))}r.remove();row();T("تم حذف الصوت")}});
  inp.addEventListener("change",async()=>{const f=inp.files&&inp.files[0];if(!f)return;if(f.size>15*1024*1024){T("الملف أكبر من ١٥ ميجا");return}if(!/\.(mp3|m4a|aac|wav|ogg|oga|opus|mp4)$/i.test(f.name)&&!/^audio\//.test(f.type||"")){T("اختر ملفًا صوتيًا (MP3 أو M4A)");inp.value="";return}
   const ok=await new Promise(res=>{const a=new Audio();const u2=URL.createObjectURL(f);a.preload="metadata";a.onloadedmetadata=()=>{URL.revokeObjectURL(u2);res(true)};a.onerror=()=>{URL.revokeObjectURL(u2);res(false)};a.src=u2});if(!ok){T("تعذّر تشغيل هذا الملف، جرّب ملف MP3");return}
   try{const b={blob:f,name:f.name};await put("adhan",b);apply(b);syncOpt();sel.value="custom";sel.dispatchEvent(new Event("change",{bubbles:true}));r.remove();row();T("تم إضافة الصوت واختياره للأذان")}catch(x){T("تعذّر حفظ الملف")}})};
 const esc=t=>String(t).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]);
 row();__wOnDom(()=>{clearTimeout(row.t);row.t=setTimeout(row,150)});
})();

/* قائمة الأذانات من الخادم. بنحفظ آخر نسخة على الجهاز ونشغّل منها فورًا، لكي أول جدولة للأذان (بعد فتح التطبيق بثواني، أو من غير نت)
   ما تتعملش قبل ما الأصوات تتعرف وتنزل كلها تنبيهات صامتة — ده اللي كان موقّف الأذان */
(function(){var K="wird-adhl",init=function(l){const A=window.__ADHANS;if(!A||!Array.isArray(l)||!l.length)return false;window.__ADHL=l;window.__adhanFor=function(p,snd){var L=window.__ADHL||[],m=/^([mk])(\d+)$/.exec(snd||"");if(!m)return null;var a=L.find(function(x){return x.id==+m[2]});if(!a)return null;var U=function(x){return"/media/a/"+x.id+".mp3?v="+(x.size||0)},same=L.filter(function(x){return x.name===a.name});if(m[1]==="k")return a.tk?U(a)+"#t=0,"+a.tk:U(a);if(p==="fajr"){var f=same.find(function(x){return x.fajr});return U(f||a)}var g=same.find(function(x){return!x.fajr});if(g)return U(g);return a.tk?U(a)+"#t=0,"+a.tk:U(a)};var seen={};l=l.filter(function(a){var k=a.name;if(seen[k])return false;seen[k]=1;return true}).map(function(a){var r=window.__ADHL.filter(function(x){return x.name===a.name&&!x.fajr})[0];return r||a});const ar=n=>String(n);l.forEach(a=>{const u="/media/a/"+a.id+".mp3?v="+(a.size||0);var hasF=window.__ADHL.some(function(x){return x.name===a.name&&x.fajr}),hasR=window.__ADHL.some(function(x){return x.name===a.name&&!x.fajr});A["m"+a.id]={n:a.name+(hasF&&hasR?" (عادي + فجر)":hasF?" (أذان الفجر — تكبير فقط لباقي الصلوات)":""),u};if(a.tk)A["k"+a.id]={n:"تكبير فقط — "+a.name,u:u+"#t=0,"+a.tk}});
 try{const S=JSON.parse(localStorage.getItem("wird-push")||"{}");const W=l.find(function(x){return/وديع/.test(x.name)})||l[0];const first=W?(W.tk?"k":"m")+W.id:"none";if(W&&localStorage.getItem("wird-def-v")!=="1"){S.sound=first;localStorage.setItem("wird-push",JSON.stringify(S));localStorage.setItem("wird-def-v","1");try{var M=window.__wirdPush&&__wirdPush.state();if(M)M.sound=first;var sl=document.getElementById("azSound");if(sl)sl.value=first}catch(e){}}if((/^[mk]\d+$/.test(S.sound||"")&&!A[S.sound])||!S.sound||/^(a\d|t\d|e\d|u\d)$/.test(S.sound)||(S.sound==="none"&&!localStorage.getItem("wird-snd-none"))){S.sound=first;localStorage.setItem("wird-push",JSON.stringify(S))}}catch(e){}
 const sel=document.getElementById("azSound");if(sel){Object.entries(A).forEach(([k,v])=>{if(/^[mk]\d+$/.test(k)&&!sel.querySelector('option[value="'+k+'"]')){const o=document.createElement("option");o.value=k;o.textContent=v.n;sel.appendChild(o)}})}window.dispatchEvent(new Event("wird-adhan-sounds"));return true};
 var had="";try{had=localStorage.getItem(K)||"";if(had)init(JSON.parse(had))}catch(e){}
 /* قايمة الأصوات بتتحدّث مرة في اليوم بس (مش كل فتحة) */
 var day=new Date().toISOString().slice(0,10),got=null;try{got=localStorage.getItem("wird-adhl-at")}catch(e){}
 if(!(had&&got===day))fetch("/api/adhans").then(function(r){return r.ok?r.json():null}).then(function(l){if(!Array.isArray(l)||!l.length)return;try{localStorage.setItem("wird-adhl-at",day)}catch(e){}var j=JSON.stringify(l);if(j===had)return;try{localStorage.setItem(K,j)}catch(e){}
  if(init(l))try{window.__wirdPush&&__wirdPush.sync(true)}catch(e){}}).catch(function(){})})();

;document.addEventListener("change",e=>{if(e.target&&e.target.id==="azSound"){try{e.target.value==="none"?localStorage.setItem("wird-snd-none","1"):localStorage.removeItem("wird-snd-none")}catch(x){}}});

(function(){
 const sa=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true||document.documentElement.classList.contains("is-app")||!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());if(sa)return;
 /* الأندرويد: «ثبّت الآن» بينزّل تطبيق وِرد (APK) لأنه أكمل من نسخة المتصفح (الأذان والإشعارات). الآيفون: خطوات الإضافة للشاشة الرئيسية */
 const android=/Android/.test(navigator.userAgent),APK="https://github.com/sam1991102/wird-android/releases/latest/download/wird.apk";
 const touch=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0;const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
 const fromShare=/[?&]i=1/.test(location.search);if(fromShare){try{const u=new URL(location.href);u.searchParams.delete("i");history.replaceState(history.state,"",u.pathname+u.search+u.hash)}catch(e){}}
 const last=+(ls("wird-welcome")||0);if(!touch||(!fromShare&&Date.now()-last<3*864e5))return;
 const I=p=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 const show=()=>{/* متطلعش فوق صفحة المستخدم فاتحها (إعدادات، مصحف، قارئ) */if(document.querySelector(".wl-sheet,.wd-sheet:not([hidden]),#focus:not([hidden]),.su-ov")||[...document.querySelectorAll(".wp-page,.mp")].some(e=>e.offsetWidth))return;ls("wird-welcome",String(Date.now()));document.querySelectorAll(".inst-bar").forEach(b=>b.remove());
  const s=document.createElement("div");s.className="wd-sheet wl-sheet";s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");
  s.innerHTML='<div class="wd-card wl-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button><img src="/icon-192.png" width="72" height="72" alt="" class="wl-ic"><h2 class="wl-h">ثبّت وِرد في ثوانٍ</h2><p class="wl-p">ليعمل كتطبيق على هاتفك — مجاني وبدون إعلانات أو حسابات.</p><ul class="wl-l"><li><span>'+I('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>')+'</span><div><b>تنبيه الأذان في وقته</b><small>حسب مدينتك، مع أذكار الصباح والمساء</small></div></li><li><span>'+I('<path d="M12 7v14M12 7c-2-2-5-3-9-3v14c4 0 7 1 9 3M12 7c2-2 5-3 9-3v14c-4 0-7 1-9 3"/>')+'</span><div><b>المصحف والأذكار بلمسة</b><small>من أيقونة على شاشتك الرئيسية مباشرة</small></div></li><li><span>'+I('<path d="M5 12.5 10 17l9-10"/>')+'</span><div><b>أسرع ويعمل دون إنترنت تقريبًا</b><small>ويتحدّث تلقائيًا بكل جديد</small></div></li></ul><button type="button" class="btn btn-primary wl-go">'+(android?"نزّل التطبيق":"ثبّت الآن")+'</button><button type="button" class="btn btn-ghost wl-later" data-x>لاحقًا</button></div>';
  s.addEventListener("click",e=>{if(e.target===s||e.target.closest("[data-x]")){s.hidden=true;setTimeout(()=>s.remove(),50);return}if(e.target.closest(".wl-go")){s.hidden=true;setTimeout(()=>s.remove(),50);if(android)location.href=APK;else window.__wirdInstall&&__wirdInstall()}});document.body.appendChild(s)};
 setTimeout(show,fromShare?2500:4000);
})();

(function(){const go=()=>{window.__wirdGo&&__wirdGo("library");setCategory("quran");scrollTo({top:0,behavior:"instant"})};window.__openDuas=go;
 /* المظهر في مكان واحد: «تلقائي» (فاتح من الشروق للمغرب)، «الجهاز» (يتبع إعداد الموبايل)، أو يدوي (فاتح/ليلي/سيبيا من app.js) */
 const R=document.documentElement,mq=matchMedia("(prefers-color-scheme: dark)");const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
 if(!ls("wird-theme-v2")){ls("wird-theme-mode","auto");ls("wird-dark",null);ls("wird-sepia",null);ls("wird-theme-v2","1")}if(!ls("wird-theme-mode"))ls("wird-theme-mode","auto");
 const mode=()=>ls("wird-theme-mode")||"auto";
 const meta=()=>{const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=R.classList.contains("dark")?"#0a110e":"#0d2a21"};
 const devDark=()=>typeof window.__sysDark==="boolean"?window.__sysDark:mq.matches;
 const timeDark=()=>{try{const t=prayerDay(0).t,h=__nowH();if(isFinite(t.sunrise)&&isFinite(t.maghrib))return!(h>=t.sunrise&&h<t.maghrib)}catch(e){}return devDark()};
 const apply=()=>{const m=mode();if(m!=="auto"&&m!=="device")return;R.classList.remove("sepia");R.classList.toggle("dark",m==="auto"?timeDark():devDark());meta()};
 apply();__wEvery(60,apply);try{mq.addEventListener("change",apply)}catch(e){mq.addListener&&mq.addListener(apply)}addEventListener("sysdark",apply);document.addEventListener("visibilitychange",()=>{if(!document.hidden)apply()});addEventListener("pageshow",apply);
 /* أزرار «تلقائي» و«الجهاز» جنب أزرار المظهر اليدوية في الإعدادات */
 const OPT=[["auto","تلقائي","تلقائي: فاتح من الشروق للمغرب، وليلي بعد المغرب"],["device","الجهاز","المظهر يتبع إعداد الهاتف (فاتح أو ليلي)"]];
 const paint=s=>{const m=mode(),man=m!=="auto"&&m!=="device";s.querySelectorAll("button").forEach(x=>{const v=x.dataset.v;const want=v==="auto"||v==="device"?String(v===m):(man?null:"false");if(want!==null&&x.getAttribute("aria-checked")!==want)x.setAttribute("aria-checked",want)})};
 const seg=()=>{const t0=document.querySelector('#st-look [data-seg="theme"]'),s=t0&&t0.parentElement;if(!s||s.dataset.tm)return;s.dataset.tm=1;
  let prev=null;OPT.forEach(([v,t,msg])=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.dataset.v=v;b.className="st-auto"+(v==="device"?" st-dev":"");b.textContent=t;
   if(prev)prev.after(b);else s.insertBefore(b,s.firstChild);prev=b;
   b.addEventListener("click",e=>{e.stopPropagation();ls("wird-theme-mode",v);ls("wird-dark",null);ls("wird-sepia",null);apply();paint(s);typeof toast==="function"&&toast(msg)})});
  s.addEventListener("click",e=>{if(!e.target.closest("button"))return;
   if(e.target.closest('[data-seg="theme"]')){ls("wird-theme-mode","manual");setTimeout(()=>paint(s),0)}},true);
  /* app.js بيرسم اختياره اليدوي: نصحّح العلامات بعده لو الوضع تلقائي/الجهاز */
  new MutationObserver(()=>paint(s)).observe(s,{attributes:true,subtree:true,attributeFilter:["aria-checked"]});paint(s)};
 seg();__wOnDom(seg)})();


(function(){
 const T=m=>typeof toast==="function"&&toast(m);const esc=t=>String(t).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]);
 const short=k=>{const Q=window.__QARI||{};const n=(Q[k]&&Q[k][0])||"القارئ";const mj=/\(/.test(n);const base=n.replace(/\s*\(.*$/,"").trim();const w=base.split(" ");const s=/^عبد\s/.test(base)?w.slice(0,2).join(" "):w[w.length-1];return s+(mj?" مجوّد":"")};
 const pick=()=>{const Q=window.__QARI;if(!Q)return;const cur=window.__qk?__qk():"ar.alafasy";document.querySelectorAll(".qr-sheet").forEach(x=>x.remove());const s=document.createElement("div");s.className="wd-sheet qr-sheet";s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");
  s.innerHTML='<div class="wd-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button><div class="tl-h">اختر القارئ</div><div class="qr-list">'+Object.entries(Q).map(([k,v])=>'<button type="button" class="qr-i'+(k===cur?" on":"")+'" data-k="'+k+'"><span>'+esc(v[0])+'</span>'+(k===cur?'<b>✓</b>':'')+'</button>').join("")+'</div></div>';
  s.addEventListener("click",e=>{if(e.target===s||e.target.closest("[data-x]")){s.hidden=true;setTimeout(()=>s.remove(),50);return}const b=e.target.closest("[data-k]");if(!b)return;try{localStorage.setItem("wird-qari",JSON.stringify(b.dataset.k))}catch(x){}s.hidden=true;setTimeout(()=>s.remove(),50);const sel=document.getElementById("qariSel");if(sel)sel.value=b.dataset.k;document.querySelectorAll(".r-qari span").forEach(x=>x.textContent=short(b.dataset.k));window.__mpReplay&&__mpReplay();T("القارئ: "+Q[b.dataset.k][0])});document.body.appendChild(s)};
 window.__pickQari=pick;
 const add=()=>{const p=document.querySelector(".mp .r-play");if(!p||p.parentElement.querySelector(".r-qari"))return;const b=document.createElement("button");b.type="button";b.className="r-qari";b.setAttribute("aria-label","اختيار القارئ");b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>'+esc(short(window.__qk?__qk():"ar.alafasy"))+'</span>';b.onclick=e=>{e.stopPropagation();pick()};p.after(b)};
 add();__wOnDom(()=>{clearTimeout(add.t);add.t=setTimeout(add,150)});
})();

(function(){
 const T=m=>typeof toast==="function"&&toast(m);const ar=__ar;
 const J=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
 const AS=()=>Object.assign({on:false,off:0,after:0},J("wird-alarm")||{});
 const fajrAt=k=>{try{const d=prayerDay(k);const {t,L}=d;const base=Date.UTC(L.y,L.m-1,L.d);return Math.round(base+(t.fajr-L.off)*3600e3)}catch(e){return NaN}};
 window.__alarmEvents=days=>{const s=AS();if(!s.on)return[];const out=[];for(let k=0;k<(days||7);k++){const f=fajrAt(k);if(!isFinite(f))continue;out.push({t:f-s.off*60e3,title:"⏰ منبّه الفجر",body:s.off?"باقي "+ar(s.off)+" دقيقة على أذان الفجر — قم وتوضّأ":"حان وقت صلاة الفجر — الصلاة خير من النوم",tag:"alarm-fajr",url:"/?alarm=1#prayer"});if(s.after>0)out.push({t:f+s.after*60e3,title:"⏰ تذكير: صلاة الفجر",body:"مضى "+ar(s.after)+" دقيقة على أذان الفجر — لا تفوّتك الصلاة قبل الشروق",tag:"alarm-fajr2",url:"/?alarm=1#prayer"})}return out};
 const resync=()=>{try{window.__wirdPush&&__wirdPush.sync&&__wirdPush.sync()}catch(e){}};
 /* شاشة المنبّه */
 let au=null,ctx=null,osc=null,snzT=null;
 const stopSound=()=>{/* في التطبيق: نوقف منبّه الأندرويد كمان */try{window.__WIRD_NATIVE&&window.__wirdNative&&__wirdNative.stop()}catch(e){}try{au&&au.pause()}catch(e){}try{osc&&osc.stop()}catch(e){}osc=null;try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}};
 const beep=()=>{try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.value=880;g.gain.value=0;o.connect(g);g.connect(ctx.destination);const t=ctx.currentTime;for(let i=0;i<600;i++){g.gain.setValueAtTime(.25,t+i*1.2);g.gain.setValueAtTime(0,t+i*1.2+.5)}o.start();osc=o}catch(e){}};
 const play=()=>{if(window.__WIRD_NATIVE)return Promise.resolve();/* في التطبيق الصوت من الأندرويد */let src="";try{const S=JSON.parse(localStorage.getItem("wird-push")||"{}");const A=window.__ADHANS||{};src=(A[S.sound]&&A[S.sound].u)||""}catch(e){}if(src){au=au||new Audio();au.src=src;au.loop=true;return au.play().catch(()=>{beep();return Promise.reject()})}beep();return Promise.resolve()};
 const showAlarm=()=>{if(document.querySelector(".al-ov"))return;const o=document.createElement("div");o.className="al-ov wd-sheet";o.setAttribute("role","alertdialog");o.setAttribute("aria-modal","true");const now=new Date();
  o.innerHTML='<div class="al-in"><div class="al-time">'+ar(now.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}))+'</div><div class="al-t">منبّه الفجر</div><p class="al-p">الصلاة خير من النوم</p><button type="button" class="btn al-play" hidden>تشغيل الصوت</button><button type="button" class="btn al-up">استيقظت ✓</button><button type="button" class="btn btn-ghost al-snz">غفوة ١٠ دقائق</button></div>';
  document.body.appendChild(o);try{navigator.vibrate&&navigator.vibrate([800,300,800,300,800,300,800])}catch(e){}
  play().catch(()=>{o.querySelector(".al-play").hidden=false});
  o.querySelector(".al-play").onclick=e=>{e.target.hidden=true;play()};
  o.querySelector(".al-up").onclick=()=>{stopSound();o.remove();T("تقبّل الله صلاتك")};
  o.querySelector(".al-snz").onclick=()=>{stopSound();o.remove();clearTimeout(snzT);snzT=setTimeout(showAlarm,10*60e3);try{navigator.serviceWorker.ready.then(r=>r.pushManager.getSubscription()).then(s=>s&&fetch("/api/alarm/snooze",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({endpoint:s.endpoint,min:10})}))}catch(e){}T("سيرنّ المنبّه بعد ١٠ دقائق")}};
 window.__showAlarm=showAlarm;
 if(/[?&]alarm=1/.test(location.search)){try{const u=new URL(location.href);u.searchParams.delete("alarm");history.replaceState(history.state,"",u.pathname+u.search+u.hash)}catch(e){}setTimeout(showAlarm,600)}
 /* داخل التطبيق: إن كان مفتوحًا وقت المنبّه */
 let fired=J("wird-alarm-fired")||0;__wEvery(15,()=>{const s=AS();if(!s.on)return;const now=Date.now();for(const f of [fajrAt(0)-s.off*60e3].concat(s.after>0?[fajrAt(0)+s.after*60e3]:[])){if(now>=f&&now-f<90e3&&fired!==f){fired=f;J("wird-alarm-fired",f);showAlarm();break}}});
 navigator.serviceWorker&&navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.type==="alarm")showAlarm()});
 /* الإعدادات */
 const addSet=()=>{const ad=document.querySelector("#st-adhan");if(!ad||document.querySelector("#st-alarm"))return;const s=AS();const sec=document.createElement("section");sec.className="st-sec";sec.id="st-alarm";
  sec.innerHTML='<h2><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.2 1.6M4.5 5.5 7 3.5M19.5 5.5 17 3.5"/></svg>منبّه الفجر</h2><p class="st-note">ينبّهك بإشعار مستمر يهتز حتى تستيقظ، مع زر غفوة. ويرنّ بصوت الأذان المختار إذا كان التطبيق مفتوحًا. يحتاج تفعيل الإشعارات.</p><div class="st-row"><div class="st-l"><strong>تفعيل منبّه الفجر</strong></div><div class="st-c"><label class="st-sw"><input type="checkbox" id="alOn"'+(s.on?" checked":"")+'><span></span></label></div></div><div class="st-row"><div class="st-l"><strong>موعد التنبيه</strong></div><div class="st-c"><select id="alOff">'+[[0,"عند أذان الفجر"],[10,"قبل الأذان بـ١٠ دقائق"],[20,"قبل الأذان بـ٢٠ دقيقة"],[30,"قبل الأذان بنصف ساعة"],[45,"قبل الأذان بـ٤٥ دقيقة"],[60,"قبل الأذان بساعة (قيام الليل)"]].map(([v,l])=>'<option value="'+v+'"'+(s.off===v?" selected":"")+'>'+l+'</option>').join("")+'</select></div></div><div class="st-row"><div class="st-l"><strong>تنبيه ثانٍ بعد الأذان</strong><small>إن لم تستيقظ من الأول</small></div><div class="st-c"><select id="alAfter">'+[[0,"بدون"],[10,"بعد الأذان بـ١٠ دقائق"],[15,"بعد الأذان بـ١٥ دقيقة"],[20,"بعد الأذان بـ٢٠ دقيقة"],[30,"بعد الأذان بنصف ساعة"]].map(([v,l])=>'<option value="'+v+'"'+(s.after===v?" selected":"")+'>'+l+'</option>').join("")+'</select></div></div><div class="st-row"><div class="st-c"><button type="button" class="btn btn-ghost btn-sm" id="alTest">تجربة المنبّه</button></div></div>';
  const after=document.querySelector("#st-dr")||ad;after.after(sec);
  sec.addEventListener("change",e=>{const s=AS();if(e.target.id==="alOn"){s.on=e.target.checked;J("wird-alarm",s);resync();/* أندرويد ١٤+: لازم إذن «ملء الشاشة» لكي المنبّه يظهر فوق شاشة القفل */if(s.on){const pl=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdAdhan;pl&&pl.status&&pl.status().then(st=>{if(st&&st.fullScreen===false)(window.__wConfirm?__wConfirm:function(m){return Promise.resolve(confirm(m))})("اسمح لمنبّه الفجر بالظهور والشاشة مقفلة\nستُفتح صفحة الإعدادات، فعّل منها «العرض على الشاشة كلها» لـ«وِرد».",{ok:"افتح الإعدادات",cancel:"لاحقًا"}).then(y=>{y&&pl.openFullScreenSettings()})}).catch(()=>{})}if(s.on){const p=window.__wirdPush&&__wirdPush.state&&__wirdPush.state();T(p&&!p.on?"فعّل الإشعارات أولًا من قسم الأذان والتنبيهات":"تم تفعيل منبّه الفجر")}else T("تم إيقاف منبّه الفجر")}else if(e.target.id==="alOff"||e.target.id==="alAfter"){s[e.target.id==="alOff"?"off":"after"]=+e.target.value;J("wird-alarm",s);resync();T("تم الحفظ")}});
  sec.querySelector("#alTest").onclick=()=>{/* في التطبيق: نرنّ المنبّه الحقيقي (نفس صوت وإشعار الفجر) */try{if(window.__WIRD_NATIVE&&window.__wirdNative)__wirdNative.test("alarm")}catch(e){}showAlarm()}};
 addSet();__wOnDom(()=>{clearTimeout(addSet.t);addSet.t=setTimeout(addSet,150)});
})();

(function(){
 const $=s=>document.querySelector(s),T=m=>typeof toast==="function"&&toast(m);
 const I=p=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
 const IC={qibla:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',hijri:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',alarm:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.2 1.6M4.5 5.5 7 3.5M19.5 5.5 17 3.5"/>',khatma:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="m9.5 11 2 2 3.5-4"/>',bm:'<path d="M6 3.5h12V21l-6-4-6 4z"/>',hajj:'<path d="M4 7.5 12 4l8 3.5v10L12 21l-8-3.5z"/><path d="M4 7.5 12 11l8-3.5M12 11v10"/>',names:'<path d="M12 3.5 14.4 9l5.9.5-4.5 3.9 1.4 5.8L12 16.1l-5.2 3.1 1.4-5.8L3.7 9.5 9.6 9z"/>'};
 const openAlarm=()=>{window.__openSettingsPage&&__openSettingsPage("st-alarm")};window.__openAlarm=openAlarm;
 const goKh=()=>{__wirdGo("mushaf");setTimeout(()=>{const k=$("#mushafView .kh");k&&k.scrollIntoView({block:"start",behavior:__wScrollBehavior()})},300)};
 const chip=(k,l,fn)=>{const b=document.createElement("button");b.type="button";b.className="sc-chip";b.dataset.k=k;b.innerHTML='<span>'+I(IC[k])+'</span><b>'+l+'</b>';b.onclick=fn;return b};
 const run=()=>{
  /* ١) الرئيسية */
  const main=$("main");const td=$(".tools-day"),hp=$("#homePlus");if(main&&td&&hp&&!td.dataset.re){td.dataset.re=1;td.innerHTML='<div class="sc-row"></div>';const r=td.querySelector(".sc-row");r.append(chip("qibla","القبلة",()=>__openQibla()),chip("hijri","التقويم",()=>__openHijri()),chip("alarm","منبّه الفجر",openAlarm),chip("khatma","الختمة",goKh));hp.after(td)}
  const dotd=[...document.querySelectorAll('main > section[data-v="home"]')].find(s=>!s.classList.contains("ayah-day")&&!s.classList.contains("tools-day")&&!s.classList.contains("hero")&&s.id!=="homePlus"&&s.id!=="stats"&&/ذكر اليوم/.test(s.textContent.slice(0,40)));const hd=$(".hadith-day");if(dotd&&hd&&!dotd.dataset.re){dotd.dataset.re=1;hd.after(dotd)}
  /* الأذكار: الحج والأسماء */
  const li=$("#library .lib-intro");if(li&&!$("#library .lib-more")){const w=document.createElement("div");w.className="pr-tools lib-more";w.append(chip("hajj","الحج والعمرة",()=>__openHajj()),chip("names","أسماء الله الحسنى",()=>__openNames()));li.after(w)}
  /* ٤) الشريط العلوي */
  ["settingsBtn","installBtn"].forEach(id=>{const b=document.getElementById(id);if(b)b.classList.add("tb-hide")});
  /* ١) الإعدادات */
  const st=$(".st");if(st){const ad=$("#st-adhan");if(ad&&!ad.dataset.re){ad.dataset.re=1;const h=ad.querySelector("h2");if(h)h.lastChild.textContent="التنبيهات";}
   if(ad){/* القسم المفتوح في صفحته ما نرجّعوش */const seq=["st-alarm","st-dr","st-fast"].map(id=>document.getElementById(id)).filter(x=>x&&!x.closest(".wp-page"));seq.forEach(s=>s.classList.add("st-sub"));const cur=[...ad.children].filter(x=>seq.includes(x));if(cur.length!==seq.length||cur.some((x,i)=>x!==seq[i])||seq.some(s=>s.nextElementSibling&&!seq.includes(s.nextElementSibling)))seq.forEach(s=>ad.appendChild(s));
    if(!$("#st-fast")){const o=(()=>{try{return Object.assign({on:false,mt:1,white:1,big:1},JSON.parse(localStorage.getItem("wird-hijri")||"{}"))}catch(e){return{on:false,mt:1,white:1,big:1}}})();const s=document.createElement("section");s.className="st-sec st-sub";s.id="st-fast";s.innerHTML='<h2>تذكير الصيام</h2><p class="st-note">إشعار مساء اليوم السابق.</p>'+[["on","تفعيل تذكير الصيام"],["mt","الإثنين والخميس"],["white","الأيام البيض"],["big","عرفة وعاشوراء وتاسوعاء"]].map(([k,l])=>'<div class="st-row"><div class="st-l"><strong>'+l+'</strong></div><div class="st-c"><label class="st-sw"><input type="checkbox" data-hf="'+k+'"'+(o[k]?" checked":"")+'><span></span></label></div></div>').join("");s.addEventListener("change",e=>{const k=e.target.dataset.hf;if(!k)return;let o={};try{o=Object.assign({on:false,mt:1,white:1,big:1},JSON.parse(localStorage.getItem("wird-hijri")||"{}"))}catch(x){}o[k]=k==="on"?e.target.checked:(e.target.checked?1:0);localStorage.setItem("wird-hijri",JSON.stringify(o));try{__wirdPush.sync()}catch(x){}T("تم الحفظ")});ad.appendChild(s)}}
   const rm=$("#st-remind");if(rm)rm.hidden=true;
   const order=["st-adhan","st-qari","st-look","st-data","st-about"];const box=ad&&ad.parentElement;if(box&&!box.dataset.re){box.dataset.re=1;order.forEach(id=>{const s=document.getElementById(id);if(s&&s.parentElement===box)box.appendChild(s)})}
   const q=$("#st-qari h2");if(q&&q.textContent!=="المصحف والقارئ")q.textContent="المصحف والقارئ"}
 };
 run();__wOnDom(()=>{clearTimeout(run.t);run.t=setTimeout(run,120)});
})();


(function(){
 const R=document.documentElement;
 const hijri=()=>{try{return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",{day:"numeric",month:"long"}).format(new Date())}catch(e){return""}};
 const build=()=>{const tb=document.querySelector(".topbar"),inn=tb&&tb.querySelector(".topbar-in");if(!inn||inn.dataset.v2)return;const brand=inn.querySelector(".brand"),menu=document.getElementById("menuBtn"),search=document.getElementById("searchBtn"),pill=document.getElementById("nextPill");if(!brand||!menu||!search)return;
  inn.dataset.v2=1;tb.classList.add("tb2");
  brand.innerHTML='<img class="tb-logo" src="/logo-word.png" alt="وِرد" width="74" height="44"><span class="tb-date">'+hijri()+'</span>';
  const r=document.createElement("div");r.className="tb-row";r.append(menu,brand,search);inn.prepend(r);
  if(pill){const s=document.createElement("a");s.className="tb-strip";s.href="#prayer";s.setAttribute("aria-label","الصلاة القادمة");s.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/></svg>';s.appendChild(pill);s.addEventListener("click",e=>{e.preventDefault();window.__wirdGo&&__wirdGo("prayer")});tb.appendChild(s)}};
 build();__wOnDom(()=>{if(!document.querySelector(".topbar-in[data-v2]"))build()});
 let sc=false;addEventListener("scroll",()=>{const s=scrollY>48;if(s!==sc){sc=s;R.classList.toggle("tb-scrolled",s)}},{passive:true});
 __wEvery(600,()=>{const d=document.querySelector(".tb-date");if(d)d.textContent=hijri()});
})();

(function(){
 const ar=__ar;
 const upd=()=>{const s=document.querySelector(".tb-strip");if(!s)return;let box=s.querySelector(".tb-np");if(!box){box=document.createElement("span");box.className="tb-np";s.appendChild(box)}
  const name=((document.getElementById("nextName")||{}).textContent||"").trim();const pill=((document.getElementById("nextPillText")||{}).textContent||"").trim();const tm=((document.querySelector("#prayerList li.next strong")||{}).textContent||"").trim();
  const rem=name?pill.replace(name,"").trim():pill;const nm=name||pill.split(" ")[0];
  const html='<span class="tb-np-k">الصلاة القادمة</span><b class="tb-np-n">'+nm+'</b>'+(rem?'<span class="tb-np-r">بعد '+String(rem).replace(/\d/g,__ar)+'</span>':'')+(tm?'<span class="tb-np-t">'+tm+'</span>':'');if(box.innerHTML!==html)box.innerHTML=html};
 upd();__wEverySec(upd);__wOnDom(upd);
})();


;(function(){try{function f(){var h=document.getElementById("greetTitle");if(!h||h.querySelector(".g2"))return;var w=h.textContent.trim().split(/\s+/);if(w.length<3)return;var k=Math.floor(w.length/2);h.innerHTML=w.slice(0,k).join(" ")+" <span class=\"g2\">"+w.slice(k).join(" ")+"</span>"}f();var h=document.getElementById("greetTitle");if(h)new MutationObserver(f).observe(h,{childList:true,characterData:true,subtree:true})}catch(e){}})();
;(function(){function f(){var b=document.getElementById("heroStart"),l=document.getElementById("greetLead");if(!b||!l)return;var s=b.querySelector(".hs-sub");if(!s){s=document.createElement("span");s.className="hs-sub";b.appendChild(s)}var t=l.textContent.trim().replace(/^قبل أن تنام:\s*/,"");if(s.textContent!==t)s.textContent=t}f();var l=document.getElementById("greetLead");if(l)new MutationObserver(f).observe(l,{childList:true,characterData:true,subtree:true})})();
;(function(){var SUN='<svg class="ge-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',MOON='<svg class="ge-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 3.5v3M15.5 5h3"/></svg>';function g(){var e=document.getElementById("greetEyebrow");if(!e||e.dataset.done===e.textContent)return;var t=e.textContent;var m=t.match(/(صباح الخير|مساء الخير|طاب يومك)/);if(!m)return;var h=new Date().getHours();var ic=(h>=4&&h<17)?SUN:MOON;e.innerHTML='<span class="ge-t">السلام عليكم — '+m[1]+'</span>'+ic;e.dataset.done=e.textContent}function t(){var h=document.getElementById("greetTitle");/* العنوان ده مخفي في التصميم الحالي: مفيش داعي نقيسه */if(!h||getComputedStyle(h).display==="none")return;var w1=h.querySelector(".w1"),g2=h.querySelector(".g2");if(!g2)return;if(!w1){var tx=h.childNodes[0];if(!tx||tx.nodeType!==3)return;var ws=tx.textContent.trim().split(/\s+/);if(ws.length<2)return;h.innerHTML='<span class="w1">'+ws[0]+'</span> '+ws.slice(1).join(" ")+' '+g2.outerHTML;w1=h.querySelector(".w1");g2=h.querySelector(".g2")}h.style.fontSize="";g2.style.paddingRight="0px";var fs=parseFloat(getComputedStyle(h).fontSize);var ind=w1.getBoundingClientRect().width+fs*0.25;var need=ind+g2.scrollWidth,avail=h.clientWidth;if(need>avail){var k=avail/need*0.98;fs=fs*k;h.style.setProperty("font-size",fs+"px","important");ind=w1.getBoundingClientRect().width+fs*0.25}g2.style.paddingRight=Math.max(0,Math.min(ind,h.clientWidth-g2.scrollWidth))+"px"}function run(){g();t()}requestAnimationFrame(run);setTimeout(run,300);document.fonts&&document.fonts.ready.then(run);addEventListener("resize",run);["greetEyebrow","greetTitle"].forEach(function(i){var e=document.getElementById(i);if(e)new MutationObserver(function(){setTimeout(run,0)}).observe(e,{childList:true,characterData:true,subtree:true})})})();
;(function(){function sa(){return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}function m(){var b=document.getElementById("installBtn"),r=document.querySelector(".tb-row");if(!b||!r)return setTimeout(m,400);if(sa()){b.classList.remove("tb-inst");return}if(b.parentElement!==r)r.appendChild(b);b.classList.remove("tb-hide");b.classList.add("tb-inst");b.hidden=false;b.setAttribute("aria-label","تثبيت التطبيق");b.title="تثبيت التطبيق";if(!b.querySelector("svg"))b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>تثبيت'}m();addEventListener("appinstalled",function(){var b=document.getElementById("installBtn");if(b)b.classList.remove("tb-inst")})})();
;(function(){
/* موقع المواقيت: تحديث تلقائي من موقع الجهاز، واختيار طريقة الحساب حسب البلد.
   الواجهة كلها في 40-prayer-page.js (صفحة «إعدادات المواقيت» ونافذة المدينة في 00f-city.js) */
var FRESH=6*3600e3;
/* أقرب مدينة معروفة (لحد ~١٢ درجة) تحدد طريقة الحساب، وغير كده رابطة العالم الإسلامي */
window.__nearMethod=function(la,lo){try{var b=null,bd=1e9;CITIES.forEach(function(c){var d=Math.hypot(c[2]-la,(c[3]-lo)*Math.cos(la*Math.PI/180));if(d<bd){bd=d;b=c}});return bd<12&&b?b[5]:"mwl"}catch(e){return P.method}};
/* حدّد موقعي: silent=true للتحديث في الخلفية (من غير رسائل) */
window.__wirdGeo=function(silent){return new Promise(function(res){if(!navigator.geolocation){res(false);return}
 navigator.geolocation.getCurrentPosition(function(p){var la=+p.coords.latitude.toFixed(4),lo=+p.coords.longitude.toFixed(4),tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}
  var moved=P.city!=="geo"||P.pick||Math.hypot(la-P.lat,(lo-P.lng)*Math.cos(la*Math.PI/180))>0.03;
  P=Object.assign({},P,moved?{city:"geo",name:"موقعي الحالي",pick:0,lat:la,lng:lo,tz:tz||P.tz}:{},P.mUser?{}:{method:__nearMethod(la,lo)},{geoT:Date.now()});
  savePrayer();try{window.__wirdPush&&__wirdPush.sync(true)}catch(e){}if(!silent&&window.toast)toast("تم ضبط المواقيت حسب موقعك");res(true)},
 function(){if(!silent&&window.toast)toast("تعذّر تحديد موقعك — ابحث عن مدينتك");res(false)},{timeout:15000,maximumAge:3*3600e3})})};
function stale(){return P.city==="geo"&&!P.pick&&(!P.geoT||Date.now()-P.geoT>FRESH)}
function auto(){if(P.pick)return;/* مدينة اختارها المستخدم بنفسه */
 var q=navigator.permissions&&navigator.permissions.query?navigator.permissions.query({name:"geolocation"}):Promise.reject();
 q.then(function(st){if(st.state==="granted"&&(P.city!=="geo"||stale()))__wirdGeo(true)},function(){if(stale())__wirdGeo(true)})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",auto);else setTimeout(auto,300);
document.addEventListener("visibilitychange",function(){if(!document.hidden&&stale())__wirdGeo(true)});
})();
/* إبقاء الشاشة منوّرة في المصحف، وأزرار «ذكر اليوم» */
;(function(){var lock=null,want=false;function nat(on){try{var p=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdAdhan;if(p&&p.keepAwake)p.keepAwake({on:on})}catch(e){}}
async function get(){if(!want||document.hidden)return;nat(true);try{if("wakeLock"in navigator&&!lock){lock=await navigator.wakeLock.request("screen");lock.addEventListener("release",function(){lock=null})}}catch(e){}}
function rel(){nat(false);try{lock&&lock.release()}catch(e){}lock=null}
function chk(){var v=document.documentElement.dataset.view||document.body.dataset.view||"";var on=v==="mushaf"||[].some.call(document.querySelectorAll(".mp-page"),function(p){var r=p.getBoundingClientRect();return p.offsetParent&&r.bottom>0&&r.top<innerHeight});if(on!==want){want=on;on?get():rel()}}
__wOnView(chk);document.addEventListener("visibilitychange",function(){if(!document.hidden&&want)get()});var n=0;__wEverySec(function(){if(!document.hidden&&++n%3===0)chk()});setTimeout(chk,800);window.__wakeState=function(){return{want:want,lock:!!lock}}})();
;(function(){
function daily(){var act=document.querySelector(".daily-card .card-actions");if(!act||document.getElementById("imgDaily"))return;
var img=document.createElement("button");img.id="imgDaily";img.className="btn btn-gold btn-sm";img.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg> شارك كصورة';
img.onclick=function(){var t=document.getElementById("dailyText").textContent,s=document.getElementById("dailySource").textContent;if(window.__shareImg)__shareImg(t,s)};
var nx=document.createElement("button");nx.id="nextDaily";nx.className="btn btn-soft btn-sm";nx.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg> ذكر آخر';
var off=0;nx.onclick=function(){try{var OK={morning:1,evening:1,prayer:1,sleep:1,wake:1,kurb:1,quran:1,jawami:1,istighfar:1,fadail:1,family:1,rizq:1,ilm:1,friday:1,sick:1,daily:1};var pool=(typeof dailyPool!=="undefined"?dailyPool:[]).concat(adhkar.filter(function(t){return /^x2-/.test(t.id)})).filter(function(t){return OK[t.cat]&&t.text.length<230&&/^(اللَّهُمَّ|اللهم|رَبِّ|رب|رَبَّنَا|ربنا|سُبْحَانَ|سبحان|لَا|لا|أَسْتَغْفِرُ|أستغفر|الْحَمْدُ|الحمد|بِسْمِ|بسم|حَسْبِيَ|حسبي|حَسْبُنَا|يَا|يا|أَعُوذُ|أعوذ|أُعِيذُ|رَضِيتُ|أَصْبَحْنَا|أَمْسَيْنَا|وَارْزُقْنَا|اللَّهُ|قُلْ|بَارَكَ)/.test(t.text)});off++;var base=Math.floor(Date.now()/864e5);var it=pool[(base*7+off*13)%pool.length];document.getElementById("dailyText").textContent=it.text;document.getElementById("dailySource").textContent=[it.fadl,it.source].filter(Boolean).join(" — ")}catch(e){}};
act.insertBefore(img,act.firstChild);act.appendChild(nx);act.style.flexWrap="wrap"}
daily();setTimeout(daily,800);})();
;
(function(){
/* حالة الإعدادات */
function st(){var sec=document.getElementById("st-adhan");if(!sec||document.getElementById("stHealth"))return;var S={};try{S=__wirdPush.state()}catch(e){}var perm=("Notification"in window)?Notification.permission:"unsupported";var A={};try{A=JSON.parse(localStorage.getItem("wird-alarm")||"{}")}catch(e){}var geo=typeof P!=="undefined"&&P.city==="geo";
var items=[["الإشعارات",S.on&&perm==="granted","مفعّلة","فعّل",function(){try{__wirdPush.enable().then(re,re)}catch(e){}}],["موقعك للمواقيت",geo,"محدّد تلقائيًا","حدّد",function(){window.__wirdGeo&&__wirdGeo(false).then(re)}],["صوت الأذان",S.sound&&S.sound!=="none","مختار","اختر",function(){var x=document.getElementById("azSound");x&&x.scrollIntoView({block:"center"});x&&x.focus()}],["منبّه الفجر",!!A.on,"مفعّل","فعّل",function(){var x=document.getElementById("st-alarm");x&&x.scrollIntoView({block:"start"})}]];
var ok=items.filter(function(i){return i[1]}).length;var box=document.createElement("section");box.id="stHealth";box.className="st-sec st-health";box.innerHTML='<div class="sh-top"><div class="sh-ring" style="--p:'+Math.round(ok/items.length*100)+'"><b>'+String(ok).replace(/\d/g,__ar)+'/'+"٤"+'</b></div><div><h2>جاهزية وِرد</h2><p class="st-note">'+(ok===items.length?"كل شيء جاهز، وسيصلك الأذان في وقته.":"أكمل هذه الخطوات حتى لا يفوتك أذان.")+'</p></div></div>'+items.map(function(i,k){return'<div class="sh-row '+(i[1]?"ok":"no")+'"><span class="sh-dot">'+(i[1]?"✓":"!")+'</span><span class="sh-n">'+i[0]+'</span>'+(i[1]?'<span class="sh-s">'+i[2]+'</span>':'<button type="button" class="btn btn-gold btn-sm" data-k="'+k+'">'+i[3]+'</button>')+'</div>'}).join("");sec.parentElement.insertBefore(box,sec);box.addEventListener("click",function(e){var b=e.target.closest("[data-k]");if(b)items[+b.dataset.k][4]()})}
function re(){var b=document.getElementById("stHealth");if(b)b.remove();st()}
function run(){st()}run();__wOnDom(function(){clearTimeout(run.t);run.t=setTimeout(run,200)});
})();
;(function(){
function has(cat){try{return cat&&cat!=="all"&&cat!=="mine"&&catItems(cat).length>0}catch(e){return false}}
document.addEventListener("click",function(e){var a=e.target.closest(".cat-tile[data-tile],a[data-cat],.cat-card[data-cat]");if(!a||e.defaultPrevented||window.__noInt)return;if(a.closest("#focus"))return;var cat=a.dataset.tile||a.dataset.cat;if(!has(cat))return;if(a.closest("#stats,.settings,#settings"))return;e.preventDefault();e.stopImmediatePropagation();try{window.__lastCat=cat;openFocus(cat)}catch(x){}},true);
function list(){var cat=(window.F&&F.cat)||window.__lastCat;try{closeFocus(true)}catch(e){}setTimeout(function(){try{if(window.__setView)__setView("library")}catch(e){}var t=document.querySelector('.cat-tile[data-tile="'+cat+'"]');if(t){window.__noInt=1;try{t.click()}finally{window.__noInt=0}}},60)}
function btn(){var cl=document.getElementById("fClose");if(!cl||document.getElementById("fList"))return;var b=document.createElement("button");b.id="fList";b.type="button";b.className=cl.className;b.setAttribute("aria-label","عرض كقائمة");b.title="عرض كقائمة";b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>';cl.parentElement.insertBefore(b,cl);b.addEventListener("click",function(e){e.stopPropagation();list()})}
btn();setTimeout(btn,1000);
/* فتح مباشر من الرابط /morning */
function deep(){/* صفحات الأقسام روابطها عربي (/اذكار-الصباح): السيرفر بيحط اسم القسم في __wirdCat */var p=window.__wirdCat||location.pathname.replace(/^\//,"").replace(/\/$/,"");if(!p||sessionStorage.getItem("wird-deep")===p+location.search)return;if(has(p)&&document.getElementById("focus")&&document.getElementById("focus").hidden){try{openFocus(p)}catch(e){}if(!document.getElementById("focus").hidden)sessionStorage.setItem("wird-deep",p+location.search);window.__deepAt=Math.round(performance.now());}}
(function t(n){try{deep()}catch(e){}var f=document.getElementById("focus");if((!f||f.hidden)&&n<90)requestAnimationFrame(function(){t(n+1)})})(0);setTimeout(deep,900);
})();;(function(){
var RQ=[{"id": "rq-1", "cat": "ruqyah", "text": "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ ۝ ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ ۝ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ ۝ مَـٰلِكِ يَوْمِ ٱلدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ ۝ صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ", "repeat": 7, "fadl": "الفاتحة رُقية، وقرأها الصحابي على اللديغ فبرأ", "source": "سورة الفاتحة — والحديث متفق عليه"}, {"id": "rq-2", "cat": "ruqyah", "text": "ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَـٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَـٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ", "repeat": 3, "fadl": "من قرأها لم يزل عليه من الله حافظ", "source": "سورة البقرة: 255 — رواه البخاري"}, {"id": "rq-3", "cat": "ruqyah", "text": "ءَامَنَ ٱلرَّسُولُ بِمَآ أُنزِلَ إِلَيْهِ مِن رَّبِّهِۦ وَٱلْمُؤْمِنُونَ ۚ كُلٌّ ءَامَنَ بِٱللَّهِ وَمَلَـٰٓئِكَتِهِۦ وَكُتُبِهِۦ وَرُسُلِهِۦ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِۦ ۚ وَقَالُوا۟ سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ ٱلْمَصِيرُ ۝ لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا ٱكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَـٰفِرِينَ", "repeat": 1, "fadl": "من قرأهما في ليلة كفتاه", "source": "سورة البقرة: 285-286 — متفق عليه"}, {"id": "rq-4", "cat": "ruqyah", "text": "قُلْ هُوَ ٱللَّهُ أَحَدٌ ۝ ٱللَّهُ ٱلصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ", "repeat": 3, "fadl": "يقرأ المعوذات وينفث في كفيه ويمسح بهما جسده", "source": "سورة الإخلاص — رواه البخاري"}, {"id": "rq-5", "cat": "ruqyah", "text": "قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ ٱلنَّفَّـٰثَـٰتِ فِى ٱلْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", "repeat": 3, "fadl": "", "source": "سورة الفلق — رواه البخاري"}, {"id": "rq-6", "cat": "ruqyah", "text": "قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ ۝ مَلِكِ ٱلنَّاسِ ۝ إِلَـٰهِ ٱلنَّاسِ ۝ مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ ۝ ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ ۝ مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ", "repeat": 3, "fadl": "", "source": "سورة الناس — رواه البخاري"}, {"id": "rq-7", "cat": "ruqyah", "text": "وَأَوْحَيْنَآ إِلَىٰ مُوسَىٰٓ أَنْ أَلْقِ عَصَاكَ ۖ فَإِذَا هِىَ تَلْقَفُ مَا يَأْفِكُونَ ۝ فَوَقَعَ ٱلْحَقُّ وَبَطَلَ مَا كَانُوا۟ يَعْمَلُونَ ۝ فَغُلِبُوا۟ هُنَالِكَ وَٱنقَلَبُوا۟ صَـٰغِرِينَ ۝ وَأُلْقِىَ ٱلسَّحَرَةُ سَـٰجِدِينَ ۝ قَالُوٓا۟ ءَامَنَّا بِرَبِّ ٱلْعَـٰلَمِينَ ۝ رَبِّ مُوسَىٰ وَهَـٰرُونَ", "repeat": 1, "fadl": "", "source": "سورة الأعراف: 117-122"}, {"id": "rq-8", "cat": "ruqyah", "text": "فَلَمَّآ أَلْقَوْا۟ قَالَ مُوسَىٰ مَا جِئْتُم بِهِ ٱلسِّحْرُ ۖ إِنَّ ٱللَّهَ سَيُبْطِلُهُۥٓ ۖ إِنَّ ٱللَّهَ لَا يُصْلِحُ عَمَلَ ٱلْمُفْسِدِينَ ۝ وَيُحِقُّ ٱللَّهُ ٱلْحَقَّ بِكَلِمَـٰتِهِۦ وَلَوْ كَرِهَ ٱلْمُجْرِمُونَ", "repeat": 1, "fadl": "", "source": "سورة يونس: 81-82"}, {"id": "rq-9", "cat": "ruqyah", "text": "وَأَلْقِ مَا فِى يَمِينِكَ تَلْقَفْ مَا صَنَعُوٓا۟ ۖ إِنَّمَا صَنَعُوا۟ كَيْدُ سَـٰحِرٍ ۖ وَلَا يُفْلِحُ ٱلسَّاحِرُ حَيْثُ أَتَىٰ", "repeat": 1, "fadl": "", "source": "سورة طه: 69"}, {"id": "rq-10", "cat": "ruqyah", "text": "وَنُنَزِّلُ مِنَ ٱلْقُرْءَانِ مَا هُوَ شِفَآءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ ۙ وَلَا يَزِيدُ ٱلظَّـٰلِمِينَ إِلَّا خَسَارًا", "repeat": 1, "fadl": "", "source": "سورة الإسراء: 82"}, {"id": "rq-11", "cat": "ruqyah", "text": "بِسْمِ اللَّهِ (ثلاثًا)، ثم: أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ", "repeat": 7, "fadl": "يضع يده على موضع الألم", "source": "رواه مسلم"}, {"id": "rq-12", "cat": "ruqyah", "text": "أَذْهِبِ الْبَأْسَ رَبَّ النَّاسِ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا", "repeat": 3, "fadl": "كان النبي ﷺ يرقي بها المريض", "source": "متفق عليه"}, {"id": "rq-13", "cat": "ruqyah", "text": "بِسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللَّهُ يَشْفِيكَ، بِسْمِ اللَّهِ أَرْقِيكَ", "repeat": 3, "fadl": "رقية جبريل للنبي ﷺ", "source": "رواه مسلم"}, {"id": "rq-14", "cat": "ruqyah", "text": "أَسْأَلُ اللَّهَ الْعَظِيمَ، رَبَّ الْعَرْشِ الْعَظِيمِ، أَنْ يَشْفِيَكَ", "repeat": 7, "fadl": "لعيادة المريض", "source": "رواه أبو داود والترمذي"}, {"id": "rq-15", "cat": "ruqyah", "text": "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّةِ، مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ", "repeat": 3, "fadl": "", "source": "رواه البخاري"}, {"id": "rq-16", "cat": "ruqyah", "text": "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", "repeat": 3, "fadl": "", "source": "رواه مسلم"}],H={"umrah": [["النية والإحرام من الميقات", "اغتسل وتطيّب في بدنك (لا ثياب الإحرام)، والبس الإزار والرداء الأبيضين للرجل، والمرأة تلبس ما شاءت من الساتر بلا نقاب ولا قفازين. عند الميقات انوِ بقلبك وقل: «لَبَّيْكَ عُمْرَةً»، ثم أكثر من التلبية حتى تصل للكعبة.", 0], ["دخول المسجد الحرام", "قدّم رجلك اليمنى وقل: «بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ». وأوقف التلبية عند بدء الطواف.", 0], ["الطواف — ٧ أشواط", "ابدأ من الحجر الأسود واجعل الكعبة عن يسارك. أشِر للحجر وكبّر في بداية كل شوط. يُسنّ للرجل الاضطباع (كشف الكتف الأيمن) طول الطواف، والرَّمَل في الأشواط الثلاثة الأولى. بين الركن اليماني والحجر: «رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ»، وادعُ بما شئت في باقي الشوط.", 7], ["ركعتا الطواف وزمزم", "صلِّ ركعتين خلف مقام إبراهيم إن تيسّر أو في أي مكان، تقرأ فيهما «الكافرون» ثم «الإخلاص». ثم اشرب من زمزم وادعُ.", 0], ["السعي — ٧ أشواط", "ابدأ بالصفا واقرأ: «إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ»، وقل: «أبدأ بما بدأ الله به». استقبل الكعبة وكبّر وهلّل وادعُ. الذهاب للمروة شوط والرجوع شوط، وتنتهي عند المروة. يُسنّ للرجل الإسراع بين العلمين الأخضرين.", 7], ["الحلق أو التقصير", "الرجل يحلق رأسه (وهو الأفضل) أو يقصّر من جميع شعره، والمرأة تقصّر قدر أنملة من أطراف شعرها. وبذلك تمّت عمرتك وحللت من الإحرام. تقبّل الله منك.", 0]], "hajj": [["أنواع النسك", "التمتّع: عمرة في أشهر الحج ثم الحج من نفس العام، وعليه هدي. القِران: الإحرام بالعمرة والحج معًا، وعليه هدي. الإفراد: الحج وحده بلا هدي. الخطوات التالية للمتمتّع وهو الأشهر.", 0], ["٨ ذو الحجة — يوم التروية", "أحرم بالحج من مكانك وقل: «لَبَّيْكَ حَجًّا»، واذهب إلى منى، وصلِّ بها الظهر والعصر والمغرب والعشاء والفجر، كل صلاة في وقتها قصرًا للرباعية.", 0], ["٩ ذو الحجة — يوم عرفة", "بعد شروق الشمس سِر إلى عرفة، وصلِّ الظهر والعصر جمعًا وقصرًا، ثم تفرّغ للذكر والدعاء حتى الغروب. الوقوف بعرفة ركن الحج الأعظم، وخير الدعاء: «لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ».", 0], ["ليلة مزدلفة", "بعد الغروب انصرف إلى مزدلفة، وصلِّ المغرب والعشاء جمعًا، وبِتْ بها، واجمع ٧ حصيات لجمرة العقبة. ويجوز للضعفة الانصراف بعد منتصف الليل.", 0], ["١٠ ذو الحجة — يوم النحر", "ارمِ جمرة العقبة بسبع حصيات تكبّر مع كل حصاة، ثم اذبح الهدي، ثم احلق أو قصّر، ثم طف طواف الإفاضة واسعَ سعي الحج. بعد الرمي والحلق تتحلّل التحلّل الأول.", 0], ["١١ – ١٣ ذو الحجة — أيام التشريق", "بِتْ بمنى، وارمِ الجمرات الثلاث كل يوم بعد الزوال: الصغرى ثم الوسطى ثم الكبرى، سبع حصيات لكل جمرة مع التكبير، وادعُ بعد الأولى والثانية. ومن تعجّل خرج من منى يوم ١٢ قبل الغروب.", 0], ["طواف الوداع", "آخر عمل قبل مغادرة مكة: طواف سبعة أشواط بلا سعي، ويسقط عن الحائض والنفساء.", 7]], "prep": [["المواقيت", "ذو الحليفة (أبيار علي) لأهل المدينة • الجُحفة (رابغ) لأهل الشام ومصر والمغرب • قرن المنازل (السيل الكبير) لأهل نجد والرياض • يلملم لأهل اليمن • ذات عرق لأهل العراق. ومن كان دون المواقيت أحرم من مكانه، والمسافر بالطائرة يُحرم إذا حاذى الميقات.", 0], ["محظورات الإحرام", "إزالة الشعر وتقليم الأظافر • الطيب • للرجل: تغطية الرأس ولبس المخيط • للمرأة: النقاب والقفازان • قتل الصيد • عقد النكاح • الجماع ومقدماته. ومن فعل شيئًا ناسيًا أو جاهلًا فلا شيء عليه، ويُرجع لأهل العلم في الفدية.", 0]], "pack": ["ملابس الإحرام (قطعتان + احتياطي)", "حزام للإحرام بجيب", "نعال مريحة", "صابون ومناديل بلا رائحة", "مظلة أو قبعة شمس للاستراحة", "زجاجة ماء صغيرة", "أدويتك الشخصية", "شاحن متنقل للموبايل", "حقيبة صغيرة للحصى", "نسخة من الجواز والتصريح", "مبلغ نقدي صغير", "مقص صغير للتقصير"]},D=[["التلبية", "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ", "متفق عليه"], ["بين الركنين", "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", "رواه أبو داود"], ["على الصفا والمروة", "اللَّهُ أَكْبَرُ (ثلاثًا)، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ", "رواه مسلم"], ["يوم عرفة", "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", "رواه الترمذي"], ["عند رمي الجمرات", "اللَّهُ أَكْبَرُ — مع كل حصاة", "رواه البخاري"], ["التكبير في العشر وأيام التشريق", "اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، وَلِلَّهِ الْحَمْدُ", "ثابت عن ابن مسعود رضي الله عنه"], ["شرب زمزم", "مَاءُ زَمْزَمَ لِمَا شُرِبَ لَهُ — فاشرب وادعُ بما تحب", "رواه ابن ماجه"]];
try{if(!categories.some(function(c){return c.id==="ruqyah"}))categories.push({id:"ruqyah",name:"الرقية الشرعية",icon:"۝",desc:"من القرآن والسنة"});RQ.forEach(function(x){if(!adhkar.some(function(a){return a.id===x.id}))adhkar.push(x)})}catch(e){}
var ar=__ar;
var J=function(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},SV=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var root=null;
function page(id,title,sub,html){close(true);root=document.createElement("div");root.className="wp-page";root.id=id;root.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>'+title+'</h1><p>'+sub+'</p></div></header><div class="wp-body">'+html+'</div>';document.body.appendChild(root);document.documentElement.classList.add("wp-open");root.querySelector(".wp-back").onclick=function(){close()};requestAnimationFrame(function(){root&&root.classList.add("in")});try{history.pushState({wp:id},"","/"+id)}catch(e){}requestAnimationFrame(function(){root.classList.add("in")});return root}
function close(silent){if(!root)return;var r=root;root=null;r.remove();document.documentElement.classList.remove("wp-open");if(!silent&&history.state&&history.state.wp)history.back()}
addEventListener("popstate",function(){if(root&&!(history.state&&history.state.wp))close(true)});
/* ===== الحج والعمرة ===== */
function steps(key,list){var done=J("wird-hj-"+key,{});return'<ol class="wp-steps">'+list.map(function(s,i){var laps=s[2];var lc=J("wird-hjl-"+key+i,0);return'<li class="wp-step'+(done[i]?" done":"")+'" data-k="'+key+'" data-i="'+i+'"><button type="button" class="wp-chk" aria-label="تم">'+(done[i]?"✓":ar(i+1))+'</button><div class="wp-st"><h3>'+s[0]+'</h3><p>'+esc(s[1])+'</p>'+(laps?'<div class="wp-laps" data-n="'+laps+'"><button type="button" class="wp-lap">عدّ الأشواط</button><span class="wp-dots">'+Array.from({length:laps},function(_,j){return'<i class="'+(j<lc?"on":"")+'"></i>'}).join("")+'</span><b>'+ar(lc)+' / '+ar(laps)+'</b><button type="button" class="wp-lr" aria-label="إعادة">↺</button></div>':'')+'</div></li>'}).join("")+'</ol>'}
function hajj(tab){tab=tab||J("wird-hj-tab","umrah");var T=[["umrah","العمرة"],["hajj","الحج"],["prep","قبل السفر"],["duas","الأدعية"]];
var body='<div class="wp-tabs">'+T.map(function(t){return'<button type="button" class="wp-tab'+(t[0]===tab?" on":"")+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div><div class="wp-c">';
if(tab==="umrah"||tab==="hajj"){var d=J("wird-hj-"+tab,{}),n=Object.keys(d).filter(function(k){return d[k]}).length,L=H[tab].length;body+='<div class="wp-prog"><span>تقدّمك</span><i><b style="width:'+Math.round(n/L*100)+'%"></b></i><span>'+ar(n)+' / '+ar(L)+'</span><button type="button" class="wp-reset">من جديد</button></div>'+steps(tab,H[tab])}
else if(tab==="prep"){body+=H.prep.map(function(s){return'<section class="wp-card"><h3>'+s[0]+'</h3><p>'+esc(s[1]).split(" • ").join("<br>• ")+'</p></section>'}).join("");var pk=J("wird-hj-pack",{});body+='<section class="wp-card"><h3>قائمة التجهيز</h3><ul class="wp-pack">'+H.pack.map(function(p,i){return'<li><label><input type="checkbox" data-p="'+i+'"'+(pk[i]?" checked":"")+'> '+p+'</label></li>'}).join("")+'</ul></section>'}
else{body+=D.map(function(x){return'<section class="wp-card wp-dua"><h3>'+x[0]+'</h3><p class="wp-ar">'+x[1]+'</p><small>'+x[2]+'</small><button type="button" class="wp-share" data-s="'+esc(x[1])+'" data-r="'+esc(x[2])+'">مشاركة كصورة</button></section>'}).join("")}
body+='<p class="wp-note">ملخّص ميسّر على المشهور عند أهل العلم، وللأحكام الخاصة والفتاوى يُرجع إلى العلماء.</p></div>';
var r=page("hajj","الحج والعمرة","دليلك خطوة بخطوة",body);SV("wird-hj-tab",tab);
r.addEventListener("click",function(e){var t=e.target;var tb=t.closest(".wp-tab");if(tb){hajj(tb.dataset.t);return}
var ck=t.closest(".wp-chk");if(ck){var li=ck.closest(".wp-step"),k=li.dataset.k,o=J("wird-hj-"+k,{});o[li.dataset.i]=!o[li.dataset.i];SV("wird-hj-"+k,o);hajj(k);return}
var lp=t.closest(".wp-lap,.wp-lr");if(lp){var li2=lp.closest(".wp-step"),key="wird-hjl-"+li2.dataset.k+li2.dataset.i,n=+lp.closest(".wp-laps").dataset.n,v=J(key,0);v=lp.classList.contains("wp-lr")?0:Math.min(n,v+1);SV(key,v);try{navigator.vibrate&&navigator.vibrate(v===n?[80,60,80]:30)}catch(x){}if(v===n){var o2=J("wird-hj-"+li2.dataset.k,{});o2[li2.dataset.i]=true;SV("wird-hj-"+li2.dataset.k,o2);window.toast&&toast("أتممت ٧ أشواط")}hajj(li2.dataset.k);return}
if(t.closest(".wp-reset")){var cur=J("wird-hj-tab","umrah");SV("wird-hj-"+cur,{});H[cur].forEach(function(_,i){SV("wird-hjl-"+cur+i,0)});hajj(cur);return}
var sh=t.closest(".wp-share");if(sh&&window.__shareImg){__shareImg(sh.dataset.s,sh.dataset.r);return}});
r.addEventListener("change",function(e){var p=e.target.dataset.p;if(p==null)return;var o=J("wird-hj-pack",{});o[p]=e.target.checked;SV("wird-hj-pack",o)})}
/* ===== الرقية ===== */
function ruqya(){var body='<section class="wp-card wp-how"><h3>كيف أرقي نفسي أو غيري؟</h3><p>• اقرأ بنية الشفاء ويقين أن الشافي هو الله.<br>• اقرأ في كفّيك وانفث فيهما ثم امسح بهما ما استطعت من جسدك، كما كان النبي ﷺ يفعل بالمعوذات.<br>• ضع يدك على موضع الألم عند الدعاء.<br>• لا بأس بالقراءة في ماء ثم شربه أو الاغتسال به.<br>• الرقية سبب، ولا تغني عن مراجعة الطبيب.</p><button type="button" class="btn btn-gold wp-start">ابدأ الرقية متتابعة</button></section><h2 class="wp-sec">من القرآن الكريم</h2>'+RQ.slice(0,10).map(card).join("")+'<h2 class="wp-sec">من السنة النبوية</h2>'+RQ.slice(10).map(card).join("")+'<p class="wp-note">الرقية الشرعية تكون بالقرآن والأدعية الثابتة، بلسان عربي مفهوم، مع الاعتقاد أنها لا تؤثر بذاتها بل بإذن الله.</p>';
var r=page("ruqya","الرقية الشرعية","من القرآن والسنة الصحيحة",body);
r.addEventListener("click",function(e){if(e.target.closest(".wp-start")){close(true);try{openFocus("ruqyah")}catch(x){}return}var sh=e.target.closest(".wp-share");if(sh&&window.__shareImg)__shareImg(sh.dataset.s,sh.dataset.r)})}
function card(x){return'<section class="wp-card wp-rq"><p class="wp-ar">'+x.text.split(" ۝ ").join(' <span class="wp-ay">۝</span> ')+'</p><div class="wp-meta"><span class="wp-rep">'+(x.repeat>1?"يُكرّر "+ar(x.repeat):"مرة")+'</span><small>'+x.source+'</small></div>'+(x.fadl?'<p class="wp-f">'+x.fadl+'</p>':'')+'</section>'}
window.__openHajj=function(){hajj()};window.__openRuqya=ruqya;
/* نقاط الدخول */
document.addEventListener("click",function(e){var a=e.target.closest('[data-tile="hajj"],[data-cat="hajj"],.hj-card,[data-open="hajj"]');if(a&&!a.closest(".wp-page")&&!a.closest("#focus")){e.preventDefault();e.stopImmediatePropagation();hajj();return}var b=e.target.closest('[data-tile="ruqyah"],[data-open="ruqya"]');if(b&&!b.closest(".wp-page")){e.preventDefault();e.stopImmediatePropagation();ruqya()}},true);
var p=location.pathname.replace(/^\/|\/$/g,"");if(p==="hajj"||p==="umrah")setTimeout(hajj,700);if(p==="ruqya"||p==="ruqyah")setTimeout(ruqya,700);
})();
;(function(){
var G=[["اليوم والليلة",["morning","evening","sleep","wake","prayer"]],["الصلاة والمسجد",["adhan","wudu","masjid","friday","istikhara","janaza"]],["أدعية لكل حال",["kurb","istighfar","rizq","family","ilm","jawami","quran","fadail"]],["في يومك",["daily","food","home","travel","market","weather","general"]],["مواسم ومناسبات",["ramadan","hajj","sick","grief"]]];
var ar=__ar;
var N=function(t){return String(t).replace(/[ً-ٰٟۖ-ۭـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase()};
function nm(c){try{return catName(c)}catch(e){var x=categories.find(function(k){return k.id===c});return x?x.name:c}}
function cnt(c){try{return catItems(c).length}catch(e){return 0}}
function pct(c){try{return catPct(c)||0}catch(e){return 0}}
function icon(c){var t=document.querySelector('.cat-tile[data-tile="'+c+'"] svg');return t?t.outerHTML:'<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/></svg>'}
var SH=[["hajj","الحج والعمرة","دليل خطوة بخطوة",'<path d="M4 20V9l8-5 8 5v11z"/><path d="M4 12h16M9 20v-5h6v5"/>'],["ruqya","الرقية الشرعية","من القرآن والسنة",'<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>'],["names","أسماء الله الحسنى","٩٩ اسمًا",'<path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.6L12 15.7 7.1 18.3l.9-5.6-4-3.9 5.6-.8z"/>'],["mine","وِردي الخاص","أذكارك المحفوظة",'<path d="M6 3h12v18l-6-4-6 4z"/>']];
function group(g){var rows=g[1].filter(function(c){return cnt(c)>0});if(!rows.length)return"";return'<section class="l2-grp"><h2 class="l2-g">'+g[0]+'</h2><div class="l2-list">'+rows.map(function(c){var pc=pct(c);return'<button type="button" class="l2-row" data-go="'+c+'"><span class="l2-ic">'+icon(c)+'</span><span class="l2-n">'+nm(c)+'</span><span class="l2-c">'+ar(cnt(c))+'</span>'+(pc>0?'<span class="l2-pb"><i style="width:'+pc+'%"></i></span>':'<span class="l2-pb l2-e"></span>')+'<span class="l2-ch">‹</span></button>'}).join("")+'</div></section>'}
function build(){var L=document.getElementById("library");if(!L)return null;var b=document.getElementById("lib2");if(!b){b=document.createElement("div");b.id="lib2";L.insertBefore(b,L.firstChild);b.addEventListener("click",click);b.addEventListener("input",search)}
var now="morning";try{now=timeCategory()}catch(e){}var p=pct(now),n=cnt(now),done=Math.round(p*n/100);
var h='<h1 class="l2-t">الأذكار</h1>'+
'<button type="button" class="l2-now" data-go="'+now+'"><span class="l2-ring" style="--p:'+p+'"><b>'+(p>=100?"✓":ar(done)+"/"+ar(n))+'</b></span><span class="l2-nt"><small>وقتها الآن</small><strong>'+nm(now)+'</strong><small>'+(p>=100?"تمّت — تقبّل الله":p>0?"تابع من حيث توقفت":"ابدأ الآن")+'</small></span><span class="l2-go">‹</span></button>'+
'<label class="l2-s"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="l2q" placeholder="ابحث في '+ar(adhkar.length)+' ذكر ودعاء…" autocomplete="off"></label><div id="l2r" hidden></div>'+
group(G[0])+
'<div class="l2-sh">'+SH.map(function(s){return'<button type="button" class="l2-shb" data-sp="'+s[0]+'"><span class="l2-si"><svg viewBox="0 0 24 24">'+s[3]+'</svg></span><b>'+s[1]+'</b><small>'+(s[0]==="mine"?(cnt("mine")?ar(cnt("mine"))+" ذكرًا":"اختار أذكارك"):s[2])+'</small></button>'}).join("")+'</div>'+
G.slice(1).map(group).join("")+
'<button type="button" class="l2-all" data-go="all">كل الأذكار ('+ar(adhkar.length)+') ‹</button>';
if(b.__h===h)return b;b.__h=h;/* نفس المحتوى: ما نعيدش البناء (كان بيمسح المربعات لحظة في كل زيارة فتبان بترعش) */
var q=b.querySelector("#l2q"),qv=q?q.value:"";b.innerHTML=h;if(qv){var q2=b.querySelector("#l2q");q2.value=qv;search({target:q2})}return b}
function go(cat,id){try{if(cat==="mine"&&!cnt("mine")){window.toast&&toast("احفظ أذكارك بعلامة ♡ لتظهر هنا");return}openFocus(cat);if(id!=null){var i=F.list.findIndex(function(x){return x.id===id});if(i>=0){F.i=i;renderFocus()}}}catch(e){}}
function click(e){var r=e.target.closest("[data-go]");if(r){e.preventDefault();go(r.dataset.go,r.dataset.id);return}var s=e.target.closest("[data-sp]");if(s){var k=s.dataset.sp;if(k==="hajj")__openHajj&&__openHajj();else if(k==="ruqya")__openRuqya&&__openRuqya();else if(k==="names")__openNames&&__openNames();else go("mine")}}
function search(e){var t=e.target;if(t.id!=="l2q")return;var v=N(t.value.trim()),box=document.getElementById("l2r");document.getElementById("lib2").classList.toggle("l2-searching",!!v);if(!v){box.hidden=true;box.innerHTML="";return}var res=adhkar.filter(function(a){return N(a.text).indexOf(v)>-1||N(nm(a.cat)).indexOf(v)>-1}).slice(0,40);box.hidden=false;box.innerHTML=res.length?res.map(function(a){var tx=a.text.length>110?a.text.slice(0,110)+"…":a.text;return'<button type="button" class="l2-res" data-go="'+a.cat+'" data-id="'+a.id+'"><span>'+tx+'</span><small>'+nm(a.cat)+'</small></button>'}).join(""):'<p class="l2-none">لا توجد نتائج — جرّب كلمة أخرى</p>'}
function mode(){var L=document.getElementById("library");if(!L)return;var sub=L.querySelector(".subbar");var listMode=sub&&getComputedStyle(sub).display!=="none"&&sub.offsetHeight>0;document.documentElement.classList.toggle("lib2-on",!listMode)}
var lastV="";function sync(){mode();var v=document.documentElement.dataset.view;if(v==="library"&&lastV!=="library")build();lastV=v}
build();mode();var tt;new MutationObserver(function(ms){if(ms.every(function(m){return m.target.closest&&m.target.closest("#lib2")}))return;clearTimeout(tt);tt=setTimeout(sync,120)}).observe(document.getElementById("library")||document.body,{attributes:true,subtree:true,attributeFilter:["hidden","class","style"]});__wOnView(function(){clearTimeout(tt);tt=setTimeout(sync,60)});
new MutationObserver(function(){var f=document.getElementById("focus");if(f&&f.hidden&&!document.querySelector("#l2q:focus"))build()}).observe(document.getElementById("focus")||document.body,{attributes:true,attributeFilter:["hidden"]});
})();

;(function(){var ar=__ar;
function pct(c){try{return catPct(c)||0}catch(e){return 0}}
function up(p){if(!p||p.dataset.v3)return;p.dataset.v3=1;[].forEach.call(p.querySelectorAll("[data-open=\"ruqya\"]"),function(x){x.remove()});var im=p.querySelector(".dr-brand img");if(im){im.src="/logo-word.png";im.removeAttribute("width");im.removeAttribute("height");im.className="dr-logo"}var np=p.querySelector(".dr-np");var info=p.querySelector(".dr-info");if(np&&info){info.parentElement.insertBefore(np,info);np.classList.add("dr-np2");var bb=np.querySelector("b");try{var t=document.querySelector(".tb-np-t");var n=document.querySelector(".tb-np-n");if(t&&n&&bb)bb.textContent=n.textContent+" · "+t.textContent}catch(e){}info.remove()}[].forEach.call(p.querySelectorAll(".dr-gh"),function(h){var s=document.createElement("div");s.className="dr-sep";h.replaceWith(s)});var hj=p.querySelector('.dr-i2[data-n="hajj"]');if(hj&&!p.querySelector('[data-n="ruqya"]')){var r=hj.cloneNode(true);r.dataset.n="ruqya";r.id="rqDr";r.querySelector(".dr-l").textContent="الرقية الشرعية";var s=r.querySelector("svg");if(s)s.innerHTML='<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>';hj.after(r);r.addEventListener("click",function(e){e.stopImmediatePropagation();var x=p.querySelector(".dr-x");x&&x.click();setTimeout(function(){window.__openRuqya&&__openRuqya()},150)},true)}}
new MutationObserver(function(){var p=document.querySelector(".dr2 .dr-p");if(p)up(p)}).observe(document.body,{childList:true});})();
;
(function(){var st=document.getElementById("fStage");if(!st)return;var sx=0,sy=0,mv=false,t0=0;
st.addEventListener("touchstart",function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY;mv=false;t0=Date.now()},{passive:true});
st.addEventListener("touchmove",function(e){var t=e.touches[0];if(Math.abs(t.clientX-sx)>10||Math.abs(t.clientY-sy)>10)mv=true},{passive:true});
st.addEventListener("click",function(e){var sel=String(getSelection&&getSelection()||"");if(mv||sel.length>0||e.target.closest(".f-acts")){e.stopImmediatePropagation();mv=false}},true);
var bot=document.querySelector("#focus .focus-bottom");if(!bot||document.getElementById("fActs"))return;
var bar=document.createElement("div");bar.id="fActs";bar.className="f-acts";
var I={fav:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',copy:'<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>',share:'<path d="M4 12v8h16v-8M12 3v12M8 7l4-4 4 4"/>',reset:'<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5"/>'};
var L=[["fav","وِردي"],["img","صورة"],["copy","نسخ"],["share","مشاركة"],["reset","إعادة"]];
bar.innerHTML=L.map(function(x){return'<button type="button" data-a="'+x[0]+'"><svg viewBox="0 0 24 24">'+I[x[0]]+'</svg><span>'+x[1]+'</span></button>'}).join("");
bot.parentElement.insertBefore(bar,bot);
function cur(){try{return F.list[F.i]}catch(e){return null}}
function paint(){var t=cur();if(!t)return;var on=favorites.has(t.id);var b=bar.querySelector('[data-a="fav"]');b.classList.toggle("on",on);b.querySelector("span").textContent=on?"في وِردي":"وِردي"}
bar.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;e.stopPropagation();var t=cur();if(!t)return;var k=b.dataset.a;
if(k==="fav"){favorites.has(t.id)?favorites.delete(t.id):favorites.add(t.id);try{store.set("wird-favorites",[...favorites]);updateFav()}catch(x){}paint();window.toast&&toast(favorites.has(t.id)?"اتضاف لوِردي ✓":"أُزيل من وِردي")}
else if(k==="img"){window.__shareImg&&__shareImg(t.text,[t.fadl,t.source].filter(Boolean).join(" — "))}
else if(k==="copy"){try{copyText(t.text)}catch(x){}}
else if(k==="share"){try{shareText(t.text)}catch(x){}}
else if(k==="reset"){delete progress[t.id];try{saveDay()}catch(x){}renderFocus()}});
var rf=window.renderFocus;new MutationObserver(paint).observe(document.getElementById("fText"),{childList:true,characterData:true,subtree:true});
var h=document.querySelector("#focus .focus-hint");if(h)h.textContent="اضغط على النص أو الدائرة للعدّ، واسحب لقراءة الذكر الطويل";
})();;(function(){
var ar=__ar;
var J=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},SV=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function T(m){window.toast&&toast(m)}
/* ========== ١) أذكار بعد الصلاة ========== */
var AP=function(){return Object.assign({on:false,min:10},J("wird-after",{}))};
var PN={fajr:"الفجر",dhuhr:"الظهر",asr:"العصر",maghrib:"المغرب",isha:"العشاء"};
var prevH=window.__hijriEvents;
window.__hijriEvents=function(days){var out=[];try{out=prevH?(prevH(days)||[]):[]}catch(e){}var s=AP();if(!s.on)return out;var S={};try{S=__wirdPush.state()}catch(e){}var pr=S.pr||{fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1};
 for(var k=0;k<(days||7);k++){var d;try{d=prayerDay(k)}catch(e){break}var t=d.t,L=d.L,base=Date.UTC(L.y,L.m-1,L.d);for(var p in PN){if(!pr[p]||!isFinite(t[p]))continue;out.push({t:Math.round(base+(t[p]-L.off)*3600e3)+s.min*60e3,title:"أذكار بعد صلاة "+(p==="dhuhr"&&d.isFri?"الجمعة":PN[p]),body:"أَسْتَغْفِرُ اللَّهَ (ثلاثًا)، اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ… اضغط لتكمل أذكارك",tag:"after-"+p,url:"/prayer"})}}
 return out};
function apUI(){var sec=document.getElementById("st-adhan");if(!sec||document.getElementById("apOn"))return;var s=AP();var r=document.createElement("div");r.className="st-row";r.innerHTML='<div class="st-l"><strong>تذكير بأذكار بعد الصلاة</strong><small class="st-hint">إشعار بعد كل صلاة يفتح لك أذكار بعد الصلاة مباشرة</small></div><div class="st-c" style="display:flex;gap:8px;align-items:center"><select id="apMin">'+[5,10,15,20,30].map(function(m){return'<option value="'+m+'"'+(m===s.min?" selected":"")+'>بعد '+ar(m)+' د</option>'}).join("")+'</select><label class="st-sw"><input type="checkbox" id="apOn"'+(s.on?" checked":"")+'><span></span></label></div>';var anchor=sec.querySelector(".st-row:last-of-type");(anchor&&anchor.parentElement===sec?anchor.after(r):sec.appendChild(r));
 var sv=function(){var o=AP();o.on=r.querySelector("#apOn").checked;o.min=+r.querySelector("#apMin").value;SV("wird-after",o);try{__wirdPush.sync(true)}catch(e){}T(o.on?"سيصلك تذكير بعد كل صلاة":"أُوقف تذكير ما بعد الصلاة")};r.querySelector("#apOn").onchange=sv;r.querySelector("#apMin").onchange=sv}
/* ========== ٢) نسخة احتياطية ========== */
function dump(){var d={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^wird/.test(k)&&!/wird-deep|wird-native-perm/.test(k))d[k]=localStorage.getItem(k)}return{app:"wird",v:1,at:new Date().toISOString(),data:d}}
function exportB(){var j=JSON.stringify(dump());var name="wird-backup-"+new Date().toISOString().slice(0,10)+".json";var blob=new Blob([j],{type:"application/json"});var f;try{f=new File([blob],name,{type:"application/json"})}catch(e){}
 if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:"نسخة وِرد الاحتياطية"}).catch(function(){dl(blob,name)})}else dl(blob,name);SV("wird-backup-at",Date.now())}
function dl(b,n){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);T("تم حفظ النسخة الاحتياطية")}
function importB(){var i=document.createElement("input");i.type="file";i.accept=".json,application/json,text/plain";i.onchange=function(){var f=i.files[0];if(!f)return;f.text().then(function(t){var o;try{o=JSON.parse(t)}catch(e){return T("هذا الملف ليس نسخة احتياطية من وِرد")}if(!o||o.app!=="wird"||!o.data)return T("هذا الملف ليس نسخة احتياطية من وِرد");(window.__wConfirm?__wConfirm:function(m){return Promise.resolve(confirm(m))})("استرجاع النسخة الاحتياطية؟\nستُستبدل بتقدّمك وإعداداتك الحالية النسخةُ التي اخترتها.",{ok:"استرجاع",danger:true}).then(function(y){if(!y)return;Object.keys(o.data).forEach(function(k){if(/^wird/.test(k))localStorage.setItem(k,o.data[k])});T("تم استرجاع بياناتك، جارٍ إعادة التحميل…");setTimeout(function(){location.reload()},900)})})};i.click()}
function bkUI(){var sec=document.getElementById("st-data");if(!sec||document.getElementById("bkBox"))return;var at=J("wird-backup-at",0);var b=document.createElement("div");b.id="bkBox";b.className="st-row";b.innerHTML='<div class="st-l"><strong>نسخة احتياطية</strong><small class="st-hint">احفظ تقدّمك ووِردك وإعداداتك في ملف، واسترجعها لو غيّرت هاتفك أو مسحت التطبيق.'+(at?"<br>آخر نسخة: "+new Date(at).toLocaleDateString("ar-EG"):"")+'</small></div><div class="st-c" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-gold btn-sm" id="bkSave">حفظ نسخة</button><button type="button" class="btn btn-ghost btn-sm" id="bkLoad">استرجاع</button></div>';var h=sec.querySelector("h2");h?h.after(b):sec.prepend(b);b.querySelector("#bkSave").onclick=exportB;b.querySelector("#bkLoad").onclick=importB}
window.__wirdBackup={export:exportB,import:importB};
function boot(){apUI();bkUI()}
boot();__wOnDom(function(){clearTimeout(boot.t);boot.t=setTimeout(function(){apUI();bkUI()},250)});
})();

;(function(){var ar=__ar;
var J=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},SV=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var PR=["fajr","dhuhr","asr","maghrib","isha"],NM={fajr:"الفجر",dhuhr:"الظهر",asr:"العصر",maghrib:"المغرب",isha:"العشاء"};
function key(d){d=d||new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
var IQ=function(){return Object.assign({fajr:25,dhuhr:20,asr:20,maghrib:10,isha:20},J("wird-iqama",{}))};
/* متابعة الصلوات */
function mark(){var L=document.getElementById("prayerList");if(!L)return;var db=J("wird-salah",{}),day=db[key()]||{};var now=null;try{now=prayerDay(0)}catch(e){}
 PR.forEach(function(p){var li=L.querySelector("li."+p);if(!li)return;var b=li.querySelector(".sl-chk");if(!b){b=document.createElement("button");b.type="button";b.className="sl-chk";b.dataset.p=p;li.appendChild(b)}var past=now&&now.t[p]<=now.L.h;b.classList.toggle("on",!!day[p]);b.disabled=!past&&!day[p];b.setAttribute("aria-label",(day[p]?"صلّيت ":"علّم إنك صلّيت ")+NM[p]);b.textContent=day[p]?"✓":""});
 week()}
function week(){var L=document.getElementById("prayerList");if(!L)return;var w=document.getElementById("slWeek");if(!w){w=document.createElement("div");w.id="slWeek";w.className="sl-week";var x=document.getElementById("pcMore");(x||L).after(w)}
 var db=J("wird-salah",{}),tot=0,dots="";for(var i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var day=db[key(d)]||{},n=PR.filter(function(p){return day[p]}).length;tot+=n;dots+='<i class="'+(n===5?"f":n?"h":"")+(i===0?" t":"")+'"></i>'}
 var h='<span><b>'+ar(tot)+' من '+ar(35)+'</b> صلاة هذا الأسبوع</span><span class="sl-dots" aria-hidden="true">'+dots+'</span>';if(w.dataset.h!==h){w.innerHTML=h;w.dataset.h=h}}
document.addEventListener("click",function(e){var b=e.target.closest(".sl-chk");if(!b)return;e.stopPropagation();var db=J("wird-salah",{}),k=key();db[k]=db[k]||{};db[k][b.dataset.p]=!db[k][b.dataset.p];var keys=Object.keys(db).sort(function(a,b){return new Date(b)-new Date(a)});keys.slice(60).forEach(function(x){delete db[x]});SV("wird-salah",db);try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}mark();if(db[k][b.dataset.p])window.toast&&toast("تقبّل الله صلاتك 🤲")},true);
/* عدّاد الإقامة */
function iq(){var el=document.getElementById("iqLine");var d;try{d=prayerDay(0)}catch(e){return}var q=IQ(),h=d.L.h,cur=null;PR.forEach(function(p){var t=d.t[p];if(isFinite(t)&&h>=t&&h<t+q[p]/60)cur=p});
 var card=document.querySelector("#prayer .prayer-head");if(!card)return;if(!cur){if(el)el.remove();tb(null);return}var left=Math.max(0,Math.round((d.t[cur]+q[cur]/60-h)*3600));var mm=Math.floor(left/60),ss=left%60;var txt="إقامة صلاة "+(cur==="dhuhr"&&d.isFri?"الجمعة":NM[cur])+" بعد "+ar(mm)+":"+ar(String(ss).padStart(2,"0"));
 if(!el){el=document.createElement("div");el.id="iqLine";el.className="iq-line";card.after(el)}el.textContent=txt;tb(txt)}
function tb(t){var s=document.querySelector(".tb-strip");if(!s)return;var x=s.querySelector(".tb-iq");if(!t){if(x)x.remove();s.classList.remove("iq-on");return}if(!x){x=document.createElement("span");x.className="tb-iq";s.appendChild(x)}x.textContent=t;s.classList.add("iq-on")}
/* وقت الإقامة بيتعدّل من «إعدادات المواقيت» (40-prayer-page.js) */
window.__iqama={get:IQ,set:function(o){SV("wird-iqama",o);iq()}};
function run(){mark()}run();__wEverySec(function(){if(!document.hidden)iq()});
var L=document.getElementById("prayerList");if(L)new MutationObserver(function(){clearTimeout(run.t);run.t=setTimeout(mark,50)}).observe(L,{childList:true});
})();
;(function(){
/* ===== أدوات المسلم (v187) — ١١ أداة في صفحة /tools ===== */
var ar=__ar;
var J=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},SV=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var T=function(m){window.toast&&toast(m)};var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
function dk(d){d=d||new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function wk(d){d=d||new Date();var t=new Date(d);t.setHours(0,0,0,0);t.setDate(t.getDate()-((t.getDay()+1)%7));return dk(t)}
var root=null;
function page(id,title,sub,html,back){if(root)root.remove();root=document.createElement("div");root.className="wp-page tl-page";root.id=id;root.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>'+title+'</h1><p>'+sub+'</p></div></header><div class="wp-body">'+html+'</div>';document.body.appendChild(root);document.documentElement.classList.add("wp-open");root.querySelector(".wp-back").onclick=function(){back?back():close()};if(!history.state||!history.state.tl)try{history.pushState({tl:1},"","/tools")}catch(e){}requestAnimationFrame(function(){root&&root.classList.add("in")});return root}
function close(silent){if(!root)return;root.remove();root=null;document.documentElement.classList.remove("wp-open");if(!silent&&history.state&&history.state.tl)history.back()}
addEventListener("popstate",function(){if(root&&!(history.state&&history.state.tl))close(true)});
function streak(){var s=document.getElementById("streakNum");var n=s?+String(s.textContent).replace(/[٠-٩]/g,__en):0;return isFinite(n)?n:0}
var BADGES=[[3,"بداية مباركة","٣ أيام متواصلة"],[7,"أسبوع ذكر","٧ أيام متواصلة"],[30,"شهر المواظبة","٣٠ يومًا"],[100,"المداوم","١٠٠ يوم"],[365,"سنة كاملة","٣٦٥ يومًا"]];
function badgeCheck(){var s=streak(),got=J("wird-badges",{}),nw=null;BADGES.forEach(function(b){if(s>=b[0]&&!got[b[0]]){got[b[0]]=Date.now();nw=b}});if(nw){SV("wird-badges",got);setTimeout(function(){celebrate(nw)},1500)}}
function celebrate(b){var o=document.createElement("div");o.className="tl-cel";o.innerHTML='<div class="tl-cel-c"><div class="tl-medal">'+ar(b[0])+'</div><h3>ما شاء الله! وسام «'+b[1]+'»</h3><p>واظبت على أذكارك '+b[2]+'. «أحب الأعمال إلى الله أدومها وإن قلّ»</p><button type="button" class="btn btn-gold">الحمد لله</button></div>';document.body.appendChild(o);o.querySelector("button").onclick=function(){o.remove()};try{navigator.vibrate&&navigator.vibrate([40,60,40])}catch(e){}}
var CH=["١٠٠ استغفار كل يوم","قراءة سورة الملك قبل النوم","الصلاة على النبي ﷺ ١٠٠ مرة","أذكار الصباح والمساء كل يوم","صفحتان من القرآن يوميًا","التسبيح بعد كل صلاة (٣٣×٣)","صلاة ركعتين الضحى","دعاء لوالديك كل يوم","قيام ركعتين قبل الفجر","سورة الكهف يوم الجمعة + الإكثار من الصلاة على النبي ﷺ"];
function chNow(){var w=wk();var idx=Math.floor(new Date(w).getTime()/6048e5)%CH.length;return{w:w,t:CH[(idx+CH.length)%CH.length]}}
var TI={
streak:'<circle cx="12" cy="9" r="5"/><path d="M8.5 13 7 21l5-2.5 5 2.5-1.5-8"/><path d="m12 6.6.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z"/>',
challenge:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/>',
summary:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
mood:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
plan:'<path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5v13"/>',
sleep:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M15 4h3l-3 3h3"/>',
imsak:'<path d="M3 18h18M6 18a6 6 0 0 1 12 0"/><path d="M12 5v3M5.2 9.2l2 2M18.8 9.2l-2 2"/><path d="M8 21h8"/>',
mosque:'<path d="M4 21V12h16v9M2 21h20"/><path d="M7 12a5 5 0 0 1 10 0"/><path d="M12 7V3.5M10 21v-4a2 2 0 0 1 4 0v4"/>',
zakat:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
qada:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
rahim:'<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0M13.5 20a4 4 0 0 1 8 0"/>'};
var TOOLS=[["streak","الأوسمة والمواظبة","🏅"],["challenge","تحدّي الأسبوع","🎯"],["summary","ملخّص أسبوعك","📊"],["mood","آية لحالك","💚"],["plan","خطة الختم","📖"],["sleep","مؤقّت الاستماع","🌙"],["imsak","إمساكية رمضان","🌅"],["mosque","مساجد قريبة","🕌"],["zakat","حاسبة الزكاة","💰"],["qada","قضاء الصلوات والصيام","🧾"],["rahim","صلة الرحم","🤝"]];
function hub(){var s=streak();var c=chNow();var cd=J("wird-ch",{});var cdn=(cd[c.w]||[]).filter(Boolean).length;
 var h='<div class="tl-hero"><div><small>مواظبتك</small><b>'+ar(s)+' يوم متواصل</b></div><div><small>تحدّي الأسبوع</small><b>'+ar(cdn)+' / ٧</b></div></div><div class="tl-grid">'+TOOLS.map(function(t){return'<button type="button" class="tl-t" data-t="'+t[0]+'"><span class="tl-e"><svg viewBox="0 0 24 24" aria-hidden="true">'+(TI[t[0]]||"")+'</svg></span><b>'+t[1]+'</b></button>'}).join("")+'</div>';
 var r=page("tools","أدوات المسلم","كل ما تحتاجه في مكان واحد",h);r.addEventListener("click",function(e){var b=e.target.closest("[data-t]");if(b)open(b.dataset.t)})}
function sub(id,title,subt,html){var r=page("tl-"+id,title,subt,html,hub);return r}
function open(t){({streak:pStreak,challenge:pCh,summary:pSum,mood:pMood,plan:pPlan,sleep:pSleep,imsak:pImsak,mosque:pMosque,zakat:pZakat,qada:pQada,rahim:pRahim}[t]||hub)()}
function pStreak(){var s=streak(),got=J("wird-badges",{});var h='<section class="wp-card tl-big"><b>'+ar(s)+'</b><small>يوم متواصل في أذكار الصباح والمساء</small></section><div class="tl-badges">'+BADGES.map(function(b){var on=!!got[b[0]]||s>=b[0];return'<div class="tl-b'+(on?" on":"")+'"><span class="tl-medal">'+ar(b[0])+'</span><b>'+b[1]+'</b><small>'+(on?"حصلت عليه ✓":"باقي "+ar(Math.max(0,b[0]-s))+" يوم")+'</small></div>'}).join("")+'</div><p class="wp-note">المواظبة تُحسب بإتمام أذكار الصباح أو المساء كل يوم.</p>';sub("streak","الأوسمة والمواظبة","«أحب الأعمال إلى الله أدومها وإن قلّ»",h)}
function pCh(){var c=chNow(),all=J("wird-ch",{}),d=all[c.w]||[];var days=["السبت","الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"];var today=(new Date().getDay()+1)%7;
 var h='<section class="wp-card"><small class="tl-k">تحدّي هذا الأسبوع</small><h3 class="tl-ch">'+c.t+'</h3><div class="tl-days">'+days.map(function(n,i){return'<button type="button" class="tl-day'+(d[i]?" on":"")+(i===today?" t":"")+'" data-i="'+i+'"'+(i>today?" disabled":"")+'><b>'+(d[i]?"✓":ar(i+1))+'</b><small>'+n+'</small></button>'}).join("")+'</div></section><p class="wp-note">تحدٍّ جديد كل سبت. علّم على كل يوم تنجزه فيه.</p>';
 var r=sub("challenge","تحدّي الأسبوع","خطوة صغيرة كل يوم",h);r.addEventListener("click",function(e){var b=e.target.closest(".tl-day");if(!b||b.disabled)return;var a=J("wird-ch",{});a[c.w]=a[c.w]||[];a[c.w][+b.dataset.i]=!a[c.w][+b.dataset.i];Object.keys(a).sort().slice(0,-8).forEach(function(k){delete a[k]});SV("wird-ch",a);if(a[c.w].filter(Boolean).length===7)T("أتممت تحدّي الأسبوع! بارك الله فيك 🎉");pCh()})}
function weekData(){var sal=J("wird-salah",{}),ns=0,na=0,days=0;var H=null;try{H=hist}catch(e){}for(var i=0;i<7;i++){var d=new Date();d.setDate(d.getDate()-i);var k=dk(d);var s=sal[k]||{};ns+=Object.keys(s).filter(function(x){return s[x]}).length;try{var dd=H&&H[dayKey(d)];if(dd&&dd.done&&dd.done.length){na+=dd.done.length;days++}}catch(e){}}var c=chNow(),cd=(J("wird-ch",{})[c.w]||[]).filter(Boolean).length;return{ns:ns,na:na,days:days,cd:cd,s:streak()}}
function pSum(){var w=weekData();var rows=[["🕌","الصلوات المسجّلة",ar(w.ns)+" / ٣٥"],["📿","أقسام أذكار أتممتها",ar(w.na)],["📅","أيام ذكرت الله فيها",ar(w.days)+" / ٧"],["🎯","تحدّي الأسبوع",ar(w.cd)+" / ٧"],["🔥","مواظبتك",ar(w.s)+" يوم"]];
 var h='<section class="wp-card tl-sum">'+rows.map(function(r){return'<div class="tl-sr"><span>'+r[0]+'</span><b>'+r[1]+'</b><i>'+r[2]+'</i></div>'}).join("")+'</section><button type="button" class="btn btn-gold tl-wide" id="sumShare">شارك ملخّصك كصورة</button>';
 var r=sub("summary","ملخّص أسبوعك","آخر ٧ أيام",h);r.querySelector("#sumShare").onclick=function(){var txt="أسبوعي مع وِرد\nالصلوات: "+ar(w.ns)+" من ٣٥ • أقسام الأذكار: "+ar(w.na)+"\nأيام الذكر: "+ar(w.days)+" من ٧ • المواظبة: "+ar(w.s)+" يوم";window.__shareImg?__shareImg(txt,"«ألا بذكر الله تطمئن القلوب»"):T(txt)}}
var MOOD=[["حزين","😔",["94:5","94:6","12:86","9:40"]],["قلقان","😟",["13:28","65:3","3:173","2:286"]],["فرحان","😊",["14:7","10:58","93:11"]],["محتار","🤔",["2:216","65:2","3:159"]],["مذنب","😢",["39:53","4:110","3:135"]],["مريض","🤒",["26:80","17:82","21:83"]],["وحيد","🫥",["2:186","50:16","20:46"]],["خايف","😨",["9:51","3:175","20:46"]]];
function pMood(){var h='<div class="tl-moods">'+MOOD.map(function(m,i){return'<button type="button" class="tl-m" data-i="'+i+'"><span>'+m[1]+'</span><b>'+m[0]+'</b></button>'}).join("")+'</div><div id="moodOut"></div>';
 var r=sub("mood","آية لحالك","اختر شعورك لتقرأ ما يناسبه",h);r.addEventListener("click",function(e){var b=e.target.closest(".tl-m");if(!b)return;r.querySelectorAll(".tl-m").forEach(function(x){x.classList.toggle("on",x===b)});var m=MOOD[+b.dataset.i];var out=r.querySelector("#moodOut");out.innerHTML='<p class="wp-note">جارٍ التحميل…</p>';Promise.all(m[2].map(function(k){return fetch("https://api.quran.com/api/v4/quran/verses/uthmani?verse_key="+k).then(function(x){return x.json()}).then(function(j){return[k,j.verses[0].text_uthmani]}).catch(function(){return[k,null]})})).then(function(L){out.innerHTML=L.map(function(x){var p=x[0].split(":");return x[1]?'<section class="wp-card wp-rq"><p class="wp-ar">'+x[1]+'</p><div class="wp-meta"><small>سورة رقم '+ar(p[0])+' — آية '+ar(p[1])+'</small><button type="button" class="wp-share" data-s="'+esc(x[1])+'" data-r="'+esc("القرآن الكريم "+ar(x[0]))+'">صورة</button></div></section>':''}).join("")||'<p class="wp-note">تحتاج اتصال بالإنترنت لعرض الآيات.</p>'})});r.addEventListener("click",function(e){var s=e.target.closest(".wp-share");if(s&&window.__shareImg)__shareImg(s.dataset.s,s.dataset.r)})}
function pPlan(){var pl=J("wird-kplan",null);var h;if(!pl){h='<section class="wp-card"><h3>في كم يومًا تريد أن تختم؟</h3><div class="tl-opts">'+[7,10,15,30,60].map(function(d){return'<button type="button" class="tl-o" data-d="'+d+'">'+ar(d)+' يوم</button>'}).join("")+'</div><label class="tl-in">بداية من صفحة <input type="number" id="plStart" min="1" max="604" value="1"></label></section>'}
 else{var day=Math.floor((Date.now()-pl.start)/864e5);var per=Math.ceil((605-pl.from)/pl.days);var a=Math.min(604,pl.from+day*per),b=Math.min(604,a+per-1);var done=Math.min(100,Math.round((a-pl.from)/(605-pl.from)*100));
  h='<section class="wp-card tl-big"><small>وِرد اليوم ('+ar(Math.min(day+1,pl.days))+' من '+ar(pl.days)+')</small><b>صفحة '+ar(a)+' — '+ar(b)+'</b><small>'+ar(per)+' صفحة يوميًا</small><div class="wp-prog"><i><b style="width:'+done+'%"></b></i><span>'+ar(done)+'٪</span></div></section><button type="button" class="btn btn-gold tl-wide" id="plGo" data-p="'+a+'">افتح المصحف على صفحة '+ar(a)+'</button><button type="button" class="btn btn-ghost tl-wide" id="plReset">خطة جديدة</button>'+(day>=pl.days?'<p class="wp-note">انتهت مدة خطتك — ختمة مباركة إن شاء الله 🎉</p>':'')}
 var r=sub("plan","خطة الختم","قسّم القرآن على أيامك",h);r.addEventListener("click",function(e){var o=e.target.closest(".tl-o");if(o){var st=Math.max(1,Math.min(604,+r.querySelector("#plStart").value||1));SV("wird-kplan",{days:+o.dataset.d,from:st,start:new Date().setHours(0,0,0,0)});T("تم إنشاء خطتك");pPlan();return}if(e.target.id==="plReset"){localStorage.removeItem("wird-kplan");pPlan();return}if(e.target.id==="plGo"){var p=+e.target.dataset.p;close();setTimeout(function(){try{__openPage(p)}catch(x){try{__openMushaf()}catch(y){}}},150)}})}
var AUD=window.__wirdAudios||(window.__wirdAudios=new Set());if(!HTMLMediaElement.prototype.__tl){HTMLMediaElement.prototype.__tl=1;var P1=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){AUD.add(this);return P1.apply(this,arguments)}}
var sleepT=null,sleepAt=0;function stopAll(){AUD.forEach(function(a){try{a.pause()}catch(e){}});document.querySelectorAll("audio,video").forEach(function(a){try{a.pause()}catch(e){}});sleepT=null;sleepAt=0;T("انتهى المؤقّت — تصبح على خير 🌙")}
function pSleep(){var left=sleepAt?Math.max(0,Math.round((sleepAt-Date.now())/6e4)):0;var h='<section class="wp-card"><h3>أوقف التلاوة بعد…</h3><div class="tl-opts">'+[10,15,20,30,45,60].map(function(m){return'<button type="button" class="tl-o" data-m="'+m+'">'+ar(m)+' دقيقة</button>'}).join("")+'</div>'+(sleepAt?'<p class="tl-left">المؤقّت شغّال — باقي '+ar(left)+' دقيقة</p><button type="button" class="btn btn-ghost tl-wide" id="slOff">إلغاء المؤقّت</button>':'')+'</section><button type="button" class="btn btn-gold tl-wide" id="slMulk">شغّل سورة الملك</button><p class="wp-note">شغّل أي تلاوة من المصحف، وستتوقف تلقائيًا في الوقت الذي تختاره.</p>';
 var r=sub("sleep","مؤقّت الاستماع","استمع للقرآن وأنت تنام",h);r.addEventListener("click",function(e){var o=e.target.closest(".tl-o");if(o){clearTimeout(sleepT);var m=+o.dataset.m;sleepAt=Date.now()+m*6e4;sleepT=setTimeout(stopAll,m*6e4);T("ستتوقف التلاوة بعد "+ar(m)+" دقيقة");pSleep();return}if(e.target.id==="slOff"){clearTimeout(sleepT);sleepT=null;sleepAt=0;pSleep();return}if(e.target.id==="slMulk"){close();setTimeout(function(){try{__openSurahN(67)}catch(x){try{__openPage(562)}catch(y){}}},150)}})}
function pImsak(){var rows="";try{for(var k=0;k<30;k++){var d=prayerDay(k);var dt=new Date(Date.now()+864e5*k);var hj="";try{hj=new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",{day:"numeric",month:"short"}).format(dt)}catch(e){}rows+='<tr'+(k===0?' class="t"':'')+'><td>'+hj+'<small>'+dt.toLocaleDateString("ar-EG",{weekday:"short",day:"numeric",month:"numeric"})+'</small></td><td>'+fmtT(d.t.fajr-10/60)+'</td><td>'+fmtT(d.t.fajr)+'</td><td>'+fmtT(d.t.maghrib)+'</td></tr>'}}catch(e){rows='<tr><td colspan="4">تعذّر حساب المواقيت</td></tr>'}
 var h='<section class="wp-card tl-tbl"><table><thead><tr><th>اليوم</th><th>الإمساك</th><th>الفجر</th><th>الإفطار</th></tr></thead><tbody>'+rows+'</tbody></table></section><p class="wp-note">حسب موقعك وطريقة الحساب في إعدادات المواقيت. الإمساك قبل الفجر بعشر دقائق احتياطًا.</p>';sub("imsak","إمساكية الـ٣٠ يومًا","السحور والإفطار حسب موقعك",h)}
function pMosque(){var la=(typeof P!=="undefined"&&P.lat)||21.42,lo=(typeof P!=="undefined"&&P.lng)||39.82;var u="https://www.google.com/maps/search/"+encodeURIComponent("مسجد")+"/@"+la+","+lo+",15z";var h='<section class="wp-card tl-big"><span style="font-size:46px">🕌</span><b>أقرب المساجد إليك</b><small>'+(typeof P!=="undefined"&&P.city==="geo"?"حسب موقعك الحالي":"حسب مدينتك: "+(typeof P!=="undefined"&&P.name||""))+'</small></section><a class="btn btn-gold tl-wide" href="'+u+'" target="_blank" rel="noopener">افتح الخريطة</a><p class="wp-note">تفتح خرائط جوجل على المساجد القريبة، ويمكنك اختيار أي مسجد وبدء الملاحة.</p>';sub("mosque","مساجد قريبة","",h)}
function pZakat(){var z=J("wird-zakat",{});var f=function(k,l,u){return'<label class="tl-in">'+l+'<input type="number" inputmode="decimal" min="0" data-k="'+k+'" value="'+esc(z[k]||"")+'" placeholder="٠"><small>'+u+'</small></label>'};
 var h='<section class="wp-card">'+f("cash","النقود والأرصدة والمدّخرات","بعملتك")+f("gold","ذهب (عيار ٢٤ أو ما يعادله)","جرام")+f("silver","فضة","جرام")+f("gp","سعر جرام الذهب اليوم","بعملتك")+f("sp","سعر جرام الفضة اليوم","بعملتك — اختياري")+'</section><section class="wp-card tl-big" id="zOut"></section><p class="wp-note">النصاب ٨٥ جرام ذهب، والزكاة ٢٫٥٪ مما حال عليه الحول. هذا حساب تقريبي، وللحالات الخاصة (عروض التجارة، الديون) يُرجع لأهل العلم.</p>';
 var r=sub("zakat","حاسبة الزكاة","ربع العشر مما بلغ النصاب",h);function calc(){var v={};r.querySelectorAll("[data-k]").forEach(function(i){v[i.dataset.k]=i.value});SV("wird-zakat",v);var gp=+v.gp||0,sp=+v.sp||0;var tot=(+v.cash||0)+(+v.gold||0)*gp+(+v.silver||0)*sp;var nis=85*gp;var out=r.querySelector("#zOut");if(!gp){out.innerHTML='<small>أدخل سعر جرام الذهب لحساب النصاب</small>';return}var fmt=function(n){return ar(Math.round(n).toLocaleString("en-US"))};out.innerHTML=tot>=nis?'<small>إجمالي ما تملك '+fmt(tot)+' — بلغ النصاب ('+fmt(nis)+')</small><b>زكاتك: '+fmt(tot*0.025)+'</b>':'<small>إجمالي ما تملك '+fmt(tot)+'</small><b>لم يبلغ النصاب</b><small>النصاب الحالي: '+fmt(nis)+'</small>'}r.addEventListener("input",calc);calc()}
var QK=[["fajr","الفجر"],["dhuhr","الظهر"],["asr","العصر"],["maghrib","المغرب"],["isha","العشاء"],["fast","أيام صيام"]];
function pQada(){var q=J("wird-qada",{});var h='<section class="wp-card">'+QK.map(function(k){return'<div class="tl-q"><b>'+k[1]+'</b><button type="button" data-k="'+k[0]+'" data-d="-1">−</button><span>'+ar(q[k[0]]||0)+'</span><button type="button" data-k="'+k[0]+'" data-d="1">+</button><button type="button" class="tl-q10" data-k="'+k[0]+'" data-d="10">+١٠</button></div>'}).join("")+'</section><p class="wp-note">سجّل ما عليك بزر (+)، وكلما قضيت صلاة أو يومًا اضغط (−). البيانات محفوظة على جهازك فقط.</p>';
 var r=sub("qada","قضاء الصلوات والصيام","سجّل ما عليك وتابع القضاء",h);r.addEventListener("click",function(e){var b=e.target.closest("[data-k]");if(!b)return;var o=J("wird-qada",{});o[b.dataset.k]=Math.max(0,(o[b.dataset.k]||0)+(+b.dataset.d));SV("wird-qada",o);if(+b.dataset.d<0&&o[b.dataset.k]===0)T("ما شاء الله، أتممت قضاء "+QK.find(function(x){return x[0]===b.dataset.k})[1]+" 🤍");pQada()})}
var RD=["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
function pRahim(){var L=J("wird-rahim",[]);var h='<section class="wp-card"><h3>من تودّ أن نذكّرك بالتواصل معه؟</h3><div class="tl-add"><input type="text" id="rhN" placeholder="مثال: أمي، أخي محمد" maxlength="30"><select id="rhD">'+RD.map(function(d,i){return'<option value="'+i+'"'+(i===5?" selected":"")+'>'+d+'</option>'}).join("")+'</select><button type="button" class="btn btn-gold btn-sm" id="rhAdd">إضافة</button></div></section>'+(L.length?'<section class="wp-card">'+L.map(function(x,i){return'<div class="tl-r"><b>'+esc(x.n)+'</b><small>كل '+RD[x.d]+' الساعة ٨ م</small><button type="button" data-del="'+i+'" aria-label="حذف">×</button></div>'}).join("")+'</section>':'')+'<p class="wp-note">سيصلك تذكير أسبوعي بالتواصل معه. يحتاج تفعيل الإشعارات.</p>';
 var r=sub("rahim","صلة الرحم","«من أحبّ أن يُبسط له في رزقه… فليصل رحمه»",h);r.addEventListener("click",function(e){if(e.target.id==="rhAdd"){var n=r.querySelector("#rhN").value.trim();if(!n)return;var l=J("wird-rahim",[]);l.push({n:n,d:+r.querySelector("#rhD").value});SV("wird-rahim",l.slice(0,15));try{__wirdPush.sync(true)}catch(x){}T("سنذكّرك بالتواصل مع "+n);pRahim();return}var d=e.target.closest("[data-del]");if(d){var l2=J("wird-rahim",[]);l2.splice(+d.dataset.del,1);SV("wird-rahim",l2);try{__wirdPush.sync(true)}catch(x){}pRahim()}})}
var prevH=window.__hijriEvents;window.__hijriEvents=function(days){var out=[];try{out=prevH?(prevH(days)||[]):[]}catch(e){}var now=new Date();var L=J("wird-rahim",[]);if(L.length){for(var k=0;k<(days||7)+1;k++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+k,20,0);L.forEach(function(x,i){if(d.getDay()===x.d)out.push({t:d.getTime(),title:"صلة الرحم 🤝",body:"تواصل مع "+x.n+" اليوم — «من سرّه أن يُبسط له في رزقه فليصل رحمه»",tag:"rahim-"+i,url:"/tools"})})}}
 var c=chNow();var cd=J("wird-ch",{})[c.w]||[];for(var j=0;j<(days||7);j++){var dd=new Date(now.getFullYear(),now.getMonth(),now.getDate()+j,21,30);var idx=(dd.getDay()+1)%7;if(!cd[idx]&&J("wird-ch-remind",1))out.push({t:dd.getTime(),title:"تحدّي الأسبوع 🎯",body:c.t+" — سجّل إنجاز اليوم",tag:"ch-"+j,url:"/tools"})}
 return out};
window.__openTools=hub;
function drawer(){var p=document.querySelector(".dr2 .dr-p");if(!p||p.querySelector('[data-n="tools"]'))return;var rq=p.querySelector('[data-n="ruqya"]')||p.querySelector('[data-n="hajj"]');if(!rq)return;var b=rq.cloneNode(true);b.dataset.n="tools";b.removeAttribute("id");var l=b.querySelector(".dr-l");if(l)l.textContent="أدوات المسلم";var s=b.querySelector("svg");if(s)s.innerHTML='<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>';rq.parentElement.insertBefore(b,rq.parentElement.firstChild);b.addEventListener("click",function(e){e.stopImmediatePropagation();var x=p.querySelector(".dr-x");x&&x.click();setTimeout(hub,150)},true)}
function lib(){var sh=document.querySelector("#lib2 .l2-sh");if(!sh||sh.querySelector('[data-sp="tools"]'))return;var b=document.createElement("button");b.type="button";b.className="l2-shb l2-tools";b.dataset.sp="tools";b.innerHTML='<span class="l2-si"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg></span><b>أدوات المسلم</b><small>زكاة، إمساكية، ختمة…</small>';sh.appendChild(b);b.addEventListener("click",function(e){e.stopImmediatePropagation();hub()},true)}
__wOnDom(function(){clearTimeout(drawer.t);drawer.t=setTimeout(function(){drawer();lib()},0)});
setTimeout(badgeCheck,4000);document.addEventListener("visibilitychange",function(){if(!document.hidden)setTimeout(badgeCheck,2000)});
if(location.pathname.replace(/^\/|\/$/g,"")==="tools")setTimeout(hub,800);
})();;(function(){
/* ===== إصلاحات عامة (v189–v191) ===== */
var p=location.pathname.replace(/^\/|\/$/g,'');var M={ruqya:'__openRuqya',names:'__openNames'};
if(M[p])setTimeout(function(){if(!document.querySelector('.wp-page')&&typeof window[M[p]]==='function')window[M[p]]()},900);
var f=document.getElementById('bkFile');if(f&&!f.getAttribute('aria-label'))f.setAttribute('aria-label','اختيار ملف النسخة الاحتياطية');
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(function(x){if(!x)navigator.storage.persist()})}catch(e){}
function fri(){var s=document.getElementById("season");if(!s||s.hidden||!/الجمعة/.test(s.textContent))return;try{var d=prayerDay(0);var n=new Date();var h=n.getHours()+n.getMinutes()/60;if(n.getDay()===5&&h>=d.t.maghrib)s.hidden=true}catch(e){}}
setTimeout(fri,1500);__wEvery(60,fri);
})();
;(function(){/* استكمال الأذكار من آخر مكان */
var J=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
var SV=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var ar=__ar;
var T=function(m){try{toast(m)}catch(e){}};
function today(){var d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
/* ---------- ١) التكملة من آخر مكان ---------- */
var o0=window.openFocus,r0=window.renderFocus,c0=window.closeFocus,restoring=false;
if(typeof r0==="function"){window.renderFocus=function(){var x=r0.apply(this,arguments);window.__wirdCalm&&__wirdCalm.paint();return x}}
if(typeof o0==="function"){window.openFocus=function(cat){var a0=J("wird-resume",{});restoring=true;var x;try{x=o0.apply(this,arguments)}finally{restoring=false}try{var a=a0;var s=a.d===today()?a[cat]:null;if(!window.__wirdTesting&&F&&F.cat===cat&&typeof s==="number"&&s>F.i&&s<F.list.length){F.i=s;restoring=true;renderFocus();restoring=false;T("تابعت من حيث توقفت — "+ar(s+1)+" من "+ar(F.list.length))}}catch(e){restoring=false}return x}}
if(typeof c0==="function"){window.closeFocus=function(){var x=c0.apply(this,arguments);setTimeout(chip,50);return x}}
function chip(){var hs=document.getElementById("heroStart");if(!hs)return;var old=document.getElementById("resumeChip");var a=J("wird-resume",{});var best=null;if(a.d===today())Object.keys(a).forEach(function(k){if(k==="d"||k==="all"||k==="mine")return;var n=0,p=0;try{n=catItems(k).length;p=catPct(k)}catch(e){}if(n&&p<100&&a[k]>0&&a[k]<n&&(!best||a[k]/n>best.i/best.n))best={k:k,i:a[k],n:n,p:p}});
 if(!best){old&&old.remove();return}var nm="";try{nm=catName(best.k)}catch(e){nm=best.k}var html='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/></svg><span>أكمل '+nm+' — '+ar(best.i+1)+' من '+ar(best.n)+'</span>';
 if(!old){old=document.createElement("button");old.type="button";old.id="resumeChip";old.className="resume-chip";var box=hs.closest(".hero-actions")||hs.parentElement;box.parentElement.insertBefore(old,box.nextSibling);old.addEventListener("click",function(){openFocus(old.dataset.k)})}old.dataset.k=best.k;old.innerHTML=html}
function savePos(){try{if(window.__wirdTesting||!F||!F.list||!F.cat||document.getElementById("focus").hidden)return;var a=J("wird-resume",{});if(a.d!==today())a={d:today()};if(a[F.cat]!==F.i){a[F.cat]=F.i;SV("wird-resume",a)}}catch(e){}}
(function w(){var p=document.getElementById("fPos");if(!p)return setTimeout(w,500);new MutationObserver(savePos).observe(p,{childList:true,characterData:true,subtree:true})})();
setTimeout(chip,1500);document.addEventListener("visibilitychange",function(){if(!document.hidden)chip()});
})();
;(function(){/* وضع القراءة الهادئة (window.__wirdCalm) */
var J=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
var SV=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var T=function(m){try{toast(m)}catch(e){}};
/* ---------- ٢) وضع القراءة الهادئة ---------- */
function calmOn(){return document.documentElement.classList.contains("calm")}
function setCalm(v){document.documentElement.classList.toggle("calm",!!v);SV("wird-calm",v?1:0);paintCalm()}
function paintCalm(){var f=document.getElementById("focus");if(!f)return;var top=f.querySelector(".focus-top");if(top&&!document.getElementById("fCalm")){var b=document.createElement("button");b.type="button";b.id="fCalm";b.className="icon-btn";b.setAttribute("aria-label","وضع القراءة الهادئة");b.title="وضع القراءة الهادئة";b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';var cl=document.getElementById("fClose");top.insertBefore(b,cl?cl.nextSibling:top.firstChild);b.addEventListener("click",function(){setCalm(!calmOn());T(calmOn()?"وضع هادئ — اضغط على الذكر للعدّ":"عدت إلى الوضع العادي")})}var cb=document.getElementById("fCalm");if(cb)cb.setAttribute("aria-pressed",calmOn()?"true":"false")}
if(J("wird-calm",0))document.documentElement.classList.add("calm");
window.__wirdCalm={on:calmOn,set:setCalm,paint:paintCalm};
})();
;(function(){/* فترة اليوم حسب الصلاة (data-tp) وخيارات قسم المظهر */
/* ---------- ٣) data-tp: فترة اليوم حسب الصلاة (ألوان بعض العناصر). الفاتح/الليلي نفسه في 20-theme-auto.js ---------- */
function period(){try{var t=prayerDay(0).t,h=__nowH();if(h>=t.fajr&&h<t.sunrise)return"fajr";if(h>=t.sunrise&&h<t.dhuhr)return"duha";if(h>=t.dhuhr&&h<t.asr)return"day";if(h>=t.asr&&h<t.maghrib)return"asr";if(h>=t.maghrib&&h<t.isha+.5)return"maghrib";return"night"}catch(e){return"day"}}
function theme(){var r=document.documentElement,p=period();if(r.getAttribute("data-tp")!==p)r.setAttribute("data-tp",p)}
theme();__wEvery(60,theme);document.addEventListener("visibilitychange",function(){if(!document.hidden)theme()});
/* خيارات داخل قسم «المظهر» الأصلي + تشغيل تبويبات الإعدادات */
function stUI(){var lk=document.getElementById("st-look");if(!lk||document.getElementById("tpOn"))return;var w=document.createElement("div");w.id="stLook";w.innerHTML='<span id="tpOn" hidden></span><label class="st-row st-tg"><span><b>وضع القراءة الهادئة</b><small>نص أكبر بدون أزرار — اضغط على الذكر للعدّ</small></span><input type="checkbox" id="calmOn"'+(__wirdCalm.on()?" checked":"")+'></label>';lk.appendChild(w);w.querySelector("#calmOn").onchange=function(){__wirdCalm.set(this.checked)}}
function stTabs(){var st=document.querySelector(".st");if(!st)return;var nav=st.querySelector(".st-tabs"),body=st.querySelector(".st-body");if(!nav||!body||nav.dataset.ok)return;nav.dataset.ok=1;var L=[].slice.call(nav.querySelectorAll("a[href^='#']"));
 var ALT={"#st-remind":["#st-dr","#st-alarm","#st-fast"]};function tgt(a){var h=a.getAttribute("href"),t=body.querySelector(h);if(t&&t.offsetParent)return t;var L2=ALT[h]||[];for(var i=0;i<L2.length;i++){var x=body.querySelector(L2[i]);if(x&&x.offsetParent)return x}return t}
 function mark(a){L.forEach(function(x){var on=x===a;x.classList.toggle("on",on);if(on){x.setAttribute("aria-current","true");try{x.scrollIntoView({inline:"center",block:"nearest"})}catch(e){}}else x.removeAttribute("aria-current")})}
 var lock=0;L.forEach(function(a){a.addEventListener("click",function(e){var t=tgt(a);if(!t)return;e.preventDefault();e.stopImmediatePropagation();var y=t.getBoundingClientRect().top-body.getBoundingClientRect().top+body.scrollTop-8;lock=Date.now();body.scrollTop=Math.max(0,y);mark(a)},true)});
 body.addEventListener("scroll",function(){if(Date.now()-lock<900)return;var bt=body.getBoundingClientRect().top,cur=null;L.forEach(function(a){var t=tgt(a);if(t&&t.getBoundingClientRect().top-bt<=60)cur=a});if(!cur&&L.length)cur=L[0];if(body.scrollTop+body.clientHeight>=body.scrollHeight-4){var vis=L.filter(function(a){var t=tgt(a);return t&&t.getBoundingClientRect().top<bt+body.clientHeight});cur=vis[vis.length-1]||cur}mark(cur)},{passive:true});mark(L[0])}
__wOnDom(function(){if(document.getElementById("st-look")&&!document.getElementById("tpOn"))stUI();stTabs()});
})();
;(function(){/* صفحة الاختبار التلقائي /test و __wirdSelfTest */
var ar=__ar;
/* ---------- ٤) صفحة الاختبار التلقائي /test ---------- */
var ERR=window.__wirdErrors||(window.__wirdErrors=[]);addEventListener("error",function(e){ERR.push(String(e.message||e))});addEventListener("unhandledrejection",function(e){ERR.push("promise: "+String(e.reason))});
async function selfTest(){window.__wirdTesting=1;try{return await runTest()}finally{window.__wirdTesting=0}}
async function runTest(){var out=[];function ok(n,c,d){out.push({n:n,ok:!!c,d:d||""})}
 var G=["openFocus","closeFocus","renderFocus","catItems","catPct","catName","prayerDay","fmtT","__openTools","__openHajj","__openRuqya","__openNames","__openSettings","__openDrawer","__shareImg","__hijriEvents"];
 var TY={openFocus:typeof openFocus,closeFocus:typeof closeFocus,renderFocus:typeof renderFocus,catItems:typeof catItems,catPct:typeof catPct,catName:typeof catName,prayerDay:typeof prayerDay,fmtT:typeof fmtT};var gm=G.filter(function(g){return (TY[g]||typeof window[g])!=="function"});ok("الدوال الأساسية موجودة ("+ar(G.length)+")",!gm.length,gm.join("، "));
 try{ok("الأذكار محمّلة",adhkar.length>150,ar(adhkar.length)+" ذكر");var bad=adhkar.filter(function(a){return !a.text||!a.source||!(a.repeat>0)});ok("كل ذكر له نص ومصدر وعدد",!bad.length,bad.slice(0,5).map(function(a){return a.id}).join("، "))}catch(e){ok("الأذكار محمّلة",false,e.message)}
 var cats=[];try{cats=categories.map(function(c){return c.id}).filter(function(c){return c!=="all"&&c!=="mine"})}catch(e){}
 var ce=[];cats.forEach(function(c){try{if(!catItems(c).length)ce.push(c+" فاضي");openFocus(c);if(document.getElementById("focus").hidden)ce.push(c+" لم يُفتح");closeFocus(true)}catch(e){ce.push(c+": "+e.message)}});ok("كل الأقسام تفتح في القراءة المتتابعة",!ce.length,ce.length?ce.join("، "):ar(cats.length)+" قسم");
 try{var d=prayerDay(0).t;var seq=[d.fajr,d.sunrise,d.dhuhr,d.asr,d.maghrib,d.isha];var inc=seq.every(function(v,i){return isFinite(v)&&(i===0||v>seq[i-1])});ok("مواقيت اليوم مرتّبة ومنطقية",inc,["fajr","dhuhr","maghrib"].map(function(k){return fmtT(d[k])}).join(" • "))}catch(e){ok("مواقيت اليوم",false,e.message)}
 var pe=[];["streak","challenge","summary","mood","plan","sleep","imsak","mosque","zakat","qada","rahim"].forEach(function(t){try{__openTools();var b=document.querySelector('#tools [data-t="'+t+'"]');b.click();var p=document.querySelector(".tl-page:not(#selfTest)");if(!p||p.id==="tools")pe.push(t)}catch(e){pe.push(t+": "+e.message)}});document.querySelectorAll(".tl-page:not(#selfTest)").forEach(function(p){p.remove()});ok("أدوات المسلم الـ١١ تفتح",!pe.length,pe.join("، "));
 ["__openHajj","__openRuqya","__openNames"].forEach(function(g){try{window[g]();var p=document.querySelector(".wp-page:not(.tl-page),.nm-sheet");ok("صفحة "+({__openHajj:"الحج والعمرة",__openRuqya:"الرقية",__openNames:"الأسماء الحسنى"})[g]+" تفتح",!!p);document.querySelectorAll(".wp-page:not(#selfTest),.nm-sheet").forEach(function(x){x.remove()})}catch(e){ok("صفحة "+g,false,e.message)}});
 try{var ev=__hijriEvents(7)||[];ok("التذكيرات المجدولة تتولّد",Array.isArray(ev),ar(ev.length)+" تذكير خلال ٧ أيام")}catch(e){ok("التذكيرات",false,e.message)}
 var ids={};document.querySelectorAll("[id]").forEach(function(e){ids[e.id]=(ids[e.id]||0)+1});var dup=Object.keys(ids).filter(function(k){return ids[k]>1});ok("لا توجد عناصر مكررة الاسم",!dup.length,dup.join("، "));
 var A=["/","/styles.css","/app.js","/ui.js","/ui2.js","/ui3.js","/data.js","/quran.js","/sw.js","/manifest.webmanifest","/gulzar.woff2","/og/site.jpg","/badge-96.png","/icon-512.png","/logo-word.png","/privacy","/tools","/ruqya","/names","/sitemap.xml","/robots.txt","/.well-known/assetlinks.json"];
 var fa=[];await Promise.all(A.map(function(u){return fetch(u,{cache:"no-store"}).then(function(r){if(r.status!==200)fa.push(u+" ("+r.status+")")}).catch(function(){fa.push(u+" (لا اتصال)")})}));ok("كل الملفات والروابط المهمة تعمل",!fa.length,fa.length?fa.join("، "):ar(A.length)+" رابط");
 try{var reg=await navigator.serviceWorker.getRegistration();ok("العمل بدون إنترنت مفعّل",!!(reg&&reg.active),(await caches.keys()).join("، "))}catch(e){ok("العمل بدون إنترنت",false,e.message)}
 ok("مساحة الحفظ شغّالة",(function(){try{localStorage.setItem("__t","1");localStorage.removeItem("__t");return true}catch(e){return false}})());
 ok("مافيش أخطاء برمجية من وقت الفتح",!ERR.length,ERR.slice(0,5).join(" | "));
 try{var OKF=/^(Tajawal|Plex Arabic|Amiri|Amiri Quran|WirdNast|qcf\d+)$/,bf={};document.querySelectorAll("body *").forEach(function(e){if(!e.getClientRects().length)return;if(![].some.call(e.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()}))return;var f=getComputedStyle(e).fontFamily.split(",")[0].replace(/"/g,"").trim();if(!OKF.test(f))bf[f]=(bf[f]||0)+1});var bk=Object.keys(bf);ok("كل النصوص بخطوط التطبيق الأربعة",!bk.length,bk.map(function(k){return k+" ("+ar(bf[k])+")"}).join("، "))}catch(e){}
 try{var dm=[];[].forEach.call(document.styleSheets,function(s){try{[].forEach.call(s.cssRules,function r(x){if(x.cssRules&&!x.selectorText){[].forEach.call(x.cssRules,r);return}/* الاختصار font:…var(--font-…) بيسيب font-family فاضي في CSSOM — ده من متغيّرات التصميم برضه *//* شاشة البداية (#wSplash) بتترسم قبل ما ملف التصميم يتحمّل، فليها خطوطها المضمّنة عن قصد */if(x.selectorText&&!/^#wSplash/.test(x.selectorText)&&x.style&&x.style.fontFamily&&!/var\(--font|inherit|unset|initial/.test(x.style.fontFamily))dm.push(x.selectorText)})}catch(e){}});ok("الخطوط كلها من متغيّرات التصميم",!dm.length,ar(dm.length)+" قاعدة خارج النظام")}catch(e){}
 try{var lat=[];document.querySelectorAll("main *,.wp-page *").forEach(function(e){if(!e.getClientRects().length||e.closest("input,svg,[dir=ltr],.ltr"))return;[].forEach.call(e.childNodes,function(n){if(n.nodeType===3&&/[0-9]/.test(n.textContent)&&/[؀-ۿ]/.test(n.textContent))lat.push(n.textContent.trim().slice(0,20))})});ok("الأرقام عربية في النصوص",!lat.length,lat.slice(0,4).join(" | "))}catch(e){}
 document.documentElement.classList.toggle("wp-open",!!document.querySelector(".wp-page"));return out}
window.__wirdSelfTest=selfTest;
async function testPage(){var p=document.createElement("div");p.className="wp-page tl-page";p.id="selfTest";p.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>فحص وِرد</h1><p>جارٍ الفحص…</p></div></header><div class="wp-body"></div>';document.body.appendChild(p);document.documentElement.classList.add("wp-open");p.querySelector(".wp-back").onclick=function(){location.href="/"};
 var r=await selfTest();var bad=r.filter(function(x){return!x.ok}).length;p.querySelector(".wp-h p").textContent=bad?("فيه "+ar(bad)+" مشكلة من "+ar(r.length)+" فحص"):("كل الفحوصات سليمة ("+ar(r.length)+")");
 p.querySelector(".wp-body").innerHTML='<section class="wp-card st-res">'+r.map(function(x){return'<div class="st-r'+(x.ok?"":" bad")+'"><i>'+(x.ok?"✓":"✗")+'</i><span><b>'+x.n+'</b>'+(x.d?'<small>'+String(x.d).replace(/[<>&]/g,"")+'</small>':"")+'</span></div>'}).join("")+'</section><p class="wp-note">'+new Date().toLocaleString("ar-EG")+'</p>'}
if(location.pathname.replace(/^\/|\/$/g,"")==="test")setTimeout(testPage,2500);
})();


;(function(){/* أرقام آيات الرقية */try{var S={"rq-1":1,"rq-2":255,"rq-3":285,"rq-4":1,"rq-5":1,"rq-6":1,"rq-7":117,"rq-8":81,"rq-9":69,"rq-10":82};var A=__ar;
adhkar.forEach(function(a){var s=S[a.id];if(!s||/﴿/.test(a.text))return;var n=s;a.text=a.text.replace(/\s*۝\s*/g,function(){return" ﴿"+A(n++)+"﴾ "}).replace(/\s*$/," ﴿"+A(n)+"﴾")})}catch(e){}})();
;(function(){/* توحيد ترقيم الآيات والمصادر */try{
var A=__ar;var B=function(n){return" ﴿"+A(n)+"﴾"};
var RX=/سورة\s+([^،:—\-0-9]+?)\s*(?:،\s*(?:آية|الآيات)\s*|:\s*)(\d+)(?:\s*[-–]\s*(\d+))?/;
adhkar.forEach(function(a){if(!a||!a.text)return;var t=a.text;
 if(!/﴿/.test(t)){
  /* المعوذات في الصباح والمساء والنوم: بسملة ثم آيات مفصولة بنجمة */
  var m0=t.match(/^(بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ)\.\s*([\s\S]+)$/);
  if(m0&&/\*/.test(m0[2])){var n=1;a.text=m0[1]+" "+m0[2].trim().replace(/\s*\*\s*/g,function(){return B(n++)+" "})+B(n)}
  else{var m=String(a.source||"").match(RX);if(m){var s=+m[2],e=m[3]?+m[3]:s,cnt=e-s+1;
   if(cnt===1){a.text=t.trim()+B(s)}
   else{var sep=/\s\*\s/.test(t)?/\s*\*\s*/g:/،\s*/g;var parts=t.split(sep);if(parts.length===cnt){a.text=parts.map(function(p,i){return p.trim()+B(s+i)}).join(" ")}}}}
 }
 /* المصدر: أرقام عربية وصيغة موحّدة */
 if(a.source){a.source=String(a.source).replace(/،\s*حديث\s*(\d+)/g," ($1)").replace(/(سورة\s+[^،:—]+?)،\s*(?:آية|الآيات)\s*/g,"$1: ").replace(/\s*[-–]\s*(?=\d)/g,"–").replace(/\d+/g,function(x){return A(x)})}
})}catch(e){}})();
;(function(){/* ترقيم آيات إضافي: آية الكرسي وأدعية قرآنية بصيغة مختصرة */try{
var A=__ar;var B=function(n){return" ﴿"+A(n)+"﴾"};var E=function(s){return String(s).replace(/[٠-٩]/g,__en)};
adhkar.forEach(function(a){if(!a||!a.text||/﴿/.test(a.text))return;var t=a.text.trim();
 if(/الْحَيُّ الْقَيُّومُ/.test(t)&&/وَهُوَ الْعَلِيُّ الْعَظِيمُ\.?$/.test(t)){a.text=t.replace(/\.?$/,"")+B(255);return}
 var m=E(a.source||"").match(/^(?:سورة\s+)?(البقرة|آل عمران|طه|الأعراف|إبراهيم|الإسراء|الفرقان|الأنبياء|الكهف|المؤمنون|الحشر|التحريم|نوح|القصص|الممتحنة|يونس|هود|الشعراء|النمل|الصافات|غافر|الدخان|الأحقاف|المائدة|النساء|الأنعام|يوسف|الرعد|مريم|الحج|النور)\s*[:،]\s*(\d+)(?:\s*[-–]\s*(\d+))?/);if(!m)return;
 var s=+m[2],e=m[3]?+m[3]:s;
 if(s===e){a.text=t+B(s)}
 else if(m[1]==="طه"&&s===25&&e===26){a.text=t.replace(/(صَدْرِي)\s*،?\s*/,"$1"+B(25)+" ")+B(26)}
 else{var parts=t.split(/\s*[،*]\s*/);if(parts.length===e-s+1)a.text=parts.map(function(p,i){return p+B(s+i)}).join(" ")}
 a.source=String(a.source).replace(/^(?!سورة)/,"سورة ").replace(/\s*-\s*/g,"–")})}catch(e){}})();
;(function(){/* حذف الدعاء المكرر (طه ٢٥–٢٦) داخل «أدعية قرآنية» — النسخة الكاملة ٩٧ باقية */try{var i=adhkar.findIndex(function(a){return a.id===1009||a.id==="1009"});if(i>-1&&adhkar.some(function(a){return String(a.id)==="97"})){adhkar.splice(i,1);try{if(favorites.has(1009)||favorites.has("1009")){favorites.delete(1009);favorites.delete("1009");favorites.add(97);store.set("wird-favorites",[...favorites])}}catch(e){}}}catch(e){}})();
;(function(){/* دعاء بديل في «أدعية قرآنية»: الحشر ١٠ */try{if(!adhkar.some(function(a){return a.id==="x4-1"}))adhkar.push({id:"x4-1",cat:"quran",text:"رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ وَلَا تَجْعَلْ فِي قُلُوبِنَا غِلًّا لِلَّذِينَ آمَنُوا رَبَّنَا إِنَّكَ رَءُوفٌ رَحِيمٌ ﴿١٠﴾",repeat:1,fadl:"دعاء المؤمنين لمن سبقهم بالإيمان، وسؤال الله سلامة القلب",source:"سورة الحشر: ١٠"})}catch(e){}})();
;(function(){/* أسماء السور في مصادر الأذكار لتسهيل البحث */try{var M={1:"آية الكرسي",21:"آية الكرسي",2:"سورة الإخلاص",22:"سورة الإخلاص",56:"سورة الإخلاص",3:"سورة الفلق",23:"سورة الفلق",57:"سورة الفلق",4:"سورة الناس",24:"سورة الناس",58:"سورة الناس"};adhkar.forEach(function(a){var p=M[a.id];if(p&&a.source&&a.source.indexOf(p)!==0)a.source=p+" — "+a.source})}catch(e){}})();
;(function(){/* شارة الوقت الحالي + خط المصحف للنص القرآني */
var NM={fajr:"وقت الفجر",duha:"وقت الضحى",day:"وقت الظهر",asr:"وقت العصر",maghrib:"وقت المغرب",night:"الليل"};
function chip(){var tp=document.documentElement.getAttribute("data-tp");var s=document.querySelector(".tb-strip");if(!s)return;var c=s.querySelector(".tp-chip");if(!tp){c&&c.remove();return}if(!c){c=document.createElement("span");c.className="tp-chip";c.innerHTML="<i></i><b></b>";s.appendChild(c)}var t=NM[tp]||"";if(c.lastChild.textContent!==t)c.lastChild.textContent=t}
new MutationObserver(chip).observe(document.documentElement,{attributes:true,attributeFilter:["data-tp"]});setTimeout(chip,1500);
var QR=/[ٱۖۗۚۛۙۘ]/;function tag(){["#fText",".wp-rq .wp-ar"].forEach(function(s){document.querySelectorAll(s).forEach(function(e){e.classList.toggle("q-uth",QR.test(e.textContent))})})}
__wOnDom(tag);})();
;(function(){/* توحيد صيغة المصادر + علامة درجة الحديث */try{
var R=[[/^صحيح البخاري \(([^)]+)\)،\s*ومسلم \(([^)]+)\)/,"متفق عليه: البخاري ($1)، ومسلم ($2)"],[/^صحيح البخاري ومسلم/,"متفق عليه"],[/^صحيح مسلم/,"رواه مسلم"],[/^صحيح البخاري/,"رواه البخاري"],[/^سنن أبي داود والترمذي/,"رواه أبو داود والترمذي"],[/^سنن أبي داود/,"رواه أبو داود"],[/^سنن الترمذي/,"رواه الترمذي"],[/^سنن النسائي/,"رواه النسائي"],[/^سنن ابن ماجه/,"رواه ابن ماجه"],[/^مسند أحمد/,"رواه أحمد"]];
adhkar.forEach(function(a){if(!a||!a.source)return;var s=String(a.source),pre="",m=s.match(/^((?:سورة [^—]+|آية الكرسي) — )(.*)$/);if(m){pre=m[1];s=m[2]}
 if(/في إسناده ضعف|إسناده ضعيف/.test(s))a.grade="w";else if(/موقوف/.test(s))a.grade="m";
 if(!/^سورة /.test(s)){R.forEach(function(r){s=s.replace(r[0],r[1])})}a.source=pre+s})}catch(e){}
var GL={w:"إسناده ضعيف",m:"موقوف على صحابي"};
function badge(){try{var el=document.getElementById("fSrc");if(!el||!F||!F.list)return;var d=F.list[F.i];var b=document.getElementById("fGrade");if(d&&d.grade){if(!b){b=document.createElement("span");b.id="fGrade";el.parentNode.insertBefore(b,el)}b.className="grade-b g-"+d.grade;b.textContent=GL[d.grade]}else if(b)b.remove()}catch(e){}}
var r1=window.renderFocus;if(typeof r1==="function")window.renderFocus=function(){var x=r1.apply(this,arguments);badge();return x};})();
;(function(){/* مراجعة المصادر (v220): أرقام موثّقة بمطابقة النص في كتب السنة + درجات الألباني */try{
var S={
17:"رواه مسلم (٢٦٩٢)",
6:"رواه أبو داود (٥٠٦٨)، والترمذي (٣٣٩١)",26:"رواه أبو داود (٥٠٦٨)، والترمذي (٣٣٩١)",
52:"متفق عليه: البخاري (٦٣٢٠)، ومسلم (٢٧١٤)",
63:"رواه مسلم (٢٣٤)",64:"رواه الترمذي (٥٥)",66:"رواه مسلم (٧١٣)",69:"رواه مسلم (٧١٣)",
73:"رواه البخاري (٥٤٥٨)",77:"رواه أبو داود (٥٠٩٥)، والترمذي (٣٤٢٦)",
79:"متفق عليه: البخاري (٦٣٤٦)، ومسلم (٢٧٣٠)",80:"رواه أبو داود (٥٠٩٠)","x2-49":"رواه أبو داود (٥٠٩٠)",
83:"رواه البخاري (٦٣٦٣)",85:"رواه مسلم (١٣٤٢)",100:"رواه البخاري (١١٦٢)",101:"رواه البخاري (٣٦١٦)",
102:"رواه أبو داود (٣١٠٦)، والترمذي (٢٠٨٣)","rq-14":"رواه أبو داود (٣١٠٦)، والترمذي (٢٠٨٣)",
103:"متفق عليه: البخاري (٥٦٧٥)، ومسلم (٢١٩١)",1028:"متفق عليه: البخاري (٥٦٧٥)، ومسلم (٢١٩١)","rq-12":"متفق عليه: البخاري (٥٦٧٥)، ومسلم (٢١٩١)",
105:"رواه مسلم (٢٢٠٢)",1026:"رواه مسلم (٢٢٠٢)","rq-11":"رواه مسلم (٢٢٠٢)",
106:"رواه البخاري (١٠٣٢)",107:"متفق عليه: البخاري (٨٤٦)، ومسلم (٧١)",108:"متفق عليه: البخاري (١٠١٤)، ومسلم (٨٩٧)",
109:"رواه مسلم (٨٩٩)",110:"متفق عليه: البخاري (٦١٣)، ومسلم (٣٨٥)",111:"رواه مسلم (٣٨٤)",112:"رواه البخاري (٦١٤)",
113:"متفق عليه: البخاري (١٤٢)، ومسلم (٣٧٥)",114:"رواه أبو داود (٣٠)، والترمذي (٧)",
116:"متفق عليه: البخاري (٦١١٥)، ومسلم (٢٦١٠)",117:"رواه البخاري (٦٢٢٤)",118:"رواه الترمذي (٣٤٣٢)",119:"رواه الترمذي (٣٤٣٣)",
120:"متفق عليه: البخاري (٦٣٨٤)، ومسلم (٢٧٠٤)",123:"متفق عليه: البخاري (٦٤٠٦)، ومسلم (٢٦٩٤)","x3-4":"متفق عليه: البخاري (٦٤٠٦)، ومسلم (٢٦٩٤)",
124:"رواه أبو داود (٢٣٥٧)",126:"متفق عليه: البخاري (١٨٩٤)، ومسلم (١١٥١)",128:"متفق عليه: البخاري (١٥٤٩)، ومسلم (١١٨٤)",
129:"رواه الترمذي (٣٥٨٥)",130:"رواه أبو داود (١٨٩٢)",132:"رواه أبو داود (٢١٣٠)، والترمذي (١٠٩١)",133:"متفق عليه: البخاري (١٤١)، ومسلم (١٤٣٤)",
135:"رواه البخاري (٣٣٧١)","rq-15":"رواه البخاري (٣٣٧١)",136:"رواه مسلم (٩١٨)",137:"متفق عليه: البخاري (١٢٨٤)، ومسلم (٩٢٣)",
138:"رواه مسلم (٩٦٣)",139:"رواه مسلم (٩٧٥)",140:"رواه الترمذي (٣٤٢٨)",141:"رواه البخاري (٣٣٧٠)",
1013:"رواه مسلم (٢٧٢١)","x2-39":"رواه مسلم (٢٧٢١)",1014:"رواه مسلم (٢٧٢٠)",1015:"رواه الترمذي (٢١٤٠)، وصححه الألباني",
1021:"رواه أبو داود (٣٢٠١)، والترمذي (١٠٢٤)، وصححه الألباني",1025:"رواه مسلم (٢١٨٦)","rq-13":"رواه مسلم (٢١٨٦)",
"x2-2":"رواه أبو داود (١٥١٧)","x2-3":"رواه أبو داود (١٥١٦)، والترمذي (٣٤٣٤)","x2-5":"متفق عليه: البخاري (٨٣٤)، ومسلم (٢٧٠٥)",
"x2-6":"رواه مسلم (٤٨٣)","x2-15":"رواه الترمذي (٣٤٦٤)","x2-25":"رواه الترمذي (٣٥٦٣)","x2-27":"رواه ابن ماجه (٩٢٥)",
"x2-30":"رواه مسلم (٢٦٩٧)","x2-33":"رواه الترمذي (٣٥٩٩)، وابن ماجه (٢٥١)","x2-36":"رواه أبو داود (١٥٢٢)، والنسائي (١٣٠٣)",
"x2-38":"متفق عليه: البخاري (٦٣٨٩)، ومسلم (٢٦٩٠)","x2-43":"رواه مسلم (٢٧٣٩)","x2-44":"رواه مسلم (٢٧٢٢)","x2-50":"رواه أبو داود (١٥٢٥)",
"x3-1":"رواه أبو داود (١٠٤٧)، والنسائي (١٣٧٤)، وصححه الألباني","x2-14":"رواه مسلم (٢٧٢٦)","rq-16":"رواه مسلم (٢٧٠٨)",104:"رواه مسلم (٢٢٠٢)",115:"رواه أبو داود (٤٠٢٣)، وحسّنه الألباني",125:"رواه الترمذي (٣٥١٣)",127:"رواه الترمذي (٣٤٥١)",
14:"رواه أبو داود (٥٠٧٢)، والترمذي (٣٣٨٩) — ضعّفه الألباني",34:"رواه أبو داود (٥٠٧٢)، والترمذي (٣٣٨٩) — ضعّفه الألباني",
10:"رواه أبو داود (٥٠٨١) موقوفًا على أبي الدرداء، وحكم عليه الألباني بالوضع مرفوعًا",30:"رواه أبو داود (٥٠٨١) موقوفًا على أبي الدرداء، وحكم عليه الألباني بالوضع مرفوعًا"};
var G={14:"w",34:"w",10:"w",30:"w"};
adhkar.forEach(function(a){var k=String(a.id);if(!(k in S)&&!(a.id in S))return;var v=S[k]||S[a.id];var m=String(a.source||"").match(/^((?:سورة [^—]+|آية الكرسي) — )/);a.source=(m?m[1]:"")+v;if(G[k])a.grade=G[k]})}catch(e){}})();
;(function(){/* ===== مكتبة الأحاديث (v220): الأربعون النووية كاملة + منهج التوثيق ===== */
var ar=__ar;
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var N=function(t){return String(t||"").replace(/[ً-ْٰـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")};
var T=function(m){try{toast(m)}catch(e){}};
var DATA=null,COL="n",DS={},CN={n:"الأربعون النووية",q:"الأحاديث القدسية"};function load(c){c=c||"n";if(DS[c])return Promise.resolve(DS[c]);return fetch(c==="q"?"/qudsi.json":"/nawawi.json").then(function(r){return r.json()}).then(function(j){DS[c]=j;if(c==="n")DATA=j;return j})}
var NOTE={41:"قال ابن رجب في «جامع العلوم والحكم»: تصحيح هذا الحديث بعيد جدًا. فيُذكر هنا لأنه من الأربعين، مع التنبيه على ضعفه."};
var root=null;
function close(silent){if(!root)return;root.remove();root=null;document.documentElement.classList.remove("wp-open");if(!silent&&history.state&&history.state.hd)history.back()}
addEventListener("popstate",function(){if(root&&!(history.state&&history.state.hd))close(true)});
function card(h,open){return'<article class="wp-card hd-c'+(open?" open":"")+'" id="hd-'+h.n+'" data-n="'+h.n+'"><button type="button" class="hd-top" aria-expanded="'+(open?"true":"false")+'"><span class="hd-n">'+ar(h.n)+'</span><span class="hd-t">'+esc(h.title)+'</span></button><div class="hd-body"><p class="hd-full">'+esc(h.text).replace(/\n/g,"<br>")+'</p><p class="hd-src">'+esc(h.src||"")+(h.ref?'<br><small>'+esc(h.ref)+'</small>':"")+'</p>'+((COL==="n"&&NOTE[h.n])||h.note?'<p class="hd-note">'+esc(h.note||NOTE[h.n])+'</p>':"")+'<div class="hd-act"><button type="button" class="btn btn-ghost btn-sm" data-a="copy">نسخ</button><button type="button" class="btn btn-ghost btn-sm" data-a="share">مشاركة</button><button type="button" class="btn btn-ghost btn-sm" data-a="img">صورة</button></div></div></article>'}
function page(focusN){if(root)close(true);root=document.createElement("div");root.className="wp-page tl-page";root.id="hadithLib";
 root.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>مكتبة الأحاديث</h1><p>نصوص موثّقة مع مصادرها</p></div></header><div class="wp-body"><div class="hd-seg" role="tablist"><button type="button" role="tab" data-c="n">الأربعون النووية</button><button type="button" role="tab" data-c="q">الأحاديث القدسية</button></div><section class="wp-card hd-intro"><b>الأربعون النووية</b><small>٤٢ حديثًا جمعها الإمام النووي، بنصّها وتخريجه لكل حديث.</small><details><summary>منهج التوثيق</summary><ul><li>النص منقول كما هو من متن «الأربعين النووية» دون اختصار.</li><li>التخريج المذكور تحت كل حديث هو تخريج الإمام النووي نفسه.</li><li>أرقام الأحاديث في البخاري حسب ترقيم «فتح الباري»، وفي مسلم حسب ترقيم محمد فؤاد عبد الباقي.</li><li>ما في إسناده كلام نُبّه عليه بنقل كلام أهل العلم.</li></ul></details></section><label class="hd-s"><input type="search" id="hdQ" placeholder="ابحث في الأحاديث…" aria-label="ابحث في الأحاديث"></label><div id="hdList"><p class="wp-note">جارٍ التحميل…</p></div></div>';
 document.body.appendChild(root);document.documentElement.classList.add("wp-open");root.querySelector(".wp-back").onclick=function(){close()};requestAnimationFrame(function(){root&&root.classList.add("in")});setTimeout(function(){root&&root.classList.add("in")},60);
 if(!history.state||!history.state.hd)try{history.pushState({hd:1},"","/hadith")}catch(e){}
 var list=root.querySelector("#hdList");
 var INTRO_N=root.querySelector(".hd-intro").innerHTML,INTRO_Q='<b>الأحاديث القدسية</b><small>٤٠ حديثًا قدسيًا من مجموعة «الأربعون القدسية»، بنصّها وتخريج جامعها.</small><details><summary>منهج التوثيق</summary><ul><li>النص من مجموعة «الأربعون القدسية» المتداولة، بعد تنظيفه من علامات الحواشي.</li><li>التخريج تحت كل حديث هو تخريج الجامع كما ورد.</li><li>«رقم الحديث» أُضيف فقط حيث طابقنا النص حرفيًا مع الأصل: مسلم بترقيم عبد الباقي، والسنن بترقيمها المشهور. ولم نُضف أرقام البخاري لاختلاف الطبعات في ترقيمه.</li><li>ما ضعّفه أهل العلم نُبّه عليه تحت الحديث.</li></ul></details>';
 function go(c){COL=c;root.querySelector(".hd-intro").innerHTML=c==="q"?INTRO_Q:INTRO_N;root.querySelectorAll(".hd-seg button").forEach(function(b){b.setAttribute("aria-selected",b.dataset.c===c?"true":"false")});list.innerHTML='<p class="wp-note">جارٍ التحميل…</p>';
 load(c).then(function(L){function draw(q){var nq=N(q.trim());var R=L.filter(function(h){return!nq||N(h.text).indexOf(nq)>-1||N(h.title).indexOf(nq)>-1||String(h.n)===q.trim()});list.innerHTML=R.length?R.map(function(h){return card(h,h.n===focusN)}).join(""):'<p class="wp-note">لا توجد نتائج.</p>'}
  draw("");var qi=root.querySelector("#hdQ");var tm;qi.value="";qi.oninput=function(){clearTimeout(tm);tm=setTimeout(function(){draw(qi.value)},150)};
  if(focusN){var el=root.querySelector("#hd-"+focusN);el&&el.scrollIntoView({block:"start"})}}).catch(function(){list.innerHTML='<p class="wp-note">تعذّر تحميل الأحاديث. تحقّق من الاتصال ثم أعد المحاولة.</p>'})}
 root.querySelector(".hd-seg").addEventListener("click",function(e){var b=e.target.closest("[data-c]");if(b&&b.dataset.c!==COL)go(b.dataset.c)});go(COL==="q"&&!focusN?"q":"n");
 list.addEventListener("click",function(e){var c=e.target.closest(".hd-c");if(!c)return;var h=DS[COL]&&DS[COL][+c.dataset.n-1];if(e.target.closest(".hd-top")){var o=c.classList.toggle("open");c.querySelector(".hd-top").setAttribute("aria-expanded",o?"true":"false");return}var b=e.target.closest("[data-a]");if(!b||!h)return;var msg=h.text+"\n["+h.src+"]\n— "+CN[COL]+": "+ar(h.n);
  if(b.dataset.a==="copy"){try{copyText(msg)}catch(x){navigator.clipboard&&navigator.clipboard.writeText(msg)}T("تم النسخ")}else if(b.dataset.a==="share"){if(navigator.share)navigator.share({text:msg+"\n"+location.origin+"/hadith"}).catch(function(){});else{navigator.clipboard&&navigator.clipboard.writeText(msg);T("تم النسخ")}}else if(window.__shareImg)__shareImg(h.text.length>420?h.text.slice(0,420).replace(/\s\S*$/,"")+"…":h.text,CN[COL]+" — "+ar(h.n))})}
window.__openHadith=page;
function day(){var s=document.querySelector(".hadith-day");if(!s||s.dataset.lib)return;s.dataset.lib=1;var now=new Date(),doy=Math.floor((now-new Date(now.getFullYear(),0,0))/864e5),n=(doy%42)+1;
 load().then(function(L){var h=L[n-1];if(!h)return;var t=s.querySelector("#hdText"),long=h.text.length>180;
  if(t){var preview=long?h.text.slice(0,180).replace(/\s\S*$/,"")+"…":h.text;t.innerHTML=esc(preview).replace(/\n/g,"<br>");t.classList.add("hd-day-full")}var r=s.querySelector(".dy-ref");if(r)r.textContent="الأربعون النووية — الحديث "+ar(n);
  var src=s.querySelector(".hd-day-src");if(!src){src=document.createElement("p");src.className="hd-day-src";t&&t.after(src)}src.textContent=h.src+(NOTE[n]?" — "+NOTE[n]:"");
  var mb=s.querySelector('[data-hd="more"]');if(mb){mb.hidden=false;mb.textContent=long?"قراءة الحديث كاملًا":"مكتبة الأحاديث";mb.dataset.hd="lib";mb.addEventListener("click",function(e){e.stopImmediatePropagation();page(n)},true)}
  s.addEventListener("click",function(e){var b=e.target.closest('[data-hd="copy"],[data-hd="share"]');if(!b)return;e.stopImmediatePropagation();var msg=h.text+"\n["+h.src+"]\n— الأربعون النووية: "+ar(n);if(b.dataset.hd==="copy"){try{copyText(msg)}catch(x){}T("تم النسخ")}else if(navigator.share)navigator.share({text:msg+"\n"+location.origin+"/hadith"}).catch(function(){});else{try{copyText(msg)}catch(x){}T("تم النسخ")}},true)}).catch(function(){s.dataset.lib=""})}
function entries(){var p=document.querySelector(".dr2 .dr-p");if(p&&!p.querySelector('[data-n="hadith"]')){var ref=p.querySelector('[data-n="tools"]')||p.querySelector('[data-n="ruqya"]');if(ref){var b=ref.cloneNode(true);b.dataset.n="hadith";b.removeAttribute("id");var l=b.querySelector(".dr-l");if(l)l.textContent="مكتبة الأحاديث";var sv=b.querySelector("svg");if(sv)sv.innerHTML='<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h6M9 11h6"/>';ref.after(b);b.addEventListener("click",function(e){e.stopImmediatePropagation();var x=p.querySelector(".dr-x");x&&x.click();setTimeout(function(){page()},150)},true)}}
 var sh=document.querySelector("#lib2 .l2-sh");if(sh&&!sh.querySelector('[data-sp="hadith"]')){var c=document.createElement("button");c.type="button";c.className="l2-shb l2-hd";c.dataset.sp="hadith";c.innerHTML='<span class="l2-si"><svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h6M9 11h6"/></svg></span><b>مكتبة الأحاديث</b><small>الأربعون النووية كاملة</small>';sh.appendChild(c);c.addEventListener("click",function(e){e.stopImmediatePropagation();page()},true)}
 day()}
__wOnDom(function(){clearTimeout(entries.t);entries.t=setTimeout(entries,0)});setTimeout(entries,1200);
if(location.pathname.replace(/^\/|\/$/g,"")==="hadith")setTimeout(function(){page()},900);
})();

;(function(){/* ذكر اليوم: استبعاد ما في إسناده ضعف من الاختيار اليومي */try{if(typeof dailyPool!=="undefined"&&dailyPool.length){for(var i=dailyPool.length-1;i>=0;i--)if(dailyPool[i].grade)dailyPool.splice(i,1);if(typeof renderDaily==="function")renderDaily()}}catch(e){}})();


;(function(){/* ===== السماء في شريط الصلاة القادمة: شمس على قوس النهار / قمر بطوره الحقيقي — حسب توقيت المدينة ===== */
function tz(){try{return (typeof P!=="undefined"&&P.tz)||undefined}catch(e){return undefined}}

function hijriDay(){try{var h=window.__cityH(),t=prayerDay(0).t;var d=new Date();var day=+new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{day:"numeric",timeZone:tz()}).format(d);if(h>=t.maghrib)day+=1;return Math.min(30,Math.max(1,day))}catch(e){return 15}}
function sunSVG(f,state){var cx=17,cy=17,R=13;var a=Math.PI*Math.max(0,Math.min(1,f));var x=cx+R*Math.cos(a),y=cy-R*Math.sin(a);if(state!=="day"){y=cy+1.5}
 var glow=state==="fajr"?"#9cc3e0":state==="dusk"?"#f0a070":"#f3cf74";
 return'<svg viewBox="0 0 34 20" width="34" height="20" aria-hidden="true"><path d="M4 17A13 13 0 0 1 30 17" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="1.5 2.2"/><line x1="2" y1="17.5" x2="32" y2="17.5" stroke="currentColor" stroke-opacity=".45" stroke-width="1"/>'+(state==="day"?'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="4.6" fill="'+glow+'" fill-opacity=".25"/><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="2.9" fill="'+glow+'"/>':'<path d="M'+(state==="fajr"?24:4)+' 17.5a6 4 0 0 1 '+(6)+' 0" fill="'+glow+'" fill-opacity=".9"/>')+'</svg>'}
function moonSVG(d){var k=(1-Math.cos(2*Math.PI*d/29.53))/2;var r=7,cx=17,cy=10;var wax=d<=15;var rx=Math.abs(1-2*k)*r;var lit=wax?1:0;
 /* الجزء المضيء: نصف دائرة + قوس داخلي */
 var outer='M'+cx+' '+(cy-r)+' A'+r+' '+r+' 0 0 '+(wax?1:0)+' '+cx+' '+(cy+r);
 var inner=' A'+rx.toFixed(2)+' '+r+' 0 0 '+((k>0.5)===wax?1:0)+' '+cx+' '+(cy-r);
 return'<svg viewBox="0 0 34 20" width="34" height="20" aria-hidden="true"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="currentColor" fill-opacity=".14"/><path d="'+outer+inner+'Z" fill="#f4ecd8"/><circle cx="6" cy="5" r=".7" fill="currentColor" fill-opacity=".7"/><circle cx="28" cy="15" r=".6" fill="currentColor" fill-opacity=".6"/><circle cx="29" cy="4" r=".5" fill="currentColor" fill-opacity=".5"/></svg>'}
var PH=["هلال","تربيع أول","أحدب متزايد","بدر","أحدب متناقص","تربيع ثانٍ","هلال آخر الشهر"];
function phaseName(d){return d<=1||d>=29?"محاق تقريبًا":d<7?"هلال":d<9?"تربيع أول":d<14?"أحدب متزايد":d<=16?"بدر":d<22?"أحدب متناقص":d<24?"تربيع ثانٍ":"هلال آخر الشهر"}
function draw(){var s=document.querySelector(".tb-strip");if(!s)return;var el=s.querySelector(".sky");if(!el){el=document.createElement("span");el.className="sky";s.insertBefore(el,s.firstChild);var clk=el.nextElementSibling;if(clk&&clk.tagName==="svg")clk.classList.add("sky-old")}
 var html,label;try{var t=prayerDay(0).t,h=window.__cityH();
  if(h>=t.sunrise&&h<t.maghrib){var f=(h-t.sunrise)/(t.maghrib-t.sunrise);html=sunSVG(f,"day");label="الشمس الآن: "+(f<.33?"في أول النهار":f<.66?"في وسط السماء":"تميل إلى الغروب")}
  else if(h>=t.fajr&&h<t.sunrise){html=sunSVG(0,"fajr");label="وقت الفجر — قبيل الشروق"}
  else if(h>=t.maghrib&&h<t.maghrib+0.5){html=sunSVG(1,"dusk");label="وقت الغروب"}
  else{var d=hijriDay();html=moonSVG(d);label="القمر الليلة: "+phaseName(d)}}catch(e){return}
 if(el.dataset.h!==html){el.innerHTML=html;el.dataset.h=html}el.setAttribute("title",label);el.setAttribute("aria-label",label);el.setAttribute("role","img")}
setTimeout(draw,1200);__wEvery(60,draw);document.addEventListener("visibilitychange",function(){if(!document.hidden)draw()});
__wOnDom(function(){if(!document.querySelector(".tb-strip .sky"))draw()});
window.__skyDraw=draw;})();

;(function(){/* ===== بطاقة السماء (v225): شمس وقمر حقيقيان حسب مدينة المستخدم ===== */
var ar=__ar;
function tz(){try{return(typeof P!=="undefined"&&P.tz)||undefined}catch(e){return undefined}}
function cityH(){return __nowH()}
function cityHs(){try{var p=new Intl.DateTimeFormat("en-GB",{timeZone:tz(),hour:"numeric",minute:"numeric",second:"numeric",hourCycle:"h23"}).formatToParts(new Date());var g=function(k){return+((p.find(function(x){return x.type===k})||{}).value||0)};return g("hour")+g("minute")/60+g("second")/3600}catch(e){return cityH()}}
var PN={fajr:"الفجر",dhuhr:"الظهر",asr:"العصر",maghrib:"المغرب",isha:"العشاء"};
function next(){return __nextPrayer()}
function fmt(x){var s=Math.max(0,Math.round(x*3600));var hh=Math.floor(s/3600),mm=Math.floor(s%3600/60),ss=s%60;return ar(hh+":"+String(mm).padStart(2,"0")+":"+String(ss).padStart(2,"0"))}
function hijriDay(){try{var d=+new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{day:"numeric",timeZone:tz()}).format(new Date());if(cityH()>=prayerDay(0).t.maghrib)d+=1;return Math.min(30,Math.max(1,d))}catch(e){return 15}}
function state(){try{var t=prayerDay(0).t,h=cityH();if(h>=t.fajr&&h<t.sunrise)return{s:"dawn",f:0};if(h>=t.sunrise&&h<t.maghrib){var f=(h-t.sunrise)/(t.maghrib-t.sunrise);return{s:f>0.86?"dusk":"day",f:f}}if(h>=t.maghrib&&h<t.maghrib+0.6)return{s:"twilight",f:1};return{s:"night",f:0}}catch(e){return{s:"day",f:.4}}}
/* الشمس بمكانها الحقيقي: بتطلع من الأفق تحت، تعلى لحد الظهر، وتنزل للأفق عند المغرب (ارتفاعها = جيب زاوية النهار) */
function sunEl(f,s){f=Math.max(0,Math.min(1,f));var x=86-74*f,y=96-74*Math.sin(Math.PI*f);if(s==="dawn"){x=86;y=125}if(s==="twilight"){x=12;y=125}
 /* الرئيسية: نفس الحركة في قوس صغير فوق على الشمال، بعيد عن اسم اليوم وشريحة الجو */
 var hx=54-26*f,hy=128-78*Math.sin(Math.PI*f);if(s==="dawn"){hx=54;hy=140}if(s==="twilight"){hx=30;hy=140}
 return'<div class="sk-sun sk-'+s+'" style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%;--hx:'+hx.toFixed(1)+'%;--hy:'+hy.toFixed(0)+'px"><i></i></div>'}
/* القمر: صورة بدر حقيقية (Pixabay، رخصة Pixabay Content License، site/moon.jpg) والإضاءة حسب طور القمر الحقيقي.
   الجزء المضلم بيبان خافت جدًا زي ضوء الأرض الحقيقي، والخط بين النور والضلمة ناعم. */
/* كل قمر بـ ids خاصة بيه: القمر بيترسم في كارت الرئيسية والمواقيت، ولو اتكرر الـ id المتصفح بياخد أول واحد (المخفي) والقمر يطلع مربع */
var mN=0;
function moonSVG(d){var u="skM"+(++mN),k=(1-Math.cos(2*Math.PI*d/29.53))/2,wax=d<=15,r=40,c=44;var rx=(Math.abs(1-2*k)*r).toFixed(2);
 var lit="M"+c+" "+(c-r)+" A"+r+" "+r+" 0 0 "+(wax?1:0)+" "+c+" "+(c+r)+" A"+rx+" "+r+" 0 0 "+((k>0.5)===wax?1:0)+" "+c+" "+(c-r)+"Z";
 var img='<image href="/moon.jpg" x="'+(c-r)+'" y="'+(c-r)+'" width="'+2*r+'" height="'+2*r+'" preserveAspectRatio="xMidYMid slice"/>';
 return'<svg class="sk-moon" viewBox="0 0 88 88" aria-hidden="true"><defs>'+
  '<clipPath id="'+u+'c"><circle cx="'+c+'" cy="'+c+'" r="'+r+'"/></clipPath>'+
  '<filter id="'+u+'t"><feGaussianBlur stdDeviation="1.2"/></filter><mask id="'+u+'m"><rect width="88" height="88" fill="#000"/><path d="'+lit+'" fill="#fff" filter="url(#'+u+'t)"/></mask></defs>'+
  '<g clip-path="url(#'+u+'c)"><g opacity=".05">'+img+'</g><g mask="url(#'+u+'m)">'+img+'</g></g></svg>'}
var PHN=function(d){return d<=1||d>=29?"محاق":d<7?"هلال":d<9?"تربيع أول":d<14?"أحدب متزايد":d<=16?"بدر":d<22?"أحدب متناقص":d<24?"تربيع ثانٍ":"هلال آخر الشهر"};
function stars(){var h="";for(var i=0;i<26;i++){var x=(i*37%97)+1.5,y=(i*53%70)+3,s=(i%3)*.5+1;h+='<b style="left:'+x+'%;top:'+y+'%;width:'+s+'px;height:'+s+'px;animation-delay:'+(i%7)*.6+'s"></b>'}return'<div class="sk-stars">'+h+'</div>'}
function build(){var hero=document.querySelector("section.hero");if(!hero)return null;var el=document.getElementById("skyCard");if(el)return el;
 el=document.createElement("section");el.className="container sky-card";el.id="skyCard";el.dataset.v="home";el.setAttribute("aria-label","حالة السماء والصلاة القادمة");
 el.innerHTML='<div class="sk-bg"></div><div class="sk-scene"></div><div class="sk-clouds" aria-hidden="true"></div><div class="sk-info"><div class="sk-day"><b class="sk-wd"></b><small class="sk-city"></small></div><div class="sk-dates"><div><b class="sk-hj"></b><small class="sk-hy"></small></div><div><b class="sk-gr"></b><small class="sk-gy"></small></div></div><a class="sk-next" href="#prayer"><span class="sk-np"></span><b class="sk-cd"></b></a><div class="sk-meta"><span class="sk-label"></span><span class="sk-period"></span></div></div>';
 hero.parentNode.insertBefore(el,hero);window.__placeDayArc&&__placeDayArc();return el}
/* خط اسم اليوم (ديواني) حروفه العالية بتطلع فوق سطره بكتير، وبتختلف حسب اليوم ومقاس الخط في الموبايل،
   فبنقيس أعلى نقطة في الحروف فعلًا ونزوّد المسافة فوقها لحد ما تبقى جوه الكارت بهامش ثابت */
var wdKey="";function fitWd(el){var w=el.querySelector(".sk-wd");if(!w||!w.textContent)return;var cs=getComputedStyle(w),k=w.textContent+"|"+cs.fontSize+"|"+cs.fontFamily;if(k===wdKey)return;
 /* لازم نستنى خط اسم اليوم نفسه يتحمّل، وإلا القياس بيطلع على خط بديل أقصر وبيتقص على الموبايل */
 (document.fonts&&document.fonts.load?document.fonts.load(cs.fontSize+" "+cs.fontFamily,w.textContent):Promise.resolve()).then(function(){try{var c=document.createElement("canvas").getContext("2d");c.font=cs.fontSize+" "+cs.fontFamily;var mt=c.measureText(w.textContent),rg=document.createRange();rg.selectNodeContents(w);var rw=rg.getBoundingClientRect().width;
  /* أندرويد بيكبّر الخط حسب «حجم الخط» في إعدادات الموبايل من غير ما يغيّر font-size المحسوب، فبنقيس التكبير الفعلي من عرض الكلمة على الشاشة */
  var zoom=mt.width>0&&rw>0?rw/mt.width:1,asc=mt.actualBoundingBoxAscent*zoom;
  w.style.paddingTop="";var p0=parseFloat(getComputedStyle(w).paddingTop)||0;w.style.paddingTop="0px";var m=document.createElement("span");m.style.cssText="display:inline-block;width:0;height:0;vertical-align:baseline";w.appendChild(m);var base=m.getBoundingClientRect().top,card=el.getBoundingClientRect().top;m.remove();
  var need=Math.ceil(asc+parseFloat(cs.fontSize)*zoom*.4-(base-card));w.style.paddingTop=Math.max(p0,need)+"px";wdKey=k}catch(e){w.style.paddingTop=""}})}
var last="",dKey="",FM={};
/* بنكتب النص بس لو اتغيّر (الكتابة بتعيد رسم الكارت) */
function put(el,sel,v){var e=el.querySelector(sel);if(e&&e.textContent!==v)e.textContent=v}
function fmts(z){var k=z||"";return FM[k]||(FM[k]={wd:new Intl.DateTimeFormat("ar",{weekday:"long",timeZone:z}),hj:new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric",timeZone:z}),gr:new Intl.DateTimeFormat("ar-EG",{day:"numeric",month:"long",year:"numeric",timeZone:z})})}
/* المشهد (شمس بمكانها الحقيقي / قمر بطوره / نجوم) — بيستخدمه كارت اليوم وكارت المواقيت */
/* بالليل القمر بيمشي على نفس القوس الصغير بتاع الشمس في الرئيسية: من بعد المغرب لحد الفجر */
function nightF(){try{var t=prayerDay(0).t,h=cityH(),a=t.maghrib+0.6,z=t.fajr+24;if(h<t.fajr)h+=24;return Math.max(0,Math.min(1,(h-a)/(z-a)))}catch(e){return .5}}
function scene(){var st=state(),d=hDay(),nf=st.s==="night"?nightF():0;var mh="";if(st.s==="night"){var hx=54-26*nf,hy=128-78*Math.sin(Math.PI*nf);mh=moonSVG(((Date.now()/864e5-10962.76)%29.530589+29.530589)%29.530589).replace('<svg class="sk-moon"','<svg class="sk-moon" style="--hx:'+hx.toFixed(1)+'%;--hy:'+hy.toFixed(0)+'px"')}
 return{key:st.s+"|"+(st.s==="night"?d+"|"+Math.round(nf*40):Math.round(st.f*60)),html:(st.s==="night"||st.s==="twilight"?stars():"")+(st.s==="night"?mh:sunEl(st.f,st.s))}}
window.__skyScene=function(){return scene()};
var hd={k:-1,v:15};function hDay(){var k=Math.floor(Date.now()/6e4);if(hd.k!==k){hd.k=k;hd.v=hijriDay()}return hd.v}
function paint(){var el=build();if(!el)return;var st=state(),d=hDay();if(el.dataset.sky!==st.s)el.dataset.sky=st.s;
 var sn=scene();if(sn.key!==last){last=sn.key;var sc=el.querySelector(".sk-scene");sc.innerHTML=sn.html;
  put(el,".sk-label",st.s==="night"?"القمر الليلة: "+PHN(d):st.s==="dawn"?"قبيل الشروق":st.s==="twilight"?"بعد الغروب":st.s==="dusk"?"الشمس تميل إلى الغروب":"الشمس "+(st.f<.3?"في أول النهار":st.f<.7?"في كبد السماء":"بعد الزوال"))}
 /* التواريخ بتتغيّر مرة في اليوم: بنحسبها مرة في الدقيقة بس، والمنسّقات بتتعمل مرة لكل منطقة زمنية */
 var mk=Math.floor(Date.now()/6e4)+"|"+tz();if(mk!==dKey){dKey=mk;try{var z=tz(),now=new Date(),F=fmts(z),gv=function(p,k){return(p.find(function(x){return x.type===k})||{}).value||""};
  put(el,".sk-wd",F.wd.format(now));fitWd(el);put(el,".sk-city",(typeof P!=="undefined"&&P.name)?P.name:"");
  var hp=F.hj.formatToParts(now);put(el,".sk-hj",gv(hp,"day")+" "+gv(hp,"month"));put(el,".sk-hy",gv(hp,"year")+" هـ");
  var gp=F.gr.formatToParts(now);put(el,".sk-gr",gv(gp,"day")+" "+gv(gp,"month"));put(el,".sk-gy",gv(gp,"year"))}catch(e){}}
 var ch=document.querySelector(".tb-strip .tp-chip b");put(el,".sk-period",ch?ch.textContent:"");
 var n=next();if(n){put(el,".sk-np",PN[n.k]+" بعد");put(el,".sk-cd",fmt(n.left))}}
requestAnimationFrame(paint);if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",paint);/* كارت السماء في الرئيسية بس: لا يوجد داعي يتحسب كل ثانية وهو مش ظاهر */__wEverySec(function(){if(!document.hidden&&(document.documentElement.dataset.view||"home")==="home")paint()});document.addEventListener("visibilitychange",function(){if(!document.hidden){last="";paint()}});
window.__skyCard=paint;})();


;(function(){/* ===== ترتيب الرئيسية (v227): بلا تكرار ===== */
var ar=__ar;
/* ١) العبارة داخل بطاقة السماء */
function phrase(){var c=document.getElementById("skyCard");if(!c)return;var m=c.querySelector(".sk-meta");if(!m||m.querySelector(".sk-dhikr"))return;var lb=m.querySelector(".sk-label");var p=document.createElement("span");p.className="sk-dhikr";p.textContent="اجعل لسانك رطبًا بذكر الله";if(lb){var sc=c.querySelector(".sk-scene");lb.hidden=true;new MutationObserver(function(){sc&&sc.setAttribute("title",lb.textContent);c.setAttribute("aria-description",lb.textContent)}).observe(lb,{childList:true,characterData:true,subtree:true})}m.insertBefore(p,m.firstChild)}
/* شاشة «تقبّل الله»: مرة واحدة في اليوم لما الصباح والمساء والنوم يكملوا */
function tqbl(){var k="wird-tqbl",d=new Date().toDateString();try{if(localStorage.getItem(k)===d)return;localStorage.setItem(k,d)}catch(e){return}
 var o=document.createElement("div");o.className="tq-ov";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-labelledby","tqT");
 o.innerHTML='<div class="tq-card"><img src="/art/wc-mosque.webp" alt="" class="tq-art"><h2 id="tqT">أتممت وِرد اليوم</h2><p>الصباح والمساء والنوم، تقبّل الله منك</p><button type="button" class="btn tq-ok">الحمد لله</button></div>';
 function x(){o.classList.add("tq-out");setTimeout(function(){o.remove()},250)}o.addEventListener("click",function(e){if(e.target===o||e.target.closest(".tq-ok"))x()});document.addEventListener("keydown",function f(e){if(e.key==="Escape"){x();document.removeEventListener("keydown",f)}});
 document.body.appendChild(o);setTimeout(function(){var b=o.querySelector(".tq-ok");b&&b.focus()},50)}
/* ٢) عنوان «وِردك اليوم»: التقدّم بدل التاريخ */
var NM={morning:"أذكار الصباح",evening:"أذكار المساء",sleep:"أذكار النوم"};
function today(){var h=document.getElementById("todayDate");if(!h)return;var ks=["morning","evening","sleep"],done=0,nextK=null;try{ks.forEach(function(k){if(catPct(k)>=100)done++;else if(!nextK)nextK=k});var tc=null;try{tc=timeCategory()}catch(e){}if(tc&&ks.indexOf(tc)>-1&&catPct(tc)<100)nextK=tc}catch(e){return}
 if(done===3)tqbl();
 var t=done===3?"أتممت وِرد اليوم كاملًا، تقبّل الله":"أتممت "+ar(done)+" من ٣"+(nextK?" — التالي: "+NM[nextK]:"");if(h.textContent!==t){h.textContent=t;h.classList.add("td-prog")}}
/* ٣) إخفاء شريط الصلاة القادمة في الرئيسية طالما بطاقة السماء ظاهرة */
function watch(){var c=document.getElementById("skyCard"),H=document.documentElement;if(!c)return;var on=c.offsetParent!==null;var r=c.getBoundingClientRect();var tb=document.querySelector(".topbar");var top=tb?tb.getBoundingClientRect().bottom:0;H.classList.toggle("sky-vis",on&&r.bottom>top+70&&r.top<innerHeight)}addEventListener("scroll",function(){watch()},{passive:true});addEventListener("hashchange",function(){setTimeout(watch,50)});
function tick(){phrase();today();watch()}
requestAnimationFrame(tick);__wEverySec(function(){if(!document.hidden&&(document.documentElement.dataset.view||"home")==="home")tick()});document.addEventListener("visibilitychange",function(){if(!document.hidden)tick()});
})();;(function(){/* ===== كارت اليوم: سما حيّة + الجو الفعلي =====
 ١) لون السما: نقاط ثابتة على مواعيد الصلاة في مدينة المستخدم (الفجر، الشروق، الضحى، الظهر، العصر، قبيل المغرب، المغرب، الشفق، العشاء)،
    واللون بيتدرّج بينهم حسب الوقت الحالي — فالسما بتتغيّر مع النهار بالتدريج زي الحقيقة.
 ٢) الجو (Open-Meteo، مجاني ومن غير حساب): درجة الحرارة وحالة الجو، بإحداثيات مقرّبة لرقم عشري واحد، ومحفوظة ٣٠ دقيقة.
    من غير نت: السما بتشتغل بالوقت بس والشارة بتختفي. الستايل في css/17-sky-live.css */
var ar=__ar;
/* [أعلى، وسط، أسفل، توهّج] لكل نقطة */
/* ألوان مأخوذة من صور سما حقيقية: الأزرق بيفضل لحد الغروب، والبرتقالي عند الأفق بس، والبنفسجي بعد ما الشمس تغيب */
/* [أعلى، وسط، أسفل، توهّج، كثبان بعيدة، كثبان قريبة] — الكثبان بتاخد لون النور: رملي بالنهار، دافي وقت الغروب، كحلي بالليل */
var K={
 night:["#04060f","#0a1230","#16244a","rgba(190,205,255,.08)","#0b1230","#060914"],
 fajr:["#0b1230","#23305e","#5d5a86","rgba(255,170,130,.22)","#1d1d3a","#121228"],
 dawn:["#1d3566","#5d6f9e","#e9a46f","rgba(255,180,120,.45)","#4a3a48","#2e2433"],
 sunrise:["#2f5e9e","#7fa3cf","#f6c48f","rgba(255,210,150,.55)","#b98c62","#8f6743"],
 morning:["#2b6cb6","#5a9ad8","#a6cdee","rgba(255,250,225,.35)","#cfa676","#ac8150"],
 noon:["#1d64b8","#3a87d6","#8cc0ec","rgba(255,255,235,.35)","#d1aa78","#b08552"],
 asr:["#2463aa","#4f8bc8","#b8d3e6","rgba(255,235,190,.35)","#c99a64","#a57444"],
 golden:["#2a5c9c","#6e95c0","#f0c38e","rgba(255,200,120,.55)","#b07a4e","#86583a"],
 maghrib:["#22396e","#8a6f9a","#f08a52","rgba(255,150,80,.60)","#7a4a3c","#4f2f2a"],
 dusk:["#141d44","#3d3566","#a45a5c","rgba(220,120,110,.25)","#2c2238","#1b1626"],
 isha:["#0a1030","#141f45","#2a325e","rgba(190,200,255,.10)","#141a33","#0b0f22"]
};
function hex(c){var m=c.match(/[\d.]+/g);if(c[0]==="#")return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),1];return m.map(Number)}
function mix(a,b,f){var x=hex(a),y=hex(b);if(a[0]==="#"&&b[0]==="#")return"#"+[0,1,2].map(function(i){return("0"+Math.round(x[i]+(y[i]-x[i])*f).toString(16)).slice(-2)}).join("");return"rgba("+[0,1,2].map(function(i){return Math.round(x[i]+(y[i]-x[i])*f)}).join(",")+","+(x[3]+(y[3]-x[3])*f).toFixed(3)+")"}
function stops(){var t=prayerDay(0).t;return[[t.fajr-1.2,"night"],[t.fajr,"fajr"],[t.sunrise-.4,"dawn"],[t.sunrise,"sunrise"],[t.sunrise+1.3,"morning"],[t.dhuhr,"noon"],[t.asr,"asr"],[t.maghrib-.6,"golden"],[t.maghrib,"maghrib"],[t.maghrib+.45,"dusk"],[t.isha,"isha"],[t.isha+1.2,"night"]]}
function colors(h){var s=stops();if(h<s[0][0])return K.night;for(var i=0;i<s.length-1;i++){var a=s[i],b=s[i+1];if(h>=a[0]&&h<b[0]){var f=(h-a[0])/(b[0]-a[0]);f=f*f*(3-2*f);return K[a[1]].map(function(c,j){return mix(c,K[b[1]][j],f)})}}return K.night}
/* مكان التوهّج: مع الشمس بالنهار، وفوق ناحية القمر بالليل */
/* التوهّج على الشمس نفسها (نفس معادلة مكانها في 31-sky.js)، وعند الأفق قبل الشروق وبعد الغروب */
function glowAt(h){try{var t=prayerDay(0).t;if(h>=t.sunrise-.5&&h<=t.maghrib+.5){var f=Math.max(0,Math.min(1,(h-t.sunrise)/(t.maghrib-t.sunrise)));return[(86-74*f)+"%",(96-74*Math.sin(Math.PI*f))+"%"]}}catch(e){}return["30%","10%"]}

/* الكروت اللي عليها السما: كارت اليوم في الرئيسية، وكارت الصلاة القادمة في المواقيت */
function cards(){var a=[],k=document.getElementById("skyCard"),p=document.querySelector("#prayer .pc2 .prayer-head");if(k)a.push(k);if(p)a.push(p);return a}
/* كارت المواقيت: طبقة سما ورا المحتوى (نفس طبقات كارت اليوم) */
function layer(el){if(el.id==="skyCard"||el.querySelector(".w-skyl"))return;var l=document.createElement("div");l.className="w-skyl";l.setAttribute("aria-hidden","true");l.innerHTML='<div class="sk-bg"></div><div class="sk-scene"></div><div class="sk-clouds"></div>';el.insertBefore(l,el.firstChild)}
// الإحداثيات تُستخدم محليًا فقط حين يحفظ منتقي المدن المدينة بوضع geo.
var landmarks=[
 ["makkah",21.4225,39.8262,0.22],["madinah",24.4672,39.6111,0.25],
 ["cairo",30.0320,31.2560,0.25],["riyadh",24.7136,46.6753,0.30]
];
function cityLandmark(){
 if(typeof P==="undefined"||!P)return "";
 var lat=Number(P.lat),lng=Number(P.lng);
 for(var i=0;i<landmarks.length;i++){
  var l=landmarks[i];
  if(P.city===l[0]||(P.city==="geo"&&Math.hypot(lat-l[1],(lng-l[2])*Math.cos(l[1]*Math.PI/180))<=l[3]))return l[0];
 }
 return "";
}
var lastSky=-1;
function paintSky(force){var h;try{h=__nowH()}catch(e){return}
 var k=Math.round(h*30);if(k===lastSky&&!force)return;lastSky=k;/* كل دقيقتين كفاية: التغيير بطيء */
 var c;try{c=colors(h)}catch(e){return}var g=glowAt(h),ph=phase(h),landmark=cityLandmark();
 cards().forEach(function(el){var st=el.style;st.setProperty("--sk-top",c[0]);st.setProperty("--sk-mid",c[1]);st.setProperty("--sk-low",c[2]);st.setProperty("--sk-glow",c[3]);st.setProperty("--sk-gx",g[0]);st.setProperty("--sk-gy",g[1]);st.setProperty("--dune-far",c[4]);st.setProperty("--dune-near",c[5]);if(el.dataset.ph!==ph)el.dataset.ph=ph;
  if(landmark)el.dataset.landmark=landmark;else delete el.dataset.landmark;
  /* كارت اليوم بيرسم مشهده بنفسه (31-sky.js)؛ كارت المواقيت بياخد القمر والنجوم بالليل بس — الشمس عنده على القوس (39-prayer-card.js) */
  if(el.id!=="skyCard"&&window.__skyScene){var sc=el.querySelector(".w-skyl .sk-scene"),sn=__skyScene(),night=/^(night|twilight)/.test(sn.key),k2=night?sn.key:"day";if(sc&&sc.dataset.k!==k2){sc.dataset.k=k2;sc.innerHTML=night?sn.html:""}}})}

/* ===== الجو ===== */
var WX={0:["clear","صافي"],1:["clear","صافي غالبًا"],2:["partly","غائم جزئيًا"],3:["cloudy","غائم"],45:["fog","ضباب"],48:["fog","ضباب"],
 51:["rain","رذاذ"],53:["rain","رذاذ"],55:["rain","رذاذ"],56:["rain","رذاذ متجمّد"],57:["rain","رذاذ متجمّد"],61:["rain","مطر خفيف"],63:["rain","مطر"],65:["rain","مطر غزير"],66:["rain","مطر متجمّد"],67:["rain","مطر متجمّد"],
 71:["snow","ثلج خفيف"],73:["snow","ثلج"],75:["snow","ثلج كثيف"],77:["snow","ثلج"],80:["rain","زخّات مطر"],81:["rain","زخّات مطر"],82:["rain","زخّات غزيرة"],85:["snow","زخّات ثلج"],86:["snow","زخّات ثلج"],95:["storm","عاصفة رعدية"],96:["storm","عاصفة رعدية"],99:["storm","عاصفة رعدية"]};
var IC={clear:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
 night:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 partly:'<path d="M8 4.5v1.5M3.5 9H5M4.8 5.8l1 1M12.2 5.8l-1 1"/><path d="M5.6 11.5A3.5 3.5 0 0 1 11.6 8"/><path d="M8 20h9.5a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.4A3 3 0 0 0 8 20z"/>',
 cloudy:'<path d="M7 19h10.5a4 4 0 0 0 0-8 6 6 0 0 0-11.4 1.8A3.2 3.2 0 0 0 7 19z"/>',
 fog:'<path d="M4 9h16M3 13h18M5 17h14"/>',
 rain:'<path d="M7 15h10.5a4 4 0 0 0 0-8 6 6 0 0 0-11.4 1.8A3.2 3.2 0 0 0 7 15z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
 snow:'<path d="M7 15h10.5a4 4 0 0 0 0-8 6 6 0 0 0-11.4 1.8A3.2 3.2 0 0 0 7 15z"/><path d="M8 19h.01M12 20h.01M16 19h.01"/>',
 storm:'<path d="M7 14h10.5a4 4 0 0 0 0-8 6 6 0 0 0-11.4 1.8A3.2 3.2 0 0 0 7 14z"/><path d="M12.5 15l-2 3.5h3l-2 3.5"/>'};
/* الطقس زينة مش أساسي: يتحدّث كل ٣ ساعات بالكتير، ولو الخدمة رفضت (زحمة ٤٢٩ أو عطل) نسكت ١٢ ساعة — عشان آلاف الفتحات مايضربوش open-meteo */
var KEY="wird-wx",TTL=3*36e5,BACK="wird-wx-off",busy=0;
function off(){try{return Date.now()<+(localStorage.getItem(BACK)||0)}catch(e){return false}}
function coords(){try{if(typeof P==="undefined"||P.lat==null)return null;return[(+P.lat).toFixed(1),(+P.lng).toFixed(1)]}catch(e){return null}}
function cached(c){try{var v=JSON.parse(localStorage.getItem(KEY)||"null");if(v&&v.k===c.join(","))return v}catch(e){}return null}
function load(){var c=coords();if(!c)return;var v=cached(c);if(v)show(v);if((v&&Date.now()-v.at<TTL)||busy||!navigator.onLine||off())return;busy=1;
 fetch("https://api.open-meteo.com/v1/forecast?latitude="+c[0]+"&longitude="+c[1]+"&current=temperature_2m,weather_code,is_day&timezone=auto").then(function(r){if(!r.ok){try{localStorage.setItem(BACK,String(Date.now()+12*36e5))}catch(e){}return null}return r.json()}).then(function(j){busy=0;if(!j||!j.current)return;
  var o={k:c.join(","),at:Date.now(),t:Math.round(j.current.temperature_2m),w:j.current.weather_code,d:j.current.is_day};try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}show(o)}).catch(function(){busy=0})}
var lastWx=null;
function show(o){lastWx=o;cards().forEach(function(el){showOn(el,o)})}
function showOn(el,o){var m=WX[o.w]||WX[0],kind=m[0];
 if(el.dataset.wx!==kind)el.dataset.wx=kind;clouds(el,kind);
 var b=el.querySelector(".sk-wx");if(!b){b=document.createElement("span");b.className="sk-wx";el.appendChild(b)}
 var ic=kind==="clear"&&!o.d?"night":kind,html='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[ic]+'</svg><b>'+ar(o.t)+'°</b><span>'+m[1]+'</span>';
 if(b.dataset.h!==html){b.innerHTML=html;b.dataset.h=html}b.hidden=false;b.setAttribute("aria-label","الجو الآن: "+m[1]+"، "+ar(o.t)+" درجة")}
/* ===== السحاب الواقعي =====
 بيتولّد من ضوضاء طبيعية (fractal noise) متكررة بالعرض من غير خط فاصل (تردد = ٤ دورات بالظبط في ٧٦٠) بنفس طريقة رسم السحاب في الألعاب، ويتحوّل لصورة مرة واحدة لكل كثافة
 (الرسم من الضوضاء تقيل، والصورة الجاهزة خفيفة وهي بتتحرّك). الكثافة من حالة الجو، واللون من نور الوقت (data-ph في CSS) */
var COV={partly:.32,cloudy:.9,rain:.95,storm:.97,snow:.85},CL={};
function cloudSVG(cov){var b=(-(2.55-cov*1.55)).toFixed(2),sh=(cov>.8?.12:.14),f="<feTurbulence type='fractalNoise' baseFrequency='0.0052632 0.011' numOctaves='6' seed='7' stitchTiles='stitch'/>";
 return"<svg xmlns='http://www.w3.org/2000/svg' width='760' height='380'><defs>"+
 "<filter id='c' x='0' y='0' width='100%' height='100%'>"+f+"<feColorMatrix type='matrix' values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4 0 0 0 "+b+"'/></filter>"+
 "<filter id='s' x='0' y='0' width='100%' height='100%'>"+f+"<feColorMatrix type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 "+(b-.15).toFixed(2)+"'/><feOffset dy='10'/><feGaussianBlur stdDeviation='0 6'/></filter>"+
 "<linearGradient id='v' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='white'/><stop offset='.6' stop-color='white' stop-opacity='.85'/><stop offset='1' stop-color='white' stop-opacity='.2'/></linearGradient><mask id='m'><rect width='760' height='380' fill='url(#v)'/></mask></defs>"+
 "<g mask='url(#m)'><rect width='760' height='380' filter='url(#s)' opacity='"+sh+"'/><rect width='760' height='380' filter='url(#c)'/></g></svg>"}
function cloudImg(kind,cb){var cov=COV[kind];if(!cov)return cb(null);if(CL[kind])return cb(CL[kind]);
 var im=new Image();im.onload=function(){try{var c=document.createElement("canvas");c.width=760;c.height=380;c.getContext("2d").drawImage(im,0,0);CL[kind]="url("+c.toDataURL("image/png")+")"}catch(e){CL[kind]="url(\""+im.src+"\")"}cb(CL[kind])};
 im.onerror=function(){cb(null)};im.src="data:image/svg+xml,"+encodeURIComponent(cloudSVG(cov))}
function clouds(el,kind){var c=el.querySelector(".sk-clouds");if(!c||c.dataset.k===kind)return;c.dataset.k=kind;
 cloudImg(kind,function(u){if(c.dataset.k!==kind)return;if(u){c.style.backgroundImage=u;c.classList.add("on")}else c.classList.remove("on")})}
/* مرحلة النور (للون السحاب): من نفس نقاط الوقت */
function phase(h){try{var t=prayerDay(0).t;if(h<t.fajr-.2||h>=t.maghrib+.8)return"night";if(h<t.sunrise+.6)return"dawn";if(h<t.maghrib-.6)return"day";if(h<t.maghrib+.2)return"sunset";return"dusk"}catch(e){return"day"}}

/* طبقة المطر/الثلج: بتتعمل مرة واحدة لكل كارت */
function fx(el){if(el.querySelector(".sk-fx"))return;var d=document.createElement("div");d.className="sk-fx";d.setAttribute("aria-hidden","true");var h="";for(var i=0;i<48;i++)h+='<i style="left:'+(i*17%100)+'%;animation-delay:-'+((i%12)*.31).toFixed(2)+'s;animation-duration:'+(.55+(i%5)*.09).toFixed(2)+'s"></i>';d.innerHTML=h;var L=el.querySelector(".w-skyl");if(L)L.appendChild(d);else el.insertBefore(d,el.querySelector(".sk-info"))}
/* الحركة تقف لما الكارت مش ظاهر */
var io=window.IntersectionObserver?new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle("sk-off",!e.isIntersecting)})}):null;
function setup(el){if(el.dataset.wsky)return;el.dataset.wsky="1";el.classList.add("w-sky");layer(el);fx(el);if(io)io.observe(el);if(lastWx)showOn(el,lastWx)}
function run(){var a=cards();if(!a.length)return;a.forEach(setup);paintSky(true);load()}
__wOnDom(function(){if(cards().some(function(el){return!el.dataset.wsky}))run()});
var n=0;__wEverySec(function(){var v=document.documentElement.dataset.view||"home";if(v!=="home"&&v!=="prayer")return;paintSky();if(++n%60===0)load()});
document.addEventListener("visibilitychange",function(){if(!document.hidden)load()});
/* لما المستخدم يغيّر مدينته */
window.addEventListener("wird-prayer",function(){paintSky(true);load()});
window.addEventListener("storage",function(e){if(e.key==="wird-prayer"){paintSky(true);load()}});
run();
})();
;(function(){/* ===== صفحة المواقيت: كارت الصلاة القادمة + قائمة اليوم =====
 الكارت: السما الحيّة (38-sky-live.js) + قوس الشمس من الشرق للغرب وعليه علامات الصلوات + كثبان رملية بلون النور.
 القائمة: تنقّل بين الأيام، و«أوقات أخرى» (الإمساك والضحى والثلث الأخير) مطوية تحتها مع سطر التوقيت.
 الستايل في css/18-prayer-card.css */
var ar=__ar,NS="http://www.w3.org/2000/svg";
var W=360,H=300,CX=180,CY=252,RX=150,RY=196;
function hm(h){h=((h%24)+24)%24;var H=Math.floor(h),M=Math.round((h-H)*60);if(M===60){H=(H+1)%24;M=0}var pm=H>=12,h12=H%12||12;return ar(h12+":"+("0"+M).slice(-2))+" "+(pm?"م":"ص")}
function pt(f){var a=Math.PI*f;return[CX+RX*Math.cos(a),CY-RY*Math.sin(a)]}
function arcD(f){var e=pt(f);return"M"+(CX+RX)+" "+CY+" A"+RX+" "+RY+" 0 0 0 "+e[0].toFixed(1)+" "+e[1].toFixed(1)}

/* ===== الكارت ===== */
function head(){return document.querySelector("#prayer .pc2 .prayer-head")}
function build(h){if(h.querySelector(".pc-arc"))return;var L=h.querySelector(".w-skyl");if(!L)return;
 var s=document.createElementNS(NS,"svg");s.setAttribute("class","pc-arc");s.setAttribute("viewBox","0 0 "+W+" "+H);s.setAttribute("preserveAspectRatio","xMidYMax slice");s.setAttribute("aria-hidden","true");
 s.innerHTML='<defs><radialGradient id="pcSunG"><stop offset="0" stop-color="#fff6d8" stop-opacity=".85"/><stop offset=".35" stop-color="#ffd27a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>'+
  '<path class="pc-track" d="'+arcD(1)+'"/><path class="pc-done" d=""/><g class="pc-marks"></g><g class="pc-sun"><circle r="46" fill="url(#pcSunG)"/><circle class="pc-disc" r="13"/></g>';
 L.insertBefore(s,L.querySelector(".sk-clouds"));h.classList.add("pc-v2");
 var t=h.querySelector("#prayerTitle");if(t&&t.parentElement!==h)t.parentElement.classList.add("pc-main");
 /* المدينة فوق على اليمين: تضغط عليها تغيّرها */
 if(!h.querySelector(".pc-city")){var c=document.createElement("button");c.type="button";c.className="pc-city";c.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';c.onclick=function(){window.__wirdCity&&__wirdCity()};h.appendChild(c)}}
var lastKey="";
function paint(){var h=head();if(!h)return;build(h);var s=h.querySelector(".pc-arc");if(!s)return;var t,now;try{t=prayerDay(0).t;now=__nowH()}catch(e){return}
 var key=Math.round(now*30)+"|"+t.sunrise.toFixed(3);if(key===lastKey)return;lastKey=key;
 var span=t.maghrib-t.sunrise,f=(now-t.sunrise)/span,up=f>-.04&&f<1.04;
 /* علامات الظهر والعصر على القوس (الشروق والمغرب عند الأفق) */
 var mk="";[(t.dhuhr-t.sunrise)/span,(t.asr-t.sunrise)/span].forEach(function(x){var p=pt(x);mk+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3"/>'});s.querySelector(".pc-marks").innerHTML=mk;
 s.querySelector(".pc-done").setAttribute("d",f>0&&f<1?arcD(f):"");
 var g=s.querySelector(".pc-sun");g.style.display=up?"":"none";
 if(up){var ff=Math.max(-.04,Math.min(1.04,f)),p=pt(Math.max(0,Math.min(1,ff)));g.setAttribute("transform","translate("+p[0].toFixed(1)+" "+(p[1]+(ff<0||ff>1?14:0)).toFixed(1)+")");g.classList.toggle("low",ff<.08||ff>.92)}
 var c=h.querySelector(".pc-city span");try{var n=(typeof P!=="undefined"&&P.name)?P.name:"";if(c&&c.textContent!==n){c.textContent=n;c.parentNode.setAttribute("aria-label","المدينة: "+n+" — تغيير")}}catch(e){}}

/* ===== القائمة: التنقّل بين الأيام ===== */
var off=0,KEYS=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
var dayF=null,hijF=null;
function fmtDay(o){try{var z=P.tz,d=new Date(Date.now()+864e5*o);dayF=dayF||new Intl.DateTimeFormat("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:z});hijF=hijF||new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric",timeZone:z});return[dayF.format(d),hijF.format(d)]}catch(e){return["",""]}}
function nav(){var list=document.getElementById("prayerList");if(!list)return;var bar=document.getElementById("pcDay");
 if(!bar){bar=document.createElement("div");bar.id="pcDay";bar.className="pc-day";
  bar.innerHTML='<button type="button" data-d="-1" aria-label="اليوم السابق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button><button type="button" class="pc-dt"><b></b><small></small></button><button type="button" data-d="1" aria-label="اليوم التالي"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>';
  list.parentNode.insertBefore(bar,list);
  bar.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;off=b.dataset.d?Math.max(-30,Math.min(30,off+(+b.dataset.d))):0;day();if(!b.dataset.d)bar.querySelector('[data-d="1"]').focus()})}
 day()}
function day(){var bar=document.getElementById("pcDay"),list=document.getElementById("prayerList");if(!bar||!list)return;
 var d=fmtDay(off),b=bar.querySelector("b"),s=bar.querySelector("small");if(b.textContent!==d[0])b.textContent=d[0];if(s.textContent!==d[1])s.textContent=d[1];
 var date=bar.querySelector(".pc-dt");date.disabled=!off;
 date.setAttribute("aria-label",off?d.join("، ")+"، العودة إلى اليوم":d.join("، "));
 bar.classList.toggle("is-other",!!off);list.classList.toggle("pc-other",!!off);
 /* يوم مرة أخرى: نكتب مواقيته في نفس الصفوف (والحالة والعلامات بتختفي)، واليوم: app.js بيكتب الأصلي */
 var t;try{t=prayerDay(off).t}catch(e){return}
 KEYS.forEach(function(k){var li=list.querySelector("li."+k),st=li&&li.querySelector("strong");if(!st)return;if(off){if(!st.dataset.o)st.dataset.o=st.textContent;var v=hm(t[k]);if(st.textContent!==v)st.textContent=v}});
 if(!off&&list.querySelector("strong[data-o]")&&typeof renderPrayer==="function")try{renderPrayer()}catch(e){}
 extras(t)}

/* ===== أوقات أخرى + سطر التوقيت ===== */
var offF=null;
function tzLine(){try{if(!offF)offF=new Intl.DateTimeFormat("en",{timeZone:P.tz,timeZoneName:"shortOffset"});var z=(offF.formatToParts(new Date()).find(function(x){return x.type==="timeZoneName"})||{}).value||"";z=z.replace("GMT","UTC");var c=P.name||"",m=document.getElementById("prayerPlace"),meth=m?(m.textContent.split("بطريقة")[1]||"").trim():"";return"بتوقيت "+c+" ("+ar(z||"UTC")+")"+(meth?" · "+meth:"")}catch(e){return""}}
function extras(t){var list=document.getElementById("prayerList");if(!list)return;var x=document.getElementById("pcMore");
 if(!x){x=document.createElement("details");x.id="pcMore";x.className="pc-more";x.innerHTML='<summary>أوقات أخرى<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div class="pc-more-b"></div>';list.parentNode.insertBefore(x,list.nextSibling)}
 var t1;try{t1=prayerDay(off+1).t}catch(e){t1=t}
 var night=(t1.fajr+24)-t.maghrib,last=t.maghrib+night*2/3;
 /* الإمساك: ١٠ دقايق قبل الفجر (المعتاد في التقاويم)، الضحى: ٢٠ دقيقة بعد الشروق، الثلث الأخير: من تقسيم الليل (المغرب ← فجر اليوم اللي بعده) */
 var html='<div class="pc-more-g"><div><span>الإمساك</span><b>'+hm(t.fajr-1/6)+'</b></div><div><span>الضحى</span><b>'+hm(t.sunrise+1/3)+'</b></div><div><span>الثلث الأخير</span><b>'+hm(last)+'</b></div></div><p>'+tzLine()+'</p>';
 var b=x.querySelector(".pc-more-b");if(b.dataset.h!==html){b.innerHTML=html;b.dataset.h=html}}

function run(){if(!head())return;paint();nav()}
__wOnDom(function(){var h=head();if(h&&h.querySelector(".w-skyl")&&!h.querySelector(".pc-arc"))run();var L=document.getElementById("prayerList");if(L&&!document.getElementById("pcDay"))nav();
 /* app.js بيعيد رسم القائمة بمواقيت اليوم؛ لو المستخدم على يوم مرة أخرى نرجّع مواقيت اليوم ده */
 else if(L&&off){var s0=L.querySelector("strong");if(s0&&!s0.dataset.o)day()}});
var n=0;__wEverySec(function(){if((document.documentElement.dataset.view||"")!=="prayer")return;paint();if(++n%60===0&&!off)day()});
__wOnView(function(){if(document.documentElement.dataset.view==="prayer"){if(off){off=0}run()}});
window.addEventListener("storage",function(e){if(e.key==="wird-prayer"){lastKey="";dayF=hijF=offF=null;run()}});
run();
})();
;(function(){"use strict";
/* ===== صفحة المواقيت: الترتيب والأدوات + صفحة «إعدادات المواقيت» =====
 الصفحة: الكارت ← اليوم ← القائمة ← أوقات أخرى ← الأسبوع ← «فعّل الأذان» (لو مقفول) ← الأدوات.
 الإعدادات صفحة واحدة بتتفتح من الترس في الكارت ومن «الإعدادات ← مواقيت الصلاة» ومن معالج الإعداد.
 الستايل في css/19-prayer-page.css */
var ar=__ar;
var I=function(d){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'};
var IC={qibla:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',month:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 hijri:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',alarm:'<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 2M5 4 3 6M19 4l2 2"/>',
 pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',chev:'<path d="M15 6l-6 6 6 6"/>',bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/>'};
var PR=["fajr","dhuhr","asr","maghrib","isha"],NM={fajr:"الفجر",dhuhr:"الظهر",asr:"العصر",maghrib:"المغرب",isha:"العشاء"};

/* ===== الصفحة ===== */
function tools(){var card=document.querySelector("#prayer .prayer-card");if(!card||document.getElementById("ptTools"))return;
 var T=[["qibla","القبلة",function(){__openQibla()}],["month","جدول الشهر",function(){__openMonth()}],["hijri","الهجري",function(){__openHijri()}]];
 /* منبّه الفجر في تطبيق أندرويد بس */
 if(window.__WIRD_NATIVE)T.push(["alarm","منبّه الفجر",function(){__openAlarm()}]);
 var w=document.createElement("div");w.id="ptTools";w.className="pt-tools";w.style.setProperty("--n",T.length);
 T.forEach(function(t){var b=document.createElement("button");b.type="button";b.className="pt-tool";b.innerHTML='<span class="pt-tool-ic">'+I(IC[t[0]])+'</span>'+t[1];b.onclick=t[2];w.appendChild(b)});
 card.appendChild(w)}
/* ترتيب ثابت للأقسام اللي بتتبني من ملفات مختلفة */
var ORDER=["#pcDay","#prayerList","#pcMore","#slWeek",".rdy-card","#ptTools"];
function order(){var card=document.querySelector("#prayer .prayer-card");if(!card)return;var prev=card.querySelector(".prayer-head");if(!prev)return;
 ORDER.forEach(function(s){var e=card.querySelector(":scope > "+s);if(!e)return;if(prev.nextElementSibling!==e)prev.after(e);prev=e})}
function gear(){var b=document.getElementById("prayerSettingsBtn");if(b&&!b.dataset.pt){b.dataset.pt=1;b.addEventListener("click",function(){window.__openPrayerSettings()})}}
function page(){tools();gear();order()}

/* ===== صفحة الإعدادات ===== */
var pg=null;
function methodOpts(){var auto=__nearMethod(P.lat,P.lng);
 return'<option value="auto"'+(P.mUser?"":" selected")+'>تلقائي حسب موقعك — '+(METHOD_NAMES[auto]||"")+'</option>'+Object.keys(METHOD_NAMES).map(function(k){return'<option value="'+k+'"'+(P.mUser&&P.method===k?" selected":"")+'>'+METHOD_NAMES[k]+'</option>'}).join("")}
function iqOpts(v){return[0,5,10,15,20,25,30,35,40].map(function(m){return'<option value="'+m+'"'+(m===v?" selected":"")+'>'+(m?ar(m)+" د":"بدون")+'</option>'}).join("")}
function adjV(k){var v=+((P.adj||{})[k])||0;return(v>0?"+":v<0?"−":"")+ar(Math.abs(v))}
function html(){var q=window.__iqama?__iqama.get():{},anyAdj=PR.some(function(k){return+((P.adj||{})[k])});
 var where=P.pick?"مدينة مختارة":P.city==="geo"?"محدّدة من موقعك":"مدينة افتراضية — حدّد موقعك لتكون المواقيت دقيقة";
 return''+
 '<section class="pt-sec"><h2>الموقع</h2><div class="pt-box"><div class="pt-row"><span class="pt-ic">'+I(IC.pin)+'</span><div class="pt-tx"><b data-v="city"></b><small>'+where+'</small></div><button type="button" class="btn btn-primary btn-sm" data-a="city">تغيير</button></div></div></section>'+
 '<section class="pt-sec"><h2>طريقة الحساب</h2><div class="pt-box"><label class="pt-row pt-sel"><select data-a="method" aria-label="طريقة الحساب">'+methodOpts()+'</select></label></div><p class="pt-note">يختار الوضع التلقائي الطريقة المعتمدة في بلدك، ويتغيّر تلقائيًا عند السفر.</p></section>'+
 '<section class="pt-sec"><h2>وقت العصر</h2><div class="pt-seg" role="radiogroup" aria-label="وقت العصر">'+[[1,"الجمهور"],[2,"الحنفي"]].map(function(o){return'<button type="button" role="radio" data-a="asr" data-v="'+o[0]+'" aria-checked="'+((+P.asr||1)===o[0])+'">'+o[1]+'</button>'}).join("")+'</div><p class="pt-note">الجمهور: الشافعي والمالكي والحنبلي.</p></section>'+
 '<section class="pt-sec"><h2>الإقامة بعد الأذان</h2><div class="pt-box pt-grid">'+PR.map(function(k){return'<label><span>'+NM[k]+'</span><select data-a="iq" data-p="'+k+'">'+iqOpts(q[k])+'</select></label>'}).join("")+'</div><p class="pt-note">يظهر عدّاد للإقامة بعد كل أذان.</p></section>'+
 '<details class="pt-sec pt-adv"'+(anyAdj?" open":"")+'><summary><h2>متقدم: تعديل يدوي بالدقائق</h2>'+I('<path d="M6 9l6 6 6-6"/>')+'</summary><div class="pt-box">'+PR.map(function(k){return'<div class="pt-row pt-adj" data-k="'+k+'"><span class="pt-tx"><b>'+NM[k]+'</b></span><button type="button" data-a="adj" data-d="-1" aria-label="'+NM[k]+' ناقص دقيقة">−</button><output>'+adjV(k)+'</output><button type="button" data-a="adj" data-d="1" aria-label="'+NM[k]+' زائد دقيقة">+</button></div>'}).join("")+'</div><p class="pt-note">لمطابقة مسجدك أو تقويم بلدك. <button type="button" class="pt-link" data-a="reset">إعادة الكل إلى الصفر</button></p></details>'+
 '<section class="pt-sec"><h2>الأذان والتنبيهات</h2><div class="pt-box"><button type="button" class="pt-row pt-go" data-a="notif"><span class="pt-ic">'+I(IC.bell)+'</span><span class="pt-tx"><b>إعدادات الأذان والتنبيه</b><small>الصوت والتنبيه قبل كل صلاة</small></span>'+I(IC.chev)+'</button></div></section>'+
 '<p class="pt-note pt-priv">تُحسب المواقيت على جهازك. ولعرض حالة الطقس فقط تُرسَل إحداثيات تقريبية لمدينتك إلى خدمة الطقس Open-Meteo.</p>'}
function fill(){if(!pg)return;var x=pg.body.querySelector('[data-v="city"]');if(x)x.textContent=P.name||""}
function draw(){if(!pg)return;var open=!!(pg.body.querySelector(".pt-adv")||{}).open,y=pg.el.scrollTop;pg.body.innerHTML=html();fill();if(open)pg.body.querySelector(".pt-adv").open=true;pg.el.scrollTop=y}
function save(){savePrayer();try{window.__wirdPush&&__wirdPush.sync(true)}catch(e){}}
function onClick(e){var b=e.target.closest("[data-a]");if(!b||b.tagName==="SELECT")return;var a=b.dataset.a;
 if(a==="city")window.__wirdCity&&__wirdCity();
 else if(a==="asr"){P.asr=+b.dataset.v;save()}
 else if(a==="adj"){var k=b.closest("[data-k]").dataset.k;P.adj=Object.assign({},P.adj);P.adj[k]=Math.max(-60,Math.min(60,(+P.adj[k]||0)+(+b.dataset.d)));save()}
 else if(a==="reset"){P.adj={};save()}
 else if(a==="notif")window.__openNotif&&__openNotif()}
function onChange(e){var t=e.target,a=t.dataset.a;
 if(a==="method"){if(t.value==="auto"){P.mUser=0;P.method=__nearMethod(P.lat,P.lng)}else{P.mUser=1;P.method=t.value}save()}
 else if(a==="iq"&&window.__iqama){var o=__iqama.get();o[t.dataset.p]=+t.value;__iqama.set(o)}}
window.__openPrayerSettings=function(){if(pg&&pg.el.isConnected)return pg;
 pg=__wPage({title:"إعدادات المواقيت",sub:"الموقع وطريقة الحساب والإقامة",cls:"sh-page pt-set",onClose:function(){pg=null}});
 pg.body.addEventListener("click",onClick);pg.body.addEventListener("change",onChange);draw();return pg};
window.addEventListener("wird-prayer",draw);

/* الشروق مش صلاة: نشيل أي تعديل قديم عليه */
if(P.adj&&+P.adj.sunrise){P.adj=Object.assign({},P.adj);delete P.adj.sunrise;savePrayer()}
/* التلقائي: لو المستخدم ما اختارش طريقة بنفسه، الطريقة تمشي مع الموقع */
window.addEventListener("wird-prayer",function(){if(!P.mUser&&typeof P.lat==="number"){var m=__nearMethod(P.lat,P.lng);if(m!==P.method){P.method=m;savePrayer()}}});

page();__wOnDom(page);
})();
;(function(){"use strict";
/* ===== ذكر الساعة: تذكير بذكر قصير مطلق كل ساعة (أو ٢ أو ٣) على حسب وقت اليوم =====
 القايمة مختارة بإيد بمصادر موثّقة (من غير أدعية الأحوال: سفر، مرض، زواج …).
 الأحداث بتدخل جدولة الأذان (__wirdPush.buildEvents ← __dhikrEvents)، وفي التطبيق بتوصل الأندرويد بنوع dhikr
 فيرسمها بزراير «قلتها» و«+١٠» و«بعدين» (AdhanReceiver/WNotify). الضغطات بترجع لعدّاد اليوم عند فتح التطبيق.
 الإعدادات: قسم #st-dr في صفحة الإعدادات. التصميم: docs/superpowers/specs/2026-11-20-dhikr-hourly-notif-design.md */
var ar=__ar;
/* [مفتاح، نوع، العنوان، النص، الفضل، المصدر، عدد المرات]  النوع: tas تسبيح/تهليل، haw حوقلة، ist استغفار، sal صلاة على النبي، dua دعاء */
var L=[
 ["sbh","tas","سبحان الله وبحمده","سُبْحَانَ اللَّهِ وَبِحَمْدِهِ","من قالها في يوم مائة مرة حُطّت خطاياه وإن كانت مثل زبد البحر","متفق عليه",100],
 ["sbh2","tas","كلمتان خفيفتان","سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ","خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن","متفق عليه",1],
 ["tahl","tas","لا إله إلا الله وحده","لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ","من قالها في يوم مائة مرة كانت له عدل عشر رقاب، وكُتبت له مائة حسنة","متفق عليه",100],
 ["arba","tas","أحب الكلام إلى الله","سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ","أحبّ الكلام إلى الله أربع","رواه مسلم",1],
 ["hamd","tas","الحمد لله","الْحَمْدُ لِلَّهِ","والحمد لله تملأ الميزان","رواه مسلم",1],
 ["juw","tas","عدد خلقه","سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ","قالها النبي ﷺ ثلاثًا، ولو وُزنت بذكرٍ من أول النهار لوزنته","رواه مسلم",3],
 ["tawh","tas","لا إله إلا الله","لَا إِلَهَ إِلَّا اللَّهُ","أفضل الذكر لا إله إلا الله","رواه الترمذي وحسّنه الألباني",1],
 ["nakh","tas","سبحان الله العظيم وبحمده","سُبْحَانَ اللَّهِ الْعَظِيمِ وَبِحَمْدِهِ","غُرست له نخلة في الجنة","رواه الترمذي وصحّحه الألباني",1],
 ["rida","tas","رضيت بالله ربًّا","رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ رَسُولًا","وجبت له الجنة","رواه مسلم",1],
 ["hawl","haw","لا حول ولا قوة إلا بالله","لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ","كنز من كنوز الجنة","متفق عليه",1],
 ["hasb","haw","حسبي الله","حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ","","سورة التوبة: ١٢٩",1],
 ["ist","ist","أستغفر الله","أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ","كان النبي ﷺ يستغفر الله ويتوب إليه في اليوم أكثر من سبعين مرة","رواه البخاري",100],
 ["ist2","ist","رب اغفر لي","رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ، إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ","كانوا يعدّونها للنبي ﷺ في المجلس الواحد مائة مرة","رواه أبو داود والترمذي وصحّحه الألباني",1],
 ["ist3","ist","الحي القيوم","أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ","غُفر له وإن كان فرّ من الزحف","رواه أبو داود والترمذي وصحّحه الألباني",1],
 ["yunus","ist","دعوة ذي النون","لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ","لم يدعُ بها مسلم في شيء قط إلا استجاب الله له","رواه الترمذي وصحّحه الألباني",1],
 ["sal","sal","الصلاة على النبي ﷺ","اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ","من صلّى عليّ صلاة صلّى الله عليه بها عشرًا","رواه مسلم",10],
 ["ibr","sal","الصلاة الإبراهيمية","اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ","علّمها النبي ﷺ أصحابه","متفق عليه",1],
 ["rabbana","dua","ربنا آتنا","رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً، وَفِي الْآخِرَةِ حَسَنَةً، وَقِنَا عَذَابَ النَّارِ","كان أكثر دعاء النبي ﷺ","متفق عليه",1],
 ["afw","dua","العفو","اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي","","رواه الترمذي وصحّحه الألباني",1],
 ["thbt","dua","ثبّت قلبي","يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ","كان أكثر دعاء النبي ﷺ","رواه الترمذي وصحّحه الألباني",1],
 ["ain","dua","أعنّي على ذكرك","اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ","أوصى بها النبي ﷺ معاذًا دبر كل صلاة","رواه أبو داود والنسائي وصحّحه الألباني",1],
 ["huda","dua","الهدى والتقى","اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى، وَالتُّقَى، وَالْعَفَافَ، وَالْغِنَى","","رواه مسلم",1],
 ["afia","dua","العفو والعافية","اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ","","رواه أبو داود وابن ماجه وصحّحه الألباني",1]
].map(function(a){return{key:a[0],type:a[1],title:a[2],text:a[3],fadl:a[4],src:a[5],reps:a[6]}});
/* أنواع كل فترة من اليوم */
var BUCKET={am:["tas","dua"],noon:["tas","haw"],asr:["ist"],night:["sal","dua","haw"]};
var PR=["fajr","dhuhr","asr","maghrib","isha"],QUIET=.25,AFTER=20/60;
var DEF={on:false,every:1,from:"08:00",to:"22:00",heads:1};
function get(){var s={};try{s=JSON.parse(localStorage.getItem("wird-dr")||"{}")||{}}catch(e){}
 /* الشكل القديم (أوقات ثابتة + تكرار): نحتفظ بالتفعيل بس */
 if(s.list||s.every===0){s={on:!!s.on}}return Object.assign({},DEF,s)}
function set(s){try{localStorage.setItem("wird-dr",JSON.stringify(s))}catch(e){}try{window.__wirdPush&&__wirdPush.sync(true)}catch(e){}}
var mins=function(hm){var p=String(hm||"0:0").split(":");return(+p[0]||0)*60+(+p[1]||0)};
function bucketAt(h,t){h=h%24;if(h<t.fajr)return"night";if(h<t.dhuhr)return"am";if(h<t.asr)return"noon";if(h<t.maghrib)return"asr";return"night"}
/* فترات يوم واحد بتوقيت المدينة (ساعات، ممكن تعدّي ٢٤ لو الفترة بتعدّي نص الليل) */
function slots(s,t){var a=mins(s.from),b=mins(s.to),out=[];if(b<=a)b+=1440;var step=Math.max(1,Math.min(3,+s.every||1))*60;
 for(var m=a;m<=b&&out.length<18;m+=step){var h=m/60;PR.forEach(function(p){if(h>=t[p]&&h<t[p]+QUIET)h=t[p]+AFTER});out.push(h)}return out}
/* اختيار ثابت من (اليوم، رقم الفترة) ومن غير تكرار في نفس اليوم */
function pickDay(dayNum,hours,t,isFri){var used={},res=[];
 hours.forEach(function(h,i){var b=bucketAt(h,t),types=isFri&&i%2===0?["sal"]:BUCKET[b];
  var pool=L.filter(function(x){return types.indexOf(x.type)>=0&&!used[x.key]});if(!pool.length)pool=L.filter(function(x){return!used[x.key]});if(!pool.length)pool=L;
  var it=pool[(dayNum*7+i*3)%pool.length];used[it.key]=1;res.push(it)});return res}
function ev(it,at,s){var b=it.text+(it.fadl||it.src?"\n"+[it.fadl,it.src].filter(Boolean).join(" — "):"");
 return{t:at,title:it.title+(it.reps>1?" · "+ar(it.reps)+(it.reps<=10?" مرات":" مرة"):""),body:b,tag:"dhikr-"+it.key,url:"/#tasbih",heads:s.heads?1:0,x:{key:it.key,text:it.text,fadl:it.fadl,src:it.src,reps:it.reps}}}
window.__dhikrEvents=function(days){var s=get();if(!s.on)return[];var out=[];
 for(var k=0;k<Math.min(days||4,4);k++){var d;try{d=prayerDay(k)}catch(e){break}var D=d.L,base=Date.UTC(D.y,D.m-1,D.d),hs=slots(s,d.t),its=pickDay(Math.floor(base/864e5),hs,d.t,d.isFri);
  hs.forEach(function(h,i){out.push(ev(its[i],Math.round(base+(h-D.off)*3600e3),s))})}return out};
window.__dhikrList=L;

/* ===== الضغطات من الإشعار (قلتها / +١٠) بترجع لعدّاد اليوم ===== */
function taps(){var pl=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdAdhan;if(!pl||!pl.dhikrTaps)return;
 pl.dhikrTaps().then(function(r){var n=r&&+r.n||0;if(!n||typeof day==="undefined")return;if(r.date!==dayKey())return;day.tasbih=(day.tasbih||0)+n;saveDay();try{renderAll()}catch(e){}window.toast&&toast("اتضاف "+ar(n)+" ذكر من الإشعارات")}).catch(function(){})}
if(window.__WIRD_NATIVE){setTimeout(taps,1500);document.addEventListener("visibilitychange",function(){if(!document.hidden)taps()})}

/* ===== الإعدادات: قسم #st-dr ===== */
var TIMES=[];for(var h=0;h<24;h++)TIMES.push((h<10?"0":"")+h+":00");
function lbl(hm){var h=+hm.slice(0,2);return ar((h%12||12))+(h<12?" ص":" م")}
function opt(v,cur,t){return'<option value="'+v+'"'+(String(v)===String(cur)?" selected":"")+'>'+t+'</option>'}
function html(s){var sw=function(id,on){return'<label class="st-sw"><input type="checkbox" id="'+id+'"'+(on?" checked":"")+'><span></span></label>'};
 var row=function(l,h,c){return'<div class="st-row"><div class="st-l"><strong>'+l+'</strong>'+(h?'<small>'+h+'</small>':'')+'</div><div class="st-c">'+c+'</div></div>'};
 var a=L[new Date().getHours()%L.length];
 return'<h2>ذكر الساعة</h2><p class="st-note">ذكر قصير من السنة كل فترة، يتغيّر بحسب وقت اليوم ولا يتكرر في اليوم نفسه، ويمكنك عدّه من الإشعار نفسه دون فتح التطبيق.</p>'+
 row("تفعيل ذكر الساعة","",sw("drOn",s.on))+
 '<div class="dh-more"'+(s.on?"":" hidden")+'>'+
 row("التكرار","",'<select id="drEv" class="st-sel">'+opt(1,s.every,"كل ساعة")+opt(2,s.every,"كل ساعتين")+opt(3,s.every,"كل ٣ ساعات")+'</select>')+
 row("من","",'<select id="drFrom" class="st-sel">'+TIMES.map(function(x){return opt(x,s.from,lbl(x))}).join("")+'</select>')+
 row("حتى","لا تذكير خارج هذه الفترة",'<select id="drTo" class="st-sel">'+TIMES.map(function(x){return opt(x,s.to,lbl(x))}).join("")+'</select>')+
 (window.__WIRD_NATIVE?row("يظهر فوق الشاشة","وإن أوقفته يصل بهدوء في الإشعارات",sw("drHeads",s.heads)):"")+
 '<p class="st-note">لا يصلك خلال ربع الساعة التي تلي الأذان، ولا أثناء فتح التطبيق.</p>'+
 '<div class="dh-prev" aria-label="مثال للإشعار"><div class="dh-top"><span class="dh-app">و</span>وِرد · ذكر الساعة</div><b>'+a.title+'</b><p class="dh-tx">'+a.text+'</p><small>'+[a.fadl,a.src].filter(Boolean).join(" — ")+'</small><div class="dh-act"><span>ذكرتُها ✓</span><span>+'+ar(10)+'</span><span>لاحقًا</span></div></div>'+
 '</div>'}
function build(){var st=document.querySelector(".st"),ad=st&&st.querySelector("#st-adhan");if(!ad||document.getElementById("st-dr"))return;
 var sec=document.createElement("section");sec.className="st-sec";sec.id="st-dr";sec.innerHTML=html(get());ad.after(sec);
 sec.addEventListener("change",function(e){var s=get(),t=e.target;
  if(t.id==="drOn"){s.on=t.checked;sec.querySelector(".dh-more").hidden=!s.on;if(s.on){var p=window.__wirdPush&&__wirdPush.state&&__wirdPush.state();if(p&&!p.on&&window.toast)toast("فعّل الإشعارات أولًا من «الإشعارات»")}}
  else if(t.id==="drEv")s.every=+t.value;else if(t.id==="drFrom")s.from=t.value;else if(t.id==="drTo")s.to=t.value;else if(t.id==="drHeads")s.heads=t.checked?1:0;else return;
  set(s)})}
build();__wOnDom(build);
})();
;(function(){"use strict";
/* ===== صفحة المصحف: «المصحف المفتوح» =====
 فوق: المصحف مفتوح على الصفحتين اللي وقفت عندهم (بإطار الصفحة وعلامة القراءة) + «أكمل».
 تحته: الختمة كشريط ٣٠ جزء، البحث، سور اليوم، وكل السور كروت بزخرفة المصحف.
 لما تنزل لتحت، بيظهر شريط «أكمل» صغير ثابت فوق.
 القارئ: __openPage (08-mushaf-pages.js). الختمة: __khatma / __openKhatma (13-khatma.js). البحث: __mvResolve (02-mv-jump.js).
 الستايل: css/21-mushaf-home.css (التصميم: نفس التصوّر المعتمد بالظبط) */
var ar=__ar,TOT=604;
var JUZ=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
var IDX=window.__MUSHAF_IDX||[];
var nm=function(i){return String((IDX[i]||[""])[0]).replace(/^سُورَةُ\s*/,"").replace(/[ً-ْٰ]/g,"")};
var ayt=function(n){return ar(n)+(n>=3&&n<=10?" آيات":" آية")};
var G=function(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
var juzOf=function(p){var j=1;for(var i=0;i<30;i++)if(p>=JUZ[i])j=i+1;return j};
var page=function(){var v=parseInt(String(G("wird-mushaf-page","")).replace(/\D/g,""),10);return v>=1&&v<=TOT?v:0};
var META=null;function meta(){return META?Promise.resolve(META):fetch("/mushaf/meta.json").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(m){return META=m})}
var TXT={};function sura(s){return TXT[s]?Promise.resolve(TXT[s]):fetch("/mushaf/"+s+".json").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){return TXT[s]=d})}
/* آيات صفحة: [[سورة، آية]...] من meta.p */
function onPage(m,p){var out=[];for(var s=0;s<114;s++){var P=m.p[s];if(!P||P[0]>p||P[P.length-1]<p)continue;for(var a=0;a<P.length;a++)if(P[a]===p)out.push([s+1,a+1])}return out}
function leafText(p){return meta().then(function(m){var v=onPage(m,p);if(!v.length)return{s:0,t:""};var s=v[0][0];
 return sura(s).then(function(d){return{s:s,a:v[0][1],t:v.filter(function(x){return x[0]===s}).map(function(x){return(d[x[1]-1]||"")+" ۝"}).join(" ")}}).catch(function(){return{s:s,a:v[0][1],t:""}})}).catch(function(){return{s:0,t:""}})}
window.__mushafLeaf=leafText;window.__mushafJuz=juzOf;
function when(t){if(!t)return"";var d=new Date(+t),n=new Date(),y=new Date(n);y.setDate(n.getDate()-1);
 var hm=d.getHours()%12||12,mm=String(d.getMinutes()).padStart(2,"0"),ap=d.getHours()<12?"ص":"م",tm=ar(hm+":"+mm)+" "+ap;
 return d.toDateString()===n.toDateString()?"اليوم "+tm:d.toDateString()===y.toDateString()?"أمس "+tm:ar(d.getDate()+"/"+(d.getMonth()+1))}
var I={search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',bm:'<path d="M7 3h10v18l-5-4-5 4z"/>',go:'<path d="M15 5 8 12l7 7z"/>'};
var svg=function(d,c){return'<svg viewBox="0 0 24 24"'+(c?' class="'+c+'"':"")+' aria-hidden="true">'+d+'</svg>'};
/* سور اليوم: الجمعة الكهف، وبالليل الملك */
function today(){var night=false,fri=new Date().getDay()===5;try{var t=prayerDay(0).t,h=__nowH();night=h>=t.maghrib||h<t.fajr;fri=prayerDay(0).isFri||fri}catch(e){}
 var L=[[18,"يوم الجمعة"],[67,"قبل النوم"],[32,"قبل النوم"],[36,null]];var hl=fri?18:night?67:0;
 return{label:fri?"الجمعة":night?"الليلة":"",list:L.map(function(x){return{n:x[0],sub:x[1]||ayt((IDX[x[0]-1]||[])[2]||0),hl:x[0]===hl}})}}
function tile(n,sub,hl){return'<button type="button" class="mh-sc'+(hl?" today":"")+'" data-s="'+n+'"><span class="mh-med">'+ar(n)+'</span><span><b>'+nm(n-1)+'</b><small>'+sub+'</small></span></button>'}

var v,built=false;
function build(){v=document.getElementById("mushafView");if(!v||built)return;built=true;
 v.classList.add("mh");v.classList.remove("container");v.innerHTML=
 '<div class="mh-stage">'+
  '<div class="mh-hd"><button type="button" class="mh-ic" data-a="find" aria-label="بحث في المصحف">'+svg(I.search)+'</button><h2>المصحف الشريف</h2><button type="button" class="mh-ic" data-a="bm" aria-label="آياتي المحفوظة">'+svg(I.bm)+'</button></div>'+
  '<button type="button" class="mh-book" data-a="go" aria-label="ابدأ من الفاتحة"><span class="mh-leaf r"><span class="mh-fr"></span><span class="mh-sh" data-k="rsh"></span><span class="mh-tx" data-k="rtx"></span><span class="mh-pn" data-k="rpn"></span></span><span class="mh-leaf l"><span class="mh-fr"></span><span class="mh-mark"></span><span class="mh-sh" data-k="lsh"></span><span class="mh-tx" data-k="ltx"></span><span class="mh-pn" data-k="lpn"></span></span></button>'+
  '<div class="mh-under"><div class="mh-t"><b data-k="ut"></b><small data-k="us"></small></div><button type="button" class="mh-go" data-a="go"><span data-k="gl">أكمل</span>'+svg(I.go)+'</button></div>'+
 '</div>'+
 '<div class="mh-mini" aria-hidden="true"><div class="mh-t"><b data-k="mt"></b><small data-k="ms"></small></div><button type="button" class="mh-go" data-a="go" tabindex="-1"><span data-k="gl2">أكمل</span>'+svg(I.go)+'</button></div>'+
 '<div class="mh-jz"><div class="mh-lb"><button type="button" data-a="kh" data-k="kl"></button><span data-k="kr"></span></div><div class="mh-strip" role="group" aria-label="الأجزاء"></div><button type="button" class="mh-khc" data-a="kh"><span class="mh-khr"><b data-k="kt"></b><small data-k="ks"></small></span><span class="mh-khb" data-k="kb"></span></button></div>'+
 '<label class="mh-find">'+svg(I.search)+'<input type="search" enterkeyhint="go" autocomplete="off" placeholder="سورة، صفحة، ٢:٢٥٥، أو كلمة" aria-label="بحث في المصحف"></label><p class="mh-msg" aria-live="polite"></p>'+
 '<div class="mh-sec"><b>سور اليوم</b><small data-k="tl"></small></div><div class="mh-grid" data-k="today"></div>'+
 '<div class="mh-sec"><b>كل السور</b><small>'+ar(114)+' سورة</small></div><div class="mh-grid" data-k="all">'+IDX.map(function(m,i){return tile(i+1,(m[1]==="m"?"مكية":"مدنية")+" · "+ar(m[2]))}).join("")+'</div>';
 var strip=v.querySelector(".mh-strip");strip.innerHTML=JUZ.map(function(p,i){return'<button type="button" data-j="'+(i+1)+'" aria-label="الجزء '+ar(i+1)+'"><b>'+ar(i+1)+'</b><small class="mh-js"></small></button>'}).join("");var JS="الفاتحة البقرة البقرة آل_عمران النساء النساء المائدة الأنعام الأعراف الأنفال التوبة هود يوسف الحجر الإسراء الكهف الأنبياء المؤمنون الفرقان النمل العنكبوت الأحزاب يس الزمر فصلت الأحقاف الذاريات المجادلة الملك النبأ".split(" ");[].forEach.call(strip.children,function(b,i){var n=JS[i].replace("_"," ");b.querySelector(".mh-js").textContent=n;b.setAttribute("aria-label","الجزء "+ar(i+1)+"، يبدأ في سورة "+n)});
 v.addEventListener("click",click);
 var inp=v.querySelector(".mh-find input"),msg=v.querySelector(".mh-msg");
 inp.addEventListener("input",function(){var q=inp.value.trim().replace(/[ً-ْ]/g,"");v.querySelectorAll('[data-k="all"] .mh-sc').forEach(function(b){b.hidden=!!q&&b.textContent.indexOf(q)<0});msg.textContent=""});
 inp.form||inp.addEventListener("keydown",function(e){if(e.key!=="Enter")return;e.preventDefault();var q=inp.value.trim();if(!q)return;
  (window.__mvResolve?__mvResolve(q):Promise.resolve(null)).then(function(r){if(r&&r.p){inp.blur();__openPage(r.p);return}
   /* مش سورة/صفحة/آية: نبحث بالكلمة في الآيات */
   if(window.__openSearch){__openSearch();setTimeout(function(){var s=document.querySelector(".tl-sheet input[type=search],.se-in input,.tl-sheet input");if(s){s.value=q;s.dispatchEvent(new Event("input",{bubbles:true}))}},250)}
   else msg.textContent=r&&r.err||"لا توجد نتائج"})});
 addEventListener("scroll",mini,{passive:true});
 draw()}
function click(e){var b=e.target.closest("[data-a],[data-s],[data-j]");if(!b||!v.contains(b))return;
 if(b.dataset.s){window.__openSurahN(+b.dataset.s,b,{side:true});return}
 if(b.dataset.j){__openPage(JUZ[+b.dataset.j-1],b);return}
 var a=b.dataset.a;
 if(a==="go")__openPage(page()||1,b);
 else if(a==="find"){var i=v.querySelector(".mh-find input");i.scrollIntoView({block:"center",behavior:__wScrollBehavior()});setTimeout(function(){i.focus()},250)}
 else if(a==="bm")window.__openBookmarks&&__openBookmarks();
 else if(a==="kh")window.__openKhatma&&__openKhatma()}
var mq=0;function mini(){if(mq||!v)return;mq=requestAnimationFrame(function(){mq=0;var st=v.querySelector(".mh-stage");if(!st)return;var on=document.documentElement.dataset.view==="mushaf"&&st.getBoundingClientRect().bottom<70;v.classList.toggle("mh-scrolled",on)})}
function put(k,t){var e=v.querySelector('[data-k="'+k+'"]');if(e&&e.textContent!==t)e.textContent=t}
function draw(){if(!v)return;var p=page(),start=!p,P=p||1,R=P%2===0?P-1:P,Lp=Math.min(TOT,R+1);
 v.querySelector(".mh-book").setAttribute("aria-label",start?"ابدأ من الفاتحة":"أكمل القراءة من صفحة "+ar(P));
 /* صفحة اليمين فردية واللي على الشمال بعدها، زي المصحف الحقيقي؛ العلامة على الصفحة اللي وقفت عندها */
 v.querySelector(".mh-mark").style.display=P===Lp&&P!==R?"":"none";v.querySelector(".mh-leaf.r").classList.toggle("cur",P===R);
 put("rpn",ar(R));put("lpn",ar(Lp));put("lsh","الجزء "+ar(juzOf(Lp)));
 leafText(R).then(function(x){put("rsh",x.s?"سورة "+nm(x.s-1):"");put("rtx",x.t)});
 leafText(Lp).then(function(x){put("ltx",x.t)});
 leafText(P).then(function(x){var s=x.s?nm(x.s-1):"";
  if(start){put("ut","ابدأ من الفاتحة");put("us","صفحة ١ · الجزء ١");put("mt","ابدأ من الفاتحة");put("ms","صفحة ١")}
  else{put("ut","أكمل من "+(s||"صفحة "+ar(P)));put("us",(x.a?"آية "+ar(x.a)+" · ":"")+(when(G("wird-mushaf-at",""))||"صفحة "+ar(P)));put("mt","أكمل من "+(s||"المصحف"));put("ms","صفحة "+ar(P)+" · الجزء "+ar(juzOf(P)))}});
 put("gl",start?"ابدأ":"أكمل");put("gl2",start?"ابدأ":"أكمل");
 /* الختمة */
 var k=window.__khatma&&__khatma.load(),strip=v.querySelectorAll(".mh-strip [data-j]");
 if(k&&k.pos<TOT){var pl=__khatma.plan(k),cj=juzOf(Math.min(TOT,k.pos+1));
  var d=pl.d,prev=d===0?k.sp-1:pl.endFor(Math.min(d,k.days-1)-1),tot=Math.max(1,pl.endFor(Math.min(d,k.days-1))-prev),rd=Math.max(0,Math.min(tot,k.pos-prev));
  put("kl","ختمتك "+ar(pl.pct)+"٪ · الجزء "+ar(cj));put("kr","وِرد اليوم "+ar(rd)+" من "+ar(tot)+" صفحة");
  strip.forEach(function(b,i){var j=i+1,end=j<30?JUZ[j]-1:TOT;b.className=end<=k.pos?"d":j===cj?"c":""})}
 else{put("kl",k?"أتممت الختمة · ابدأ ختمة جديدة":"ابدأ ختمة");put("kr",p?"أنت في الجزء "+ar(juzOf(P)):"");var cj2=p?juzOf(P):0;strip.forEach(function(b,i){b.className=i+1===cj2?"c":""})}
 v.querySelector(".mh-lb [data-a=kh]").classList.toggle("lnk",!(k&&k.pos<TOT));
 /* كارت الختمة: المدة والخطة، وبيفتح صفحة الختمة (تبدأ/تغيّر المدة/تلغي) */
 if(k&&k.pos<TOT){var q=__khatma.plan(k);put("kt","ختمة في "+ar(k.days)+(k.days>=3&&k.days<=10?" أيام":" يوم")+" · اليوم "+ar(q.dayNo)+" من "+ar(k.days));put("ks",q.ahead?"أنجزت وِرد اليوم ✓":"وِرد اليوم: صفحة "+ar(q.from)+" – "+ar(q.to));put("kb","الخطة")}
 else if(k){put("kt","مبارك، أتممت الختمة");put("ks","عدد ختماتك: "+ar(k.count||1));put("kb","ختمة جديدة")}
 else{put("kt","ابدأ ختمة");put("ks","اختر مدة الختمة بالأيام، ونقسّم لك وِردًا يوميًا");put("kb","ابدأ")}
 /* سور اليوم */
 var td=today();put("tl",td.label);var g=v.querySelector('[data-k="today"]'),h=td.list.map(function(x){return tile(x.n,x.sub,x.hl)}).join("");if(g.dataset.h!==h){g.innerHTML=h;g.dataset.h=h}}
/* وقت آخر قراءة */
addEventListener("wird-mp-page",function(){try{localStorage.setItem("wird-mushaf-at",Date.now())}catch(e){}if(v)draw()});
__wWait(function(){return document.getElementById("mushafView")},build,15000);
__wOnView(function(){if(document.documentElement.dataset.view==="mushaf"){build();draw();mini()}});
document.addEventListener("visibilitychange",function(){if(!document.hidden&&v)draw()});
addEventListener("wird-khatma",function(){if(v)draw()});
})();
/*ready*/(function(){
/* «جاهزية الأذان»: قائمة واحدة بالخطوات اللي لازم تتعمل عشان الأذان يوصل في وقته، بالترتيب،
   ومافيهاش غير الناقص. نفس القائمة بتظهر في معالج الإعداد، وفي صفحة الأذان، وفي التذكير اللطيف بعد كده. */
var N=!!window.__WIRD_NATIVE,st=null,subs=[];
var ar=function(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[d]})};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function plug(){return window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WirdAdhan}
function push(){return window.__wirdPush?__wirdPush.state():{}}
function alarmOn(){try{return!!(JSON.parse(ls("wird-alarm")||"{}")||{}).on}catch(e){return false}}
var IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);

/* الخطوات بالترتيب. ok = تمت، note = سطر بيوضح ليه */
function steps(){var s=push(),perm=("Notification"in window)?Notification.permission:"x",L=[];
 L.push({id:"on",t:"تفعيل الأذان",d:"إشعار عند دخول وقت كل صلاة، حتى والتطبيق مغلق.",ok:!!(s.on&&perm==="granted"),act:"تفعيل",
  block:perm==="denied"?"الإشعارات محظورة. افتح إعدادات الهاتف ← التطبيقات ← وِرد ← الإشعارات وفعّلها، ثم ارجع.":(!("Notification"in window)?(IOS?"على الآيفون: ثبّت وِرد على الشاشة الرئيسية أولًا (مشاركة ← إضافة إلى الشاشة الرئيسية)، ثم افتحه من الأيقونة.":"متصفحك لا يدعم الإشعارات. جرّب Chrome أو ثبّت التطبيق."):"")});
 if(N&&st){
  L.push({id:"exact",t:"المواعيد الدقيقة",d:"ليؤذَّن في الدقيقة نفسها، لا متأخرًا. ستُفتح صفحة في الإعدادات: فعّل الخيار ثم ارجع.",ok:!!st.exact,act:"فتح الإعدادات"});
  L.push({id:"battery",t:"استثناء من توفير البطارية",d:st.sdk>=31?"حتى لا يوقف الهاتف الأذان أثناء النوم. في الصفحة التي ستُفتح: «البطارية» ← «غير مقيّد»، ثم ارجع.":"حتى لا يوقف الهاتف الأذان أثناء النوم. اختر «كل التطبيقات» ثم «وِرد» ← «عدم التحسين»، ثم ارجع.",ok:!!st.battery,act:"فتح الإعدادات"});
  if(st.autostart)L.push({id:"auto",t:"التشغيل التلقائي",d:"هاتفك يغلق التطبيقات في الخلفية. فعّل «وِرد» في القائمة التي ستُفتح، ثم ارجع.",ok:ls("wird-auto-done")==="1",act:"فتح الإعدادات"});
  if(alarmOn()&&st.fullScreen===false)L.push({id:"fs",t:"منبّه الفجر على الشاشة كاملة",d:"ليوقظك المنبّه حتى والهاتف مقفل. فعّل الخيار ثم ارجع.",ok:false,act:"فتح الإعدادات"});
 }
 return L}
function missing(){return steps().filter(function(x){return!x.ok}).length}
function emit(){subs.forEach(function(f){try{f()}catch(e){}})}
function refresh(){var p=N&&plug();return(p?p.status().then(function(x){st=x},function(){}):Promise.resolve()).then(function(){emit();return steps()})}

var pending=0;
function act(id){var p=plug();
 if(id==="on"){if(!window.__wirdPush)return Promise.resolve();return __wirdPush.enable().then(refresh,function(e){var m=e&&e.message;if(m!=="denied"&&window.toast)toast("تعذّر التفعيل — حاول مرة أخرى");return refresh()})}
 if(!p)return Promise.resolve();pending=1;
 if(id==="exact")p.openExactSettings();else if(id==="battery")p.openBatterySettings();
 else if(id==="auto"){ls("wird-auto-done","1");p.openAutostart()}else if(id==="fs")p.openFullScreenSettings&&p.openFullScreenSettings();
 return Promise.resolve()}
/* بعد ما المستخدم يرجع من صفحة إعدادات الهاتف، نحدّث القائمة على طول */
document.addEventListener("visibilitychange",function(){if(!document.hidden&&(pending||subs.length)){pending=0;refresh()}});

/* القائمة المرقّمة: الخطوة الحالية فقط عليها زرار، واللي بعدها باهتة */
function list(el,missingOnly){var L=steps(),cur=-1;
 if(missingOnly)L=L.filter(function(x){return !x.ok});L.forEach(function(x,i){if(cur<0&&!x.ok)cur=i});
 el.innerHTML=L.map(function(x,i){var now=i===cur,later=!missingOnly&&cur>=0&&i>cur;
  return'<div '+(missingOnly?'role="listitem" ':'')+'class="rdy-st'+(x.ok?" ok":"")+(now?" now":"")+(later?" later":"")+'"><span class="rdy-n" aria-hidden="true">'+(x.ok?"✓":ar(i+1))+'</span><div class="rdy-b"><b>'+x.t+'</b>'+
   (x.ok?'<small>تم</small>':'<small>'+(x.block&&(missingOnly||now)?x.block:x.d)+'</small>')+((missingOnly||now)&&!x.block?'<button type="button" class="rdy-go" data-rdy="'+x.id+'">'+x.act+'</button>':"")+'</div></div>'}).join("");
 return L.length;
}
function bindList(el,after){el.addEventListener("click",function(e){var b=e.target.closest("[data-rdy]");if(!b)return;b.disabled=true;act(b.dataset.rdy).then(function(){b.disabled=false;after&&after()})})}

/* بطاقة الحالة (صفحة الأذان وصفحة الإشعارات وصفحة المواقيت) */
function card(el,opt){opt=opt||{};var L=steps(),m=L.filter(function(x){return!x.ok}).length,on=L[0].ok;
 el.className="rdy-card"+(m?"":" ok");
 if(!m){el.innerHTML='<span class="rdy-i" aria-hidden="true">✓</span><div class="rdy-tx"><b>الأذان جاهز</b><small>يصلك في وقته حتى والتطبيق مغلق</small></div>'+(opt.off?'<button type="button" class="rdy-off" data-rdyc="off">إيقاف</button>':"");el.hidden=!!opt.hideOk;return}
 el.hidden=false;
 el.innerHTML='<span class="rdy-i" aria-hidden="true">!</span><div class="rdy-tx"><b>'+(on?"ناقص "+(m===1?"خطوة واحدة":ar(m)+" خطوات")+" ليصل الأذان دائمًا":"الأذان متوقف")+'</b><small>'+(on?"بدونها قد يتأخر الأذان أو لا يصل":"فعّله ليصلك الأذان عند كل صلاة")+'</small></div><button type="button" class="rdy-go" data-rdyc="fix">'+(on?"أكمل":"تفعيل")+'</button>'}
function bindCard(el,opt){var paint=function(){if(!el.isConnected&&el.dataset.rdyOn){var i=subs.indexOf(paint);i>=0&&subs.splice(i,1);return}card(el,opt)};el.dataset.rdyOn=1;subs.push(paint);paint();refresh();
 el.addEventListener("click",function(e){var b=e.target.closest("[data-rdyc]");if(!b)return;
  if(b.dataset.rdyc==="off"){window.__wirdPush&&__wirdPush.disable().then(function(){window.toast&&toast("أُوقف الأذان");refresh()});return}
  var L=steps();if(!L[0].ok&&missing()===1){b.disabled=true;act("on").then(function(){b.disabled=false});return}sheet()})}

/* ورقة الخطوات (من البطاقة أو التذكير) */
function sheet(){if(document.querySelector(".rdy-sheet"))return;
 var s=document.createElement("div");s.className="wd-sheet rdy-sheet";s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");s.setAttribute("aria-label","خطوات ليصل الأذان دائمًا");
 s.innerHTML='<div class="wd-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button><h2 class="rdy-h">خطوات ليصل الأذان دائمًا</h2><p class="rdy-p">هاتفك يوقف التطبيقات لتوفير البطارية. خطوة بخطوة، وكل خطوة تأخذ ثوانٍ.</p><div class="rdy-list"></div><button type="button" class="rdy-done" data-x>تم</button></div>';
 var box=s.querySelector(".rdy-list"),paint=function(){list(box);if(!missing()){var d=s.querySelector(".rdy-done");d.textContent="الأذان جاهز ✓"}};
 subs.push(paint);paint();bindList(box);
 s.addEventListener("click",function(e){if(e.target===s||e.target.closest("[data-x]")){subs.splice(subs.indexOf(paint),1);s.remove()}});
 document.body.appendChild(s);refresh()}

/* تذكير لطيف: لو الإعداد خلص والأذان مفعّل بس فيه خطوة ناقصة — مرة كل يومين بالكتير، ومش فوق أي نافذة */
function nudge(){if(ls("wird-setup-done")!=="1"||document.querySelector(".su-ov,.wd-sheet,#focus:not([hidden]),.wp-page"))return;
 var last=+(ls("wird-rdy-nudge")||0);if(Date.now()-last<2*864e5)return;
 refresh().then(function(L){if(!L[0].ok||!missing())return;ls("wird-rdy-nudge",String(Date.now()));sheet()})}

window.__wirdReady={steps:steps,refresh:refresh,act:act,list:list,bindList:bindList,card:bindCard,sheet:sheet,nudge:nudge,missing:missing,on:function(f){subs.push(f)},off:function(f){var i=subs.indexOf(f);i>=0&&subs.splice(i,1)}};
})();

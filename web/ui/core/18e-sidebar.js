/*w-sidebar*/(function(){
/* الشريط الجانبي الزجاجي: على الكمبيوتر والتابلت (من ٩٠٠ بكسل) ثابت يمين بدل الشريط السفلي، رفيع بالأيقونات أو مفتوح بالأسماء.
   على الموبايل الشريط السفلي والقائمة ☰ بنفس الشكل والألوان. البنود والأوامر من القائمة نفسها (__wDrawer). */
var C=window.__wNavColor={home:"#3b82f6",library:"#f59e0b",mushaf:"#10b981",tasbih:"#8b5cf6",prayer:"#14b8a6",qibla:"#0ea5e9",hijri:"#ec4899",alarm:"#f97316",
 khatma:"#06b6d4",bm:"#eab308",hajj:"#a16207",names:"#d946ef",adhan:"#f43f5e",set:"#64748b",update:"#22c55e",install:"#6366f1",share:"#0891b2",radio:"#ef4444",search:"#94a3b8",moon:"#334155"};
function pushPages(){if(!document.documentElement.classList.contains("sb-on"))return;var W=innerWidth;
 for(var i=0,c=document.body.children;i<c.length;i++){var n=c[i];if(n===el||n.classList.contains("sb-tip")||n.classList.contains("sb-push"))continue;
  if(getComputedStyle(n).position!=="fixed")continue;var r=n.getBoundingClientRect();if(r.width>W*.6&&r.right>=W-2)n.classList.add("sb-push")}}
var MQ=matchMedia("(min-width:900px)"),KEY="wird-sb",el=null;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function chip(k){var D=window.__wDrawer;return'<span class="sb-k" style="--c:'+(C[k]||"var(--primary)")+'">'+(D?D.I(k):"")+'</span>'}
function dark(){return document.documentElement.classList.contains("dark")}
function setDark(on){var b=document.getElementById("themeBtn");for(var i=0;i<3&&b&&dark()!==on;i++)b.click()}
function build(){
 var D=window.__wDrawer;if(!D)return;var sa=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
 var view=document.documentElement.dataset.view||"home",full=ls(KEY)==="full";
 var city=(document.querySelector("#skyCard .sk-city")||{}).textContent||"",np=(document.getElementById("nextPillText")||{}).textContent||"";
 var rows=D.G.map(function(g){var items=g[1].filter(function(x){var k=x[1];return!(sa&&k==="install")&&(k!=="alarm"||window.__WIRD_NATIVE)});
  return(g[0]?'<div class="sb-h">'+g[0]+'</div>':'<div class="sb-h">اليومي</div>')+items.map(function(x){var k=x[1],on=k===view;
   var sub=k==="mushaf"?'<div class="sb-sub"><button type="button" data-n="mushaf"><i style="--c:'+C.mushaf+'"></i>متابعة القراءة</button><button type="button" data-n="khatma"><i style="--c:'+C.khatma+'"></i>الختمة</button><button type="button" data-n="bm"><i style="--c:'+C.bm+'"></i>آياتي المحفوظة</button></div>':"";
   return'<button type="button" class="sb-i'+(on?" on":"")+'" data-n="'+k+'"'+(on?' aria-current="page"':"")+' data-tip="'+esc(x[0])+'">'+chip(k)+'<span class="sb-l">'+x[0]+'</span></button>'+(k==="mushaf"&&full?sub:"")}).join("")}).join("");
 el.className="sb-glass"+(full?" full":"");
 el.innerHTML='<button type="button" class="sb-tog" data-tog aria-label="'+(full?"تصغير القائمة":"توسيع القائمة")+'" aria-expanded="'+full+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(full?"M9 6l6 6-6 6":"M15 6l-6 6 6 6")+'"/></svg></button>'+
  '<div class="sb-hd"><img class="sb-logo" src="/icon.svg?v=4" alt=""><div class="sb-t"><b>وِرد</b><small>رفيق الذكر اليومي</small></div></div>'+
  '<button type="button" class="sb-i sb-search" data-n="search" data-tip="بحث">'+chip("search")+'<span class="sb-l">ابحث في الأذكار والسور</span></button>'+
  '<div class="sb-list">'+rows+'</div>'+
  '<div class="sb-ft"><button type="button" class="sb-i" data-dark data-tip="الوضع الليلي" role="switch" aria-checked="'+dark()+'">'+chip("moon").replace(D.I("moon"),'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10z"/></svg>')+'<span class="sb-l">الوضع الليلي</span><span class="sb-sw"></span></button>'+
  (city||np?'<button type="button" class="sb-me" data-n="prayer" data-tip="'+esc(np||city)+'"><span class="sb-av">'+esc((city||"و").trim().charAt(0))+'</span><span class="sb-l"><b>'+esc(city)+'</b><small>'+esc(np)+'</small></span></button>':"")+'</div>';
}
function mount(){
 var on=MQ.matches;document.documentElement.classList.toggle("sb-on",on);
 if(!on){if(el){el.remove();el=null}return}
 if(!el){el=document.createElement("nav");el.setAttribute("aria-label","القائمة الرئيسية");document.body.appendChild(el);
  el.addEventListener("click",function(e){
   if(e.target.closest("[data-tog]")){ls(KEY,ls(KEY)==="full"?"rail":"full");document.documentElement.classList.toggle("sb-full",ls(KEY)==="full");build();return}
   if(e.target.closest("[data-dark]")){setDark(!dark());build();return}
   var b=e.target.closest("[data-n]");if(!b)return;var k=b.dataset.n,D=window.__wDrawer;
   if(k==="search"){var s=document.getElementById("searchBtn");s&&s.click();return}
   try{D.act[k]()}catch(x){}});
  /* اسم الأيقونة وهو ملموم: فقاعة ثابتة برا الشريط (الشريط نفسه بيقص أي حاجة تطلع منه) */
  var tip=null;function hideTip(){if(tip)tip.hidden=true}
  el.addEventListener("mouseover",function(e){var b=e.target.closest("[data-tip]");if(!b||el.classList.contains("full")){hideTip();return}
   if(!tip){tip=document.createElement("div");tip.className="sb-tip";tip.setAttribute("role","tooltip");document.body.appendChild(tip)}
   var r=b.getBoundingClientRect();tip.textContent=b.dataset.tip;tip.hidden=false;tip.style.top=(r.top+r.height/2)+"px";tip.style.right=(innerWidth-r.left+10)+"px"});
  el.addEventListener("mouseleave",hideTip);
  /* أي صفحة ثابتة بعرض الشاشة (إعدادات، صفحات فرعية، قبلة، قارئ…) تتزاح جنب الشريط بدل ما تغطيه — من غير قايمة أسماء تتنسي */
  window.__wOnDom(pushPages);el.addEventListener("scroll",hideTip,true);el.addEventListener("click",hideTip);}
 document.documentElement.classList.toggle("sb-full",ls(KEY)==="full");build();
}
var last="";function refresh(){if(!el)return;var k=(document.documentElement.dataset.view||"")+"|"+dark()+"|"+((document.getElementById("nextPillText")||{}).textContent||"");if(k!==last){last=k;build()}}
/* الموبايل: أيقونات الشريط السفلي بنفس ألوان الشريط الجانبي */
var TAB={home:"home",library:"library",mushaf:"mushaf",tasbih:"tasbih",prayer:"prayer",radio:"radio",settings:"set"};
function tint(){document.querySelectorAll(".bottom-nav.nav5>[data-tab] .ni").forEach(function(n){var k=TAB[n.parentNode.dataset.tab];if(k&&!n.style.getPropertyValue("--c"))n.style.setProperty("--c",C[k])})}
MQ.addEventListener("change",mount);
__wWait(function(){return window.__wDrawer},function(){mount();tint();__wOnDom(tint);__wOnView(refresh);__wEverySec(function(){if(!document.hidden)refresh()})},8000);
})();

;(function(){
var G=[["اليوم والليلة",["morning","evening","prayer","sleep","wake"]],["الصلاة والمسجد",["adhan","wudu","masjid","friday","istikhara","janaza"]],["أدعية لكل حال",["kurb","istighfar","rizq","family","ilm","jawami","quran","fadail"]],["في يومك",["daily","food","home","travel","market","weather","general"]],["مواسم ومناسبات",["ramadan","hajj","sick","grief"]]];
var ar=__ar;
var N=function(t){return String(t).replace(/[ً-ٰٟۖ-ۭـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase()};
function nm(c){try{return catName(c)}catch(e){var x=categories.find(function(k){return k.id===c});return x?x.name:c}}
function cnt(c){try{return catItems(c).length}catch(e){return 0}}
function pct(c){try{return catPct(c)||0}catch(e){return 0}}
function icon(c,icons){return icons[c]||'<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/></svg>'}
var SH=[["hajj","الحج والعمرة","دليل خطوة بخطوة",'<path d="M4 20V9l8-5 8 5v11z"/><path d="M4 12h16M9 20v-5h6v5"/>'],["ruqya","الرقية الشرعية","من القرآن والسنة",'<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>'],["names","أسماء الله الحسنى","٩٩ اسمًا",'<path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.6L12 15.7 7.1 18.3l.9-5.6-4-3.9 5.6-.8z"/>'],["mine","وِردي الخاص","أذكارك المحفوظة",'<path d="M6 3h12v18l-6-4-6 4z"/>']];
function group(g,icons,index){var rows=g[1].map(function(c){return [c,cnt(c)]}).filter(function(row){return row[1]>0});if(!rows.length)return"";var heading=index===0?'<section class="l2-grp l2-daily"><h2 class="l2-g">'+g[0]+'</h2>':'<details open class="l2-grp l2-fold" data-group="'+index+'"><summary>'+g[0]+'</summary>';
return heading+'<div class="l2-list">'+rows.map(function(row){var c=row[0],pc=pct(c);return'<button type="button" class="l2-row" data-go="'+c+'"><span class="l2-ic">'+icon(c,icons)+'</span><span class="l2-n">'+nm(c)+'</span><span class="l2-c">'+ar(row[1])+'</span>'+(pc>0?'<span class="l2-pb"><i style="width:'+pc+'%"></i></span>':'<span class="l2-pb l2-e"></span>')+'<span class="l2-ch">‹</span></button>'}).join("")+'</div>'+(index===0?'</section>':'</details>')}
var prayerKeys=["fajr","dhuhr","asr","maghrib","isha"];
function currentDhikr(){
 var hour=__nowH();
 try{
  var day=prayerDay(0);
  if(prayerKeys.some(function(key){var elapsedMs=Math.round((hour-day.t[key])*3600000);return elapsedMs>=0&&elapsedMs<20*60000}))return "prayer";
 }catch(e){}
 return timeCategory(hour);
}
function build(now){var L=document.getElementById("library");if(!L)return null;var b=document.getElementById("lib2");if(!b){b=document.createElement("div");b.id="lib2";L.insertBefore(b,L.firstChild);b.addEventListener("click",click);b.addEventListener("input",search)}
 now=now||currentDhikr();var p=pct(now),n=cnt(now),done=Math.round(p*n/100);
var icons=Object.create(null);document.querySelectorAll(".cat-tile[data-tile] svg").forEach(function(svg){var c=svg.closest("[data-tile]").dataset.tile;if(!icons[c])icons[c]=svg.outerHTML});
var h='<h1 class="l2-t">الأذكار</h1>'+
'<div class="l2-search-row"><label class="l2-s"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="l2q" aria-label="ابحث في الأذكار والأدعية" placeholder="ابحث في '+ar(adhkar.length)+' ذكر ودعاء…" autocomplete="off"></label><button type="button" class="btn btn-soft btn-sm l2-mine" data-sp="mine">وِردي</button></div><div id="l2r" hidden></div>'+
'<button type="button" class="l2-now" data-go="'+now+'"><span class="l2-ring" style="--p:'+p+'"><b>'+(p>=100?"✓":ar(done)+"/"+ar(n))+'</b></span><span class="l2-nt"><small>وقتها الآن</small><strong>'+(now==="prayer"?"أذكار بعد الصلاة":nm(now))+'</strong><small>'+(p>=100?"تمّت — تقبّل الله":p>0?"تابع من حيث توقفت":"ابدأ الآن")+'</small></span><span class="l2-go">‹</span></button>'+
'<h2 class="l2-g">أقسام وِرد</h2>'+
'<div class="l2-sh">'+SH.filter(s=>s[0]!=="mine").map(function(s){return'<button type="button" class="l2-shb" data-sp="'+s[0]+'"><span class="l2-si"><svg viewBox="0 0 24 24">'+s[3]+'</svg></span><b>'+s[1]+'</b><small>'+(s[0]==="mine"?(cnt("mine")?ar(cnt("mine"))+" ذكرًا":"اختار أذكارك"):s[2])+'</small></button>'}).join("")+'</div>'+
group(G[0],icons,0)+
'<h2 class="l2-g l2-browse">تصفّح الأقسام</h2>'+
G.slice(1).map(function(g,i){return group(g,icons,i+1)}).join("")+
'<button type="button" class="l2-all" data-go="all">كل الأذكار ('+ar(adhkar.length)+') ‹</button>';
if(b.__h===h)return b;b.__h=h;/* نفس المحتوى: ما نعيدش البناء (كان بيمسح المربعات لحظة في كل زيارة فتبان بترعش) */
var q=b.querySelector("#l2q"),qv=q?q.value:"";var collapsed=Array.from(b.querySelectorAll(".l2-fold:not([open])"),item=>item.dataset.group);
b.innerHTML=h;
collapsed.forEach(key=>{var item=b.querySelector('.l2-fold[data-group="'+key+'"]');if(item)item.open=false});
if(qv){var q2=b.querySelector("#l2q");q2.value=qv;search({target:q2})}return b}
function go(cat,id){try{if(cat==="mine"&&!cnt("mine")){window.toast&&toast("احفظ أذكارك بعلامة ♡ لتظهر هنا");return}openFocus(cat);if(id!=null){var i=F.list.findIndex(function(x){return String(x.id)===id});if(i>=0){F.i=i;renderFocus()}}}catch(e){}}
var searchReturn=null;
function click(e){if(e.target.closest(".l2-more")){showMore();return}var r=e.target.closest("[data-go]");if(r){e.preventDefault();if(r.classList.contains("l2-res"))searchReturn={id:r.dataset.id,y:window.scrollY};go(r.dataset.go,r.dataset.id);return}var s=e.target.closest("[data-sp]");if(s){var k=s.dataset.sp;if(k==="hajj")__openHajj&&__openHajj();else if(k==="ruqya")__openRuqya&&__openRuqya();else if(k==="names")__openNames&&__openNames();else go("mine")}}
var searchPageSize=40,searchQuery="",searchResults=[],searchShown=0;
function resultRow(a){
 var tx=a.text.length>110?a.text.slice(0,110)+"…":a.text;
 return '<button type="button" class="l2-res" data-go="'+a.cat+'" data-id="'+a.id+'"><span>'+tx+'</span><small>'+nm(a.cat)+'</small></button>';
}
function updateMore(box){
 box.querySelector(".l2-more").hidden=searchShown>=searchResults.length;
}
function showMore(){
 var box=document.getElementById("l2r"),list=box.querySelector(".l2-results");
 var first=searchShown;
 searchShown=Math.min(first+searchPageSize,searchResults.length);
 list.insertAdjacentHTML("beforeend",searchResults.slice(first,searchShown).map(resultRow).join(""));
 updateMore(box);
 list.querySelectorAll("button")[first]?.focus();
}
function search(e){
 var t=e.target;if(t.id!=="l2q")return;
 var v=N(t.value.trim()),box=document.getElementById("l2r");
 document.getElementById("lib2").classList.toggle("l2-searching",!!v);
 if(v!==searchQuery){
  searchQuery=v;
  searchResults=v?adhkar.filter(function(a){return N(a.text).includes(v)||N(nm(a.cat)).includes(v)}):[];
  searchShown=Math.min(searchPageSize,searchResults.length);
 }
 box.hidden=!v;
 if(!v){box.innerHTML="";return}
 box.innerHTML='<p class="l2-none" role="status">عدد النتائج: '+ar(searchResults.length)+'</p>'+
  (searchResults.length?'<div class="l2-results">'+searchResults.slice(0,searchShown).map(resultRow).join("")+'</div><button type="button" class="l2-all l2-more">عرض المزيد</button>':'<p class="l2-none">لا توجد نتائج — جرّب كلمة أخرى</p>');
 if(searchResults.length)updateMore(box);
}
function mode(){var L=document.getElementById("library");if(!L)return;var sub=L.querySelector(".subbar");var listMode=sub&&getComputedStyle(sub).display!=="none"&&sub.offsetHeight>0;document.documentElement.classList.toggle("lib2-on",!listMode)}
var lastV="";function sync(){mode();var v=document.documentElement.dataset.view;if(v==="library"&&lastV!=="library")build();lastV=v}
build();mode();var tt;new MutationObserver(function(ms){if(ms.every(function(m){return m.target.closest&&m.target.closest("#lib2")}))return;clearTimeout(tt);tt=setTimeout(sync,120)}).observe(document.getElementById("library")||document.body,{attributes:true,subtree:true,attributeFilter:["hidden","class","style"]});__wOnView(function(){clearTimeout(tt);tt=setTimeout(sync,60)});
__wEvery(60,function(){
 if(document.documentElement.dataset.view!=="library"||document.activeElement?.closest("#lib2"))return;
 var now=currentDhikr(),card=document.querySelector("#lib2 .l2-now");
 if(card&&card.dataset.go!==now)build(now);
});
var focus=document.getElementById("focus");
if(focus)new MutationObserver(function(){
 if(!focus.hidden)return;
 if(!document.querySelector("#l2q:focus"))build();
 if(!searchReturn)return;
 var previous=searchReturn;
 searchReturn=null;
 var frames=0;
 function restore(){
  if(!focus.hidden||document.documentElement.dataset.view!=="library")return;
  if(document.documentElement.classList.contains("ov-lock")){
   if(++frames<12)requestAnimationFrame(restore);
   return;
  }
  var row=Array.from(document.querySelectorAll("#l2r .l2-res")).find(function(el){return el.dataset.id===previous.id});
  if(!row)return;
  if(row instanceof HTMLElement)row.focus({preventScroll:true});
  window.scrollTo({top:previous.y,behavior:"instant"});
 }
 requestAnimationFrame(restore);
}).observe(focus,{attributes:true,attributeFilter:["hidden"]});
})();

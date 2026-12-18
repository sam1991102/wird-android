/* صوت الأذكار: زر تشغيل في قارئ الذكر يظهر فقط للأذكار اللي ليها ملف في dhikr-audio.json.
   كل مرة الصوت يخلص بيعدّ مرة، ويعيد لحد ما يكمّل العدد. الملفات والقارئ بيتحددوا في الملف بس. */
(function(){
var bar=document.getElementById("fActs");if(!bar)return;
var map=null,au=null,playing=null;
fetch("/dhikr-audio.json").then(function(r){return r.ok?r.json():null}).then(function(j){map=j&&j.items?j:{items:{}};paint()}).catch(function(){map={items:{}}});
var btn=document.createElement("button");btn.type="button";btn.dataset.a="audio";btn.hidden=true;
btn.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><span>استماع</span>';
bar.insertBefore(btn,bar.firstChild);
function cur(){try{return F.list[F.i]}catch(e){return null}}
function url(t){var f=t&&map&&map.items[t.id];return f?(map.base||"")+f:""}
function stop(){if(au){au.pause();au=null}playing=null;paint()}
function paint(){var t=cur(),u=url(t);btn.hidden=!u;var on=!!u&&playing===t.id;btn.classList.toggle("on",on);btn.setAttribute("aria-pressed",String(on));
 btn.querySelector("span").textContent=on?"إيقاف":"استماع";btn.title=map&&map.credit?map.credit:"";
 btn.querySelector("svg").innerHTML=on?'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>':'<path d="M8 5v14l11-7z"/>'}
function done(t){return (progress[t.id]||0)>=t.repeat}
function play(t){var A=window.__WIRD_NATIVE&&window.__BgAudio||Audio;au=new A(url(t));playing=t.id;paint();
 au.addEventListener("ended",function(){var c=cur();if(!c||c.id!==t.id||playing!==t.id)return;
  if(!done(t))document.getElementById("fRing").click();
  if(done(t)||cur().id!==t.id){stop();return}
  au.currentTime=0;au.play().catch(stop)});
 au.addEventListener("error",function(){stop();window.toast&&toast("تعذّر تشغيل الصوت")});
 au.play().catch(function(){stop();window.toast&&toast("تعذّر تشغيل الصوت")})}
btn.addEventListener("click",function(e){e.stopPropagation();e.stopImmediatePropagation();var t=cur();if(!t)return;if(playing===t.id){stop();return}stop();play(t)},true);
window.__wOnDom(function(){var t=cur();if(playing&&(!t||t.id!==playing||document.getElementById("focus").hidden))stop();else paint()});
})();

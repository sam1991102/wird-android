/*webhome*/(function(){
/* واجهة الويب: لما وِرد يتفتح من المتصفح (مش متثبت ولا تطبيق أندرويد) الرئيسية بتبدأ بشريط تعريف قصير
   — مين إحنا، وزرار يبدأ أذكار الوقت الحالي، وروابط الأقسام. نفس التطبيق تحته. بيتقفل بـ× ويفضل مقفول. */
var R=document.documentElement,K="wird-ww-off";
function off(){try{return localStorage.getItem(K)==="1"}catch(e){return false}}
var CATS=[["morning","الصباح"],["evening","المساء"],["sleep","النوم"],["prayer","بعد الصلاة"],["wake","الاستيقاظ"],["travel","السفر"]];
function build(){
 if(R.classList.contains("is-app")||off()||document.getElementById("webWelcome"))return;
 var main=document.getElementById("main");if(!main)return;
 var hs=document.getElementById("heroStart"),cat=(hs&&hs.dataset.focus)||"morning",lbl=(document.getElementById("heroStartText")||{}).textContent||"ابدأ أذكار الصباح";
 /* زائر راجع وبادئ أذكار الوقت ده ولسه ما خلصهاش: الشريط بيقوله كمّل من حيث وقفت */
 var resume="";try{var its=catItems(cat),dn=its.filter(function(x){return (progress[x.id]||0)>=x.repeat}).length,st=its.some(function(x){return (progress[x.id]||0)>0});
  if(st&&dn<its.length)resume=(document.getElementById("heroStartText")||{}).textContent?'كمّلت '+__ar(dn)+' من '+__ar(its.length)+' — كمّل من حيث وقفت':""}catch(e){}
 var s=document.createElement("section");s.id="webWelcome";s.className="ww";s.dataset.v="home";s.setAttribute("aria-labelledby","wwH");
 s.innerHTML='<button type="button" class="ww-x icon-btn" aria-label="إخفاء التعريف">✕</button>'+
  '<div class="ww-copy"><h2 id="wwH" class="ww-h">أذكارك ومواقيت صلاتك ومصحفك، في مكان واحد</h2>'+(resume?'<p class="ww-resume">'+resume+'</p>':'')+''+
  '<p class="ww-p">من القرآن والسنة، وكل ذكر معاه مصدره. مجاني، ومن غير إعلانات ولا حساب، وبيشتغل من غير إنترنت.</p>'+
  '<div class="ww-act"><button type="button" class="btn btn-primary" data-focus="'+cat+'">'+(resume?lbl.replace(/^ابدأ/,"كمّل"):lbl)+'</button><a class="btn btn-ghost" href="/download">نزّل التطبيق</a></div></div>'+
  '<nav class="ww-cats" aria-label="أقسام الأذكار">'+CATS.map(function(c){return '<button type="button" class="ww-c" data-focus="'+c[0]+'">أذكار '+c[1]+'</button>'}).join("")+'<button type="button" class="ww-c ww-all" data-ww="lib">كل الأذكار</button></nav>';
 main.insertBefore(s,main.firstChild);
 s.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.classList.contains("ww-x")){try{localStorage.setItem(K,"1")}catch(x){}s.remove();return}
  if(b.dataset.ww==="lib"){window.__goTab&&window.__goTab("library");return}
  if(b.dataset.focus&&window.openFocus){e.stopPropagation();window.openFocus(b.dataset.focus)}});
 window.__iconsRedraw&&window.__iconsRedraw();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(build,0)});else setTimeout(build,0);
})();
/*homeprayers*/(function(){
/* الكمبيوتر: مواقيت اليوم كلها تحت السما في الرئيسية — نسخة من #prayerList (نفس الحساب ونفس المدينة)، بتتحدث كل دقيقة */
if(!matchMedia("(min-width:1100px)").matches)return;
function paint(){var src=document.getElementById("prayerList"),sky=document.getElementById("skyCard");if(!src||!sky)return;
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
__wOnDom(paint);__wEvery(60,paint);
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


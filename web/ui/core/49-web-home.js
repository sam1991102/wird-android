/*webhome*/(function(){
/* واجهة الويب: لما وِرد يتفتح من المتصفح (مش متثبت ولا تطبيق أندرويد) الرئيسية بتبدأ بشريط تعريف قصير
   — مين إحنا، وزرار يبدأ أذكار الوقت الحالي، وروابط الأقسام. نفس التطبيق تحته. بيتقفل بـ× ويفضل مقفول. */
var R=document.documentElement,K="wird-ww-off";
function off(){try{return localStorage.getItem(K)==="1"}catch(e){return false}}
/* الشريط بييجي جاهز من السيرفر في HTML الصفحة (worker/routes.js → WEB_BAND) عشان ما يزقّش الصفحة وهي بتتحمّل؛
   هنا بنظبط زرار الوقت الحالي و«كمّل من حيث وقفت» ونربط الأزرار، أو نشيله في التطبيق المتثبت/لو الزائر قفله */
function build(){
 var s=document.getElementById("webWelcome");if(!s)return;
 var used=false;try{var hh=JSON.parse(localStorage.getItem("wird-history"))||{};used=Object.keys(hh).some(function(k){return hh[k]&&hh[k].n>0})}catch(e){}
 /* اللي استخدم وِرد قبل كده مش محتاج تعريف: الرئيسية تبدأ بأذكاره على طول */
 if(R.classList.contains("is-app")||off()||used){s.remove();return}
 /* أول زيارة بس: بعد ما يظهر مرة، الزيارات اللي بعدها تبدأ من الرئيسية على طول */
 try{if(localStorage.getItem("wird-ww-seen")==="1"){s.remove();return}localStorage.setItem("wird-ww-seen","1")}catch(e){}
 if(s.dataset.on)return;s.dataset.on="1";
 s.querySelectorAll("[data-ww=lib]").forEach(function(button){button.textContent="كل الأذكار ("+__ar(adhkar.length)+")"});
 var hs=document.getElementById("heroStart"),cat=(hs&&hs.dataset.focus)||"morning",lbl=(document.getElementById("heroStartText")||{}).textContent||"ابدأ أذكار الصباح";
 var resume="";try{var its=catItems(cat),dn=its.filter(function(x){return (progress[x.id]||0)>=x.repeat}).length,st=its.some(function(x){return (progress[x.id]||0)>0});
  if(st&&dn<its.length)resume='كمّلت '+__ar(dn)+' من '+__ar(its.length)+' — كمّل من حيث وقفت'}catch(e){}
 var go=s.querySelector(".ww-go");if(go){go.dataset.focus=cat;go.textContent=resume?lbl.replace(/^ابدأ/,"كمّل"):lbl}
 var rp=s.querySelector(".ww-resume");if(rp){rp.textContent=resume;rp.hidden=!resume}
 s.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.classList.contains("ww-x")){try{localStorage.setItem(K,"1")}catch(x){}s.remove();return}
  if(b.dataset.ww==="lib"){window.__goTab&&window.__goTab("library");return}
  if(b.dataset.focus&&window.openFocus){e.stopPropagation();window.openFocus(b.dataset.focus)}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(build,0)});else setTimeout(build,0);
})();
/*homeprayers*/(function(){
/* مواقيت اليوم تحت كارت اليوم في الرئيسية — نسخة من #prayerList (نفس الحساب ونفس المدينة)، بتتحدث كل دقيقة.
   الويب (متصفح): من عرض 761، كارت مستقل بعد كارت اليوم والـCSS هو اللي بيرتّبه.
   التطبيق (متثبت/أندرويد): من عرض 1100، جوه عمود جانبي #homeAside مع كارت اليوم. بتشتغل كمان لو الشاشة كبرت بعد ما الصفحة فتحت صغيرة */
var R=document.documentElement,browser=matchMedia("(display-mode: browser)"),
  WIDE_WEB=matchMedia("(min-width:761px)"),WIDE_APP=matchMedia("(min-width:1100px)");
function isWeb(){return browser.matches&&!window.__WIRD_NATIVE&&!R.matches(".native-app,.is-app")}
function paint(){var web=isWeb();if(!(web?WIDE_WEB:WIDE_APP).matches)return;var src=document.getElementById("prayerList"),sky=document.getElementById("skyCard");if(!src||!sky)return;
 var box=document.getElementById("homePrayers");
 if(!box){box=document.createElement("section");box.id="homePrayers";box.className="hpr container";box.dataset.v="home";box.setAttribute("aria-labelledby","hprH");
  box.innerHTML='<div class="hpr-h"><h2 id="hprH">مواقيت اليوم</h2><a href="/مواقيت-الصلاة" data-hpr="go">كل المواقيت</a></div><ol class="hpr-l"></ol>';
  box.addEventListener("click",function(e){if(e.target.closest("[data-hpr]")){e.preventDefault();window.__goTab&&__goTab("prayer")}})}
 var as=document.getElementById("homeAside");
 if(web){/* كارت مستقل: لو فيه عمود جانبي قديم نفكّه */
  if(as){sky.before(as);as.remove()}
  if(box.previousElementSibling!==sky)sky.after(box)}
 else{/* التطبيق: عمود جانبي ثابت فيه السما والمواقيت */
  if(!as){as=document.createElement("aside");as.id="homeAside";as.dataset.v="home";as.setAttribute("aria-label","اليوم والمواقيت");sky.before(as);as.append(sky,box)}
  else if(box.previousElementSibling!==sky||box.parentNode!==as)as.append(sky,box)}
 var html=[].map.call(src.children,function(li){var n=(li.querySelector("span:not(.pl-ic)")||{}).textContent||"",t=(li.querySelector("strong")||{}).textContent||"";
  var icon=web&&li.querySelector(".pl-ic svg");
  var k=(li.className.match(/^(\w+)/)||[])[1]||"";return '<li class="'+k+(/\bnext\b/.test(li.className)?" next":"")+(/\bpast\b/.test(li.className)?" past":"")+'">'+(icon?icon.outerHTML:"")+'<span>'+n+'</span><b>'+t+'</b></li>'}).join("");
 var ol=box.querySelector(".hpr-l");if(ol.innerHTML!==html)ol.innerHTML=html}
__wOnDom(paint);__wEvery(60,paint);try{WIDE_WEB.addEventListener("change",paint);WIDE_APP.addEventListener("change",paint)}catch(e){}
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


;(function(){/* مكتبة القصص المصوّرة (ركن الأطفال): فهرس + بحث وتصفية + صفحة لكل قصة برابط مستقل + فيديو يوتيوب بيتحمّل بعد الضغط بس.
   البيانات من /kids/lib/ (tools/kids-lib.mjs). العدّاد مشتق من الفهرس. قصص الركن القديم (34b) ما بتتغيّرش. */
var AR=__ar,LIB="/kids/lib/",IX=null;
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
/* تطبيع عربي للبحث: من غير تشكيل وبتوحيد الألف والياء والتاء المربوطة */
var norm=function(s){return String(s||"").replace(/[ً-ٰٟـ]/g,"").replace(/[إأآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ").trim()};
function say(m){try{toast(m)}catch(e){}}
function load(cb){if(IX)return cb();fetch(LIB+"index.json").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){IX=j;cb()}).catch(function(){say("تعذّر تحميل المكتبة، اتأكد من الاتصال")})}
function secTitle(id){var s=IX.sections.filter(function(x){return x.id===id})[0];return s?s.title:""}
function byslug(slug){return IX.stories.filter(function(s){return s.slug===slug})[0]}
function cnt(n){return"عدد القصص: "+AR(n)}
/* صفحات المكتبة فوق الركن: مدير الصفحات الفوقية في 10-shell بيسجّل لكل wp-page خطوة في سجل المتصفح ويقفلها عند الرجوع، فزر الرجوع بيرجّع صفحة واحدة ومكان القايمة (البحث والتصفية والتمرير) بيفضل زي ما هو.
   هنا بنضبط رابط الخطوة بس. */
function setUrl(u){try{history.replaceState(history.state,"",u)}catch(e){}}
/* الرابط بيتضبط بعد ما المدير يسجّل خطوة الصفحة (ovd = عدد الصفحات المفتوحة)، مش بمؤقت تخمين، عشان ما يتكتبش على خطوة غيرها */
function fixUrl(u,cb){var t0=Date.now();(function tick(){var d=history.state&&history.state.ovd||0,n=[].filter.call(document.querySelectorAll(".wp-page"),function(e){return e.getClientRects().length}).length;if(d>=n||Date.now()-t0>2500){setUrl(u);cb&&cb();return}setTimeout(tick,50)})()}
function page(title,sub,cls,url){var el=document.createElement("div");el.className="wp-page tl-page kd-page kd-sub";el.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1></h1><p></p></div></header><div class="wp-body kd-body '+cls+'"></div>';
 el.querySelector("h1").textContent=title;el.querySelector("p").textContent=sub;
 el.querySelector(".wp-back").onclick=function(){el.classList.remove("in");setTimeout(function(){el.remove()},180)};
 document.body.appendChild(el);requestAnimationFrame(function(){el.classList.add("in")});setTimeout(function(){el.classList.add("in")},60);var cbs=[],done=0;fixUrl(url,function(){done=1;cbs.forEach(function(f){f()})});
 return{el:el,b:el.querySelector(".kd-body"),ready:function(f){done?f():cbs.push(f)}}}
function plain(e){return e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey}
function cover(s,eager){return'<img class="kl-cv" src="'+LIB+s.slug+'.webp" width="960" height="540" alt=""'+(eager?"":' loading="lazy"')+' decoding="async">'}

function library(secId){var cur=secId||"",q="",pg=page("مكتبة القصص","قصص بالفيديو والنص","kl-lib","/kids/library"+(secId?"/"+secId:"")),b=pg.b;
 b.innerHTML='<div class="kl-tools"><input type="search" class="kl-search" placeholder="ابحث عن قصة" aria-label="ابحث عن قصة" enterkeyhint="search" autocomplete="off"><div class="kl-chips" role="group" aria-label="الأقسام"></div><p class="kl-count" aria-live="polite"></p></div><div class="kl-grid"></div>';
 var inp=b.querySelector(".kl-search"),chips=b.querySelector(".kl-chips"),grid=b.querySelector(".kl-grid"),ct=b.querySelector(".kl-count");
 function match(s){return(!cur||s.section===cur)&&(!q||norm(s.title).indexOf(q)>-1)}
 function paint(){var all=IX.stories,list=all.filter(match);
  chips.innerHTML=[["","الكل",all.length]].concat(IX.sections.map(function(x){return[x.id,x.title,all.filter(function(s){return s.section===x.id}).length]})).map(function(c){return'<button type="button" class="kl-chip" data-s="'+c[0]+'" aria-pressed="'+(cur===c[0])+'">'+esc(c[1])+' <small>'+AR(c[2])+'</small></button>'}).join("");
  ct.textContent=cnt(list.length);
  grid.innerHTML=list.length?list.map(function(s){return'<a class="kd-card kl-card" href="/kids/story/'+s.slug+'" data-slug="'+s.slug+'">'+cover(s)+'<span class="kd-ct"><b>'+esc(s.title)+'</b><small>'+esc(secTitle(s.section))+'</small><small class="kd-n">'+(s.yt?'فيديو · ':'')+AR(s.scenes)+' مشهدًا</small></span></a>'}).join(""):'<p class="kd-note kl-empty">مفيش قصص مطابقة للبحث</p>'}
 paint();
 inp.addEventListener("input",function(){q=norm(inp.value);paint()});
 chips.addEventListener("click",function(e){var c=e.target.closest("[data-s]");if(!c)return;cur=c.dataset.s;paint();setUrl("/kids/library"+(cur?"/"+cur:""))});
 grid.addEventListener("click",function(e){var a=e.target.closest(".kl-card");if(!a||!plain(e))return;e.preventDefault();story(a.dataset.slug)});
 return pg}

function player(s){
 if(!s.yt)return'<figure class="kl-fig">'+cover(s,1)+'</figure>';
 return'<div class="kl-vid"><button type="button" class="kl-play" aria-label="تشغيل فيديو القصة: '+esc(s.title)+'">'+cover(s,1)+'<span class="kl-pi" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></button></div>'}
function arm(b,s){var p=b.querySelector(".kl-play");if(!p)return;
 p.addEventListener("click",function(){var w=p.parentNode,f=document.createElement("iframe");
  f.src="https://www.youtube-nocookie.com/embed/"+s.yt+"?autoplay=1&rel=0&playsinline=1&hl=ar&cc_lang_pref=ar&cc_load_policy=1";
  f.title="فيديو القصة: "+s.title;f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";
  w.replaceChildren(f);f.focus()})}

function story(slug,reuse){var s=byslug(slug);if(!s){say("القصة مش موجودة");return}
 var pg=reuse||page(s.title,secTitle(s.section),"kd-read kl-story","/kids/story/"+s.slug),b=pg.b;
 if(reuse){reuse.el.querySelector("h1").textContent=s.title;reuse.el.querySelector("p").textContent=secTitle(s.section);setUrl("/kids/story/"+s.slug);var nb=b.cloneNode(false);b.replaceWith(nb);pg.b=b=nb;try{reuse.el.scrollTo(0,0)}catch(e){}}
 b.innerHTML=player(s)+'<p class="kd-note kl-load" role="status">بنحمّل القصة…</p>';arm(b,s);
 fetch(LIB+s.slug+".json").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){
  var sib=IX.stories.filter(function(x){return x.section===s.section}),nx=sib[sib.indexOf(s)+1];
  b.querySelector(".kl-load").remove();
  b.insertAdjacentHTML("beforeend",
   '<h2 class="kl-h">نص القصة</h2>'+j.scenes.map(function(sc){return'<article class="kd-sc kl-sc"><h3 class="kl-st">'+esc(sc.title)+'</h3>'+sc.text.map(function(t){return'<p class="kd-text">'+esc(t)+'</p>'}).join("")+'</article>'}).join('<div class="kd-sep" aria-hidden="true">✦</div>')+
   (j.lessons&&j.lessons.length?'<section class="kd-learn"><h2>ماذا تعلّمنا؟</h2><ul>'+j.lessons.map(function(l){return'<li>'+esc(l)+'</li>'}).join("")+'</ul></section>':"")+
   (j.questions&&j.questions.length?'<section class="kl-qs"><h2 class="kl-h">أسئلة للتفكير</h2>'+j.questions.map(function(x){return'<details class="kl-q"><summary>'+esc(x.q)+'</summary><p>'+esc(x.a)+'</p></details>'}).join("")+'</section>':"")+
   (j.source_note?'<p class="kd-src">'+esc(j.source_note)+'</p>':"")+
   '<div class="kd-nav">'+(s.legacy&&window.__openKidsStory?'<button type="button" class="btn btn-ghost" data-k="legacy">اقرأها بالرسوم</button>':"")+'<button type="button" class="btn btn-ghost" data-k="lib">كل القصص</button>'+(nx?'<button type="button" class="btn btn-primary" data-k="next">القصة التالية: '+esc(nx.title)+'</button>':"")+'</div>');
  b.addEventListener("click",function(e){var k=e.target.closest("[data-k]");if(!k)return;var v=k.dataset.k;if(v==="lib")pg.el.querySelector(".wp-back").click();else if(v==="legacy")window.__openKidsStory(s.legacy);else if(v==="next")story(nx.slug,pg)})
 }).catch(function(){var l=b.querySelector(".kl-load");if(l)l.textContent="تعذّر تحميل نص القصة، اتأكد من الاتصال"});
 return pg}

/* مدخل المكتبة في أول صفحة الركن */
function entry(){var h=document.querySelector("#kidsCorner .kd-home");if(!h||h.querySelector(".kl-entry"))return;
 function put(){if(h.querySelector(".kl-entry")||!IX||!IX.stories.length)return;var a=document.createElement("button");a.type="button";a.className="kd-card kl-entry";
  a.innerHTML=cover(IX.stories[0],1)+'<span class="kd-ct"><b>مكتبة القصص</b><small>قصص بالفيديو والنص</small><small class="kd-n">'+cnt(IX.stories.length)+'</small></span>';a.onclick=function(){library()};
  var st=h.querySelector(".kd-stars");if(st)st.after(a);else h.prepend(a)}
 load(put)}
__wOnDom(entry);

window.__openKidsLibrary=function(sec){load(function(){library(sec)})};
/* روابط مستقلة: /kids/library و/kids/library/<قسم> و/kids/story/<قصة> */
function route(){var m=location.pathname.match(/^\/kids\/(library|story)(?:\/([^\/]+))?\/?$/);if(!m)return;var kind=m[1],arg=m[2]?decodeURIComponent(m[2]):"";
 load(function(){
  if(kind==="story"&&!byslug(arg)){window.__openKids&&__openKids();setTimeout(function(){setUrl("/kids")},400);say("القصة مش موجودة");return}
  if(kind==="library"&&arg&&!IX.sections.some(function(x){return x.id===arg}))arg="";
  setUrl("/kids");window.__openKids&&__openKids();
  __wWait(function(){return document.getElementById("kidsCorner")&&document.querySelector("#kidsCorner .kd-home")},function(){
   var pg=library(kind==="library"?arg:"");if(kind==="story")pg.ready(function(){story(arg)})},6000)})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",route);else route();
})();

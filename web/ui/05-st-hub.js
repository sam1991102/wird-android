
/*st-hub*/(function(){
var P=function(d){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'};
var G=[["الصلاة والأذان",[
 ["st-prayer","الموقع والمواقيت","المدينة وطريقة حساب المواقيت","#3fb27f",'<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M12 2.5A7 7 0 0 0 5 9.6c0 4.4 4.3 9.1 6.4 11.4a.8.8 0 0 0 1.2 0C14.7 18.7 19 14 19 9.6a7 7 0 0 0-7-7.1Zm0 3.2a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path opacity=".7" d="M11.3 7h1.4v2.2l1.8.8-.6 1.2-2.6-1.3Z"/></g>'],
 ["st-adhan","الأذان","الصوت الافتراضي والأذونات واختبار الإشعار","#f0a03c",'<g fill="currentColor" stroke="none"><path d="M10 6.6l.7-4.5c2.9-.8 6.2.1 8 1.9l-.9 3.8-2-.6z"/><path d="M10.5 7.7l6.9 1.1-.2 1.3-.6.7-.7-.5a1.6 1.6 0 0 0-2.1.3l-2.7 3.1a5.7 5.7 0 0 1-1.3-3.4zM8.9 9.3l-.2 1.8c0 1.4.5 2.6 1.2 3.6l-1 1.2-1.5-.6c.1-1.6.7-3.8 1.5-6z" opacity=".7"/><path d="M16.2 11.5c.5-.7 1.4-.5 1.6.2l.2 1.4-1.1 1.8-1.5 1.4a2.2 2.2 0 0 1-3.1-3l1.9-2.2c.5-.6 1.1-.8 1.4-.3.1.2 0 .5-.2.8l-.8 1z"/><path d="M11.2 16.4a3.1 3.1 0 0 0 4.8 1l2.4-2.3 2.1.9c1.6.7 2 1.8 1.7 3.1l-.8 3.1H7.5l1.4-4.5z" opacity=".8"/><path d="M5.3 14.8a1.9 1.9 0 0 1 2.6 2.8l-1.2 1.1-2.6-2.8zm-.7 3-.6.6-2.3 2.3a.7.7 0 0 1-1-1l2.8-2.9z"/></g>'],
 ["notif","تنبيهات كل صلاة","تخصيص الفجر والظهر وباقي الصلوات","#d8b86c",'<g fill="currentColor" stroke="none"><path d="M6 15.6c1.3-1.4 1.5-3.4 1.5-5.6a4.5 4.5 0 0 1 9 0c0 2.2.3 4.2 1.5 5.6l.8 1a.8.8 0 0 1-.6 1.3H5.8a.8.8 0 0 1-.6-1.3Zm4 4h4a2 2 0 0 1-4 0Z"/><path opacity=".7" d="M3 10c0-2.1 1-4 2.5-5.2l1 1.2A5.2 5.2 0 0 0 4.6 10Zm16.4 0a5.2 5.2 0 0 0-1.9-4l1-1.2A6.8 6.8 0 0 1 21 10Z"/></g>'],
 ["st-alarm","منبّه الفجر","تنبيه مستمر مع غفوة حتى تستيقظ","#ff9f0a",'<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M12 5.3a7.4 7.4 0 1 0 0 14.8 7.4 7.4 0 0 0 0-14.8ZM11.2 8v5.2l3.4 2 .8-1.3-2.6-1.5V8Z"/><path opacity=".72" d="M4 3h4l-5 4V5a2 2 0 0 1 1-2Zm12 0h4a2 2 0 0 1 1 2v2ZM6 18l1.3 1-1.7 2.3-1.4-1Zm12 0 1.8 2.3-1.4 1-1.7-2.3Z"/></g>'],
 ["st-dr","ذكر الساعة","ذكر قصير كل ساعة يُعدّ من الإشعار","#5cc0e8",'<g fill="currentColor" stroke="none"><circle cx="12" cy="4.5" r="1.65"/><circle cx="17.2" cy="6.9" r="1.65"/><circle cx="19" cy="12" r="1.65"/><circle cx="16.8" cy="16.8" r="1.65"/><circle cx="12" cy="18.7" r="1.65"/><circle cx="7.2" cy="16.8" r="1.65"/><circle cx="5" cy="12" r="1.65"/><circle cx="6.8" cy="6.9" r="1.65"/><path opacity=".7" d="M11 9h1.6v2.5l2.2 1-.6 1.4-3.2-1.4zm.2 11h1.6v2.4h-1.6z"/></g>'],
 ["st-fast","تذكير الصيام","الإثنين والخميس والأيام البيض والمواسم","#41c3b0",'<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M4 9h16l-2 9a2 2 0 0 1-2 1.6H8A2 2 0 0 1 6 18Zm3 3 1 4h8l1-4Z"/><path opacity=".7" d="M3 9h18V7H3Zm13-6a3.3 3.3 0 0 0 3.6 2.2A3.2 3.2 0 1 1 16 3ZM9 5a1 1 0 1 0-2 0v2h2Z"/></g>'],
 ["st-remind","إضافة إلى التقويم","تصدير التذكيرات إلى تطبيق التقويم","#8a8cf5",'<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M4 9h16v9.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5Zm7.2 2v3.2H8v1.6h3.2V19h1.6v-3.2H16v-1.6h-3.2V11Z"/><path opacity=".7" d="M4 7a2 2 0 0 1 2-2h1V3h2v2h6V3h2v2h1a2 2 0 0 1 2 2v.5H4Z"/></g>']]],
["القراءة والمظهر",[
 ["st-look","المظهر","الألوان والخطوط والشكل والوضع الليلي","#c058c9",'<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M9 3.4a9 9 0 0 1 12 8.4c0 2-1.4 3.4-3.2 3.4h-1.6c-1.7 0-2.5 1.3-1.7 2.6.9 1.6-.1 3.1-2.2 3.1A9 9 0 0 1 9 3.4ZM7.5 9a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm3.9-3.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm4.5 1.5a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/></g>'],
 ["st-qari","المصحف والقارئ","التلاوة والوضع الليلي والقراءة بلا إنترنت","#4aa3df",'<g fill="currentColor" stroke="none"><path d="M3 5.5a9 9 0 0 1 8 1.6v11.3a9 9 0 0 0-8-1.4Zm10 1.6a9 9 0 0 1 8-1.6v5.1h-3.5l-1.3 2.1H13Z"/><path opacity=".7" d="M14 14h2v3h-2Zm3.3-1.5h1.6v6h-1.6Zm3-1h1.6v8h-1.6Z"/></g>']]],
["البيانات والتطبيق",[
 ["st-store","التخزين وبدون إنترنت","المساحة المستخدمة وتحميل المصحف كاملًا","#5b8def",'<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/></g>'],
 ["st-data","النسخ الاحتياطي والبيانات","حفظ وِردك واستعادته ومسح التقدّم","#7d7ff0",'<g fill="currentColor" stroke="none"><ellipse cx="11" cy="5.7" rx="7.2" ry="3.2"/><path opacity=".7" d="M3.8 8.5a16.3 16.3 0 0 0 14.4 0v3.1c0 1.6-3.2 3.1-7.2 3.1s-7.2-1.5-7.2-3.1Zm0 5.8c1.4.9 3.6 1.4 5.7 1.5v3.4c-3.2-.3-5.7-1.6-5.7-3Z"/><path d="M16 13h1.7v4.1l1.4-1.4 1.2 1.2-3.4 3.4-3.5-3.4 1.2-1.2 1.4 1.4Z"/></g>'],
 ["x-setup","معالج الإعداد","المواقيت والأذان والتذكيرات خطوة بخطوة","#2f8a64",'<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M6 5h2.5a3.5 3.5 0 0 1 7 0H18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm4.5 0h3a1.5 1.5 0 0 0-3 0ZM7 12l2 2 3.4-3.5-1.1-1.1L9 11.7l-.9-.9Zm6.7-.4h3.5V10h-3.5ZM7 17l2 2 3.4-3.5-1.1-1.1L9 16.7l-.9-.9Zm6.7-.4h3.5V15h-3.5Z"/></g>'],
 ["st-about","عن وِرد","المبادئ والمصادر والتواصل","#9aa3ad",'<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M12 2.7a9.3 9.3 0 1 1 0 18.6 9.3 9.3 0 0 1 0-18.6ZM12 6.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm-1 4v6.8h2v-6.8Z"/></g>']]]];
/* أي صفحة إعدادات تتقفل بأي طريقة (رجوع، الشريط السفلي، إغلاق الكل) لازم قسمها يرجع مكانه، وإلا يضيع ومتفتحش مرة أخرى */
var layers=[],serial=0;
function settingsTop(){var item=layers[layers.length-1];return item&&item.el}
function closeLayer(el){
 var i=layers.findIndex(function(x){return x.el===el});if(i<0)return;
 var item=layers[i];layers.splice(i).forEach(function(x){x.el.inert=false;x.el.removeAttribute("data-settings-layer")});
 var top=settingsTop();if(top)top.inert=false;
 if(item.trigger?.isConnected&&!item.trigger.closest("[hidden],[inert]"))item.trigger.focus({preventScroll:true});
}
function focusLayer(el,trigger){
 if(!el||settingsTop()===el)return;
 var parent=settingsTop(),title=el.querySelector("h1,#stT");
 layers.push({el:el,trigger:trigger||document.activeElement});el.dataset.settingsLayer="true";
 el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");
 if(title){if(!title.id)title.id="wird-settings-title-"+(++serial);el.setAttribute("aria-labelledby",title.id)}
 if(parent)parent.inert=true;
 el.tabIndex=-1;
 const back=Array.from(el.querySelectorAll(".wp-back,[data-x]")).find(b=>b.getClientRects().length&&getComputedStyle(b).visibility==="visible");
 (back||el).focus({preventScroll:true});
}
window.__wSettingsFocus=focusLayer;window.__wSettingsClose=closeLayer;
__wOnDom(function(){var lost=layers.find(function(x){return !x.el.isConnected||x.el.hidden});if(lost)closeLayer(lost.el)});
document.addEventListener("keydown",function(e){
 if(document.querySelector("dialog.wd-sheet[open]"))return;
 var top=settingsTop();if(!top)return;
 if(e.key==="Escape"){var close=top.querySelector(".wp-back,[data-x]");if(close){e.preventDefault();e.stopImmediatePropagation();close.click()}return}
 var row=e.target.closest?.(".sh-row[data-id]");
 if(row&&top.contains(row)&&!e.repeat&&(e.key==="Enter"||e.key===" ")){e.preventDefault();row.click();return}
 if(e.key!=="Tab")return;
 var stops=Array.from(top.querySelectorAll("button,a[href],input,select,textarea,[tabindex]")).filter(function(x){return x.tabIndex>=0&&!x.disabled&&x.getClientRects().length>0&&getComputedStyle(x).visibility!=="hidden"&&!x.closest("[hidden],[inert]")});
 if(!stops.length){e.preventDefault();top.focus();return}
 var first=stops[0],last=stops[stops.length-1],active=document.activeElement;
 if(!top.contains(active)||active===top||e.shiftKey&&active===first||!e.shiftKey&&active===last){e.preventDefault();(e.shiftKey?last:first).focus()}
},true);
var live=[];__wOnDom(function(){for(var i=live.length-1;i>=0;i--)if(!live[i][0].isConnected){live[i][1]();live.splice(i,1)}});
function open(id,t,s,trigger){if(id==="notif"){window.__openNotif&&__openNotif();return}if(id==="st-prayer"){var prayer=window.__openPrayerSettings&&__openPrayerSettings();if(prayer)focusLayer(prayer.el,trigger);return}if(id==="st-store"){window.__openStorage&&__openStorage();return}if(id==="x-setup"){window.__openSetup&&__openSetup(true);return}/* المعالج بيفتح فوق الإعدادات من غير ما نقفلها، وبيرجع لها لما يخلص */var sec=document.getElementById(id);if(!sec)return;/* مكان القسم الأصلي: تعليق من غير id، لكي ما يبقاش فيه نسختين بنفس الاسم (الكود اللي بيدوّر بالـid كان بيلاقي المكان الفاضي ويبني فيه نسخة مرة أخرىة مخفية، والحفظ يروح لها) */var ph=document.createComment("sh:"+id);sec.before(ph);var el=document.createElement("div");el.className="wp-page tl-page nt-page sh-page";el.innerHTML='<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1></h1><p></p></div></header><div class="wp-body nt-body"></div>';el.querySelector("h1").textContent=t;el.querySelector("p").textContent=s;var b=el.querySelector(".nt-body");sec.hidden=false;b.appendChild(sec);function back(){if(ph.parentNode)ph.replaceWith(sec)}live.push([el,back]);/* الشريط السفلي و«إغلاق الكل» بيشيلوا الصفحة بـ remove(): نرجّع القسم في نفس اللحظة قبل ما أي كود يلاحظ غيابه */el.remove=function(){back();Element.prototype.remove.call(el);closeLayer(el)};el.querySelector(".wp-back").onclick=function(){el.classList.remove("in");setTimeout(function(){back();el.remove();if(!document.querySelector(".wp-page"))document.documentElement.classList.remove("wp-open")},180)};document.body.appendChild(el);document.documentElement.classList.add("wp-open");focusLayer(el,trigger);requestAnimationFrame(function(){el.classList.add("in")});setTimeout(function(){el.classList.add("in")},60)}
function build(st){if(st.querySelector(".sh-hub"))return;var body=st.querySelector(".st-body");if(!body)return;st.classList.add("hub");var h=document.createElement("div");h.className="sh-hub";var v=(st.querySelector(".st-ver")||{}).textContent||"";h.innerHTML=G.map(function(g){return'<div class="sh-g"><h2>'+g[0]+'</h2><div class="sh-list">'+g[1].filter(function(r){return window.__WIRD_NATIVE||(r[0]!=="st-alarm"&&r[0]!=="st-fast")}).map(function(r){return'<button type="button" class="sh-row" data-id="'+r[0]+'"><span class="nt-ic" style="--c:'+r[3]+'">'+P(r[4])+'</span><span class="sh-tx"><b>'+r[1]+'</b><small>'+r[2]+'</small></span><span class="sh-ch">‹</span></button>'}).join("")+'</div></div>'}).join("")+'<p class="sh-ver">'+v+'</p>';h.addEventListener("click",function(e){var r=e.target.closest(".sh-row");if(!r)return;var x=G.flatMap(function(g){return g[1]}).find(function(q){return q[0]===r.dataset.id});open(x[0],x[1],x[2],r)});var search=document.createElement("div");search.innerHTML='<label class="sh-search">بحث في الإعدادات<input type="search" autocomplete="off" placeholder="مثال: صوت الأذان أو النسخ الاحتياطي"></label><p class="sh-no-results" role="status" hidden>لا توجد إعدادات مطابقة.</p>';h.prepend(search);
var extra={"st-prayer":"المدينة القبلة الموقع المذهب الحساب الدقائق الإقامة",notif:"الفجر الظهر العصر المغرب العشاء وقت التنبيه الإقامة", "st-adhan":"الموذن صامت صوت من الجهاز الاشعار الصلاحيات", "st-look":"الحجم التباين الالوان الثيم الخط الزوايا الايقونات الحركة الظلال الرسومات", "st-qari":"تنزيل اوفلاين تفسير القارئ المصحف خط القراءة صفحة", "st-store":"تخزين مساحة كاش ذاكرة اوفلاين تحميل مسح",
"st-data":"استرجاع تصدير نقل المحفوظات الملاحظات", "st-about":"الخصوصية التواصل المصادر الاصدار"};
var normalize=function(s){return s.replace(/[ً-ٟـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").toLowerCase()};
search.querySelector("input").addEventListener("input",function(e){
 var query=normalize(e.target.value.trim()).split(/\s+/).filter(Boolean),any=false;
 h.querySelectorAll(".sh-g").forEach(function(g){var found=false;g.querySelectorAll(".sh-row").forEach(function(row){
  var words=normalize(row.textContent+" "+(extra[row.dataset.id]||""));row.hidden=!query.every(function(word){return words.includes(word)});found=found||!row.hidden;
 });g.hidden=!found;any=any||found});search.querySelector(".sh-no-results").hidden=any;
});
body.prepend(h);body.scrollTop=0;/* حالة الأذان فوق القائمة: تظهر بس لو فيه حاجة ناقصة */if(window.__wirdReady){var rc=document.createElement("div");h.prepend(rc);__wirdReady.card(rc,{hideOk:true})}}
/* لازم يتبني في نفس اللحظة اللي الإعدادات بتظهر فيها (مش الفريم اللي بعده) لكي ما يتحركش قدام المستخدم */
new MutationObserver(function(){var st=document.querySelector(".st");st&&build(st)}).observe(document.body,{childList:true});
var s0=document.querySelector(".st");s0&&build(s0);
})();

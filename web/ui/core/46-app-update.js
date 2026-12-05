;(function(){/* تحديث تطبيق الأندرويد: التطبيق شايل ملفات الموقع جواه، فالتحديث مش بييجي من الموقع زي الآيفون،
  بييجي مع APK جديد. هنا بنقارن رقم النسخة المتسجل جوه التطبيق (app-version.json من app-bundle.mjs)
  برقم البناء في آخر إصدار رسمي على GitHub (tag v<الإصدار>-b<البناء>)، ولو فيه أحدث بنعرض تنزيله.
  النسخ التجريبية (Pre-release اسمه test) مبتظهرش هنا. بيشتغل جوه التطبيق بس. */
var C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
var REPO="sam1991102/wird-android",APK="https://github.com/"+REPO+"/releases/latest/download/wird.apk",KEY="wird-apk-seen";
var T=function(m){typeof toast==="function"&&toast(m)},ar=function(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[+d]})};
/* رقم النسخة المتثبتة من ملفات التطبيق نفسه (SiteProxy بيخدمها من الجهاز دايمًا). فشل القراءة = «مش معروف»، مش «آخر نسخة» */
var mine=function(){return fetch("/app-version.json",{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var c=+j.code||0;if(!c)throw 0;return{code:c,rel:+j.rel||0}}).catch(function(){return{code:0,rel:0,unknown:true}})};
var nm=function(v){return v.rel?"إصدار "+ar(v.rel):"نسخة تجريبية "+ar(v.code)};
var latest=function(){return fetch("https://api.github.com/repos/"+REPO+"/releases/latest",{cache:"no-store",headers:{Accept:"application/vnd.github+json"}}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var t=String(j.tag_name),m=t.match(/^v(\d+)-b(\d+)$/);return m?{rel:+m[1],code:+m[2]}:{rel:0,code:+((t.match(/(\d+)$/)||[])[1]||0)}}).catch(function(){return{code:0,rel:0}})};
/* Capacitor بيفتح أي رابط برّه التطبيق في المتصفح، والمتصفح بينزّل الـAPK */
var get=function(){location.href=APK};
function bar(n){if(document.querySelector(".upd-bar.apk-bar"))return;var b=document.createElement("div");b.className="upd-bar apk-bar";b.setAttribute("role","status");
 b.innerHTML='<span>نسخة جديدة من التطبيق ('+nm(n)+')</span><button type="button" class="btn btn-sm">نزّلها</button><button type="button" class="upd-x" aria-label="لاحقًا">×</button>';
 b.querySelector(".btn").onclick=function(){get();b.remove()};b.querySelector(".upd-x").onclick=function(){try{localStorage.setItem(KEY,String(n.code))}catch(e){}b.remove()};document.body.appendChild(b)}
async function check(loud){var r=await Promise.all([mine(),latest()]),m=r[0],l=r[1];
 if(!l.code){loud&&T("تعذّر التحقق، تأكد من الاتصال بالإنترنت");return false}
 if(m.unknown){loud&&T("تعذّر قراءة رقم النسخة المثبتة");return false}
 if(l.code>m.code){if(loud||String(l.code)!==localStorage.getItem(KEY))bar(l);loud&&T("فيه نسخة جديدة ("+nm(l)+")");return true}
 loud&&T("أنت على أحدث نسخة ("+nm(m)+")");return true}
/* القائمة الجانبية وزرار الإعدادات بيستخدموا نفس الفحص */
window.__wirdCheck=function(){T("جارٍ التحقق من التحديث…");check(true)};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#updChk");if(!b)return;e.preventDefault();e.stopImmediatePropagation();window.__wirdCheck()},true);
/* فحص هادي مرة كل يوم لما التطبيق يتفتح */
/* اليوم بيتسجّل بعد ما الفحص ينجح بس، ولو فشل من غير نت بنعيده أول ما النت يرجع */
function daily(){var d=new Date().toDateString();try{if(localStorage.getItem("wird-apk-chk")===d)return}catch(e){}
 check(false).then(function(ok){if(ok)try{localStorage.setItem("wird-apk-chk",d)}catch(e){}}).catch(function(){})}
setTimeout(daily,6000);window.addEventListener("online",daily);
})();

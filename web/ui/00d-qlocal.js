/* داخل تطبيق أندرويد: الآية وكلماتها والتفسير الميسر من الملفات المضمّنة (/qdata) بدل الإنترنت.
   يرجّع نفس شكل ردود quran.com: [{verse:{text_uthmani,words}}, {tafsir:{text}}] */
(function(){"use strict";
window.__mushafPageUrl=function(n){
 return "https://api.quran.com/api/v4/verses/by_page/"+n+"?words=true&word_fields=code_v2,line_number,page_number&fields=verse_key,juz_number&per_page=60&mushaf=1";
};
async function cachedJson(url){
 try{var c=await caches.open("wird-mushaf-v1"),hit=await c.match(url);if(hit)return hit.json()}catch(e){}
 return J(url);
}
window.__mushafText=function(n){return cachedJson("/mushaf/"+n+".json")};
var meta;
window.__loadMushafMeta=function(){
 return meta||(meta=cachedJson("/mushaf/meta.json").catch(function(error){meta=null;throw error}));
};
if(!window.__WIRD_NATIVE)return;
var T={};
function J(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+" "+r.status);return r.json()})}
window.__qLocal=function(s,a){s=+s;a=+a;
 return window.__loadMushafMeta().then(function(m){
  var pg=m.p&&m.p[s-1]&&m.p[s-1][a-1];if(!pg)throw new Error("no page");
  return Promise.all([J("/qdata/p/"+pg+".json"),T[s]||(T[s]=J("/qdata/t/"+s+".json").catch(function(e){delete T[s];throw e}))])})
 .then(function(r){var v=null;(r[0].verses||[]).forEach(function(x){if(x.verse_key===s+":"+a)v=x});if(!v)throw new Error("no verse");
  var t=r[1][a];if(t==null)throw new Error("no tafsir");
  return[{verse:v},{tafsir:{text:t}}]})};
})();

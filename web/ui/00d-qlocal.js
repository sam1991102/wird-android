/* داخل تطبيق أندرويد: الآية وكلماتها والتفسير الميسر من الملفات المضمّنة (/qdata) بدل الإنترنت.
   يرجّع نفس شكل ردود quran.com: [{verse:{text_uthmani,words}}, {tafsir:{text}}] */
(function(){"use strict";
window.__mushafPageUrl=function(n){
 return "https://api.quran.com/api/v4/verses/by_page/"+n+"?words=true&word_fields=code_v2,line_number,page_number&fields=verse_key,juz_number&per_page=60&mushaf=1";
};
async function readPage(response,n){
 if(!response?.ok)throw Error("Page unavailable");
 const page=await response.json();
 if(!Array.isArray(page?.verses)||!page.verses.length||!page.verses.every(v=>/^\d{1,3}:\d{1,3}$/.test(v?.verse_key)&&Array.isArray(v.words)&&
    v.words.every(w=>w&&(w.page_number!=null&&+w.page_number!==n||
     (Number.isInteger(+w.line_number)&&+w.line_number>0&&+w.line_number<=15&&typeof w.code_v2==="string"&&w.code_v2&&!/[<>&]/.test(w.code_v2)))))||
    !page.verses.some(v=>v.words.some(w=>(w.page_number==null||+w.page_number===n)&&w.code_v2)))throw Error("Invalid QCF page");
 return page;
}
const store="wird-mushaf-v1";
const font=n=>"https://static.qurancdn.com/fonts/quran/hafs/v2/woff2/p"+n+".woff2";
const textUrl=n=>"/mushaf/"+n+".json";
async function page(n,cache){
 const url=window.__mushafPageUrl(n);
 if(!cache)try{cache=await caches.open(store)}catch(_){}
 try{
  const hit=await cache?.match(url);
  if(hit)return await readPage(hit,n);
 }catch(_){/* Replace unreadable entries only after a successful fetch. */}
 const response=await fetch(url,{cache:"reload"}),copy=cache&&response.clone();
 const result=await readPage(response,n);
 if(copy)try{await cache.put(url,copy)}catch(_){/* A full disk must not block reading. */}
 return result;
}
function inventory(){
 const urls=["/mushaf/meta.json"];
 for(let i=1;i<=604;i++)urls.push(window.__mushafPageUrl(i),font(i));
 for(let i=1;i<=114;i++)urls.push(textUrl(i));
 return urls;
}
async function complete(cache){
 const keys=new Set((await cache.keys()).map(r=>r.url));
 return inventory().every(path=>keys.has(new URL(path,location.origin).href));
}
async function download(signal,progress){
 const cache=await caches.open(store);
 let next=1,done=0;
 async function save(url,kind,n){
  signal.throwIfAborted();
  if(await cache.match(url))return;
  const res=await fetch(url,{signal,cache:"reload"});
  if(!res.ok||res.status===206)throw Error("Incomplete download");
  const copy=res.clone();
  if(kind==="page")await readPage(copy,n);
  else if(kind==="font"){
   const bytes=new DataView(await copy.arrayBuffer());
   if(bytes.getUint32(0)!==0x774f4632||bytes.getUint32(8)!==bytes.byteLength)throw Error("Invalid WOFF2");
  }else{
   const data=await copy.json();
   if(kind==="meta"?!Array.isArray(data?.p)||data.p.length!==114:!Array.isArray(data)||!data.length)throw Error("Invalid index");
  }
  signal.throwIfAborted();
  await cache.put(url,res);
 }
 async function worker(){
  while(next<=604){
   const n=next++;
   await save(window.__mushafPageUrl(n),"page",n);
   await save(font(n),"font",n);
   if(n<=114)await save(textUrl(n),"text",n);
   progress(++done);
  }
 }
 await save("/mushaf/meta.json","meta");
 await Promise.all(Array.from({length:4},worker));
 if(!await complete(cache))throw Error("Incomplete inventory");
}
window.__wMushafFiles={font,readPage,page,complete,download,open:()=>caches.open(store)};
async function cachedJson(url){
 try{var c=await caches.open(store),hit=await c.match(url);if(hit)return await hit.json()}catch(e){}
 return J(url);
}
window.__mushafText=function(n){return cachedJson(textUrl(n))};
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

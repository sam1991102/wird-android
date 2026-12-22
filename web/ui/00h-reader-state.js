/* Keep existing browser storage and backups compatible with the Android reader store. */
(function(){
var keys={page:"wird-mushaf-page",sura:"wird-mushaf-sura",readAt:"wird-mushaf-at",night:"wird-mp-night"};
function local(){
 var state={page:0,sura:"",readAt:0,night:null};
 try{
  var page=Number(localStorage.getItem(keys.page));
  if(Number.isInteger(page)&&page>=1&&page<=604){
   state.page=page;
   state.sura=localStorage.getItem(keys.sura)||"";
   state.readAt=Number(localStorage.getItem(keys.readAt))||0;
  }
  var night=localStorage.getItem(keys.night);
  state.night=night==="1"?true:night==="0"?false:null;
 }catch(e){}
 return state;
}
function mirror(state){
 var values={page:state.page||null,sura:state.sura||null,readAt:state.readAt||null,
  night:state.night==null?null:state.night?"1":"0"};
 try{
  Object.keys(keys).forEach(function(key){
   var value=values[key],name=keys[key];
   if(value==null){if(localStorage.getItem(name)!=null)localStorage.removeItem(name)}
   else if(localStorage.getItem(name)!==String(value))localStorage.setItem(name,String(value));
  });
 }catch(e){}
}
function request(state,params,chunk){
 // This synchronous request is intercepted on-device by Android and never goes online.
 var url=new URL("/__wird_reader_state",location.origin);
 if(state)url.searchParams.set("state",JSON.stringify(state));
 if(params)Object.keys(params).forEach(function(key){url.searchParams.set(key,params[key])});
 var xhr=new XMLHttpRequest();
 xhr.open("POST",url.href,false);
 xhr.setRequestHeader("X-Wird-Reader-State","1");
 if(chunk!=null)xhr.setRequestHeader("X-Wird-Bookmark-Chunk",chunk);
 xhr.send();
 if(xhr.status!==200)throw Error("Reader state unavailable");
 return JSON.parse(xhr.responseText);
}
var nativeReady=false,prayerKey="wird-prayer",bookmarkKey="wird-bm";
var pendingPrayer="wird-prayer-pending";
function nativePrayer(state){
 if(request(null,{collection:"prayer",state:JSON.stringify(state)})!==true)throw Error("Prayer write failed");
}
function updateNative(values){
 if("state" in values)request(values.state);
 if("prayer" in values)nativePrayer(values.prayer);
 if("bookmarks" in values)sendBookmarks(values.bookmarks);
 for(const k of Object.keys(values)){
  const actual=k==="state"?request():request(null,{collection:k});
  if(JSON.stringify(actual)!==JSON.stringify(values[k]))throw Error("Native verification failed");
 }
}
function recover(){
 var journal=window.__wRestoreJournal,raw=localStorage.getItem(journal.key);
 if(!raw)return;
 var pending=JSON.parse(raw);
 if(!pending.localDone){
  journal.undo(pending.previous);
  if(pending.native){
   // A failed bridge retry must not undo edits made after the local rollback.
   pending.localDone=true;
   localStorage.setItem(journal.key,JSON.stringify(pending));
  }
 }else if(pending.native){
  const changed=k=>k in pending.previous&&localStorage.getItem(k)!==pending.previous[k];
  if("state" in pending.native){
   const current=local();
   if(Object.values(keys).some(changed)||current.readAt>pending.native.state.readAt)pending.native.state=current;
  }
  if("prayer" in pending.native&&changed(prayerKey))pending.native.prayer=JSON.parse(localStorage.getItem(prayerKey));
  if("bookmarks" in pending.native&&changed(bookmarkKey)){
   const list=localBookmarks();
   if(!list)throw Error("Unreadable bookmarks during recovery");
   pending.native.bookmarks=list;
  }
 }
 if(pending.native){
  if(!window.__WIRD_NATIVE)throw Error("Native recovery unavailable");
  updateNative(pending.native);
 }
 localStorage.removeItem(journal.key);
}
var recoveryBlocked=false;
try{recover()}catch(e){recoveryBlocked=true;console.warn("Backup recovery incomplete",e)}

function persist(state){
 if(nativeReady)try{request(state)}catch(e){console.warn("Android reader state could not be written",e)}
 mirror(state);
}
if(window.__WIRD_NATIVE&&!recoveryBlocked)try{
 var stored=request(),legacy=local();
 nativeReady=true;
 if(stored&&legacy.readAt>stored.readAt){
  if(stored.night!=null)legacy.night=stored.night;
  persist(legacy);
 }else if(stored)mirror(stored);
 else if(legacy.page||legacy.night!=null)persist(legacy);
}catch(e){window.__wReport("reader state",e)}
// A failed Android write must not replace a newer local city on restart.
function savePrayer(state){
 var text=JSON.stringify(state);
 try{
  const mark=window.__WIRD_NATIVE&&!localStorage.getItem(pendingPrayer);
  if(mark)localStorage.setItem(pendingPrayer,"1");
  try{localStorage.setItem(prayerKey,text)}
  catch(error){if(mark)localStorage.removeItem(pendingPrayer);throw error}
  if(nativeReady){nativePrayer(state);localStorage.removeItem(pendingPrayer)}
  return true;
 }catch(e){console.warn("Prayer settings not fully synchronized",e);return false}
}
if(nativeReady)try{
 var existingPrayer=localStorage.getItem(prayerKey);
 var storedPrayer=request(null,{collection:"prayer"});
 if(existingPrayer&&(!storedPrayer||localStorage.getItem(pendingPrayer))){
  savePrayer(JSON.parse(existingPrayer));
 }else if(storedPrayer){
  P=storedPrayer;
  localStorage.setItem(prayerKey,JSON.stringify(P));
  renderPrayer();
 }
}catch(e){console.warn("Prayer settings unavailable",e)}
var nativeBookmarks=false,nativePartial=null;
// Decode a copy only. Reading a legacy collection must not migrate it in place.
function bookmarkNumber(value){
 if(typeof value!=="string")return value;
 const digits=value.trim().replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)&15));
 return /^[0-9]+$/.test(digits)?Number(digits):NaN;
}
function decodeBookmarks(list){
 const items=[];
 if(!Array.isArray(list))return {items,partial:true};
 for(const row of list){
  if(!row||typeof row!=="object"||Array.isArray(row))continue;
  const s=bookmarkNumber(row.s),a=bookmarkNumber(row.a);
  if(!Number.isInteger(s)||s<1||s>114||!Number.isInteger(a)||a<1||a>286)continue;
  if(["t","n","note"].some(k=>row[k]!=null&&typeof row[k]!=="string"))continue;
  const item={...row,s,a};
  // An explicitly cleared note must not reappear from its legacy alias.
  if(item.n==null&&item.note!=null)item.n=item.note;
  items.push(item);
 }
 return {items,partial:items.length!==list.length};
}
function completeBookmarks(list){
 const decoded=decodeBookmarks(list);
 if(decoded.partial)throw Error("Unreadable bookmarks");
 return decoded.items;
}
function localCollection(){
 try{
  const raw=localStorage.getItem(bookmarkKey);
  return decodeBookmarks(raw===null?[]:JSON.parse(raw));
 }catch(e){return {items:[],partial:true}}
}
function localBookmarks(){
 const decoded=localCollection();
 return decoded.partial?null:decoded.items;
}
function visibleCollection(){
 if(nativePartial)return nativePartial;
 if(nativeBookmarks)return {items:bookmarks,partial:false};
 return localCollection();
}
var bookmarks=localBookmarks()||[];
function sendBookmarks(list){
 var encoded=encodeURIComponent(JSON.stringify(list)),size=12000,parts=Math.ceil(encoded.length/size);
 var id=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
 for(var part=0;part<parts;part++){
  if(request(null,{collection:"bookmarks",write:id,part:part,parts:parts},
   encoded.slice(part*size,(part+1)*size))!==true)throw Error("Bookmark write failed");
 }
}
// A mirror is enough for reading during a bridge outage, never proof that
// it is safe to replace the entire Android collection. Retry on demand.
function readNativeBookmarks(){
 const saved=request(null,{collection:"bookmarks"});
 return saved===null?null:completeBookmarks(saved);
}
function requireBookmarkBase(){
 if(recoveryBlocked||localStorage.getItem(window.__wRestoreJournal.key))throw Error("Recovery pending");
 if(!window.__WIRD_NATIVE||!nativeBookmarks){
  const mirror=localBookmarks();
  if(nativePartial||!mirror)throw Error("Unreadable bookmarks");
  if(!window.__WIRD_NATIVE)return;
  const saved=readNativeBookmarks();
  // Compare against the collection used to build the edit, before applying it.
  // Never replace a newer native note (or an explicit empty list) with a stale mirror.
  const expected=JSON.stringify(mirror);
  if(JSON.stringify(bookmarks)!==expected||saved!==null&&JSON.stringify(saved)!==expected)throw Error("Bookmark conflict");
  nativeBookmarks=true;
 }
}
function writeBookmarks(list){
 try{
  list=completeBookmarks(list);
  requireBookmarkBase();
  const text=JSON.stringify(list);
  if(nativeBookmarks)sendBookmarks(list);
  try{
   if(localStorage.getItem(bookmarkKey)!==text)localStorage.setItem(bookmarkKey,text);
  }catch(e){if(!nativeBookmarks)throw e}
  if(nativeBookmarks)bookmarks=JSON.parse(text);
  return true;
 }catch(e){return false}
}
if(nativeReady)try{
 const saved=request(null,{collection:"bookmarks"});
 const mirror=localCollection();
 if(saved!==null){
  const decoded=decodeBookmarks(saved);
  if(decoded.partial||mirror.partial){
   // Do not replace an unrecognised local or native record with the readable subset.
   nativePartial={items:decoded.items.length?decoded.items:mirror.items,partial:true};
  }else{
   nativeBookmarks=true;
   bookmarks=decoded.items;
   if(JSON.stringify(mirror.items)!==JSON.stringify(bookmarks)){
    try{localStorage.setItem(bookmarkKey,JSON.stringify(saved))}catch(e){}
   }
  }
 }else if(!mirror.partial){
  if(bookmarks.length)sendBookmarks(bookmarks);
  nativeBookmarks=true;
 }
}catch(e){window.__wReport("bookmarks",e)}
window.__wReaderState={
 savePrayer:savePrayer,
 savePage:function(page,sura){
  var state=local();state.page=page;state.sura=sura;state.readAt=Date.now();persist(state);
 },
 saveNight:function(on){var state=local();state.night=on;persist(state);dispatchEvent(new CustomEvent("wird-reader-night",{detail:on}))},
 requireBookmarkBase:requireBookmarkBase,
 nativeBookmarksReady:function(){return nativeBookmarks},
 completeBookmarks:completeBookmarks,
 bookmarksPartial:function(){return visibleCollection().partial},
 getBookmarks:function(){return visibleCollection().items.map(item=>({...item}))},
 saveBookmarks:writeBookmarks,
 restore:function(values){
  const journal=window.__wRestoreJournal;
  if(recoveryBlocked||localStorage.getItem(journal.key))throw Error("Recovery pending");
  // Old exports can contain a page only. Keep its missing metadata inside
  // the same rollback transaction, never inherit a different page’s title/time.
  values={...values};
  if(!(keys.page in values)){
   delete values[keys.sura];delete values[keys.readAt];
  }else if(values[keys.page]!==localStorage.getItem(keys.page)){
   for(const key of [keys.sura,keys.readAt])if(!(key in values))values[key]=null;
  }
  const previous={},native=window.__WIRD_NATIVE?{}:null;
  if(native){
   if(!nativeReady||!nativeBookmarks)throw Error("Native storage unavailable");
   if(Object.values(keys).some(k=>k in values))native.state=request()||local();
   if(prayerKey in values){
    native.prayer=request(null,{collection:"prayer"});
    values[pendingPrayer]=null;
   }
   if(bookmarkKey in values){
    const original=request(null,{collection:"bookmarks"});
    const current=original===null?null:completeBookmarks(original);
    if(current!==null&&JSON.stringify(current)!==JSON.stringify(bookmarks))throw Error("Bookmark conflict");
    native.bookmarks=original||bookmarks;
   }
  }
  for(const k of Object.keys(values))previous[k]=localStorage.getItem(k);
  // Reserve rollback space before modifying a single preference.
  const raw=JSON.stringify({previous,native,localDone:false});
  localStorage.setItem(journal.key,raw);
  if(localStorage.getItem(journal.key)!==raw)throw Error("Journal unavailable");
  try{
   for(const [k,v] of Object.entries(values)){
    if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
    if(localStorage.getItem(k)!==v)throw Error("Storage verification failed");
   }
   if(native){
    const next={};
    if("state" in native)next.state=local();
    if("prayer" in native)next.prayer=JSON.parse(values[prayerKey]);
    if("bookmarks" in native)next.bookmarks=JSON.parse(values[bookmarkKey]);
    updateNative(next);
   }
   localStorage.removeItem(journal.key);
   if(bookmarkKey in values)bookmarks=JSON.parse(values[bookmarkKey]);
  }catch(error){
   try{recover()}catch(failure){recoveryBlocked=true;console.warn("Retry recovery at launch",failure)}
   throw error;
  }
 }

};
})();

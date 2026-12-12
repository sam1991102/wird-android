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
var nativeReady=false;
function persist(state){
 if(nativeReady)try{request(state)}catch(e){console.warn("Android reader state could not be written",e)}
 mirror(state);
}
if(window.__WIRD_NATIVE)try{
 var stored=request(),legacy=local();
 nativeReady=true;
 if(stored&&legacy.readAt>stored.readAt){
  if(stored.night!=null)legacy.night=stored.night;
  persist(legacy);
 }else if(stored)mirror(stored);
 else if(legacy.page||legacy.night!=null)persist(legacy);
}catch(e){}
var prayerKey="wird-prayer";
function savePrayer(state){
 if(nativeReady)try{
  return request(null,{collection:"prayer",state:JSON.stringify(state)})===true;
 }catch(e){console.warn("Android prayer settings could not be written",e);return false}
 return true;
}
if(nativeReady)try{
 var storedPrayer=request(null,{collection:"prayer"});
 if(storedPrayer){
  P=storedPrayer;
  localStorage.setItem(prayerKey,JSON.stringify(P));
  renderPrayer();
 }else{
  var existingPrayer=localStorage.getItem(prayerKey);
  if(existingPrayer)savePrayer(JSON.parse(existingPrayer));
 }
}catch(e){}
var bookmarkKey="wird-bm",nativeBookmarks=false;
function localBookmarks(){
 try{
  var list=JSON.parse(localStorage.getItem(bookmarkKey));
  return Array.isArray(list)?list:null;
 }catch(e){return null}
}
var bookmarks=localBookmarks()||[];
function writeBookmarks(list){
 var text=JSON.stringify(list);
 if(nativeBookmarks){
  var encoded=encodeURIComponent(text),size=12000,parts=Math.ceil(encoded.length/size);
  var id=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
  try{
   for(var part=0;part<parts;part++){
    if(request(null,{collection:"bookmarks",write:id,part:part,parts:parts},
     encoded.slice(part*size,(part+1)*size))!==true)return false;
   }
  }catch(e){console.warn("Android Quran bookmarks could not be written",e);return false}
 }
 try{if(localStorage.getItem(bookmarkKey)!==text)localStorage.setItem(bookmarkKey,text)}
 catch(e){if(!nativeBookmarks)return false}
 bookmarks=list;
 return true;
}
if(nativeReady)try{
 var saved=request(null,{collection:"bookmarks"});
 nativeBookmarks=saved===null||Array.isArray(saved);
 if(Array.isArray(saved)){
  bookmarks=saved;
  try{localStorage.setItem(bookmarkKey,JSON.stringify(saved))}catch(e){}
 }else if(nativeBookmarks&&bookmarks.length)writeBookmarks(bookmarks);
}catch(e){}
window.__wReaderState={
 savePrayer:savePrayer,
 savePage:function(page,sura){
  var state=local();state.page=page;state.sura=sura;state.readAt=Date.now();persist(state);
 },
 saveNight:function(on){var state=local();state.night=on;persist(state);dispatchEvent(new CustomEvent("wird-reader-night",{detail:on}))},
 getBookmarks:function(){return (nativeBookmarks?bookmarks:localBookmarks()||[]).map(function(item){return Object.assign({},item)})},
 saveBookmarks:writeBookmarks,
 syncBackup:function(){var state=local();if(window.__WIRD_NATIVE&&(!nativeReady||!nativeBookmarks))throw Error("Native reader storage unavailable");if(nativeReady){request(state);if(!savePrayer(JSON.parse(localStorage.getItem(prayerKey)||"null")))throw Error("Prayer settings restore failed")}if(!writeBookmarks(localBookmarks()||[]))throw Error("Bookmark restore failed");mirror(state)}
};
})();

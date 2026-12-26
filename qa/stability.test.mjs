import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=name=>readFileSync(new URL('../web/'+name,import.meta.url),'utf8');
function context(extra={}){
 const c=vm.createContext({URL,Response,location:{origin:'https://example.org'},...extra});
 c.window=c;return c;
}
function storage(){
 const keys=[],messages=[],pages=[];
 const cache={keys:async()=>keys};
 const c=context({navigator:{},caches:{has:async()=>true,open:async()=>cache},__mushafDl:{state:{on:false,n:0},refresh(){}},
 __wConfirm:async()=>true,toast:m=>messages.push(m),__wPage(o){
 const pg={el:{isConnected:true},close(){this.el.isConnected=false;o.onClose?.()},body:{addEventListener(_,fn){this.click=fn}}};
 pages.push(pg);return pg}});
 const dom=source('ui/00b-dom.js').replaceAll('\r','');
 vm.runInContext(dom.slice(dom.indexOf('var secs=[]'),dom.indexOf('/* __wEvery(')).replace('schedule();\ndocument.addEventListener','document.addEventListener'),Object.assign(c,{document:{hidden:true,addEventListener(){}},clearTimeout}));
 vm.runInContext(source('ui/00d-qlocal.js'),c);
 vm.runInContext(source('ui/core/44-storage.js'),c);
 return {c,keys,messages};
}
test('storage checks text, index, fonts and pages together',async()=>{
 const {c,keys}=storage();
 for(let n=1;n<=604;n++)keys.push({url:c.__mushafPageUrl(n)},{url:c.__wMushafFiles.font(n)});
 const html=async()=>{const pg=c.__openStorage();await new Promise(r=>setImmediate(r));return pg.body.innerHTML};
 assert.doesNotMatch(await html(),/data-s="dl" disabled/);
 for(let n=1;n<=114;n++)keys.push({url:c.location.origin+'/mushaf/'+n+'.json'});
 keys.push({url:c.location.origin+'/mushaf/meta.json'});
 assert.match(await html(),/data-s="dl" disabled/);
});
test('portable playback positions merge without overwriting this device',()=>{
 const local={},c=context({localStorage:{getItem:k=>local[k]??null}});
 const s=source('ui/core/27-after-prayer.js');
 vm.runInContext(s.slice(s.indexOf('const records ='),s.indexOf('function snapshot()')),c);
 const data={'wird-kids-vid':'{"adam":30,"nooh":42}','wird-radio-last':'makkah'};
 assert.deepEqual({...c.checked(data)},data);
 assert.throws(()=>c.checked({'wird-kids-vid':'{"adam":-2}'}));
 local['wird-kids-vid']='{"adam":75}';local['wird-radio-last']='cairo';
 const merged=c.mergeSaved(c.checked(data));
 assert.deepEqual(JSON.parse(merged['wird-kids-vid']),{adam:75,nooh:42});
 assert.ok(!('wird-radio-last' in merged));
});
test('closing storage releases all subscriptions, including detached pages',()=>{
 const {c}=storage(),before=c.secs.length;
 for(let i=0;i<100;i++)c.__openStorage().close();
 assert.equal(c.secs.length,before);
 c.__openStorage().el.isConnected=false;c.document.hidden=false;c.sec();
 assert.equal(c.secs.length,before);
});
test('clear reports only a verified deletion as successful',async()=>{
 const {c,messages}=storage(),pg=c.__openStorage();
 const clear=()=>pg.body.click({target:{closest:()=>({dataset:{s:'clear',c:'wird-tafsir-v1'}})}});
 for(const del of [async()=>{throw Error()},async()=>false,async()=>true]){
  c.caches.delete=del;await clear();assert.match(messages.pop(),/تعذّر/);
 }
 c.caches.has=async()=>false;await clear();assert.match(messages.pop(),/✓/);
});
test('tafsir survives HTTP errors, offline, unavailable storage and quota exhaustion',async()=>{
 const url='https://api.quran.com/api/v4/tafsirs/16/by_ayah/1:1';
 const cache={match:async()=>new Response('saved'),put:async()=>{throw Error('quota')}};
 let net=async()=>new Response('',{status:503});
 const c=context({Headers,setTimeout,clearTimeout,caches:{open:async()=>cache},fetch:()=>net()});
 vm.runInContext(source('ui/core/00-boot.js').split('})();')[0]+'})();',c);
 const read=async()=>await (await c.fetch(url)).text();
 assert.equal(await read(),'saved');
 net=async()=>{throw Error('offline')};assert.equal(await read(),'saved');
 net=async()=>new Response('live');assert.equal(await read(),'live');
 c.caches.open=async()=>{throw Error('denied')};assert.equal(await read(),'live');
});
test('both radio surfaces use the same rounding and an expired timer stops once',()=>{
 const s=source('ui/10-radio.js');
 assert.equal(s.match(/AR\(minutesLeft\(\)\)/g).length,2);
 let now=0,stops=0;
 const c=context({Date:{now:()=>now},sleepAt:0,sleepT:null,A:null,render(){},toastx(){},setTimeout:()=>1,clearTimeout(){},stop(){stops++;c.setSleep(0)}});
 vm.runInContext(s.slice(s.indexOf(' function minutesLeft()'),s.indexOf(' var AR = __ar;',s.indexOf(' function minutesLeft()'))),c);
 c.setSleep(2);now=59000;assert.equal(c.minutesLeft(),2);
 now=60000;assert.equal(c.minutesLeft(),1);
 now=130000;c.expireSleep();c.expireSleep();assert.equal(stops,1);
 c.setSleep(1);c.setSleep(0);now+=70000;c.expireSleep();assert.equal(stops,1);
});

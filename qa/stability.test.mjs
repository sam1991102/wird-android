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
 const dom=source('ui/00b-dom.js');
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

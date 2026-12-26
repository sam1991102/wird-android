import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
const source=name=>readFileSync(new URL('../web/'+name,import.meta.url),'utf8');
const origin='https://wird-azkar.pages.dev';

function media(){
 const calls=[];
 let emit;
 const bridge={addListener(_,handler){emit=handler}};
 for(const op of ['pause','resume','play','stop','seek'])bridge[op]=async data=>{calls.push({op,...data})};
 const window={__WIRD_NATIVE:true,Capacitor:{Plugins:{WirdMedia:bridge}}};
 runInNewContext(source('ui/00a-report.js')+source('ui/00c-bg-audio.js'),{window,console,Capacitor:window.Capacitor,navigator:{},document:{title:'Wird'},setTimeout:()=>1,clearTimeout(){}});
 return {calls,emit:event=>emit(event),audio:()=>new window.__BgAudio(),stop:window.__bgAudioStop};
}
test('audio ownership ignores stale errors, seeks and queued starts',async()=>{
 const m=media(),a=m.audio(),b=m.audio();
 a.src='one';await a.play();
 const owner=m.calls[0].owner;
 a.src='two';await a.play();
 m.emit({owner,type:'error'});
 b.src='radio';await b.play();
 a.pause();a.currentTime=10;
 m.emit({owner:m.calls[1].owner,type:'ended'});
 assert.deepEqual(m.calls.map(c=>c.op),['play','play','play']);
 assert.equal(b.paused,false);
 b.pause();await b.play();
 assert.deepEqual(m.calls.slice(-2).map(c=>c.op),['pause','resume']);
 b.src='queued';const pending=b.play();m.stop();await pending;
 assert.equal(m.calls.at(-1).op,'stop');
 assert.equal(b.paused,true);
});

function service({fetch,store}){
 const handlers={};
 const self={addEventListener:(type,fn)=>handlers[type]=fn};
 runInNewContext(source('site/sw.js'),{self,location:{origin},URL,Response,fetch,caches:{open:store},setTimeout,clearTimeout});
 return (path,options={})=>{
  let answer;
  const tasks=[];
  const request={url:new URL(path,origin).href,headers:new Headers(),method:'GET',...options};
  handlers.fetch({request,respondWith:p=>answer=p,waitUntil:p=>tasks.push(p)});
  return answer&&Promise.all([answer,...tasks]).then(([response])=>response);
 };
}
test('intercepts public assets only and handles cache storage failure',async()=>{
 const run=service({store:async()=>{throw Error('blocked')},fetch:async()=>new Response('online')});
 for(const path of ['https://api.quran.com/api/v4/verses/by_key/2:2','https://api.quran.com/api/v4/tafsirs/16/by_ayah/2:2','/api/me.json','/__wird_reader_state','/admin.json','/asset.json?token=secret','/account'])assert.equal(run(path),undefined);
 for(const headers of [{authorization:'Bearer example'},{range:'bytes=0-9'}])assert.equal(run('/test.js',{headers:new Headers(headers)}),undefined);
 assert.equal(await (await run('/app.js?v=1')).text(),'online');
});
test('offline navigation and 503 responses use only the active shell',async()=>{
 const writes=[];
 const run=service({store:async()=>({match:async k=>new Response(k==='/'?'shell':'asset'),put:async k=>writes.push(k)}),
  fetch:async r=>{if(r.url.includes('offline'))throw Error();if(r.url.includes('private'))return new Response('live',{headers:{'cache-control':'private'}});return new Response('',{status:503})}});
 for(const path of ['/offline','/prayer'])assert.equal(await (await run(path,{mode:'navigate'})).text(),'shell');
 assert.equal(await (await run('/test.json')).text(),'asset');
 assert.equal(await (await run('/private.json')).text(),'live');
 assert.deepEqual(writes,[]);
});

test('download resumes missing entries, rejects partial caches and honours cancellation',async()=>{
 const window={},keys=new Set(),requests=[];
 const url=path=>new URL(path,origin).href;
 const cache={keys:async()=>[...keys].map(url=>({url})),match:async path=>keys.has(url(path)),put:async path=>keys.add(url(path))};
 const fetch=async path=>{requests.push(path);return Response.json(['sample'])};
 runInNewContext(source('ui/00d-qlocal.js'),{window,URL,location:{origin},caches:{open:async()=>cache},fetch});
 const files=window.__wMushafFiles;
 for(let n=1;n<=604;n++){keys.add(window.__mushafPageUrl(n));keys.add(files.font(n))}
 keys.add(url('/mushaf/meta.json'));
 for(let n=1;n<=113;n++)keys.add(url('/mushaf/'+n+'.json'));
 keys.add(url('/other'));
 assert.equal(await files.complete(cache),false);
 const aborted=new AbortController();aborted.abort();
 await assert.rejects(files.download(aborted.signal,()=>{}));
 await files.download(new AbortController().signal,()=>{});
 assert.deepEqual(requests,['/mushaf/114.json']);
 assert.equal(await files.complete(cache),true);
});

test('handled failures are recorded once, sync or async, and never thrown',async()=>{
 const window={},warned=[];
 runInNewContext(source('ui/00a-report.js'),{window,console:{warn:(...parts)=>warned.push(parts.join(' '))}});
 assert.equal(await window.__wTry('ok',async()=>7),7);
 await window.__wTry('sync',()=>{throw Error('boom')});
 await window.__wTry('async',async()=>{throw Error('offline')});
 await window.__wTry('async',async()=>{throw Error('offline')});
 assert.deepEqual([...window.__wirdWarnings],['sync: boom','async: offline']);
 assert.equal(warned.length,3);
 for(let i=0;i<40;i++)window.__wReport('many',i);
 assert.equal(window.__wirdWarnings.length,30);
});

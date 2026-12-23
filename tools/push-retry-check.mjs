import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { runInNewContext } from 'node:vm';

const worker=readFileSync(new URL('../worker/routes.js',import.meta.url),'utf8').replace(/^export default\b/m,'globalThis.worker = ');
const workerScript=worker+'\nencryptPush=async (_sub,body)=>body;vapidAuth=async ()=>"test";';
const minute=60000;
let now=Date.parse('2026-12-01T12:00:00Z');
class Clock extends Date { static now(){return now} }

const sql=new DatabaseSync(':memory:');
sql.exec('CREATE TABLE subs(id TEXT PRIMARY KEY,endpoint TEXT,p256dh TEXT,auth TEXT,updated INTEGER); CREATE TABLE ev(id INTEGER PRIMARY KEY AUTOINCREMENT,sid TEXT,t INTEGER,title TEXT,body TEXT,tag TEXT,url TEXT)');
const db={
  prepare(query){
    const bind=(...params)=>({
      run:()=>sql.prepare(query).run(...params),
      first:async column=>{const row=sql.prepare(query).get(...params);return column?row?.[column]:row??null},
      all:async()=>({results:sql.prepare(query).all(...params)})
    });
    return {...bind(),bind};
  },
  async batch(statements){
    // All statements execute synchronously inside this adapter, like one D1 transaction.
    sql.exec('BEGIN');
    try{
      const results=statements.map(s=>s.run());
      sql.exec('COMMIT');
      return await Promise.all(results);
    }catch(e){sql.exec('ROLLBACK');throw e}
  }
};
const responses=[],calls=[];
const context={
  TextEncoder,TextDecoder,crypto:webcrypto,btoa,atob,AbortSignal,Date:Clock,
  async fetch(url,options){
    assert(options.signal);
    const message=JSON.parse(options.body);
    assert.equal(options.headers.topic,message.deliveryId);
    assert.match(message.deliveryId,/^[A-Za-z0-9_-]{22}$/);
    calls.push({url,message});
    const next=responses.shift();
    assert.notEqual(next,undefined,'unexpected duplicate fetch');
    if(next instanceof Error)throw next;
    return {status:next};
  }
};
const run=runInNewContext(workerScript+'\nrunCron',context);
const env={DB:db,VAPID_PRIVATE_JWK:'test'};
const cron=()=>run(env);
const row=(id,t=now)=>sql.prepare('INSERT INTO ev(sid,t,title,body,tag,url) VALUES(?,?,\'Fajr\',\'test\',\'adhan-fajr\',\'/\')').run(id,t);
function sub(id,t=now){
 sql.prepare('INSERT INTO subs VALUES(?,?,\'test\',\'test\',?)').run(id,'https://push.example/'+id,now);
 row(id,t);
}
const pending=id=>sql.prepare('SELECT count(*) n FROM ev WHERE sid=?').get(id).n;
const ledger=id=>sql.prepare('SELECT attempts,finished FROM push_delivery WHERE sid=?').get(id);

sub('retry');
responses.push(new DOMException('timed out','TimeoutError'),429,201);
await cron();assert.equal(pending('retry'),1);assert.equal(ledger('retry').attempts,1);
await cron();assert.equal(calls.length,1);
now+=minute;
await cron();assert.equal(pending('retry'),1);assert.equal(ledger('retry').attempts,2);
// Sync can recreate the same notification under a different row ID during backoff.
const originallyScheduled=calls[0].message.t;
sql.prepare('DELETE FROM ev WHERE sid=?').run('retry');
row('retry',originallyScheduled);
now+=2*minute;
await Promise.all([cron(),cron()]);
assert.equal(pending('retry'),0);
assert.equal(ledger('retry').finished,1);
assert.equal(new Set(calls.map(c=>c.message.deliveryId)).size,1);
row('retry',originallyScheduled);
await cron();assert.equal(pending('retry'),0);assert.equal(calls.length,3);

sub('exhausted');
responses.push(503,new TypeError('network unavailable'),502);
await cron();assert.equal(pending('exhausted'),1);
now+=minute;await cron();assert.equal(pending('exhausted'),1);
now+=2*minute;await cron();assert.equal(pending('exhausted'),0);assert.equal(ledger('exhausted').attempts,3);

for(const status of [404,410]){
 const id='gone-'+status;
 sub(id);row(id,now+minute);
 responses.push(status);
 await cron();
 assert.equal(pending(id),0);
 assert.equal(sql.prepare('SELECT count(*) n FROM subs WHERE id=?').get(id).n,0);
}
sub('non-retryable');
responses.push(403);
await cron();await cron();assert.equal(pending('non-retryable'),1);
sub('stale',now-15*minute-1);
await cron();assert.equal(pending('stale'),0);
now+=15*minute+1;
await cron();assert.equal(pending('non-retryable'),0);
assert.equal(responses.length,0);

const sw=readFileSync(new URL('../web/site/sw.js',import.meta.url),'utf8');
const receipts=new Map(),shown=[];
const cache={
 match:async key=>receipts.get(String(key))?.clone(),
 put:async (key,value)=>{receipts.set(String(key),value)},
 keys:async()=>[...receipts.keys()],
 delete:async key=>receipts.delete(String(key))
};
function receiver(){
 const events=new Map();
 runInNewContext(sw,{URL,Response,Date:Clock,caches:{open:async()=>cache},self:{
  location:{origin:'https://wird.example'},addEventListener:(event,fn)=>events.set(event,fn),
  registration:{showNotification:async (...args)=>{shown.push(args)}}
 }});
 return message=>new Promise(resolve=>{
  events.get('push')({data:{json:()=>message},waitUntil:promise=>resolve(promise)});
 });
}
const receive=receiver(),message={...calls[0].message,body:'٤:٥٤ ص • نيويورك\nالصلاة خير من النوم'};
await Promise.all([receive(message),receive(message)]);
await receiver()(message);
assert.equal(shown.length,1);
assert.equal(shown[0][1].body,'٤:٥٤ ص • نيويورك');
// The snooze answers 201 only when it is stored, and a schedule sync must not erase it.
{
 const api=runInNewContext(workerScript+'\n({adminRoutes,pushApi})',{...context,URL,Request,Response,Headers});
 const post=(path,body)=>new Request('https://wird.example'+path,{method:'POST',headers:{origin:'https://wird.example','content-type':'application/json','cf-connecting-ip':String(Math.random())},body:typeof body==='string'?body:JSON.stringify(body)});
 const snooze=async(body,database=db)=>(await api.adminRoutes(post('/api/alarm/snooze',body),{DB:database})).status;
 const endpoint='https://fcm.googleapis.com/fcm/send/sleeper';
 sql.exec('ALTER TABLE subs ADD COLUMN created INTEGER');
 const sync=async(...tags)=>{
  const r=post('/api/push/sync',{sub:{endpoint,keys:{p256dh:'A'.repeat(87),auth:'A'.repeat(22)}},events:tags.map(tag=>({t:now+3600000,title:'x',tag,url:'/'}))});
  assert.equal((await api.pushApi(r,{DB:db},new URL(r.url))).status,200);
 };
 await sync('alarm-fajr');
 const kept=()=>sql.prepare("SELECT count(*) n FROM ev WHERE tag LIKE 'alarm-snz-%'").get().n;
 assert.equal(await snooze({endpoint:'native://wird',min:10}),404);
 assert.equal(await snooze('not json'),400);
 assert.equal(await snooze({endpoint},{prepare(){throw Error('D1 down')}}),503);
 assert.equal(kept(),0);
 for(let i=0;i<3;i++)assert.equal(await snooze({endpoint,min:10}),201);
 assert.equal(await snooze({endpoint,min:10}),409);
 assert.equal(kept(),3);
 await sync('alarm-fajr','adhan-fajr');
 assert.equal(kept(),3,'a schedule sync erased a pending snooze');
 assert.equal(sql.prepare("SELECT count(*) n FROM ev WHERE tag='alarm-fajr'").get().n,1,'the old schedule must still be replaced');
 await sync('adhan-fajr');
 assert.equal(kept(),0,'turning the alarm off must cancel its snooze');
}
// A failed snooze from the notification must tell the user, then store itself when the network returns.
for(const [status,notices] of [[201,0],[404,1],[503,1],[0,1]]){
 const events=new Map(),notes=[],stored=new Map(),syncs=[],sent=[];let done,online=status;
 const box={match:async key=>stored.get(key)?.clone(),put:async(key,value)=>{stored.set(key,value)},delete:async key=>stored.delete(key)};
 runInNewContext(sw,{URL,Response,Date:Clock,AbortSignal,caches:{open:async()=>box},fetch:async(_url,o)=>{if(!online)throw Error('offline');sent.push(JSON.parse(o.body).min);return {status:online}},self:{
  location:{origin:'https://wird.example'},addEventListener:(event,fn)=>events.set(event,fn),
  registration:{pushManager:{getSubscription:async()=>({endpoint:'x'})},sync:{register:async tag=>{syncs.push(tag)}},showNotification:async(...args)=>{notes.push(args)}}
 }});
 const fire=async(name,event)=>{events.get(name)({...event,waitUntil:promise=>{done=promise}});await done};
 await fire('notificationclick',{action:'snooze',notification:{close(){}}});
 assert.equal(notes.length,notices,'snooze status '+status);
 assert.equal(syncs.length,notices);
 if(status===0){
  await assert.rejects(fire('sync',{tag:'wird-snooze'}),'a failed retry must stay queued');
  online=201;now+=4*minute;
  await fire('sync',{tag:'wird-snooze'});
  assert.deepEqual(sent,[6],'the retry must keep the original ring time');
  await fire('sync',{tag:'wird-snooze'});
  assert.equal(sent.length,1);
 }
}
console.log('Web Push: D1-style retry, expiry, concurrent claim, subscription cleanup and client dedup checks passed');

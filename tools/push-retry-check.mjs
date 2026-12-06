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
      first:async()=>sql.prepare(query).get(...params),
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
console.log('Web Push: D1-style retry, expiry, concurrent claim, subscription cleanup and client dedup checks passed');

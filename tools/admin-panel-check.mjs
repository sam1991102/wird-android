import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=readFileSync(new URL('../worker/routes.js',import.meta.url),'utf8')
  .replace(/^export default\b/m,'globalThis.worker = ');
const {adminRoutes,kdf}=runInNewContext(source+'\n({adminRoutes,kdf:__kdf})',{
  crypto:webcrypto,TextEncoder,TextDecoder,URL,Response,Request,btoa
});
const password='a local fixture password',salt='fixture';
const hash='p2:'+salt+':'+await kdf(salt,password);
let writes=0;
const DB={
  prepare(query){
    return {first:async()=>({v:hash}),bind:()=>({query})};
  },
  async batch(){writes++}
};
const req=(path,options)=>new Request('https://wird.example'+path,options);
const page=await adminRoutes(req('/wird-admin'),{DB});
assert.equal(page.status,200);
const policy=page.headers.get('content-security-policy');
const html=await page.text();
assert(policy.includes("default-src 'none'"));
assert(policy.includes("frame-ancestors 'none'"));
assert(policy.includes("style-src-attr 'none'"));
assert(policy.includes("connect-src 'self'"));
assert(!policy.includes("'unsafe-inline'"));
for(const tag of ['script','style']){
 const body=html.split('<'+tag+'>')[1].split('</'+tag+'>')[0];
 const hash=createHash('sha256').update(body).digest('base64');
 assert(policy.includes(tag+"-src 'sha256-"+hash+"'"));
}

assert.equal((await adminRoutes(req('/api/admin/check',{method:'POST',headers:{'x-admin':password}}),{DB})).status,200);
assert.equal((await adminRoutes(req('/api/admin/delete',{method:'POST',body:'{"id":1}'}),{DB})).status,401);
assert.equal(writes,0);
assert.equal((await adminRoutes(req('/api/admin/delete',{method:'POST',body:'{"id":1}',headers:{'x-admin':password}}),{DB})).status,200);
assert.equal(writes,1);

// Exercise the exact inline client script without real credentials or browser storage.
const elements=new Map(),requests=[],removed=[];
function element(selector){
 if(!elements.has(selector))elements.set(selector,{hidden:false,value:'',style:{}});
 return elements.get(selector);
}
const dialog=element('#adminAuth');
dialog.showModal=()=>{dialog.open=true};
dialog.addEventListener=(name,fn)=>{assert.equal(name,'close');dialog.finish=fn};
const client=html.split('<script>')[1].split('</script>')[0];
const api=runInNewContext(client+'\napi',{
 document:{querySelector:element},Response,
 sessionStorage:{removeItem:key=>removed.push(key),setItem:()=>assert.fail('password stored'),getItem:()=>assert.fail('password read from storage')},
 async fetch(path,options){
  if(path==='/api/admin/state')return Response.json({has:true});
  if(path==='/api/adhans')return Response.json([]);
  requests.push({path,password:options.headers['x-admin']});
  return new Response('{}');
 }
});
await new Promise(resolve=>setImmediate(resolve));
assert.deepEqual(removed,['wpw']);
element('#pw').value=password;
await element('#doLogin').onclick();
assert.equal(element('#pw').value,'');
const cancelled=api('/api/admin/update',{method:'POST'});
dialog.open=false;dialog.returnValue='cancel';dialog.finish();
assert.equal((await cancelled).status,400);
assert.equal(requests.length,1);
const mutation=api('/api/admin/update',{method:'POST'});
assert.equal(element('#adminPassword').value,'');
element('#adminPassword').value=password;
dialog.open=false;dialog.returnValue='confirm';dialog.finish();
assert.equal((await mutation).status,200);
assert.equal(element('#adminPassword').value,'');
assert.equal(requests.length,2);
assert.equal(requests[1].password,password);
console.log('Admin CSP hashes, per-action authentication and credential cleanup passed');

/* Private feedback uses the same per-action admin authentication. */
const { DatabaseSync }=await import('node:sqlite');
const inbox=new DatabaseSync(':memory:');
const mailDB={
  prepare(sql){
    if(sql.startsWith("SELECT v FROM cfg"))return DB.prepare(sql);
    return {sql,params:[],bind(...params){return {sql,params}}};
  },
  async batch(batch){
    return batch.map(({sql,params})=>{
      const stmt=inbox.prepare(sql);
      return sql.startsWith('SELECT')?{results:stmt.all(...params)}:{meta:stmt.run(...params)};
    });
  }
};
const post=(path,data,extra={})=>adminRoutes(req(path,{
  method:'POST',headers:{origin:'https://wird.example','Content-Type':'application/json',...extra},body:JSON.stringify(data)
}),{DB:mailDB});
const message={topic:"bug",message:"ملاحظة محلية تجريبية"};
const readMail=data=>post('/api/admin/feedback',data,{'x-admin':password});
assert.equal((await post('/api/feedback',message,{origin:'https://other.example'})).status,403);
assert.equal((await post('/api/feedback',{...message,topic:'invalid'})).status,400);
assert.equal((await post('/api/feedback',{...message,message:'x'.repeat(1501)})).status,400);
assert.equal((await post('/api/feedback',message)).status,201);
assert.equal((await post('/api/feedback',message)).status,429);
assert.equal((await post('/api/admin/feedback',{})).status,401);
const [entry]=(await (await readMail({})).json()).messages;
assert.equal(entry.message,message.message);
assert.deepEqual((await (await readMail({remove:entry.id,created:entry.created})).json()).messages,[]);
inbox.close();
console.log('Private feedback validation, submission, access and removal passed');

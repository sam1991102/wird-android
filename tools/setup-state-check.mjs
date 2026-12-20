import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=readFileSync(new URL('../web/ui/16-setup.js',import.meta.url),'utf8');
const key='wird-setup-done';
async function launch({initial={},native=true,bridge,view='home',guide=false}={}){
  const values=new Map(Object.entries(initial));
  const root={dataset:{view},classList:{contains:()=>false}};
  const dialog=new Error('Setup dialog requested');
  let onView, onClose, timer, shown=false;
  // Stop at the first DOM operation of the setup screen. No fake permission grants.
  const context={
    __WIRD_NATIVE:native, __ar:String, __wOnView:fn=>onView=fn,
    document:{readyState:'complete',documentElement:root,getElementById:id=>guide&&id==='hajj'?{}:null,addEventListener(){},createElement(){throw dialog}},
    localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)},
    Capacitor:{Plugins:{WirdAdhan:{setupState:bridge}}},
    addEventListener(name,fn){if(name==='wird-guide-closed')onClose=fn},
    clearTimeout,
    setTimeout(fn,ms){if(ms===600)timer=fn;else return setTimeout(fn,ms/200)}
  };
  context.window=context;
  runInNewContext(source,context);
  try{if(timer)await timer()}catch(e){if(e!==dialog)throw e;shown=true}
  return {shown,values,closeGuide(){guide=false;assert.throws(onClose,e=>e===dialog);assert.doesNotThrow(onClose)},home(){root.dataset.view='home';assert.throws(onView,e=>e===dialog)}};
}
const writes=[];
const existing=await launch({initial:{[key]:'1'},bridge:async x=>writes.push(x.complete)});
assert.deepEqual(writes,[true]);
assert.equal(existing.shown,false);
// Legacy profiles may lose the WebView store before a second startup.
for(const legacy of ['wird-onboarded','wird-history','wird-prayer']){
  let persisted=false;
  const bridge=async ({complete})=>{
    if(complete)persisted=true;
    return {completed:persisted};
  };
  const upgrade=await launch({initial:{[legacy]:legacy==='wird-onboarded'?'1':'{}'},bridge});
  assert.equal(upgrade.shown,false);
  assert.equal(persisted,true,legacy+' must migrate on first start');
  const cold=await launch({bridge});
  assert.equal(cold.shown,false);
  assert.equal(cold.values.get(key),'1');
}
const restored=await launch({bridge:async x=>({completed:!x.complete})});
assert.equal(restored.shown,false);
assert.equal(restored.values.get(key),'1');
assert.equal(restored.values.get('wird-onboarded'),'1');
for(const bridge of [undefined,async()=>({completed:false}),async()=>{throw Error('old APK')},()=>new Promise(()=>{})]){
  assert.equal((await launch({bridge})).shown,true);
}
const slow=await launch({bridge:()=>new Promise(resolve=>setTimeout(()=>resolve({completed:true}),15))});
assert.equal(slow.shown,false);
const fresh=await launch({view:'mushaf',bridge:async()=>({completed:false})});
assert.equal(fresh.shown,false);
fresh.home();
const pilgrimage=await launch({native:false,guide:true});
assert.equal(pilgrimage.shown,false);
pilgrimage.closeGuide();
let calls=0;
assert.equal((await launch({native:false,bridge:()=>calls++})).shown,true);
assert.equal(calls,0);
console.log('Setup state: Android restore, migration, first visit, old APK, timeout and web passed');

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const app=readFileSync(new URL('../web/site/app.js',import.meta.url),'utf8');
const library=readFileSync(new URL('../web/ui/core/25b-library-groups.js',import.meta.url),'utf8');
const slice=(source,start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
let now,prayers={};
class RiyadhClock extends Date {
 constructor(...args){super(...(args.length?args:[now]));}
 getHours(){return new Date(this.getTime()+3*3600000).getUTCHours();}
}
const context={Date:RiyadhClock,__tzF:{},P:{tz:'Asia/Kuala_Lumpur'},window:{},prayerDay:()=>({t:prayers})};
context.window=context;
const clock=slice(app,'function tzOffset(','const PNAMES=')
 +slice(app,'function __nowH(','window.__cityH=')
 +slice(app,'function timeCategory(','const slugFromPath=')
 +slice(library,'var prayerKeys=','function build(');
now=Date.UTC(2026,10,1,5);
const choose=runInNewContext('const initial=timeCategory();\n'+clock+'\n({initial,currentDhikr,timeCategory})',context);
assert.equal(choose.initial,'prayer');
for(const [hour,riyadh,category] of [[2,5,'morning'],[5,8,'prayer'],[8,11,'evening'],[10,13,'evening'],[16,19,'sleep'],[19,22,'morning']]){
 now=Date.UTC(2026,10,1,hour);
 assert.equal(new RiyadhClock().getHours(),riyadh);
 assert.equal(choose.timeCategory(),category);
 assert.equal(choose.currentDhikr(),category);
}
now=Date.UTC(2026,10,1,10,14);
prayers={maghrib:18};
assert.equal(choose.timeCategory(),'evening');
assert.equal(choose.currentDhikr(),'prayer');
now+=6*60000;
assert.equal(choose.currentDhikr(),'evening');
console.log('Dhikr card follows Kuala Lumpur with the device clock set to Riyadh');

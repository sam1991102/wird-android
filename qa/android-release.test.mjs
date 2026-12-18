import test from 'node:test';
import assert from 'node:assert/strict';
import {select} from '../tools/android-release.mjs';
const config={code:308,ref:'refs/heads/main',notes:['r3.md','r3.1.md'],releases:[{name:'وِرد — إصدار 3',tagName:'v3-b306'}]};
test('candidate requires an explicit, unissued release and a newer code',()=>{
 const rc={...config,ref:'refs/heads/chatgpt/test',candidate:true};
 assert.throws(()=>select(rc));
 assert.equal(select({...rc,requested:'3.1'}).VNAME,'3.1');
 assert.throws(()=>select({...rc,requested:'3.1',code:306}));
 assert.throws(()=>select({...rc,requested:'3.1',releases:[{tagName:'v3-b307',name:'وِرد — إصدار 3.1'}]}));
});
test('minor release notes never publish on a normal push',()=>{
 assert.equal(select(config).REL,'0');
 assert.equal(select({...config,ref:'refs/heads/dev'}).REL,'0');
});
test('explicit minor keeps the update tag readable by 306',()=>{
 const {REL,VNAME,SERIES}=select({...config,requested:'3.1'});
 assert.equal(REL,'3.1');
 assert.equal(VNAME,'3.1');
 assert.match('v'+SERIES+'-b308',/^v3-b308$/);
});
test('reject wrong branch, unknown version, stale code or duplicate release',()=>{
 for(const change of [{ref:'refs/heads/dev'},{requested:'3.2'},{requested:'3.1\nBAD=1'},{code:306},
  {releases:[{tagName:'v3-b307',name:'وِرد — إصدار 3.1'}]}]){
  assert.throws(()=>select({...config,requested:'3.1',...change}));
 }
});
test('preserve the existing major-release workflow',()=>{
 assert.deepEqual(select({...config,notes:['r3.md','r4.md']}),{REL:'4',VNAME:'4.0',SERIES:'4'});
});

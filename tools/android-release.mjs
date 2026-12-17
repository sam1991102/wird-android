import { readdirSync, appendFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// Existing installations parse v<major>-b<code>. The release name carries the minor.
export function select({requested='',candidate=false,ref,code,notes,releases}) {
 if(!Number.isSafeInteger(code)||code<1)throw Error('Invalid build number');
 const test={REL:'0',VNAME:'0.test.'+code};
 if(candidate&&!requested)throw Error('Candidate version required');
 if(!candidate&&ref!=='refs/heads/main'){
  if(requested)throw Error('Official releases require main');
  return test;
 }
 const major=notes.map(n=>/^r([1-9]\d*)\.md$/.exec(n)).filter(Boolean).map(m=>+m[1]).sort((a,b)=>b-a)[0];
 if(!major&&!requested)return test;
 const version=requested||String(major);
 if(!/^[1-9]\d*(?:\.[1-9]\d*)?$/.test(version)||!notes.includes('r'+version+'.md'))throw Error('Missing or invalid release notes');
 const series=version.split('.')[0],name=version.includes('.')?version:version+'.0';
 const prior=releases.filter(r=>!r.isPrerelease&&/^v\d+-b\d+$/.test(r.tagName));
 const issued=prior.some(r=>r.tagName.startsWith('v'+series+'-b')&&(!version.includes('.')||r.name==='وِرد — إصدار '+name));
 if(issued){
  if(requested)throw Error('Already released');
  return test;
 }
 if(prior.some(r=>Number(r.tagName.split('-b')[1])>=code))throw Error('Build code must increase');
 return {REL:version,VNAME:name,SERIES:series};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const env=process.env;
 const candidate=env.CANDIDATE==='true';
 const releases=(candidate||env.GITHUB_REF==='refs/heads/main')?JSON.parse(execFileSync('gh',['release','list','-L','200','--json','tagName,name,isPrerelease'],{encoding:'utf8'})):[];
 const vars=select({candidate,requested:env.REQUESTED_RELEASE,ref:env.GITHUB_REF,code:Number(env.GITHUB_RUN_NUMBER),notes:readdirSync('.github/release-notes'),releases});
 for(const [key,value] of Object.entries(vars))appendFileSync(env.GITHUB_ENV,key+'='+value+'\n');
}

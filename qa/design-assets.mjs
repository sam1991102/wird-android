import { readFileSync } from 'node:fs';
import { build } from '../web/build.mjs';

// The interactive lab, Storybook and browser tests all consume the same app build.
export function designAssets(){
  const files=build();
  const source=readFileSync(new URL('../web/ui/12-icons.js',import.meta.url),'utf8');
  const paths=source.match(/var actionPaths=\{([\s\S]*?)\};/)?.[1];
  if(!paths)throw Error('Missing application action paths');
  const pathsByName=Object.fromEntries([...paths.matchAll(/(\w+):'([^']+)'/g)].map(m=>[m[1],m[2]]));
  const html=readFileSync(new URL('design.html',import.meta.url),'utf8').replace(/<!-- icon:(\w+) -->/g,(_,key)=>{
    if(!pathsByName[key])throw Error('Missing action: '+key);
    return '<svg class="wds-symbol" aria-hidden="true" viewBox="0 0 24 24">'+pathsByName[key]+'</svg>';
  });
  const result=new Map([['index.html',['text/html; charset=utf-8',html]]]);
  for(const [name,[type,content,encoded]] of Object.entries(files)){
    if(name==='styles.css'||name.startsWith('fonts/')&&files['styles.css'][1].includes('/'+name)){
      result.set(name,[type,encoded?Buffer.from(content,'base64'):content]);
    }
  }
  return result;
}

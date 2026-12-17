import { mkdirSync,writeFileSync } from 'node:fs';
import { designAssets } from '../design-assets.mjs';

mkdirSync('public/fonts',{recursive:true});
for (const [file,[,body]] of designAssets()){
  const path=file==='index.html'?'lab.html':file;
  const data=typeof body==='string'?body.replaceAll('/fonts/','./fonts/').replace('href="/styles.css"','href="./styles.css"'):body;
  writeFileSync('public/'+path,data);
}

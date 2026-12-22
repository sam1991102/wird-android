// Only derive navigation coordinates. Never write to the packaged Quran data.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const source = new URL('../web/ui/core/42-mushaf-home.js', import.meta.url);
const script = readFileSync(source, 'utf8');
const starts = [];
const juz = [];
const surahs = [];
for (let p=1; p<=604; p++) {
  const file=new URL('../app-data/qdata/p/'+p+'.json',import.meta.url);
  const { verses }=JSON.parse(readFileSync(file,'utf8'));
  for(const v of verses) {
    const [s,a]=v.verse_key.split(':').map(Number);
    starts[v.hizb_number-1] ??= [p,s,a];
    juz[v.juz_number-1] ??= p;
    surahs[s-1] ??= p;
  }
}
assert.equal(starts.length,60);
assert.equal(surahs.length,114);
assert.equal(juz.length,30);
for(let i=0;i<60;i++){
  const [p,s,a]=starts[i];
  assert.ok(p>=1 && s>0 && a>0 && (i===0||p>starts[i-1][0]));
  if(i%2===0)assert.equal(p,juz[i/2]);
}
const expected='var HIZB='+JSON.stringify(starts)+',SURA_PAGE='+JSON.stringify(surahs)+';';
const line=/(?<=^ *)var HIZB=.*;$/m;
assert.match(script,line);
if(process.argv.includes('--write'))writeFileSync(source,script.replace(line,expected));
else assert.equal(script.match(line)[0],expected,'Refresh with node tools/mushaf-index-check.mjs --write');
console.log('Index matches 604 pages, 60 hizbs, 30 juz and 114 surahs');

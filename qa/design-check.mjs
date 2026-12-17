import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { designAssets } from './design-assets.mjs';

const assets = designAssets();
const serve = process.argv.includes('--serve');
const server = createServer((req,res)=>{
  const name = req.url.split('?')[0].slice(1);
  const file = assets.get(name||'index.html');
  if(!file)return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':file[0]}).end(file[1]);
});
await new Promise(resolve=>server.listen(serve?4189:0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
if(serve) console.log(url);
else {
  let browser;
  try {
    const {chromium}=await import('playwright-core');
    const axe=(await import('axe-core')).default;
    browser=await chromium.launch({executablePath:process.env.PW_CHROME});
    const errors=[];
    for(const [width,height] of [[320,520],[390,844],[1280,800]]){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:width===390?'reduce':'no-preference'});
      page.on('pageerror',err=>errors.push(err.message));
      await page.goto(url);
      assert.equal(await page.locator('#lab').evaluate(el=>getComputedStyle(el).opacity),'1');
      await page.addScriptTag({content:axe.source});
      await page.evaluate(()=>document.fonts.ready);
      const audit=async label=>{
        await page.evaluate(async()=>{
          await document.fonts.ready;
          await new Promise(resolve=>requestAnimationFrame(resolve));
          await Promise.allSettled(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished));
        });
        const issues=await page.evaluate(()=>[...document.querySelectorAll('main,section,.wds-action,.wds-field,.wds-title,.wds-row,.wds-meta')].filter(el=>{
          if(!el.offsetWidth)return false;
          const r=el.getBoundingClientRect();
          return r.left< -1||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+1||
            (el.matches('.wds-action,.wds-field')&&(r.height<44||r.width<44));
        }).map(el=>el.className+' '+el.innerText.slice(0,20)));
        if(issues.length)errors.push([width,label,issues]);
        const violations=await page.evaluate(async()=>(await axe.run(document,{
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
        })).violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' '))]));
        if(violations.length)errors.push([width,label,violations]);
      };
      const surfaces=new Set();
      assert.equal(await page.locator('#symbols svg').count(),12);
      for(const theme of ['','sepia','dark']){
        await page.locator('[data-theme="'+theme+'"]').click();
        await audit(theme);
        surfaces.add(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor));
        const snapshots=process.env.WIRD_DESIGN_SNAPSHOTS;
        if(snapshots){
          await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
          const image=await page.screenshot({fullPage:true,animations:'disabled'});
          const path=snapshots+'/'+width+'-'+(theme||'day')+'.png';
          if(process.argv.includes('--record')){
            mkdirSync(snapshots,{recursive:true});
            writeFileSync(path,image);
          }else if(!image.equals(readFileSync(path))){
            writeFileSync(path+'.actual.png',image);
            errors.push('Changed screenshot: '+path);
          }
        }
        await page.locator('summary').click();
        for(const mode of ['ios','mo-off','rd-round','sh-none'])await page.check('[data-mode="'+mode+'"]');
        await page.check('#large');
        await page.fill('#days','٠');
        await page.press('#days','Enter');
        assert.equal(await page.getAttribute('#days','aria-invalid'),'true');
        await page.selectOption('#state','loading');
        assert.equal(await page.locator('#notice').evaluate(n=>getComputedStyle(n,'::before').animationName),'none');
        await page.selectOption('#state','error');
        await audit(theme+' large');
        await page.selectOption('#state','offline');
        assert.ok(await page.locator('#resume').evaluate(el=>parseFloat(getComputedStyle(el).transitionDuration)<=0.001));
        await page.fill('#days','٣٠');
        await page.press('#days','Enter');
        assert.match(await page.innerText('#message'),/٢١/);
        await page.click('#resume');
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate(()=>document.activeElement.id),'resume');
        for(const box of await page.locator('details input').all())await box.uncheck();
        await page.locator('summary').click();
      }
      assert.equal(surfaces.size,3,'Theme surfaces must be distinct');
      const [download]=await Promise.all([page.waitForEvent('download'),page.click('#exportTokens')]);
      const {values}=JSON.parse(readFileSync(await download.path(),'utf8'));
      for(const token of ['--primary','--t-base','--font-ui','--rd-l','--s48'])assert.ok(values[token],token);
      await page.fill('#query','غير موجود');
      assert.match(await page.innerText('#results'),/لا توجد/);
      await page.click('#save');
      await page.click('#remove');
      await page.click('#confirm');
      await page.waitForSelector('#save[aria-pressed=false]');
      await page.close();
    }
    assert.deepEqual(errors,[]);
    console.log('Design lab passed: 3 widths × 3 themes × 2 configurations');
  } finally {server.close();await browser?.close()}
}

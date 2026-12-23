// Run with desktop Chrome and playwright-core. Only the temporary profile is modified.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
// ساعة ثابتة بعيد عن مواعيد الصلاة، عشان نافذة الأذان ماتظهرش في نص الفحص
const CLOCK = new Date('2026-12-22T07:00:00Z');
const {chromium}=createRequire(import.meta.url)('playwright-core');
const port=8858,url='http://localhost:'+port+'/';
const server=spawn(process.execPath,['web/serve.mjs'],{env:{...process.env,PORT:String(port)}});
let context;
try {
  context=await chromium.launchPersistentContext('',{channel:'chrome',headless:false,viewport:null});
  const tab=context.pages()[0];
  const session=await context.newCDPSession(tab);
  await context.addInitScript(()=>{
    if(location.hostname==='localhost'){
      localStorage.setItem('wird-setup-done','1');
      localStorage.setItem('wird-onboarded','1');
    }
  });
  for(let i=0;i<40;i++){
    if(await fetch(url).then(r=>r.ok).catch(()=>false))break;
    await tab.waitForTimeout(250);
  }
  await tab.goto(url);
  await tab.waitForSelector('#skyCard');
  await session.send('PWA.install',{manifestId:url,installUrlOrBundleUrl:url});
  try {
    await session.send('PWA.changeAppUserSettings',{manifestId:url,displayMode:'standalone'});
    const next=context.waitForEvent('page');
    await session.send('PWA.launch',{manifestId:url});
    const app=await next;
    await app.waitForSelector('#skyCard');
    assert(await app.evaluate(()=>matchMedia('(display-mode: standalone)').matches));
    const settings=await context.newPage(); await settings.clock.setFixedTime(CLOCK);
    await settings.goto('chrome://settings/appearance');
    for(const page of [tab,app]){
      const client=await context.newCDPSession(page);
      const {windowId}=await client.send('Browser.getWindowForTarget');
      for(const width of [1366,800,390,1280]){
        await page.bringToFront();
        await client.send('Browser.setWindowBounds',{windowId,bounds:{width,height:740}});
        await page.waitForTimeout(450);
        await measure(page);
      }
    }
    for(const level of ['80%','125%','150%','200%','100%']){
      await settings.locator('#zoomLevel').selectOption({label:level});
      await tab.waitForTimeout(550);
      const web=await measure(tab),installed=await measure(app);
      if(web.width===installed.width)assert.equal(web.card,installed.card);
    }
  } finally {await session.send('PWA.uninstall',{manifestId:url})}
} finally {await context?.close();server.kill()}
async function measure(page){
  const result=await page.evaluate(()=>({
    width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,
    card:document.querySelector('#skyCard').offsetWidth,
    prayers:!!document.querySelector('#homePrayers')?.offsetWidth
  }));
  console.log(result);
  assert(!result.overflow&&result.card>0);
  assert.equal(result.prayers,result.width>=761);
  return result;
}

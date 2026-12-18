// Exercise the built stories without exposing a server or contacting remote hosts.
import { chromium } from 'playwright-core';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import assert from 'node:assert/strict';

const root=resolve('storybook-static');
const entries=JSON.parse(readFileSync(resolve(root,'index.json'),'utf8')).entries;
const stories=Object.values(entries).filter(entry=>entry.type==='story');
const expected={Reading:'resume',Search:'query',Plan:'days',Actions:'save',Status:'notice',Icons:'symbols',Colors:'palette',Scale:'metrics'};
assert.deepEqual(stories.map(s=>s.exportName).sort(),Object.keys(expected).sort());
const browser=await chromium.launch({executablePath:process.env.PW_CHROME});
try {
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    const file=resolve(root,'.'+url.pathname);
    if(url.origin!=='http://local.test'||!file.startsWith(root+sep)||!existsSync(file))return route.abort();
    return route.fulfill({path:file});
  });
  for(const story of stories){
    await page.goto('http://local.test/iframe.html?id='+encodeURIComponent(story.id)+'&viewMode=story');
    // During HTML parsing all sections exist before the lab selects the story.
    const lab=page.frameLocator('#storybook-root iframe');
    await lab.locator('html[data-story-ready="'+expected[story.exportName]+'"]').waitFor({state:'attached',timeout:10000});
    const visible=lab.locator('section:visible');
    await visible.locator('#'+expected[story.exportName]).waitFor({state:'visible',timeout:10000});
    assert.equal(await visible.count(),1);
  }
  assert.deepEqual(errors,[]);
  console.log(stories.length+' Storybook examples passed');
} finally { await browser.close() }

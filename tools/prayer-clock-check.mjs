// فحص ساعة الصلاة القادمة: الشريط العلوي واسم الصلاة والعدّاد من مصدر واحد (__prayerClock)، وبعد العشاء الميعاد بتاع بكرة مع «غدًا»
// التشغيل: node tools/prayer-clock-check.mjs
import { createRequire } from 'node:module';import { spawn } from 'node:child_process';
const require=createRequire(import.meta.url);let chromium;try{({chromium}=require('playwright-core'))}catch{({chromium}=require('/tmp/node_modules/playwright-core'))}
const srv=spawn(process.execPath,['web/serve.mjs'],{env:{...process.env,PORT:'8811'},stdio:'ignore'});
for(let i=0;i<60;i++){try{if((await fetch('http://localhost:8811/')).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
const b=await chromium.launch({executablePath:process.env.PW_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
let bad=0;
for(const [label,iso] of [['قبل الفجر','2026-12-11T00:30:00Z'],['الظهر','2026-12-11T09:00:00Z'],['بعد العشاء','2026-12-11T18:00:00Z'],['الجمعة ظهر','2026-12-11T08:50:00Z']]){
const c=await b.newContext({viewport:{width:1280,height:800}});
await c.addInitScript(()=>{localStorage.setItem('wird-setup-done','1');localStorage.setItem('wird-onboarded','1');localStorage.setItem('wird-prayer',JSON.stringify({name:'الرياض',lat:24.7136,lng:46.6753,tz:'Asia/Riyadh',method:'uq',mUser:1,asr:1}))});
const p=await c.newPage();await p.clock.install({time:new Date(iso)});await p.route(u=>!/^https?:\/\/localhost/.test(u.href),r=>r.abort());
await p.goto('http://localhost:8811/');await p.clock.runFor(3000);
const r=await p.evaluate(()=>({clk:window.__prayerClock,np:(document.querySelector('.tb-np')||{}).textContent,name:document.getElementById('nextName').textContent}));
const ok=r.clk&&r.np&&r.np.includes(r.clk.n)&&r.np.includes(r.clk.time)&&(r.clk.tomorrow===/غدًا/.test(r.np))&&r.name===r.clk.n;
if(!ok)bad++;console.log(ok?'✓':'✗',label,JSON.stringify(r));await c.close()}
await b.close();srv.kill();console.log(bad?'✗ ساعة الصلاة القادمة':'✓ ساعة الصلاة القادمة: الشريط العلوي والاسم والعدّاد من مصدر واحد في ٤ أوقات');process.exit(bad?1:0)

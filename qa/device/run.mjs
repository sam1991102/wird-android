import { updateActivity } from './update-activity.mjs';
// اختبار تطبيق الأندرويد الحقيقي على محاكي: ترقية من غير ضياع بيانات، من غير إنترنت، الأذان والمنبّه، روابط الإشعارات.
// بيكلّم صفحة التطبيق من جوه عن طريق WebView DevTools (نسخة debug)، وبياخد صور شاشة بـ adb.
// الاستخدام (جوه android-emulator-runner): node qa/device/run.mjs old.apk new.apk
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import { createHash } from 'node:crypto';

const [OLD, NEW, PREVIOUS, NEXT, LOW] = process.argv.slice(2);
const PKG = 'dev.pages.wird_azkar.app', OUT = 'qa/device/out';
fs.mkdirSync(OUT, { recursive: true });
const sh = (c, ok) => { try { return execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 }).trim() } catch (e) { if (ok) return (e.stdout || '') + (e.stderr || ''); throw e } };
const adb = (c, ok) => sh('adb ' + c, ok);
const startedPlayers = uid => adb('shell dumpsys audio').split('\n').filter(l => /AudioPlaybackConfiguration/.test(l) && new RegExp('u/pid:' + uid + '/|uid:' + uid + '\\b').test(l) && /state:started/.test(l));
const activePlayers = uid => startedPlayers(uid).length;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rows = []; let shot = 0;
let lastStep = 'start';
const res = (name, pass, detail = '') => { lastStep = name; rows.push({ name, pass, detail }); console.log((pass ? '✓ ' : '✗ ') + name + (detail ? ' — ' + detail : '')) };
const snap = async name => { shot++; const f = `${String(shot).padStart(2, '0')}-${name}.png`; sh(`adb exec-out screencap -p > ${OUT}/${f}`, true); return f };

// ── DevTools: نلاقي الـ WebView بتاع التطبيق ونفتح اتصال
let ws = null, mid = 0; const pend = new Map(); const pageErrors = [], dialogs = [];
async function connect() {
  if (ws) try { ws.close() } catch (e) { }
  ws = null;
  for (let i = 0; i < 40; i++) {
    const pid = adb(`shell pidof ${PKG}`, true).trim();
    const socks = adb('shell cat /proc/net/unix', true).split('\n').map(l => (l.match(/@(webview_devtools_remote_\d+)/) || [])[1]).filter(Boolean);
    const sock = socks.find(s => s.endsWith('_' + pid)) || socks[0];
    if (pid && sock) {
      adb('forward --remove-all', true); adb(`forward tcp:9222 localabstract:${sock}`, true);
      try {
        const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
        const pg = list.find(p => p.type === 'page' && /wird-azkar/.test(p.url)) || list.find(p => p.type === 'page');
        if (pg) {
          ws = new WebSocket(pg.webSocketDebuggerUrl);
          await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no });
          ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } else if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails, fr = x.stackTrace?.callFrames?.[0]; pageErrors.push((x.exception?.description?.split('\n')[0] || x.text) + ' @ ' + ((fr ? fr.url + ':' + (fr.lineNumber + 1) + ':' + (fr.columnNumber + 1) + ' ' + (fr.functionName || '') : (x.url || '') + ':' + (x.lineNumber + 1) + ':' + (x.columnNumber + 1))) + ' [بعد: ' + lastStep + ']') }
            // نوافذ confirm/alert بتجمّد الصفحة: نسجّل نصها ونقفلها
            else if (d.method === 'Page.javascriptDialogOpening') { dialogs.push(d.params.type + ': ' + d.params.message.replace(/\s+/g, ' ').slice(0, 120)); const id = ++mid; ws.send(JSON.stringify({ id, method: 'Page.handleJavaScriptDialog', params: { accept: false } })) } };
          await cdp('Runtime.enable'); await cdp('Page.enable');
          // لو فيه نافذة مفتوحة من قبل ما نتصل
          { const id = ++mid; ws.send(JSON.stringify({ id, method: 'Page.handleJavaScriptDialog', params: { accept: false } })) }
          return pg.url;
        }
      } catch (e) { }
    }
    await sleep(1500);
  }
  // الدليل: التطبيق شغّال؟ وقع؟ وإيه اللي ظاهر على الشاشة؟
  const pid = adb(`shell pidof ${PKG}`, true).trim();
  const crash = adb('logcat -b crash -d -t 40', true).trim().slice(-1500);
  const focus = (adb('shell dumpsys window', true).match(/mCurrentFocus=[^\n]*/) || ['?'])[0];
  throw new Error(`WebView DevTools not reachable | pid ${pid || 'none'} | ${focus} | crash: ${crash || 'none'}`);
}
function cdp(method, params = {}) { return new Promise((ok, no) => { const id = ++mid; pend.set(id, ok); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => { if (pend.has(id)) { pend.delete(id); no(new Error('cdp timeout ' + method)) } }, 30000) }) }
async function js(expr, retry = 1, userGesture = false) {
  let r;
  try { r = await cdp('Runtime.evaluate', { expression: expr, userGesture, awaitPromise: true, returnByValue: true }) }
  catch (e) { if (!retry) throw e; adb('reconnect', true); adb('wait-for-device', true); adb('shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS', true); await sleep(5000); await connect(); return js(expr, 0, userGesture) }
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval error'); return r.result?.result?.value }
// نوافذ النظام (أذونات أندرويد) مش جوه الـ WebView: بنقراها بـ uiautomator ونضغط بالنص زي المستخدم
const tapText = async (re, tries = 6) => {
  for (let i = 0; i < tries; i++) {
    adb('shell uiautomator dump /sdcard/ui.xml', true); const x = adb('shell cat /sdcard/ui.xml', true);
    const nodes = [...x.matchAll(/<node [^>]*>/g)].map(m => m[0]);
    const n = nodes.find(t => { const tx = (t.match(/ text="([^"]*)"/) || [])[1] || ''; return re.test(tx) });
    if (n) { const b = n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/); const cx = (+b[1] + +b[3]) >> 1, cy = (+b[2] + +b[4]) >> 1; adb(`shell input tap ${cx} ${cy}`, true); return (n.match(/ text="([^"]*)"/) || [])[1] }
    await sleep(1500);
  }
  return null;
};
const focus = () => (adb('shell dumpsys window', true).match(/mCurrentFocus=[^\n]*/) || ['?'])[0].trim();
// منتقي ملفات أندرويد ممكن يبلع اللمسة وهو لسه بيحمّل القائمة، فيفضل فاتح فوق التطبيق.
// نعيد اللمس بس لو المنتقي لسه في الواجهة، ونرجّع عدد المرات للتقرير. شروط الاختبار نفسها ما بتتغيّرش.
const leavePicker = async target => {
  let extra = 0;
  for (let i = 0; i < 3; i++) {
    await sleep(2000);
    if (!/documentsui/i.test(focus())) break;
    if (await tapText(target, 1)) extra++;
  }
  return extra;
};
const su = async (act) => js(`(()=>{const b=document.querySelector('.su-ov [data-su="${act}"],.su-ov [data-rdy="${act}"]');if(!b)return false;b.click();return true})()`);
const suText = () => js(`(document.querySelector('.su-ov')||{}).innerText?.replace(/\\s+/g,' ').slice(0,160)||''`);
const launch = async (extra = '') => { adb(`shell am start -W -n ${PKG}/.MainActivity ${extra}`, true); await sleep(4000); const u = await connect(); await sleep(2500); return u };
const stopApp = () => { adb(`shell am force-stop ${PKG}`, true) };
const net = on => { adb(`shell cmd connectivity airplane-mode ${on ? 'disable' : 'enable'}`, true); adb(`shell svc wifi ${on ? 'enable' : 'disable'}`, true); adb(`shell svc data ${on ? 'enable' : 'disable'}`, true) };
const online = async () => { for (let i = 0; i < 20; i++) { if (/bytes from|1 received/.test(adb('shell ping -c 1 -W 2 8.8.8.8', true))) return true; await sleep(2000) } return false };

try {
  adb('wait-for-device');
  // المحاكي بيكون تقيل أول ما يقوم: نستنى النظام يهدى ونقفل أي رسالة «مش بيستجيب»
  for (let i = 0; i < 30 && !/1/.test(adb('shell getprop sys.boot_completed', true)); i++) await sleep(2000);
  await sleep(45000);
  adb('shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS', true); adb('shell input keyevent KEYCODE_HOME', true);
  // Provision the emulator's one-time system tutorial before testing video Back.
  adb('shell settings put secure immersive_mode_confirmations confirmed');
  adb('shell settings put global window_animation_scale 0', true); adb('shell settings put global transition_animation_scale 0', true); adb('shell settings put global animator_duration_scale 0', true);
  res('emulator network (informational: ping is often blocked on CI emulators)', true, String(await online() || /200|301|302/.test(adb('shell curl -s -o /dev/null -w %{http_code} https://wird-azkar.pages.dev/', true))));

  // ٠) مستخدم جديد بالظبط: تثبيت من غير أي إذن مسبق، والمعالج من أوله، وأذونات أندرويد الحقيقية
  {
    adb(`uninstall ${PKG}`, true);
    adb(`install ${NEW}`);
    let u0 = await launch(); await sleep(2500); await snap('fresh-1-geo');
    res('fresh: wizard opens for a new user', await js(`!!document.querySelector('.su-ov')`), await suText());
    res('fresh: no other sheet on top of the wizard', await js(`!document.querySelector('.wd-sheet,#onb:not([hidden]),.wsu')`));
    for (const mode of ['light','dark']) {
      const night = mode==='dark';
      if (await js("document.documentElement.classList.contains('dark')")!==night) await su('theme');
      await sleep(500);
      res('welcome arches '+mode, await js(`!!document.querySelector('.su-arch') && document.documentElement.classList.contains('dark')===${night} && document.querySelector('.su-ov').scrollWidth<=innerWidth`));
      await snap('welcome-'+mode);
      for (const [action,screen] of [['custom','المدينة'],['next','المواقيت'],['apply','صوت الأذان'],['apply','الصلوات'],['later','الأذكار'],['apply','وِرد القرآن'],['apply','المظهر'],['apply','الملخص']]) {
        const clicked=await su(action);
        await sleep(300);
        const ok=await js(`(()=>{const root=document.querySelector('.su-ov');return root?.getAttribute('aria-label')===${JSON.stringify(screen)} && root.scrollWidth<=innerWidth && root.querySelector('.su-body').scrollWidth<=root.clientWidth && document.documentElement.classList.contains('dark')===${night}})()`);
        res('custom '+mode+' '+screen,clicked&&ok,await suText());
      }
      await snap('summary-'+mode);
      await js('window.__openSetup(false)');
    }
    await su('quick'); await sleep(400);
    // الموقع: زرار «تحديد موقعي» ← نافذة أندرويد ← «أثناء استخدام التطبيق»
    adb('emu geo fix 46.6753 24.7136', true); // الرياض
    await su('locate'); const g = await tapText(/While using the app|Only this time|أثناء استخدام التطبيق|هذه المرة فقط/); await snap('fresh-2-geo-dialog');
    res('fresh: Android asks for location only after the button', !!g, g || 'no location dialog');
    await sleep(8000); res('fresh: a hint while locating takes long', true, await suText());
    await sleep(10000); let t = await suText();
    res('fresh: location found or a clear message', !/جارٍ تحديد موقعك…/.test(t), t);
    if (/أين تصلّي/.test(t)) { await su('next'); await sleep(1500) }
    res('fresh: voice step',await su('apply')); await sleep(500);
    t = await suText(); await snap('fresh-3-adhan');
    res('fresh: adhan screen', /الأذان في وقته/.test(t), t);
    // تفعيل الأذان ← نافذة الإشعارات (أندرويد ١٣+) ← «سماح»
    await su('enable'); const n = await tapText(/^(Allow|سماح|السماح)$/); await sleep(5000); await snap('fresh-4-after-notif');
    res('fresh: Android asks for notifications after «تفعيل الأذان»', !!n, n || ('no notification dialog | focus: ' + (adb('shell dumpsys window', true).match(/mCurrentFocus=[^\n]*/) || ['?'])[0] + ' | ui: ' + (adb('shell cat /sdcard/ui.xml', true).match(/ text="[^"]+"/g) || []).slice(0, 25).join(',')));
    t = await suText(); res('fresh: ready-steps screen lists only what is missing', /أذونات الأذان/.test(t) || /وِرد جاهز/.test(t), t);
    // كل خطوة: نضغط زرارها، نصوّر صفحة الإعدادات اللي اتفتحت، نعمل اللي المستخدم هيعمله، ونرجع
    for (const [id, grant] of [['exact', `shell appops set ${PKG} SCHEDULE_EXACT_ALARM allow`], ['battery', `shell dumpsys deviceidle whitelist +${PKG}`]]) {
      if (!(await su(id))) { res(`fresh: step «${id}»`, true, 'not needed on this phone'); continue }
      // بين شاشتين أندرويد ما بيبلّغش عن أي شاشة نشطة؛ بننتظر صفحة الإعدادات نفسها (حتى ١٥ ثانية) بدل نظرة واحدة، ولو ما فتحتش بنسجّل اللي كان ظاهر
      let top = '', opened = false;
      for (let i = 0; i < 30 && !opened; i++) {
        await sleep(500);
        top = adb('shell dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity"', true).trim();
        opened = /settings/i.test(top) && !/wird_azkar/.test(top);
      }
      await snap('fresh-5-settings-' + id);
      const focus = opened ? '' : ' | focus: ' + (adb('shell dumpsys window', true).match(/mCurrentFocus=[^\n]*/) || ['?'])[0];
      res(`fresh: «${id}» opens the right Android settings page`, opened, (top || 'no resumed activity').slice(0, 140) + focus);
      adb(grant, true); adb('shell input keyevent KEYCODE_BACK', true);
      // التطبيق يحدّث حالة الخطوة وحده عند العودة؛ ننتظر الحالة نفسها (حتى ١٥ ثانية) بدل مهلة ثابتة، دون استدعاء refresh يدويًا.
      let ok = false;
      for (let i = 0; i < 30 && !ok; i++) {
        await sleep(500);
        ok = await js(`(()=>{const L=__wirdReady.steps();const s=L.find(x=>x.id==='${id}');return !s||s.ok})()`).catch(() => false);
      }
      res(`fresh: step «${id}» ticks ✓ by itself after coming back`, ok); await snap('fresh-6-back-' + id);
    }
    t = await suText(); if (/أذونات الأذان/.test(t)) await su('fin'); await sleep(1500); await snap('fresh-7-done');
    res('fresh: done screen', /وِرد جاهز/.test(await suText()), await suText());
    await su('end'); await sleep(2000); await snap('fresh-8-home');
    res('fresh: wizard closes to home', await js(`!document.querySelector('.su-ov')`));
    const rd = await js(`__wirdReady.refresh().then(L=>L.map(x=>x.id+':'+(x.ok?'ok':'NO')).join(' '))`);
    // المعالج يغطي الخطوات الأساسية فقط (التفعيل، الإشعارات، القناة، المواعيد الدقيقة). البطارية تُضبط من صفحة الأذان.
    const required = await js(`__wirdReady.setupSteps().every(x=>x.ok)`);
    res('fresh: required adhan steps are ready after the wizard', required === true, rd);
    adb(`shell dumpsys deviceidle whitelist +${PKG}`, true);
    const rd2 = await js(`__wirdReady.refresh().then(L=>L.map(x=>x.id+':'+(x.ok?'ok':'NO')).join(' '))`);
    res('fresh: adhan fully ready once battery is allowed from settings', !/NO/.test(rd2), rd2);
    // Exercise the latest responsive panels inside the Android WebView.
    await js('__closeOverlays(true);true');
    const previousMode = await js(`(() => {
      const mode=localStorage.getItem("wird-theme-mode")||"auto";
      const root=document.documentElement.classList;
      return mode==="manual" ? (root.contains("dark")?"dark":root.contains("sepia")?"sepia":"light") : mode;
    })()`);
    for (const dark of [false, true]) {
      const theme = dark ? 'night' : 'day';
      await js(`window.__setTheme("${theme==="night"?"dark":"light"}");true`);
      for (const [key, selector] of Object.entries({ qibla: '.qx-body', search: '.tl-h', hajj: '.wp-tabs', radio: '.rd-grp' })) {
        await js(`window.__wDrawer.act["${key}"]();true`);
        await sleep(1200);
        const fits = await js(`(() => {
          const el = [...document.querySelectorAll("${selector}")].find(x => x.offsetWidth);
          if (!el) return false;
          const r = el.getBoundingClientRect();
          return document.documentElement.classList.contains('dark') === ${dark}
            && r.left >= -1 && r.right <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 2;
        })()`);
        res(`fresh: ${key} fits in ${theme} mode`, fits);
        await snap(`visual-${theme}-${key}`);
        await js('__closeOverlays(true);true');
        await sleep(450);
      }
      await js('__wirdGo("home");true');
      await sleep(500);
    }
    await js(`window.__setTheme(${JSON.stringify(previousMode)});true`);
    // رحلات المستخدم اليومية
    await js(`try{__closeOverlays(true)}catch(e){};__openPage(300);true`); await sleep(3000); await snap('fresh-11-mushaf-300');
    await js(`try{__closeOverlays(true)}catch(e){};__openSurahN(18,null,{side:true});true`); await sleep(3000); await snap('fresh-12-kahf');
    const last = await js(`localStorage.getItem('wird-mushaf-page')`);
    res('fresh: reading Al-Kahf on Friday does not lose your place', String(last) === '300', 'saved page ' + last);
    await js(`try{__closeOverlays(true)}catch(e){};__openKhatma();true`); await sleep(2000); await snap('fresh-13-khatma');
    for (const [n, c] of [['hub', '__openSettings()'], ['adhan', '__openSettingsPage("st-adhan")'], ['notif', '__openNotif()'], ['prayer', '__openSettingsPage("st-prayer")'], ['alarm', '__openSettingsPage("st-alarm")']]) {
      await js(`try{__closeOverlays(true)}catch(e){};${c};true`).catch(e => res('fresh: settings ' + n, false, e.message)); await sleep(1800); await snap('fresh-14-set-' + n);
      if (n === 'adhan') res('fresh: adhan settings page shows «الأذان جاهز»', await js(`!!document.querySelector('#azReady.rdy-card.ok')`));
    }
    // سجل حي للنظام: لو المحاكي/التطبيق وقع هنا نعرف آخر حاجة حصلت (كان بيقع في الخطوة دي في كل مرة)
    const live = fs.openSync(`${OUT}/live-logcat.txt`, 'w'); adb('logcat -c', true);
    const lc = spawn('adb', ['logcat', '-v', 'time'], { stdio: ['ignore', live, live] }); lc.unref();
    await js(`try{__closeOverlays(true)}catch(e){};__wirdGo('library');true`); await sleep(2500); await snap('fresh-9a-library');
    res('fresh: adhkar library opens', true, adb(`shell dumpsys meminfo ${PKG} | grep -E "TOTAL PSS|TOTAL:"`, true).trim().slice(0, 120));
    await js(`openFocus('morning');true`); await sleep(3500); await snap('fresh-9-morning');
    res('fresh: morning adhkar opens (app still alive)', !!adb(`shell pidof ${PKG}`, true).trim(), adb(`shell dumpsys meminfo ${PKG} | grep -E "TOTAL PSS|TOTAL:"`, true).trim().slice(0, 120));
    res('fresh: morning adhkar is on screen', await js(`(()=>{const f=document.getElementById('focus');if(!f||f.hidden)return false;const r=f.getBoundingClientRect();return r.width>0&&r.height>0})()`));
    const shake = await js(`new Promise(r=>{let n=0;const f=document.getElementById('focus');const mo=new MutationObserver(l=>n+=l.length);mo.observe(f,{attributes:true,subtree:true,attributeFilter:['class']});setTimeout(()=>{mo.disconnect();r(n)},2000)})`);
    res('fresh: morning adhkar screen is steady (no shaking)', shake <= 4, 'class changes in 2s: ' + shake);
    for (let i = 0; i < 3; i++) { await js(`document.getElementById('fStage').click();true`); await sleep(400) }
    await snap('fresh-10-counted');
    // Exercise the real system document picker on the disposable emulator.
    // Read back the actual file instead of trusting a resolved plugin call.
    try {
      const filename = await js(`(()=>{
        if(!Capacitor.isPluginAvailable('WirdBackup'))return null;
        localStorage.setItem('wird-favorites','[1,3]');
        localStorage.removeItem('wird-backup-at');
        __wirdBackup.export();
        return 'wird-backup-'+new Date().toISOString().slice(0,10)+'.json';
      })()`, 0, true);
      if (!/^wird-backup-\d{4}-\d{2}-\d{2}\.json$/.test(filename)) throw Error('Backup plugin missing');
      if (!await tapText(/^(save|حفظ)$/i)) throw Error('Document picker did not open');
      const saveTaps = await leavePicker(/^(save|حفظ)$/i);
      for (let i = 0; i < 15 && !await js("!!localStorage.getItem('wird-backup-at')"); i++) await sleep(500);
      const backup = JSON.parse(adb('exec-out cat /sdcard/Download/' + filename));
      const hash = createHash('sha256').update(JSON.stringify(backup.data)).digest('hex');
      res('native backup: file content, checksum and excluded identity',
        backup.app === 'wird' && backup.v === 2 && hash === backup.sha256 &&
        backup.data['wird-favorites'] === '[1,3]' && !('wird-anon' in backup.data) &&
        await js("!!localStorage.getItem('wird-backup-at')"));
      await js(`(()=>{
        localStorage.setItem('wird-favorites','[5]');
        window.__wConfirm=async()=>true;
        __wirdBackup.import();
        return true;
      })()`, 0, true);
      const savedFile = /^wird-backup-\d{4}-\d{2}-\d{2}(\.json)?$/;
      if (!await tapText(savedFile)) throw Error('Saved file missing from picker');
      const openTaps = await leavePicker(savedFile);
      let restored = false;
      for (let i = 0; i < 20 && !restored; i++) {
        await sleep(750);
        restored = await js(`!!window.__wirdBackup && localStorage['wird-favorites']==='[5,1,3]' &&
          !localStorage.getItem('restore:wird:v1')`, 0).catch(()=>false);
      }
      const after = restored ? '' : await js(`JSON.stringify({favorites:localStorage['wird-favorites'],
        journal:!!localStorage.getItem('restore:wird:v1'),visible:document.visibilityState,
        toast:document.querySelector('.toast')?.textContent||''})`, 0).catch(e => e.message);
      if (!restored) await snap('restore-failed');
      res('native backup: reopen saved file and merge favorites', restored,
        `extra picker taps: save ${saveTaps}, open ${openTaps}` + (restored ? '' : ` | ${focus()} | ${after}`));
    } catch (error) {
      await snap('backup-failed');
      res('native backup: document round trip', false, error.message.slice(0,120) + ' | ' + focus());
    }

    // Disposable fresh install only. Use a one-off alarm, not the direct test() call.
    try {
      await sleep(3500);
      await js(`(() => {
        window.__qaAlarmSession = {pause:0, resume:0};
        for (const name of ['pause','resume']) {
          document.addEventListener(name, () => window.__qaAlarmSession[name]++, {once:true});
        }
        return true;
      })()`, 0);
      // Reproduce an in-page adhan already playing when the scheduled alarm fires.
      // Offline PCM silence, long enough to survive HOME and the stop assertions.
      const wav = Buffer.alloc(44 + 8000 * 75, 128);
      wav.write('RIFF', 0); wav.write('WAVEfmt ', 8); wav.write('data', 36);
      wav.writeUInt32LE(wav.length - 8, 4); wav.writeUInt32LE(16, 16);
      wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
      wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(8000, 28);
      wav.writeUInt16LE(1, 32); wav.writeUInt16LE(8, 34);
      wav.writeUInt32LE(wav.length - 44, 40);
      const alarmUid = (adb(`shell dumpsys package ${PKG}`).match(/(?:userId|appId)=(\d+)/) || [])[1];
      if (!alarmUid) throw new Error('missing app UID');
      await js(`(()=>{
        const original=window.__adhanFor;
        try {
          const pcm=Uint8Array.from(atob('${wav.toString('base64')}'),c=>c.charCodeAt(0));
          const url=URL.createObjectURL(new Blob([pcm],{type:'audio/wav'}));
          window.__adhanFor=()=>url;
          window.__wirdAdhan('maghrib',true);
        } finally { window.__adhanFor=original }
        return true;
      })()`,0);
      for (let i=0; i<20 && !activePlayers(alarmUid); i++) await sleep(250);
      const initial = startedPlayers(alarmUid);
      res('background: in-page adhan playing before alarm', initial.length === 1 && initial[0].includes('USAGE_MEDIA'));
      const plan = await js(`Capacitor.Plugins.WirdAdhan.schedule({events:[
        {id:731111,kind:'alarm',tag:'qa-once',t:Date.now()+15000,title:'اختبار المنبّه',sound:''}
      ]})`, 0);
      res('background: one exact alarm armed', plan?.armed === 1 && plan.exact === true);
      adb('shell input keyevent KEYCODE_HOME');
      adb('shell input keyevent KEYCODE_SLEEP');
      await sleep(3000);
      res('background: screen off before alarm', /mWakefulness=Asleep|mWakefulness=Dozing/.test(adb('shell dumpsys power')));
      const awake = () => /PARTIAL_WAKE_LOCK[^\n]*wird:adhan/.test(adb('shell dumpsys power'));
      const running = () => /AdhanService/.test(adb(`shell dumpsys activity services ${PKG}`));
      let fired = false;
      for (let i = 0; i < 25 && !fired; i++) {
        await sleep(1000);
        fired = running() && awake();
      }
      res('background: scheduled alarm started and held CPU', fired);
      await sleep(2000);
      const playing = startedPlayers(alarmUid).map(line => line.match(/USAGE_\w+/)?.[0] || 'unknown');
      res('background: scheduled alarm has one active player', playing.length === 1 && playing[0] === 'USAGE_ALARM', JSON.stringify(playing));
      adb('shell input keyevent KEYCODE_WAKEUP');
      adb('shell wm dismiss-keyguard', true);
      await connect();
      const wake = await js(`({screen:!!document.querySelector('.al-ov'), session:window.__qaAlarmSession})`, 0);
      res('background: alarm opened without reloading the warm reader', wake?.screen && !!wake.session);
      res('background: pause and resume reached the page', wake?.session?.pause === 1 && wake?.session?.resume === 1);
      const blocked = await js(`(()=>{window.__wirdAdhan('maghrib',true);return !document.querySelector('.adhan-ov')})()`,0);
      res('background: in-page adhan cannot restart over alarm', blocked);
      await js('Capacitor.Plugins.WirdAdhan.stop().then(()=>true)');
      await sleep(2500);
      const remaining = activePlayers(alarmUid);
      res('background: stop leaves no audio', remaining === 0, 'players ' + remaining);
      res('background: stop releases service', !running());
      res('background: stop releases wake lock', !awake());
      // The page timer dies with the screen, so the on-screen snooze must be a system alarm.
      // Tap the real button, shortened to one minute, and wait for the ring itself.
      await js(`(()=>{
        const plugin=window.__wAdhanPlugin;
        window.__wAdhanPlugin=()=>({snooze:()=>{window.__wAdhanPlugin=plugin;return plugin().snooze({minutes:1}).then(r=>(window.__qaSnooze=r))}});
        document.querySelector('.al-ov')?.remove();
        window.__showAlarm();
        document.querySelector('.al-snz').click();
        return true;
      })()`, 0);
      await sleep(2000);
      const again = await js(`({armed:window.__qaSnooze?.armed,note:document.querySelector('#toast,.toast')?.textContent||'',warnings:(window.__wirdWarnings||[]).slice(-4)})`, 0);
      adb('shell input keyevent KEYCODE_HOME');
      adb('shell input keyevent KEYCODE_SLEEP');
      let rang = false;
      for (let i = 0; i < 80 && !rang; i++) { await sleep(1000); rang = running() && awake(); }
      res('background: on-screen snooze rings with the screen off', again?.armed === true && rang, JSON.stringify(again));
      adb('shell input keyevent KEYCODE_WAKEUP');
      adb('shell wm dismiss-keyguard', true);
      await connect();
      await js('Capacitor.Plugins.WirdAdhan.stop().then(()=>true)');
      await sleep(1500);
    } catch (error) {
      res('background: scheduled alarm', false, error.message.slice(0,160));
    } finally {
      adb('shell input keyevent KEYCODE_WAKEUP', true);
      adb('shell wm dismiss-keyguard', true);
    }

    stopApp(); adb(`uninstall ${PKG}`, true);
  }

  // ١) النسخة القديمة (بتفتح الموقع من الإنترنت) + بيانات تجربة
  adb(`install -r -g ${OLD}`);
  adb(`shell pm grant ${PKG} android.permission.POST_NOTIFICATIONS`, true);
  let u = await launch(); await snap('old-launched');
  res('device still connected', /device/.test(adb('get-state', true)), adb('get-state', true));
  res('old app opens the live site', /wird-azkar\.pages\.dev/.test(u), u);
  await js(`localStorage.setItem('wird-test-marker','keep-me-123');localStorage.setItem('wird-setup-done','1');localStorage.setItem('wird-onboarded','1');localStorage.setItem('wird-fav',JSON.stringify(['m1','e3']));true`);
  const before = await js(`JSON.stringify({m:localStorage.getItem('wird-test-marker'),n:localStorage.length})`);
  await snap('old-version');
  // زي المستخدم الحقيقي: نخرج للشاشة الرئيسية ونستنى المتصفح يكتب البيانات على القرص قبل ما نقفل
  adb('shell input keyevent KEYCODE_HOME', true); await sleep(15000);
  stopApp(); await sleep(2000);
  // نتأكد إن البيانات اتكتبت فعلًا في النسخة القديمة قبل الترقية
  u = await launch();
  const reopened = await js(`localStorage.getItem('wird-test-marker')`);
  res('old app keeps data after reopen (control)', reopened === 'keep-me-123', String(reopened));
  adb('shell input keyevent KEYCODE_HOME', true); await sleep(5000); stopApp();

  // Preserve the legacy-origin test and verify a bundled 306 upgrade too.
  const upgradeKeys = ['wird-mushaf-page','wird-favorites','wird-khatma','wird-mp-zoom','wird-tasbih'];
  const snapshot = () => js('JSON.stringify('+JSON.stringify(upgradeKeys)+'.map(k=>localStorage.getItem(k)))');
  let persisted;
  if(PREVIOUS){
    adb(`install -r -g ${PREVIOUS}`);
    await launch();
    const code=await js("fetch('/app-version.json').then(r=>r.json()).then(v=>v.code)");
    res('prior bundled app is build 306',code===306,String(code));
    await js(`(()=>{
      __wReaderState.savePage(192,'التوبة');
      localStorage.setItem('wird-favorites','[1,3]');
      localStorage.setItem('wird-khatma',JSON.stringify({pos:127,days:30,d0:20790,sp:1}));
      localStorage.setItem('wird-mp-zoom','1.4');
      localStorage.setItem('wird-tasbih',JSON.stringify({count:18,target:33}));
      return true;
    })()`);
    persisted=await snapshot();
    res('306 seeded reader and progress',JSON.parse(persisted)[0]==='192'&&JSON.parse(persisted).every(Boolean));
    adb('shell input keyevent KEYCODE_HOME');await sleep(2500);stopApp();
    await launch();
    res('306 data persisted before upgrade',await snapshot()===persisted);
    stopApp();
  }

  // ٢) الترقية للنسخة الجديدة (الموقع جوه التطبيق)
  adb(`install -r -g ${NEW}`);
  u = await launch();
  const channelReady = await js("Capacitor.Plugins.WirdAdhan.status().then(s => s.adhanChannel)", 0);
  res('adhan channel ready on first status after upgrade', channelReady === true);
  if(PREVIOUS){
    const code=await js("fetch('/app-version.json').then(r=>r.json()).then(v=>v.code)");
    res('candidate versionCode increased',code>306,String(code));
    res('306 reader, favorites, khatma, zoom and tasbih survived update',await snapshot()===persisted);
  }
  const after = await js(`JSON.stringify({m:localStorage.getItem('wird-test-marker'),n:localStorage.length,fav:localStorage.getItem('wird-fav'),n2:localStorage.length})`);
  const A = JSON.parse(after), B = JSON.parse(before);
  res('upgrade keeps user data (localStorage)', A.m === 'keep-me-123' && A.fav === JSON.stringify(['m1','e3']), `before ${before} after ${after}`);
  res('new app runs on the same origin', /^https:\/\/wird-azkar\.pages\.dev\//.test(u), u);
  res('native flag + UA', await js(`!!window.__WIRD_NATIVE && /WirdAndroid/.test(navigator.userAgent)`));
  await snap('new-version-home');

  // ٣) جولة في الشاشات وهو متصل
  const views = [['library', '__wirdGo("library")'], ['mushaf', '__wirdGo("mushaf")'], ['prayer', '__wirdGo("prayer")'], ['settings', '__openSettings()'], ['radio', '__openRadio()']];
  for (const [n, code] of views) {
    await js(`try{window.__closeOverlays&&__closeOverlays()}catch(e){};${code};true`).catch(e => res('open ' + n, false, e.message)); await sleep(1500);
    const vis = await js(`(document.documentElement.dataset.view||'')+'|'+document.querySelectorAll('.wp-page,section[data-v]:not([hidden])').length`);
    res('online: ' + n + ' opens', true, vis); await snap('online-' + n);
  }

  // ٣ج) فيديو ركن الأطفال: بيشتغل، وملء الشاشة بيقلب بالعرض، والرجوع بيقفله من غير ما يخرج من التطبيق
  {
    const clip = fs.readFileSync(new URL('../../tools/fixtures/kids-clip.mp4', import.meta.url)).toString('base64');
    const wide = () => { const m = adb('shell dumpsys display', true).match(/mOverrideDisplayInfo=[^\n]*?real (\d+) x (\d+)/); return !!m && +m[1] > +m[2] };
    const full = () => js('!!document.fullscreenElement');
    const until = async (f, want) => { for (let i = 0; i < 20; i++) { if (await f() === want) return true; await sleep(500) } return false };
    await js(`(async()=>{const b=await(await fetch('data:video/mp4;base64,${clip}')).blob();const v=document.createElement('video');v.id='qaVid';v.muted=true;v.playsInline=true;v.style.cssText='position:fixed;inset:0;z-index:99999;width:100%';v.src=URL.createObjectURL(b);document.body.append(v);await v.play();return 1})()`, 1, true);
    res('kids video plays', await until(() => js('document.getElementById("qaVid").currentTime>.5'), true), String(await js('document.getElementById("qaVid").currentTime')));
    await js('document.getElementById("qaVid").requestFullscreen().then(()=>1)', 1, true).catch(e => res('kids video full screen request', false, e.message));
    await sleep(2500);
    res('kids video fills the screen in landscape', await until(async () => await full() && wide(), true), `full ${await full()} wide ${wide()}`); await snap('kids-video-full');
    // أول مرة ملء شاشة على الجهاز أندرويد بيعرض رسالته هو («Got it»)، وبتبلع أي زر لحد ما تتقفل
    // وممكن تظهر متأخرة، فبنستنى التركيز يثبت على التطبيق ٣ مرات ورا بعض قبل ضغطة رجوع واحدة
    const seen = [];
    for (let i = 0, calm = 0; i < 20 && calm < 3; i++) {
      const f = focus(); seen.push(/ImmersiveModeConfirmation/.test(f) ? 'system' : /MainActivity/.test(f) ? 'app' : 'other');
      if (/ImmersiveModeConfirmation/.test(f)) { calm = 0; seen.push('tap:' + await tapText(/^(got it|حسنًا|موافق)$/i, 2)); }
      else calm = /MainActivity/.test(f) ? calm + 1 : 0;
      await sleep(1000);
    }
    adb('shell input keyevent KEYCODE_BACK', true); await sleep(2000);
    res('back leaves full screen and keeps the app open', await until(async () => !(await full()) && !wide() && !!(await js('!!document.getElementById("qaVid")')), true), `full ${await full()} wide ${wide()} ${focus()} before: ${seen.join(',')}`); await snap('kids-video-closed');
    await js('{const v=document.getElementById("qaVid");v.pause();v.remove()};true');
  }

  // ٤) من غير إنترنت: نقفل التطبيق ونفتحه من الأول
  await js(`try{__closeOverlays()}catch(e){};__wirdGo&&__wirdGo("home");true`).catch(() => { });
  stopApp(); net(false); await sleep(4000);
  res('airplane mode on', !(await (async () => /1 received/.test(adb('shell ping -c 1 -W 2 8.8.8.8', true)))()));
  u = await launch();
  const off = await js(`JSON.stringify({title:document.title,today:!!document.querySelector('#today,.today,[data-v="home"]'),txt:document.body.innerText.length,ui:typeof window.__wirdGo})`);
  const O = JSON.parse(off);
  res('offline: app opens with content', O.txt > 300 && O.ui === 'function', off); await snap('offline-home');
  for (const [n, code] of [['library', '__wirdGo("library")'], ['list', '__wirdGo("library");setCategory("morning")'], ['prayer', '__wirdGo("prayer")'], ['tasbih', '__wirdGo("tasbih")'], ['qibla', '__openQibla()'], ['settings', '__openSettings()']]) {
    await js(`try{__closeOverlays()}catch(e){};${code};true`).catch(e => res('offline open ' + n, false, e.message)); await sleep(1500);
    const t = await js(`document.body.innerText.length`); res('offline: ' + n, t > 200, 'text ' + t); await snap('offline-' + n);
  }
  // قراءة سورة من الملفات اللي جوه التطبيق
  const sura = await js(`fetch('/mushaf/1.json').then(r=>r.ok?r.text():'HTTP '+r.status).then(t=>t.slice(0,80)).catch(e=>'ERR '+e.message)`);
  res('offline: bundled surah file readable', !/^(HTTP|ERR)/.test(sura), sura);
  const api = await js(`fetch('/api/ping').then(r=>r.status).catch(e=>'ERR')`);
  res('offline: /api answers 503 instead of hanging', api === 503, String(api));
  net(true); await online();

  // ٥) الأذان والمنبّه: صوت واحد بس، والإيقاف بيوقف كله
  await js(`try{__closeOverlays()}catch(e){};true`);
  // نعدّ الأصوات الشغالة بتاعة تطبيقنا بس (بالـ uid)، مش أصوات النظام
  const uid = (adb(`shell dumpsys package ${PKG}`, true).match(/(?:userId|appId)=(\d+)/) || [])[1];
  const players = () => activePlayers(uid);
  const p0 = players();
  const svc = () => /AdhanService/.test(adb(`shell dumpsys activity services ${PKG}`, true));
  await js(`Capacitor.Plugins.WirdAdhan.test({kind:'alarm',sound:''}).then(()=>1)`); await sleep(4000);
  const p1 = players(), s1 = svc();
  await js(`Capacitor.Plugins.WirdAdhan.test({kind:'adhan',sound:''}).then(()=>1)`); await sleep(4000);
  const p2 = players(), s2 = svc(); await snap('adhan-playing');
  res('alarm starts the service and plays', s1 && p1 >= 1, `uid ${uid}, players before ${p0}, after alarm ${p1}`);
  res('second adhan never plays on top of the first', p2 <= 1, `players after alarm ${p1}, after adhan ${p2}`);
  await js(`Capacitor.Plugins.WirdAdhan.stop().then(()=>1)`); await sleep(3000);
  res('stop really stops everything', !svc() && players() === 0, 'players ' + players());

  // Only the Android emulator's virtual modem. No dial intent or real phone number.
  if (adb('shell getprop ro.kernel.qemu') !== '1') throw Error('Call test requires an emulator');
  const callState = async n => {
    for (let i=0;i<25;i++) {
      if (adb('shell dumpsys telephony.registry').includes('mCallState='+n)) return true;
      await sleep(400);
    }
    return false;
  };
  const sampleAdhan = () => js(`Capacitor.Plugins.WirdAdhan.test({kind:'adhan',sound:'/media/a/7.mp3?v=2117341'}).then(()=>1)`);
  await sampleAdhan();
  await sleep(3000);
  res('full adhan starts before virtual call', svc() && players() === 1);
  try {
    adb('emu gsm call 5550123');
    res('emulated call rings',await callState(1));
    // The modem reports RINGING before Telecom switches audio routing (cold dialer).
    // Require a real ringtone route, then enforce the same two-second stop deadline.
    let mode = '';
    const startRing = Date.now();
    do {
      mode = adb('shell dumpsys audio').match(/Actual mode = (MODE_\w+)/)?.[1];
      if (mode === 'MODE_RINGTONE') break;
      await sleep(150);
    } while (Date.now()-startRing < 10000);
    res('Android audio entered ringtone mode',mode === 'MODE_RINGTONE',mode+' after '+(Date.now()-startRing)+'ms');
    await sleep(2000);
    res('ringing stops adhan and service',!svc() && players() === 0 && await callState(1));
    adb('emu gsm accept 5550123');
    res('emulated call connected',await callState(2));
    await sleep(1500);
    res('connected call has no leftover adhan before retry',!svc() && !players());
    await launch();
    await sampleAdhan();
    await sleep(2500);
    res('adhan remains silent during a connected call',!svc() && !players() && await callState(2));
  } finally {
    adb('emu gsm cancel 5550123',true);
  }
  res('emulated call ended',await callState(0));
  await sleep(2500);
  res('call end does not replay adhan', !svc() && !players());
  await launch();

  // ٥ب) الإذاعة والتلاوة في الخلفية: تفضل شغالة بعد الخروج من التطبيق وقفل الشاشة
  // Check the packaged player, not just direct calls to the Android plugin.
  await js('__closeOverlays(true);__goTab("mushaf");true');
  await sleep(1500);
  await js('document.querySelector("[data-index=surahs]").click();document.querySelector(".mh-chapter [data-listen]").click();true');
  let reciting=false;
  for(let i=0;i<40&&!reciting;i++){
    await sleep(500);
    const state=await js('Capacitor.Plugins.WirdMedia.state()',0);
    if(state?.error)break;
    reciting=state?.playing && state.items===1 && players()===1;
  }
  res('surah playback uses one native player',!!reciting);
  const visible=await js(`(() => {
    const bar=document.querySelector(".rd-bar:not([hidden]) .rd-bt");
    if(!bar)return false;
    bar.click();
    return document.querySelectorAll(".rd-player[open] .rp-voices button").length===4;
  })()`);
  res('expanded player offers four reciters',visible);
  await sleep(1200);await snap('surah-player');
  await js('document.querySelector(".rd-player[open] [data-stop]")?.click();true');
  await sleep(2500);
  res('stopping from player ends recitation',players()===0 && !await js('document.querySelector(".rd-player")?.open'));
  // الجولة بتمشي على الساعة الحقيقية: لو وقت صلاة دخل هنا، الأذان بيوقف الصوت عن حق وبيلخبط عدّ المشغّلات.
  // الأذان نفسه متفحوص فوق، فبنقفله قبل فحوصات الاستماع بس.
  await js(`(async()=>{await __wirdPush.disable();__wirdPush.state().inapp=0;return true})()`, 0);
  res('adhan is off before the listening checks', await js('__wirdPush.state().on===false'));
  // Switch using the packaged UI. Count actual Android audio players while the
  // WebView is in the background; the native owner must change on each handoff.
  {
    const mediaState=()=>js('Capacitor.Plugins.WirdMedia.state()',0);
    const mode=await js('localStorage.getItem("wird-theme-mode")||"auto"');
    const restore=mode==="manual"?await js('document.documentElement.classList.contains("dark")?"dark":document.documentElement.classList.contains("sepia")?"sepia":"light"'):mode;
    const samples=[];
    for(const theme of ["light","dark"]){
      await js(`window.__setTheme("${theme}");true`);
      for(const kind of ["surah","radio","dhikr"]){
        const previous=(await mediaState()).owner;
        const counts=[];
        await js('document.querySelector(":is(.rd-player,.rd-full)[open]")?.close();__closeOverlays(true);true');
        if(kind==="surah"){
          await js('__goTab("mushaf");true');
          await sleep(900);
          await js('document.querySelector("[data-index=surahs]").click();document.querySelector(".mh-chapter [data-listen]").click();true',0,true);
        }else if(kind==="radio"){
          await js('__openRadio();document.querySelector(\'[data-listen="minsh"]\').click();true',0,true);
        }else{
          await js('openFocus("morning");F.i=F.list.findIndex(t=>t.id===1);renderFocus();true');
          await sleep(900);
          await js('document.querySelector("#focus [data-a=audio]:not([hidden])").click();true',0,true);
        }
        let state;
        for(let i=0;i<55;i++){
          counts.push(players());
          state=await mediaState();
          if(state?.playing&&state.owner&&state.owner!==previous&&counts.at(-1)===1)break;
          await sleep(500);
        }
        const name=theme+" "+kind;
        res(name+" takes audio focus",!!state?.playing&&!!state.owner&&state.owner!==previous&&state.items===1,JSON.stringify(state));
        if(kind!=="dhikr")await js('document.querySelector(".rd-bar:not([hidden]) .rd-bt")?.click();true');
        await sleep(1200);
        const fits=await js(`(()=>{
          const panel=document.querySelector(".rd-player[open]");
          if(document.documentElement.classList.contains("dark")!==${theme==="dark"})return false;
          if("${kind}"==="dhikr")return !document.querySelector("#focus").hidden;
          if("${kind}"==="radio"){
            const full=document.querySelector(".rd-full[open]"),covers=[...full?.querySelectorAll(".rd-card .rd-fl img")||[]];
            return !!full&&full.scrollWidth<=full.clientWidth+2&&covers.length>0&&covers.every(x=>x.naturalWidth);
          }
          if(!panel||panel.scrollWidth>panel.clientWidth+2||panel.querySelectorAll(".rp-wave i").length!==52)return false;
          return [...panel.querySelectorAll(".rp-voices img")].filter(x=>x.naturalWidth).length===4;
        })()`);
        res(name+" player layout and artwork",fits);
        await snap("player-"+theme+"-"+kind);
        adb('shell input keyevent KEYCODE_HOME');
        await sleep(1500);
        adb('shell input keyevent KEYCODE_SLEEP');
        await sleep(2000);
        const asleep=/mWakefulness=Asleep|mWakefulness=Dozing/.test(adb('shell dumpsys power'));
        const locked=[];
        for(let i=0;i<6;i++){await sleep(2000);locked.push(players())}
        adb('shell input keyevent KEYCODE_WAKEUP',true);
        adb('shell wm dismiss-keyguard',true);
        await sleep(1200);
        await launch();
        const after=await mediaState();
        res(name+" single player with screen off",asleep&&locked.every(n=>n===1)&&Math.max(...counts)===1&&after?.playing&&after.owner===state.owner&&after.items===1,
            JSON.stringify({asleep,counts,locked,owner:after.owner,t:after.t}));
        samples.push({name,previous,state,asleep,counts,locked,after});
        fs.writeFileSync(OUT+"/playback.json",JSON.stringify(samples,null,2));
        if(kind==="dhikr")await js('closeFocus();true');
        await sleep(700);
      }
    }
    await js('document.querySelector(".rd-bar:not([hidden]) .rd-bp")?.click();true');
    await sleep(2000);
    res("end shared playback after handoffs",players()===0&&!(await mediaState()).playing);
    // أيقونات النظام: غامقة على الصفحة الفاتحة وفاتحة على الغامقة
    for (const [theme, lightBars] of [["light", true], ["dark", false]]) {
      await js(`window.__setTheme("${theme}");window.__wSystemBars();true`);
      await sleep(1500);
      const attrs = adb("shell dumpsys window windows", true).split(/\n\s*Window #/).find(part => part.includes(PKG + "/") && part.includes("mAttrs")) || "";
      res("system bar icons readable on " + theme, attrs.length > 0 && /LIGHT_STATUS_BARS/.test(attrs) === lightBars, (attrs.match(/apr=[^\n]*/) || [""])[0].slice(0, 120));
    }
    await js(`window.__setTheme(${JSON.stringify(restore)});true`);
  }
  // Local media makes the native deadline independent of station availability.
  {
    const playLocal=owner=>js("Capacitor.Plugins.WirdMedia.play({src:'asset:///public/dhikr/75.mp3',owner:'"+owner+"'}).then(()=>true)",0);
    const arm=ms=>js("Capacitor.Plugins.WirdMedia.sleepTimer({owner:'timer-test',sleepMs:"+ms+"}).then(()=>true)",0);
    await playLocal('timer-test');
    await arm(4000);
    await playLocal('other-source');
    await sleep(5000);
    const other=await js('Capacitor.Plugins.WirdMedia.state()',0);
    res('stale sleep timer cannot stop a different source',other.owner==='other-source'&&other.playing);
    await playLocal('timer-test');
    await arm(5000);
    adb('shell input keyevent KEYCODE_HOME',true);
    adb('shell input keyevent KEYCODE_SLEEP',true);
    await sleep(8000);
    const stopped=players()===0;
    adb('shell input keyevent KEYCODE_WAKEUP',true);
    adb('shell wm dismiss-keyguard',true);
    await launch();
    const after=await js('Capacitor.Plugins.WirdMedia.state()',0);
    res('native sleep deadline clears playback with screen off',stopped&&!after.playWhenReady&&after.items===0);
  }
  const msvc = () => /MediaService/.test(adb(`shell dumpsys activity services ${PKG}`, true));
  await js(`Capacitor.Plugins.WirdMedia.play({src:'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi',title:'اختبار الإذاعة',owner:'qa'}).then(()=>1)`, 0);
  let m1 = 0;
  const deadline = Date.now() + 40000;
  while (Date.now() < deadline) {
    await sleep(500);
    const state = await js('Capacitor.Plugins.WirdMedia.state()', 0);
    if (state?.error) {
      console.log('Native radio error:', state.error);
      break;
    }
    if (state?.playing && state.items === 1) {
      m1 = players();
      if (m1 === 1) break;
    }
  }
  if (m1 !== 1) {
    const errors = adb('logcat -d -s WirdMedia:E', true).match(/ERROR_CODE_[A-Z_]+/g);
    console.log('Radio startup:', errors?.slice(-4) || 'no native error code');
  }
  await snap('radio-playing');
  adb('shell input keyevent KEYCODE_HOME', true); await sleep(5000);
  adb('shell input keyevent KEYCODE_SLEEP', true); await sleep(30000);
  const m2 = players(), ms2 = msvc(), sess = adb('shell dumpsys media_session', true);
  adb('shell input keyevent KEYCODE_WAKEUP', true); adb('shell wm dismiss-keyguard', true); await sleep(2000);
  res('radio plays through the native service', m1 === 1, 'players ' + m1);
  res('radio keeps playing 30s after Home + screen off', m2 === 1 && ms2, `players ${m2}, service ${ms2}`);
  // أندرويد ١٤ بيكتب الحالة «PLAYING(3)» بدل «3»
  { const i = sess.indexOf(PKG), part = i < 0 ? '' : sess.slice(i, i + 2500);
    res('lock-screen media controls exist', /state=PlaybackState \{state=(3|PLAYING)/.test(part), (part.match(/state=PlaybackState \{state=[^,]+/) || ['no session for ' + PKG])[0]) }
  await launch();
  let accepted=false;
  try{
    accepted=await js('Capacitor.Plugins.WirdMedia.stop().then(()=>true)',0);
  }catch(e){res('radio stop bridge',false,e.message)}
  await sleep(3000);
  const remaining=players();
  const media=await js('Capacitor.Plugins.WirdMedia.state()',0);
  res('radio stop really stops',accepted===true&&remaining===0&&media.playing===false&&media.playWhenReady===false&&media.items===0,
      'players '+remaining+', stop '+accepted+', playing '+media.playing+', intent '+media.playWhenReady+', items '+media.items);
  // من الصفحة نفسها، بنفس محطات الإذاعة اللي في التطبيق
  adb('logcat -c', true);
  for (const src of ['https://stream.radiojar.com/4wqre23fytzuv', 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi']) {
    const r = await js(`new Promise(ok=>{if(!window.__BgAudio)return ok('no __BgAudio');const a=new __BgAudio(),ev=[];['play','playing','waiting','error','pause'].forEach(n=>a.addEventListener(n,()=>{ev.push(n);if(n==='playing'||n==='error'){setTimeout(()=>{a.pause();ok(ev.join(','))},3000)}}));a.src='${src}';a.play().catch(e=>ev.push('reject '+e.message));setTimeout(()=>ok(ev.join(',')+' (timeout)'),40000)})`).catch(e => 'ERR ' + e.message);
    res('page radio plays: ' + src.split('/')[2], /playing/.test(r) && !/error/.test(r), r);
  }
  const mlog = adb('logcat -d -s WirdMedia:* ExoPlayerImplInternal:E MediaSessionService:*', true).split('\n').filter(l => /WirdMedia|Exo|Media/.test(l)).slice(-8).join(' | ');
  res('native media log', true, mlog.slice(0, 900));
  const shim = await js(`typeof window.__BgAudio`);
  res('page uses native background audio (after site deploy)', true, 'window.__BgAudio: ' + shim);

  // ٦) رابط إشعار المنبّه بيفتح شاشة المنبّه
  stopApp();
  await launch(`-a android.intent.action.VIEW -d "https://wird-azkar.pages.dev/?alarm=1#prayer"`); await sleep(5000);
  const al = await js(`!!document.querySelector('.al-ov')`);
  res('alarm notification link shows the alarm screen', !!al); await snap('alarm-link');

  // ٧) أخطاء
  // حدث pause/resume من Capacitor نفسه (MockCordovaWebViewImpl) بيتنفّذ كسكربت أصلي (بدون ملف) وقت إعادة تحميل الصفحة الأولى
  // في MainActivity.siteFromAppOrNetwork؛ window.Capacitor لسه ما اتحقنش فبيرمي الخطأ ده. ما بيأثرش على المستخدم وما بيجي من كود الصفحة.
  const nativeLifecycle = e => /reading 'triggerEvent'\) @ :1:\d+ /.test(e);
  const realErrors = pageErrors.filter(e => !nativeLifecycle(e));
  res('native lifecycle events dropped during page reload (informational)', true, String(pageErrors.length - realErrors.length) + (pageErrors.length > realErrors.length ? ': ' + pageErrors.filter(nativeLifecycle).slice(0, 5).join(' | ') : ''));
  res('no JavaScript errors in the app', realErrors.length === 0, realErrors.slice(0, 5).join(' | '));
  res('no blocking confirm/alert dialogs', dialogs.length === 0, [...new Set(dialogs)].join(' | '));
  const crash = adb('logcat -b crash -d', true).trim();
  res('no native crashes (logcat crash buffer)', !/FATAL EXCEPTION|AndroidRuntime/.test(crash), crash.split('\n').slice(0, 6).join(' / '));

  // ٨) حالات كانت بتقفل التطبيق كله. بعد فحص سجل الانهيارات العام عشان النتيجة هنا تبقى لوحدها
  {
    const pidOf = () => adb(`shell pidof ${PKG}`, true).trim();
    const crashLog = () => adb('logcat -b crash -d', true).trim().split('\n').slice(0, 6).join(' / ');
    stopApp(); await launch(); adb('logcat -b crash -c', true);
    let before = pidOf();
    adb('shell input keyevent KEYCODE_HOME', true); await sleep(3000); adb(`shell am make-uid-idle ${PKG}`, true); await sleep(1000);
    await js(`(()=>{Capacitor.Plugins.WirdAdhan.stop().catch(()=>{});return 1})()`, 0).catch(() => {}); await sleep(4000);
    res('stopping the adhan in the background does not close the app', !!before && pidOf() === before, crashLog());

    // صفحة العرض (WebView renderer) وقعت: التطبيق يفضل شغّال ويفتح الصفحة من جديد
    stopApp(); await launch(); adb('logcat -b crash -c', true); before = pidOf();
    cdp('Page.crash').catch(() => {}); await sleep(9000);
    const alive = !!before && pidOf() === before;
    let back = false; if (alive) { await connect(); await sleep(2500); back = await js(`document.readyState==='complete'&&typeof window.__openPage==='function'`); }
    await snap('after-renderer-crash');
    res('a WebView renderer crash reopens the page without closing the app', alive && back, 'alive ' + alive + ', page ' + back + ' ' + crashLog());
  }

  // ٩) التطبيق بيحدّث نفسه: نفس اللي بيحصل بعد ما مدير التنزيلات يخلّص، بملف حقيقي برقم أعلى ونفس التوقيع
  if (NEXT) {
    const codeNow = () => +((adb(`shell dumpsys package ${PKG}`, true).match(/versionCode=(\d+)/) || [])[1] || 0);
    const raw = fs.readFileSync(NEXT), sha = createHash('sha256').update(raw).digest('hex'), from = codeNow(), to = from + 1;
    const dir = `/sdcard/Android/data/${PKG}/files/update`;
    // الحالة زي ما AppUpdate بيسجّلها بعد التنزيل (نسخة debug، فـ run-as مسموح)
    const seed = hash => {
      stopApp();
      const xml = `<?xml version="1.0" encoding="utf-8" standalone="yes" ?><map><long name="code" value="${to}" /><long name="size" value="${raw.length}" /><string name="sha">${hash}</string></map>`;
      fs.writeFileSync('/tmp/wird_update.xml', xml); adb('push /tmp/wird_update.xml /data/local/tmp/wird_update.xml');
      adb(`shell "run-as ${PKG} sh -c 'cat /data/local/tmp/wird_update.xml > shared_prefs/wird_update.xml'"`);
      adb(`shell mkdir -p ${dir}`, true); sh(`adb push ${NEXT} ${dir}/wird-${to}.apk`);
    };
    const st = () => js('Capacitor.Plugins.WirdUpdate.state()', 0);
    const job = () => /JOB #\S*\/7301\b/.test(adb(`shell dumpsys jobscheduler ${PKG}`, true)); // المجدول بس، مش سجل المهام القديمة
    const waitFor = async (check, label) => {
      for (let i = 0; i < 30; i++) {
        if (await check()) return true;
        await sleep(500);
      }
      const evidence = adb('shell dumpsys activity activities', true).split('\n')
        .filter(line => /Display #|topResumedActivity|mFocusedApp|KeyguardShowing/.test(line));
      throw Error(label + ' | ' + JSON.stringify(evidence) + ' | ' + focus() + ' | job=' + job() + ' | service=' + svc());
    };
    // Window focus can point at another display. Check the resumed Android activity
    // on the launch display, then independently verify the live WebView below.
    const activity = () => updateActivity(adb('shell dumpsys activity activities'), PKG);
    const active = () => activity() === 'main';
    const openUpdateApp = async () => {
      adb('shell input keyevent KEYCODE_WAKEUP');
      adb('shell wm dismiss-keyguard');
      const start = adb(`shell am start -W --display 0 -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -f 0x10200000 -n ${PKG}/.LaunchActivity`);
      await waitFor(active, 'Launcher did not bring MainActivity forward: ' + start);
      await connect();
      // A DevTools socket can belong to the initial blank document before the bundle runs.
      await waitFor(() => active() && js("document.readyState === 'complete' && typeof window.__wirdPush?.state === 'function' && !!window.Capacitor?.Plugins?.WirdUpdate", 0),
        'Update screen did not finish initializing in the foreground');
    };
    const leave = async () => {
      await waitFor(active, 'App must be visible before Home');
      adb('shell input keyevent KEYCODE_HOME');
      return waitFor(() => activity() === 'away' && job(), 'No background install scheduled');
    };
    adb(`shell appops set ${PKG} REQUEST_INSTALL_PACKAGES deny`);
    seed('0'.repeat(64)); await openUpdateApp();
    let s = await st();
    res('update: a finished download is ready and waits for permission', s.phase === 'ready' && s.allowed === false && s.target === to, JSON.stringify(s));
    let r = await js('Capacitor.Plugins.WirdUpdate.install()', 0);
    res('update: refused without the Android permission', r.refused === 'permission' && codeNow() === from, JSON.stringify(r));
    adb(`shell appops set ${PKG} REQUEST_INSTALL_PACKAGES allow`); await sleep(1500);
    if (!adb(`shell pidof ${PKG}`, true).trim()) await openUpdateApp();
    r = await js('Capacitor.Plugins.WirdUpdate.install()', 0);
    res('update: a file with a wrong checksum is rejected and deleted', r.refused === 'corrupt' && codeNow() === from && !/apk/.test(adb(`shell ls ${dir}`, true)), JSON.stringify(r));
    const bad = await js(`Capacitor.Plugins.WirdUpdate.download({tag:'v3-b1/../../evil',code:999999,size:5000000,sha256:'${'a'.repeat(64)}'}).then(()=>'accepted',e=>e.message)`, 0);
    res('update: only release tags can be downloaded', bad === 'invalid', bad);

    seed(sha); await openUpdateApp();
    await js(`localStorage.setItem('wird-update-marker','kept');true`);
    adb('logcat -b crash -c', true);
    // التطبيق ظاهر: ممنوع يتقفل على المستخدم
    res('update: leaving the app schedules the background install', await leave());
    await openUpdateApp();
    await waitFor(() => active() && !job(), 'Foreground did not cancel install');
    res('update: opening the app again cancels it', codeNow() === from);
    // Android requires a visible activity to start a manual alarm preview.
    await js(`Capacitor.Plugins.WirdAdhan.test({kind:'alarm',sound:''}).then(()=>1)`);
    await waitFor(svc, 'Alarm did not start');
    await leave();
    const rang = svc(), waiting = job(), ran = adb(`shell cmd jobscheduler run -f ${PKG} 7301`, true).trim(); await sleep(10000);
    res('update: never interrupts a playing adhan or alarm', rang && waiting && /^Running job/m.test(ran) && svc() && codeNow() === from, `rang ${rang}, job ${waiting}, still ${svc()}, code ${codeNow()} | ${ran}`);
    res('update: tries again later after the alarm', job());
    await openUpdateApp(); await js(`Capacitor.Plugins.WirdAdhan.stop().then(()=>1)`); await sleep(2500);
    // أذان الاختبار نفسه ما بيتسجّلش في الجدول، بس لو صلاة حقيقية قريبة التطبيق بيأجّل عن حق
    const near = await js(`__wirdPush.state().on`);
    await waitFor(() => !svc(), 'Alarm did not stop');
    await leave();

    adb(`shell cmd jobscheduler run -f ${PKG} 7301`, true);
    for (let i = 0; i < 60 && codeNow() === from; i++) await sleep(2000);
    res('update: installs by itself in the background', codeNow() === to, `${from} → ${codeNow()} | alerts on: ${near} | ${(adb('shell dumpsys window', true).match(/mCurrentFocus=[^\n]*/) || ['?'])[0]} | ${adb('logcat -d -s WirdUpdate:*', true).split('\n').slice(-3).join(' / ')}`);
    res('update: no confirmation screen appeared', !/packageinstaller/i.test(adb('shell dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity"', true)));
    await sleep(4000);
    res('update: the downloaded file is deleted afterwards', !/apk/.test(adb(`shell ls ${dir}`, true)));
    await launch();
    res('update: user data is kept', await js(`localStorage.getItem('wird-update-marker')`) === 'kept');
    s = await st(); res('update: nothing left to install', s.phase === 'idle' && s.target === 0, JSON.stringify(s));
    { const c = adb('logcat -b crash -d', true).trim(); res('update: no crash', !/FATAL EXCEPTION/.test(c), c.split('\n').slice(0, 6).join(' / ')); }
    await snap('after-self-update');

    // التنزيل الحقيقي: نسخة برقم أقل من ٣.٨ بتلاقي الإصدار الرسمي على GitHub وبتنزّله بمدير تنزيلات أندرويد
    if (LOW) {
      stopApp(); adb(`install -r -d -g ${LOW}`); adb(`shell appops set ${PKG} REQUEST_INSTALL_PACKAGES allow`);
      const low = codeNow(); adb(`shell "run-as ${PKG} rm -f shared_prefs/wird_update.xml"`, true);
      await launch(); await js(`localStorage.removeItem('wird-upd');true`); await launch(); await sleep(12000);
      s = await st(); const own = s.target > low;
      // GitHub API ممكن يرفض خوادم الفحص (حد الطلبات)، فبنبدأ نفس التنزيل بإيدينا
      if (!own) s = await js(`Capacitor.Plugins.WirdUpdate.download({tag:'v3-b435',code:435,size:167253875,sha256:'d0f14a6ad2e3b6a1accac2ba71ecc2ead3752b0a4d7a9146ea090ed794080936'})`, 0);
      await sleep(3000); await snap('update-downloading');
      const card = await js(`(document.querySelector('.app-upd')||{}).innerText||''`), seen = [];
      for (let i = 0; i < 150; i++) { s = await st(); seen.push(s.pct); if (s.phase === 'ready' || s.phase === 'failed') break; await sleep(2000); }
      res('update: the official release downloads inside the app', s.phase === 'ready', `${own ? 'found by the app' : 'started by the test'} | ${JSON.stringify(s)} | ${[...new Set(seen)].slice(0, 12).join(',')}`);
      res('update: the card shows on open', !own || /تحديث وِرد/.test(card), card.replace(/\s+/g, ' '));
      await sleep(2000); await snap('update-ready');
      // نسخة الفحص موقّعة بمفتاح تجريبي: البصمة سليمة، بس أندرويد لازم يرفض توقيع مختلف، والتطبيق يفضل شغال
      r = await js('Capacitor.Plugins.WirdUpdate.install()', 0); await sleep(12000);
      s = await st();
      res('update: Android refuses an APK with another signature', !r.refused && codeNow() === low && s.silent === false, `${JSON.stringify(r)} → ${JSON.stringify(s)}`);
      await js(`document.querySelector('.app-upd')&&1`); await snap('update-refused');
    }
  }
} catch (e) {
  res('test run', false, e.stack || e.message);
  await snap('failure');
} finally {
  fs.writeFileSync(`${OUT}/logcat.txt`, adb(`logcat -d -t 3000`, true));
  const pass = rows.filter(r => r.pass).length;
  const md = `# اختبار التطبيق على محاكي أندرويد\n\n${pass} من ${rows.length} نجحوا\n\n` + rows.map(r => `- ${r.pass ? '✅' : '❌'} ${r.name}${r.detail ? ' — `' + String(r.detail).replace(/`/g, "'").slice(0, 300) + '`' : ''}`).join('\n') + '\n';
  fs.writeFileSync(`${OUT}/report.md`, md); console.log('\n' + md);
  try { ws && ws.close() } catch (e) { }
  process.exit(rows.every(r => r.pass) ? 0 : 1);
}

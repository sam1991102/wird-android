"""Black-box checks on a fresh CI emulator only. No WebView debug bridge."""
import subprocess as sp, os, time, re, pathlib, hashlib, json, base64
assert os.environ.get('GITHUB_ACTIONS')=='true'
D=pathlib.Path('results')
pkg='dev.pages.wird_azkar.app'
def adb(*args):
    return sp.check_output(['adb',*args],timeout=120).decode('utf8','replace').strip()
def sh(cmd):
    return adb('shell',cmd)
assert sh('getprop ro.kernel.qemu')=='1' or sh('getprop ro.boot.qemu')=='1'
def proof(name,data):
    print(name,data)
    (D/(name+'.txt')).write_text(str(data))
def wait(t=1.4):time.sleep(t)
def snap(name):
    (D/(name+'.png')).write_bytes(sp.check_output(['adb','exec-out','screencap','-p']))
def norm(t):return re.sub('[\u064b-\u065f\u200e\u200f\u2066-\u2069]','',t).strip()
def nodes(label):
    for _ in range(3):
        out=sh('am instrument -w qa.probe/.Probe')
        rows=json.loads(base64.b64decode(out.split('rows=')[1].splitlines()[0]))
        for n in rows:n[0]=norm(n[0])
        if any("Pixel Launcher isn't responding" in n[0] for n in rows):
            tap(*find(rows,'^Wait
    (D/(label+'.json')).write_text(json.dumps(rows,ensure_ascii=False))
    print(label,[(t[:48],x,y) for t,x,y,*_ in rows][:12])
    return rows
def tap(x,y):
    sh(f'input tap {x} {y}')
    wait()
def find(rows,pat,last=False):
    matches=[n for n in rows if re.search(pat,n[0])]
    return matches[-1 if last else 0] if matches else None
def hit(label,pat,last=False,scroll=0):
    for step in range(scroll+1):
        rows=nodes(label)
        n=find(rows,pat,last)
        if n:tap(*n[1:3]);return n[0]
        if step<scroll:sh('input swipe 360 1080 360 480 420');wait()
    raise AssertionError(label+' missing '+pat+' '+str(rows[-8:]))
def start():
    sh('am start -W -n '+pkg+'/.MainActivity')
    wait(6)
def package(code):
    p=sh('dumpsys package '+pkg)
    assert 'versionCode='+code+' ' in p
    path=sh('pm path '+pkg).splitlines()[0].split(':')[1]
    digest=sh('sha256sum '+path).split()[0]
    assert digest==hashlib.sha256(pathlib.Path('wird-'+code+'.apk').read_bytes()).hexdigest()
    proof('installed-'+code,digest)
    return re.search('firstInstallTime=([^\n]+)',p)[1].strip()
def permissions(label):
    p=sh('dumpsys package '+pkg)
    a=sh('cmd appops get '+pkg+' SCHEDULE_EXACT_ALARM')
    alarms=[l for l in sh('dumpsys alarm').splitlines() if pkg+'.FIRE' in l]
    proof('alarms-'+label,'\n'.join(alarms[:10]))
    state=['android.permission.POST_NOTIFICATIONS: granted=true' in p,'allow' in a,pkg in sh('dumpsys deviceidle whitelist'),bool(alarms)]
    proof('grants-'+label,state)
    return state
def setup():
    for i in range(10):
        name='setup'+str(i)
        a=nodes(name)
        snap(name);print(a[-5:])
        if find(a,'ابدأ وردك'):
            tap(*find(a,'ابدأ وردك')[1:3]);wait(4);return
        n=find(a,'^متابعة بمدينة|^فعل تنبيهات الأذان|^متابعة$|^Allow$|^السماح$')
        if not n:
            if find(a,'^الرئيسية$'):return
            wait(2);continue
        tap(*n[1:3]);wait(1)
    raise AssertionError('wizard')
def tab(label,name):
    hit(label,'^'+name+'$',True)
def saved(label,new=False):
    tab(label+'-radio','الإذاعة')
    if not new:hit(label+'-fav','^مفضلة$')
    a=nodes(label+'-kept')
    snap(label+'-radio')
    assert find(a,'المفضلة') and len([t for t,*_ in a if 'مكة المكرمة' in t])>=2
    tab(label+'-index','المصحف')
    hit(label+'-pages','^الصفحات$',scroll=3)
    if not new:hit(label+'-mark','احفظ رقم الصفحة',scroll=2)
    a=nodes(label+'-marks')
    snap(label+'-marks')
    assert find(a,'إزالة الصفحة من المحفوظات')
    proof('saved-'+label,'Makkah and Quran page')
def audio():
    uid=re.search(r'(?:userId|appId)=(\d+)',sh('dumpsys package '+pkg))[1]
    def count():
        return sum('AudioPlaybackConfiguration' in l and ('u/pid:'+uid+'/' in l or 'uid:'+uid+' ' in l) and 'state:started' in l for l in sh('dumpsys audio').splitlines())
    def check(k):
        counts=[]
        for i in range(45):
            counts.append(count())
            if counts[-1]==1 and len(counts)>2:break
            wait(.5)
        snap(k)
        sh('input keyevent KEYCODE_HOME')
        wait(2)
        sh('input keyevent KEYCODE_SLEEP')
        wait(2)
        asleep='mWakefulness=Asleep' in sh('dumpsys power') or 'mWakefulness=Dozing' in sh('dumpsys power')
        locked=[]
        for _ in range(6):
            wait(2)
            locked.append(count())
        session=sh('dumpsys media_session')
        (D/(k+'-session.txt')).write_text(session)
        sh('input keyevent KEYCODE_WAKEUP')
        sh('wm dismiss-keyguard')
        wait()
        start()
        proof(k,(counts,locked,asleep,count()))
        assert max(counts)==1 and locked==[1]*6 and asleep and count()==1
    hit('surahs','^السور$')
    hit('play','استمع إلى.*الفاتحة',scroll=3)
    check('recitation')
    tab('radio','الإذاعة')
    hit('station','محمد صديق المنشاوي',scroll=3)
    check('broadcast')
    tab('library','الأذكار')
    hit('morning','أذكار الصباح',scroll=2)
    hit('play-dhikr','^استماع$')
    check('dhikr')
    hit('stop','إيقاف الاستماع')
    wait(2)
    assert count()==0
    proof('stopped',count())
def run():
    wait(8);sh('wm size 720x1440');sh('wm density 300')
    print(adb('install','probe/probe.apk'))
    print(adb('install','wird-357.apk'))
    first=package('357')
    sh('pm grant '+pkg+' android.permission.POST_NOTIFICATIONS')
    sh('cmd appops set '+pkg+' SCHEDULE_EXACT_ALARM allow')
    sh('dumpsys deviceidle whitelist +'+pkg)
    start()
    setup()
    try:saved('before')
    except AssertionError as e:print(e);snap('before-error')
    before=permissions('before')
    sh('input keyevent KEYCODE_HOME')
    wait(2)
    print(adb('install','-r','wird-365.apk'))
    assert first==package('365')
    permissions('immediate')
    start()
    try:saved('after',True)
    except AssertionError as e:print(e);snap('after-error')
    after=permissions('after')
    audio()
    assert before==after and all(after) and (D/'saved-before.txt').exists() and (D/'saved-after.txt').exists()
try:run()
finally:
    (D/'crash.txt').write_text(sh('logcat -b crash -d'))
    snap('final')
    nodes('final')
)[1:3]);continue
        if rows:break
    (D/(label+'.json')).write_text(json.dumps(rows,ensure_ascii=False))
    print(label,[(t[:48],x,y) for t,x,y,*_ in rows][:12])
    return rows
def tap(x,y):
    sh(f'input tap {x} {y}')
    wait()
def find(rows,pat,last=False):
    matches=[n for n in rows if re.search(pat,n[0])]
    return matches[-1 if last else 0] if matches else None
def hit(label,pat,last=False,scroll=0):
    for step in range(scroll+1):
        rows=nodes(label)
        n=find(rows,pat,last)
        if n:tap(*n[1:3]);return n[0]
        if step<scroll:sh('input swipe 360 1080 360 480 420');wait()
    raise AssertionError(label+' missing '+pat+' '+str(rows[-8:]))
def start():
    sh('am start -W -n '+pkg+'/.MainActivity')
    wait(6)
def package(code):
    p=sh('dumpsys package '+pkg)
    assert 'versionCode='+code+' ' in p
    path=sh('pm path '+pkg).splitlines()[0].split(':')[1]
    digest=sh('sha256sum '+path).split()[0]
    assert digest==hashlib.sha256(pathlib.Path('wird-'+code+'.apk').read_bytes()).hexdigest()
    proof('installed-'+code,digest)
    return re.search('firstInstallTime=([^\n]+)',p)[1].strip()
def permissions(label):
    p=sh('dumpsys package '+pkg)
    a=sh('cmd appops get '+pkg+' SCHEDULE_EXACT_ALARM')
    alarms=[l for l in sh('dumpsys alarm').splitlines() if pkg+'.FIRE' in l]
    proof('alarms-'+label,'\n'.join(alarms[:10]))
    state=['android.permission.POST_NOTIFICATIONS: granted=true' in p,'allow' in a,pkg in sh('dumpsys deviceidle whitelist'),bool(alarms)]
    proof('grants-'+label,state)
    return state
def setup():
    for i in range(7):
        name='setup'+str(i)
        a=nodes(name)
        snap(name);print(a[-5:])
        if find(a,'ابدأ وردك'):
            tap(*find(a,'ابدأ وردك')[1:3]);wait(4);return
        n=find(a,'^متابعة بمدينة|^فعل تنبيهات الأذان|^متابعة$|^Allow$|^السماح$')
        if not n:
            if find(a,'^الرئيسية$'):return
            wait(2);continue
        tap(*n[1:3]);wait(1)
    raise AssertionError('wizard')
def tab(label,name):
    hit(label,'^'+name+'$',True)
def saved(label,new=False):
    tab(label+'-radio','الإذاعة')
    if not new:hit(label+'-fav','^مفضلة$')
    a=nodes(label+'-kept')
    snap(label+'-radio')
    assert find(a,'المفضلة') and len([t for t,*_ in a if 'مكة المكرمة' in t])>=2
    tab(label+'-index','المصحف')
    hit(label+'-pages','^الصفحات$',scroll=3)
    if not new:hit(label+'-mark','احفظ رقم الصفحة',scroll=2)
    a=nodes(label+'-marks')
    snap(label+'-marks')
    assert find(a,'إزالة الصفحة من المحفوظات')
    proof('saved-'+label,'Makkah and Quran page')
def audio():
    uid=re.search(r'(?:userId|appId)=(\d+)',sh('dumpsys package '+pkg))[1]
    def count():
        return sum('AudioPlaybackConfiguration' in l and ('u/pid:'+uid+'/' in l or 'uid:'+uid+' ' in l) and 'state:started' in l for l in sh('dumpsys audio').splitlines())
    def check(k):
        counts=[]
        for i in range(45):
            counts.append(count())
            if counts[-1]==1 and len(counts)>2:break
            wait(.5)
        snap(k)
        sh('input keyevent KEYCODE_HOME')
        wait(2)
        sh('input keyevent KEYCODE_SLEEP')
        wait(2)
        asleep='mWakefulness=Asleep' in sh('dumpsys power') or 'mWakefulness=Dozing' in sh('dumpsys power')
        locked=[]
        for _ in range(6):
            wait(2)
            locked.append(count())
        session=sh('dumpsys media_session')
        (D/(k+'-session.txt')).write_text(session)
        sh('input keyevent KEYCODE_WAKEUP')
        sh('wm dismiss-keyguard')
        wait()
        start()
        proof(k,(counts,locked,asleep,count()))
        assert max(counts)==1 and locked==[1]*6 and asleep and count()==1
    hit('surahs','^السور$')
    hit('play','استمع إلى.*الفاتحة',scroll=3)
    check('recitation')
    tab('radio','الإذاعة')
    hit('station','محمد صديق المنشاوي',scroll=3)
    check('broadcast')
    tab('library','الأذكار')
    hit('morning','أذكار الصباح',scroll=2)
    hit('play-dhikr','^استماع$')
    check('dhikr')
    hit('stop','إيقاف الاستماع')
    wait(2)
    assert count()==0
    proof('stopped',count())
def run():
    sh('wm size 720x1440');sh('wm density 300')
    print(adb('install','probe/probe.apk'))
    print(adb('install','wird-357.apk'))
    first=package('357')
    sh('pm grant '+pkg+' android.permission.POST_NOTIFICATIONS')
    sh('cmd appops set '+pkg+' SCHEDULE_EXACT_ALARM allow')
    sh('dumpsys deviceidle whitelist +'+pkg)
    start()
    setup()
    try:saved('before')
    except AssertionError as e:print(e);snap('before-error')
    before=permissions('before')
    sh('input keyevent KEYCODE_HOME')
    wait(2)
    print(adb('install','-r','wird-365.apk'))
    assert first==package('365')
    permissions('immediate')
    start()
    try:saved('after',True)
    except AssertionError as e:print(e);snap('after-error')
    after=permissions('after')
    audio()
    assert before==after and all(after) and (D/'saved-before.txt').exists() and (D/'saved-after.txt').exists()
try:run()
finally:
    (D/'crash.txt').write_text(sh('logcat -b crash -d'))
    snap('final')
    nodes('final')

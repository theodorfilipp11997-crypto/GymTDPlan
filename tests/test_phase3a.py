from playwright.sync_api import sync_playwright
import threading,functools,http.server,json,base64,struct,zlib
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('localhost',8767),functools.partial(Q,directory='/home/claude/GymTDPlan'));threading.Thread(target=srv.serve_forever,daemon=True).start()
def png():
    w=h=256;raw=b''.join(b'\x00'+bytes([22,18,34])*w for _ in range(h))
    def ch(t,d):c=struct.pack('>I',len(d))+t+d;return c+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b'')
TILE=png();res=[];errs=[]
def ok(n,c,d=''):res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,d)
U='http://localhost:8767/'
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,permissions=['geolocation'],geolocation={'latitude':52.52,'longitude':13.405});pg=ctx.new_page()
    pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    tiles=[0]
    def tile(r):tiles[0]+=1;r.fulfill(status=200,content_type='image/png',body=TILE)
    ctx.route('**/*.cartocdn.com/**',tile)
    cdp=ctx.new_cdp_session(pg);cdp.send('WebAuthn.enable');cdp.send('WebAuthn.addVirtualAuthenticator',{'options':{'protocol':'ctap2','transport':'internal','hasResidentKey':True,'hasUserVerification':True,'isUserVerified':True,'automaticPresenceSimulation':True}})
    pg.goto(U);pg.wait_for_timeout(1800)
    ok('Willkommen-Bildschirm','Willkommen' in pg.locator('#lock').inner_text())
    pg.screenshot(path='s_lock1.png')
    pg.click('[data-w=me]');pg.fill('#p1','kurz');pg.fill('#p2','kurz');pg.click('[data-go]');ok('Zu kurzes Passwort abgelehnt','mindestens 8' in pg.locator('#pe').inner_text())
    pg.fill('#p1','Geheim1234');pg.fill('#p2','Anders1234');pg.click('[data-go]');ok('Ungleiche Passwörter abgelehnt','nicht gleich' in pg.locator('#pe').inner_text())
    pg.fill('#p2','Geheim1234');pg.click('[data-go]');pg.wait_for_timeout(1500)
    ok('Profil angelegt, App entsperrt',pg.locator('#lock').count()==0 and pg.locator('h1').first.inner_text().startswith(('Guten','Hallo')))
    acct=json.loads(pg.evaluate("localStorage.getItem('gt_acct_me')"))
    ok('Fingerabdruck registriert (WebAuthn)','cred' in acct and len(acct['cred'])>10)
    ok('Passwort nur als Hash gespeichert','Geheim1234' not in json.dumps(acct) and len(acct['hash'])>20)
    pg.wait_for_timeout(400);pg.screenshot(path='s_home.png')
    # Sperren und mit Fingerabdruck entsperren
    pg.goto(U+'#/settings');pg.wait_for_timeout(500);pg.click('[data-s=lock]');pg.wait_for_timeout(2500)
    ok('Nach Sperren automatisch per Fingerabdruck entsperrt',pg.locator('#lock').count()==0)
    pg.evaluate("sessionStorage.clear()");pg.reload();pg.wait_for_timeout(1500)
    ok('Sperrbildschirm mit Fingerabdruck-Taste' ,pg.locator('[data-bio]').count()==1 or pg.locator('#lock').count()==0)
    if pg.locator('#lock').count():
        pg.screenshot(path='s_lock2.png');pg.fill('#pw','falsch');pg.click('[data-pw]');pg.wait_for_timeout(500);ok('Falsches Passwort abgelehnt','Falsches' in pg.locator('#pe').inner_text())
        pg.fill('#pw','Geheim1234');pg.click('[data-pw]');pg.wait_for_timeout(800);ok('Passwort entsperrt',pg.locator('#lock').count()==0)
    pg.evaluate("sessionStorage.clear()");pg.reload();pg.wait_for_timeout(1500)
    if pg.locator('#lock').count():
        pg.click('[data-bio]');pg.wait_for_timeout(1000)
    ok('Fingerabdruck entsperrt',pg.locator('#lock').count()==0)
    # Passwort-Pfad (Fingerabdruck dafür entfernen, damit kein Auto-Prompt entsperrt)
    pg.evaluate("(()=>{const a=JSON.parse(localStorage.gt_acct_me);delete a.cred;localStorage.gt_acct_me=JSON.stringify(a);sessionStorage.clear()})()");pg.reload();pg.wait_for_timeout(1200)
    ok('Ohne Fingerabdruck: Passwortfeld sichtbar',pg.locator('#pw').count()==1 and pg.locator('[data-bio]').count()==0);pg.screenshot(path='s_lock2.png')
    pg.fill('#pw','falsch');pg.click('[data-pw]');pg.wait_for_timeout(500);ok('Falsches Passwort abgelehnt','Falsches' in pg.locator('#pe').inner_text())
    for i in range(4):pg.fill('#pw','x'+str(i));pg.click('[data-pw]');pg.wait_for_timeout(300)
    pg.fill('#pw','Geheim1234');pg.click('[data-pw]');pg.wait_for_timeout(500);t=pg.locator('#pe').inner_text();ok('Nach 5 Fehlversuchen Sperre (auch richtiges Passwort wird blockiert)','warte' in t.lower(),t)
    pg.evaluate("(()=>{const a=JSON.parse(localStorage.gt_acct_me);a.lockUntil=0;a.fails=0;localStorage.gt_acct_me=JSON.stringify(a)})()");pg.reload();pg.wait_for_timeout(1000)
    pg.fill('#pw','Geheim1234');pg.click('[data-pw]');pg.wait_for_timeout(900);ok('Richtiges Passwort entsperrt',pg.locator('#lock').count()==0)
    # Seiten
    for r in ['hub','gym/plans','gym/lib','gym/hist','run','run/hist','body/map','food/today','food/rec','ai/coach','duo','universe','admin','settings','home']:
        pg.goto(U+'#/'+r);pg.wait_for_timeout(500);t=pg.locator('#view').inner_text();ok('Route '+r,len(t)>20 and 'konnte nicht' not in t)
    # Übungsanimation
    pg.goto(U+'#/gym/lib');pg.wait_for_timeout(500);pg.locator('.lib').first.click();pg.wait_for_timeout(500)
    n=pg.locator('.modal svg.fig.big animate').count();ok('Übungsanimation (SMIL) im Detail',n>10,n);ok('Start/Ende-Figuren + Fehler','Häufige Fehler' in pg.locator('.modal').inner_text() and pg.locator('.modal svg.fig.tiny').count()==2)
    pg.screenshot(path='s_ex.png');pg.click('[data-close]')
    # Plan
    pg.goto(U+'#/gym/edit/new');pg.wait_for_timeout(300);pg.fill('#pn','Push Tag');pg.select_option('#addsel','bench');pg.click('[data-a=add]');pg.select_option('#addsel','squat');pg.click('[data-a=add]');pg.click('[data-a=save]');pg.wait_for_timeout(600);pg.screenshot(path='s_plans.png')
    ok('Plan-Karte mit Figuren',pg.locator('.plan svg.tiny').count()>=2)
    # Karte
    pg.goto(U+'#/run');pg.wait_for_timeout(1200);ok('Kacheln der Karte geladen',tiles[0]>3 and pg.locator('.tl img.on').count()>2,tiles[0])
    pg.click('[data-a=loc]');pg.wait_for_timeout(800);ok('Standort-Marker',pg.locator('.mk.me').count()==1)
    pg.click('[data-a=plan]');box=pg.locator('#map').bounding_box()
    for dx,dy in [(-60,-40),(40,-60),(70,40)]:pg.mouse.click(box['x']+box['width']/2+dx,box['y']+box['height']/2+dy);pg.wait_for_timeout(150)
    ok('Route planen: 3 Punkte + Distanz','3' in pg.locator('#sheet').inner_text() and pg.locator('path.dash').count()==1,pg.locator('#sheet').inner_text().replace('\n',' ')[:80])
    pg.click('[data-a=done]');pg.wait_for_timeout(300);pg.screenshot(path='s_run1.png')
    pg.click('.tzoom [data-z="1"]');pg.wait_for_timeout(300)
    # GPS-Lauf simulieren
    pg.click('[data-a=start]');pg.wait_for_timeout(800)
    lat=52.52
    for i in range(14):
        lat+=0.0004;ctx.set_geolocation({'latitude':lat,'longitude':13.405+i*0.0002,'accuracy':5});pg.wait_for_timeout(450)
    d=pg.locator('#rd').inner_text();ok('GPS-Distanz wächst',float(d.replace(',','.'))>0.3,d+' km');pg.screenshot(path='s_run2.png')
    pg.click('[data-a=pause]');pg.wait_for_timeout(300);ok('Pause','▶' in pg.locator('.pbtn').inner_text());pg.click('[data-a=pause]');pg.wait_for_timeout(300)
    pg.click('[data-a=end]');pg.wait_for_timeout(900);ok('Lauf gespeichert → Aktivitäten','Aktivitäten' in pg.locator('h1').first.inner_text() and pg.locator('.act').count()==1)
    ok('Tempo-Balken (mini)',pg.locator('.act .mini i').count()>=4,pg.locator('.act .mini i').count());pg.screenshot(path='s_run3.png')
    pg.locator('.act').first.click();pg.wait_for_timeout(1000);ok('Detail-Karte mit Route',pg.locator('.modal path.glowline').count()==1);pg.screenshot(path='s_run4.png');pg.click('[data-close]')
    # Skill Tree
    pg.goto(U+'#/universe');pg.wait_for_timeout(600);ok('Skill-Tree-Grafik',pg.locator('svg.treesvg circle.tn').count()>=16);pg.screenshot(path='s_tree.png')
    # Admin-Sperre für David: zweites Profil
    pg.goto(U+'#/settings');pg.wait_for_timeout(400);pg.click('[data-s=lock]');pg.wait_for_timeout(1500)
    ok('Profil David anlegbar',pg.locator('[data-n=david]').count()==1)
    pg.click('[data-n=david]');pg.click('[data-w=david]');pg.fill('#p1','Davids12345');pg.fill('#p2','Davids12345');pg.uncheck('#pb') if pg.locator('#pb').count() else None;pg.click('[data-go]');pg.wait_for_timeout(1200)
    pg.goto(U+'#/admin');pg.wait_for_timeout(500);ok('David ohne Admin-Zugriff','Kein Zugriff' in pg.locator('#view').inner_text())
    pg.goto(U+'#/gym/plans');pg.wait_for_timeout(500);ok('Davids Daten getrennt','Noch kein Plan' in pg.locator('#view').inner_text())
    # Offline
    pg.goto(U+'#/home');pg.wait_for_timeout(2000);ctx.set_offline(True);pg.reload();pg.wait_for_timeout(1800);ok('Offline-Start',pg.locator('h1').count()>0 or pg.locator('#lock').count()>0);ctx.set_offline(False)
    b.close()
print('Konsolenfehler:',errs[:8]);print(sum(res),'/',len(res))

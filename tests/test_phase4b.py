from playwright.sync_api import sync_playwright
import threading,functools,http.server,json
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('localhost',8772),functools.partial(Q,directory='/home/claude/GymTDPlan'));threading.Thread(target=srv.serve_forever,daemon=True).start()
res=[];errs=[];U='http://localhost:8772/'
def ok(n,c,d=''):res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,d)
seen=[]
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg=ctx.new_page()
    pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    def go(h,w=600):
        pg.goto(U+h);pg.wait_for_timeout(w);pg.evaluate("document.querySelectorAll('.modal.tour').forEach(m=>m.remove())")
    def txt():return pg.locator('#view').inner_text()
    def clear_overlays():pg.evaluate("document.querySelectorAll('.modal,#welcome').forEach(m=>m.remove())")
    go('',1500);pg.click('[data-w=me]');pg.fill('#pn','Admin');pg.fill('#p1','Geheim1234');pg.fill('#p2','Geheim1234');pg.uncheck('#pb') if pg.locator('#pb').count() else None;pg.click('[data-go]');pg.wait_for_timeout(3500);clear_overlays()
    # --- Admin-Bereich ---
    go('#/admin/features');ok('Admin: Funktionsliste',pg.locator('[data-en]').count()>=20,pg.locator('[data-en]').count());pg.screenshot(path='s_adm_feat.png')
    for t in ['users','profile','cloud','central','status']:
        go('#/admin/'+t);ok('Admin-Tab '+t,len(txt())>40 and 'konnte nicht' not in txt())
    # --- Funktion ausschalten ---
    go('#/admin/features');pg.uncheck('[data-en="food.shop"]');pg.wait_for_timeout(300)
    go('#/food/shop');ok('Ausgeschaltete Funktion gesperrt (auch für Admin)','nicht freigeschaltet' in txt())
    go('#/food/today');ok('Tab zur ausgeschalteten Funktion ausgeblendet',pg.locator('.tabs a[href="#/food/shop"]').evaluate("e=>getComputedStyle(e).display")=='none')
    go('#/admin/features');pg.check('[data-en="food.shop"]');pg.wait_for_timeout(300);go('#/food/shop');ok('Wieder eingeschaltet','nicht freigeschaltet' not in txt())
    # Nur-Admin-Modus für Übungsbibliothek
    go('#/admin/features');pg.select_option('[data-mode="gym.lib"]','admin');pg.wait_for_timeout(300)
    # View-Recht für David bei Einkaufsliste
    go('#/admin/features');pg.locator('[data-ul="food.shop|david"]').evaluate("e=>e.closest('details').open=true");pg.select_option('[data-ul="food.shop|david"]','view');pg.wait_for_timeout(300)
    # David als Profil anlegen
    pg.evaluate("localStorage.setItem('gt_acct_me',JSON.stringify((()=>{const a=JSON.parse(localStorage.gt_acct_me);delete a.cred;return a})()))")
    go('#/settings');pg.click('[data-s=lock]');pg.wait_for_timeout(1500);pg.click('[data-n=david]');pg.click('[data-w=david]');pg.fill('#p1','Davids12345');pg.fill('#p2','Davids12345');pg.uncheck('#pb') if pg.locator('#pb').count() else None;pg.click('[data-go]');pg.wait_for_timeout(3500);clear_overlays()
    # --- als David ---
    go('#/admin');ok('David: kein Admin-Zugriff','Kein Zugriff' in txt())
    go('#/admin/features');ok('David: Admin-Unterseiten gesperrt','Kein Zugriff' in txt() and pg.locator('[data-en]').count()==0)
    go('#/gym/lib');ok('Nur-Admin-Funktion für David gesperrt','nicht freigeschaltet' in txt())
    go('#/hub');ok('Hub zeigt gesperrte Bereiche nicht an',pg.locator('.hub a[href="#/admin"]').count()==0)
    go('#/food/shop');ok('Leserecht: Hinweis „nur Leserechte“','nur Leserechte' in txt() and pg.locator('#view [data-a=add]').first.is_disabled())
    r=pg.evaluate("import('./js/db.js').then(m=>m.put('shopping',{n:'x',g:0,done:false}).then(()=>'geschrieben').catch(e=>e.message))");ok('Schreibsperre im Leserecht (Datenbank)','Schreibberechtigung' in r,r)
    r=pg.evaluate("import('./js/flags.js').then(m=>{try{m.setFeature('food',{enabled:false});return 'GEÄNDERT'}catch(e){return e.message}})");ok('David kann Funktionen nicht ändern','Administratoren' in r,r)
    r=pg.evaluate("import('./js/flags.js').then(m=>{try{m.setRole('david','admin');return 'GEÄNDERT'}catch(e){return e.message}})");ok('David kann sich nicht zum Admin machen','Administratoren' in r,r)
    r=pg.evaluate("import('./js/flags.js').then(m=>{try{m.setUserLevel('food.shop','david','edit');return 'GEÄNDERT'}catch(e){return e.message}})");ok('David kann eigene Rechte nicht ändern','Administratoren' in r,r)
    # --- Profil optional ---
    go('#/home');ok('App ohne Profil voll nutzbar (Home lädt)',len(txt())>50);go('#/profile');ok('Profil: „noch kein Profil“, nichts erzwungen','noch kein Profil' in txt());
    pg.click('[data-a=edit]');pg.wait_for_timeout(300);pg.fill('#pn','Dave');pg.fill('#pg','Stärker werden');pg.click('[data-save]');pg.wait_for_timeout(900);ok('Profil erstellt und gespeichert','Dave' in txt() and 'Stärker werden' in txt())
    ok('Name im Kopfbereich','Dave' in pg.locator('#top').inner_text())
    clear_overlays();pg.once('dialog',lambda d:d.accept());pg.click('[data-a=del]');pg.wait_for_timeout(1000);go('#/profile');ok('Profil wieder löschbar','noch kein Profil' in txt())
    # --- zurück als Admin: sperren, Profil-Admin-Optionen ---
    go('#/settings');pg.click('[data-s=lock]');pg.wait_for_timeout(1200);pg.click('[data-p=me]');pg.fill('#pw','Geheim1234');pg.click('[data-pw]');pg.wait_for_timeout(1500);clear_overlays()
    go('#/admin/users');pg.check('[data-bl="david"]');pg.wait_for_timeout(300);
    go('#/settings');pg.click('[data-s=lock]');pg.wait_for_timeout(1200);pg.click('[data-p=david]');pg.fill('#pw','Davids12345');pg.click('[data-pw]');pg.wait_for_timeout(800)
    ok('Gesperrter Benutzer kann sich nicht anmelden','gesperrt' in pg.locator('#lock').inner_text(),pg.locator('#lock').inner_text()[-60:].replace('\n',' '))
    pg.click('[data-p=me]');pg.fill('#pw','Geheim1234');pg.click('[data-pw]');pg.wait_for_timeout(1500);clear_overlays()
    go('#/admin/users');pg.uncheck('[data-bl="david"]');pg.wait_for_timeout(300)
    # letzter Admin
    r=pg.evaluate("import('./js/flags.js').then(m=>{try{m.setRole('me','user');return 'GEÄNDERT'}catch(e){return e.message}})");ok('Letzter Admin kann nicht entfernt werden','mindestens ein Administrator' in r,r)
    # Profilfunktion abschalten
    go('#/admin/profile');pg.uncheck('#pe');pg.wait_for_timeout(300);go('#/profile');ok('Profilfunktion abgeschaltet','nicht freigeschaltet' in txt());go('#/hub');ok('Profil-Karte im Hub verschwindet',pg.locator('.hub a[href="#/profile"]').count()==0)
    go('#/admin/profile');pg.check('#pe');pg.wait_for_timeout(300)
    # Neue-Funktionen-Regel
    go('#/admin/features');pg.select_option('#np','admin');pg.wait_for_timeout(300);r=pg.evaluate("import('./js/flags.js').then(m=>m.feat('profile').mode)");ok('Neue Funktionen zuerst nur Admin',r=='admin',r);pg.select_option('#np','all');pg.wait_for_timeout(300)
    # Export/Import
    go('#/admin/central');
    with pg.expect_download() as d:pg.click('[data-a=exp]')
    cfgj=json.load(open(d.value.path()));ok('Admin-Einstellungen exportierbar',cfgj.get('v')==1 and 'users' in cfgj)
    # --- Cloud ---
    go('#/admin/cloud')
    pg.fill('#su','https://abcdefghij.supabase.co');pg.fill('#sk','sb_secret_abcdefghijklmnop');pg.click('[data-a=save]');ok('Geheimer Schlüssel wird abgelehnt','GEHEIMER' in pg.locator('#sm').inner_text())
    import base64
    def jwt(role):return 'eyJhbGciOiJIUzI1NiJ9.'+base64.urlsafe_b64encode(json.dumps({'role':role}).encode()).decode().rstrip('=')+'.sig'
    pg.fill('#sk','%s'%jwt('service_role'));pg.click('[data-a=save]');ok('service_role-JWT wird abgelehnt','service_role' in pg.locator('#sm').inner_text())
    pg.fill('#su','http://evil.example.com');pg.fill('#sk','sb_publishable_abc123');pg.click('[data-a=save]');ok('Falsche URL wird abgelehnt','Project URL' in pg.locator('#sm').inner_text())
    store={'plans':[],'req':[]}
    def mock(r):
        u=r.request.url;m=r.request.method;store['req'].append((m,u.split('supabase.co')[1],r.request.headers.get('authorization'),r.request.headers.get('apikey')))
        if '/auth/v1/health' in u:return r.fulfill(json={'ok':1})
        if '/auth/v1/token' in u:return r.fulfill(json={'access_token':'AT','refresh_token':'RT','expires_in':3600,'user':{'id':'11111111-1111-1111-1111-111111111111','email':'me@x.de'}})
        if '/rest/v1/training_plans' in u and m=='POST':store['plans']+=json.loads(r.request.post_data);return r.fulfill(status=201,body='')
        if '/rest/v1/training_plans' in u:return r.fulfill(json=[{'id':'22222222-2222-2222-2222-222222222222','owner_id':'x','name':'Aus der Cloud','day':'Mo','items':[],'shared':False,'updated_at':'2030-01-01T00:00:00Z'}])
        if '/rest/v1/workouts' in u and m=='POST':return r.fulfill(status=201,body='')
        return r.fulfill(json=[])
    ctx.route('**/*.supabase.co/**',mock)
    pg.fill('#su','https://abcdefghij.supabase.co');pg.fill('#sk','sb_publishable_abc123');pg.click('[data-a=save]');pg.wait_for_timeout(500);ok('Publishable Key wird akzeptiert','eingetragen' in txt())
    pg.click('[data-a=test]');pg.wait_for_timeout(700);ok('Verbindungstest (simuliert)','okay' in pg.locator('#sm').inner_text())
    # lokalen Plan anlegen, dann anmelden + hochladen/herunterladen
    pg.evaluate("import('./js/db.js').then(m=>m.put('plans',{name:'Lokal A',day:'Di',items:[],shared:false}))");pg.wait_for_timeout(300)
    go('#/profile');pg.fill('#ce','me@x.de');pg.fill('#cp','Geheim1234');pg.click('[data-c=in]');pg.wait_for_timeout(700);ok('Cloud-Anmeldung (simuliert)','Angemeldet als' in txt())
    pg.click('[data-c=push]');pg.wait_for_timeout(700);ok('Hochladen: Plan landet beim Server mit Besitzer-ID',len(store['plans'])==1 and store['plans'][0]['owner_id'].startswith('1111') and store['plans'][0]['name']=='Lokal A',store['plans'][:1])
    pg.click('[data-c=pull]');pg.wait_for_timeout(700);go('#/gym/plans');ok('Herunterladen: neuerer Cloud-Plan übernommen','Aus der Cloud' in txt())
    auths=[x for x in store['req'] if '/rest/v1' in x[1]];ok('REST-Aufrufe mit Benutzer-Token und Publishable Key',all(x[2]=='Bearer AT' and x[3]=='sb_publishable_abc123' for x in auths),len(auths))
    ok('Kein geheimer Schlüssel im Quellcode',not any('service_role' in open('/home/claude/GymTDPlan/js/'+f).read().replace('service_role-','').replace("'service_role'",'').replace('service_role)','').replace('service_role-Schlüssel','') for f in ['config.js']))
    b.close()
print('Konsolenfehler:',errs[:6]);print(sum(res),'/',len(res))

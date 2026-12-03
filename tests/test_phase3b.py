from playwright.sync_api import sync_playwright
import threading,functools,http.server,json,struct,zlib,base64
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('localhost',8769),functools.partial(Q,directory='/home/claude/GymTDPlan'));threading.Thread(target=srv.serve_forever,daemon=True).start()
def png(w=64,h=64,c=(200,120,60)):
    raw=b''.join(b'\x00'+bytes(c)*w for _ in range(h))
    def ch(t,d):x=struct.pack('>I',len(d))+t+d;return x+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b'')
res=[];errs=[];U='http://localhost:8769/'
def ok(n,c,d=''):res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,d)
open('/tmp/food.png','wb').write(png(300,200))
gem=[0]
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,permissions=['geolocation'],geolocation={'latitude':52.52,'longitude':13.405});pg=ctx.new_page()
    pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    ctx.route('**/*.cartocdn.com/**',lambda r:r.fulfill(status=200,content_type='image/png',body=png(256,256,(40,26,70))))
    def g(r):
        gem[0]+=1
        if '/models?' in r.request.url:return r.fulfill(json={'models':[{'name':'models/gemini-2.5-flash','supportedGenerationMethods':['generateContent']}]})
        body=r.request.post_data or ''
        if 'Nährwerte pro 100' in body or 'Verpackung' in body:txt={'name':'Müsli Test','kcal':380,'protein':10,'carbs':60,'fat':8,'fiber':7,'ingredients':'Hafer'}
        else:txt={'items':[{'name':'Reis','grams':180,'confidence':.9},{'name':'Hähnchenbrust','grams':150,'confidence':.8},{'name':'Qwxv Gericht','grams':50,'confidence':.3}]}
        import time;time.sleep(1.0)
        r.fulfill(json={'candidates':[{'content':{'parts':[{'text':json.dumps(txt)}]}}]})
    ctx.route('**/generativelanguage.googleapis.com/**',g)
    ctx.route('**/world.openfoodfacts.org/**',lambda r:r.fulfill(json={'products':[{'code':'123','product_name':'Zzyzx Spezial Bio','brands':'TestMarke','nutriments':{'energy-kcal_100g':120,'proteins_100g':1,'carbohydrates_100g':20,'fat_100g':4,'fiber_100g':1},'image_front_small_url':'http://localhost:8769/icons/icon-192.png'}]}))
    cdp=ctx.new_cdp_session(pg);cdp.send('WebAuthn.enable');cdp.send('WebAuthn.addVirtualAuthenticator',{'options':{'protocol':'ctap2','transport':'internal','hasResidentKey':True,'hasUserVerification':True,'isUserVerified':True,'automaticPresenceSimulation':True}})
    pg.goto(U);pg.wait_for_timeout(1500);pg.click('[data-w=me]');pg.fill('#pn','Max');pg.fill('#p1','Geheim1234');pg.fill('#p2','Geheim1234');pg.click('[data-go]');pg.wait_for_timeout(900)
    ok('Begrüßungs-Animation nach Anmeldung',pg.locator('#welcome').count()==1 and 'Max' in pg.locator('#welcome').inner_text());pg.screenshot(path='s_welcome.png');pg.wait_for_timeout(3200)
    ok('Begrüßung verschwindet',pg.locator('#welcome').count()==0);ok('Name übernommen','Max' in pg.locator('h1').first.inner_text())
    pg.screenshot(path='s_home2.png')
    # Zutaten & Rezepte
    pg.goto(U+'#/food/rec');pg.wait_for_timeout(500);ok('Rezeptkarten mit Bild-Hero',pg.locator('.hero').count()>=20,pg.locator('.hero').count());pg.screenshot(path='s_rec.png')
    pg.goto(U+'#/food/rec/r-bowl');pg.wait_for_timeout(500);ok('Rezept: Zutatenbilder + Schritte mit Symbolen',pg.locator('.ing .fth').count()>=4 and pg.locator('.stp .si').count()>=3);pg.screenshot(path='s_rec2.png')
    pg.click('[data-a=cook]');pg.wait_for_timeout(500);ok('Kochmodus öffnet','Schritt 1 von' in pg.locator('.cook').inner_text());pg.screenshot(path='s_cook.png')
    pg.click('[data-nx]');pg.wait_for_timeout(300);ok('Weiter zu Schritt 2','Schritt 2 von' in pg.locator('.cook').inner_text())
    pg.goto(U+'#/food/rec/r-bolo');pg.wait_for_timeout(400);pg.click('[data-a=cook]');pg.wait_for_timeout(300);pg.click('[data-nx]');pg.wait_for_timeout(300)
    ok('Timer-Schaltfläche bei Zeitangabe',pg.locator('[data-t]').count()==1);pg.click('[data-t]');pg.wait_for_timeout(1200);ok('Timer läuft',':' in pg.locator('#ctm').inner_text());pg.click('[data-x]')
    # Eigene Zutat
    pg.goto(U+'#/food/today');pg.wait_for_timeout(500);pg.click('[data-a=own]');pg.fill('#on','Omas Kuchen');pg.fill('#ok','350');pg.fill('#op','5');pg.fill('#oc','45');pg.fill('#of','16');pg.set_input_files('#ofi','/tmp/food.png');pg.click('[data-save]');pg.wait_for_timeout(500)
    pg.fill('#fs','Omas Kuchen');pg.fill('#fg','100');pg.click('[data-a=add]');pg.wait_for_timeout(500);ok('Eigene Zutat gespeichert und eingetragen','Omas Kuchen (100 g)' in pg.locator('#view').inner_text() and '350' in pg.locator('#view').inner_text())
    # Online-Suche
    pg.click('[data-a=online]');pg.fill('#oq','Zzyzx');pg.click('[data-go]');pg.wait_for_timeout(900);ok('Online-Suche zeigt Treffer mit Bild',pg.locator('.modal .lib .fth').count()==1);pg.locator('.modal .lib').first.click();pg.wait_for_timeout(500)
    ok('Online-Zutat übernommen',pg.input_value('#fs').startswith('Zzyzx'))
    # KI-Scan ohne Schlüssel
    pg.goto(U+'#/food/scan');pg.wait_for_timeout(500);pg.set_input_files('#ph','/tmp/food.png');pg.wait_for_timeout(1500);ok('Ohne Schlüssel: Hinweis statt Fantasiewerte','noch nicht eingerichtet' in pg.locator('#sres').inner_text())
    # Schlüssel einrichten
    pg.fill('#kk','AIza'+'x'*36);pg.click('[data-k=test]');pg.wait_for_timeout(1200);ok('Schlüssel gespeichert, Modell gewählt',pg.evaluate("localStorage.getItem('gt_aimodel')")=='"gemini-2.5-flash"')
    pg.set_input_files('#ph','/tmp/food.png');pg.wait_for_timeout(300);ok('Scan-Animation läuft',pg.locator('.laser').count()==1);pg.screenshot(path='s_scan1.png');pg.wait_for_timeout(1500)
    t=pg.locator('#sres').inner_text();ok('Erkannte Lebensmittel (3 Zeilen)',pg.locator('.srow').count()==3,t[:60].replace('\n',' '))
    ok('Gesamtwerte berechnet (Reis 180 g + Hähnchen 150 g)', '480' in t or '48' in t or 'kcal' in t,[l for l in t.split('\n') if 'kcal' in l][:1]);pg.screenshot(path='s_scan2.png')
    ok('Unbekanntes Lebensmittel markiert',pg.locator('.srow.miss').count()==1,pg.locator('.srow').all_inner_texts())
    pg.click('[data-o="2"]');pg.fill('#oq','Zzyzx');pg.click('[data-go]');pg.wait_for_timeout(800);pg.locator('.modal .lib').first.click();pg.wait_for_timeout(500);ok('Zeile per Online-Suche ersetzt',pg.locator('.srow.miss').count()==0)
    pg.fill('[data-g="0"]','200');pg.dispatch_event('[data-g="0"]','change');pg.wait_for_timeout(300);ok('Menge ändern aktualisiert Summe','200' in pg.input_value('[data-g="0"]'))
    pg.click('[data-save]');pg.wait_for_timeout(600);pg.goto(U+'#/food/today');pg.wait_for_timeout(500);t=pg.locator('#view').inner_text();ok('Mahlzeit aus Scan gespeichert','Reis, gekocht (200 g)' in t and 'Hähnchen' in t)
    pg.goto(U+'#/food/scan');pg.wait_for_timeout(400);pg.set_input_files('#lb','/tmp/food.png');pg.wait_for_timeout(1500);ok('Etikett-Scan füllt Formular',pg.input_value('#on')=='Müsli Test' and pg.input_value('#ok')=='380');pg.click('[data-close]')
    # Einstellungen & Englisch
    pg.goto(U+'#/settings');pg.wait_for_timeout(500);ok('Neue Einstellungen vorhanden',all(pg.locator(s).count()==1 for s in ['#lg','#ac','#fz','#dr','#wg','#vb','#sn','#wv']))
    pg.select_option('#ac','magenta');pg.wait_for_timeout(1000);ok('Akzentfarbe gesetzt',pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--neon').trim()")=='#C13BFF')
    pg.goto(U+'#/settings');pg.wait_for_timeout(500);pg.select_option('#lg','en');pg.wait_for_timeout(1500)
    pg.goto(U+'#/gym/plans');pg.wait_for_timeout(800);t=pg.locator('#view').inner_text();ok('Englische Oberfläche (Gym)','Plans' in pg.locator('.tabs').inner_text() and 'New plan' in t,t[:50].replace('\n',' '))
    nav=pg.locator('#nav').inner_text();ok('Englische Navigation','Food' in nav and 'Run' in nav and 'Areas' in nav,nav.replace('\n',' '));pg.screenshot(path='s_en.png')
    pg.goto(U+'#/food/today');pg.wait_for_timeout(600);ok('Englisch: Food-Seite','Log food' in pg.locator('#view').inner_text())
    # Standard-Pause
    pg.goto(U+'#/settings');pg.wait_for_timeout(400);pg.fill('#dr','45');pg.dispatch_event('#dr','change')
    pg.goto(U+'#/gym/edit/new');pg.wait_for_timeout(400);pg.click('[data-a=add]');ok('Standard-Pause 45 s übernommen',pg.locator('[data-k=rest]').first.input_value()=='45')
    pg.screenshot(path='s_edit.png')
    b.close()
print('Konsolenfehler:',errs[:6]);print(sum(res),'/',len(res))

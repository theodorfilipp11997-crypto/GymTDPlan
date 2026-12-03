from playwright.sync_api import sync_playwright
import threading,functools,http.server,json,struct,zlib
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('localhost',8771),functools.partial(Q,directory='/home/claude/GymTDPlan'));threading.Thread(target=srv.serve_forever,daemon=True).start()
res=[];errs=[];U='http://localhost:8771/'
def ok(n,c,d=''):res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,d)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']);ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,permissions=['camera','geolocation'],geolocation={'latitude':52.5,'longitude':13.4});pg=ctx.new_page()
    pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    def g(r):
        u=r.request.url
        if '/models?' in u:return r.fulfill(json={'models':[{'name':'models/gemini-2.5-flash','supportedGenerationMethods':['generateContent']}]})
        txt={'dish':'Hähnchen mit Reis und Brokkoli','items':[{'name':'Reis, gekocht','grams':180,'confidence':.9},{'name':'Hähnchenbrust, gegart','grams':150,'confidence':.85},{'name':'Brokkoli','grams':100,'confidence':.8}]}
        r.fulfill(json={'candidates':[{'content':{'parts':[{'text':json.dumps(txt)}]}}]})
    ctx.route('**/generativelanguage.googleapis.com/**',g)
    cdp=ctx.new_cdp_session(pg);cdp.send('WebAuthn.enable');cdp.send('WebAuthn.addVirtualAuthenticator',{'options':{'protocol':'ctap2','transport':'internal','hasResidentKey':True,'hasUserVerification':True,'isUserVerified':True,'automaticPresenceSimulation':True}})
    pg.goto(U);pg.wait_for_timeout(1500);pg.click('[data-w=me]');pg.fill('#p1','Geheim1234');pg.fill('#p2','Geheim1234');pg.click('[data-go]');pg.wait_for_timeout(3500)
    pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove());localStorage.setItem('gt_aikey','\"AIza"+"x"*36+"\"');localStorage.setItem('gt_aimodel','\"gemini-2.5-flash\"')")
    pg.goto(U+'#/food/scan');pg.wait_for_timeout(700)
    pg.click('[data-a=shot]');pg.wait_for_timeout(1500);ok('In-App-Kamera öffnet mit Live-Bild',pg.locator('.camm video').count()==1 and pg.evaluate("document.querySelector('.camm video').videoWidth")>0);pg.screenshot(path='s_cam.png')
    pg.click('[data-s]');pg.wait_for_timeout(2500)
    t=pg.locator('#sres').inner_text();ok('Gerichtname erkannt','Hähnchen mit Reis' in t or 'Hähnchen mit Reis' in pg.locator('#sres input').first.input_value(),t[:70].replace('\n',' '))
    ok('Zutaten mit kcal je Zutat',pg.locator('.srow').count()==3 and t.count('kcal')>=3,t.count('kcal'));pg.screenshot(path='s_scanres.png')
    pg.click('[data-rec]');pg.wait_for_timeout(900)
    pg.goto(U+'#/food/rec');pg.wait_for_timeout(700);ok('Scan als Rezept gespeichert','Hähnchen mit Reis' in pg.locator('#view').inner_text())
    pg.goto(U+'#/food/scan');pg.wait_for_timeout(600);ok('Scan-Verlauf zeigt Eintrag',pg.locator('#shist .card, #shist a, #shist button').count()>=1)
    # RPE
    pg.goto(U+'#/gym/edit/new');pg.wait_for_timeout(400);pg.fill('#pn','RPE Test');pg.select_option('#addsel','bench');pg.click('[data-a=add]');pg.click('[data-a=save]');pg.wait_for_timeout(600)
    pg.locator('a:has-text("Starten")').first.click();pg.wait_for_timeout(600);pg.fill('#lw','50');pg.select_option('#lrpe','8');pg.click('[data-a=set]');pg.wait_for_timeout(300)
    ok('RPE im Live-Modus vorhanden',pg.evaluate("JSON.parse(localStorage.gt_live).ex[0].done[0].rpe")==8)
    # Diagnose + Stimme
    pg.goto(U+'#/settings');pg.wait_for_timeout(600);pg.click('[data-s=diag]');pg.wait_for_timeout(1500);ok('Fingerabdruck-Check zeigt Ergebnisse',pg.locator('.modal .fl').count()>=3,pg.locator('.modal').inner_text()[:120].replace('\n',' '));pg.screenshot(path='s_diag.png')
    # Tablet-Layout
    pg.set_viewport_size({'width':900,'height':700});pg.goto(U+'#/hub');pg.wait_for_timeout(600);cols=pg.evaluate("getComputedStyle(document.querySelector('.hub')).gridTemplateColumns.split(' ').length");ok('Tablet: 4 Spalten',cols==4,cols)
    b.close()
print('Konsolenfehler:',errs[:6]);print(sum(res),'/',len(res))

from playwright.sync_api import sync_playwright
import threading,functools,http.server,struct,zlib
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('localhost',8770),functools.partial(Q,directory='/home/claude/GymTDPlan'));threading.Thread(target=srv.serve_forever,daemon=True).start()
def png(w=256,h=256,c=(40,26,70)):
    raw=b''.join(b'\x00'+bytes(c)*w for _ in range(h))
    def ch(t,d):x=struct.pack('>I',len(d))+t+d;return x+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b'')
U='http://localhost:8770/';errs=[];seen=set();bad=[]
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,permissions=['geolocation'],geolocation={'latitude':52.5,'longitude':13.4});pg=ctx.new_page()
    pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    ctx.route('**/*.cartocdn.com/**',lambda r:r.fulfill(status=200,content_type='image/png',body=png()))
    ctx.route('**/api.open-meteo.com/**',lambda r:r.fulfill(json={'current':{'temperature_2m':8,'weather_code':3,'wind_speed_10m':10}}))
    cdp=ctx.new_cdp_session(pg);cdp.send('WebAuthn.enable');cdp.send('WebAuthn.addVirtualAuthenticator',{'options':{'protocol':'ctap2','transport':'internal','hasResidentKey':True,'hasUserVerification':True,'isUserVerified':True,'automaticPresenceSimulation':True}})
    pg.goto(U);pg.wait_for_timeout(1500);pg.click('[data-w=me]');pg.fill('#p1','Geheim1234');pg.fill('#p2','Geheim1234');pg.click('[data-go]');pg.wait_for_timeout(3500)
    for t in pg.locator('.modal [data-close],.tour button').all()[:0]:pass
    todo=['hub','home','gym','run','body','food','ai','duo','universe','admin','settings'];
    while todo:
        r=todo.pop(0)
        if r in seen:continue
        seen.add(r);pg.goto(U+'#/'+r);pg.wait_for_timeout(500)
        if pg.locator('.modal.tour').count():pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())")
        t=pg.locator('#view').inner_text()
        if len(t)<15 or 'konnte nicht geladen' in t:bad.append((r,t[:80]))
        for h in pg.locator('.tabs a').evaluate_all("els=>els.map(e=>e.getAttribute('href'))"):
            if h and h.startswith('#/'):todo.append(h[2:])
    print('routes',len(seen),sorted(seen));print('BAD',bad);print('ERR',errs[:8])
    pg.goto(U+'#/settings');pg.wait_for_timeout(600);pg.screenshot(path='c_settings.png',full_page=True)
    pg.goto(U+'#/gym/lib');pg.wait_for_timeout(600);print('exercises listed',pg.locator('.lib').count())
    pg.goto(U+'#/food/rec');pg.wait_for_timeout(600);print('recipes listed',pg.locator('.card .hero').count())
    b.close()

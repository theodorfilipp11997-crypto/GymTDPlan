const V='gymtdplan-v6';
const FILES=['./js/cloud.js','./js/flags.js','./js/config.js','./js/areas/profile.js','./js/areas/adminx.js','./','./index.html','./css/app.css','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-192.png','./icons/maskable-512.png','./icons/apple-touch-icon.png',
'./js/runx.js','./js/main.js','./js/db.js','./js/ui.js','./js/data.js','./js/features.js','./js/map.js','./js/programs.js','./js/tour.js','./js/recipes2.js','./js/exercises2.js','./js/voice.js','./js/diet.js','./js/kcal.js','./js/i18n.js','./js/foods.js','./js/vision.js','./js/anim.js','./js/auth.js','./js/areas/home.js','./js/areas/gym.js','./js/areas/run.js','./js/areas/body.js','./js/areas/food.js','./js/areas/ai.js','./js/areas/duo.js','./js/areas/admin.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(h=>h||caches.match('./index.html'))))});

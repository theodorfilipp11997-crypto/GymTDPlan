// Bild-Analyse über die Gemini-API mit DEINEM eigenen Schlüssel (kostenloser Tarif möglich) + Online-Lebensmittelsuche (Open Food Facts).
// Die KI erkennt nur Lebensmittel und Mengen. Nährwerte werden danach aus der Lebensmittelliste berechnet.
import {S} from './db.js';
import {esc,toast,$} from './ui.js';
const B='https://generativelanguage.googleapis.com/v1beta';
export const cfg=()=>({key:S.get('aikey',''),model:S.get('aimodel','')});
export async function toJpeg(src,max=1024){const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=typeof src==='string'?src:URL.createObjectURL(src)});const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}
const err=async r=>{let m='';try{m=(await r.json()).error?.message||''}catch{}if(r.status===429)return'Das kostenlose Kontingent ist gerade aufgebraucht. Warte kurz oder versuche es später.';if(r.status===400&&/API key/i.test(m))return'Der API-Schlüssel ist ungültig.';if(r.status===403)return'Zugriff verweigert. Prüfe den Schlüssel und ob die Gemini-API für dein Projekt freigeschaltet ist.';return`Fehler ${r.status}: ${m.slice(0,160)}`};
export async function pickModel(key){const r=await fetch(`${B}/models?pageSize=200`,{headers:{'x-goog-api-key':key}});if(!r.ok)throw new Error(await err(r));const j=await r.json();
  const c=(j.models||[]).filter(m=>/flash/.test(m.name)&&!/(image|tts|live|lite|embed|audio|thinking|exp|robotics|computer)/.test(m.name)&&m.supportedGenerationMethods?.includes('generateContent')).map(m=>m.name.replace('models/',''));
  const ver=n=>(n.match(/\d+(\.\d+)?/)||[0])[0]*1;c.sort((a,b)=>ver(b)-ver(a)||(/preview/.test(a)?1:0)-(/preview/.test(b)?1:0));return c[0]||'gemini-flash-latest'}
async function gen(parts,schema){const{key,model}=cfg();if(!key)throw new Error('NOKEY');
  const r=await fetch(`${B}/models/${model||'gemini-flash-latest'}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts}],generationConfig:{responseMimeType:'application/json',responseSchema:schema,temperature:.2}})});
  if(!r.ok)throw new Error(await err(r));const j=await r.json(),t=j.candidates?.[0]?.content?.parts?.map(p=>p.text).join('')||'';try{return JSON.parse(t)}catch{throw new Error('Die KI-Antwort war nicht lesbar. Bitte nochmal versuchen.')}}
const img=d=>({inline_data:{mime_type:'image/jpeg',data:d.split(',')[1]}});
export async function analyzeMeal(dataUrl){
  const o=await gen([img(dataUrl),{text:'Du hilfst bei einem Ernährungstagebuch. Erkenne auf dem Foto das Gericht und jedes einzeln sichtbare Lebensmittel oder Getränk. Gib dish (kurzer deutscher Gerichtname, z. B. "Hähnchen mit Reis und Brokkoli") und items. Je item: name (deutscher, möglichst allgemeiner Name wie "Reis, gekocht" oder "Hähnchenbrust, gegart"), grams (geschätzte Menge in Gramm für die sichtbare Portion), confidence (0 bis 1). Gib KEINE Nährwerte an. Erfinde nichts, was nicht sichtbar ist.'}],
    {type:'OBJECT',properties:{dish:{type:'STRING'},items:{type:'ARRAY',items:{type:'OBJECT',properties:{name:{type:'STRING'},grams:{type:'INTEGER'},confidence:{type:'NUMBER'}},required:['name','grams']}}},required:['items']});
  return{dish:o.dish||'',items:(o.items||[]).filter(x=>x.name&&x.grams>0).slice(0,15)}}
export async function analyzeFridge(dataUrl){
  const o=await gen([img(dataUrl),{text:'Liste alle erkennbaren Lebensmittel auf dem Foto (z. B. Kühlschrank oder Vorratsschrank) als einfache deutsche Namen im Singular. Erfinde nichts.'}],
    {type:'OBJECT',properties:{items:{type:'ARRAY',items:{type:'STRING'}}},required:['items']});
  return(o.items||[]).slice(0,40)}
export async function chat(prompt,system){
  const{key,model}=cfg();if(!key)throw new Error('NOKEY');
  const r=await fetch(`${B}/models/${model||'gemini-flash-latest'}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text:prompt}]}]})});
  if(!r.ok)throw new Error(await err(r));const j=await r.json();return j.candidates?.[0]?.content?.parts?.map(p=>p.text).join('')||''}
export async function analyzeLabel(dataUrl){
  return gen([img(dataUrl),{text:'Lies die Verpackung. Gib name (Produktname, falls sichtbar), die Nährwerte pro 100 g (kcal, protein, carbs, fat, fiber; Zahlen, 0 wenn nicht lesbar) und ingredients (Zutatenliste als Text, leer wenn nicht sichtbar). Erfinde nichts: nicht lesbare Werte = 0.'}],
    {type:'OBJECT',properties:{name:{type:'STRING'},kcal:{type:'NUMBER'},protein:{type:'NUMBER'},carbs:{type:'NUMBER'},fat:{type:'NUMBER'},fiber:{type:'NUMBER'},ingredients:{type:'STRING'}},required:['kcal','protein','carbs','fat']})}
const norm=s=>s.toLowerCase().replace(/[(),.]/g,' ').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/\s+/g,' ').trim();
export function matchFood(name,foods){const q=norm(name);if(!q)return null;let best=null,bs=0;const qt=q.split(' ').filter(t=>t.length>2);
  for(const f of foods){const n=norm(f.n);let s=0;if(n===q)s=1;else if(n.startsWith(q)||q.startsWith(n))s=.85;else if(n.includes(q)||q.includes(n))s=.7;else{const nt=n.split(' ');const hit=qt.filter(t=>nt.some(x=>x.startsWith(t.slice(0,Math.max(4,t.length-2)))||t.startsWith(x.slice(0,Math.max(4,x.length-2))))).length;s=qt.length?hit/Math.max(qt.length,1)*.6:0}
    if(s>bs){bs=s;best=f}}return bs>=.5?best:null}
let calls=[];
export async function offSearch(q){const now=Date.now();calls=calls.filter(t=>now-t<60000);if(calls.length>=8)throw new Error('Zu viele Suchanfragen (Open Food Facts erlaubt 10 pro Minute). Bitte kurz warten.');calls.push(now);
  const r=await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=24&lc=de&fields=code,product_name,brands,nutriments,image_front_small_url`);
  if(!r.ok)throw new Error('Open Food Facts nicht erreichbar ('+r.status+')');const j=await r.json();
  return(j.products||[]).filter(p=>p.product_name&&p.nutriments&&p.nutriments['energy-kcal_100g']!=null).map(p=>{const n=p.nutriments;return{id:'off-'+p.code,n:p.product_name+(p.brands?' ('+p.brands.split(',')[0]+')':''),k:+n['energy-kcal_100g']||0,p:+n.proteins_100g||0,c:+n.carbohydrates_100g||0,f:+n.fat_100g||0,fi:+n.fiber_100g||0,img:p.image_front_small_url,off:1}})}
export function keyForm(host){
  const draw=()=>{const c=cfg();host.innerHTML=`<b>KI-Foto-Scan (Gemini)</b><small>Du brauchst einen eigenen API-Schlüssel von Google AI Studio (aistudio.google.com → „Get API key“). Es gibt einen kostenlosen Tarif mit Limits. Prüfe die aktuellen Limits und Datenschutzbedingungen von Google: Fotos werden zur Analyse an Google gesendet. Der Schlüssel wird nur auf diesem Gerät gespeichert.</small><label>API-Schlüssel<input id="kk" type="password" autocomplete="off" value="${esc(c.key)}" placeholder="AIza…"></label><div class="row"><button class="btn sm" data-k="test">Speichern und testen</button>${c.key?'<button class="btn sm danger" data-k="del">Schlüssel löschen</button>':''}</div><small id="ks">${c.key?(c.model?'Verbunden, Modell: '+esc(c.model):'Gespeichert, noch nicht getestet'):'Noch kein Schlüssel'}</small>`};
  draw();host.onclick=async e=>{const b=e.target.closest('[data-k]');if(!b)return;
    if(b.dataset.k==='del'){S.set('aikey',null);S.set('aimodel',null);draw();return}
    const k=$('#kk',host).value.trim();if(k.length<20)return toast('Bitte den vollständigen Schlüssel einfügen');S.set('aikey',k);$('#ks',host).textContent='Teste Verbindung …';
    try{const m=await pickModel(k);S.set('aimodel',m);draw();toast('Verbunden: '+m)}catch(x){$('#ks',host).textContent=x.message}}
}

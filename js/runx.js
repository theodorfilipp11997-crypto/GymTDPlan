// Lauf-Extras: GPX, Wetter, Schuhe, Intervalle
import {S} from './db.js';
const esc=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
export function toGpx(r){const pts=(r.pts||[]).map(p=>`<trkpt lat="${p.la}" lon="${p.lo}"><time>${new Date(p.t||Date.now()).toISOString()}</time></trkpt>`).join('');return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="GymTDPlan" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc('Lauf '+r.date)}</name><trkseg>${pts}</trkseg></trk></gpx>`}
export function download(name,text,type='application/gpx+xml'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const R=Math.PI/180,hv=(a,b)=>{const x=Math.sin((b.la-a.la)*R/2)**2+Math.cos(a.la*R)*Math.cos(b.la*R)*Math.sin((b.lo-a.lo)*R/2)**2;return 12742000*Math.asin(Math.sqrt(x))};
export function parseGpx(text){const d=new DOMParser().parseFromString(text,'application/xml');if(d.querySelector('parsererror'))throw new Error('Die Datei ist keine gültige GPX-Datei.');
  const raw=[...d.querySelectorAll('trkpt')].map(n=>({la:+n.getAttribute('lat'),lo:+n.getAttribute('lon'),t:Date.parse(n.querySelector('time')?.textContent||'')||0})).filter(p=>isFinite(p.la)&&isFinite(p.lo));
  if(raw.length<2)throw new Error('Keine Streckenpunkte in der Datei gefunden.');let dist=0;raw.forEach((p,i)=>{if(i)dist+=hv(raw[i-1],p);p.d=dist});
  const t0=raw[0].t,t1=raw.at(-1).t,sec=t0&&t1&&t1>t0?Math.round((t1-t0)/1000):Math.round(dist/1000*360),step=Math.max(1,Math.ceil(raw.length/300));
  return{date:t0?new Date(t0).toISOString().slice(0,10):new Date().toISOString().slice(0,10),km:Math.round(dist/10)/100,sec,pts:raw.filter((_,i)=>i%step===0),mode:'GPX-Import'}}
const WX={0:'☀️ klar',1:'🌤 meist klar',2:'⛅ wolkig',3:'☁️ bedeckt',45:'🌫 Nebel',48:'🌫 Nebel',51:'🌦 Nieselregen',53:'🌦 Nieselregen',55:'🌧 Regen',61:'🌧 Regen',63:'🌧 Regen',65:'🌧 starker Regen',71:'🌨 Schnee',73:'🌨 Schnee',75:'🌨 Schnee',80:'🌦 Schauer',81:'🌧 Schauer',82:'⛈ Starkregen',95:'⛈ Gewitter'};
export async function weather(la,lo){const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&current=temperature_2m,wind_speed_10m,weather_code`);if(!r.ok)throw new Error('Wetter nicht erreichbar');const c=(await r.json()).current;if(!c)throw new Error('Keine Wetterdaten');return `${WX[c.weather_code]||'🌡'} · ${Math.round(c.temperature_2m)} °C · Wind ${Math.round(c.wind_speed_10m)} km/h`}
export const shoes=()=>S.get('shoes',[]);
export const activeShoe=()=>S.get('shoeActive','');
export const ival=()=>({on:false,run:2,walk:1,...S.get('ival',{})});
export function phaseAt(sec,v){const cyc=(v.run+v.walk)*60,p=sec%cyc;return p<v.run*60?'run':'walk'}

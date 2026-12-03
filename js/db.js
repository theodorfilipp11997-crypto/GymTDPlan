// Lokale Datenbank (IndexedDB) + kleine Einstellungs-Helfer (localStorage)
const STORES=['plans','workouts','runs','sleep','checkins','measures','meals','recipes','foods','shopping','planner','missions','exercises','notes','scans','water','photos','routes','pantry','ratings'];
let _db;
const open=()=>_db||(_db=new Promise((res,rej)=>{const r=indexedDB.open('gymtdplan',2);r.onupgradeneeded=()=>{for(const s of STORES)if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s,{keyPath:'id'})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
const tx=async(s,m,f)=>{const d=await open();return new Promise((res,rej)=>{const t=d.transaction(s,m);const q=f(t.objectStore(s));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})};
export const S={get(k,d){try{const v=JSON.parse(localStorage.getItem('gt_'+k));return v??d}catch{return d}},set(k,v){if(v===null)localStorage.removeItem('gt_'+k);else localStorage.setItem('gt_'+k,JSON.stringify(v))}};
export const profile=()=>S.get('profile','me');
export const names=()=>S.get('names',{me:'Ich',david:'David'});
export const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
export const all=s=>tx(s,'readonly',o=>o.getAll());
export const mine=async s=>(await all(s)).filter(x=>x.owner===profile());
let guard=null;export const setWriteGuard=f=>{guard=f};const deny=s=>guard&&!guard(s)?Promise.reject(new Error('Keine Schreibberechtigung (nur Ansicht).')):null;
export const put=(s,o)=>{const d=deny(s);if(d)return d;o.id=o.id||uid();o.owner=o.owner||profile();o.updated=Date.now();return tx(s,'readwrite',x=>x.put(o)).then(()=>o)};
export const del=(s,id)=>{const d=deny(s);if(d)return d;return tx(s,'readwrite',o=>o.delete(id))};
export const wipe=async()=>{for(const s of STORES)await tx(s,'readwrite',o=>o.clear())};
export const dump=async()=>{const out={app:'GymTDPlan',exported:new Date().toISOString(),settings:{}};for(const s of STORES)out[s]=await all(s);for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('gt_'))out.settings[k]=localStorage.getItem(k)}return out};
export const STORE_NAMES=STORES;
export const wipeOwner=async id=>{for(const s of STORES)for(const o of await all(s))if(o.owner===id)await del(s,o.id)};
export const restore=async data=>{let n=0;for(const s of STORES)for(const o of data[s]||[]){if(o?.id){await tx(s,'readwrite',x=>x.put(o));n++}}for(const[k,v]of Object.entries(data.settings||{}))if(k.startsWith('gt_')&&!k.startsWith('gt_acct_')&&k!=='gt_aikey')localStorage.setItem(k,v);return n};

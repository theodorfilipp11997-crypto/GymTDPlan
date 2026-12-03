// Funktions- und Rechteverwaltung (lokal). Echte, serverseitige Durchsetzung kommt mit Supabase (siehe supabase/schema.sql).
// Wichtig: Lokale Einstellungen liegen im Browser des Geräts und sind ohne Server kein Schutz gegen jemanden, der die Browser-Werkzeuge benutzt.
import {S,profile} from './db.js';
export const USERS=['me','david'];
// [Schlüssel, Name, Gruppe, neu?]  – "neu" = von Updates dieser Erweiterung; folgt der Regel "Neue Funktionen"
export const REG=[
['gym','Gym Core (Pläne, Verlauf)','Bereiche'],['gym.live','Live-Training','Gym Core'],['gym.lib','Übungsbibliothek','Gym Core'],['gym.prog','Trainingsprogramme','Gym Core'],['gym.tools','Rechner & Werkzeuge','Gym Core'],
['food','Food & Nutrition','Bereiche'],['food.scan','Essens-Scanner (Kamera, KI)','Food'],['food.rec','Rezepte','Food'],['food.cook','„Was kann ich kochen?“','Food'],['food.plan','Wochenplaner','Food'],['food.shop','Einkaufsliste','Food'],
['run','Run & Explore (Karte, GPS)','Bereiche'],['body','Body & Health','Bereiche'],['body.photos','Fortschrittsfotos','Body'],['body.sleep','Schlaf','Body'],
['ai','AI Intelligence','Bereiche'],['ai.voice','Sprachbefehle','KI'],['duo','Duo Experience','Bereiche'],['universe','Fitness Universe','Bereiche'],
['profile','Optionales Benutzerprofil','Neu',1],['cloud','Cloud-Synchronisierung (Supabase)','Neu',1]];
export const LEVELS=['off','view','edit'],LBL={off:'Aus',view:'Nur ansehen',edit:'Ansehen & bearbeiten'},MODES={all:'Alle Benutzer',admin:'Nur Administratoren',selected:'Nur ausgewählte Benutzer'};
const ORD={off:0,view:1,edit:2},min=(a,b)=>ORD[a]<=ORD[b]?a:b;
const DEF=()=>({v:1,newPolicy:'all',features:{},users:{me:{role:'admin',blocked:false,editProfiles:[]},david:{role:'user',blocked:false,editProfiles:[]}},profile:{fields:{name:true,bio:true,avatar:true,goal:true,sport:true},visibleToDuo:true,adminEditsOthers:true}});
export function cfg(){const d=DEF(),c=S.get('admin_cfg',{})||{};return{...d,...c,users:{me:{...d.users.me,...c.users?.me},david:{...d.users.david,...c.users?.david}},profile:{...d.profile,...c.profile,fields:{...d.profile.fields,...c.profile?.fields}},features:c.features||{}}}
export const isAdmin=(uid=profile())=>cfg().users[uid]?.role==='admin';
export const isBlocked=(uid=profile())=>!!cfg().users[uid]?.blocked&&!isAdmin(uid);
const need=()=>{if(!isAdmin())throw new Error('Nur Administratoren dürfen Einstellungen ändern.')};
const save=c=>{S.set('admin_cfg',c);return c};
export const feat=(key,c=cfg())=>{const r=REG.find(x=>x[0]===key),d={enabled:true,mode:r?.[3]&&c.newPolicy==='admin'?'admin':'all',users:{}};return{...d,...c.features[key],users:{...c.features[key]?.users}}};
export function own(key,uid=profile(),c=cfg()){const f=feat(key,c);if(!f.enabled)return 'off';if(c.users[uid]?.blocked&&c.users[uid]?.role!=='admin')return 'off';if(c.users[uid]?.role==='admin')return 'edit';if(f.mode==='admin')return 'off';return f.users[uid]||(f.mode==='all'?'edit':'off')}
export function level(key,uid=profile()){const c=cfg();let l=own(key,uid,c);if(key.includes('.'))l=min(l,own(key.split('.')[0],uid,c));return l}
export const can=(key,needLv='view',uid=profile())=>ORD[level(key,uid)]>=ORD[needLv];
export function keyFor(a,sub){if(sub&&REG.some(r=>r[0]===a+'.'+sub))return a+'.'+sub;return REG.some(r=>r[0]===a)?a:null}
export function keyForHash(h){const m=String(h||'').replace(/^#\/?/,'').split('/');return keyFor(m[0],m[1])}
// ---- Änderungen (nur Administratoren) ----
export function setFeature(key,patch){need();const c=cfg();c.features[key]={...(c.features[key]||{}),...patch};return save(c)}
export function setUserLevel(key,uid,lv){need();const c=cfg(),f={...(c.features[key]||{})};f.users={...(f.users||{})};if(lv==='default')delete f.users[uid];else if(LEVELS.includes(lv))f.users[uid]=lv;c.features[key]=f;return save(c)}
export function setRole(uid,role){need();const c=cfg();if(!['admin','user'].includes(role))throw new Error('Ungültige Rolle');if(role!=='admin'&&c.users[uid].role==='admin'&&USERS.filter(u=>c.users[u].role==='admin').length<=1)throw new Error('Es muss mindestens ein Administrator bleiben.');c.users[uid].role=role;return save(c)}
export function setBlocked(uid,b){need();const c=cfg();if(b&&c.users[uid].role==='admin'&&USERS.filter(u=>c.users[u].role==='admin'&&!c.users[u].blocked).length<=1)throw new Error('Der letzte Administrator kann nicht gesperrt werden.');c.users[uid].blocked=!!b;return save(c)}
export function setEditProfiles(uid,target,on){need();const c=cfg(),l=new Set(c.users[uid].editProfiles||[]);on?l.add(target):l.delete(target);c.users[uid].editProfiles=[...l];return save(c)}
export function setPolicy(p){need();const c=cfg();c.newPolicy=p==='admin'?'admin':'all';return save(c)}
export function setProfileCfg(patch){need();const c=cfg();c.profile={...c.profile,...patch,fields:{...c.profile.fields,...patch.fields}};return save(c)}
export function resetCfg(){need();const d=DEF();S.set('admin_cfg',null);return d}
export const exportCfg=()=>{need();return cfg()};
export function importCfg(o){need();if(!o||typeof o!=='object'||o.v!==1||!o.users||!['admin','user'].includes(o.users.me?.role))throw new Error('Datei passt nicht zu den Admin-Einstellungen.');if(!USERS.some(u=>o.users[u]?.role==='admin'))throw new Error('Es muss mindestens ein Administrator enthalten sein.');return save(o)}
// Darf `viewer` das Profil von `target` bearbeiten?
export function canEditProfile(viewer,target){const c=cfg();if(!can('profile','edit',viewer))return false;if(viewer===target)return true;if(isAdmin(viewer))return !!c.profile.adminEditsOthers;return (c.users[viewer]?.editProfiles||[]).includes(target)}

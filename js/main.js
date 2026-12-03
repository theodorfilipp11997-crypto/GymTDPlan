import {$,cleanup,ic,esc,logError,modal,toast} from './ui.js';
import {S,profile,names,setWriteGuard} from './db.js';
import {level,keyFor,keyForHash,isAdmin,isBlocked,LBL} from './flags.js';
import {gate,lockNow,unlocked} from './auth.js';
import {startI18n,lang} from './i18n.js';
import {tour} from './tour.js';
import {speak,greeting} from './voice.js';
import {startKcalHide} from './kcal.js';
export const AREAS={gym:['GYM CORE','Pläne, Übungen, Live-Training'],ai:['AI INTELLIGENCE','Coach, Wochenplaner, Sprache'],body:['BODY & HEALTH','Muskeln, Schlaf, Erholung'],run:['RUN & EXPLORE','GPS- und manuelle Läufe'],duo:['DUO EXPERIENCE','Profile, Missionen'],universe:['FITNESS UNIVERSE','Level, Erfolge, Skill Tree'],admin:['ADMIN COMMAND','Status, Export, Protokoll'],food:['FOOD & NUTRITION','Mahlzeiten, Rezepte, Scanner']};
const MOD={home:'home',gym:'gym',run:'run',body:'body',food:'food',ai:'ai',duo:'duo',universe:'duo',admin:'admin',settings:'admin',profile:'profile'};
addEventListener('error',e=>logError(e.message));addEventListener('unhandledrejection',e=>logError(e.reason));
const root=$('#view');
function shell(){
  const n=names();
  $('#top').innerHTML=`<img src="icons/icon-192.png" alt=""><b>GymTDPlan</b><span class="sp"></span><a href="#/duo" aria-label="Profil wechseln">${(()=>{const pd=S.get('pdata_'+profile(),null);return pd?.avatar?`<img class="pav" src="${pd.avatar}" alt="">`:ic('duo')})()}${esc(S.get('pdata_'+profile(),null)?.name||n[profile()])}</a><a href="#/settings" aria-label="Einstellungen">${ic('gear')}</a>`;
  $('#nav').innerHTML=[['home','Home','home'],['gym','Gym','gym'],['food','Essen','food'],['run','Laufen','run'],['hub','Bereiche','hub']].map(([k,l,i])=>`<a href="#/${k}" data-k="${k}">${ic(i)}<span>${l}</span></a>`).join('');
}
function hub(){root.innerHTML=`<h1>Bereiche</h1><div class="hub">${Object.entries(AREAS).filter(([k])=>k==='admin'?isAdmin():level(k)!=='off').map(([k,[t,d]])=>`<a class="card" href="#/${k}">${ic(k)}<b>${t}</b><small>${d}</small></a>`).join('')}${level('profile')!=='off'?`<a class="card" href="#/profile">${ic('duo')}<b>MEIN PROFIL</b><small>Freiwillig: Name, Foto, Ziele</small></a>`:''}</div>`}
const allowedNav=()=>{document.querySelectorAll('#nav a').forEach(a=>{const k=keyForHash(a.getAttribute('href'));if(k&&level(k)==='off')a.style.display='none'})};
function prune(scope){scope.querySelectorAll('a[href^="#/"]').forEach(a=>{const h=a.getAttribute('href');if(h.startsWith('#/admin'))return;const k=keyForHash(h);if(k&&level(k)==='off')a.style.display='none'})}
function readonly(){window.__ro=true;const banner=()=>{if(root.querySelector('.robanner'))return;const b=document.createElement('div');b.className='card warn robanner';b.innerHTML='<small>🔒 Du hast für diesen Bereich nur Leserechte. Änderungen sind nicht möglich.</small>';root.prepend(b)};banner();const lock=()=>{banner();document.querySelectorAll('#view button,#view input,#view select,#view textarea,.modal button:not([data-close]),.modal input,.modal select,.modal textarea').forEach(e=>{e.disabled=true})};lock();const mo=new MutationObserver(lock);mo.observe(document.body,{childList:true,subtree:true});cleanup.fns.push(()=>mo.disconnect())}
async function route(){
  if(!unlocked())return;
  window.__rid=(window.__rid||0)+1;
  document.querySelectorAll('.modal').forEach(m=>m.remove());cleanup.run();root.onclick=root.onchange=root.oninput=root.onsubmit=null;
  const [a='home',...rest]=location.hash.replace(/^#\/?/,'').split('/');
  document.querySelectorAll('#nav a').forEach(x=>x.classList.toggle('on',x.dataset.k===a||(x.dataset.k==='hub'&&!['home','gym','food','run'].includes(a))));
  window.__ro=false;shell();allowedNav();
  try{
    const gk=a==='admin'?null:keyFor(a,rest[0]),lv=gk?level(gk):'edit';
    if(isBlocked()){root.innerHTML='<div class="card warn"><b>Zugang gesperrt</b><small>Der Administrator hat deinen Zugang gesperrt.</small></div>';return}
    if(lv==='off'){root.innerHTML=`<h1>Nicht verfügbar</h1><div class="card warn"><b>Diese Funktion ist für dich nicht freigeschaltet.</b><small>Der Administrator hat sie ausgeschaltet oder nicht für dich freigegeben.</small><a class="btn" href="#/home">Zur Startseite</a></div>`;return}
    if(a==='hub')hub();
    else{const m=await import(`./areas/${MOD[a]||'home'}.js`);const fn=(a==='universe'?m.universe:a==='settings'?m.settings:null)||m.default;await fn(root,rest)}
    prune(root);{const mo=new MutationObserver(()=>prune(root));mo.observe(root,{childList:true,subtree:true});cleanup.fns.push(()=>mo.disconnect())}
    if(lv==='view')readonly()
  }catch(e){logError(e);root.innerHTML=`<div class="card warn"><b>Diese Seite konnte nicht geladen werden.</b><small>${esc(e.message)}</small><a class="btn" href="#/home">Zur Startseite</a></div>`}
  root.classList.remove('enter');void root.offsetWidth;root.classList.add('enter');scrollTo(0,0);
}
setWriteGuard(()=>!window.__ro);
document.documentElement.dataset.motion=S.get('motion','on');
addEventListener('hashchange',route);
let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else if(hiddenAt&&S.get('lockmin',2)>=0&&Date.now()-hiddenAt>S.get('lockmin',2)*60000&&unlocked()){hiddenAt=0;lockNow().then(route)}});
const ACC={violett:['#8B35FF','#C13BFF'],magenta:['#C13BFF','#F06EC8'],indigo:['#6C5CFF','#A08CFF'],pink:['#E04FD0','#FF7AC8']};
const prefs=()=>{document.documentElement.dataset.theme=S.get('theme','dark');const a=ACC[S.get('accent','violett')]||ACC.violett,st=document.documentElement.style;st.setProperty('--neon',a[0]);st.setProperty('--lilac',a[1]);st.setProperty('--fs',S.get('fscale',1))};prefs();
function welcome(){const n=names()[profile()],en=lang()==='en',txt=en?`Welcome to GymTDPlan, ${n}`:`Willkommen bei der GymTDPlan-App, ${n}`;
  const w=document.createElement('div');w.id='welcome';w.innerHTML=`<img src="icons/icon-512.png" alt=""><h1>${en?'Welcome back':'Willkommen zurück'}</h1><p>${esc(n)}</p>`;document.body.append(w);setTimeout(()=>{w.style.opacity=0;setTimeout(()=>w.remove(),600)},S.get('motion','on')==='off'?600:2300);
  if(S.get('welcome_voice',true)){const say=()=>speak(greeting(n));if(navigator.userActivation?.hasBeenActive!==false)say();else addEventListener('pointerdown',say,{once:true})}}
shell();startI18n();startKcalHide();
setTimeout(()=>{const sp=$('#splash');sp.style.opacity=0;setTimeout(()=>sp.remove(),500)},S.get('motion','on')==='off'?0:900);
gate().then(()=>{prefs();const fresh=sessionStorage.getItem('gt_fresh');if(fresh){sessionStorage.removeItem('gt_fresh');welcome()}return route().then(()=>setTimeout(()=>tour(),fresh?2800:600))});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(logError);

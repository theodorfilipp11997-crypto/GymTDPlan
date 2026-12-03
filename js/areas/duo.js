import {put,del,mine,all,S,profile,names} from '../db.js';
import {$,esc,toast,modal,today,num,opts,weekStart,confetti,buzz} from '../ui.js';
import {lockNow} from '../auth.js';
export default async function(root){
  const n=names(),p=profile(),ms=await mine('missions');
  root.innerHTML=`<h1>Duo Experience</h1><div class="card warn"><b>Wichtig: nur lokal</b><small>Beide Profile liegen auf diesem Gerät. Es gibt noch keine Anmeldung, keine Rechteverwaltung und keine Synchronisierung zwischen eurer Handys. Das braucht das Konto-System mit Supabase (Phase 3 und 5). Schütze bitte nichts Privates auf diesem Weg.</small></div><div class="card glow"><b>Aktives Profil</b><div class="row">${['me','david'].map(k=>`<button class="btn sm ${k===p?'':'ghost'}" data-p="${k}">${esc(n[k])}</button>`).join('')}</div><label>Name dieses Profils<input id="pn" value="${esc(n[p])}"></label><button class="btn ghost" data-a="name">Namen speichern</button><small>Jedes Profil hat eigene Pläne, Trainings, Läufe, Mahlzeiten und Einstellungen in der lokalen Datenbank.</small></div><h3>Missionen (nur dieses Profil)</h3><div class="card"><label>Neue Mission<input id="mt" placeholder="z. B. 3 Trainings diese Woche"></label><label>Ziel (Anzahl)<input id="mg" type="number" min="1" value="3"></label><button class="btn" data-a="add">Mission anlegen</button></div>`+ms.map(m=>`<div class="card ${m.n>=m.g?'ok':''}"><b>${esc(m.t)}</b><small>${m.n} von ${m.g}${m.n>=m.g?' · geschafft':''}</small><div class="hbar"><i style="width:${Math.min(100,m.n/m.g*100)}%"></i></div><div class="row"><button class="btn sm" data-inc="${m.id}">+1</button><button class="btn sm danger" data-del="${m.id}">Löschen</button></div></div>`).join('');
  root.onclick=async e=>{const b=e.target.closest('[data-p],[data-a],[data-inc],[data-del]');if(!b)return;
    if(b.dataset.p){if(b.dataset.p!==p)lockNow().then(()=>location.reload());return}
    if(b.dataset.a==='name'){S.set('names',{...n,[p]:$('#pn').value.trim()||n[p]});toast('Gespeichert');location.reload()}
    if(b.dataset.a==='add'){const t=$('#mt').value.trim();if(!t)return toast('Bitte Titel eingeben');await put('missions',{t,g:Math.max(1,+$('#mg').value||1),n:0});location.hash='#/duo';location.reload()}
    if(b.dataset.inc){const m=ms.find(x=>x.id===b.dataset.inc);m.n++;await put('missions',m);if(m.n===m.g)toast('Mission geschafft!');location.reload()}
    if(b.dataset.del){await del('missions',b.dataset.del);location.reload()}};
}
const LV=x=>Math.floor(Math.sqrt(x/60))+1;
export async function stats(){
  const [w,r,c,s,m]=await Promise.all([mine('workouts'),mine('runs'),mine('checkins'),mine('sleep'),mine('meals')]);
  const km=r.reduce((a,x)=>a+x.km,0),prs=w.reduce((a,x)=>a+(x.prs?.length||0),0),xp=w.length*50+Math.round(km*10)+c.length*5+s.length*5+Math.min(m.length,100)*2+prs*25;
  return{w:w.length,r:r.length,km,c:c.length,s:s.length,m:m.length,prs,xp,lv:LV(xp)};
}
const T=(k,icon,th,fmt)=>th.map(n=>({id:k+n,i:icon,t:fmt(n),k,n}));
export const BADGES=[...T('w','🏋️',[1,5,10,25,50,100,250],n=>n+(n===1?' Training':' Trainings')),...T('r','👟',[1,5,10,25,50],n=>n+(n===1?' Lauf':' Läufe')),...T('km','🗺️',[5,10,25,50,100,250,500],n=>n+' km gelaufen'),...T('prs','🏆',[1,5,15,30],n=>n+(n===1?' Rekord':' Rekorde')),...T('s','😴',[7,30,60],n=>n+' Schlaf-Einträge'),...T('c','📝',[7,30],n=>n+' Check-ins'),...T('m','🍽️',[20,100,300],n=>n+' Mahlzeiten'),...T('scans','📷',[1,10,25],n=>n+' Foto-Scans'),...T('rec','👩‍🍳',[1,5,10],n=>n+' eigene Rezepte'),...T('water','💧',[3,7,30],n=>n+' Tage Wasser getrackt'),...T('streak','🔥',[3,7,14,30,60],n=>n+' Tage in Folge aktiv'),...T('photos','📸',[1,10],n=>n+' Fortschrittsfotos'),...T('plans','📋',[1,5],n=>n+(n===1?' eigener Plan':' eigene Pläne')),...T('lv','⭐',[5,10,20],n=>'Level '+n)];
export const ACH=BADGES.map(b=>[b.id,b.t,s=>(s[b.k]||0)>=b.n]);
const dayNum=s=>Math.floor(new Date(s+'T12:00')/864e5);
async function extra(st){
  const [w,r,c,s,m,wt,sc,rc,ph,pl]=await Promise.all(['workouts','runs','checkins','sleep','meals','water','scans','recipes','photos','plans'].map(mine));
  const days=new Set([...w,...r,...c,...s,...m,...wt.filter(x=>x.ml>0),...sc].map(x=>x.date)),arr=[...days].map(dayNum).sort((a,b)=>a-b);
  let best=0,run=0;arr.forEach((v,i)=>{run=i&&v===arr[i-1]+1?run+1:1;best=Math.max(best,run)});
  let cur=0,t=dayNum(today());if(!days.has(today()))t--;while(arr.includes(t)){cur++;t--}
  const T0=today(),w0=weekStart(),inW=x=>x.date>=w0;
  return{...st,scans:sc.length,rec:rc.length,water:wt.filter(x=>x.ml>0).length,photos:ph.length,plans:pl.length,streak:best,cur,
    q:{act:w.filter(x=>x.date===T0).length+r.filter(x=>x.date===T0).length,ck:c.filter(x=>x.date===T0).length,ml:wt.filter(x=>x.date===T0).reduce((a,x)=>a+x.ml,0),ml_:0,meals:m.filter(x=>x.date===T0).length,sl:s.filter(x=>x.date===T0).length,wk:w.filter(inW).length,km:r.filter(inW).reduce((a,x)=>a+x.km,0),cks:c.filter(inW).length}}}
export async function universe(root){
  const on=S.get('motion_on',true),st=await extra(await stats()),cur=BADGES.filter(b=>(st[b.k]||0)>=b.n),seen=S.get('ach2_'+profile(),null),nu=seen===null?[]:cur.filter(b=>!seen.includes(b.id));
  const next=LV(st.xp)**2*60,base=(LV(st.xp)-1)**2*60,q=st.q,wg=S.get('weekGoal',3),rg=S.get('runGoal',0)||10,dn=Math.floor(Date.now()/864e5);
  const DP=[['Bewege dich: Training oder Lauf',q.act,1],['Check-in ausfüllen',q.ck,1],['Wasser trinken (1,5 Liter)',q.ml,1500],['3 Mahlzeiten eintragen',q.meals,3],['Schlaf eintragen',q.sl,1],['Foto-Scan oder Mahlzeit eintragen',Math.min(q.meals,1),1]],daily=[0,1,2].map(i=>DP[(dn+i*2)%DP.length]),weekly=[[`${wg} Trainings`,q.wk,wg],[`${rg} km laufen`,q.km,rg],['5 Check-ins',q.cks,5]];
  const qrow=([t,v,g])=>`<div class="fl"><span>${v>=g?'✅':'⬜'} ${esc(t)}<div class="hbar" style="margin:6px 0 0"><i style="width:${Math.min(100,v/g*100)}%"></i></div></span><small>${num(Math.min(v,g),0)}/${num(g,0)}</small></div>`;
  root.innerHTML=`<h1>Fitness Universe</h1><label class="chk card"><input type="checkbox" id="mo" ${on?'checked':''}>Motivationselemente anzeigen (Level, Erfolge, Quests, Skill Tree)</label>`+(on?`<div class="card glow"><b>Level ${st.lv}</b><small>${st.xp} Erfahrungspunkte. Kein Ranking, kein Vergleich mit anderen.</small><div class="hbar"><i style="width:${(st.xp-base)/(next-base)*100}%"></i></div><small>Nächstes Level bei ${next} Punkten</small></div><div class="card streak"><span class="flame">🔥</span><span><b>${st.cur} ${st.cur===1?'Tag':'Tage'} in Folge aktiv</b><small>Rekord: ${st.streak}. Aktiv heißt: Training, Lauf, Check-in, Schlaf, Mahlzeit oder Wasser eingetragen. Pausen sind völlig okay.</small></span></div><h3>Tagesquests</h3><div class="card">${daily.map(qrow).join('')}</div><h3>Wochenquests</h3><div class="card">${weekly.map(qrow).join('')}</div><h3>Erfolge (${cur.length} von ${BADGES.length})</h3><div class="hbar"><i style="width:${cur.length/BADGES.length*100}%"></i></div><div class="bgrid">${BADGES.map(b=>{const u=(st[b.k]||0)>=b.n;return `<button class="bdg ${u?'on':''}" data-b="${esc(b.t)}|${u?1:0}|${Math.floor(st[b.k]||0)}|${b.n}"><span>${b.i}</span><small>${esc(b.t)}</small></button>`}).join('')}</div><h3>Skill Tree</h3><div class="card" id="tree"></div><div class="card warn"><small>Legendary Ranking, 3D Fitness World und Widget Center sind noch nicht implementiert.</small></div>`:'');
  if(on)tree(st,root);
  root.onchange=e=>{if(e.target.id==='mo'){S.set('motion_on',e.target.checked);universe(root)}};
  root.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;const[t,u,v,n]=b.dataset.b.split('|');toast(u==='1'?`✓ ${t}`:`${t}: noch ${n-v} bis dahin (aktuell ${v})`)};
  if(on&&seen===null)S.set('ach2_'+profile(),cur.map(b=>b.id));
  else if(on&&nu.length){S.set('ach2_'+profile(),cur.map(b=>b.id));confetti(80);buzz([100,60,100]);modal(`<div class="cin"><div class="orb" aria-hidden="true"><i></i><i></i></div><h2>Erfolg freigeschaltet</h2><p style="font-size:42px;margin:6px">${nu[0].i}</p><p>${esc(nu[0].t)}</p>${nu.length>1?`<small>und ${nu.length-1} weitere</small>`:''}</div>`)}
}

const BR=[['Konstanz','#C13BFF',s=>s.w,[3,10,25],['3 Trainings','10 Trainings','25 Trainings']],['Kraft','#F06EC8',s=>s.prs,[1,5,15],['1 Rekord','5 Rekorde','15 Rekorde']],['Ausdauer','#6C8CFF',s=>s.km,[1,10,50],['1 km','10 km','50 km']],['Erholung','#6EE7B7',s=>s.c+s.s,[3,14,40],['3 Einträge','14 Einträge','40 Einträge']],['Ernährung','#FFB86B',s=>s.m,[5,20,60],['5 Mahlzeiten','20 Mahlzeiten','60 Mahlzeiten']]];
function tree(st,root){
  const W=340,cx=W/2,xs=BR.map((_,i)=>34+i*68),ys=[90,160,230];let svg=`<svg viewBox="0 0 ${W} 290" class="treesvg" role="img" aria-label="Skill Tree"><circle cx="${cx}" cy="34" r="20" class="tn on" style="--c:#8B35FF"/><text x="${cx}" y="39" text-anchor="middle" class="tt">Start</text>`;
  BR.forEach(([n,c,f,th,lb],i)=>{const v=f(st);let prev=[cx,54];th.forEach((t,k)=>{const on=v>=t,x=xs[i],y=ys[k];svg+=`<line x1="${prev[0]}" y1="${prev[1]}" x2="${x}" y2="${y-17}" class="tl ${on?'on':''}" style="--c:${c}"/>`;prev=[x,y+17]});
    th.forEach((t,k)=>{const on=v>=t,x=xs[i],y=ys[k];svg+=`<g class="tg" data-n="${n}: ${lb[k]} ${on?'(freigeschaltet)':'(gesperrt, aktuell '+Math.floor(v)+')'}"><circle cx="${x}" cy="${y}" r="17" class="tn ${on?'on':''}" style="--c:${c}"/><text x="${x}" y="${y+4}" text-anchor="middle" class="tt">${on?'✓':k+1}</text></g>`});svg+=`<text x="${xs[i]}" y="268" text-anchor="middle" class="tb">${n}</text>`});
  $('#tree').innerHTML=svg+'</svg><small>Tippe einen Knoten an, um die Bedingung zu sehen.</small>';
  $('#tree').onclick=e=>{const g=e.target.closest('[data-n]');if(g)toast(g.dataset.n)};
}

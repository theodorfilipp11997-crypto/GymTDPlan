import {mine,names,profile} from '../db.js';
import {$,esc,ic,today,num,weekStart,fmtDur,$$} from '../ui.js';
const ring=(v,max,c,l,u)=>{const p=Math.max(0,Math.min(1,max?v/max:0)),R=34,C=2*Math.PI*R;return `<div class="rg"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="${R}" class="rbg"/><circle cx="42" cy="42" r="${R}" class="rfg" style="--c:${c}" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C*(1-p)}" transform="rotate(-90 42 42)"/></svg><b>${num(v)}</b><small>${l}${u?' '+u:''}</small></div>`};
import {insights} from './ai.js';
import {stats} from './duo.js';
import {S} from '../db.js';
const D=['So','Mo','Di','Mi','Do','Fr','Sa'];
export default async function(root){
  const [ws,rs,sl,ml,ps]=await Promise.all([mine('workouts'),mine('runs'),mine('sleep'),mine('meals'),mine('plans')]),w0=weekStart(),t=today();
  const wk=ws.filter(w=>w.date>=w0),km=rs.filter(r=>r.date>=w0).reduce((a,r)=>a+r.km,0),s7=sl.slice(-7),kc=ml.filter(m=>m.date===t).reduce((a,m)=>a+m.k,0),tp=ps.filter(p=>p.day===D[new Date().getDay()]),st=await stats(),tips=await insights(),live=S.get('live',null);
  const h=new Date().getHours(),g=h<11?'Guten Morgen':h<18?'Hallo':'Guten Abend';
  root.innerHTML=`<h1>${g}, ${esc(names()[profile()])}</h1>`+(live?`<a class="btn" href="#/gym/live">Laufendes Training fortsetzen · ${esc(live.name)}</a>`:'')+`<div class="card glow"><small>Heute</small>${tp.length?tp.map(p=>`<b style="font-size:20px">${esc(p.name)}</b><a class="btn" href="#/gym/live/${p.id}">Training starten</a>`).join(''):`<b style="font-size:20px">Kein Plan für heute</b><a class="btn" href="#/gym/plans">Pläne ansehen</a>`}</div><div class="card rings">${ring(wk.length,S.get('weekGoal',3),'#C13BFF','Trainings','')}${ring(km,S.get('runGoal',0)||10,'#6C8CFF','km laufen','')}${ring(s7.length?s7.reduce((a,x)=>a+x.h,0)/s7.length:0,8,'#6EE7B7','Std. Schlaf','')}</div><div class="card"><small>Heute gegessen (ungefähr)</small><b style="font-size:28px">${num(kc,0)} kcal</b></div>`+(S.get('motion_on',true)?`<a class="card" href="#/universe" style="text-decoration:none;color:inherit"><b>Level ${st.lv}</b><small>${st.xp} Punkte</small></a>`:'')+`<div class="card"><b>Coach TD</b>${tips.slice(0,2).map(x=>`<small style="display:block;margin-top:6px">${esc(x)}</small>`).join('')}</div><div class="row"><a class="btn sm ghost" href="#/food/today">Mahlzeit eintragen</a><a class="btn sm ghost" href="#/body/check">Check-in</a><a class="btn sm ghost" href="#/run">Lauf starten</a></div>`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.rfg',root).forEach(c=>c.style.strokeDashoffset=c.dataset.off)));
}

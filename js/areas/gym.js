import {all,put,del,mine,uid,S,profile} from '../db.js';
import {$,$$,esc,toast,modal,today,fmtDate,fmtDur,line,cleanup,num,opts,beep,buzz,confetti} from '../ui.js';
import {speak} from '../voice.js';
import {PROGRAMS} from '../programs.js';
import {EXERCISES,MUSCLES,EQUIP,MCOL} from '../data.js';
import {figure,info} from '../anim.js';
export const allEx=async()=>[...EXERCISES,...(await mine('exercises')).map(e=>({...e,custom:1}))];
const DAYS=['Mo','Di','Mi','Do','Fr','Sa','So'];
const tabs=c=>`<div class="tabs">${[['plans','Pläne'],['prog','Programme'],['lib','Übungen'],['live','Training'],['hist','Verlauf'],['tools','Rechner']].map(([k,l])=>`<a href="#/gym/${k}" class="${c===k?'on':''}">${l}</a>`).join('')}</div>`;
const estMin=p=>Math.round(p.items.reduce((s,i)=>s+i.sets*(40+i.rest),0)/60);
export default async function(root,[sub='plans',arg]){
  const ex=await allEx(),head='<h1>Gym Core</h1>'+tabs(sub==='edit'?'plans':sub);
  ({plans,edit,lib,live,hist,prog,tools}[sub]||plans)(root,head,ex,arg);
}
async function plans(root,head,ex){
  const ps=(await mine('plans')).sort((a,b)=>DAYS.indexOf(a.day||'')-DAYS.indexOf(b.day||'')||a.name.localeCompare(b.name));
  root.innerHTML=head+`<a class="btn" href="#/gym/edit/new">+ Neuer Plan</a>`+(ps.length?ps.map(p=>{const ms=[...new Set(p.items.map(i=>ex.find(e=>e.id===i.ex)?.m).filter(Boolean))];return `<div class="card plan" style="--c:${MCOL[ms[0]]||'#8B35FF'};--c2:${MCOL[ms[1]]||'#C13BFF'}"><div class="phead"><span class="pnum">${p.items.length}</span><span><b>${esc(p.name)}</b><small>${p.day?esc(p.day)+' · ':''}ca. ${estMin(p)} Min.${p.shared?' · für David markiert':''}</small></span></div><div>${ms.map(m=>`<span class="chip" style="border-color:${MCOL[m]}88">${m}</span>`).join('')}</div><div class="figs">${p.items.slice(0,4).map(i=>{const e=ex.find(x=>x.id===i.ex);return e?figure(e,{pose:'a',cls:'tiny'}):''}).join('')}</div><div class="row"><a class="btn sm" href="#/gym/live/${p.id}">Starten</a><a class="btn sm ghost" href="#/gym/edit/${p.id}">Bearbeiten</a><button class="btn sm ghost" data-a="dup" data-id="${p.id}">Duplizieren</button><button class="btn sm danger" data-a="del" data-id="${p.id}">Löschen</button></div></div>`}).join(''):'<div class="card"><b>Noch kein Plan</b><small>Lege einen eigenen Plan an oder lass im Bereich AI Intelligence einen Wochenplan erzeugen.</small></div>');
  root.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const p=ps.find(x=>x.id===b.dataset.id);
    if(b.dataset.a==='del'&&confirm(`Plan „${p.name}“ löschen?`)){await del('plans',p.id);toast('Plan gelöscht');plans(root,head,ex)}
    if(b.dataset.a==='dup'){await put('plans',{...p,id:undefined,name:p.name+' (Kopie)'});toast('Plan dupliziert');plans(root,head,ex)}};
}
async function edit(root,head,ex,id){
  let p=id&&id!=='new'?(await mine('plans')).find(x=>x.id===id):null;p=p||{name:'',day:'',items:[],shared:false};
  const sync=()=>{p.name=$('#pn').value;p.day=$('#pd').value;p.shared=$('#ps').checked};
  const draw=()=>{root.innerHTML=head+`<div class="card"><label>Name<input id="pn" value="${esc(p.name)}" placeholder="z. B. Full Body A"></label><label>Trainingstag<select id="pd"><option value="">–</option>${opts(DAYS,p.day)}</select></label><label class="chk"><input type="checkbox" id="ps" ${p.shared?'checked':''}>Für David markieren (nur Markierung, Teilen braucht später das Konto-System)</label></div>`+`<div class="card glow"><b>${p.items.length} Übungen · ${p.items.reduce((s,i)=>s+i.sets,0)} Sätze</b><small>ca. ${estMin(p)} Min. Trainingszeit</small></div>`+p.items.map((it,i)=>{const e=ex.find(x=>x.id===it.ex);return `<div class="card" style="border-left:4px solid ${MCOL[e?.m]||'#8B35FF'}"><div class="row" style="margin:0">${e?figure(e,{cls:'thumb'}):''}<span><b>${esc(e?.n||it.ex)}</b><small>${e?.m||''} · ${e?.e||''}</small></span></div><div class="grid3"><label>Sätze<input type="number" min="1" inputmode="numeric" data-i="${i}" data-k="sets" value="${it.sets}"></label><label>Wdh.<input type="number" min="1" inputmode="numeric" data-i="${i}" data-k="reps" value="${it.reps}"></label><label>Pause (s)<input type="number" min="0" step="15" inputmode="numeric" data-i="${i}" data-k="rest" value="${it.rest}"></label></div><div class="row"><button class="btn sm ghost" data-a="up" data-i="${i}">↑ Hoch</button><button class="btn sm ghost" data-a="down" data-i="${i}">↓ Runter</button><button class="btn sm danger" data-a="rm" data-i="${i}">Entfernen</button></div></div>`}).join('')+`<div class="card"><label>Übung hinzufügen<select id="addsel">${ex.map(e=>`<option value="${e.id}">${esc(e.n)} (${e.m})</option>`).join('')}</select></label><button class="btn ghost" data-a="add">Hinzufügen</button></div><button class="btn" data-a="save">Plan speichern</button>`};
  draw();
  root.oninput=e=>{const t=e.target;if(t.dataset.k)p.items[+t.dataset.i][t.dataset.k]=Math.max(0,+t.value||0)};
  root.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const i=+b.dataset.i,a=b.dataset.a;sync();
    if(a==='add'){p.items.push({ex:$('#addsel').value,sets:3,reps:10,rest:S.get('defrest',90)});draw()}
    if(a==='rm'){p.items.splice(i,1);draw()}
    if(a==='up'&&i>0){[p.items[i-1],p.items[i]]=[p.items[i],p.items[i-1]];draw()}
    if(a==='down'&&i<p.items.length-1){[p.items[i+1],p.items[i]]=[p.items[i],p.items[i+1]];draw()}
    if(a==='save'){if(!p.name.trim())return toast('Bitte einen Namen eingeben');if(!p.items.length)return toast('Füge mindestens eine Übung hinzu');await put('plans',p);toast('Plan gespeichert');location.hash='#/gym/plans'}};
}
async function lib(root,head,ex){
  const f=S.get('libf',{q:'',m:'',e:''});
  root.innerHTML=head+`<div class="card"><label>Suche<input id="fq" value="${esc(f.q)}" placeholder="Übung suchen"></label><div class="grid2"><label>Muskelgruppe<select id="fm"><option value="">Alle</option>${opts(MUSCLES,f.m)}</select></label><label>Equipment<select id="fe"><option value="">Alle</option>${opts(EQUIP,f.e)}</select></label></div></div><button class="btn ghost" data-a="new">+ Eigene Übung</button><div id="list"></div><div class="card warn"><small>Die Übungsfiguren sind selbst gezeichnete, vereinfachte Animationen (Seitenansicht) und keine Fotos oder Videos. Echte Foto-/Videoanleitungen sind noch nicht eingebunden.</small></div>`;
  const list=()=>{f.q=$('#fq').value;f.m=$('#fm').value;f.e=$('#fe').value;S.set('libf',f);const r=ex.filter(e=>(!f.m||e.m===f.m)&&(!f.e||e.e===f.e)&&e.n.toLowerCase().includes(f.q.toLowerCase()));$('#list').innerHTML=r.map(e=>`<a class="card lib" href="#" data-id="${e.id}" style="--c:${MCOL[e.m]}">${figure(e,{pose:r.length<=8?'anim':'a',cls:'thumb'})}<span><b>${esc(e.n)}</b><small>${e.m} · ${e.e} · ${e.l}${e.custom?' · eigene':''}</small></span></a>`).join('')||'<small>Keine Treffer.</small>'};list();
  root.oninput=e=>{if(e.target.id==='fq')list()};root.onchange=e=>{if(['fm','fe'].includes(e.target.id))list()};
  root.onclick=e=>{const b=e.target.closest('[data-a]');if(b?.dataset.a==='new')return newEx(root,head,ex);const c=e.target.closest('[data-id]');if(!c)return;e.preventDefault();const x=ex.find(v=>v.id===c.dataset.id);
    const alts=ex.filter(v=>v.m===x.m&&v.id!==x.id&&v.e!==x.e).slice(0,5);
    const I=info(x),m=modal(`<h2>${esc(x.n)}</h2><div class="stage">${figure(x,{cls:'big'})}</div><div>${I.muscles.map(k=>`<span class="chip" style="border-color:${MCOL[k]||'#8B35FF'}">${k}</span>`).join('')}<span class="chip">${x.e}</span><span class="chip">${x.l}</span></div><div class="grid2 sb"><div>${figure(x,{pose:'a',cls:'tiny'})}<b>Start</b><small>${esc(I.sa)}</small></div><div>${figure(x,{pose:'b',cls:'tiny'})}<b>Ende</b><small>${esc(I.sb)}</small></div></div><h3>Ausführung</h3><ol>${x.s.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><h3>Häufige Fehler</h3><ul>${I.err.map(s=>`<li>${esc(s)}</li>`).join('')}</ul><h3>Sicherheit</h3><p>${esc(x.t||'–')}</p><h3>Varianten mit anderem Equipment</h3><p>${alts.map(a=>esc(a.n)+' ('+a.e+')').join(', ')||'–'}</p>${x.custom?'<button class="btn danger" data-del>Eigene Übung löschen</button>':''}`);
    m.querySelector('[data-del]')?.addEventListener('click',async()=>{await del('exercises',x.id);m.remove();toast('Übung gelöscht');location.reload()})};
}
function newEx(root,head,ex){
  const m=modal(`<h2>Eigene Übung</h2><label>Name<input id="xn"></label><div class="grid2"><label>Muskelgruppe<select id="xm">${opts(MUSCLES)}</select></label><label>Equipment<select id="xe">${opts(EQUIP)}</select></label></div><label>Schwierigkeit<select id="xl">${opts(['Leicht','Mittel','Schwer'])}</select></label><label>Ausführung (ein Schritt pro Zeile)<textarea id="xs" rows="4"></textarea></label><label>Sicherheitshinweis<input id="xt"></label><button class="btn" data-save>Speichern</button>`);
  m.querySelector('[data-save]').onclick=async()=>{const n=$('#xn',m).value.trim();if(!n)return toast('Bitte Namen eingeben');await put('exercises',{id:'c-'+uid(),n,m:$('#xm',m).value,e:$('#xe',m).value,l:$('#xl',m).value,s:$('#xs',m).value.split('\n').filter(Boolean),t:$('#xt',m).value});m.remove();toast('Übung gespeichert');lib(root,head,await allEx())};
}
// ---------- Live Workout ----------
const el=L=>((L.paused?L.pausedAt:Date.now())-L.start-L.pausedTotal)/1000;
const lastSet=(hist,exId)=>{for(const w of hist.slice().sort((a,b)=>b.updated-a.updated))for(const s of w.sets.slice().reverse())if(s.ex===exId)return s;return null};
async function live(root,head,ex,arg){
  let L=S.get('live',null);
  if(!L&&!arg){const ps=await mine('plans');root.innerHTML=head+`<h3>Training starten</h3>`+ps.map(p=>`<a class="card" href="#/gym/live/${p.id}" style="text-decoration:none;color:inherit"><b>${esc(p.name)}</b><small>${p.items.length} Übungen · ca. ${estMin(p)} Min.</small></a>`).join('')+`<a class="btn ghost" href="#/gym/live/free">Freies Training ohne Plan</a>`;return}
  if(!L){const p=arg==='free'?{name:'Freies Training',items:[]}:(await mine('plans')).find(x=>x.id===arg);if(!p){location.hash='#/gym/live';return}
    L={name:p.name,start:Date.now(),paused:false,pausedAt:0,pausedTotal:0,i:0,rest:0,ex:p.items.map(i=>({...i,done:[]}))};S.set('live',L);history.replaceState(null,'','#/gym/live')}
  let wl;try{wl=await navigator.wakeLock?.request('screen')}catch{}cleanup.fns.push(()=>wl?.release());
  const hist=await mine('workouts'),save=()=>S.set('live',L);
  const draw=()=>{const c=L.ex[L.i],e=c&&ex.find(x=>x.id===c.ex),last=c&&lastSet(hist,c.ex),sug=c&&suggest(hist,c.ex,e,c.reps);
    root.innerHTML=head+`<div class="card live glow"><div class="big" id="el">${fmtDur(el(L))}</div><small>${esc(L.name)}${L.paused?' · pausiert':''}</small><div class="row" style="justify-content:center"><button class="btn sm ghost" data-a="pause">${L.paused?'Fortsetzen':'Pausieren'}</button><button class="btn sm danger" data-a="end">Beenden</button></div></div><div id="rest" class="card ok live hidden"><small>Pause</small><div class="big" id="rt">0:00</div><div class="row" style="justify-content:center"><button class="btn sm ghost" data-a="r15">+15 s</button><button class="btn sm ghost" data-a="rskip">Überspringen</button></div></div>`+
    (c?`<div class="card"><small>Übung ${L.i+1} von ${L.ex.length}</small><h2>${esc(e?.n||c.ex)}</h2><small>Satz ${Math.min(c.done.length+1,Math.max(c.sets,c.done.length+1))} von ${c.sets} · Ziel ${c.reps} Wdh.${last?` · zuletzt ${last.w} kg × ${last.r}`:''}</small>${sug&&!c.done.length?`<div class="sug">💡 ${esc(sug.msg)}</div>`:''}${c.done.map((d,i)=>`<div class="done">✓ Satz ${i+1}: ${d.w} kg × ${d.r}</div>`).join('')}<div class="grid2"><label>Gewicht (kg)<input id="lw" type="number" step="0.5" inputmode="decimal" value="${c.done.at(-1)?.w??sug?.w??last?.w??''}"></label><label>Wiederholungen<input id="lr" type="number" inputmode="numeric" value="${c.reps}"></label></div><label>RPE (Anstrengung 1–10, optional)<select id="lrpe"><option value="">–</option>${[6,7,8,9,10].map(v=>`<option>${v}</option>`).join('')}</select></label><button class="btn big" data-a="set">Satz abschließen</button><div class="row"><button class="btn sm ghost" data-a="prev">← Vorherige</button><button class="btn sm ghost" data-a="next">Nächste →</button><button class="btn sm ghost" data-a="alt">Alternative</button></div></div>`:'<div class="card"><b>Keine Übung im Training</b><small>Füge unten eine Übung hinzu.</small></div>')+
    `<div class="card"><label>Übung hinzufügen<select id="addsel">${ex.map(e=>`<option value="${e.id}">${esc(e.n)}</option>`).join('')}</select></label><button class="btn ghost" data-a="add">Hinzufügen</button></div>`;tick()};
  let fired=false;
  const tick=()=>{const a=$('#el');if(!a)return;a.textContent=fmtDur(el(L));const left=(L.rest-Date.now())/1000,r=$('#rest');if(left>0){r.classList.remove('hidden');$('#rt').textContent=fmtDur(Math.ceil(left));fired=false}else{r.classList.add('hidden');if(L.rest&&!fired){fired=true;buzz([200,100,200]);beep();if(S.get('voice_workout',true)){const c=L.ex[L.i];speak(`Pause vorbei. ${ex.find(x=>x.id===c?.ex)?.n||''}, Satz ${(c?.done.length||0)+1}`)}}}};
  draw();const iv=setInterval(tick,500);cleanup.fns.push(()=>clearInterval(iv));
  root.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,c=L.ex[L.i];
    if(a==='pause'){if(L.paused){L.pausedTotal+=Date.now()-L.pausedAt;L.paused=false}else{L.paused=true;L.pausedAt=Date.now()}save();draw()}
    if(a==='set'){const w=parseFloat($('#lw').value.replace(',','.'))||0,r=parseInt($('#lr').value)||0;if(!r)return toast('Bitte Wiederholungen eintragen');c.done.push({w,r,rpe:+($('#lrpe')?.value)||0,t:Date.now()});L.rest=Date.now()+(c.rest||0)*1000;if(c.done.length>=c.sets&&L.i<L.ex.length-1)L.i++;save();draw();toast('Satz gespeichert')}
    if(a==='r15'){L.rest=Math.max(L.rest,Date.now())+15000;save();tick()}
    if(a==='rskip'){L.rest=0;save();tick()}
    if(a==='prev'&&L.i>0){L.i--;save();draw()}
    if(a==='next'&&L.i<L.ex.length-1){L.i++;save();draw()}
    if(a==='add'){L.ex.push({ex:$('#addsel').value,sets:3,reps:10,rest:S.get('defrest',90),done:[]});if(L.ex.length===1)L.i=0;save();draw()}
    if(a==='alt'){const cur=ex.find(x=>x.id===c.ex),have=S.get('equip',EQUIP);const alts=ex.filter(v=>v.m===cur.m&&v.id!==cur.id&&have.includes(v.e)).slice(0,6);
      const m=modal(`<h2>Alternative zu ${esc(cur.n)}</h2><small>Gleiche Muskelgruppe, nur mit deinem Equipment (einstellbar unter AI Intelligence). Regelbasiert, kein KI-Modell.</small>${alts.map(v=>`<button class="btn ghost" data-r="${v.id}">${esc(v.n)} (${v.e})</button>`).join('')||'<p>Keine passende Alternative.</p>'}`);
      m.onclick=ev=>{const r=ev.target.closest('[data-r]');if(r){c.ex=r.dataset.r;c.done=[];save();m.remove();draw()}}}
    if(a==='end')finish();};
  async function finish(){const sets=L.ex.flatMap(c=>c.done.map(d=>({ex:c.ex,n:ex.find(x=>x.id===c.ex)?.n,m:ex.find(x=>x.id===c.ex)?.m,w:d.w,r:d.r,rpe:d.rpe||0})));
    if(!sets.length&&!confirm('Es wurden keine Sätze erfasst. Trotzdem beenden und verwerfen?'))return;
    if(sets.length){const prs=[];for(const id of new Set(sets.map(s=>s.ex))){const now=Math.max(...sets.filter(s=>s.ex===id).map(s=>s.w)),prev=Math.max(0,...hist.flatMap(w=>w.sets.filter(s=>s.ex===id).map(s=>s.w)));if(prev>0&&now>prev)prs.push(`${sets.find(s=>s.ex===id).n}: ${now} kg`)}
      const vol=sets.reduce((s,x)=>s+x.w*x.r,0),dur=Math.round(el(L));await put('workouts',{date:today(),name:L.name,dur,sets,vol,prs});
      S.set('live',null);if(prs.length){confetti(70);buzz([100,50,100,50,200])}modal(`<h2>Training gespeichert</h2><p>Dauer ${fmtDur(dur)} · ${sets.length} Sätze · Volumen ${num(vol,0)} kg</p>${prs.length?`<h3>Neue persönliche Rekorde</h3>${prs.map(p=>`<span class="chip pr">${esc(p)}</span>`).join('')}`:''}`).addEventListener('click',()=>{location.hash='#/gym/hist'})}
    else{S.set('live',null);location.hash='#/gym/plans'}}
}
async function hist(root,head,ex){
  const ws=(await mine('workouts')).sort((a,b)=>b.date.localeCompare(a.date)||b.updated-a.updated);
  const ids=[...new Set(ws.flatMap(w=>w.sets.map(s=>s.ex)))];
  root.innerHTML=head+(ws.length?`<div class="card"><label>Fortschritt (höchstes Gewicht je Training)<select id="xs">${ids.map(i=>`<option value="${i}">${esc(ex.find(x=>x.id===i)?.n||i)}</option>`).join('')}</select></label><div id="ch"></div></div>`+ws.map(w=>`<a href="#" class="card" data-id="${w.id}" style="text-decoration:none;color:inherit"><b>${esc(w.name)}</b><small>${fmtDate(w.date)} · ${fmtDur(w.dur)} · ${w.sets.length} Sätze · ${num(w.vol,0)} kg Volumen</small>${(w.prs||[]).map(p=>`<span class="chip pr">Rekord: ${esc(p)}</span>`).join('')}</a>`).join(''):'<div class="card"><b>Noch keine Trainings</b><small>Starte ein Live-Training, dann erscheint hier dein Verlauf.</small></div>');
  const ch=()=>{const id=$('#xs').value,pts=ws.slice().reverse().map(w=>{const s=w.sets.filter(x=>x.ex===id);return s.length?Math.max(...s.map(x=>x.w)):null}).filter(v=>v!==null);const last2=pts.slice(-2);$('#ch').innerHTML=line(pts)+(last2.length===2?`<p>Veränderung zum vorherigen Training: ${last2[1]-last2[0]>=0?'+':''}${num(last2[1]-last2[0])} kg</p>`:'')};if(ids.length){ch();root.onchange=e=>{if(e.target.id==='xs')ch()}}
  root.onclick=e=>{const c=e.target.closest('[data-id]');if(!c)return;e.preventDefault();const w=ws.find(x=>x.id===c.dataset.id);
    const m=modal(`<h2>${esc(w.name)}</h2><small>${fmtDate(w.date)} · ${fmtDur(w.dur)}</small>${[...new Set(w.sets.map(s=>s.ex))].map(id=>`<h3>${esc(w.sets.find(s=>s.ex===id).n||id)}</h3>${w.sets.filter(s=>s.ex===id).map((s,i)=>`<div class="fl"><span>Satz ${i+1}</span><b>${s.w} kg × ${s.r}</b></div>`).join('')}`).join('')}<button class="btn danger" data-del>Training löschen</button>`);
    m.querySelector('[data-del]').onclick=async()=>{if(confirm('Training löschen?')){await del('workouts',w.id);m.remove();hist(root,head,ex)}}};
}

function suggest(hist,id,e,target){const ws=hist.filter(w=>w.sets.some(s=>s.ex===id)).sort((a,b)=>b.date.localeCompare(a.date)||b.updated-a.updated);if(!ws.length)return null;const sets=ws[0].sets.filter(s=>s.ex===id),w=Math.max(...sets.map(s=>s.w));if(!(w>0))return null;
  const top=sets.filter(s=>s.w===w),ok=top.length>=2&&top.every(s=>s.r>=target),step=(e?.e==='Kurzhanteln'||e?.e==='Kettlebell')?2:2.5;
  return ok?{w:w+step,msg:`Letztes Mal ${w} kg × ${target}+ geschafft. Versuch ${w+step} kg (regelbasierter Vorschlag).`}:{w,msg:`Bleib bei ${w} kg und erreiche ${target} Wiederholungen (regelbasierter Vorschlag).`}}
async function prog(root,head,ex){
  const plansOf=p=>p.days.map(([day,name,items])=>({name:p.days.length>1?`${p.n}: ${name}`:p.n,day,items:items.map(([e,s,r,rest])=>({ex:e,sets:s,reps:r,rest})),shared:false}));
  root.innerHTML=head+PROGRAMS.map(p=>`<div class="card plan" style="--c:#8B35FF;--c2:#C13BFF"><div class="phead"><span class="pnum">${p.days.length}</span><span><b>${esc(p.n)}</b><small>${p.lv} · ${p.days.length>1?p.days.length+' Trainingstage':'Routine'}</small></span></div><small>${esc(p.d)}</small><div class="row"><button class="btn sm" data-save="${p.id}">Als Pläne speichern</button><button class="btn sm ghost" data-view="${p.id}">Ansehen</button>${p.days.length===1?`<button class="btn sm ghost" data-go="${p.id}">Jetzt starten</button>`:''}</div></div>`).join('')+'<div class="card warn"><small>Allgemeine Vorschläge für gesunde Erwachsene. Gewichte wählst du selbst; bei Beschwerden oder Vorerkrankungen sprich vorher mit Fachleuten.</small></div>';
  root.onclick=async e=>{const b=e.target.closest('[data-save],[data-view],[data-go]');if(!b)return;const p=PROGRAMS.find(x=>x.id===(b.dataset.save||b.dataset.view||b.dataset.go));
    if(b.dataset.view)return modal(`<h2>${esc(p.n)}</h2><small>${esc(p.d)}</small>${p.days.map(([d,n,it])=>`<h3>${d?d+' · ':''}${esc(n)}</h3>${it.map(([id,s,r])=>{const x=ex.find(v=>v.id===id);return `<div class="fl"><span class="ing">${figure(x,{pose:'a',cls:'thumb'})}<span>${esc(x.n)}<br><small>${x.e}</small></span></span><b>${s}×${r}</b></div>`}).join('')}`).join('')}`);
    const made=[];for(const pl of plansOf(p))made.push(await put('plans',pl));
    if(b.dataset.go){location.hash='#/gym/live/'+made[0].id;return}
    toast(`${made.length} ${made.length>1?'Pläne':'Plan'} gespeichert`);location.hash='#/gym/plans'};
}
function tools(root,head){
  root.innerHTML=head+`<div class="card glow"><b>1RM-Rechner</b><small>Schätzt dein Maximalgewicht für eine Wiederholung aus einem Satz (Näherung, kein Test).</small><div class="grid2"><label>Gewicht (kg)<input id="rw" type="number" step="0.5" inputmode="decimal"></label><label>Wiederholungen<input id="rr" type="number" inputmode="numeric"></label></div><div id="rres"></div></div><div class="card glow"><b>Hantelscheiben-Rechner</b><div class="grid2"><label>Zielgewicht (kg)<input id="pw" type="number" step="0.5" inputmode="decimal"></label><label>Stange (kg)<input id="pb" type="number" step="0.5" value="20"></label></div><div id="pres"></div></div>`;
  const rm=()=>{const w=parseFloat($('#rw').value.replace(',','.')),r=parseInt($('#rr').value);if(!(w>0)||!(r>0)||r>30){$('#rres').innerHTML='';return}const e1=w*(1+r/30),e2=r<37?w*36/(37-r):e1,m=(e1+e2)/2;
    $('#rres').innerHTML=`<div class="big" style="font-size:38px">${num(m,1)} kg</div><small>geschätztes 1RM (Epley ${num(e1,1)} · Brzycki ${num(e2,1)})</small>`+[[95,2],[90,4],[85,6],[80,8],[75,10],[70,12],[60,15]].map(([p,n])=>`<div class="fl"><span>${p} %</span><b>${num(m*p/100,1)} kg <small>≈ ${n} Wdh.</small></b></div>`).join('')};
  const pl=()=>{const t=parseFloat($('#pw').value.replace(',','.')),bar=parseFloat($('#pb').value.replace(',','.'))||20;if(!(t>bar)){$('#pres').innerHTML='<small>Zielgewicht muss über dem Stangengewicht liegen.</small>';return}let side=(t-bar)/2;const out=[];for(const p of [25,20,15,10,5,2.5,1.25])while(side>=p-1e-9){out.push(p);side-=p}
    const C={25:'#F06EC8',20:'#8B35FF',15:'#C13BFF',10:'#6C8CFF',5:'#6EE7B7',2.5:'#FFB86B',1.25:'#ddd'};let x=40;const svg=out.map((p,i)=>{const h=30+p*2.4,w=6+p/3,r=`<rect x="${x}" y="${60-h/2}" width="${w}" height="${h}" rx="3" fill="${C[p]}" class="plt" style="animation-delay:${i*.08}s"/>`;x+=w+2;return r}).join('');
    $('#pres').innerHTML=`<svg viewBox="0 0 240 120" class="plates"><rect x="0" y="56" width="240" height="8" rx="4" fill="#bbb"/><rect x="30" y="40" width="8" height="40" rx="2" fill="#999"/>${svg}</svg><div class="fl"><span>Pro Seite</span><b>${out.join(' + ')||'nur die Stange'} kg</b></div>${side>0.01?`<small>Rest ${num(side*2,2)} kg nicht mit Standardscheiben möglich (Ergebnis: ${num(t-side*2,2)} kg).</small>`:''}`};
  root.oninput=e=>{if(['rw','rr'].includes(e.target.id))rm();if(['pw','pb'].includes(e.target.id))pl()};
}

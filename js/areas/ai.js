import {put,mine,S} from '../db.js';
import {$,esc,toast,today,addDays,num,weekStart,opts} from '../ui.js';
import {EQUIP} from '../data.js';
import {allEx} from './gym.js';
import {chat} from '../vision.js';
const tabs=c=>`<div class="tabs">${[['coach','Coach'],['week','Wochenplaner'],['equip','Equipment'],['form','Technik-Check'],['voice','Sprache']].map(([k,l])=>`<a href="#/ai/${k}" class="${c===k?'on':''}">${l}</a>`).join('')}</div>`;
const head=c=>'<h1>AI Intelligence</h1>'+tabs(c)+'<div class="card warn"><small>Alle Auswertungen hier sind regelbasiert und laufen lokal auf deinem Gerät. Es ist noch kein KI-Sprachmodell angebunden. Keine medizinischen Diagnosen.</small></div>';
export async function insights(){
  const ws=await mine('workouts'),runs=await mine('runs'),ck=await mine('checkins'),ex=await allEx(),out=[],ws7=weekStart();
  const wk=ws.filter(w=>w.date>=ws7).length,d14=addDays(today(),-14),done=new Set(ws.filter(w=>w.date>=d14).flatMap(w=>w.sets.map(s=>s.m)));
  if(!ws.length&&!runs.length)out.push('Willkommen! Lege einen Plan an oder starte ein freies Training – danach kann ich Fortschritte auswerten.');
  else{out.push(`Diese Woche: ${wk} Training${wk===1?'':'s'}.`);
    const miss=['Brust','Rücken','Beine','Schultern','Core'].filter(m=>!done.has(m));if(ws.length&&miss.length)out.push(`In den letzten 14 Tagen ohne Sätze: ${miss.join(', ')}.`);
    const pr=ws.slice().sort((a,b)=>b.updated-a.updated).find(w=>w.prs?.length);if(pr)out.push(`Letzter Rekord: ${pr.prs[0]}.`);
    const c=ck.sort((a,b)=>b.date.localeCompare(a.date))[0];if(c&&c.date>=addDays(today(),-2)&&c.energy<=2)out.push('Dein letzter Check-in zeigt wenig Energie. Ein leichterer Tag ist okay.');
    if(ws.length>=4){const mx=Math.max(...ws.slice(-4).map(w=>w.vol)),mn=Math.min(...ws.slice(-4).map(w=>w.vol));out.push(`Volumen der letzten 4 Trainings: ${num(mn,0)} bis ${num(mx,0)} kg.`)}}
  return out;
}
export default async function(root,[sub='coach']){({coach,week,equip,form,voice}[sub]||coach)(root)}
async function coach(root){
  const t=await insights();
  root.innerHTML=head('coach')+`<div class="card glow" style="text-align:center"><div class="orb" aria-hidden="true"><i></i><i></i></div><b>Coach TD</b><small>Regelbasierter Trainingsassistent</small></div>`+t.map(x=>`<div class="card">${esc(x)}</div>`).join('')+`<div class="card glow"><b>💬 Frag den Coach</b><small>Antworten kommen von Google Gemini mit deinem API-Schlüssel (Essen → Scanner). Deine Frage wird an Google gesendet; dazu nur Equipment und die Zahl deiner Trainings, keine Namen oder Fotos. Keine medizinischen Diagnosen.</small><div id="chatlog"></div><label>Deine Frage<input id="cq" placeholder="z. B. Wie baue ich Beine auf, wenn ich nur Kurzhanteln habe?"></label><button class="btn" data-ask>Fragen</button></div>`;
  const log=$('#chatlog');
  const ask=async()=>{const q=$('#cq').value.trim();if(!q)return;$('#cq').value='';log.insertAdjacentHTML('beforeend',`<div class="msg me">${esc(q)}</div><div class="msg ai shim" id="pend">Coach denkt nach …</div>`);
    const ws=await mine('workouts'),ctx=`Equipment: ${S.get('equip',EQUIP).join(', ')}. Trainings insgesamt: ${ws.length}.`;
    try{const a=await chat(q+'\n\n('+ctx+')','Du bist Coach TD, ein freundlicher Trainingsassistent in der App GymTDPlan. Antworte auf Deutsch in höchstens 8 Sätzen. Gib keine medizinischen Diagnosen, setze niemanden unter Druck abzunehmen und rate bei Schmerzen oder Beschwerden zu ärztlichem Rat. Keine gefährlichen oder extremen Anweisungen.');$('#pend').outerHTML=`<div class="msg ai">${esc(a).replace(/\n/g,'<br>')}</div>`}
    catch(e){$('#pend').outerHTML=`<div class="msg ai warn">${e.message==='NOKEY'?'KI noch nicht eingerichtet: Trage unter Essen → Scanner deinen Gemini-API-Schlüssel ein.':esc(e.message)}</div>`}};
  root.onclick=e=>{if(e.target.closest('[data-ask]'))ask()};root.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='cq')ask()};
}
const FB=['Brust','Rücken','Beine','Schultern','Core'],UP=['Brust','Rücken','Schultern','Bizeps','Trizeps'],LO=['Beine','Gesäß','Beine','Core'],PU=['Brust','Schultern','Trizeps','Brust'],PL=['Rücken','Rücken','Bizeps','Schultern'];
const SPLIT={2:[['Di','Ganzkörper A',FB],['Fr','Ganzkörper B',FB]],3:[['Mo','Ganzkörper A',FB],['Mi','Ganzkörper B',FB],['Fr','Ganzkörper C',FB]],4:[['Mo','Oberkörper A',UP],['Di','Unterkörper A',LO],['Do','Oberkörper B',UP],['Fr','Unterkörper B',LO]],5:[['Mo','Push',PU],['Di','Pull',PL],['Mi','Beine',LO],['Fr','Oberkörper',UP],['Sa','Unterkörper',LO]],6:[['Mo','Push A',PU],['Di','Pull A',PL],['Mi','Beine A',LO],['Do','Push B',PU],['Fr','Pull B',PL],['Sa','Beine B',LO]]};
function gen(n,have,ex,off=0){return SPLIT[n].map(([day,name,g],d)=>{const used=new Set();const items=g.map((m,gi)=>{const c=ex.filter(e=>e.m===m&&have.includes(e.e)&&!used.has(e.id));if(!c.length)return null;const p=c[(d+gi+off)%c.length];used.add(p.id);return{ex:p.id,sets:3,reps:p.l==='Schwer'?6:10,rest:p.l==='Schwer'?120:90}}).filter(Boolean);return{day,name,items}})}
async function week(root){
  const ex=await allEx(),have=S.get('equip',EQUIP);let n=S.get('wkdays',3),off=0;
  const draw=()=>{const g=gen(n,have,ex,off);root.innerHTML=head('week')+`<div class="card"><label>Trainingstage pro Woche<select id="wn">${opts([2,3,4,5,6],n)}</select></label><small>Nutzt dein eingestelltes Equipment (${have.length} von ${EQUIP.length}). Der Plan ist ein Vorschlag für gesunde Erwachsene, 3 Sätze pro Übung. Passe ihn an dich an.</small></div>`+g.map(p=>`<div class="card"><b>${p.day} · ${esc(p.name)}</b><small>${p.items.map(i=>esc(ex.find(e=>e.id===i.ex).n)).join(', ')||'Keine passenden Übungen für dein Equipment'}</small></div>`).join('')+`<button class="btn ghost" data-a="re">Andere Auswahl</button><button class="btn" data-a="save">Als Pläne speichern</button>`;
    root.onchange=e=>{if(e.target.id==='wn'){n=+e.target.value;S.set('wkdays',n);off=0;draw()}};
    root.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='re'){off++;draw()}else{for(const p of g)if(p.items.length)await put('plans',{name:p.name,day:p.day,items:p.items,shared:false});toast('Pläne gespeichert');location.hash='#/gym/plans'}}};
  draw();
}
function equip(root){
  const have=S.get('equip',EQUIP);
  root.innerHTML=head('equip')+`<div class="card"><b>Mein Equipment</b><small>Wird für Wochenplaner und Alternativübungen im Training verwendet.</small>${EQUIP.map(e=>`<label class="chk"><input type="checkbox" data-e="${e}" ${have.includes(e)?'checked':''}>${e}</label>`).join('')}</div>`;
  root.onchange=()=>{S.set('equip',[...root.querySelectorAll('[data-e]')].filter(c=>c.checked).map(c=>c.dataset.e));toast('Equipment gespeichert')};
}
async function form(root){
  const ex=await allEx(),id=S.get('formex',ex[0].id),x=ex.find(e=>e.id===id)||ex[0];
  root.innerHTML=head('form')+`<div class="card"><label>Übung<select id="fx">${opts(ex.map(e=>[e.id,e.n]),x.id)}</select></label></div><div class="card"><b>Manuelle Technikprüfung</b><small>Hake nach jedem Satz ab, was du gespürt oder im Spiegel geprüft hast.</small>${x.s.map(s=>`<label class="chk"><input type="checkbox">${esc(s)}</label>`).join('')}<label class="chk"><input type="checkbox">Kein Schmerz, nur Muskelspannung</label><p>${esc(x.t||'')}</p></div><div class="card warn"><small>Automatische Bewegungserkennung per Kamera (Form Guardian) ist nicht implementiert. Bei Schmerzen Übung abbrechen und Fachleute fragen.</small></div>`;
  root.onchange=e=>{if(e.target.id==='fx'){S.set('formex',e.target.value);form(root)}};
}
function voice(root){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition,C=[['training|workout','#/gym/live'],['plan|pläne','#/gym/plans'],['übung','#/gym/lib'],['essen|mahlzeit|ernährung','#/food'],['rezept','#/food/rec'],['einkauf','#/food/shop'],['lauf|laufen','#/run'],['schlaf|erholung','#/body/sleep'],['start|home','#/home'],['einstellung','#/settings']];
  root.innerHTML=head('voice')+`<div class="card"><b>Sprachbefehle</b><small>Sage z. B. „Training“, „Rezept“, „Einkauf“, „Laufen“, „Schlaf“ oder „Einstellungen“.</small>${SR?`<button class="btn" data-a="go">Zuhören</button><div id="vt" class="card" style="min-height:44px"><small>Bereit</small></div><small>Datenschutz: Die Spracherkennung läuft über den Browser. In Chrome auf Android wird das Audio dafür an Google-Server gesendet.</small>`:'<p>Dieser Browser bietet keine Spracherkennung.</p>'}</div>`;
  root.onclick=e=>{if(!e.target.closest('[data-a]'))return;const r=new SR();r.lang='de-DE';r.onresult=ev=>{const t=ev.results[0][0].transcript.toLowerCase();$('#vt').innerHTML=`Erkannt: ${esc(t)}`;const c=C.find(([k])=>new RegExp(k).test(t));if(c)location.hash=c[1];else toast('Befehl nicht erkannt')};r.onerror=ev=>{$('#vt').textContent='Fehler: '+ev.error};r.start();$('#vt').textContent='Ich höre zu …'};
}

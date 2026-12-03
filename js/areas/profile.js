// Optionales Benutzerprofil. Die App bleibt ohne Profil vollständig nutzbar. Daten liegen lokal (später: Tabelle "profiles" in Supabase).
import {S,names,profile} from '../db.js';
import {$,esc,toast,modal,opts} from '../ui.js';
import {cfg,canEditProfile,isAdmin,can,USERS} from '../flags.js';
import {configured,auth,session,push,pull} from '../cloud.js';
const key=u=>'pdata_'+u,get=u=>S.get(key(u),null);
function resize(file){return new Promise(res=>{const i=new Image();i.onload=()=>{const k=Math.min(1,200/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.8))};i.src=URL.createObjectURL(file)})}
const avatar=(p,u,c='')=>p?.avatar?`<img class="pav ${c}" src="${p.avatar}" alt="">`:`<span class="pav ${c}">${esc((p?.name||names()[u]||'?').slice(0,1).toUpperCase())}</span>`;
export function form(uid,done){
  const c=cfg().profile,p=get(uid)||{visibility:'private'};let av=p.avatar||'';const f=c.fields;
  const m=modal(`<h2>${get(uid)?'Profil bearbeiten':'Profil erstellen'}${uid!==profile()?' ('+esc(names()[uid])+')':''}</h2><small>Alles freiwillig. Leere Felder sind in Ordnung.</small>${f.name?`<label>Anzeigename<input id="pn" maxlength="40" value="${esc(p.name||'')}"></label>`:''}${f.bio?`<label>Über mich<textarea id="pb" rows="3" maxlength="240">${esc(p.bio||'')}</textarea></label>`:''}${f.goal?`<label>Mein Ziel<input id="pg" maxlength="80" value="${esc(p.goal||'')}"></label>`:''}${f.sport?`<label>Lieblingssport<input id="ps" maxlength="40" value="${esc(p.sport||'')}"></label>`:''}${f.avatar?`<label>Profilbild (optional)<input id="pf" type="file" accept="image/*"></label>`:''}${c.visibleToDuo?`<label>Sichtbarkeit<select id="pv">${opts([['private','Nur ich'],['duo','Auch für Duo-Partner sichtbar']],p.visibility)}</select></label>`:'<small>Sichtbarkeit für andere wurde vom Administrator ausgeschaltet.</small>'}<button class="btn" data-save>Speichern</button>`);
  m.querySelector('#pf')?.addEventListener('change',async e=>{if(e.target.files[0])av=await resize(e.target.files[0])});
  m.querySelector('[data-save]').onclick=()=>{if(!canEditProfile(profile(),uid))return toast('Du darfst dieses Profil nicht bearbeiten.');const g=id=>m.querySelector('#'+id)?.value.trim()||'';
    S.set(key(uid),{name:g('pn'),bio:g('pb'),goal:g('pg'),sport:g('ps'),avatar:av,visibility:c.visibleToDuo?(g('pv')||'private'):'private',updated:Date.now()});m.remove();toast('Profil gespeichert');done?.()};
}
export default async function(root){
  const me=profile(),c=cfg().profile,mine=get(me);
  const others=USERS.filter(u=>u!==me&&get(u)&&(get(u).visibility==='duo'&&c.visibleToDuo||isAdmin(me)));
  root.innerHTML=`<h1>Mein Profil</h1>`+(mine?`<div class="card glow prof">${avatar(mine,me,'big')}<div><b>${esc(mine.name||names()[me])}</b><small>${esc(mine.goal||'')}</small></div></div>${mine.bio?`<div class="card"><small>Über mich</small><p>${esc(mine.bio)}</p></div>`:''}${mine.sport?`<div class="card"><small>Lieblingssport</small><b>${esc(mine.sport)}</b></div>`:''}<small>Sichtbarkeit: ${mine.visibility==='duo'&&c.visibleToDuo?'auch für Duo-Partner':'nur ich'}</small><div class="row"><button class="btn sm" data-a="edit">Bearbeiten</button><button class="btn sm danger" data-a="del">Profil löschen</button></div>`:`<div class="card"><b>Du hast noch kein Profil</b><small>Ein Profil ist freiwillig. Die App funktioniert ohne Profil vollständig. Du kannst später jederzeit eines anlegen oder wieder löschen.</small><button class="btn" data-a="edit">Profil erstellen</button></div>`)+
  (others.length?`<h3>Andere Profile</h3>`+others.map(u=>{const p=get(u);return `<div class="card prof">${avatar(p,u)}<div style="flex:1"><b>${esc(p.name||names()[u])}</b><small>${esc(p.goal||p.sport||'')}</small></div>${canEditProfile(me,u)?`<button class="btn sm ghost" data-ed="${u}">Bearbeiten</button>`:''}</div>`}).join(''):'')+
  (can('cloud','view')?`<h3>Cloud-Konto</h3><div id="cloudbox" class="card"></div>`:'');
  const cloud=()=>{const b=$('#cloudbox');if(!b)return;const s=session();
    if(!configured()){b.innerHTML='<small>Die Cloud ist noch nicht eingerichtet (Administrator: Admin → Cloud).</small>';return}
    b.innerHTML=s?`<b>Angemeldet als ${esc(s.email||'')}</b><div class="row"><button class="btn sm" data-c="push" ${can('cloud','edit')?'':'disabled'}>Hochladen</button><button class="btn sm ghost" data-c="pull" ${can('cloud','edit')?'':'disabled'}>Herunterladen</button><button class="btn sm danger" data-c="out">Abmelden</button></div><small id="cmsg">Pläne und Trainings. Bei Konflikten gewinnt die neuere Änderung. Manuell, keine Echtzeit.</small>`:`<label>E-Mail<input id="ce" type="email" autocomplete="username"></label><label>Passwort<input id="cp" type="password" autocomplete="current-password"></label><div class="row"><button class="btn sm" data-c="in">Anmelden</button><button class="btn sm ghost" data-c="up">Konto anlegen</button></div><small id="cmsg">Konten legt der Administrator in Supabase an. Selbst registrieren funktioniert nur, wenn er es erlaubt.</small>`};cloud();
  root.onclick=async e=>{const b=e.target.closest('[data-a],[data-ed],[data-c]');if(!b)return;
    if(b.dataset.a==='edit')form(me,()=>location.reload());
    if(b.dataset.a==='del'&&confirm('Profil wirklich löschen? Die App funktioniert danach weiter wie vorher.')){S.set(key(me),null);toast('Profil gelöscht');location.reload()}
    if(b.dataset.ed)form(b.dataset.ed,()=>location.reload());
    if(b.dataset.c){const msg=t=>{const m=$('#cmsg');if(m)m.textContent=t};try{const k=b.dataset.c;
      if(k==='in'){await auth.signIn($('#ce').value.trim(),$('#cp').value);cloud()}
      if(k==='up'){await auth.signUp($('#ce').value.trim(),$('#cp').value);msg('Konto angelegt. Eventuell musst du die E-Mail bestätigen, dann anmelden.')}
      if(k==='out'){auth.signOut();cloud()}
      if(k==='push'){const r=await push();msg(`Hochgeladen: ${r.plans} Pläne, ${r.workouts} Trainings.`)}
      if(k==='pull'){const r=await pull();msg(`Übernommen: ${r.plans} Pläne, ${r.workouts} Trainings.`)}}catch(x){msg(x.message);toast(x.message)}}};
}

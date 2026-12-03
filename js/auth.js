// Lokale Anmeldung: Passwort (PBKDF2) + Fingerabdruck über WebAuthn (Geräte-Sperre).
// Wichtig: Das ist eine Gerätesperre ohne Server. Die Daten in der Datenbank sind dadurch nicht verschlüsselt.
import {S,names,wipeOwner} from './db.js';
import {$,esc,toast,ic} from './ui.js';
import {isBlocked} from './flags.js';
const enc=new TextEncoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const hash=async(pw,salt)=>b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:ub(salt),iterations:210000},await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']),256));
export const acct=id=>S.get('acct_'+id,null);
const save=(id,a)=>S.set('acct_'+id,a);
export const unlocked=()=>sessionStorage.getItem('gt_unlocked')===S.get('profile','me');
export const bioSupported=async()=>!!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.().catch(()=>false));
export async function enableBio(id){const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'GymTDPlan'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:id,displayName:names()[id]},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000}});save(id,{...acct(id),cred:b64(c.rawId)})}
export const disableBio=id=>{const a=acct(id);delete a.cred;save(id,a)};
const bio=a=>navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:ub(a.cred)}],userVerification:'required',timeout:60000}});
export async function setPassword(id,pw){const salt=b64(crypto.getRandomValues(new Uint8Array(16)));save(id,{...(acct(id)||{}),salt,hash:await hash(pw,salt),fails:0,lockUntil:0})}
export async function checkPassword(id,pw){const a=acct(id);if(!a)return false;if(a.lockUntil>Date.now())throw new Error('Zu viele Versuche. Bitte warte '+Math.ceil((a.lockUntil-Date.now())/1000)+' Sekunden.');
  if(await hash(pw,a.salt)===a.hash){save(id,{...a,fails:0,lockUntil:0});return true}
  const f=(a.fails||0)+1;save(id,{...a,fails:f,lockUntil:f>=5?Date.now()+Math.min(300,30*2**(f-5))*1000:0});return false}
export async function setPin(id,pin){const salt=b64(crypto.getRandomValues(new Uint8Array(16)));save(id,{...acct(id),pin:{salt,hash:await hash(pin,salt)}})}
export const removePin=id=>{const a=acct(id);delete a.pin;save(id,a)};
export async function checkSecret(id,v){const a=acct(id);if(a?.pin&&/^\d{4,8}$/.test(v)){if(a.lockUntil>Date.now())throw new Error('Zu viele Versuche. Bitte warte '+Math.ceil((a.lockUntil-Date.now())/1000)+' Sekunden.');
  if(await hash(v,a.pin.salt)===a.pin.hash){save(id,{...a,fails:0,lockUntil:0});return true}const f=(a.fails||0)+1;save(id,{...a,fails:f,lockUntil:f>=5?Date.now()+Math.min(300,30*2**(f-5))*1000:0});return false}
  return checkPassword(id,v)}
const WHY={NotAllowedError:'Abgebrochen oder Zeitüberschreitung. Prüfe außerdem, ob auf dem Handy eine Bildschirmsperre mit Fingerabdruck eingerichtet ist.',SecurityError:'Die Adresse passt nicht (nur über HTTPS und die gleiche Domain wie bei der Einrichtung).',InvalidStateError:'Das Gerät kennt diesen Fingerabdruck-Schlüssel nicht mehr. Deaktiviere und aktiviere den Fingerabdruck neu.',NotSupportedError:'Dieses Gerät oder dieser Browser unterstützt die Funktion nicht.',UnknownError:'Unbekannter Fehler des Geräts.'};
export async function diagnose(id){const out=[],ok=(l,g,d='')=>out.push({g,l,d});
  ok('Sichere Verbindung (HTTPS)',isSecureContext,isSecureContext?'':'Die App muss über https:// geöffnet sein.');
  ok('Browser kennt WebAuthn',!!window.PublicKeyCredential);
  const p=await bioSupported();ok('Fingerabdruck / Bildschirmsperre vom Gerät angeboten',p,p?'':'Richte in den Handy-Einstellungen eine Bildschirmsperre mit Fingerabdruck ein und öffne die App in Chrome.');
  ok('Fingerabdruck für dieses Profil eingerichtet',!!acct(id)?.cred,acct(id)?.cred?'':'In den Einstellungen unter Sicherheit aktivieren.');
  ok('Installierte App (Vollbild)',matchMedia('(display-mode: standalone)').matches,'Nicht schlimm, nur ein Hinweis.');
  if(acct(id)?.cred){try{await bio(acct(id));ok('Testabfrage mit Fingerabdruck',true)}catch(x){ok('Testabfrage mit Fingerabdruck',false,(WHY[x.name]||x.message)+' ['+x.name+']')}}
  return out}
export function lockNow(){sessionStorage.removeItem('gt_unlocked');return gate()}
const done=id=>{sessionStorage.setItem('gt_fresh','1');S.set('profile',id);sessionStorage.setItem('gt_unlocked',id);$('#lock')?.remove()};
export function gate(){
  return new Promise(res=>{
    $('#lock')?.remove();if(unlocked()&&(acct('me')||acct('david'))){res();return}
    const L=document.createElement('div');L.id='lock';document.body.append(L);const finish=id=>{if(isBlocked(id)){toast('Dein Zugang wurde vom Administrator gesperrt.');const e=$('#pe');if(e)e.textContent='Dein Zugang wurde vom Administrator gesperrt.';return}done(id);res()};
    const fp=`<div class="fpring"><svg viewBox="0 0 64 64" class="fpsvg" aria-hidden="true"><path d="M20 28c0-8 5-14 12-14s12 6 12 14v6M14 34c0-4 0-8 2-12M26 52c1-4 2-8 2-14 0-3 2-5 4-5s4 2 4 5c0 8-2 12-4 16M20 44c1-3 1-6 1-10M44 40c0 5-1 9-3 13M50 32c0-3 0-6-1-9"/></svg></div>`;
    const setup=async()=>{const ok=await bioSupported();let who=null;
      L.innerHTML=`<div class="lbox"><img src="icons/icon-192.png" alt="" class="llogo"><h1>Willkommen</h1><p class="mut">Wer nutzt dieses Handy? Jede Person bekommt ein eigenes Profil mit eigenem Passwort und Fingerabdruck.</p><button class="btn" data-w="me">Ich · Administrator</button><button class="btn ghost" data-w="david">David</button></div>`;
      L.onclick=e=>{const b=e.target.closest('[data-w]');if(b){if(acct(b.dataset.w))return toast('Dieses Profil ist schon eingerichtet.');who=b.dataset.w;form()}};
      const form=()=>{L.innerHTML=`<div class="lbox"><h1>${esc(names()[who])}: Zugang einrichten</h1><label>Dein Name<input id="pn" value="${esc(names()[who])}" autocomplete="nickname"></label><label>Passwort (mindestens 8 Zeichen)<input id="p1" type="password" autocomplete="new-password"></label><label>Passwort wiederholen<input id="p2" type="password" autocomplete="new-password"></label>${ok?'<label class="chk"><input type="checkbox" id="pb" checked>Fingerabdruck / Gerätesperre aktivieren</label>':'<small>Fingerabdruck wird von diesem Gerät oder Browser nicht angeboten. Du kannst dich mit dem Passwort anmelden.</small>'}<p id="pe" class="err"></p><button class="btn" data-go>Profil anlegen</button><small>Es gibt keinen Server: Ein vergessenes Passwort kann nicht zurückgesetzt werden (nur durch Löschen der Profildaten).</small></div>`;
        L.onclick=async e=>{if(!e.target.closest('[data-go]'))return;const p1=$('#p1').value,er=m=>$('#pe').textContent=m;if(p1.length<8)return er('Das Passwort braucht mindestens 8 Zeichen.');if(p1!==$('#p2').value)return er('Die Passwörter sind nicht gleich.');
          S.set('names',{...names(),[who]:$('#pn').value.trim()||names()[who]});await setPassword(who,p1);if(ok&&$('#pb')?.checked){try{await enableBio(who)}catch(x){toast('Fingerabdruck nicht eingerichtet: '+(x.name==='NotAllowedError'?'abgebrochen':x.message)+'. Du kannst ihn später in den Einstellungen aktivieren.')}}finish(who)}};};
    const lock=()=>{const ids=['me','david'].filter(acct);let who=ids.includes(S.get('profile','me'))?S.get('profile','me'):ids[0];
      const draw=async(auto)=>{const a=acct(who);L.innerHTML=`<div class="lbox"><img src="icons/icon-192.png" alt="" class="llogo"><div class="tabs" style="justify-content:center">${ids.map(i=>`<a href="#" data-p="${i}" class="${i===who?'on':''}">${esc(names()[i])}</a>`).join('')}${['me','david'].filter(i=>!acct(i)).map(i=>`<a href="#" data-n="${i}">+ ${esc(names()[i])}</a>`).join('')}</div>${a.cred?`<button class="fpbtn" data-bio aria-label="Mit Fingerabdruck entsperren">${fp}<span>Fingerabdruck verwenden</span></button>`:''}<label>Passwort oder PIN<input id="pw" type="password" autocomplete="current-password"></label><p id="pe" class="err"></p><button class="btn" data-pw>Entsperren</button><a href="#" data-forgot class="mut" style="font-size:13px">Passwort vergessen?</a></div>`;
        const tryBio=async()=>{try{await bio(a);finish(who)}catch(x){if(x.name!=='NotAllowedError')$('#pe').textContent='Fingerabdruck nicht möglich. Nutze das Passwort.'}};
        L.onclick=async e=>{const t=e.target.closest('[data-p],[data-n],[data-bio],[data-pw],[data-forgot]');if(!t)return;e.preventDefault();
          if(t.dataset.p){who=t.dataset.p;draw()}if(t.dataset.n){setup()}if(t.dataset.bio!==undefined)tryBio();
          if(t.dataset.pw!==undefined){try{if(await checkSecret(who,$('#pw').value))finish(who);else{$('#pe').textContent='Falsches Passwort.';$('#pw').value=''}}catch(x){$('#pe').textContent=x.message}}
          if(t.dataset.forgot!==undefined&&confirm(`Ohne Server kann das Passwort nicht zurückgesetzt werden. Wenn du fortfährst, werden ALLE Daten von „${names()[who]}“ auf diesem Gerät gelöscht und das Profil neu eingerichtet. Fortfahren?`)){await wipeOwner(who);localStorage.removeItem('gt_acct_'+who);location.reload()}};
        L.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='pw')L.querySelector('[data-pw]').click()};if(auto&&a.cred)tryBio()};draw(true)};
    (acct('me')||acct('david'))?lock():setup();
  });
}

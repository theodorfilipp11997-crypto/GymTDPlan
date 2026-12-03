// Kurze Einführung beim ersten Start (pro Profil)
import {S,profile} from './db.js';
import {esc} from './ui.js';
const SL=[['👋','Willkommen!','GymTDPlan bündelt Training, Ernährung, Laufen und Erholung an einem Ort. Alle Daten bleiben auf deinem Handy.'],['🏋️','Training','Unter Gym: fertige Programme wählen oder eigene Pläne bauen, im Live-Modus Sätze eintragen, Pausentimer, Rekorde und Gewichtsvorschläge.'],['📷','Essen scannen','Unter Essen → Scanner: Foto machen, die KI erkennt Zutaten, du korrigierst, die Nährwerte werden berechnet. Dazu 100+ Rezepte mit Kochmodus.'],['🗺️','Laufen','Dunkle Karte, Route planen, GPS-Lauf mit Splits und Ansagen pro Kilometer.'],['🔐','Sicherheit & Stimme','Unter Einstellungen: Fingerabdruck, PIN, Stimme der Begrüßung, Sprache, Farben und mehr.']];
export function tour(force){
  if(!force&&S.get('tour_'+profile(),false))return;let i=0;const w=document.createElement('div');w.className='modal tour';document.body.append(w);
  const done=()=>{S.set('tour_'+profile(),true);w.remove()};
  const draw=()=>{const[e,t,d]=SL[i];w.innerHTML=`<div class="sheet tsheet"><div class="cico" key="${i}">${e}</div><h2>${esc(t)}</h2><p class="ctext" style="font-size:17px">${esc(d)}</p><div class="dots">${SL.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><button class="btn" data-n>${i<SL.length-1?'Weiter':'Los geht’s'}</button><button class="btn ghost" data-s>Überspringen</button></div>`};
  draw();w.onclick=ev=>{if(ev.target.closest('[data-s]'))return done();if(ev.target.closest('[data-n]')){if(i<SL.length-1){i++;draw()}else done()}};
}

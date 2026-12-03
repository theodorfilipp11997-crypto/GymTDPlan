// Wohlfühl-Modus: blendet Kalorienangaben aus (Texte mit „kcal“), ohne Daten zu löschen.
import {S} from './db.js';
const RX=[[/\s*[·,]\s*(ca\.\s*)?[\d.,]+\s*kcal(\s*\/\s*Portion)?/g,''],[/(ca\.\s*)?[\d.,]+\s*kcal\s*[·,]?\s*/g,''],[/Energie \(ungefähr\)/g,''],[/Energy \(approx\.\)/g,'']];
function walk(n){if(n.nodeType===3){const v=n.nodeValue;if(!/kcal|Energie|Energy/.test(v))return;let o=v;for(const[r,x]of RX)o=o.replace(r,x);if(o!==v)n.nodeValue=o}else if(n.nodeType===1&&!['SCRIPT','STYLE','TEXTAREA','INPUT'].includes(n.tagName))n.childNodes.forEach(walk)}
export function startKcalHide(){if(!S.get('hidekcal',false))return;document.documentElement.classList.add('nokcal');walk(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')walk(m.target);m.addedNodes.forEach(walk)}}).observe(document.body,{childList:true,subtree:true,characterData:true})}

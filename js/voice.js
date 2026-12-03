// Sprachausgabe: bevorzugt weibliche Stimme. Optional "Premium-Stimme" über Gemini-TTS (eigener Schlüssel).
import {S} from './db.js';
import {cfg} from './vision.js';
const BASE='https://generativelanguage.googleapis.com/v1beta';
const FEM=/(female|weiblich|anna|petra|katja|marlene|vicki|hedda|helena|sabine|lea\b|amira|vera|nicole|google (deutsch|us english|uk english female)|de-de-x-(nfh|dea)|en-us-x-(sfg|tpf|iob))/i,MALE=/(\bmale\b|männlich|stefan|markus|conrad|hans|yannick|jonas|killian|david|mark\b|guy|daniel|de-de-x-(deb|ded|dee))/i,NICE=/(network|neural|natural|online|premium|enhanced)/i;
export const loadVoices=()=>new Promise(res=>{if(!('speechSynthesis' in window))return res([]);const v=speechSynthesis.getVoices();if(v.length)return res(v);speechSynthesis.onvoiceschanged=()=>res(speechSynthesis.getVoices());setTimeout(()=>res(speechSynthesis.getVoices()),400)});
export async function pickVoice(lang){const all=(await loadVoices()).filter(v=>v.lang?.toLowerCase().startsWith(lang));const saved=S.get('voice_name','');const s=all.find(v=>v.name===saved);if(s)return s;
  const score=v=>(FEM.test(v.name+' '+v.voiceURI)?4:0)+(MALE.test(v.name+' '+v.voiceURI)?-6:0)+(NICE.test(v.name+' '+v.voiceURI)?2:0)+(v.localService?0:1);return all.sort((a,b)=>score(b)-score(a))[0]||null}
let ctx,cur;
async function gemini(text){const{key}=cfg();if(!key)throw new Error('nokey');const ck='gt_tts_'+btoa(unescape(encodeURIComponent(S.get('voice_gem','Kore')+text))).slice(0,60);let b64=localStorage.getItem(ck);
  if(!b64){const r=await fetch(`${BASE}/models/${S.get('ttsmodel','gemini-2.5-flash-preview-tts')}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:S.get('voice_gem','Kore')}}}}})});
    if(!r.ok)throw new Error('tts '+r.status);const j=await r.json();b64=j.candidates?.[0]?.content?.parts?.find(p=>p.inlineData)?.inlineData?.data;if(!b64)throw new Error('no audio');if(b64.length<350000)try{localStorage.setItem(ck,b64)}catch{}}
  const bin=atob(b64),buf=new Int16Array(bin.length/2);for(let i=0;i<buf.length;i++)buf[i]=(bin.charCodeAt(2*i)|(bin.charCodeAt(2*i+1)<<8))<<16>>16;
  ctx=ctx||new AudioContext({sampleRate:24000});const ab=ctx.createBuffer(1,buf.length,24000),ch=ab.getChannelData(0);for(let i=0;i<buf.length;i++)ch[i]=buf[i]/32768;cur?.stop?.();const src=ctx.createBufferSource();src.buffer=ab;src.connect(ctx.destination);src.start();cur=src}
export async function speak(text,lang=S.get('lang','de')){if(!S.get('voice_on',true))return false;
  if(S.get('voice_premium',false)&&cfg().key){try{await gemini(text);return true}catch{}}
  if(!('speechSynthesis' in window))return false;try{const u=new SpeechSynthesisUtterance(text),v=await pickVoice(lang==='en'?'en':'de');u.lang=lang==='en'?'en-US':'de-DE';if(v)u.voice=v;u.rate=S.get('voice_rate',0.95);u.pitch=S.get('voice_pitch',1.12);speechSynthesis.cancel();speechSynthesis.speak(u);return true}catch{return false}}
export const greeting=(n,lang=S.get('lang','de'))=>lang==='en'?`Hello ${n}, welcome to the Jim T D app.`:`Hallo ${n}, willkommen in der Dschim Tee Dee App.`;

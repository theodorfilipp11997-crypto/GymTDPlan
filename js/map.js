// Eigene, kleine Karten-Komponente (Web-Mercator-Kacheln, Wischen, Zoom, Route, Marker).
// Kacheln: CARTO "dark_all" (Daten © OpenStreetMap-Mitwirkende, © CARTO). Braucht Internet.
const TS=256,D=Math.PI/180;
export const STYLES=[['dark_all','Dunkel'],['light_all','Hell'],['rastertiles/voyager','Straßen']];
const URL_T='https://{s}.basemaps.cartocdn.com/{st}/{z}/{x}/{y}{r}.png';
const curStyle=()=>{try{const v=JSON.parse(localStorage.getItem('gt_mapstyle'));return STYLES.some(s=>s[0]===v)?v:'dark_all'}catch{return 'dark_all'}};
const px=(lat,lon,z)=>{const s=TS*2**z,x=(lon+180)/360*s,sn=Math.sin(Math.max(-.9999,Math.min(.9999,lat*D)));return[x,(.5-Math.log((1+sn)/(1-sn))/(4*Math.PI))*s]};
const ll=(x,y,z)=>{const s=TS*2**z,n=Math.PI-2*Math.PI*y/s;return[Math.atan(Math.sinh(n))/D,x/s*360-180]};
export class TileMap{
  constructor(el,o={}){
    this.el=el;this.style=curStyle();this.z=o.zoom||15;this.c=o.center||[52.52,13.405];this.lines=[];this.marks={};this.tiles=new Map();this.err=0;this.tapCb=null;this.follow=false;
    el.classList.add('tmap');el.innerHTML='<div class="tl"></div><svg class="tsvg"></svg><div class="tmk"></div><div class="tzoom"><button type="button" data-z="1" aria-label="Hineinzoomen">+</button><button type="button" data-z="-1" aria-label="Herauszoomen">−</button></div><small class="tattr">© OpenStreetMap · © CARTO</small><small class="toff hidden">Karte offline – Route wird trotzdem gezeichnet</small>';
    this.tl=el.querySelector('.tl');this.svg=el.querySelector('.tsvg');this.mk=el.querySelector('.tmk');
    this.ptr=new Map();let drag=null,pd=0,moved=0;
    el.addEventListener('pointerdown',e=>{if(e.target.closest('.tzoom'))return;el.setPointerCapture(e.pointerId);this.ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;drag=[e.clientX,e.clientY];if(this.ptr.size===2){const[a,b]=[...this.ptr.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1])}});
    el.addEventListener('pointermove',e=>{if(!this.ptr.has(e.pointerId))return;this.ptr.set(e.pointerId,[e.clientX,e.clientY]);if(this.ptr.size===1&&drag){const dx=e.clientX-drag[0],dy=e.clientY-drag[1];moved+=Math.abs(dx)+Math.abs(dy);drag=[e.clientX,e.clientY];this.follow=false;const[x,y]=px(...this.c,this.z);this.c=ll(x-dx,y-dy,this.z);this.draw()}});
    const up=e=>{if(!this.ptr.has(e.pointerId))return;if(this.ptr.size===2){const[a,b]=[...this.ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>pd*1.35)this.zoom(1);else if(d<pd/1.35)this.zoom(-1);moved=99}
      else if(moved<8&&this.tapCb&&!e.target.closest('.tzoom')){const r=el.getBoundingClientRect(),[x,y]=px(...this.c,this.z),p=ll(x+(e.clientX-r.left-r.width/2),y+(e.clientY-r.top-r.height/2),this.z);this.tapCb(p[0],p[1])}
      this.ptr.delete(e.pointerId);drag=null};
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
    el.addEventListener('wheel',e=>{e.preventDefault();this.zoom(e.deltaY<0?1:-1)},{passive:false});
    el.querySelector('.tzoom').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b)this.zoom(+b.dataset.z)});
    this.ro=new ResizeObserver(()=>this.draw());this.ro.observe(el);this.draw();
  }
  setStyle(s){this.style=s;this.tiles.forEach(t=>t.remove());this.tiles.clear();this.draw()}
  zoom(d){this.z=Math.max(3,Math.min(19,this.z+d));this.draw()}
  setView(lat,lon,z){this.c=[lat,lon];if(z)this.z=z;this.draw()}
  onTap(f){this.tapCb=f}
  line(id,pts,o={}){this.lines=this.lines.filter(l=>l.id!==id);if(pts?.length)this.lines.push({id,pts,...o});this.draw()}
  mark(id,lat,lon,cls='me',html=''){if(lat==null){this.marks[id]?.el.remove();delete this.marks[id];return}let m=this.marks[id];if(!m){const e=document.createElement('div');e.className='mk '+cls;e.innerHTML=html||'<i></i>';this.mk.append(e);m=this.marks[id]={el:e}}m.lat=lat;m.lon=lon;this.place(m)}
  fit(pts){if(!pts.length)return;const la=pts.map(p=>p.la??p[0]),lo=pts.map(p=>p.lo??p[1]),r=this.el.getBoundingClientRect(),w=Math.max(r.width-60,100),h=Math.max(r.height-60,100);
    for(let z=18;z>=3;z--){const a=px(Math.max(...la),Math.min(...lo),z),b=px(Math.min(...la),Math.max(...lo),z);if(b[0]-a[0]<=w&&b[1]-a[1]<=h){this.z=z;break}}
    this.c=[(Math.max(...la)+Math.min(...la))/2,(Math.max(...lo)+Math.min(...lo))/2];this.draw()}
  place(m){const r=this.el.getBoundingClientRect(),[cx,cy]=px(...this.c,this.z),[x,y]=px(m.lat,m.lon,this.z);m.el.style.transform=`translate(${x-cx+r.width/2}px,${y-cy+r.height/2}px)`}
  draw(){const r=this.el.getBoundingClientRect();if(!r.width)return;const[cx,cy]=px(...this.c,this.z),ox=cx-r.width/2,oy=cy-r.height/2,n=2**this.z,dpr=devicePixelRatio>1?'@2x':'';
    const x0=Math.floor(ox/TS),x1=Math.floor((ox+r.width)/TS),y0=Math.max(0,Math.floor(oy/TS)),y1=Math.min(n-1,Math.floor((oy+r.height)/TS)),keep=new Set();
    for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const wx=((x%n)+n)%n,k=`${this.style}/${this.z}/${wx}/${y}/${x}`;keep.add(k);let t=this.tiles.get(k);
      if(!t){t=new Image();t.alt='';t.draggable=false;t.decoding='async';t.src=URL_T.replace('{st}',this.style).replace('{s}','abcd'[(wx+y)%4]).replace('{z}',this.z).replace('{x}',wx).replace('{y}',y).replace('{r}',dpr);t.onerror=()=>{t.remove();if(++this.err>=3)this.el.querySelector('.toff')?.classList.remove('hidden')};t.onload=()=>{this.err=0;this.el.querySelector('.toff')?.classList.add('hidden');t.classList.add('on')};this.tl.append(t);this.tiles.set(k,t)}
      t.style.transform=`translate(${x*TS-ox}px,${y*TS-oy}px)`}
    for(const[k,t]of this.tiles)if(!keep.has(k)){t.remove();this.tiles.delete(k)}
    this.svg.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);
    this.svg.innerHTML=this.lines.map(l=>`<path d="${l.pts.map((p,i)=>{const[x,y]=px(p.la??p[0],p.lo??p[1],this.z);return(i?'L':'M')+(x-ox).toFixed(1)+' '+(y-oy).toFixed(1)}).join('')}" fill="none" stroke="${l.color||'#8B35FF'}" stroke-width="${l.w||5}" stroke-linecap="round" stroke-linejoin="round" ${l.dash?'stroke-dasharray="10 9"':''} class="${l.cls||''}"/>`).join('');
    for(const m of Object.values(this.marks))this.place(m)}
  destroy(){this.ro.disconnect()}
}
export const hav=(a,b)=>{const R=6371000,dl=(b.la-a.la)*D,dn=(b.lo-a.lo)*D,h=Math.sin(dl/2)**2+Math.cos(a.la*D)*Math.cos(b.la*D)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};

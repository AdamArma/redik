/* A projected point shell, a three-dimensional graph and moving signal paths. */
(()=>{
'use strict';
const el=document.querySelector('#signal'),box=el.closest('.visual'),hero=el.closest('.hero');
const g=el.getContext('2d',{alpha:false});
if(!g){el.replaceWith(Object.assign(new Image(),{src:'assets/signal.webp',alt:''}));return}
const {sin,cos,sqrt,pow,PI,min,max,abs}=Math,turn=2*PI;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let seed=80372;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let px=0,py=0,aimX=0,aimY=0,t=0,last=0,raf=0,visible=false,quiet=false,detail=true;
const beads=[],stars=[],arcs=[],pairs=[],routes=[];
function glowSprite(colors){
 const s=document.createElement('canvas');s.width=s.height=128;
 const c=s.getContext('2d'),wash=c.createRadialGradient(64,64,0,64,64,64);
 colors.forEach(([at,col])=>wash.addColorStop(at,col));c.fillStyle=wash;c.fillRect(0,0,128,128);return s;
}
const light=glowSprite([[0,'#fff5ed'],[.04,'#fff3dc'],[.095,'#ffb091df'],[.22,'#ff3e32a6'],[.47,'#ff251a3a'],[1,'#ff200000']]);
const diffuse=glowSprite([[0,'#ff48342a'],[.38,'#ff1b101c'],[.72,'#e91a130d'],[1,'#e9171600']]);
function flare(x,y,r,a=1,sprite=light){
 g.globalAlpha=min(1,max(.001,a));g.drawImage(sprite,x-r,y-r,r*2,r*2);
}
function dot(x,y,r,a,color='#ffbba5'){
 g.globalAlpha=min(1,max(.001,a));g.fillStyle=color;
 g.beginPath();g.arc(x,y,r,0,turn);g.fill();
}
for(let n=0;n<128;n++){
 let a=random()*turn,y=random()*2-1,q=sqrt(1-y*y),r=274*pow(random(),.27);
 beads.push({x:r*cos(a)*q,y:r*y,z:r*sin(a)*q,p:random()*turn});
}
beads.forEach((v,i)=>{
 const close=beads.map((u,j)=>({j,s:(v.x-u.x)**2+(v.y-u.y)**2+(v.z-u.z)**2})).sort((a,b)=>a.s-b.s).slice(1,5);
 routes.push(close.map(e=>e.j));
 for(const {j,s} of close)if(i<j&&s<23000)pairs.push([i,j]);
});
const pulses=Array.from({length:18},(_,i)=>{
 const path=[Math.floor(random()*beads.length)];
 for(let k=1;k<120;k++){
  const opts=routes[path[k-1]].filter(j=>j!==path[k-2]);
  path.push(opts[Math.floor(random()*opts.length)]);
 }
 return {path,speed:.56+random()*.65,at:i*.87};
});
for(let i=0;i<580;i++)stars.push([random()*turn,310+pow(random(),2)*220,random()*2-1,.04+.21*random(),.4+random()**3*1.65,random()]);
for(let i=0;i<3;i++)arcs.push({a:[-.49,.63,-.18][i],r:[363,346,405][i],h:[102,174,79][i],speed:[.41,-.29,.245][i]});
let rotation,tilt;
function project(x,y,z){
 const u=x*rotation.c+z*rotation.s,v=z*rotation.c-x*rotation.s;
 const b=y*tilt.c-v*tilt.s,d=v*tilt.c+y*tilt.s;
 const scale=1450/(1450-d);
 return [u*scale,b*scale,d/305];
}
function network(){
 const pts=beads.map(v=>project(v.x+sin(t*.7+v.p)*8,v.y+cos(t*.53+v.p)*9,v.z));
 g.strokeStyle='#ff7467';g.lineWidth=1.28;
 for(const [i,j] of pairs){
  const a=pts[i],b=pts[j];g.globalAlpha=.205+.135*(a[2]+b[2])*.5;
  g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
 }
 pts.forEach(([x,y,z],i)=>{
  let phase=sin(t*1.35+beads[i].p),b=.56+z*.29+phase*.11;
  if(i%3===0)flare(x,y,16+z*6,b*.75);
  dot(x,y,1.9+.68*z+.25*phase,b,'#ffa087');
 });
 for(const {path,speed,at} of pulses){
  const u=(at+t*speed)%(path.length-1),k=Math.floor(u),p=u-k;
  const a=pts[path[k]],b=pts[path[k+1]],x=a[0]+(b[0]-a[0])*p,y=a[1]+(b[1]-a[1])*p;
  const power=(.68+.26*a[2])*min(1,u*2,(path.length-1-u)*2);
  g.globalAlpha=power*.72;g.strokeStyle='#ff9475';g.lineWidth=1.55;
  g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(x,y);g.stroke();
  flare(x,y,25,power);flare(a[0],a[1],43,(1-p)**3*power);flare(b[0],b[1],37,p**4*power);
 }
}
function shell(){
 // Each latitude takes a travelling displacement. The points turn in depth.
 const m=detail?86:66,n=detail?174:138;
 const sx=sin(t*.22+px*.4),cx=cos(t*.22+px*.4);
 const sl=sin(.31+.19*sin(.58*t)+py*.24),cl=sqrt(1-sl*sl);
 const ct=cos(-.34+.1*cos(t*.42)),st=-sqrt(1-ct*ct);
 const breath=299+5*sin(t*.99);
 g.fillStyle='#ff463b';g.lineWidth=.85;
 for(let j=1;j<m;j++){
  const v=PI*j/m,sv=sin(v),cv=cos(v);
  const c=Math.floor(n*pow(sv,.74));
  const bright=.5+.5*cos(v*9-1.6*t);
  const line=j%5===1;
  if(line)g.beginPath();
  const r0=breath+sin(7*v-t)*6;
  for(let k=0;k<=c;k++){
   let u=turn*(k+.25*sin(12*v+t))/c,cu=cos(u),su=sin(u);
   const ripple=sin(u*3+v*5-1.25*t);
   const r=r0+sv*(11*ripple+9*cos(u*5-v*3+t*.72));
   const a=sv*r*(cu*cx+su*sx),z=sv*r*(su*cx-cu*sx);
   const y=r*cv+sv*14*sin(2*u+4*v+t*.86);
   const b=y*cl-z*sl,d=(z*cl+y*sl)/r;
   const f=1/(1-.161*d),xx=(a*ct-b*st)*f,yy=(b*ct+a*st)*f;
   const edge=pow(1-abs(d-.14)*.82,5);
   const size=(1.34+.66*bright+.26*ripple+edge*.45)*f;
   if(k<c){
    g.globalAlpha=min(1,.24+.14*d+.26*bright+.32*edge);
    g.fillRect(xx-size/2,yy-size/2,size,size);
   }
   if(line){if(k===0)g.moveTo(xx,yy);else g.lineTo(xx,yy)}
  }
  if(line){g.strokeStyle='#ff5343';g.globalAlpha=.13+.075*bright;g.stroke()}
 }
}
function rings(front){
 for(let i=0;i<arcs.length;i++){
  const a=arcs[i],b=a.a+.17*sin(.45*t+i)+.12*py,c=cos(b),s=sin(b);
  const r=a.r+7*sin(t*.58+i),h=a.h+28*sin(t*.54+2*i);
  const point=u=>[r*cos(u)*c-h*sin(u)*s,r*cos(u)*s+h*sin(u)*c];
  g.beginPath();g.ellipse(0,0,r,h,b,front?0:PI,front?PI:turn);
  g.lineWidth=i===2?.86:1.04;g.strokeStyle='#ff796a';g.globalAlpha=front?.34:.145;g.stroke();
  for(let j=0;j<2;j++){
   const u=t*a.speed+i*2.35+j*PI+.2;
   if((sin(u)>0)!==front)continue;
   const [x,y]=point(u);let alpha=(front?1:.5)*(j?.68:1);
   for(let z=0;z<33;z++){
    const [u0,v0]=point(u-z*a.speed*.045);
    dot(u0,v0,1.48-z*.032,alpha*(1-z/33)*.84,'#ff7865');
   }
   flare(x,y,38,alpha);dot(x,y,j?2.45:3.1,alpha,'#fff3e6');
  }
 }
}
function wave(){
 const offset=.8*t,p=.45*sin(t*.63),n=detail?34:24;
 const f=(x,j)=>{
  let u=x/300,q=j*.5+.5;
  return -x*.227+8*sin(offset)+
   (49+35*cos(u*1.2+offset+j))*sin(3.21*u+offset+j*1.68)+
   (32+13*sin(.68*t))*sin(4.5*u-1.16*t+.6*j)+
   39*j*sin(1.47*u+.76*t)+24*sin(2.2*u+.6*t+p)*q;
 };
 const grad=g.createLinearGradient(-630,0,655,0);
 for(const [n,c] of [[0,'#ff180000'],[.23,'#f6231b'],[.36,'#ff5e3f'],[.54,'#ffb195'],[.68,'#ff5537'],[.82,'#ff3423'],[1,'#ff290000']])grad.addColorStop(n,c);
 g.strokeStyle=grad;
 for(let j=0;j<=n;j++){
  const q=(j/n-.5)*2;
  g.globalAlpha=.12+.15*(1-abs(q));g.lineWidth=(j===0||j===n||j===n/2)?2.4:.98;
  g.beginPath();
  for(let x=-636;x<=660;x+=6){let y=f(x,q);if(x===-636)g.moveTo(x,y);else g.lineTo(x,y)}
  g.stroke();
 }
 for(let j=0;j<10;j++){
  let x=((t*(95+j*6.3)+241*j)%1152)-576;
  const y=f(x,sin(3.4*j)),brightness=min(1,(576-abs(x))/170)*(j%3===0?1:.65);
  flare(x,y,j%3===0?33:17,brightness);
 }
}
function paint(){
 const d=el.width/1440,mid=el.height/2;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,el.width,el.height);
 g.setTransform(d,0,0,d,el.width/2+px*13*d,mid+py*10*d);g.globalCompositeOperation='lighter';
 const a=t*.181+.24*px,b=.2*sin(t*.35)+.16*py;
 rotation={s:sin(a),c:cos(a)};tilt={s:sin(b),c:cos(b)};
 flare(-5,12,510,.87,diffuse);flare(124*sin(t*.56),96*cos(t*.42),283,.84,diffuse);
 for(const [a,r,k,s,w,o] of stars){
  const u=a+t*s,rr=(r+8*sin(1.06*t+a)),y=k*rr,x=rr*sqrt(1-k*k)*cos(u);
  const power=(1-(rr-300)/260)*(.58+.42*sin(t*1.5+17*o))*(.71+.28*sin(u));
  if(w>1.82)flare(x,y,10,power*.76);
  dot(x,y,w,power,'#ff6953');
 }
 rings(false);network();shell();wave();rings(true);
}
function tick(ms){
 if(quiet||!visible||calm.matches||document.hidden){raf=0;last=0;return}
 raf=requestAnimationFrame(tick);
 if(ms-last<30)return;
 t+=last?min((ms-last)/1000,.082):0;
 px+=.06*(aimX-px);py+=.06*(aimY-py);last=ms;paint();
}
function update(){if(!raf&&visible&&!quiet&&!document.hidden&&!calm.matches)raf=requestAnimationFrame(tick)}
function resize(){
 let width=el.getBoundingClientRect().width;
 detail=width>710;const res=max(700,min(1720,Math.round(width*min(2,window.devicePixelRatio||1))));
 if(el.width!==res){el.width=res;el.height=Math.round(res*.7)}
 paint();update();
}
hero.addEventListener('pointermove',ev=>{
 if(ev.pointerType==='touch'||calm.matches)return;
 const r=box.getBoundingClientRect();aimX=max(-1,min(1,(ev.clientX-r.left)/r.width*3-1.5));aimY=(ev.clientY-r.top)/r.height*2-1;
},{passive:true});
hero.addEventListener('pointerleave',()=>{aimX=0;aimY=0});
new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(box);
new ResizeObserver(resize).observe(box);
document.addEventListener('visibilitychange',update);
const modalObserver=new MutationObserver(()=>{quiet=!!document.querySelector('dialog[open]');update()});
document.querySelectorAll('dialog').forEach(d=>modalObserver.observe(d,{attributes:true,attributeFilter:['open']}));
calm.addEventListener?.('change',()=>{if(calm.matches){px=py=0;paint()}update()});
resize();
})();

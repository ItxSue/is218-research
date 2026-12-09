/* VECTOR / 01 — original procedural vehicle, geometry and animation. No vehicle assets. */
(() => {
'use strict';
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1));
const finishes={red:[211,25,46],silver:[173,192,210],black:[38,47,61]};
class Scene{
 constructor(canvas,hero){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.hero=hero;this.finish='red';this.night=hero;this.pointer=0;this.visible=true;this.resize();new ResizeObserver(()=>{this.resize();render();}).observe(canvas);new IntersectionObserver(es=>{this.visible=es[0].isIntersecting;}).observe(canvas);canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();this.pointer=((e.clientX-r.left)/r.width-.5)*.25;});canvas.addEventListener('pointerleave',()=>this.pointer=0);}
 resize(){const r=this.canvas.getBoundingClientRect();this.w=r.width;this.h=r.height;const d=Math.min(devicePixelRatio||1,1.5);this.canvas.width=Math.round(r.width*d);this.canvas.height=Math.round(r.height*d);this.ctx.setTransform(d,0,0,d,0,0);}
 draw(t){if(!this.ctx||!this.w)return;const ctx=this.ctx,w=this.w,h=this.h,small=w<800;ctx.clearRect(0,0,w,h);
 const cx=this.hero?(small?w*.52:w*.70):w*.5,cy=this.hero?(small?h*.73:h*.67):h*.60;
 const orbit=Math.sin(t*.15)*.12+this.pointer;const camera=[10+Math.sin(orbit)*7,4.7+Math.sin(t*.27)*.18,12.5-Math.sin(orbit)*5];
 const target=[0,1,0],forward=norm(sub(target,camera)),right=norm(cross(forward,[0,1,0])),up=cross(right,forward),focal=this.hero?(small?w*1.38:w*1.02):w*1.62;
 const project=p=>{const v=sub(p,camera),z=dot(v,forward);return [cx+dot(v,right)/z*focal,cy-dot(v,up)/z*focal,z];};
 const path=(pts,fill,stroke,width=1,glow=0)=>{const q=pts.map(project);if(q.some(v=>v[2]<.4))return;ctx.beginPath();q.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(glow){ctx.shadowColor=fill;ctx.shadowBlur=glow;}if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}ctx.shadowBlur=0;};
 if(this.hero){const bg=ctx.createRadialGradient(w*.75,h*.55,0,w*.75,h*.55,w*.8);bg.addColorStop(0,'#391320');bg.addColorStop(.4,'#10151e');bg.addColorStop(1,'#06090f');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  // A moving runway, projected in the same 3D space as the car.
  for(let i=0;i<30;i++){const z=((i*7+t*13)%210)-175;for(const x of [-5.1,5.1])path([[x,-.08,z],[x+.06,-.08,z],[x+.06,-.08,z+3.2],[x,-.08,z+3.2]],x<0?'#73323e':'#5a6978',null);}
  for(let i=0;i<10;i++){const z=((i*20+t*13)%200)-170;path([[-15,0,z],[-15,8,z],[15,8,z],[15,0,z]],null,'#6687a41b',1);}
 }
 const shadow=project([0,0,0]);ctx.save();ctx.translate(shadow[0],shadow[1]+12);ctx.scale(1,.22);const radius=this.hero?w*.24:w*.34;const sh=ctx.createRadialGradient(0,0,0,0,0,radius);sh.addColorStop(0,'#000b');sh.addColorStop(1,'#0000');ctx.fillStyle=sh;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();ctx.restore();
 const faces=[],paint=finishes[this.finish];
 const face=(points,color=paint,shine=1,glow=0)=>faces.push({points,color,shine,glow,depth:points.reduce((s,p)=>s+project(p)[2],0)/points.length});
 const rings=[[-4.7,1.55,.95],[-4.1,1.97,1.16],[-2.9,2.10,1.34],[-1.5,1.80,1.22],[.1,1.85,1.08],[1.8,2.05,1.19],[3.1,2.06,1.14],[4.15,1.83,.90],[4.65,1.55,.72]].map(([z,x,y])=>[[-x*.64,y+.08,z],[x*.64,y+.08,z],[x,y-.14,z],[x*.97,.55,z],[x*.65,.38,z],[-x*.65,.38,z],[-x*.97,.55,z],[-x,y-.14,z]]);
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<8;k++)face([rings[j][k],rings[j][(k+1)%8],rings[j+1][(k+1)%8],rings[j+1][k]],k===3||k===4?[15,20,28]:paint,k===0?1.25:1);
 face(rings[0],[60,19,30]);face(rings.at(-1),paint);
 // A teardrop canopy, split windshield and a floating dorsal spine.
 const a=[-1.24,1.3,-2.5],b=[1.24,1.3,-2.5],c=[1.0,2.04,-1.24],d=[-1,2.04,-1.24],e=[.92,1.98,-.05],f=[-.92,1.98,-.05],g=[1.40,1.2,1.58],hh=[-1.40,1.2,1.58];
 face([a,b,c,d],[17,30,43],1.5);face([d,c,e,f],[30,43,55],1.6);face([f,e,g,hh],[20,36,52],1.8);face([a,d,f,hh],[19,36,53],1.6);face([b,g,e,c],[10,24,39],1.5);
 face([[-.09,2.05,-1.3],[.09,2.05,-1.3],[.09,2.0,.0],[-.09,2.0,.0]],paint,1.5);
 for(const s of [-1,1]){
  // Recessed side intakes, illuminated shoulder, mirror blades and front splitters.
  face([[s*1.87,.7,-1.5],[s*1.85,1.13,-1.3],[s*1.92,1.03,.15],[s*1.98,.64,.75]],[6,12,19]);
  face([[s*1.92,.65,-1.4],[s*1.98,.64,.7],[s*2.02,.56,1],[s*2,.48,-1.4]],[82,18,31],1.3);
  face([[s*1.39,1.3,.85],[s*1.95,1.42,.6],[s*2.03,1.35,.9],[s*1.43,1.25,1.1]],[18,23,32]);
  face([[s*.95,.84,4.47],[s*1.58,.84,4.54],[s*1.72,1.04,4.17],[s*1.67,1.08,4.14],[s*1.5,.92,4.43],[s*.94,.9,4.4]],[198,236,255],2,9);
  face([[s*.25,.58,4.7],[s*1.25,.58,4.69],[s*1.42,.37,4.74],[s*.35,.34,4.8]],[5,10,16]);
  face([[s*.14,.3,4.8],[s*1.89,.33,4.45],[s*2.0,.29,4.9],[s*.14,.24,4.97]],[16,22,29]);
  face([[s*.35,1.04,-4.69],[s*1.5,1.04,-4.69],[s*1.5,1.10,-4.69],[s*.35,1.10,-4.69]],[255,28,57],2,8);
  face([[s*.15,1.17,2],[s*.65,1.18,2.6],[s*.7,1.1,3.7],[s*.55,1.08,3.7]],[24,23,31]);
 }
 // Floating wing on two carbon supports.
 for(const x of [-1.1,1.1])face([[x,1.1,-4.15],[x+.08,1.1,-4.15],[x+.08,1.9,-4.05],[x,1.9,-4.05]],[22,26,34]);
 face([[-2.3,1.93,-4.45],[2.3,1.93,-4.45],[2.3,1.85,-3.92],[-2.3,1.85,-3.92]],[26,31,41],1.4);
 face([[-2.3,1.93,-4.45],[2.3,1.93,-4.45],[2.3,1.99,-4.43],[-2.3,1.99,-4.43]],paint,1.5);
 // Four rotating machined wheels, modelled as geometry rather than image layers.
 for(const x of [-2,2])for(const z of [-2.9,2.75]){
  const y=.73,r=.74,side=x>0?1:-1,inner=x-side*.28,outer=x+side*.22;
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2,b=(i+1)/24*Math.PI*2;face([[inner,y+Math.cos(a)*r,z+Math.sin(a)*r],[outer,y+Math.cos(a)*r,z+Math.sin(a)*r],[outer,y+Math.cos(b)*r,z+Math.sin(b)*r],[inner,y+Math.cos(b)*r,z+Math.sin(b)*r]],[10,14,19]);}
  const disk=Array.from({length:24},(_,i)=>[outer,y+Math.cos(i/24*Math.PI*2)*r*.84,z+Math.sin(i/24*Math.PI*2)*r*.84]);face(disk,[26,33,44]);
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2-t*9,b=a+.16;face([[outer+side*.02,y+Math.cos(a)*.12,z+Math.sin(a)*.12],[outer+side*.02,y+Math.cos(a+.15)*.59,z+Math.sin(a+.15)*.59],[outer+side*.02,y+Math.cos(b+.15)*.59,z+Math.sin(b+.15)*.59],[outer+side*.02,y+Math.cos(b)*.12,z+Math.sin(b)*.12]],[172,191,206],1.6);}
  face(Array.from({length:12},(_,i)=>[outer+side*.03,y+Math.cos(i/12*Math.PI*2)*.12,z+Math.sin(i/12*Math.PI*2)*.12]),[160,22,45]);
 }
 faces.sort((a,b)=>b.depth-a.depth);
 for(const f of faces){const n=norm(cross(sub(f.points[1],f.points[0]),sub(f.points[2],f.points[0]))),light=norm([-.5,1,.8]);let brightness=.48+Math.abs(dot(n,light))*.65;const pulse=Math.sin(t*.28+f.depth*.17)*.08;brightness+=pulse;if(this.night&&!this.hero)brightness*=.73;
  const rgb=f.color.map(v=>Math.min(255,Math.round(v*brightness*f.shine)));path(f.points,`rgb(${rgb.join(',')})`,f.glow?null:`rgba(${rgb.join(',')},.2)`,.45,f.glow);
 }
 if(this.hero){ctx.font='10px system-ui';ctx.letterSpacing='3px';ctx.fillStyle='#b28592';ctx.textAlign='center';ctx.fillText('V E C T O R   /   0 1',cx,Math.min(h-105,cy+h*.18));}
 }
}
let scenes=[],paused=matchMedia('(prefers-reduced-motion:reduce)').matches,time=0,last=0,raf;
function render(){scenes.forEach(s=>s.draw(time));}
function tick(now){const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!paused&&!document.hidden)time+=dt;scenes.forEach(s=>{if(s.visible)s.draw(time);});if(!paused&&!document.hidden)raf=requestAnimationFrame(tick);}
function run(){cancelAnimationFrame(raf);last=0;if(!paused&&!document.hidden)raf=requestAnimationFrame(tick);else render();}
scenes=[new Scene(document.getElementById('supercar-hero'),true),new Scene(document.getElementById('supercar-display'),false)];
window.supercar={pause(value){paused=value;run();},finish(value){scenes.forEach(s=>s.finish=value);render();},night(value){scenes[1].night=value;render();}};
document.addEventListener('visibilitychange',run);run();
})();

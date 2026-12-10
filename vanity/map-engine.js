/* Deterministic, frame-rate-independent movement across the open résumé atlas. */
(function(root){
 const stops=[{id:'education',x:200,y:200,name:'Education'},{id:'research',x:590,y:175,name:'AI research'},{id:'group',x:965,y:235,name:'Bench & Bolt'},{id:'experience',x:400,y:390,name:'Experience'},{id:'tap',x:735,y:420,name:'Circuit Match'},{id:'contact',x:1035,y:590,name:'Contact'},{id:'about',x:190,y:565,name:'About Suman'},{id:'resume',x:510,y:635,name:'Résumé & PDF'}];
 function insideBounds(x,y){return x>=24&&x<=1176&&y>=30&&y<=730;}
 class Drive{
  constructor(){this.reset();}
  reset(){this.x=600;this.y=600;this.angle=0;this.vx=0;this.vy=0;this.moved=false;}
  stop(){this.vx=0;this.vy=0;}
  step(keys,dt){
   dt=Math.min(Math.max(dt,0),.05);if(!dt)return false;
   const dx=(keys.right?1:0)-(keys.left?1:0),dy=(keys.down?1:0)-(keys.up?1:0),length=Math.hypot(dx,dy),tx=length?dx/length*175:0,ty=length?dy/length*175:0;
   const tau=length?.105:.065,decay=Math.exp(-dt/tau),oldX=this.x,oldY=this.y,oldAngle=this.angle;
   // Exact exponential integration keeps acceleration consistent across refresh rates.
   this.x=Math.max(24,Math.min(1176,this.x+tx*dt+(this.vx-tx)*tau*(1-decay)));
   this.y=Math.max(30,Math.min(730,this.y+ty*dt+(this.vy-ty)*tau*(1-decay)));
   this.vx=tx+(this.vx-tx)*decay;this.vy=ty+(this.vy-ty)*decay;
   if((this.x===24&&this.vx<0)||(this.x===1176&&this.vx>0))this.vx=0;
   if((this.y===30&&this.vy<0)||(this.y===730&&this.vy>0))this.vy=0;
   if(Math.hypot(this.vx,this.vy)<.4&&!length)this.stop();
   if(length){const target=Math.atan2(dx,-dy)*180/Math.PI,delta=(((target-this.angle)%360+540)%360)-180;this.angle+=delta*(1-Math.exp(-dt/.085));if(Math.abs(delta)<.05)this.angle=target;}
   const moved=Math.abs(this.x-oldX)+Math.abs(this.y-oldY)>0.0001;
   if(moved)this.moved=true;
   return moved||Math.abs(this.angle-oldAngle)>.001;
  }
  nearby(){return stops.find(s=>Math.hypot(this.x-s.x,this.y-s.y)<=49)||null;}
 }
 const api={Drive,insideBounds,stops};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ResumeMap=api;
})(typeof window!=='undefined'?window:globalThis);

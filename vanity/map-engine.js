/* Deterministic, frame-rate-independent movement along the résumé city's roads. */
(function(root){
 const stops=[{id:'education',x:160,y:160,name:'Education'},{id:'research',x:600,y:160,name:'AI research'},{id:'group',x:1040,y:160,name:'Bench & Bolt'},{id:'experience',x:160,y:380,name:'Experience'},{id:'tap',x:600,y:380,name:'Circuit Match'},{id:'contact',x:1040,y:380,name:'Contact'},{id:'about',x:160,y:600,name:'About Suman'},{id:'resume',x:1040,y:600,name:'Résumé & PDF'}];
 function onRoad(x,y){return x>=115&&x<=1085&&y>=115&&y<=645&&([160,600,1040].some(n=>Math.abs(x-n)<=27)||[160,380,600].some(n=>Math.abs(y-n)<=27));}
 class Drive{constructor(){this.reset();}reset(){this.x=600;this.y=600;this.angle=0;this.moved=false;}step(keys,dt){dt=Math.min(Math.max(dt,0),.05);let dx=(keys.right?1:0)-(keys.left?1:0),dy=(keys.down?1:0)-(keys.up?1:0);const len=Math.hypot(dx,dy);if(!len)return false;dx=dx/len*175*dt;dy=dy/len*175*dt;let moved=false;
  // Small axis-separated steps preserve collision boundaries even at slow frame rates.
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2));for(let i=0;i<count;i++){if(onRoad(this.x+dx/count,this.y)){this.x+=dx/count;moved=true;}if(onRoad(this.x,this.y+dy/count)){this.y+=dy/count;moved=true;}}
  if(moved){this.angle=Math.atan2(dx,-dy)*180/Math.PI;this.moved=true;}return moved;}
  nearby(){return stops.find(s=>Math.hypot(this.x-s.x,this.y-s.y)<=49)||null;}
 }
 const api={Drive,onRoad,stops};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ResumeMap=api;
})(typeof window!=='undefined'?window:globalThis);

/* Deterministic, frame-rate-independent movement across the open résumé atlas. */
(function(root){
 const stops=[{id:'education',x:200,y:200,name:'Education'},{id:'research',x:590,y:175,name:'AI research'},{id:'group',x:965,y:235,name:'Bench & Bolt'},{id:'experience',x:400,y:390,name:'Experience'},{id:'tap',x:735,y:420,name:'Circuit Match'},{id:'contact',x:1035,y:590,name:'Contact'},{id:'about',x:190,y:565,name:'About Suman'},{id:'resume',x:510,y:635,name:'Résumé & PDF'}];
 function insideBounds(x,y){return x>=24&&x<=1176&&y>=30&&y<=730;}
 class Drive{constructor(){this.reset();}reset(){this.x=600;this.y=600;this.angle=0;this.moved=false;}
  step(keys,dt){dt=Math.min(Math.max(dt,0),.05);const dx=(keys.right?1:0)-(keys.left?1:0),dy=(keys.down?1:0)-(keys.up?1:0),length=Math.hypot(dx,dy);if(!length)return false;
   const oldX=this.x,oldY=this.y;this.x=Math.max(24,Math.min(1176,this.x+dx/length*175*dt));this.y=Math.max(30,Math.min(730,this.y+dy/length*175*dt));
   const moved=this.x!==oldX||this.y!==oldY;if(moved){this.angle=Math.atan2(dx,-dy)*180/Math.PI;this.moved=true;}return moved;
  }
  nearby(){return stops.find(s=>Math.hypot(this.x-s.x,this.y-s.y)<=49)||null;}
 }
 const api={Drive,insideBounds,stops};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ResumeMap=api;
})(typeof window!=='undefined'?window:globalThis);

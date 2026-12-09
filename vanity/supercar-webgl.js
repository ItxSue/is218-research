import * as T from './vendor/three.module.min.js';
// Original VECTOR / 01 geometry, using physically based clearcoat and studio reflections.
const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=T.MathUtils.clamp;
function shellGeometry(){
 const p=[],ix=[],N=140,M=72;
 for(let j=0;j<=N;j++){const z=-4.35+j/N*8.7;
  const w=1.63+.19*Math.exp(-(((z+2.6)/.85)**2))+.17*Math.exp(-(((z-2.55)/.9)**2))-.24*Math.exp(-(((z-4.35)/.45)**2))-.12*Math.exp(-(((z+4.35)/.4)**2));
  const f=.38*Math.exp(-(((z+2.55)/.87)**2))+.39*Math.exp(-(((z-2.55)/.87)**2));
  const top=1.04+f-.22*Math.exp(-(((z-4.35)/.6)**2));
  for(let k=0;k<=M;k++){const a=k/M*Math.PI*2,xx=Math.sin(a),yy=Math.cos(a),x=w*Math.sign(xx)*Math.abs(xx)**.66;
   let y=yy>=0?.86+(top-.86)*Math.pow(yy,.48):.86-.46*Math.pow(-yy,.38);
   // Deep central hood with substantial rounded wheel shoulders.
   if(yy>0)y+=Math.pow(Math.abs(xx),2)*f*.45;
   p.push(x,y,z);
  }
 }
 for(let j=0;j<N;j++)for(let k=0;k<M;k++){const a=j*(M+1)+k,b=a+M+1;const mid=[(p[a*3]+p[(b+1)*3])/2,(p[a*3+1]+p[(b+1)*3+1])/2,(p[a*3+2]+p[(b+1)*3+2])/2];
  const dz=Math.min(Math.abs(mid[2]-2.55),Math.abs(mid[2]+2.55));const arch=.76+Math.sqrt(Math.max(0,.84**2-dz**2));
  if(Math.abs(mid[0])>1.37&&dz<.84&&mid[1]<arch)continue;
  ix.push(a,b,a+1,a+1,b,b+1);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
function canopyGeometry(){const p=[],ix=[],N=55,M=36;
 for(let j=0;j<=N;j++){const z=-1.94+j/N*3.28,t=j/N,bulge=Math.sin(t*Math.PI)**.68;
  const w=1.23-.31*bulge,y=1.17+.88*bulge;
  for(let k=0;k<=M;k++){const u=k/M*2-1;p.push(u*(w+.14*Math.abs(u)),1.14+(y-1.14)*Math.sqrt(Math.max(0,1-u*u*.88)),z);}
 }
 for(let j=0;j<N;j++)for(let k=0;k<M;k++){const a=j*(M+1)+k,b=a+M+1;ix.push(a,a+1,b,a+1,b+1,b);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
function tube(points,r,mat,parent){const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));const mesh=new T.Mesh(new T.TubeGeometry(curve,48,r,8,false),mat);parent.add(mesh);return mesh;}
function box(size,pos,mat,parent){const mesh=new T.Mesh(new T.BoxGeometry(...size),mat);mesh.position.set(...pos);parent.add(mesh);return mesh;}
function buildCar(){
 const car=new T.Group(),wheels=[],paint=new T.MeshPhysicalMaterial({color:0xb80c27,metalness:.55,roughness:.27,clearcoat:.9,clearcoatRoughness:.10,side:T.DoubleSide});
 const carbon=new T.MeshStandardMaterial({color:0x10161c,metalness:.35,roughness:.36}),glass=new T.MeshPhysicalMaterial({color:0x121e2a,metalness:.54,roughness:.065,clearcoat:1,clearcoatRoughness:.03,side:T.DoubleSide});
 const alloy=new T.MeshStandardMaterial({color:0x99a5b2,metalness:.96,roughness:.25}),tire=new T.MeshStandardMaterial({color:0x0b0d10,roughness:.8}),brake=new T.MeshStandardMaterial({color:0xb51028,metalness:.5,roughness:.3});
 const led=new T.MeshBasicMaterial({color:0xccefff}),redLED=new T.MeshBasicMaterial({color:0xff1738});
 const body=new T.Mesh(shellGeometry(),paint);body.castShadow=true;body.receiveShadow=true;car.add(body);const canopy=new T.Mesh(canopyGeometry(),glass);canopy.castShadow=true;car.add(canopy);
 // Trim defines a real windshield and side-glass silhouette around the smooth canopy.
 for(const s of [-1,1]){
  tube([[s*1.34,1.18,1.24],[s*1.17,1.38,.64],[s*1.06,1.45,-.22],[s*1.16,1.38,-1.12],[s*1.34,1.19,-1.9]],.025,paint,car);
  tube([[s*1.29,1.15,-1.85],[s*1.43,1.16,-.5],[s*1.35,1.15,1.15]],.027,carbon,car);
  // Blade LEDs embedded into the nose, dark radiator ducts and side scoops.
  tube([[s*.70,.96,4.21],[s*1.13,1.02,4.16],[s*1.47,1.11,3.93]],.034,led,car);
  tube([[s*1.47,1.11,3.93],[s*1.49,.91,4.03]],.025,led,car);
  const vent=box([.55,.20,.08],[s*1.0,.59,4.26],carbon,car);vent.rotation.z=s*.12;
  for(let n=0;n<4;n++)box([.018,.15,.025],[s*1+n*.09-.14,.59,4.315],alloy,car);
  const scoop=box([.055,.36,1.0],[s*1.65,.88,-.45],carbon,car);scoop.rotation.x=-.12;
  tube([[s*1.72,.52,-1.65],[s*1.79,.47,.8],[s*1.72,.43,1.8]],.06,carbon,car);
  tube([[s*.30,1.09,-4.25],[s*1.02,1.14,-4.23],[s*1.51,1.12,-4.12]],.03,redLED,car);
  const mirror=box([.26,.075,.18],[s*1.65,1.34,.38],carbon,car);mirror.rotation.y=s*.22;
  tube([[s*1.23,1.24,.48],[s*1.57,1.32,.41]],.025,carbon,car);
  // Hood air channels and fine panel seams.
  tube([[s*.62,1.08,1.43],[s*.78,1.10,2.1],[s*.58,.99,3.5]],.012,carbon,car);
  tube([[s*1.50,1.12,.96],[s*1.60,.91,.77],[s*1.63,.64,-1.20]],.009,carbon,car);
 }
 box([3.45,.06,.50],[0,.38,4.29],carbon,car);box([3.3,.10,.6],[0,.41,-4.25],carbon,car);
 // A restrained curved wing rather than an oversized polygon.
 for(const x of [-.95,.95])box([.055,.32,.15],[x,1.35,-3.77],carbon,car);
 tube([[-1.9,1.57,-3.89],[-.95,1.56,-3.94],[0,1.53,-3.95],[.95,1.56,-3.94],[1.9,1.57,-3.89]],.075,carbon,car);
 for(const x of [-1.67,1.67])for(const z of [-2.55,2.55]){
  const group=new T.Group();group.position.set(x,.75,z);car.add(group);wheels.push(group);
  const rubber=new T.Mesh(new T.TorusGeometry(.595,.153,24,72),tire);rubber.rotation.y=Math.PI/2;group.add(rubber);
  const rim=new T.Mesh(new T.TorusGeometry(.502,.027,12,72),alloy);rim.rotation.y=Math.PI/2;rim.position.x=Math.sign(x)*.165;group.add(rim);
  const disc=new T.Mesh(new T.CylinderGeometry(.44,.44,.032,64),new T.MeshStandardMaterial({color:0x58616a,metalness:.8,roughness:.45}));disc.rotation.z=Math.PI/2;group.add(disc);
  const face=new T.Group();face.position.x=Math.sign(x)*.17;group.add(face);
  for(let i=0;i<10;i++){const angle=i/10*Math.PI*2;const spoke=box([.065,.40,.035],[0,Math.cos(angle)*.25,Math.sin(angle)*.25],alloy,face);spoke.rotation.x=angle;}
  const hub=new T.Mesh(new T.CylinderGeometry(.11,.11,.065,24),carbon);hub.rotation.z=Math.PI/2;face.add(hub);
  const caliper=box([.10,.26,.10],[Math.sign(x)*.09,.08,.37],brake,group);
  // Two circumferential grooves add a readable tire surface at close range.
  for(const off of [-.06,.06]){const groove=new T.Mesh(new T.TorusGeometry(.743,.006,6,72),carbon);groove.rotation.y=Math.PI/2;groove.position.x=off;group.add(groove);}
 }
 car.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 return{car,paint,wheels};
}
function environment(renderer){const room=new T.Scene();room.background=new T.Color(0x10151f);
 const panels=[[[18,3,5],[0,8,0],0xffffff,1.8],[[3,8,15],[-8,2,0],0xc7dfff,1.1],[[3,8,15],[8,2,-1],0xffffff,1.5],[[10,4,2],[0,3,-10],0xff6b7c,.7]];
 for(const [size,pos,color,power] of panels)box(size,pos,new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power)}),room);
 const pm=new T.PMREMGenerator(renderer);const target=pm.fromScene(room,.07);pm.dispose();room.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});return target;
}
export function start(state){
 let paused=state.paused,finish=state.finish,night=state.night,time=0,last=0,raf;
 const scenes=[];
 for(const [id,hero] of [['supercar-hero',true],['supercar-display',false]]){
  const canvas=document.getElementById(id),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.90;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();scene.fog=new T.Fog(0x080b11,17,55);const camera=new T.PerspectiveCamera(35,1,.1,100);const env=environment(renderer);scene.environment=env.texture;scene.environmentIntensity=.72;
  const model=buildCar();scene.add(model.car);const hemi=new T.HemisphereLight(0xc6d9ff,0x24121e,1.3);scene.add(hemi);
  const key=new T.DirectionalLight(0xffffff,2.3);key.position.set(-3,7,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-7;key.shadow.camera.right=7;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;key.shadow.bias=-.001;scene.add(key);
  const fill=new T.DirectionalLight(0xb9d8ff,1.1);fill.position.set(6,3,-4);scene.add(fill);const rim=new T.DirectionalLight(0xff5269,1.4);rim.position.set(-5,2,-6);scene.add(rim);
  const ground=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshStandardMaterial({color:0x0a0d13,metalness:.02,roughness:.94,envMapIntensity:.08}));ground.rotation.x=-Math.PI/2;ground.position.y=-.006;ground.receiveShadow=true;scene.add(ground);
  const lanes=[];if(hero)for(let i=0;i<32;i++)for(const x of [-5.5,5.5]){const m=box([.06,.012,2.8],[x,.012,-i*5],new T.MeshBasicMaterial({color:x<0?0x623342:0x5f6c7e}),scene);lanes.push(m);}
  let width=0,height=0,visible=true,pointer=0;
  const resize=()=>{const r=canvas.getBoundingClientRect();width=r.width;height=r.height;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();draw();};
  new ResizeObserver(resize).observe(canvas);new IntersectionObserver(e=>{visible=e[0].isIntersecting;}).observe(canvas);
  canvas.addEventListener('pointermove',e=>{pointer=(e.offsetX/Math.max(width,1)-.5)*.16;});canvas.addEventListener('pointerleave',()=>pointer=0);
  const draw=()=>{if(!width||!visible)return;const small=width<800;
   const angle=.81+Math.sin(time*.12)*.07+pointer,radius=hero?(small?16:16):11.5;
   camera.position.set(Math.sin(angle)*radius,hero?5.3:4.6,Math.cos(angle)*radius);camera.lookAt(0,.85,0);
   camera.setViewOffset(width,height,hero?width*(small?-.05:-.23):0,hero?-height*.16:0,width,height);
   model.car.position.y=Math.sin(time*2)*.006;model.wheels.forEach(w=>w.rotation.x=-time*4.5);lanes.forEach((l,i)=>l.position.z=-((Math.floor(i/2)*5-time*10+160)%160)+12);
   model.paint.color.set({red:0xa70725,silver:0x98a8ba,black:0x151d2a}[finish]||0xa70725);renderer.toneMappingExposure=!hero&&night?.60:.90;renderer.render(scene,camera);
  };
  scenes.push({draw});resize();
 }
 function render(){scenes.forEach(s=>s.draw());}
 function tick(now){const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!paused&&!document.hidden)time+=dt;render();if(!paused&&!document.hidden)raf=requestAnimationFrame(tick);}
 function run(){cancelAnimationFrame(raf);last=0;if(!paused&&!document.hidden)raf=requestAnimationFrame(tick);else render();}
 document.addEventListener('visibilitychange',run);run();
 return{pause(v){paused=v;run();},finish(v){finish=v;render();},night(v){night=v;render();}};
}
export {shellGeometry,canopyGeometry,buildCar};

const modal=document.getElementById('window'),body=document.getElementById('window-body'),map=document.getElementById('drive-map'),scroll=document.getElementById('map-scroll'),car=document.getElementById('map-car'),nearName=document.getElementById('nearby-name'),openNearby=document.getElementById('open-nearby'),announcement=document.getElementById('drive-announcement');
const driver=new ResumeMap.Drive(),keys={up:false,down:false,left:false,right:false},visited=new Set();
let lastOpened,gameCleanup=()=>{},near=null,lastTime=0,arrival=0,suppressed=null,frame;
function clearKeys(){Object.keys(keys).forEach(k=>keys[k]=false);document.querySelectorAll('[data-direction]').forEach(b=>b.classList.remove('pressed'));}
function openStop(id,trigger){if(modal.open)return;clearKeys();gameCleanup();lastOpened=trigger||map;suppressed=driver.nearby()?.id||id;arrival=0;body.replaceChildren(document.getElementById(id).content.cloneNode(true));modal.showModal();modal.scrollTop=0;document.getElementById('close-window').focus();if(id==='tap')setupJewels();visited.add(id);document.getElementById('visit-progress').textContent=visited.size+' of 8 places explored';document.querySelectorAll('[data-stop="'+id+'"],[data-shortcut="'+id+'"]').forEach(b=>b.classList.add('visited'));}
document.querySelectorAll('[data-open]').forEach(button=>button.addEventListener('click',()=>openStop(button.dataset.open,button)));
document.getElementById('close-window').addEventListener('click',()=>modal.close());modal.addEventListener('close',()=>{gameCleanup();clearKeys();lastTime=0;(lastOpened?.isConnected?lastOpened:map).focus({preventScroll:true});});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
const keyMap={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
map.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||modal.open)return;const direction=keyMap[e.key]||keyMap[e.key.toLowerCase()];if(direction){e.preventDefault();keys[direction]=true;}else if(e.key==='Enter'&&near&&e.target===map){e.preventDefault();openStop(near.id,map);}});
window.addEventListener('keyup',e=>{const direction=keyMap[e.key]||keyMap[e.key.toLowerCase()];if(direction)keys[direction]=false;});
map.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))map.focus({preventScroll:true});});map.addEventListener('focusout',e=>{if(!map.contains(e.relatedTarget))clearKeys();});window.addEventListener('blur',clearKeys);document.addEventListener('visibilitychange',()=>{clearKeys();lastTime=0;});
document.querySelectorAll('[data-direction]').forEach(button=>{let active=false;const stop=()=>{if(active){active=false;keys[button.dataset.direction]=false;button.classList.remove('pressed');}};button.addEventListener('pointerdown',e=>{if(modal.open)return;e.preventDefault();clearKeys();map.focus({preventScroll:true});active=true;keys[button.dataset.direction]=true;button.classList.add('pressed');button.setPointerCapture(e.pointerId);});button.addEventListener('pointerup',stop);button.addEventListener('pointercancel',stop);button.addEventListener('lostpointercapture',stop);button.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();keys[button.dataset.direction]=true;}});button.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();keys[button.dataset.direction]=false;}});button.addEventListener('blur',stop);});
openNearby.addEventListener('click',()=>{if(near)openStop(near.id,map);});
document.getElementById('reset-car').addEventListener('click',()=>{driver.reset();clearKeys();suppressed=null;arrival=0;near=null;paint();updateNearby();map.focus({preventScroll:true});announcement.textContent='Car returned to the starting point.';});
function paint(){car.style.left=(driver.x/12)+'%';car.style.top=(driver.y/7.6)+'%';car.style.setProperty('--heading',driver.angle+'deg');}
function updateNearby(){const n=driver.nearby();if(n?.id!==near?.id){near=n;arrival=0;nearName.textContent=n?n.name:'Between destinations';openNearby.disabled=!n;openNearby.textContent=n?'Open '+n.name:'Drive to a stop';map.querySelectorAll('[data-stop]').forEach(b=>b.classList.toggle('nearby',b.dataset.stop===n?.id));if(n)announcement.textContent='Near '+n.name+'. Stop to open, or press Enter.';if(!n)suppressed=null;}}
function follow(){if(scroll.scrollWidth<=scroll.clientWidth+2)return;const x=driver.x/1200*map.clientWidth;if(x<scroll.scrollLeft+70||x>scroll.scrollLeft+scroll.clientWidth-70)scroll.scrollLeft=x-scroll.clientWidth/2;}
function tick(now){const dt=lastTime?Math.min((now-lastTime)/1000,.05):0;lastTime=now;if(!modal.open&&!document.hidden){const moved=driver.step(keys,dt);if(moved){paint();follow();arrival=0;}updateNearby();if(near&&driver.moved&&near.id!==suppressed&&!moved&&!Object.values(keys).some(Boolean)){arrival+=dt;if(arrival>.85)openStop(near.id,map);}}frame=requestAnimationFrame(tick);}
paint();scroll.scrollLeft=map.clientWidth*.5-scroll.clientWidth*.5;frame=requestAnimationFrame(tick);
function setupJewels(){
 const board=document.getElementById('heist-board'), stats=document.getElementById('heist-stats'), message=document.getElementById('heist-message'), prize=document.getElementById('heist-prize');
 const jewels=[['＋','Power'],['⌁','Signal'],['◇','Sensor'],['▥','Battery'],['◎','Motor'],['⏣','Processor']];
 let first=null,locked=false,moves=0,pairs=0,streak=0,hideTimer;
 gameCleanup=()=>clearTimeout(hideTimer);
 function start(){
  clearTimeout(hideTimer);first=null;locked=false;moves=pairs=streak=0;prize.hidden=true;board.replaceChildren();
  stats.textContent='0 / 6 pairs · 0 moves';message.textContent='Select two panels. Find the matching components.';
  const deck=jewels.flatMap((j,i)=>[{j,i},{j,i}]);
  for(let i=deck.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[deck[i],deck[k]]=[deck[k],deck[i]];}
  deck.forEach(({j,i},position)=>{
   const card=document.createElement('button');card.className='jewel-card jewel-'+i;card.dataset.pair=String(i);card.setAttribute('aria-label','Panel '+(position+1)+', hidden');
   const back=document.createElement('span');back.className='jewel-back';back.textContent='SK';back.setAttribute('aria-hidden','true');
   const face=document.createElement('span');face.className='jewel-face';face.setAttribute('aria-hidden','true');face.innerHTML='<b>'+j[0]+'</b><small>'+j[1]+'</small>';card.append(back,face);board.append(card);
   card.addEventListener('click',()=>{
    if(locked||card===first||card.classList.contains('matched'))return;
    card.classList.add('revealed');card.setAttribute('aria-label','Panel '+(position+1)+', '+j[1]);
    if(!first){first=card;message.textContent=j[1]+'. Find its match.';return;}
    moves++;const other=first;first=null;
    if(other.dataset.pair===card.dataset.pair){
     pairs++;streak++;[other,card].forEach(c=>{c.classList.add('matched');c.setAttribute('aria-disabled','true');c.setAttribute('aria-label',c.getAttribute('aria-label')+', matched');});
     message.textContent=streak>1?streak+' pairs in a row. Keep the signal going!':'Connection confirmed. One step closer.';
     if(pairs===6){prize.hidden=false;document.getElementById('heist-result').textContent='Circuit completed in '+moves+' moves. '+(moves<=9?'A sharp signal.':moves<=15?'A well-connected system.':'Every component is connected.');message.textContent='All six pairs connected. Systems check complete.';}
    }else{
     locked=true;streak=0;message.textContent='Not a pair. Take a look, then try again.';
     hideTimer=setTimeout(()=>{[other,card].forEach(c=>{c.classList.remove('revealed');c.setAttribute('aria-label','Panel '+(Array.from(board.children).indexOf(c)+1)+', hidden');});locked=false;message.textContent='The panels are hidden again. What do you remember?';},1100);
    }
    stats.textContent=pairs+' / 6 pairs · '+moves+' moves';
   });
  });
 }
 document.getElementById('heist-reset').addEventListener('click',start);start();
}

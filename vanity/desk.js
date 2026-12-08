const desk = document.getElementById('desk');
const modal = document.getElementById('window');
const body = document.getElementById('window-body');
const status = document.getElementById('desk-status');
let lastOpened;
let timer;
let gameCleanup = () => {};
let layer = 12;
function closeFile() { modal.close(); }
document.getElementById('close-window').addEventListener('click', closeFile);
modal.addEventListener('click', event => { if (event.target === modal) { const r=modal.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) closeFile(); } });
modal.addEventListener('close', () => { clearTimeout(timer); gameCleanup(); if(lastOpened) lastOpened.focus(); });
function openFile(button) {
  gameCleanup();
  lastOpened = button;
  body.replaceChildren(document.getElementById(button.dataset.open).content.cloneNode(true));
  modal.showModal();
  modal.scrollTop=0;
  document.getElementById('close-window').focus();
  if (button.dataset.open === 'tap') setupJewels();
}
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', event => {
  if (button._suppressClick) { event.preventDefault(); return; }
  openFile(button);
}));
document.querySelectorAll('[data-object]').forEach(object => {
  let drag;
  let dx=0,dy=0;
  const move = () => { object.style.setProperty('--dx',dx+'px'); object.style.setProperty('--dy',dy+'px'); };
  object.addEventListener('pointerdown', event => {
    if(event.button!==0 || !matchMedia('(pointer:fine) and (min-width:821px)').matches) return;
    drag={startX:event.clientX,startY:event.clientY,dx,dy,moved:false};
    object.setPointerCapture(event.pointerId);
    object.style.zIndex=++layer;
    object.focus({preventScroll:true});
  });
  object.addEventListener('pointermove', event => {
    if(!drag) return;
    const mx=event.clientX-drag.startX,my=event.clientY-drag.startY;
    if(Math.hypot(mx,my)>6) drag.moved=true;
    if(!drag.moved)return;
    object.classList.add('dragging');
    const r=desk.getBoundingClientRect();
    dx=Math.max(-r.width*.35,Math.min(r.width*.35,drag.dx+mx));
    dy=Math.max(-r.height*.3,Math.min(r.height*.3,drag.dy+my));
    move();
  });
  const end = () => {
    if(!drag)return;
    if(drag.moved){object._suppressClick=true;setTimeout(()=>object._suppressClick=false,200);status.textContent=object.dataset.object+' moved. Use Tidy my desk to reset.';}
    object.classList.remove('dragging');drag=null;
  };
  object.addEventListener('pointerup',end);object.addEventListener('pointercancel',end);
  object.addEventListener('keydown',event=>{
    if(event.shiftKey && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key) && innerWidth>820){
      event.preventDefault();
      dx+=event.key==='ArrowLeft'?-15:event.key==='ArrowRight'?15:0;
      dy+=event.key==='ArrowUp'?-15:event.key==='ArrowDown'?15:0;
      dx=Math.max(-150,Math.min(150,dx));dy=Math.max(-100,Math.min(100,dy));move();
      status.textContent=object.dataset.object+' moved.';
    }
  });
  object.addEventListener('reset-position',()=>{dx=dy=0;move();object.style.zIndex='';});
});
document.getElementById('reset').addEventListener('click',()=>{
 document.querySelectorAll('[data-object]').forEach(object=>object.dispatchEvent(new Event('reset-position')));
 document.getElementById('stamp-print').classList.remove('visible');status.textContent='Vanity reset. All objects returned to their original positions.';
});
document.getElementById('lamp').addEventListener('click',event=>{
 const on=desk.classList.toggle('lit');const button=event.currentTarget;
 button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Turn off the desk lamp':'Turn on the desk lamp');status.textContent=on?'A little extra light.':'Back to daylight.';
});
const messages=['A LITTLE GLITTER.\nA LOT OF GRIT.','GOOD QUESTION.\nKEEP GOING.','IDEAS WELCOME.\nALWAYS.','A LITTLE SPARK.\nA NEW POSSIBILITY.'];let stampIndex=0;
document.getElementById('stamp').addEventListener('click',()=>{
 const print=document.getElementById('stamp-print');print.classList.remove('visible');print.textContent=messages[stampIndex++%messages.length];
 requestAnimationFrame(()=>requestAnimationFrame(()=>print.classList.add('visible')));
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(let i=0;i<14;i++){const bit=document.createElement('span');bit.className='spark';bit.setAttribute('aria-hidden','true');bit.style.cssText=`--x:36%;--y:47%;--tx:${Math.random()*190-95}px;--ty:${Math.random()*150-100}px;--c:${['#e582b1','#fff1fa','#cfb16d','#b570a5'][i%4]};`;desk.append(bit);setTimeout(()=>bit.remove(),850);}
});
function setupJewels(){
 const board=document.getElementById('heist-board'), stats=document.getElementById('heist-stats'), message=document.getElementById('heist-message'), prize=document.getElementById('heist-prize');
 const jewels=[['♥','Ruby heart'],['◆','Diamond'],['✦','Golden star'],['●','Pearl'],['❀','Flower brooch'],['☾','Moon charm']];
 let first=null,locked=false,moves=0,pairs=0,streak=0,hideTimer;
 gameCleanup=()=>clearTimeout(hideTimer);
 function start(){
  clearTimeout(hideTimer);first=null;locked=false;moves=pairs=streak=0;prize.hidden=true;board.replaceChildren();
  stats.textContent='0 / 6 pairs · 0 moves';message.textContent='Pick any two boxes. Matching jewels stay yours.';
  const deck=jewels.flatMap((j,i)=>[{j,i},{j,i}]);
  for(let i=deck.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[deck[i],deck[k]]=[deck[k],deck[i]];}
  deck.forEach(({j,i},position)=>{
   const card=document.createElement('button');card.className='jewel-card jewel-'+i;card.dataset.pair=String(i);card.setAttribute('aria-label','Box '+(position+1)+', hidden');
   const back=document.createElement('span');back.className='jewel-back';back.textContent='sk';back.setAttribute('aria-hidden','true');
   const face=document.createElement('span');face.className='jewel-face';face.setAttribute('aria-hidden','true');face.innerHTML='<b>'+j[0]+'</b><small>'+j[1]+'</small>';card.append(back,face);board.append(card);
   card.addEventListener('click',()=>{
    if(locked||card===first||card.classList.contains('matched'))return;
    card.classList.add('revealed');card.setAttribute('aria-label','Box '+(position+1)+', '+j[1]);
    if(!first){first=card;message.textContent=j[1]+'. Find its partner.';return;}
    moves++;const other=first;first=null;
    if(other.dataset.pair===card.dataset.pair){
     pairs++;streak++;[other,card].forEach(c=>{c.classList.add('matched');c.setAttribute('aria-disabled','true');c.setAttribute('aria-label',c.getAttribute('aria-label')+', matched');});
     message.textContent=streak>1?streak+' pairs in a row. A sparkling streak!':'A perfect pair. Into the collection it goes.';
     if(pairs===6){prize.hidden=false;document.getElementById('heist-result').textContent='Vault unlocked in '+moves+' moves. '+(moves<=9?'A diamond-level memory.':moves<=15?'A rather brilliant little heist.':'Every jewel found its way home.');message.textContent='All six pairs found! Your velvet vault is unlocked.';}
    }else{
     locked=true;streak=0;message.textContent='Not a pair. Take a look, then try again.';
     hideTimer=setTimeout(()=>{[other,card].forEach(c=>{c.classList.remove('revealed');c.setAttribute('aria-label','Box '+(Array.from(board.children).indexOf(c)+1)+', hidden');});locked=false;message.textContent='The jewels are hiding again. What do you remember?';},1100);
    }
    stats.textContent=pairs+' / 6 pairs · '+moves+' moves';
   });
  });
 }
 document.getElementById('heist-reset').addEventListener('click',start);start();
}

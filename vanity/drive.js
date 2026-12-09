const modal=document.getElementById('window'),body=document.getElementById('window-body');
let lastOpened,gameCleanup=()=>{};
document.querySelectorAll('[data-open]').forEach(button=>button.addEventListener('click',()=>{
 gameCleanup();lastOpened=button;body.replaceChildren(document.getElementById(button.dataset.open).content.cloneNode(true));modal.showModal();modal.scrollTop=0;document.getElementById('close-window').focus();if(button.dataset.open==='tap')setupJewels();
}));
document.getElementById('close-window').addEventListener('click',()=>modal.close());
modal.addEventListener('close',()=>{gameCleanup();lastOpened?.focus();});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
const motion=document.getElementById('motion-toggle'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
let paused=reduced.matches;
function syncMotion(){document.body.classList.toggle('paused',paused);motion.textContent=paused?'Play motion':'Pause motion';motion.setAttribute('aria-pressed',String(paused));window.supercar.pause(paused);}
motion.addEventListener('click',()=>{paused=!paused;syncMotion();});
reduced.addEventListener('change',e=>{paused=e.matches;syncMotion();});
document.querySelectorAll('[data-color]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-color]').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});window.supercar.finish(button.dataset.color);}));
document.getElementById('scene-toggle').addEventListener('click',e=>{const night=document.querySelector('.console').classList.toggle('night');e.currentTarget.setAttribute('aria-pressed',String(night));e.currentTarget.textContent=night?'Switch to daylight':'Switch to night';document.getElementById('scene-label').textContent=night?'NIGHT MODE':'TRACK MODE';window.supercar.night(night);});
syncMotion();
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

(() => {
'use strict';
const KEY='suman-bench-bolt-demo-v1';
const transitions={'Pending review':['Accepted','Declined'],Accepted:['Completed'],Completed:[],Declined:[]};
const next={
 'Pending review':'Review the inquiry and accept or decline it. No repair or requested day is confirmed yet.',
 Accepted:'The shop agreed to take the job. Hand the inquiry ID and repair description to the repair staff; mark completed only after the work is finished.',
 Completed:'Repair work is recorded as finished. Communicate the outcome using this inquiry ID; no payment or appointment is created by this demo.',
 Declined:'The shop did not take this job. Communicate the decision using this inquiry ID. This record is closed.'
};
const main=document.getElementById('main'), initial=main.innerHTML;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let memory=[],storageOK=true;
function read(){try{const value=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(value)||value.some(r=>!Number.isSafeInteger(r.id)||r.id<1||!['city','road','other'].includes(r.bike)||!Object.hasOwn(transitions,r.status)||typeof r.rider!=='string'||typeof r.problem!=='string'||typeof r.preferred_day!=='string'))throw Error('Invalid saved demo');memory=value;return value;}catch(e){storageOK=false;return memory;}}
function save(rows){try{localStorage.setItem(KEY,JSON.stringify(rows));memory=rows;return true;}catch(e){storageOK=false;return false;}}
const badge=r=>`<span class="badge ${r.status.toLowerCase().replaceAll(' ','-')}">${esc(r.status)}</span>`;
function notice(text){const p=document.createElement('p');p.className='notice';p.setAttribute('role','status');p.textContent=text;main.prepend(p);}
function queue(){
 main.innerHTML=initial;const rows=read();
 const counts=[rows.length,...['Pending review','Accepted','Completed'].map(s=>rows.filter(r=>r.status===s).length)];
 main.querySelectorAll('.stats-strip strong').forEach((e,i)=>e.textContent=counts[i]);
 const cards=main.querySelector('.queue-cards');cards.replaceChildren();
 rows.slice().sort((a,b)=>b.id-a.id).forEach(r=>{const a=document.createElement('article');a.className='inquiry-card';a.innerHTML=`<div class="card-top"><span class="inquiry-number">REPAIR INQUIRY / ${r.id.toString().padStart(3,'0')}</span>${badge(r)}</div><h3><a href="#inquiry-${r.id}">${esc(r.rider)}</a></h3><p class="repair-problem">${esc(r.problem)}</p><div class="card-meta"><span>${esc(r.bike)} bike</span><span>${r.preferred_day?'Requested day — '+esc(r.preferred_day):'No day requested'}</span></div><div class="card-next"><span aria-hidden="true">✧</span><p>${next[r.status]}</p></div><a class="card-link" href="#inquiry-${r.id}">Open inquiry <span aria-hidden="true">＋</span></a>`;cards.append(a);});
 if(!rows.length)cards.innerHTML='<div class="empty-state"><span aria-hidden="true">✧</span><h3>A fresh start.</h3><p>No inquiries yet. Save your first one using the intake form.</p></div>';
 const form=main.querySelector('form');form.addEventListener('submit',e=>{
  e.preventDefault();const v=Object.fromEntries(['rider','bike','problem','preferred_day'].map(k=>[k,form.elements[k].value.trim()]));
  let error='';if(v.rider.length<1||v.rider.length>60)error='Enter a fictional rider label of 1–60 characters.';else if(!['city','road','other'].includes(v.bike))error='Choose city, road, or other.';else if(v.problem.length<1||v.problem.length>240)error='Describe the problem in 1–240 nonblank characters.';else if(v.preferred_day.length>40)error='Keep the preferred day within 40 characters.';
  form.parentElement.querySelector('.error')?.remove();if(error){const p=document.createElement('p');p.className='error';p.setAttribute('role','alert');p.textContent=error;form.before(p);return;}
  const latest=read(),id=Math.max(0,...latest.map(r=>r.id))+1;
  if(!save([...latest,{id,...v,status:'Pending review'}])){notice('Browser storage is unavailable. Allow site storage before saving; this inquiry has not been saved.');return;}
  location.hash='inquiry-'+id;
 });
 if(!storageOK)notice('Browser storage is unavailable or contains unreadable data. Existing data has not been overwritten.');
}
function detail(id){
 const r=read().find(r=>r.id===id);if(!r){queue();notice('That inquiry was not found in this browser.');return;}
 main.innerHTML=`<div class="detail-heading"><a class="back-link" href="#queue-title">Back to coordinator queue</a><p class="eyebrow">ONE REPAIR. EVERY DETAIL.</p><div class="detail-title"><div><span class="inquiry-number">REPAIR INQUIRY / ${id.toString().padStart(3,'0')}</span><h1>${esc(r.rider)}</h1></div>${badge(r)}</div><p>Inquiry #${id} · A little care, from start to finish.</p></div><div class="progress-track" aria-label="Repair progress"><div class="step done"><span>01</span><strong>Inquiry saved</strong></div><i></i><div class="step ${['Accepted','Completed'].includes(r.status)?'done':''}"><span>02</span><strong>${r.status==='Declined'?'Declined · closed':'Accepted'}</strong></div><i></i><div class="step ${r.status==='Completed'?'done':''}"><span>03</span><strong>Completed</strong></div></div><div class="detail-columns"><section class="panel detail-sheet"><p class="eyebrow">THE WORK ORDER</p><h2>In good hands.</h2><dl><div><dt>Status</dt><dd>${esc(r.status)}</dd></div><div><dt>Bike</dt><dd>${esc(r.bike)} bike</dd></div><div><dt>Repair description</dt><dd>${esc(r.problem)}</dd></div><div><dt>Preferred day</dt><dd>${esc(r.preferred_day||'Not requested')}<small>informational, not booked</small></dd></div></dl><span class="sheet-seal" aria-hidden="true">b&amp;b<small>HANDLE WITH CARE</small></span></section><aside class="handoff panel"><p class="eyebrow">KEEP IT MOVING</p><h2>Handoff and next step</h2><p class="handoff-copy">${next[r.status]}</p><p class="section-note">Use inquiry #${id} and the description for the staff handoff. This demo does not send messages or make appointments.</p><div class="actions"></div></aside></div>`;
 const actions=main.querySelector('.actions');
 if(!transitions[r.status].length)actions.innerHTML='<div class="closed-note"><span aria-hidden="true">✧</span><p>This inquiry is closed. Its status cannot be changed.</p></div>';
 transitions[r.status].forEach(target=>{const button=document.createElement('button');button.className=target==='Declined'?'secondary':'primary';button.textContent={Accepted:'Accept inquiry',Declined:'Decline inquiry',Completed:'Mark completed'}[target];button.addEventListener('click',()=>{
  const latest=read(),current=latest.find(row=>row.id===id);
  if(!current||current.status!==r.status){detail(id);notice('This inquiry changed in another tab. Review its current status.');return;}
  if(!transitions[current.status].includes(target)){notice('That status change is not allowed.');return;}
  if(!save(latest.map(row=>row.id===id?{...row,status:target}:row))){notice('Unable to save. Your decision has not been applied.');return;}
  detail(id);notice(`Inquiry #${id} is now ${target}.`);
 });actions.append(button);});
}
function route(){const match=location.hash.match(/^#inquiry-(\d+)$/);if(match){detail(Number(match[1]));window.scrollTo(0,0);}else{queue();const anchor=location.hash.slice(1);if(anchor)document.getElementById(anchor)?.scrollIntoView();}}
window.addEventListener('hashchange',route);window.addEventListener('storage',event=>{if(event.key===KEY)route();});route();
})();

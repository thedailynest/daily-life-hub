/* DailyNest - Government Schemes & Public Services hub (free, static data + auto headlines) */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:'';}catch{return '';}};
let DATA=null, UPDATES=[], tab='schemes', cat='all', level='all', query='', finder=null;
const TABS=['schemes','scholarships','jobs','helplines'];
const OCC={farmer:'Farmer',student:'Student',labour:'Unorganised worker / labourer',business:'Small business / self-employed',artisan:'Artisan / craftsperson',vendor:'Street vendor',salaried:'Salaried',jobseeker:'Job seeker'};
const NEEDS={girlChild:'Daughter below 10 years',pregnant:'Pregnant / new mother',noHouse:'No pucca (permanent) house',loan:'Want a business loan',skill:'Want skill training'};

function openHub(t){
  if(t&&TABS.includes(t)) tab=t;
  const nav=document.querySelector('[data-view="govtHub"]');
  if(nav) nav.click();
  renderAll();
}
function fmtDate(v){try{return new Date(v).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});}catch{return '';}}

async function load(){
  try{
    const r=await fetch(new URL('schemes.json',document.baseURI).href+'?v='+Date.now(),{cache:'no-store'});
    if(!r.ok) throw new Error('HTTP '+r.status);
    DATA=await r.json();
  }catch(e){console.warn('Schemes data unavailable',e);}
  try{
    const r=await fetch(new URL('govt-updates.json',document.baseURI).href+'?v='+Date.now(),{cache:'no-store'});
    if(r.ok){const d=await r.json();UPDATES=Array.isArray(d.items)?d.items.filter(i=>i&&i.title&&safeUrl(i.url)):[];}
  }catch(e){console.warn('Govt updates unavailable',e);}
  renderAll();
}

/* ---------- eligibility ---------- */
function evaluate(s){
  const e=s.elig||{}, f=finder; const why=[]; let score=0;
  if(e.state==='mp'&&f&&f.state==='other') return null;
  if(e.state==='mp'&&f&&f.state==='mp'){ score++; why.push('MP resident'); }
  if(!f) return {score:0,why:[]};
  const age=f.age;
  if(e.minAge!=null&&age!=null){ if(age<e.minAge) return null; }
  if(e.maxAge!=null&&age!=null){ if(age>e.maxAge) return null; }
  if((e.minAge!=null||e.maxAge!=null)&&age!=null){ score++; why.push('Age fits'); }
  if(e.gender&&f.gender&&f.gender!=='any'){ if(f.gender!==e.gender) return null; score++; why.push('Women-focused'); }
  if(e.area&&f.area&&f.area!=='any'){ if(f.area!==e.area) return null; score++; why.push('Rural area'); }
  if(e.occupations&&f.occ){ if(!e.occupations.includes(f.occ)) return null; score++; why.push(OCC[f.occ]); }
  if(e.categories&&f.category&&f.category!=='any'){ if(!e.categories.includes(f.category)) return null; score++; why.push(f.category); }
  if(e.any&&((f.category&&f.category!=='any')||(f.gender&&f.gender!=='any'))){
    const ok=e.any.some(c=>(c.categories&&c.categories.includes(f.category))||(c.gender&&c.gender===f.gender));
    if(!ok) return null; score++; why.push('Category/gender fits');
  }
  if(e.requires){
    const missing=e.requires.filter(r=>!f.needs.includes(r));
    if(missing.length&&f.needs.length) {/* user picked situations but not this one */ return null;}
    if(!missing.length){ score+=2; why.push(e.requires.map(r=>NEEDS[r]).join(', ')); }
  }
  return {score,why};
}

/* ---------- renderers ---------- */
function updatesBlock(cats,title){
  const rows=UPDATES.filter(i=>cats.includes(i.category)).slice(0,6);
  if(!rows.length) return '';
  return `<article class="panel gv-updates"><h2>${esc(title)}</h2><p class="muted">Auto-updated headlines (links to the publisher). Verify details on the official website.</p><ul>${rows.map(i=>`<li><a href="${esc(safeUrl(i.url))}" target="_blank" rel="noopener noreferrer">${esc(i.title)}</a><small>${esc(i.source)}${i.published?' · '+esc(fmtDate(i.published)):''}</small></li>`).join('')}</ul></article>`;
}
function finderPanel(){
  const f=finder||{};
  return `<details class="panel gv-finder" ${finder?'open':''}><summary>🔎 Eligibility Finder — meri kaunsi yojana ho sakti hai?</summary>
  <form id="gvFinderForm" class="form">
   <label>Umra (age)<input type="number" id="gvAge" min="0" max="120" value="${esc(f.age??'')}"></label>
   <label>Gender<select id="gvGender"><option value="any">Not specified</option><option value="female" ${f.gender==='female'?'selected':''}>Female</option><option value="male" ${f.gender==='male'?'selected':''}>Male</option></select></label>
   <label>Category<select id="gvCategory">${['any','General','OBC','SC','ST'].map(c=>`<option value="${c}" ${f.category===c?'selected':''}>${c==='any'?'Not specified':c}</option>`).join('')}</select></label>
   <label>Occupation<select id="gvOcc"><option value="">Not specified</option>${Object.entries(OCC).map(([k,v])=>`<option value="${k}" ${f.occ===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label>
   <label>Area<select id="gvArea"><option value="any">Not specified</option><option value="rural" ${f.area==='rural'?'selected':''}>Rural (gaon)</option><option value="urban" ${f.area==='urban'?'selected':''}>Urban (shehar)</option></select></label>
   <label>State<select id="gvState"><option value="any">Not specified</option><option value="mp" ${f.state==='mp'?'selected':''}>Madhya Pradesh</option><option value="other" ${f.state==='other'?'selected':''}>Other state</option></select></label>
   <fieldset class="wide gv-needs"><legend>Meri situation (jo lagu ho tick karein)</legend>${Object.entries(NEEDS).map(([k,v])=>`<label><input type="checkbox" name="gvNeed" value="${k}" ${(f.needs||[]).includes(k)?'checked':''}> ${esc(v)}</label>`).join('')}</fieldset>
   <div class="wide"><button type="submit">Find schemes</button> <button type="button" id="gvReset" class="ghost">Reset</button></div>
  </form><p class="muted">Ye sirf ek andaza hai, final eligibility official portal par hi tay hoti hai.</p></details>`;
}
function schemeCard(s,ev){
  const link=safeUrl(s.link);
  return `<article class="panel gv-card"><div class="gv-head"><div><h3>${esc(s.name)}</h3><span class="gv-badge ${s.level==='mp'?'mp':''}">${s.level==='mp'?'Madhya Pradesh':'Central'}</span>${ev&&ev.score?`<span class="gv-badge match">Possible match</span>`:''}</div></div>
  <p>${esc(s.summary)}</p>${ev&&ev.why.length?`<p class="gv-why">Match: ${esc(ev.why.join(' · '))}</p>`:''}
  <details><summary>Details, documents &amp; how to apply</summary>
   <p><b>Benefit:</b> ${esc(s.benefit)}</p><p><b>Who can apply:</b> ${esc(s.eligibility)}</p>
   ${s.documents&&s.documents.length?`<p><b>Documents:</b> ${s.documents.map(esc).join(', ')}</p>`:''}
   <p><b>How to apply:</b> ${esc(s.how)}</p></details>
  ${link?`<a class="gv-btn" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open official website ↗</a>`:''}</article>`;
}
function renderSchemes(){
  if(!DATA) return '<article class="panel">Schemes data load nahi ho pa raha. Connection check karke page refresh karein.</article>';
  const chips=[{id:'all',label:'All'}].concat(DATA.categories).map(c=>`<button type="button" class="gv-chip ${cat===c.id?'on':''}" data-gv-cat="${esc(c.id)}">${esc(c.label)}</button>`).join('');
  let list=DATA.schemes.map(s=>({s,ev:evaluate(s)})).filter(x=>x.ev!==null);
  if(cat!=='all') list=list.filter(x=>x.s.cats.includes(cat));
  if(level!=='all') list=list.filter(x=>x.s.level===level);
  const q=query.trim().toLowerCase();
  if(q) list=list.filter(x=>(x.s.name+' '+x.s.summary+' '+x.s.eligibility+' '+x.s.cats.join(' ')).toLowerCase().includes(q));
  if(finder) list.sort((a,b)=>b.ev.score-a.ev.score);
  return `${finderPanel()}
  <article class="panel gv-filters"><input id="gvSearch" type="search" placeholder="Scheme search (jaise kisan, pension, loan)…" value="${esc(query)}">
   <select id="gvLevel"><option value="all">Central + MP</option><option value="central" ${level==='central'?'selected':''}>Central only</option><option value="mp" ${level==='mp'?'selected':''}>Madhya Pradesh only</option></select>
   <div class="gv-chips">${chips}</div></article>
  <p class="muted gv-count">${list.length} scheme${list.length===1?'':'s'} ${finder?'(eligibility ke hisaab se)':''}</p>
  <div class="gv-grid">${list.map(x=>schemeCard(x.s,x.ev)).join('')||'<article class="panel">Is filter se koi scheme nahi mili. Filter badal kar dekhein.</article>'}</div>
  ${updatesBlock(['schemes','mp'],'Latest scheme headlines')}`;
}
function renderScholarships(){
  if(!DATA) return '';
  return `<div class="gv-grid">${DATA.scholarships.map(x=>`<article class="panel gv-card"><h3>${esc(x.name)}</h3><p>${esc(x.summary)}</p><a class="gv-btn" href="${esc(safeUrl(x.link))}" target="_blank" rel="noopener noreferrer">Open official website ↗</a></article>`).join('')}</div>
  <article class="panel"><p class="muted">Apni scholarship deadlines ko track karne ke liye <button type="button" class="gv-link" data-go-student>Student Zone → Scholarship &amp; Admission</button> use karein.</p></article>
  ${updatesBlock(['scholarship'],'Latest scholarship headlines')}`;
}
function renderJobs(){
  if(!DATA) return '';
  const groups={}; DATA.exams.forEach(x=>(groups[x.group]=groups[x.group]||[]).push(x));
  return `${updatesBlock(['jobs','results'],'Latest vacancy, result & admit card headlines')}
  <div class="gv-grid">${DATA.exams.map(x=>`<article class="panel gv-card"><h3>${esc(x.name)}</h3><span class="gv-badge">${esc(x.group)}</span><p>${esc(x.note)}</p><a class="gv-btn" href="${esc(safeUrl(x.link))}" target="_blank" rel="noopener noreferrer">Official website ↗</a></article>`).join('')}</div>
  ${updatesBlock(['mp'],'Madhya Pradesh updates')}`;
}
function renderHelplines(){
  if(!DATA) return '';
  const groups={}; DATA.helplines.forEach(x=>(groups[x.group]=groups[x.group]||[]).push(x));
  return Object.entries(groups).map(([g,rows])=>`<article class="panel"><h2>${esc(g)}</h2><div class="gv-help">${rows.map(h=>`<a class="gv-hl" href="tel:${esc(h.number.replace(/[^0-9+]/g,''))}"><b>${esc(h.number)}</b><span>${esc(h.name)}${h.note?'<small>'+esc(h.note)+'</small>':''}</span></a>`).join('')}</div></article>`).join('')+'<p class="notice">Numbers samay ke saath badal sakte hain; zaroorat se pehle confirm kar lein.</p>';
}
function renderAll(){
  const root=$('govtHubBody'); if(!root) return;
  const tabs=`<div class="gv-tabs" role="tablist">${[['schemes','₹ Schemes'],['scholarships','♧ Scholarships'],['jobs','▣ Jobs & Exams'],['helplines','♢ Helplines']].map(([k,l])=>`<button type="button" role="tab" class="${tab===k?'on':''}" data-gv-tab="${k}">${l}</button>`).join('')}</div>`;
  const body=tab==='schemes'?renderSchemes():tab==='scholarships'?renderScholarships():tab==='jobs'?renderJobs():renderHelplines();
  root.innerHTML=tabs+body+(DATA?`<p class="notice">${esc(DATA.note)} · Data updated: ${esc(DATA.updated)}</p>`:'');
  const s=$('gvSearch'); if(s&&document.activeElement!==s&&root.dataset.focusSearch){s.focus();s.setSelectionRange(s.value.length,s.value.length);}
  root.dataset.focusSearch='';
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-govt-tab]'); if(t){e.preventDefault();openHub(t.dataset.govtTab);return;}
  const tb=e.target.closest('[data-gv-tab]'); if(tb){tab=tb.dataset.gvTab;renderAll();return;}
  const c=e.target.closest('[data-gv-cat]'); if(c){cat=c.dataset.gvCat;renderAll();return;}
  if(e.target.closest('[data-go-student]')){document.querySelector('[data-view="scholarships"]')?.click();return;}
  if(e.target.id==='gvReset'){finder=null;renderAll();}
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='gvFinderForm') return; e.preventDefault();
  const age=parseInt($('gvAge').value,10);
  finder={age:Number.isFinite(age)?age:null,gender:$('gvGender').value,category:$('gvCategory').value,occ:$('gvOcc').value||'',area:$('gvArea').value,state:$('gvState').value,needs:[...document.querySelectorAll('input[name="gvNeed"]:checked')].map(x=>x.value)};
  cat='all';renderAll();
});
document.addEventListener('input',e=>{ if(e.target.id==='gvSearch'){query=e.target.value;$('govtHubBody').dataset.focusSearch='1';renderAll();} });
document.addEventListener('change',e=>{ if(e.target.id==='gvLevel'){level=e.target.value;renderAll();} });
load();
})();

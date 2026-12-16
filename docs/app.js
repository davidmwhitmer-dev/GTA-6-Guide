'use strict';
const icons = {
  share:'<path d="M12 15V3M7 8l5-5 5 5M5 11H3v10h18V11h-2"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  box:'<path d="M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l10 5"/>',
  play:'<path d="M6 3v18l15-9z"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  secret:'<path d="m3 9 4-5h10l4 5-9 12zM3 9h18M8 9l4 12 4-12m-8 0 4-5 4 5"/>',
  mission:'<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
  map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  bookmark:'<path d="M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z"/>',
  book:'<path d="M3 4h5q3 0 4 2 1-2 4-2h5v15h-5q-3 0-4 2-1-2-4-2H3zM12 6v15"/>',
  controller:'<path d="M8 7h8c2-1 4 0 5 3l1 6c.5 4-3 5-5 2l-2-2H9l-2 2c-2 3-5 2-5-1l1-7c1-3 3-4 5-3zM6 11v4m-2-2h4"/><circle cx="17" cy="11" r=".65"/><circle cx="19" cy="14" r=".65"/>',
  search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>', close:'<path d="m6 6 12 12m0-12L6 18"/>',
  player:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2c0-6 16-6 16 0v2"/>', combat:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  car:'<path d="m3 13 2-2 2-5h10l3 5 1 1v6H3zm2-2h14M5 18v2m14-2v2M6 15h2m8 0h2"/>',
  world:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 4-5 14 0 18 5-4 5-14 0-18z"/>', filters:'<path d="M3 7h6m4 0h8M3 17h10m4 0h4"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  cash:'<rect x="3" y="6" width="17" height="11" rx="1.5" transform="rotate(-10 12 12)"/><path d="m4 19 16-3M6 11l1-.2m9-1.8 1-.2"/><circle cx="12" cy="11.5" r="2.5"/>',
  shield:'<path d="M12 2 4 5v6c0 6 4 9 8 11 4-2 8-5 8-11V5z"/><path d="M12 6v11"/>', star:'<path d="m12 2 3 6.4 7 1-5 5 1.1 7-6.1-3.4-6.1 3.4 1.1-7-5-5 7-1z"/>',
  bolt:'<path d="m14 2-10 12h7l-1 8 10-13h-7z"/>', cloud:'<path d="M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-1 6 6 0 0 1 0 12H6z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l3 2"/>', key:'<circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-5-5 3-3m0 6 3-3"/>',
  save:'<path d="M4 3h13l4 4v14H3V3zM7 3v6h9V3M7 21v-8h10v8"/>', up:'<path d="M12 20V4m-6 6 6-6 6 6"/>'
};
function icon(name, style='') {return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" '+style+'>'+icons[name]+'</svg>';}
function fillIcons(root=document){root.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));}
const el = id => document.getElementById(id);
const categories = {All:['grid','#ff77aa'],Player:['player','#85dec3'],Combat:['combat','#ffab84'],Vehicles:['car','#a7b1ff'],World:['world','#80d8f3'],Filters:['filters','#d69be6']};
const directions = {U:['Up',0],R:['Right',90],D:['Down',180],L:['Left',270]};
const esc = text => String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const catalog = self.CATALOG;
const storeKey=guideStorageKey+'saved-cheats';
let saved;
try {const value=JSON.parse(localStorage.getItem(storeKey)||'[]');saved=new Set(Array.isArray(value)?value:[]);}catch{saved=new Set();}
let category='All',tab='home',cheatSection='',active=null;
const navItems=[['home','grid','Home'],['guide','book','Guide'],['cheats','controller','Cheats'],['secrets','secret','Secrets'],['map','map','Map']];
document.querySelectorAll('.bar nav,.mobile-nav').forEach(nav=>{nav.innerHTML=navItems.map(([id,ico,title])=>'<a class="nav-link" href="#'+id+'">'+icon(ico)+title+'</a>').join('');});
fillIcons();
const featured=[/250,?000|money/i,/body armou?r/i,/^raise wanted/i,/^infinite ammo/i,/^cycle weather/i,/booma.?zoom/i];
function rank(item){const i=featured.findIndex(re=>re.test(item.name));return i<0?(item.sequence?10:20):i;}
const ordered=catalog.slice().sort((a,b)=>rank(a)-rank(b));
function theme(item){
  if(/250,?000|money/i.test(item.name))return ['cash','#83e1b3'];
  if(/body armou?r/i.test(item.name))return ['shield','#8cbdfc'];
  if(/wanted/i.test(item.name))return ['star','#ffbf7d'];
  if(/focus/i.test(item.name))return ['bolt','#e9a7d3'];
  if(/weather/i.test(item.name))return ['cloud','#91dbe3'];
  return categories[item.category];
}
function sequence(value){return '<div class="seq" role="img" aria-label="'+[...value].map(d=>directions[d][0]).join(', ')+'">'+[...value].map(d=>'<span class="keycap">'+icon('up','style="transform:rotate('+directions[d][1]+'deg)"')+'</span>').join('')+'</div>';}
function cheatRow(item){

  const marked=saved.has(item.id);
  const title=esc(item.name);
  const status=[item.category,item.sequence?(item.notes?'Conflicting reports':'Published code'):'Input unconfirmed',kit.has('unlock',item.id)?'✓ Unlocked':''].filter(Boolean).join(' · ');
  return '<li class="cheat-row">'+
    '<button class="open-row" data-open="'+esc(item.id)+'" aria-haspopup="dialog" aria-label="Open '+title+'">'+
    '<span class="cheat-art" style="color:'+theme(item)[1]+'">'+icon(theme(item)[0])+'</span><span class="row-copy"><strong>'+title+'</strong><small>'+esc(status)+'</small></span></button>'+
    '<button class="icon-btn row-save" data-save="'+esc(item.id)+'" aria-label="'+(marked?'Unsave ':'Save ')+title+'" aria-pressed="'+marked+'">'+icon('bookmark')+'</button></li>';
}
function normalize(value){return value.toLowerCase().replace(/[,.$’']/g,'');}
let cheatView='all';
el('cheat-views').onclick=e=>{
  if(!e.target.dataset.cheats)return;
  cheatView=e.target.dataset.cheats;render();
};
function render(){
  for(const b of el('cheat-views').children)b.setAttribute('aria-pressed',b.dataset.cheats===cheatView);
  const words=normalize(el('search').value.trim()).split(/\s+/).filter(Boolean);
  const visible=ordered.filter(item=>{
    if(cheatSection==='saved'&&!saved.has(item.id))return false;
    if(category!=='All'&&category!==item.category)return false;
    if(cheatView==='known'&&(!item.sequence||item.notes)||cheatView==='conflict'&&!item.notes||cheatView==='missing'&&item.sequence||cheatView==='unlocked'&&!kit.has('unlock',item.id))return false;
    const aliases={money:'cash dollars money 250k', 'body-armor':'armour armor health shield', 'raise-wanted':'stars police cops'};
    const hay=normalize([item.id,item.name,item.effect,item.category,item.unlock,aliases[item.id]||''].join(' '));
    return words.every(w=>hay.includes(w));
  });
  el('count').textContent=visible.length+' cheat'+(visible.length===1?'':'s');
  if(visible.length){el('cards').innerHTML=visible.map(cheatRow).join('');return;}
  const emptySaved=cheatSection==='saved'&&!saved.size;
  el('cards').innerHTML='<li class="empty"><h3>'+(emptySaved?'No saved cheats yet':'No matching cheats')+'</h3><p>'+(emptySaved?'Tap the bookmark on a cheat to keep it here.':'Try another search or clear your filters.')+'</p><button class="action" data-reset>'+(emptySaved?'Browse cheats':'Clear filters')+'</button></li>';
}
function reset(){category='All';el('category-filter').value=category;el('search').value='';cheatView='all';}
function canonicalHash(hash){
  const aliases={'#library':'#cheats','#saved':'#cheats/saved','#progress':'#guide/story','#guide/codes':'#cheats/how-to','#guide/collectibles':'#secrets/routes','#guide/secrets':'#secrets'};
  for(const [oldPath,newPath] of Object.entries(aliases)){
    if(hash===oldPath||hash.startsWith(oldPath+'/'))return newPath+(oldPath==='#progress'?'':hash.slice(oldPath.length));
  }
  return hash;
}
function changeTab(){
  const path=canonicalHash(location.hash);
  if(path!==location.hash)history.replaceState(history.state,'',path);
  const [dest,section,mission]=path.slice(1).split('/');
  tab=navItems.some(([key])=>key===dest)?dest:'home';
  document.body.dataset.view=tab;
  document.querySelectorAll('.nav-link').forEach(link=>{
    const on=link.hash==='#'+tab;
    link.classList.toggle('active',on);
    if(on)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  });
  const routes=tab==='secrets'&&section==='routes';
  const panel=dest==='desk'?'desk':routes?'guide':tab==='secrets'&&section==='rumors'?'leads':tab==='cheats'?'library':tab;
  window.scrollTo(0,0);
  if(tab!=='map'&&activeMap){atlasUI.away();releaseMap()}
  for(const page of ['home','guide','library','secrets','map','leads','desk'])el(page).hidden=page!==panel;
  if(panel==='desk'){deskTools.show(section,mission);if(section==='progress'&&kit.all().length<11)loadSecretCatalog().then(ok=>{if(ok&&location.hash===path)deskTools.show(section)})}
  if(panel==='home') kit.home();
  if(panel==='leads') kit.rumors();
  if(panel==='guide')self.showFieldGuide(routes?'collectibles':section,mission);
  if(panel==='secrets')self.showSecrets(section);
  const expandedMap=tab==='map' && mission==='full';
  document.body.classList.toggle('expanded-map',expandedMap);
  if(tab==='map'){
    let marker='';
    try{marker=decodeURIComponent(section||'');}catch{/* Use the whole map for an invalid link. */}
    self.showLiveMap(marker,expandedMap);
  }
  if(tab==='cheats'){
    cheatSection=['saved','how-to'].includes(section)?section:'';
    const sectionPath='#cheats'+(cheatSection?'/'+cheatSection:'');
    el('cheat-tabs').querySelectorAll('a').forEach(link=>{
      if(link.hash===sectionPath)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
    });
    el('library-title').textContent=cheatSection==='saved'?'Saved cheats':'Cheats';
    el('code-guide').hidden=cheatSection!=='how-to';
    el('cheat-list').hidden=cheatSection==='how-to';
    if(cheatSection!=='how-to'){reset();render();}
  }
}
function importCheatBookmarks(ids){
  const stored=JSON.parse(localStorage.getItem(storeKey)||'[]');
  const combined=new Set(Array.isArray(stored)?stored:[]);
  for(const id of ids)combined.add(id);
  localStorage.setItem(storeKey,JSON.stringify([...combined]));
  saved=combined;
}
function toggleSave(id){
  try{
    const next=new Set(JSON.parse(localStorage.getItem(storeKey)||'[]'));
    if(next.has(id))next.delete(id);else next.add(id);
    localStorage.setItem(storeKey,JSON.stringify([...next]));saved=next;render();
  }catch{kit.toast('Could not save. Check browser storage.');}
}
function renderDetails(item){
  const [ico,color]=theme(item);
  el('detail-category').style.setProperty('--accent',color);
  el('detail-category').innerHTML=icon(ico)+esc(item.category.toUpperCase());
  const note=item.notes?'<p class="note">'+esc(item.notes)+'</p>':'';
  el('detail-body').innerHTML='<h2 id="detail-title">'+esc(item.name)+'</h2><p>'+esc(item.effect)+'</p><section><h3>PS5 button sequence</h3>'+(item.sequence?'<p>Open the phone with D-pad Up. Hold L1, press R1, then enter</p>'+sequence(item.sequence):'<p>The button sequence is still unconfirmed.</p>')+'</section><section><h3>How to unlock</h3><p>'+esc(item.unlock)+'</p></section>'+note+'<section><h3>Sources</h3><div class="source">'+item.sources.map(s=>'<a rel="noopener" target="_blank" href="'+esc(s.url)+'">'+esc(s.name)+'</a>').join(' · ')+'</div></section><button class="action" id="detail-save" aria-pressed="'+saved.has(item.id)+'">'+icon('bookmark')+(saved.has(item.id)?'Remove from saved' :'Save cheat')+'</button><button class="tool unlock" id="unlock" aria-pressed="'+kit.has('unlock',item.id)+'">'+icon('check')+(kit.has('unlock',item.id)?'Unlocked':'Mark unlocked')+'</button>';
}
const dialog=el('detail');
function openDetail(id){active=catalog.find(x=>x.id===id);if(!active)return;renderDetails(active);dialog.showModal();dialog.scrollTop=0;el('close').focus();}
el('close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{const back=active&&el('cards').querySelector('[data-open="'+CSS.escape(active.id)+'"]');if(back)back.focus({preventScroll:true});active=null;});
el('detail-body').onclick=e=>{if(e.target.closest('#unlock')&&active){kit.toggle('unlock',active.id);renderDetails(active);render();el('unlock').focus({preventScroll:true});}else if(e.target.closest('#detail-save')&&active){toggleSave(active.id);renderDetails(active);el('detail-save').focus({preventScroll:true});}};
el('cards').onclick=e=>{
  const save=e.target.closest('[data-save]'),open=e.target.closest('[data-open]');
  if(save){const id=save.dataset.save;toggleSave(id);el('cards').querySelector('[data-save="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});}
  else if(open)openDetail(open.dataset.open);
  else if(e.target.closest('[data-reset]')){if(cheatSection==='saved'&&!saved.size){location.hash='cheats';}else{reset();render();el('search').focus();}}
};
for(const name of Object.keys(categories).filter(name=>name!=='All'))el('category-filter').add(new Option(name,name));
el('category-filter').onchange=event=>{category=event.target.value;render();};
el('search').addEventListener('input',render);
document.addEventListener('click',e=>{const link=e.target.closest('a[href^="#"]');if(!link||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(location.hash!==link.hash)history.pushState(null,'',link.hash);changeTab();});
window.addEventListener('hashchange',changeTab);
window.addEventListener('storage',event=>{
 if(event.key===storeKey||event.key===null){try{saved=new Set(JSON.parse(localStorage.getItem(storeKey)||'[]'));if(tab==='cheats')render();}catch{}}
});
changeTab();
if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{});});}

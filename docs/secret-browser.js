'use strict';
const guideStorageKey = 'gta-vi:' + new URL('./', location.href).pathname + ':';
(() => {
  const categoryOrder = ['Cash','Jewelry','Drugs','Cars','Collectibles','Encounters'];
  const legacyCategories = {
    'belville-house':['Encounters'], 'movie-garage':['Cars'], 'trinity-apartments':['Encounters'],
    'parrot-stash':['Cash'], 'painted-egg':['Collectibles'], 'rescue-dog':['Encounters'],
    'marbelle-hotel':['Jewelry','Cash'], 'ufo-road':['Encounters'], 'tenebrae-lux':['Encounters'], merman:['Encounters']
  };
  for(const item of self.LEONIDA_SECRETS){
    item.categories=legacyCategories[item.id]||['Encounters'];
    item.pin=self.GUIDE_PINS['secret-'+item.id];
  }
  const page=document.getElementById('secrets');
  const cacheKey=guideStorageKey+'catalog-v1';
  const guestPrefix=guideStorageKey+'done-v1/';
  let filter='All', term='', selected='', catalogVersion='';
  const views=[['all','All'],['todo','To do'],['done','Done'],['saved','Saved']];
  let sort='latest',feature='',lastOpen='',revealed='',lastScroll=0;
  function resetFilters(){term='';filter='All';view='all';feature='';sort='latest'}
  function match(s){
    const f=kit.extra(s);
    if(view==='saved'?!kit.has('star',s.id):view!=='all'&&status(s.id)!==view)return false;
    if(filter!=='All'&&!s.categories.includes(filter))return false;
    if(feature==='video'&&!kit.footage(s)||feature==='new'&&!kit.isNew(s)||feature==='dive'&&!f.dive||feature==='early'&&!(f.chapter<=2)||feature==='pin'&&s.pin.area||feature==='repeat'&&!f.repeat||feature==='night'&&!f.time||feature==='money'&&!(f.value&&s.sources?.length))return false;
    return !term||kit.matches(s,term);
  }
  let view='all', storageAvailable=true, completed=new Set();
  const failedWrites=new Map();
  let transfer=null, transferMessage='';
  function merge(records){
    if(!Array.isArray(records))return;
    const signature=JSON.stringify(records);
    if(signature===catalogVersion)return;
    catalogVersion=signature;
    const byId=new Map(self.LEONIDA_SECRETS.map(s=>[s.id,s]));
    for(const s of records){
      if(!s || !/^[a-z0-9-]+$/.test(s.id) || !Array.isArray(s.steps) || !Array.isArray(s.categories) || !s.pin)continue;
      byId.set(s.id,s);
      self.GUIDE_PINS['secret-'+s.id]=s.pin;
    }
    self.LEONIDA_SECRETS=[...byId.values()].sort((a,b)=>(b.added||'').localeCompare(a.added||'')||a.title.localeCompare(b.title));
  }
  try{merge(JSON.parse(localStorage.getItem(cacheKey)))}catch{}
  let pending=null, checked=0;
  self.loadSecretCatalog=(force=false)=>{
    if(pending)return pending;
    if(!force&&Date.now()-checked<60000)return Promise.resolve(true);
    pending=(async()=>{
      try{
        const result=await fetch('./data/secrets.json',{cache:'no-cache',headers:{Accept:'application/json'}});
        if(!result.ok)return;
        const data=await result.json();
        if(!Array.isArray(data.secrets))return;
        merge(data.secrets); checked=Date.now();kit.noteVisit();
        try{localStorage.setItem(cacheKey,JSON.stringify(data.secrets))}catch{}
        return true;
      }catch{}finally{pending=null;}
    })();
    return pending;
  };
  function status(id){
    if(!storageAvailable)return 'unknown';
    return completed.has(id)?'done':'todo';
  }
  function refreshProgress(){
    if(!page.hidden)list();
    window.dispatchEvent(new Event('secretchecklistchange'));
  }
  function load(){
    try{
      // Each find has its own key so two open tabs can mark different secrets safely.
      const ids=new Set();
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);
        if(key?.startsWith(guestPrefix))ids.add(key.slice(guestPrefix.length));
      }
      completed=ids;
      storageAvailable=true;
    }catch{
      completed.clear();
      storageAvailable=false;
    }
    refreshProgress();
  }
  self.secretChecklist={load,status,save,redraw:list};

  function captureTransfer(){
    if(!location.hash.startsWith('#import-checklist='))return;
    const params=new URLSearchParams(location.hash.slice(1));
    history.replaceState(null,'','#secrets');
    const readIds=key=>new Set((params.get(key)||'').split(',').filter(id=>/^[a-z0-9-]+$/.test(id)));
    transfer={secrets:readIds('import-checklist'),cheats:readIds('cheats')};
    transferMessage='';
  }
  // Run before the router reads the URL, including when opening a new transfer in this tab.
  captureTransfer();
  window.addEventListener('hashchange',captureTransfer);

  function transferItems(){
    return {
      secrets:self.LEONIDA_SECRETS.filter(item=>transfer.secrets.has(item.id)),
      cheats:self.CATALOG.filter(item=>transfer.cheats.has(item.id))
    };
  }
  function updateTransfer(){
    const panel=page.querySelector('.checklist-transfer');
    if(!panel)return;
    panel.hidden=!transfer&&!transferMessage;
    if(panel.hidden)return;
    let message=transferMessage, actions='';
    if(transfer){
      const items=transferItems();
      const catalogMissing=items.secrets.length<transfer.secrets.size&&!checked;
      if(catalogMissing){
        message=pending?'Loading secrets for your transfer…':'Open the full catalog to check the secrets in this transfer.';
        if(!pending)actions='<button type="button" data-transfer-retry>Retry catalog</button>';
      }else if(items.secrets.length||items.cheats.length){
        const names=[];
        if(items.secrets.length)names.push(items.secrets.length+' completed secret'+(items.secrets.length===1?'':'s'));
        if(items.cheats.length)names.push(items.cheats.length+' saved cheat'+(items.cheats.length===1?'':'s'));
        message=transferMessage||'Add '+names.join(' and ')+' to this device? Your existing saves will be kept.';
        actions='<button type="button" data-transfer-accept>Add to this device</button>';
      }else{
        message='This transfer contains no matching secrets or saved cheats.';
      }
      actions+=' <button type="button" data-transfer-cancel>Dismiss</button>';
    }
    const markup='<p role="status">'+esc(message)+'</p>'+actions;
    if(panel.dataset.message!==markup){
      panel.innerHTML=markup;
      panel.dataset.message=markup;
    }
  }
  function acceptTransfer(){
    if(!transfer)return;
    const items=transferItems();
    try{
      // Adding these IDs again is harmless if storage fills partway through a transfer.
      for(const {id} of items.secrets)localStorage.setItem(guestPrefix+id,'1');
      if(items.cheats.length)importCheatBookmarks(items.cheats.map(item=>item.id));
      transfer=null;
      transferMessage='Your saves have been added to this device.';
    }catch{
      transferMessage='Some saves couldn’t be added to this device. You can try again.';
    }
    load();
  }
  function applyCompletion(id,desired){
    if(desired)completed.add(id);
    else completed.delete(id);
    if(!page.hidden&&selected===id&&['done','todo'].includes(view)&&status(id)!==view){
      selected='';
      if(location.hash==='#secrets/'+id)history.replaceState(null,'','#secrets');
    }
  }
  function save(id,desired){
    if(!storageAvailable)return;
    failedWrites.delete(id);
    try{
      if(desired)localStorage.setItem(guestPrefix+id,'1');
      else localStorage.removeItem(guestPrefix+id);
      applyCompletion(id,desired);
    }catch{
      failedWrites.set(id,desired);kit.toast('Could not save on this device.');
    }
    refreshProgress();
  }
  function updateToolbar(){
    const count=page.querySelector('.secret-count');
    if(!count)return;
    const ready=storageAvailable;
    const total=self.LEONIDA_SECRETS.length;
    const countText=catalogVersion?self.LEONIDA_SECRETS.filter(s=>completed.has(s.id)).length+' of '+total:completed.size;
    count.textContent=ready?'My checklist · '+countText+' done':'';
    for(const button of page.querySelectorAll('[data-secret-view]')){
      button.setAttribute('aria-pressed',String(button.dataset.secretView===view));
      button.disabled=button.dataset.secretView!=='all'&&!ready;
    }
    const notice=page.querySelector('.secret-sync');
    const message=ready?(catalogVersion?'':'Loading the full catalog…'):'This browser couldn’t access your saved checkmarks. <button type="button" data-checklist-retry>Try again</button>';
    updateTransfer();
    if(notice.dataset.message!==message){
      notice.innerHTML=message;
      notice.dataset.message=message;
    }
    notice.hidden=!message;
  }
  function list(){
    const rows=page.querySelector('.secret-list');
    if(!rows)return;
    updateToolbar();
    const matches=self.LEONIDA_SECRETS.filter(match);
    if(sort==='payouts')matches.sort((a,b)=>(kit.extra(b).value||0)-(kit.extra(a).value||0));
    if(sort==='az')matches.sort((a,b)=>a.title.localeCompare(b.title));
    if(sort==='place')matches.sort((a,b)=>a.area.localeCompare(b.area));
    page.querySelector('#result-count').textContent=matches.length+' result'+(matches.length===1?'':'s');
    page.querySelector('#reset-all').hidden=!term&&filter==='All'&&view==='all'&&!feature&&sort==='latest';
    const openDetails=selected===revealed?revealed:'';
    const focus=rows.contains(document.activeElement)?document.activeElement:null;
    const focusedEntry=focus?.closest('article');
    const oldIndex=focusedEntry?Array.prototype.indexOf.call(rows.children,focusedEntry):-1;
    const focusId=focusedEntry?.querySelector('[data-secret]').dataset.secret;
    const focusControl=focus?.closest('[data-fav]')?'[data-fav]':focus?.closest('[data-check],[data-retry-id]')?'[data-check]':focus?.closest('.secret-map-button')?'.secret-map-button':focus?.closest('.secret-reveal')?'.secret-reveal':'[data-secret]';
    const opened=selected && matches.some(s=>s.id===selected);
    rows.innerHTML=matches.map(s=>{
      const active=opened&&selected===s.id;
      const [ico,tone]=kit.kind(s);
      const categories=s.categories.map(esc).join(' · ');
      const amount=kit.extra(s).value;
      const added=kit.isNew(s)?' <em>NEW</em>':s.added?' <time>'+esc(kit.date(s))+'</time>':'';
      const actions=active?`<div class="find-panel"><div class="tags">${kit.profile(s)}</div>${kit.actions(s)}<button class="secret-reveal" data-id="${s.id}" aria-controls="secret-details-${s.id}" aria-expanded="false">Reveal details</button><div hidden class="revealed-secret" id="secret-details-${s.id}"></div></div>`:'';
      const done=status(s.id)==='done';
      const label=done?'Done':'Mark done';
      const check='<button class="secret-check" type="button" data-check="'+s.id+'" aria-label="'+esc('Mark done: '+s.title)+'" aria-pressed="'+done+'"'+(!storageAvailable?' disabled':'')+'><span class="secret-check-icon" aria-hidden="true">'+(done?'✓':'')+'</span><span>'+label+'</span></button>';
      const error=failedWrites.has(s.id)?'<div class="secret-save-error" role="status">Couldn’t save on this device. <button type="button" data-retry-id="'+s.id+'">Retry</button></div>':'';
      return `<article class="secret-entry ${active?'chosen-secret':''}" style="--tone:${tone}"><div class="secret-main"><button class="secret-select" data-secret="${s.id}" aria-expanded="${!!active}">${kit.badge(s)}<span><small>${categories}${added}</small><strong>${esc(s.title)} ${kit.has('star',s.id)?'★':''}</strong><span>${esc(s.area)}</span>${amount?'<span class="payout">'+esc(kit.extra(s).reward)+' · reported</span>':''}</span><i aria-hidden="true">${active?'−':'+'}</i></button>${check}</div>${error}${actions}</article>`;
    }).join('')||emptyList();
    if(openDetails&&openDetails===selected)reveal(rows.querySelector('.secret-reveal'));
    if(focusId){
      const current=rows.querySelector('[data-secret="'+CSS.escape(focusId)+'"]')?.closest('article');
      const fallback=matches.length?rows.children[Math.min(oldIndex,matches.length-1)]:null;
      const target=(current||fallback)?.querySelector(focusControl+':not(:disabled)')||(current||fallback)?.querySelector('[data-secret]')||page.querySelector('[data-secret-view]:not(:disabled)[aria-pressed="true"]');
      target?.focus({preventScroll:true});
    }
  }
  function emptyList(){
    if(view!=='all'&&!storageAvailable)return '';
    if(view==='saved'&&!term&&filter==='All'&&!feature)return '<p class="field-empty">Open a secret and tap Save to keep it here.</p>';
    if(term.trim()||filter!=='All'||feature)return '<p class="field-empty">No secrets match these filters.</p>';
    if(view==='done')return '<p class="field-empty">Your completed secrets will appear here.</p>';
    if(view==='todo')return '<p class="field-empty">You’ve completed every secret in the guide.</p>';
    return '<p class="field-empty">No secrets found.</p>';
  }
  function reveal(button){
    if(!button)return;
    const id=button.dataset.id, s=self.LEONIDA_SECRETS.find(item=>item.id===id);
    const block=document.getElementById('secret-details-'+id);
    const expanded=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(expanded));
    button.textContent=expanded?'Hide details':'Reveal details';
    block.hidden=!expanded;
    revealed=expanded?id:'';
    if(!expanded||block.childElementCount)return;
    block.innerHTML=kit.detail(s);
  }
  window.addEventListener('scroll',()=>{if(!page.hidden)lastScroll=window.scrollY},{passive:true});
  self.showSecrets=id=>{
    const shortcut=['new','payouts','saved'].includes(id);
    const direct=shortcut?'':id||'';
    const returning=direct&&direct===lastOpen&&(!kit.get(direct)||match(kit.get(direct))),restore=lastScroll;
    selected=direct;
    if(shortcut||direct&&!returning){resetFilters();revealed='';lastOpen=''}
    if(shortcut){
      if(id==='saved')view='saved';
      if(id==='new')feature='new';
      if(id==='payouts'){feature='money';sort='payouts'}
    }
    if(direct){lastOpen=direct;if(kit.get(direct))kit.write('last',direct)}
    const viewButtons=views.map(([key,name])=>'<button type="button" data-secret-view="'+key+'">'+name+'</button>').join('');
    const options=(choices,val)=>Object.entries(choices).map(([key,name])=>`<option value="${esc(key)}" ${key===val?'selected':''}>${esc(name)}</option>`).join('');
    page.innerHTML=`<div class="field-head"><h1>Secrets</h1><a class="source-link" href="#secrets/rumors">Rumor tracker ↗</a></div><aside class="checklist-transfer" hidden></aside>
     <div class="secret-filterbar"><label class="search">${icon('search')}<input type="search" aria-label="Search secrets" placeholder="Search secrets" value="${esc(term)}"></label><button class="tool" id="more-filters" aria-expanded="${!!(feature||filter!=='All'||sort!=='latest')}">${icon('filters')}Filters</button></div>
     <div id="facets" ${feature||filter!=='All'||sort!=='latest'?'':'hidden'}>
      <select aria-label="Secret category" id="pick-cat">${options(Object.fromEntries(['All',...categoryOrder].map(k=>[k,k==='All'?'All categories':k])),filter)}</select>
      <select aria-label="Feature" id="pick-extra">${options({'':'All features',new:'New finds',money:'Reported payouts',dive:'Underwater',early:'Seen in Ch. 1–2',night:'Time clues',repeat:'Respawns',video:'Has video',pin:'Marked spots'},feature)}</select>
      <select aria-label="Sort by" id="pick-sort">${options({latest:'Newest first',payouts:'Highest value',az:'Title A–Z',place:'By location'},sort)}</select>
      <small>Try “cash over $3000” or “underwater”. Values are reported estimates. Chapters reflect documented visits.</small>
     </div>
     <div class="secret-progress-bar"><div class="secret-views" role="group" aria-label="Filter secrets by completion">${viewButtons}</div><span class="secret-count" role="status"></span></div>
     <div class="secret-sync" role="status" hidden></div><div class="result-bar"><span id="result-count" role="status"></span><button id="reset-all" hidden>Clear filters</button><a href="#secrets/routes">Collectible routes ↗</a></div><div class="secret-list"></div>`;
    page.querySelector('#more-filters').onclick=e=>{const f=el('facets');f.hidden=!f.hidden;e.currentTarget.setAttribute('aria-expanded',!f.hidden)};
    page.querySelector('#reset-all').onclick=()=>{resetFilters();history.replaceState(null,'','#secrets');self.showSecrets();};
    load();
    const focusEntry=()=>{
      if(!direct||page.hidden||selected!==direct)return;
      const match=page.querySelector('[data-secret="'+CSS.escape(direct)+'"]');
      if(match)kit.write('last',direct);
      if(match)requestAnimationFrame(()=>{if(!page.hidden&&selected===direct){if(returning)window.scrollTo(0,restore);else match.closest('article').scrollIntoView({block:'start'});}});
    };
    focusEntry();
    const originalVersion=catalogVersion;
    self.loadSecretCatalog().then(ok=>{
      if(page.hidden||location.hash.split('/')[0]!=='#secrets')return;
      if(catalogVersion!==originalVersion){list();focusEntry();}
      else updateTransfer();
      if(!ok){const msg=page.querySelector('.secret-sync');msg.hidden=false;msg.textContent='Showing available entries. Connect to refresh the catalog.';}
    });
    updateTransfer();
  };
  page.addEventListener('click',e=>{
    const viewButton=e.target.closest('[data-secret-view]');
    if(viewButton){view=viewButton.dataset.secretView;resetSelection();return;}
    if(e.target.closest('[data-checklist-retry]')){load();return;}
    if(e.target.closest('[data-transfer-retry]')){
      self.loadSecretCatalog().then(()=>list());
      updateTransfer();
      return;
    }
    if(e.target.closest('[data-transfer-cancel]')){transfer=null;transferMessage='';updateTransfer();return;}
    if(e.target.closest('[data-transfer-accept]')){acceptTransfer();return;}
    const check=e.target.closest('[data-check],[data-retry-id]');
    if(check){
      const id=check.dataset.check||check.dataset.retryId;
      save(id,failedWrites.has(id)?failedWrites.get(id):!completed.has(id));
      return;
    }
    const select=e.target.closest('[data-secret]');
    if(select){
      selected=selected===select.dataset.secret?'':select.dataset.secret;revealed='';lastOpen=selected;if(selected)kit.write('last',selected);
      history.replaceState(null,'',selected?'#secrets/'+selected:'#secrets');
      list();page.querySelector('[data-secret="'+CSS.escape(select.dataset.secret)+'"]')?.focus({preventScroll:true});
    }else if(e.target.closest('.secret-reveal'))reveal(e.target.closest('.secret-reveal'));
  });
  function resetSelection(){
    selected='';lastOpen='';revealed='';if(location.hash!=='#secrets')history.replaceState(null,'','#secrets');list();
  }
  page.addEventListener('change',e=>{if(e.target.matches('select')){filter=el('pick-cat').value;feature=el('pick-extra').value;sort=el('pick-sort').value;resetSelection();}});
  page.addEventListener('input',e=>{if(e.target.type==='search'){term=e.target.value;resetSelection();}});
  function refreshVisible(){
    if(!document.hidden&&(!page.hidden||document.body.dataset.view==='map'))load();
  }
  document.addEventListener('visibilitychange',refreshVisible);
  window.addEventListener('focus',refreshVisible);
  window.addEventListener('pageshow',e=>{if(e.persisted)refreshVisible();});
  window.addEventListener('storage',event=>{
    if(event.key===null||event.key.startsWith(guestPrefix))load();
  });
})();

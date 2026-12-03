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
  const views=[['all','All'],['todo','To do'],['done','Done']];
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
  self.loadSecretCatalog=()=>{
    if(pending)return pending;
    if(Date.now()-checked<60000)return Promise.resolve();
    pending=(async()=>{
      try{
        const result=await fetch('./data/secrets.json',{cache:'no-cache',headers:{Accept:'application/json'}});
        if(!result.ok)return;
        const data=await result.json();
        if(!Array.isArray(data.secrets))return;
        merge(data.secrets); checked=Date.now();
        try{localStorage.setItem(cacheKey,JSON.stringify(data.secrets))}catch{}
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
  self.secretChecklist={load,status};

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
    if(!page.hidden&&selected===id&&view!=='all'&&status(id)!==view){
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
      failedWrites.set(id,desired);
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
    const message=ready?'Your checkmarks are saved on this device.':'This browser couldn’t access your saved checkmarks. <button type="button" data-checklist-retry>Try again</button>';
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
    const query=term.trim().toLowerCase();
    const matches=self.LEONIDA_SECRETS.filter(s=>(view==='all'||status(s.id)===view)&&(filter==='All'||s.categories.includes(filter))&&[s.title,s.area,...s.categories,s.location,...s.steps].join(' ').toLowerCase().includes(query));
    const openDetails=rows.querySelector('.secret-reveal[aria-expanded="true"]')?.dataset.id;
    const focus=rows.contains(document.activeElement)?document.activeElement:null;
    const focusedEntry=focus?.closest('article');
    const oldIndex=focusedEntry?Array.prototype.indexOf.call(rows.children,focusedEntry):-1;
    const focusId=focusedEntry?.querySelector('[data-secret]').dataset.secret;
    const focusControl=focus?.closest('[data-check],[data-retry-id]')?'[data-check]':focus?.closest('.secret-map-button')?'.secret-map-button':focus?.closest('.secret-reveal')?'.secret-reveal':'[data-secret]';
    const opened=selected && matches.some(s=>s.id===selected);
    rows.innerHTML=matches.map(s=>{
      const active=opened&&selected===s.id;
      const categories=s.categories.map(esc).join(' · ');
      const date=/^\d{4}-\d{2}-\d{2}$/.test(s.added||'')?new Date(s.added+'T12:00:00Z'):null;
      const added=date&&Number.isFinite(date.getTime())?' <time datetime="'+s.added+'">Added '+date.toLocaleDateString(undefined,{month:'short',day:'numeric',timeZone:'UTC'})+'</time>':'';
      const actions=active?'<div class="secret-actions"><button type="button" class="secret-reveal" data-id="'+s.id+'" aria-controls="secret-details-'+s.id+'" aria-expanded="false">Reveal details</button><a class="secret-map-button" href="#map/secret-'+s.id+'">'+icon('map')+'Show on map</a></div><div hidden class="revealed-secret" id="secret-details-'+s.id+'"></div>':'';
      const done=status(s.id)==='done';
      const label=done?'Done':'Mark done';
      const check='<button class="secret-check" type="button" data-check="'+s.id+'" aria-label="'+esc('Mark done: '+s.title)+'" aria-pressed="'+done+'"'+(!storageAvailable?' disabled':'')+'><span class="secret-check-icon" aria-hidden="true">'+(done?'✓':'')+'</span><span>'+label+'</span></button>';
      const error=failedWrites.has(s.id)?'<div class="secret-save-error" role="status">Couldn’t save on this device. <button type="button" data-retry-id="'+s.id+'">Retry</button></div>':'';
      return '<article class="secret-entry'+(active?' chosen-secret':'')+'"><div class="secret-main"><button class="secret-select" type="button" data-secret="'+s.id+'" aria-expanded="'+!!active+'"><span><small>'+categories+added+'</small><strong>'+esc(s.title)+'</strong><span>'+esc(s.area)+'</span></span><i aria-hidden="true">'+(active?'−':'+')+'</i></button>'+check+'</div>'+error+actions+'</article>';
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
    if(term.trim()||filter!=='All')return '<p class="field-empty">No secrets match these filters.</p>';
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
    if(!expanded||block.childElementCount)return;
    const sources=(s.sources||[]).filter(source=>/^https:\/\//.test(source.url));
    block.innerHTML='<p>'+esc(s.location)+'</p><ol>'+s.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol>'+(sources.length?'<div class="guide-sources">'+sources.map(source=>'<a href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(source.name)+'</a>').join('')+'</div>':'');
  }
  self.showSecrets=id=>{
    const direct=id||'';
    selected=direct;
    if(direct){filter='All';view='all';term='';}
    const viewButtons=views.map(([key,name])=>'<button type="button" data-secret-view="'+key+'">'+name+'</button>').join('');
    page.innerHTML='<div class="field-head"><h1>Secrets</h1><a class="source-link" href="#secrets/routes">Collectible routes</a></div><aside class="checklist-transfer" hidden></aside><div class="secret-filterbar"><label class="search">'+icon('search')+'<input type="search" aria-label="Search secrets" placeholder="Search secrets or places" value="'+esc(term)+'"></label><label><span class="visually-hidden">Secret category</span><select aria-label="Secret category">'+['All',...categoryOrder].map(k=>'<option value="'+k+'"'+(k===filter?' selected':'')+'>'+(k==='All'?'All categories':k)+'</option>').join('')+'</select></label></div><div class="secret-progress-bar"><div class="secret-views" role="group" aria-label="Filter secrets by completion">'+viewButtons+'</div><span class="secret-count" role="status"></span></div><div class="secret-sync" role="status" hidden></div><div class="secret-list"></div>';
    load();
    const focusEntry=()=>{
      if(!direct||page.hidden||selected!==direct)return;
      const match=page.querySelector('[data-secret="'+CSS.escape(direct)+'"]');
      if(match)requestAnimationFrame(()=>{if(!page.hidden&&selected===direct)match.scrollIntoView({block:'nearest'});});
    };
    focusEntry();
    const originalVersion=catalogVersion;
    self.loadSecretCatalog().then(()=>{
      if(page.hidden||location.hash.split('/')[0]!=='#secrets')return;
      if(catalogVersion!==originalVersion){list();focusEntry();}
      else updateTransfer();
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
      selected=selected===select.dataset.secret?'':select.dataset.secret;
      history.replaceState(null,'',selected?'#secrets/'+selected:'#secrets');
      list();page.querySelector('[data-secret="'+CSS.escape(select.dataset.secret)+'"]')?.focus({preventScroll:true});
    }else if(e.target.closest('.secret-reveal'))reveal(e.target.closest('.secret-reveal'));
  });
  function resetSelection(){
    selected='';if(location.hash!=='#secrets')history.replaceState(null,'','#secrets');list();
  }
  page.addEventListener('change',e=>{if(e.target.matches('select')){filter=e.target.value;resetSelection();}});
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

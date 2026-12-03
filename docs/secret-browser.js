'use strict';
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
  const cacheKey='gta-vi-secret-catalog-v1';
  const guestPrefix='gta-vi-guest-done-v1/';
  const guestModeKey='gta-vi-offline-guest-v1';
  let filter='All', term='', selected='', catalogVersion='';
  const views=[['all','All'],['todo','To do'],['done','Done']];
  let view='all', checklistState='loading', completed=new Set(), lastRead=0, reading=null;
  let sessionEnded=false;
  const writes=new Map(), failedWrites=new Map();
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
        const result=await fetch('./api/secrets',{cache:'no-store',headers:{Accept:'application/json'}});
        if(!result.ok)return;
        const data=await result.json();
        if(!Array.isArray(data.secrets))return;
        merge(data.secrets); checked=Date.now();
        try{localStorage.setItem(cacheKey,JSON.stringify(data.secrets))}catch{}
      }catch{}finally{pending=null;}
    })();
    return pending;
  };
  function canTrack(){
    return checklistState==='account'||checklistState==='guest';
  }
  function status(id){
    if(!canTrack())return 'unknown';
    return completed.has(id)?'done':'todo';
  }
  function readGuestChecklist(){
    // Separate keys let two tabs mark different finds without replacing each other's changes.
    const ids=new Set();
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(key?.startsWith(guestPrefix))ids.add(key.slice(guestPrefix.length));
    }
    return ids;
  }
  function useGuestChecklist(){
    failedWrites.clear();
    try{
      completed=readGuestChecklist();
      checklistState='guest';
    }catch{
      completed.clear();
      checklistState='storage-unavailable';
    }
    try{localStorage.setItem(guestModeKey,'1');}catch{}
  }
  function refreshProgress(){
    if(!page.hidden)list();
    window.dispatchEvent(new Event('secretchecklistchange'));
  }
  function load(force=false){
    if(reading)return reading;
    if(!force&&Date.now()-lastRead<15000)return Promise.resolve();
    checklistState='loading';
    reading=(async()=>{
      // A foreground refresh must see the result of every change already sent.
      await Promise.all(writes.values());
      let response;
      try{
        response=await fetch('./api/me/secrets',{cache:'no-store',credentials:'same-origin',headers:{Accept:'application/json'}});
      }catch(error){
        // Only a previously confirmed guest can resume this device's checklist offline.
        if(navigator.onLine!==false||localStorage.getItem(guestModeKey)!=='1')throw error;
        useGuestChecklist();
        return;
      }
      if(response.status===401&&!response.redirected){
        useGuestChecklist();
        return;
      }
      try{localStorage.removeItem(guestModeKey);}catch{}
      if(!response.ok||response.redirected)throw new Error('Checklist unavailable');
      const data=await response.json();
      if(!Array.isArray(data.completed))throw new Error('Invalid checklist');
      completed=new Set(data.completed);
      failedWrites.clear();
      checklistState='account';
      sessionEnded=false;
    })().catch(()=>{
      completed.clear();
      failedWrites.clear();
      checklistState='unavailable';
    }).finally(()=>{
      lastRead=Date.now();
      reading=null;
      refreshProgress();
    });
    refreshProgress();
    return reading;
  }
  self.secretChecklist={load,status};
  function applyCompletion(id,desired){
    if(desired)completed.add(id);
    else completed.delete(id);
    if(!page.hidden&&selected===id&&view!=='all'&&status(id)!==view){
      selected='';
      if(location.hash==='#secrets/'+id)history.replaceState(null,'','#secrets');
    }
  }
  function save(id,desired){
    if(!canTrack()||writes.has(id))return;
    failedWrites.delete(id);
    if(checklistState==='guest'){
      try{
        if(desired)localStorage.setItem(guestPrefix+id,'1');
        else localStorage.removeItem(guestPrefix+id);
        applyCompletion(id,desired);
        sessionEnded=false;
      }catch{
        failedWrites.set(id,desired);
      }
      refreshProgress();
      return;
    }
    const request=(async()=>{
      const response=await fetch('./api/me/secrets/'+encodeURIComponent(id),{
        method:'PUT',cache:'no-store',credentials:'same-origin',
        headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({completed:desired})
      });
      if(response.status===401&&!response.redirected){
        sessionEnded=true;
        if(checklistState==='account')useGuestChecklist();
        return;
      }
      if(!response.ok||response.redirected)throw new Error('Save failed');
      const data=await response.json();
      if(data.id!==id||data.completed!==desired)throw new Error('Save unconfirmed');
      if(checklistState==='account')applyCompletion(id,desired);
    })().catch(()=>{
      if(checklistState==='account')failedWrites.set(id,desired);
    }).finally(()=>{
      writes.delete(id);
      refreshProgress();
    });
    writes.set(id,request);
    list();
  }
  function updateToolbar(){
    const count=page.querySelector('.secret-count');
    if(!count)return;
    const ready=canTrack();
    const total=self.LEONIDA_SECRETS.length;
    const countText=catalogVersion?self.LEONIDA_SECRETS.filter(s=>completed.has(s.id)).length+' of '+total:completed.size;
    count.textContent=ready?'My checklist · '+countText+' done':'';
    for(const button of page.querySelectorAll('[data-secret-view]')){
      button.setAttribute('aria-pressed',String(button.dataset.secretView===view));
      button.disabled=button.dataset.secretView!=='all'&&!ready;
    }
    const notice=page.querySelector('.secret-sync');
    let message='';
    if(checklistState==='loading')message='Loading your checklist…';
    if(checklistState==='guest')message=sessionEnded?'Your session ended. Tap again to save your change on this device.':'Your checkmarks are saved on this device.';
    if(checklistState==='storage-unavailable')message='This browser couldn’t access your saved checkmarks. <button type="button" data-checklist-retry>Try again</button>';
    if(checklistState==='unavailable')message='Your checklist couldn’t load. <button type="button" data-checklist-retry>Try again</button>';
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
      const done=status(s.id)==='done', saving=writes.has(s.id);
      const label=done?'Done':'Mark done';
      const check='<button class="secret-check" type="button" data-check="'+s.id+'" aria-label="'+esc('Mark done: '+s.title)+'" aria-pressed="'+done+'"'+(saving?' aria-disabled="true" aria-busy="true"':'')+(!canTrack()?' disabled':'')+'><span class="secret-check-icon" aria-hidden="true">'+(done?'✓':'')+'</span><span>'+(saving?'Saving…':label)+'</span></button>';
      const error=failedWrites.has(s.id)?'<div class="secret-save-error" role="status">'+(checklistState==='guest'?'Couldn’t save on this device.':'Couldn’t confirm your change.')+' <button type="button" data-retry-id="'+s.id+'">Retry</button></div>':'';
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
    if(view!=='all'&&!canTrack())return '';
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
    page.innerHTML='<div class="field-head"><h1>Secrets</h1><a class="source-link" href="#secrets/routes">Collectible routes</a></div><div class="secret-filterbar"><label class="search">'+icon('search')+'<input type="search" aria-label="Search secrets" placeholder="Search secrets or places" value="'+esc(term)+'"></label><label><span class="visually-hidden">Secret category</span><select aria-label="Secret category">'+['All',...categoryOrder].map(k=>'<option value="'+k+'"'+(k===filter?' selected':'')+'>'+(k==='All'?'All categories':k)+'</option>').join('')+'</select></label></div><div class="secret-progress-bar"><div class="secret-views" role="group" aria-label="Filter secrets by completion">'+viewButtons+'</div><span class="secret-count" role="status"></span></div><div class="secret-sync" role="status" hidden></div><div class="secret-list"></div>';
    load(true);
    list();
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
    });
  };
  page.addEventListener('click',e=>{
    const viewButton=e.target.closest('[data-secret-view]');
    if(viewButton){view=viewButton.dataset.secretView;resetSelection();return;}
    if(e.target.closest('[data-checklist-retry]')){load(true);return;}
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
    if(!document.hidden&&(!page.hidden||document.body.dataset.view==='map'))load(true);
  }
  document.addEventListener('visibilitychange',refreshVisible);
  window.addEventListener('focus',refreshVisible);
  window.addEventListener('pageshow',e=>{if(e.persisted)refreshVisible();});
  window.addEventListener('online',refreshVisible);
  window.addEventListener('storage',event=>{
    if(checklistState!=='guest'||(event.key!==null&&!event.key.startsWith(guestPrefix)))return;
    try{completed=readGuestChecklist();}catch{completed.clear();checklistState='storage-unavailable';}
    refreshProgress();
  });
})();

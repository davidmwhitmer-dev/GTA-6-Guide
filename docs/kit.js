'use strict';
(()=>{
 const prefix=guideStorageKey;
 const topics={Cash:['cash','#73efb3'],Jewelry:['secret','#ffda77'],Drugs:['box','#c4a0ff'],Cars:['car','#73c9ff'],Collectibles:['star','#ffac73'],Encounters:['bolt','#ff829d']};
 const read=(key,def=null)=>{try{return JSON.parse(localStorage.getItem(prefix+key)??'null')??def}catch{return def}};
 function write(key,data){try{localStorage.setItem(prefix+key,JSON.stringify(data));return true}catch{toast('Storage unavailable. Changes could not be saved.');return false}}
 const has=(type,id)=>read(type+'/'+id)===true;
 function toggle(type,id){
   try{if(has(type,id))localStorage.removeItem(prefix+type+'/'+id);else localStorage.setItem(prefix+type+'/'+id,'true')}
   catch{toast('Unable to save on this device.');return false}
   return true;
 }
 let timer;
 function toast(msg){const n=el('toast');n.textContent=msg;n.hidden=false;clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,3200)}
 const all=()=>self.LEONIDA_SECRETS, get=id=>all().find(s=>s.id===id), done=id=>self.secretChecklist.status(id)==='done';
 const extra=s=>({...findNotes[s.id],...s.highlights});
 const kind=s=>topics[s.categories[0]]||topics.Encounters;
 const date=s=>s.added?new Date(s.added+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}):'';
 const safeLink=url=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 function footage(s){
   for(const source of s.sources||[]){
     const url=safeLink(source.url);if(!url)continue;
     const u=new URL(url);
     if(!/^(?:(?:www|m)\.)?(?:youtube\.com|youtu\.be)$/.test(u.hostname))continue;
     const vid=u.searchParams.get('v')||u.pathname.split('/').pop();
     if(/^[\w-]{11}$/.test(vid))return {url,vid};
   }
 }
 let fresh=new Set(),seen=read('seen',[]),initial=true;
 function noteVisit(){
   if(all().length<=10)return;
   if(initial){
     initial=false;
     fresh=new Set(all().filter(s=>seen.length?!seen.includes(s.id):s.added===all()[0].added).map(s=>s.id));
   }else for(const s of all())if(!seen.includes(s.id))fresh.add(s.id);
   seen=all().map(s=>s.id);write('seen',seen);
 }
 const isNew=s=>fresh.has(s.id);
 function meta(s){
   const f=extra(s);
   return [f.reward,f.chapter?'Ch. '+f.chapter+' reported':'',f.time,f.dive?'Underwater':'',f.repeat?'Respawns':''].filter(Boolean);
 }
 function badge(s){let [ico,tone]=kind(s);return `<span class="badge" style="--tone:${tone}">${icon(ico)}</span>`}
 function row(s){return `<a class="deck-row" href="#secrets/${s.id}">${badge(s)}<span><b>${esc(s.title)}</b><small>${esc(s.area)}</small></span>${done(s.id)?icon('check'):icon('arrow')}</a>`}
 function home(){
   function update(){
     if(el('home').hidden)return;
     const items=all(),last=get(read('last')),stars=items.filter(s=>has('star',s.id)),news=items.filter(isNew),ready=items.length>10;
     const big=items.filter(s=>extra(s).value&&s.sources?.length).sort((a,b)=>extra(b).value-extra(a).value);
     el('hero-stat').innerHTML=ready?`${items.length} secrets <i></i> ${items.filter(s=>done(s.id)).length} found ${icon('arrow')}`:'Explore secrets '+icon('arrow');
     const section=(title,action,url,body)=>`<section class="block"><div class="section-label"><h2>${title}</h2><a href="${url}">${action} ${icon('arrow')}</a></div>${body}</section>`;
     el('hub').innerHTML=`${last?`<a class="resume" href="#map/secret-${last.id}">${icon('target')}<span><small>Continue exploring</small><b>${esc(last.title)}</b></span>${icon('arrow')}</a>`:''}
      <div class="shortcut-line"><a href="#secrets/saved">${icon('bookmark')}Saved${stars.length?' · '+stars.length:''}</a><a href="#secrets/rumors">${icon('search')}Rumor tracker</a><a href="#cheats/saved">${icon('controller')}My cheats</a></div>
      ${ready?'':`<p class="quiet">Opening the full catalog… <button data-refresh>Retry</button></p>`}
      <div class="hub-grid">
      ${section(news.length&&read('returning')?(news.length+' new '+(news.length===1?'find':'finds')):'Latest discoveries',news.length?'View new':'View all',news.length?'#secrets/new':'#secrets',(news.length?news:items).slice(0,3).map(row).join(''))}
      ${big.length?section('Biggest payouts','See all','#secrets/payouts',big.slice(0,3).map(s=>`<a class="deck-row" href="#secrets/${s.id}"><b class="money">$${extra(s).value.toLocaleString('en-US')}${[60000,3000].includes(extra(s).value)?'+':''}</b><span><b>${esc(s.title)}</b><small>${esc(extra(s).reward)} · reported</small></span>${icon('arrow')}</a>`).join('')):''}
      ${stars.length?section('Saved for later','View saved','#secrets/saved',stars.slice(0,3).map(row).join('')):''}</div>
      ${ready?`<div class="stamp">Last addition · ${esc(date(items[0]))} <button data-refresh>Check for updates</button></div>`:''}`;
   }
   self.secretChecklist.load();update();self.loadSecretCatalog().then(()=>{noteVisit();update()});
 }
 function pinText(s){return s.pin.external?'External map':s.pin.area?'Search area':'Marked spot'}
 function actions(s,mode='list'){
   const st=has('star',s.id);
   return `<div class="find-actions">${mode==='list'?`<a class="main-action" href="#map/secret-${s.id}">${icon('map')}Show on map</a>`:`<button class="main-action" data-found="${s.id}" aria-pressed="${done(s.id)}">${icon('check')}${done(s.id)?'Done':'Mark done'}</button>`}
   <button data-fav="${s.id}" aria-pressed="${st}">${icon('bookmark')}<span>${st?'Saved':'Save'}</span></button><button data-share="${s.id}" aria-label="Share this secret">${icon('share')}</button></div>`;
 }
 function detail(s){
   const video=footage(s),links=(s.sources||[]).filter(a=>safeLink(a.url));
   return `<p>${esc(s.location)}</p><ol>${s.steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>
    ${video?`<a class="video" target="_blank" rel="noopener noreferrer" href="${esc(video.url)}"><img alt="" loading="lazy" referrerpolicy="no-referrer" src="https://i.ytimg.com/vi/${video.vid}/mqdefault.jpg">${icon('play')} Watch gameplay ↗</a>`:''}
    ${links.length?`<details class="evidence"><summary>${links.length} source${links.length===1?'':'s'}</summary>${links.map(l=>`<a target="_blank" rel="noopener noreferrer" href="${esc(l.url)}">${esc(l.name)} ↗</a>`).join('')}</details>`:'<p class="quiet">Original guide entry · sources pending</p>'}`;
 }
 document.addEventListener('error',event=>{if(event.target.matches?.('.video img'))event.target.hidden=true},true);
 const profile=(s)=>[pinText(s),...meta(s),footage(s)?'Video':'',s.sources?.length?'':'Sources pending'].map(t=>`<small>${esc(t)}</small>`).join('');
 function matches(s,query){
   const f=extra(s);
   const norm=str=>str.normalize('NFD').replace(/[\u0300-\u036f,.$'’]/g,'').toLowerCase();
   let terms=query.toLowerCase().replace(/(?:over|above|more than|at least|>=|>)\s*\$?([\d,]+)(k)?/g,(match,v,k)=>{
     const min=Number(v.replaceAll(',',''))*(k?1000:1);
     return (f.value&&(/at least|>=/.test(match)?f.value>=min:f.value>min))?' ':' no-match-value ';
   });
   if(/before chapter 3/.test(terms)){
     if(!(f.chapter<=2))return false;
     terms=terms.replace('before chapter 3','');
   }
   terms=terms.replace(/\bstashes\b/g,'stash').replace(/\bcars\b/g,'car').replace(/\bsecrets?\b/g,' ');
   const hay=norm([s.title,s.area,s.pin.label,...s.categories,s.location,...s.steps,...meta(s),f.dive?'underwater dive treasure':'',f.repeat?'repeatable':'',f.value?'money '+f.value:'',s.categories.includes('Cash')?'money stash stashes':'',s.categories.includes('Cars')?'car vehicle vehicles':''].join(' '));
   return norm(terms).split(/\s+/).filter(w=>w&&!['in','the','a','with','and','of','for'].includes(w)).every(w=>hay.includes(w));
 }
 async function share(id){
   const s=get(id),url=new URL('#secrets/'+id,location.href).href;
   try{if(navigator.share){await navigator.share({title:s.title,text:s.title,url});return}
    await navigator.clipboard.writeText(url);toast('Secret link copied')}
   catch(e){if(e.name!=='AbortError')prompt('Copy the link to this secret',url)}
 }
 const starter={id:'island',title:'Crates under a tree on an island',note:'A large cash stash was reported on social media. The location and amount are unconfirmed.',status:'Investigating',url:''};
 function rumors(){
   const records=read('tips',[starter]);
   const page=el('leads');
   page.innerHTML=`<div class="field-head"><h1>Rumor tracker</h1><a class="source-link" href="#secrets">Secrets</a></div>
    <p class="quiet">Keep your own leads here. Your labels stay on this device and don’t change the public guide.</p>
    <form class="lead-form"><input required maxlength="100" name="title" placeholder="What did you hear?" aria-label="Rumor title"><input type="url" name="url" maxlength="1500" placeholder="Video or source link (optional)" aria-label="Source link"><input name="note" maxlength="400" placeholder="Clue or location (optional)" aria-label="Clue"><button class="main-action">Add lead</button></form>
    ${records.map((r,i)=>`<article class="lead"><h3>${esc(r.title)}</h3><p>${esc(r.note)}</p>${safeLink(r.url)?`<a class="source-link" target="_blank" rel="noreferrer" href="${esc(safeLink(r.url))}">View source ↗</a>`:''}<div><select aria-label="Status for ${esc(r.title)}" data-tip="${i}">${['Investigating','Verified by me','Debunked'].map(st=>`<option ${st===r.status?'selected':''}>${st}</option>`).join('')}</select><button class="tool" data-remove="${i}">Remove</button></div></article>`).join('')}`;
   page.querySelector('form').onsubmit=e=>{
    e.preventDefault();const r=Object.fromEntries(new FormData(e.target));if(!r.title.trim()||r.url&&!safeLink(r.url)){toast('Enter a title and use HTTPS for links.');return}
    records.unshift({...r,id:crypto.randomUUID(),status:'Investigating'});if(write('tips',records))rumors();
   };
   page.onchange=e=>{if(e.target.matches('[data-tip]')){records[e.target.dataset.tip].status=e.target.value;write('tips',records)}};
   page.onclick=e=>{if(e.target.matches('[data-remove]')&&confirm('Remove this lead from this device?')){records.splice(+e.target.dataset.remove,1);if(write('tips',records))rumors()}};
 }
 document.addEventListener('click',async e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.share)share(b.dataset.share);
   if(b.dataset.fav&&toggle('star',b.dataset.fav)){
    const st=has('star',b.dataset.fav);b.setAttribute('aria-pressed',st);b.querySelector('span').textContent=st?'Saved':'Save';
    if(!el('secrets').hidden)self.secretChecklist.redraw();
    else atlasUI.refresh();
    toast(st?'Saved for later':'Removed from saved');
   }
   if(b.dataset.found)self.secretChecklist.save(b.dataset.found,!done(b.dataset.found));
   if(b.hasAttribute('data-refresh')){const ok=await self.loadSecretCatalog(true);home();toast(ok?'Latest catalog loaded':'Offline · showing saved finds')}
 });
 window.addEventListener('storage',e=>{if(e.key?.startsWith(prefix+'star/')){if(tab==='home')home();else if(tab==='secrets')self.secretChecklist.redraw();else if(tab==='map')atlasUI.refresh()}});
 self.kit={get,all,topics,kind,has,done,toggle,read,write,extra,date,footage,badge,actions,profile,detail,home,noteVisit,isNew,toast,matches,rumors,pinText};
 if(seen.length)write('returning',true);
})();

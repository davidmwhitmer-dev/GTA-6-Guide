'use strict';
self.deskTools=(()=>{
 const page=document.getElementById('desk');
 const chapters=STORY_CHAPTERS, missions=chapters.flatMap(c=>c.missions), side=SIDE_GROUPS.flatMap(g=>g.items);
 const names={search:'Search the guide',progress:'My progress',stash:'My stash',pins:'My pins',daily:'Daily quiz'};
 const read=()=>kit.read('journal',{story:[],stash:[],pins:[]});
 const save=data=>kit.write('journal',data);
 const types=['Vehicle','Property','Collectible','Other','Weapon','Wildlife','Clothing'];
 const titleOk=t=>typeof t==='string'&&t.trim()&&t.length<=80;
 const pointOk=p=>p&&Object.hasOwn(mapSheets,p.sheet)&&[p.x,p.y].every(n=>Number.isFinite(n)&&n>=0&&n<=100);
 function valid(d){
   return ['story','stash','pins'].every(k=>Array.isArray(d[k])&&d[k].length<=5000)
    && companion.valid(d)
    && d.story.every(id=>missions.some(m=>m.id===id))
    && [...d.stash,...d.pins].every(p=>p&&titleOk(p.name)&&typeof p.id==='string'&&/^[\w-]{1,64}$/.test(p.id))
    && d.pins.every(pointOk)&&d.stash.every(s=>types.includes(s.type)&&typeof s.owned==='boolean');
 }
 function merge(d){
   const local=read();
   local.story=[...new Set([...local.story,...d.story])];
   for(const k of ['stash','pins'])for(const x of d[k])if(!local[k].some(p=>p.id===x.id))local[k].push(x);
   companion.merge(local,d);
   if(!save(local))throw Error('Storage unavailable');
 }
 const card=(name,body)=>`<section class="dbox"><h2>${name}</h2>${body}</section>`;
 const row=(name,sub,url)=>`<a class="drow" href="${esc(url)}"><span>${esc(name)}<small>${esc(sub)}</small></span>${icon('arrow')}</a>`;
 const tick=id=>`<label class="dtick"><input type="checkbox" data-story="${esc(id)}" ${(read()[id.startsWith('side-')?'side':'story']||[]).includes(id)?'checked':''}>Completed</label>`;
 const stamp=()=>new Date().toLocaleDateString('sv-SE');
 function progress(){
   const d=read(),items=kit.all();
   const bar=(label,n,total)=>`<div class="meter"><b>${esc(label)}</b><span>${n} / ${total}</span><progress max="${total||1}" value="${n}"></progress></div>`;
   const next=missions.find(m=>!d.story.includes(m.id));
   return card('Guide checklist',bar('Story entries',d.story.length,missions.length)+bar('Side contacts',(d.side||[]).length,side.length)+bar('Secrets found',items.filter(s=>kit.done(s.id)).length,items.length)+bar('Cheats unlocked',CATALOG.filter(c=>kit.has('unlock',c.id)).length,CATALOG.length)+'<p>Counts cover this guide. Your PS5 save may show different totals.</p>')+
   row('In-game 100% checklist','35 requirements · separate from guide progress','#desk/completion')+row('PS5 trophies','55 trophies · manual tracker','#desk/trophies')+row('Import screenshot','Review recognized counts and missions','#desk/import')+
   (next?row('Next unchecked mission','Open walkthrough · reveals title','#guide/story/'+next.id):'')+
   chapters.map(c=>`<details class="dbox" data-ch="${c.number}"><summary>Chapter ${c.number} <span>${c.missions.filter(m=>d.story.includes(m.id)).length} / ${c.missions.length}</span></summary>${c.missions.map(m=>`<div class="drow"><a href="#guide/story/${m.id}">${esc(m.title)}</a>${tick(m.id)}</div>`).join('')}</details>`).join('')+
   card('Side contacts & activities',SIDE_GROUPS.map(g=>`<details data-ch="side-${g.id}"><summary>${esc(g.title)} · ${g.items.filter(m=>(d.side||[]).includes(m.id)).length}/${g.items.length}</summary>${g.items.map(m=>`<div class="drow"><a href="#guide/activities/${m.id}">${esc(m.title)}</a>${tick(m.id)}</div>`).join('')}</details>`).join(''))+
   card('Discovery checklist',Object.keys(kit.topics).map(k=>{const list=items.filter(s=>s.categories.includes(k));return bar(k,list.filter(s=>kit.done(s.id)).length,list.length)}).join('')+row('Browse discoveries','Mark finds as you explore','#secrets'));
 }
 function search(){
   page.insertAdjacentHTML('beforeend',`<label class="search">${icon('search')}<input id="global-q" type="search" aria-label="Search the guide" placeholder="Try island bunker or money over $500"></label>
   <label class="dtick"><input type="checkbox" id="story-ok">Include story spoilers</label>
   <div class="dchips">${['Money','Underwater','Rare car','Bunker'].map(k=>`<button class="tool" data-q="${k}">${k}</button>`).join('')}</div><div id="hits" aria-live="polite"></div>`);
   const q=el('global-q');
   function update(){
     const term=q.value.trim().toLowerCase().replace(/\b(where|can|i|find|how|to|get|is|what|are|some|me|show)\b|[?]/g,' ').trim();
     const test=t=>term.split(/\s+/).every(w=>t.toLowerCase().includes(w));
     const results=[];
     if(term){
       for(const s of kit.all())if(kit.matches(s,term))results.push(row(s.title,(kit.done(s.id)?'Found · ':'')+s.area+' · '+kit.pinText(s),'#secrets/'+s.id));
       for(const c of CATALOG)if(test([c.name,c.category,c.effect].join(' ')))results.push(`<button class="drow" data-code="${c.id}"><span>${esc(c.name)}<small>PS5 cheat</small></span>${icon('controller')}</button>`);
       if(el('story-ok').checked)for(const m of missionIndex.values())if(test([m.title,m.detail,...(m.steps||[])].join(' ')))results.push(row(m.title,'Walkthrough','#guide/'+(m.id.startsWith('side-')?'activities':'story')+'/'+m.id));
     }
     el('hits').innerHTML=term?card(results.length+' matches',results.join('')||'<p>Try fewer words, or include story spoilers.</p>'):row('Biggest payouts','Reported rewards','#secrets/payouts')+row('Rumor tracker','Record a lead or video link','#secrets/rumors');
   }
   q.oninput=update;el('story-ok').onchange=update;
   page.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{q.value=b.dataset.q;update()});
   update();q.focus();loadSecretCatalog().then(()=>{if(q.isConnected)update()});
 }
 function stash(){
   const list=read().stash;
   return `<form class="dbox dform" id="stash-form"><input name="item" required maxlength="80" placeholder="Vehicle, property or item" aria-label="Item name"><select name="kind" aria-label="Category">${types.map(k=>'<option>'+k+'</option>').join('')}</select><select name="state" aria-label="Ownership"><option>Wanted</option><option>Owned</option></select><button class="main-action">Add to stash</button></form>`+
    [false,true].map(owned=>{const items=list.filter(s=>s.owned===owned);return card((owned?'Owned':'Wishlist')+' · '+items.length,items.map(s=>`<div class="drow"><span>${esc(s.name)}<small>${s.type}</small></span><button class="tool" data-move="${s.id}">${owned?'Want':'Own'}</button>${remove(s)}</div>`).join('')||'<p>No items yet.</p>')}).join('')+row('Explore rare finds','Browse saved discoveries','#secrets/saved');
 }
 const remove=s=>`<button class="tool" aria-label="Delete ${esc(s.name)}" data-remove="${s.id}">${icon('close')}</button>`;
 const encode=p=>encodeURIComponent(JSON.stringify([p.sheet,p.x,p.y,p.name]));
 function decode(hash){
   try{const [sheet,x,y,name]=JSON.parse(decodeURIComponent(hash)),p={sheet,x,y,name};if(pointOk(p)&&titleOk(name))return p}catch{}
 }
 let incoming, incomingGroup;
 function decodeGroup(hash){try{if(!hash?.startsWith('group-'))return;const list=JSON.parse(decodeURIComponent(hash.slice(6)));if(!Array.isArray(list)||!list.length||list.length>20)return;const pins=list.map(a=>decode(encodeURIComponent(JSON.stringify(a))));return pins.every(Boolean)?pins:undefined}catch{}}
 function pins(hash){
   incoming=decode(hash);incomingGroup=decodeGroup(hash);
   return (incomingGroup?card('Shared pin collection',incomingGroup.map(p=>`<p>${esc(p.name)} · ${esc(mapSheets[p.sheet].name)}</p>`).join('')+'<button class="main-action" data-accept-group>Save collection</button>'):incoming?card('Shared pin',`<p>${esc(incoming.name)} · ${mapSheets[incoming.sheet].name}</p><button class="main-action" data-accept>Save and view</button>`):hash?'<p>This pin link is incomplete.</p>':'')+
    row('Drop a pin','Open a map and tap an empty spot','#map')+
    (read().pins.length?card('Share a collection','<p>Select up to 20 pins, then send one link to a friend.</p>'+read().pins.map(p=>`<label class="dtick"><input type="checkbox" data-group-pin="${p.id}">${esc(p.name)}</label>`).join('')+'<button class="main-action" data-send-group>Share selected pins</button>'):'')+
    read().pins.map(p=>`<div class="drow"><button data-viewpin="${p.id}">${esc(p.name)}<small>${mapSheets[p.sheet].name}</small></button><button class="tool" aria-label="Share pin" data-send="${p.id}">${icon('share')}</button>${remove(p)}</div>`).join('');
 }
 function view(p){
   atlasUI.resume=p.sheet;
   atlasUI.positions[p.sheet]=[coordinates(mapSheets[p.sheet],p),.5];
   location.hash=p.sheet==='leonida'?'map':'map/sheet-'+p.sheet;
 }
 function attach(map,sheet){
   const dims=mapSheets[sheet];
   function mark(p){
     const popup=document.createElement('div');popup.textContent=p.name;
     const a=document.createElement('a');a.href='#desk/pins';a.textContent='Manage pins';popup.append(document.createElement('br'),a);
     L.marker(coordinates(dims,p),{title:p.name,icon:L.divIcon({className:'personal-pin',html:icon('target'),iconSize:[32,32]})}).addTo(map).bindPopup(popup);
   }
   read().pins.filter(p=>p.sheet===sheet).forEach(mark);
   map.on('click',e=>{
     const p={sheet,x:+(100*e.latlng.lng/dims.width).toFixed(4),y:+(-100*e.latlng.lat/dims.height).toFixed(4)};
     if(!pointOk(p))return;
     const form=document.createElement('form');form.className='pin-editor';
     form.innerHTML='<input aria-label="Pin name" maxlength="80" placeholder="Name this spot" required><button>Save pin</button>';
     form.onsubmit=event=>{
       event.preventDefault();p.name=form.elements[0].value.trim();if(!p.name)return;
       const d=read();p.id=crypto.randomUUID();d.pins.unshift(p);
       if(save(d)){map.closePopup();mark(p);kit.toast('Saved to My pins')}
     };
     L.DomEvent.disableClickPropagation(form);L.popup().setLatLng(e.latlng).setContent(form).openOn(map);
   });
 }
 function daily(){
   const day=stamp(),key='quiz/'+day;
   let seed=Number(day.replaceAll('-',''));
   const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   const pool=CATALOG.filter(c=>c.effect&&c.sequence);
   const take=()=>pool.splice(Math.floor(rand()*pool.length),1)[0];
   const choices=[take(),take(),take(),take()],answer=choices[Math.floor(rand()*4)],guess=kit.read(key);
   return row('Daily challenges','Character and vehicle games · streak','#desk/games')+card('Which cheat fits?',`<p>${esc(answer.effect)}</p>${choices.map(c=>`<button class="drow" data-guess="${c.id}" ${guess?'disabled':''}>${esc(c.name)}${guess&&c===answer?' ✓':guess===c.id?' ×':''}</button>`).join('')}${guess?`<p>${guess===answer.id?'Correct!':'Answer · '+esc(answer.name)} New question tomorrow.</p><button class="tool" data-code="${answer.id}">View cheat</button>`:''}`);
 }
 function show(key,hash){
   if(Object.hasOwn(companion.keys,key)){secretChecklist.load();return companion.show(key,hash)}
   if(!Object.hasOwn(names,key))key='search';
   secretChecklist.load();
   page.dataset.panel=key;
   page.innerHTML=`<div class="field-head"><h1>${names[key]}</h1><a class="source-link" href="#home">Home</a></div>`;
   if(key==='search')return search();
   page.insertAdjacentHTML('beforeend',({progress,stash,pins,daily})[key](hash));
   if(key==='stash')el('stash-form').onsubmit=e=>{
     e.preventDefault();const f=new FormData(e.target),name=f.get('item').trim();if(!name)return;
     const d=read();d.stash.unshift({id:crypto.randomUUID(),name,type:f.get('kind'),owned:f.get('state')==='Owned'});if(save(d))show(key);
   };
 }
 document.addEventListener('change',e=>{
   const id=e.target.dataset.story;if(!id)return;
   const d=read(),k=id.startsWith('side-')?'side':'story';if(![...missions,...side].some(m=>m.id===id))return;d[k]=(d[k]||[]).filter(i=>i!==id);if(e.target.checked)d[k].push(id);
   if(!save(d)){e.target.checked=!e.target.checked;return}
   if(!page.hidden){
     const expanded=[...page.querySelectorAll('details[open]')].map(n=>n.dataset.ch).filter(Boolean);
     show('progress');page.querySelectorAll('details').forEach(n=>n.open=expanded.includes(n.dataset.ch));
   }
 });
 page.addEventListener('click',async e=>{
   const b=e.target.closest('button');if(!b)return;
   const a=b.dataset,d=read(),key=page.dataset.panel;
   if(Object.hasOwn(companion.keys,key))return;
   if(a.code)return openDetail(a.code);
   if(a.guess){if(kit.write('quiz/'+stamp(),a.guess))show(key);return}
   if(a.move){const s=d.stash.find(x=>x.id===a.move);s.owned=!s.owned}
   else if(a.remove){
     if(!confirm('Remove this item from your device?'))return;
     d[key]=d[key].filter(x=>x.id!==a.remove);
   }else if(a.viewpin)return view(d.pins.find(p=>p.id===a.viewpin));
   else if(a.send){
     const url=new URL('#desk/pins/'+encode(d.pins.find(p=>p.id===a.send)),location.href).href;
     try{if(navigator.share)await navigator.share({url});else{await navigator.clipboard.writeText(url);kit.toast('Pin link copied')}}catch(err){if(err.name!=='AbortError')prompt('Copy this pin link',url)}
     return;
   }else if(b.hasAttribute('data-accept')&&incoming){
     const p=d.pins.find(p=>encode(p)===encode(incoming))||{...incoming,id:crypto.randomUUID()};
     if(!d.pins.includes(p))d.pins.unshift(p);
     if(save(d))view(p);return;
   }else return;
   if(save(d))show(key);
 });
 return {show,attach,tick,backup:read,merge,valid};
})();

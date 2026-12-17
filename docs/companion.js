'use strict';
self.companion=(()=>{
 const D=REFERENCE_DATA, page=document.getElementById('desk');
 const keys={wiki:'Field encyclopedia',answers:'Ask the guide',completion:'100% tracker',trophies:'PS5 trophies',import:'Screenshot import',games:'Daily challenges',news:'Updates & news'};
 const side=SIDE_GROUPS.flatMap(g=>g.items), missions=STORY_CHAPTERS.flatMap(g=>g.missions);
 const state=()=>kit.read('journal',{story:[],stash:[],pins:[]});
 const save=d=>kit.write('journal',d);
 const checks=()=>state().completion||{};
 const trophies=()=>state().trophies||[];
 const box=(title,html)=>`<section class="dbox"><h2>${esc(title)}</h2>${html}</section>`;
 const link=(label,url,sub='')=>`<a class="drow" href="${esc(url)}" ${url.startsWith('https://')?'target="_blank" rel="noopener noreferrer"':''}><span>${esc(label)}${sub?'<small>'+esc(sub)+'</small>':''}</span>${icon('arrow')}</a>`;
 const safe=url=>typeof url==='string'&&/^https:\/\//i.test(url);
 const nav=()=>`<nav class="dchips companion-nav">${Object.entries(keys).map(([key,title])=>`<a class="tool" href="#desk/${key}" ${page.dataset.panel===key?'aria-current="page"':''}>${esc(title)}</a>`).join('')}</nav>`;
 const norm=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
 const canon=s=>norm(s).replaceAll(' ','');
 const opt=(id,label)=>`<option value="${esc(id)}">${esc(label)}</option>`;
 const meter=(n,t)=>`<progress max="${t||1}" value="${Math.min(n,t)}"></progress>`;
 function refs(){
   const items=kit.all(), rows=[];
   for(const [name,id] of D.vehicles){const s=kit.get(id);if(s)rows.push({name,group:'Vehicles',summary:s.area,url:'#secrets/'+id,secret:s});}
   for(const s of items){
     const groups=new Set(s.categories.map(c=>({Cars:'Vehicles',Encounters:'Encounters',Cash:'Loot',Drugs:'Loot',Jewelry:'Loot',Collectibles:'Collectibles'})[c]));
     const words=[s.title,s.location,...s.steps].join(' ');
     if(/\b(?:knife|shotgun|rifle|pistol|weapon|machete|revolver)\b/i.test(words))groups.add('Weapons');
     if(/\b(?:dog|poodle|cat|alligator|shark|whale|crab|chihuahua|tiger|turtle|parrot|polar bear|iguana)\b/i.test(s.title))groups.add('Wildlife');
     if(/\b(?:radio|playlist)\b/i.test(s.title))groups.add('Radio');
     if(/\b(?:safehouse|garage|mansion|house|villa|apartment)\b/i.test(s.title))groups.add('Properties');
     for(const group of groups)if(group)rows.push({name:s.title,group,summary:s.area,url:'#secrets/'+s.id,secret:s});
   }
   for(const [group,catalog] of Object.entries(D.catalog))for(const [name,summary] of catalog.items)rows.push({name,group,summary,url:catalog.url,source:catalog.url});
   for(const [name,actor,summary] of D.characters)rows.push({name,group:'Characters',summary:summary+' Voice: '+actor+'.',url:'https://www.rockstargames.com/VI/credits'});
   for(const area of [...new Set(items.map(s=>s.area))].sort())rows.push({name:area,group:'Locations',summary:items.filter(s=>s.area===area).length+' guide discoveries',url:'#desk/answers/'+encodeURIComponent(area)});
   for(const m of missions)rows.push({name:m.title,group:'Story',summary:'Mission walkthrough',url:'#guide/story/'+m.id,spoiler:true,mission:m});
   for(const m of side)rows.push({name:m.title,group:'Activities',summary:'Side contact / activity',url:'#guide/activities/'+m.id,spoiler:true,mission:m});
   for(const [id,name,target,total,group,unit] of D.goals)rows.push({name,group:group==='Robberies'?'Gangs':'Activities',summary:(unit||'')+target.toLocaleString()+' required for 100%'+(total?' · '+total+' available':''),url:'#desk/completion',source:D.completionSource});
   return rows;
 }
 const sections=['Vehicles','Weapons','Characters','Locations','Story','Activities','Collectibles','Wildlife','Properties','Gangs','Radio','Consumables','Loot','Encounters'];
 function wiki(){
   page.insertAdjacentHTML('beforeend',`<p class="quiet">Search our field notes, named vehicles, official characters and mission guides. This is a growing reference, not a complete game database.</p><label class="search">${icon('search')}<input id="ref-q" aria-label="Search encyclopedia" placeholder="Search encyclopedia" type="search"></label><div class="dchips" id="ref-tabs"></div><label class="dtick"><input type="checkbox" id="ref-spoilers"> Show story and side mission titles</label><div id="ref-results"></div>`);
   let group='Vehicles';
   const render=()=>{
      if(!el('ref-q').isConnected)return;
      const all=refs().filter(r=>el('ref-spoilers').checked||!r.spoiler), q=norm(el('ref-q').value);
      el('ref-tabs').innerHTML=['All',...sections].map(k=>`<button class="tool" data-ref-group="${k}" aria-pressed="${group===k}">${k} <small>${all.filter(r=>k==='All'||r.group===k).length}</small></button>`).join('');
      const list=all.filter(r=>(group==='All'||r.group===group)&&(!q||q.split(' ').every(w=>norm(r.name+' '+r.summary).includes(w))));
      el('ref-results').innerHTML=box(list.length+' entries',list.map(r=>link(r.name,r.url,r.summary+(r.secret?(r.secret.sources?.length?' · Guide sources':' · Original entry, sources pending'):'')+(group==='All'?' · '+r.group:''))).join('')||'<p>No matching entries.</p>')+
         box('Further reading',D.sources.filter(r=>group==='All'||r[0]===group).map(r=>link(r[1],r[2],'External reference')).join('')||'<p>Open a guide entry for its individual sources.</p>');
   };
   el('ref-tabs').onclick=e=>{const b=e.target.closest('[data-ref-group]');if(b){group=b.dataset.refGroup;render()}};
   el('ref-q').oninput=()=>{if(el('ref-q').value)group='All';render()};el('ref-spoilers').onchange=render;render();loadSecretCatalog().then(render);
 }
 function answers(hash){
   page.insertAdjacentHTML('beforeend',`<p class="quiet">Find answers in our own reference and source-linked discovery records. Search results are drawn from the guide and its linked references.</p><form class="dbox dform" id="answer-form"><input name="question" id="answer-q" aria-label="Ask a question" placeholder="Where can I find underwater treasure?" required><button class="main-action">Find answers</button></form><label class="dtick"><input type="checkbox" id="answer-spoiler"> Include mission names and walkthroughs</label><div class="dchips">${['Rare vehicles','Underwater loot','Animals','100% completion'].map(q=>`<button class="tool" data-ask="${q}">${q}</button>`).join('')}</div><div id="answer-results" aria-live="polite"></div>`);
   function update(){
     const q=el('answer-q').value.trim();if(!q)return;
     const terms=norm(q).split(' ').filter(w=>w&&!['where','can','i','find','how','to','get','is','what','are','some','me','show','the','a','in','of','for','and','do','with','does','rare','loot'].includes(w));
     const matched=refs().filter(r=>el('answer-spoiler').checked||!r.spoiler).map(r=>{
       const hay=norm(r.name+' '+r.summary+' '+r.group+' '+(r.secret?[r.secret.location,...r.secret.steps,...r.secret.categories].join(' '):''));
       const score=terms.reduce((n,w)=>{let t=w.replace(/s$/,'');return n+(norm(r.name).includes(t)?4:hay.includes(t)?1:0)},0);
       return {r,score};
     }).filter(x=>x.score>=Math.max(1,terms.length)).sort((a,b)=>b.score-a.score);
     const seen=new Set(),list=matched.filter(({r})=>{const key=r.url.startsWith('#')?r.url:r.url+' '+r.name;if(seen.has(key))return false;seen.add(key);return true}).slice(0,8);
     const completion=/100\s*%|platinum|troph(y|ies)/i.test(q)?link('100% completion checklist','#desk/completion','35 requirements · source linked')+link('PS5 trophy tracker','#desk/trophies','55 trophies'):'';
     el('answer-results').innerHTML=box('Matching field notes',completion+list.map(({r})=>`<article class="answer-item">${link(r.name,r.url,r.summary)}${r.secret?`<details><summary>Reveal location and evidence</summary>${kit.detail(r.secret)}${link('Open map','#map/secret-'+r.secret.id)}</details>`:r.mission?`<details><summary>Reveal walkthrough</summary><p>${esc(r.mission.detail||r.mission.steps?.[0]||'Open the full walkthrough.')}</p></details>`:r.source?link('Source',r.source):''}</article>`).join('')+(!list.length&&!completion?'<p>No supported answer found. Try a shorter item name or record a lead in the rumor tracker.</p>':''));
   }
   el('answer-form').onsubmit=e=>{e.preventDefault();update()};el('answer-spoiler').onchange=update;
   page.querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>{el('answer-q').value=b.dataset.ask;update()});
   if(hash)try{el('answer-q').value=decodeURIComponent(hash);update()}catch{}
   loadSecretCatalog().then(()=>{if(page.dataset.panel==='answers'&&!page.hidden)update()});
 }
 function completion(){
   const counts=checks(),finished=D.goals.filter(([id,,goal])=>(counts[id]||0)>=goal).length;
   page.insertAdjacentHTML('beforeend',box('Your in-game checklist',`<div class="meter"><b>${finished} of ${D.goals.length} requirements met</b>${meter(finished,D.goals.length)}</div><p>Manual counts from your PS5: Progress → Stats → 100% after finishing the story. This is not the game’s weighted completion percentage.</p>${link('Import screenshot or text','#desk/import')}${link('Story & discovery checklist','#desk/progress')}${link('Source: PowerPyx completion guide',D.completionSource)}`)+
     `<div class="dchips"><button class="tool" data-goal-filter="all" aria-pressed="true">All</button><button class="tool" data-goal-filter="open" aria-pressed="false">Remaining</button><button class="tool" data-goal-filter="done" aria-pressed="false">Met</button></div><div id="goal-list"></div>`);
   let filter='all';
   function render(){
     const current=checks();
     el('goal-list').innerHTML=[...new Set(D.goals.map(r=>r[4]))].map(group=>{const list=D.goals.filter(([id,,goal,,,])=>((filter==='all')||((current[id]||0)>=goal)===(filter==='done'))).filter(r=>r[4]===group);
       return list.length?box(group,list.map(([id,name,target,total,,unit])=>`<div class="goal-row"><div><b>${esc(name)}</b><small>${unit||''}${target.toLocaleString()} required${total&&total!==target?' / '+total.toLocaleString()+' available':''}</small>${meter(current[id]||0,target)}</div><label><span class="sr-only">${esc(name)} count</span><input data-goal="${id}" type="number" min="0" max="${total||999999999}" step="1" value="${current[id]||0}" inputmode="numeric"></label></div>`).join('')):''}).join('')||'<p>No requirements match.</p>';
   }
   page.querySelectorAll('[data-goal-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.goalFilter;page.querySelectorAll('[data-goal-filter]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));render()});
   el('goal-list').onchange=e=>{const id=e.target.dataset.goal;if(!id)return;const row=D.goals.find(g=>g[0]===id),v=Number(e.target.value);if(!Number.isInteger(v)||v<0||v>(row[3]||999999999)){kit.toast('Enter a valid count');render();return}const d=state();d.completion={...d.completion,[id]:v};if(save(d)){const n=D.goals.filter(([k,,t])=>(d.completion[k]||0)>=t).length;page.querySelector('.meter b').textContent=n+' of '+D.goals.length+' requirements met';page.querySelector('.meter progress').value=n;if(filter!=='all')render();else e.target.closest('.goal-row').querySelector('progress').value=Math.min(v,row[2])}};
   render();
 }
 function trophyPage(){
   page.insertAdjacentHTML('beforeend',box('Platinum progress',`<div class="meter"><b id="trophy-count">${trophies().length} / 55</b>${meter(trophies().length,55)}</div><p>Manual PS5 trophy checklist. Cheats can interfere with trophy unlocks. Story and potentially revealing trophies are hidden by default.</p>${link('Trophy requirements & roadmap',D.trophySource)}`)+`<label class="dtick"><input type="checkbox" id="trophy-spoilers"> Reveal hidden titles</label><label class="search">${icon('search')}<input id="trophy-q" placeholder="Search trophies" type="search"></label><div class="dchips" id="trophy-filters">${['All','Remaining','Earned','Platinum','Gold','Silver','Bronze'].map(k=>`<button class="tool" data-trophy-filter="${k}" aria-pressed="${k==='All'}">${k}</button>`).join('')}</div><div id="trophy-list"></div>`);
   let filter='All';
   function render(){const done=trophies(),q=norm(el('trophy-q').value),reveal=el('trophy-spoilers').checked;
      const list=D.trophies.filter(([id,name,grade,spoiler])=>(!q||(!spoiler||reveal)&&norm(name).includes(q))&&(filter==='All'||filter===grade||filter==='Earned'&&done.includes(id)||filter==='Remaining'&&!done.includes(id)));
      el('trophy-list').innerHTML=box(list.length+' trophies',list.map(([id,name,grade,spoiler],i)=>`<label class="drow trophy-row"><span>${esc(spoiler&&!reveal?'Hidden trophy '+(D.trophies.findIndex(t=>t[0]===id)+1):name)}<small>${grade}</small></span><input type="checkbox" data-trophy="${id}" ${done.includes(id)?'checked':''} ${spoiler&&!reveal&&!done.includes(id)?'disabled':''}></label>`).join('')||'<p>No matching trophies.</p>');
   }
   el('trophy-spoilers').onchange=render;el('trophy-q').oninput=render;el('trophy-filters').onclick=e=>{const b=e.target.closest('[data-trophy-filter]');if(!b)return;filter=b.dataset.trophyFilter;el('trophy-filters').querySelectorAll('button').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));render()};
   el('trophy-list').onchange=e=>{const id=e.target.dataset.trophy;if(!id)return;const d=state();d.trophies=(d.trophies||[]).filter(t=>t!==id);if(e.target.checked)d.trophies.push(id);if(save(d)){el('trophy-count').textContent=d.trophies.length+' / 55';page.querySelector('.meter progress').value=d.trophies.length;render()}};
   render();
 }
 let ocrLoader;
 function loadOCR(){if(window.Tesseract)return Promise.resolve();if(!ocrLoader)ocrLoader=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=resolve;s.onerror=()=>{ocrLoader=null;s.remove();reject(Error('OCR library unavailable'))};document.head.append(s)});return ocrLoader}
 function parseCounts(text){
   const lines=text.split(/\r?\n/),result=[];
   const aliases={vehicles:['base model vehicles','vehicles scanned'],weapons:['standard issue weapons','weapons found'],animals:['animals studied'],waink:['waink locations'],smash:['smash n grabs'],stick:['stick ups'],underwater:['underwater discoveries'],cards:['collectible card sets'],books:['magazines books comics'],'race-gold':['race challenge gold medals'],pool:['pool opponents defeated'],stunts:['stunts completed'],gang:['gang operations cleared'],optional:['optional tasks completed'],story:['story completion']};
   for(const [id,name,goal,total,,unit] of D.goals){
     const variants=[name,...(aliases[id]||[])].map(canon);
     const line=lines.find(l=>variants.some(v=>canon(l).includes(v)));
     if(!line)continue;
     const after=line.match(/([\d,]+)\s*(?:\/|\bof\b)\s*[\d,]+/i)||line.match(/\$\s*([\d,]+)/)||line.match(/(?:[:=]\s*|\s)([\d,]+)\s*$/);
     if(!after)continue;const value=Number(after[1].replaceAll(',',''));if(Number.isInteger(value)&&value>=0&&value<=(total||999999999))result.push({id,name,value});
   }
   return result;
 }
 function importer(){
   page.insertAdjacentHTML('beforeend',box('Read a PS5 screenshot',`<p>Open Progress → Stats → 100% or your Story Recap. Use an English screenshot cropped to the relevant list; image recognition can make mistakes. Review before saving.</p><input id="ocr-image" type="file" accept="image/*" aria-label="Choose screenshot"><button id="ocr-start" class="main-action">Read screenshot</button><p class="quiet">First use downloads a third-party OCR engine and English language data. Recognition runs on this device; the image is not submitted to a guide server.</p><p id="ocr-status" role="status"></p>`)+box('Review recognized or pasted text',`<textarea id="ocr-text" rows="8" maxlength="50000" placeholder="Example: Underwater discoveries 12/33" aria-label="Recognized text"></textarea><button id="ocr-review" class="main-action">Find matching rows</button><div id="ocr-matches"></div>`));
   const area=el('ocr-text'),status=el('ocr-status'),button=el('ocr-start');
   button.onclick=async()=>{const f=el('ocr-image').files[0];if(!f){status.textContent='Choose a screenshot first.';return}if(f.size>20*1024*1024){status.textContent='Choose an image smaller than 20 MB.';return}button.disabled=true;let worker;try{status.textContent='Loading OCR…';await loadOCR();worker=await Tesseract.createWorker('eng',1,{logger:m=>{if(status.isConnected)status.textContent=m.status+' '+Math.round((m.progress||0)*100)+'%'}});const r=await worker.recognize(f);if(area.isConnected){area.value=r.data.text.slice(0,50000);status.textContent='Review the text below, then find matching rows.'}}catch{status.textContent='Could not read this image. You can paste the text or enter counts manually.'}finally{if(worker)await worker.terminate();button.disabled=false}};
   el('ocr-review').onclick=()=>{
     const raw=area.value,counts=parseCounts(raw),lines=raw.split(/\r?\n/).map(norm);
     const named=[...missions,...side].filter(m=>lines.some(l=>l===norm(m.title)||l===norm(m.title)+' completed'||l==='completed '+norm(m.title)));
     el('ocr-matches').innerHTML='<p>Nothing is preselected. Select only rows you have confirmed in-game. Counts may replace existing values.</p>'+counts.map(r=>`<label class="drow"><span>${esc(r.name)}<small>Current: ${checks()[r.id]||0} · Imported: ${r.value}</small></span><input type="checkbox" data-import-count="${r.id}" value="${r.value}"></label>`).join('')+named.map(m=>`<label class="drow"><span>${esc(m.title)}<small>Title match — not proof of completion</small></span><input type="checkbox" data-import-mission="${m.id}"></label>`).join('')+(counts.length+named.length?'<button class="main-action" id="ocr-apply">Save selected rows</button>':'<p>No exact matches. Correct the text and try again, or use the manual tracker.</p>');
     if(el('ocr-matches').querySelector('#ocr-apply'))el('ocr-apply').onclick=()=>{const d=state(),selected=el('ocr-matches').querySelectorAll('input:checked');if(!selected.length){kit.toast('Select at least one row');return}for(const e of selected){if(e.dataset.importCount)d.completion={...d.completion,[e.dataset.importCount]:Number(e.value)};else if(e.dataset.importMission){const k=e.dataset.importMission.startsWith('side-')?'side':'story';d[k]=[...new Set([...(d[k]||[]),e.dataset.importMission])]}}if(save(d)){kit.toast('Selected progress saved');location.hash='desk/completion'}};
   };
 }
 const date=()=>new Date().toLocaleDateString('sv-SE');
 const dayOffset=(str,n)=>{const d=new Date(str+'T12:00:00');d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE')};
 function puzzles(){
   const day=date(),seed=Number(day.replaceAll('-',''));let v=seed;const random=()=>((v=v*16807%2147483647)/2147483647);
   function draw(pool){pool=pool.slice();return Array.from({length:4},()=>pool.splice(Math.floor(random()*pool.length),1)[0])}
   const c=draw(D.characters),a=c[Math.floor(random()*4)],vehiclePool=D.vehicles.filter(r=>kit.get(r[1])),cars=vehiclePool.length===D.vehicles.length?draw(vehiclePool):[],car=cars[Math.floor(random()*4)];
   const result=[{id:'cast',title:'Character challenge',clue:'Which character is performed by '+a[1]+'?',choices:c.map(r=>r[0]),answer:a[0]}];
   if(car)result.push({id:'vehicle',title:'Vehicle challenge',clue:'Which vehicle is associated with this location? '+kit.get(car[1]).location.replace(new RegExp(car[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),'[vehicle]'),choices:cars.map(r=>r[0]),answer:car[0]});
   return result;
 }
 function games(){
   const day=date(),answers=state().games||{},today=answers[day]||{},complete=d=>Boolean(answers[d]?.cast&&answers[d]?.vehicle&&kit.read('quiz/'+d));let streak=0,at=complete(day)?day:dayOffset(day,-1);while(complete(at)&&streak<366){streak++;at=dayOffset(at,-1)}
   page.insertAdjacentHTML('beforeend',box('Daily streak',`<p><strong>${streak} day${streak===1?'':'s'}</strong> · Complete the three games each day to keep the streak. Saved on this device.</p>${link('Cheat challenge'+(kit.read('quiz/'+day)?' ✓':''),'#desk/daily','Daily PS5 cheat question')}`)+`<div id="daily-games"></div>`);
   const list=puzzles();
   el('daily-games').innerHTML=list.map(p=>box(p.title,`<p>${esc(p.clue)}</p>${p.choices.map((choice,i)=>`<button class="drow" data-puzzle="${p.id}" data-choice="${i}" ${today[p.id]?'disabled':''}>${esc(choice)}${today[p.id]&&choice===p.answer?' ✓':today[p.id]===choice?' ×':''}</button>`).join('')}${today[p.id]?'<p>'+ (today[p.id]===p.answer?'Correct!':'Answer: '+esc(p.answer))+' · New puzzle tomorrow.</p>':''}`)).join('');
   el('daily-games').onclick=e=>{const b=e.target.closest('[data-puzzle]');if(!b)return;const p=list.find(x=>x.id===b.dataset.puzzle),d=state();d.games=d.games||{};d.games[day]=d.games[day]||{};if(d.games[day][p.id])return;d.games[day][p.id]=p.choices[Number(b.dataset.choice)];if(save(d))show('games')};
   if(list.length<2)loadSecretCatalog().then(()=>{if(page.dataset.panel==='games'&&puzzles().length===2)show('games')});
 }
 function news(){
   const render=()=>{if(page.dataset.panel!=='news')return;const list=kit.all().filter(s=>s.added).sort((a,b)=>b.added.localeCompare(a.added));el('news-list').innerHTML=box('Guide additions',list.slice(0,30).map(s=>link(s.title,'#secrets/'+s.id,kit.date(s)+' · '+s.area)).join('')||'<p>No dated entries yet.</p>')};
   page.insertAdjacentHTML('beforeend',box('Official news',link('Rockstar Newswire','https://www.rockstargames.com/newswire','Game announcements and updates')+link('Rockstar Support','https://support.rockstargames.com/','Technical help and patch notes')+link('Rumor tracker','#secrets/rumors','Save leads; do not confuse rumors with confirmed finds'))+'<div id="news-list"></div>');render();loadSecretCatalog().then(render);
 }
 function show(key,hash){
   page.dataset.panel=key;page.innerHTML=`<div class="field-head"><h1>${keys[key]}</h1><a class="source-link" href="#home">Home</a></div>${nav()}`;
   ({wiki,answers,completion,trophies:trophyPage,import:importer,games,news})[key](hash);
 }
 function valid(d){
   return (d.side===undefined||Array.isArray(d.side)&&d.side.length<=side.length&&d.side.every(id=>side.some(m=>m.id===id)))
    &&(d.trophies===undefined||Array.isArray(d.trophies)&&d.trophies.length<=55&&d.trophies.every(id=>D.trophies.some(t=>t[0]===id)))
    &&(d.completion===undefined||d.completion&&typeof d.completion==='object'&&!Array.isArray(d.completion)&&Object.entries(d.completion).every(([id,v])=>D.goals.some(g=>g[0]===id&&Number.isInteger(v)&&v>=0&&v<=(g[3]||999999999))))
    &&(d.games===undefined||d.games&&typeof d.games==='object'&&!Array.isArray(d.games)&&Object.keys(d.games).length<=5000&&Object.entries(d.games).every(([date,g])=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&g&&typeof g==='object'&&Object.entries(g).every(([key,v])=>['cast','vehicle'].includes(key)&&typeof v==='string'&&v.length<=100)));
 }
 function merge(local,d){
   if(d.side)local.side=[...new Set([...(local.side||[]),...d.side])];
   if(d.trophies)local.trophies=[...new Set([...(local.trophies||[]),...d.trophies])];
   if(d.completion){local.completion=local.completion||{};for(const [key,v] of Object.entries(d.completion))local.completion[key]=Math.max(local.completion[key]||0,v)}
   if(d.games){local.games=local.games||{};for(const [day,g] of Object.entries(d.games))local.games[day]={...g,...local.games[day]}}
 }
 return {keys,show,valid,merge,parseCounts};
})();

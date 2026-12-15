'use strict';
(()=>{
 const drawer=document.getElementById('drawer'),layers=document.getElementById('layers'),legend=document.getElementById('map-key');
 const positions={};
 let current=null, exclude=new Set(),hideDone=false,onlySaved=false,query='';
 function clear(){
   current=null;
   for(const item of [drawer,layers,legend]){item.hidden=true;item.replaceChildren()}
 }
 function away(){
   if(current&&!current.id)atlasUI.resume=current.sheet;
 }
 function drill(items){
   drawer.hidden=false;drawer.className='choose';
   drawer.innerHTML=`<div class="drawer-top"><strong>${items.length} finds in this area</strong><button class="icon-btn" data-dismiss aria-label="Close group">${icon('close')}</button></div>
     ${items.map(s=>`<button class="deck-row" data-pin="${s.id}">${kit.badge(s)}<span><b>${esc(s.title)}</b><small>${esc(s.area)}</small></span>${icon(kit.done(s.id)?'check':'arrow')}</button>`).join('')}`;
   drawer.scrollTop=0;
 }
 drawer.onclick=e=>{
   const button=e.target.closest('button');if(!button)return;
   if(button.hasAttribute('data-dismiss'))drawer.hidden=true;
   if(button.dataset.pin)chooseMap('secret-'+button.dataset.pin);
   if(button.hasAttribute('data-overview')){
     const sheet=current.sheet;
     chooseMap(sheet==='leonida'?'':'sheet-'+sheet);
   }
 };
 function describe(s){
   let open=drawer.querySelector('.steps')?.open,scroll=drawer.scrollTop;
   drawer.hidden=false;drawer.className='selected';
   drawer.innerHTML=`<div class="drawer-top"><span class="type-line" style="color:${kit.kind(s)[1]}">${esc(s.categories.join(' · '))}</span><button class="icon-btn" data-overview aria-label="Return to map overview">${icon('close')}</button></div>
   <h2>${esc(s.title)}</h2><p class="where">${kit.pinText(s)} · ${esc(s.pin.label)}</p>
   ${kit.actions(s,'map')}<details class="steps" ${open?'open':''}><summary>Walkthrough</summary>${kit.detail(s)}</details>
   <a class="source-link" href="#secrets/${s.id}">Back to secret ${icon('arrow')}</a>`;
   drawer.scrollTop=scroll;
 }
 function matches(s){return (!hideDone||!kit.done(s.id))&&(!onlySaved||kit.has('star',s.id))&&s.categories.some(k=>!exclude.has(k))&&(!query||kit.matches(s,query))}
 function sheetItems(key){return kit.all().filter(s=>s.pin?.sheet===key&&matches(s))}
 function controls(){
   layers.hidden=false;
   layers.innerHTML=`<div class="map-row"><label class="search">${icon('search')}<input type="search" placeholder="Search map" aria-label="Search map" value="${esc(query)}"></label><button class="tool" data-options aria-expanded="false">${icon('filters')}Layers</button><button class="tool" data-list>List</button></div>
    <div id="map-options" hidden><div class="filters">${Object.entries(kit.topics).map(([cat,[ico,tone]])=>`<button data-layer="${cat}" style="--tone:${tone}" aria-pressed="${!exclude.has(cat)}">${icon(ico)}${cat}</button>`).join('')}</div><div class="filters"><button data-hide aria-pressed="${hideDone}">Hide done</button><button data-only aria-pressed="${onlySaved}">Saved only</button><button data-clear>Reset</button></div></div>
    <div class="sheets"></div>`;
   layers.querySelector('input').oninput=e=>{query=e.target.value;redraw()};
   layers.onclick=e=>{
    if(!current)return;
    const b=e.target.closest('button');if(!b)return;
    const {layer,sheet}=b.dataset;
    if(b.hasAttribute('data-options')){const panel=el('map-options');panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',!panel.hidden);return}
    if(b.hasAttribute('data-list')){if(!drawer.hidden){drawer.hidden=true;return}drill(sheetItems(current.sheet));return}
    if(sheet){chooseMap(sheet==='leonida'?'':'sheet-'+sheet);return}
    if(layer){
      if(exclude.has(layer))exclude.delete(layer);else exclude.add(layer);
      b.setAttribute('aria-pressed',!exclude.has(layer));
    }else if(b.hasAttribute('data-hide')){hideDone=!hideDone;b.setAttribute('aria-pressed',hideDone)}
    else if(b.hasAttribute('data-only')){onlySaved=!onlySaved;b.setAttribute('aria-pressed',onlySaved)}
    else if(b.hasAttribute('data-clear')){exclude.clear();hideDone=onlySaved=false;query='';controls()}
    redraw();
   };
   legend.hidden=false;
   legend.innerHTML=Object.entries(kit.topics).map(([cat,[ico,tone]])=>`<span style="--tone:${tone}">${icon(ico)}${cat}</span>`).join('')+'<span>◌ Search area</span><span>✓ Done</span>';
 }
 function redraw(){
   if(!current||current.id)return;
   const {map,sheet,group}=current;
   group.clearLayers();
   drawer.hidden=true;
   const results=sheetItems(sheet);
   const list=layers.querySelector('[data-list]');
   list.disabled=!results.length;
   list.textContent='List · '+results.length;
   layers.querySelector('.sheets').innerHTML=Object.entries({leonida:'Leonida',vice:'Vice City',atlas:'Atlas'}).map(([k,name])=>`<button data-sheet="${k}" aria-pressed="${k===sheet}">${name} <b>${sheetItems(k).length}</b></button>`).join('');
   layers.querySelector('[data-options]').classList.toggle('on',!!(exclude.size||hideDone||onlySaved));
   // Group by screen distance, including identical points even at maximum zoom.
   const clusters=[];
   for(const s of results){
     const ll=coordinates(mapSheets[sheet],s.pin),pt=map.latLngToLayerPoint(ll);
     const hit=clusters.find(g=>g.pt.distanceTo(pt)<44);
     if(hit)hit.items.push(s);else clusters.push({pt,ll,items:[s]});
   }
   for(const {ll,items} of clusters){
     if(items.length===1){single(items[0],false);continue}
     const title=items.length+' secrets · open list';
     const glyph=L.divIcon({className:'bubble',iconSize:[40,40],html:`<span>${items.length}</span>`});
     const marker=L.marker(ll,{icon:glyph,title,alt:title}).addTo(group);
     marker.getElement().setAttribute('aria-label',title);
     marker.on('click',()=>drill(items));
   }
   const status=map.getContainer().querySelector('.map-empty');
   status.hidden=!!results.length;
   if(query&&results.length&&results.length<10&&current.lastQuery!==query){
     current.lastQuery=query;
     map.fitBounds(L.latLngBounds(results.map(s=>coordinates(mapSheets[sheet],s.pin))),{maxZoom:0,padding:[35,45],animate:false});
   }else if(!query)current.lastQuery='';
 }
 function single(s,selected){
   const {sheet,group}=current,pt=coordinates(mapSheets[sheet],s.pin);
   const [ico,tone]=kit.kind(s),checked=kit.done(s.id);
   const label=s.title+' · '+kit.pinText(s)+(checked?' · Done':'');
   const glyph=L.divIcon({className:'atlas-pin'+(s.pin.area?' approx':'')+(selected?' focused':''),iconSize:[42,42],iconAnchor:[21,21],
    html:`<span style="--tone:${checked?'#e9eef7':tone}">${icon(checked?'check':ico)}</span>`});
   if(selected&&s.pin.area)L.circle(pt,{radius:75,weight:2,color:'#fff',dashArray:'5 6',fillColor:tone,fillOpacity:.2,interactive:false}).addTo(group);
   const marker=L.marker(pt,{icon:glyph,title:label,alt:label,interactive:!selected,keyboard:!selected}).addTo(group);
   marker.getElement().setAttribute('aria-label',label);
   if(!selected)marker.on('click',()=>chooseMap('secret-'+s.id));
 }
 function refresh(){
   if(!current||el('map').hidden)return;
   if(!current.id){redraw();return}
   const s=kit.get(current.id);if(!s)return;
   current.group.clearLayers();single(s,true);describe(s);
 }
 function draw(map,sheet,id){
   current={map,sheet,id,group:L.layerGroup().addTo(map)};
   if(id){
     kit.write('last',id);
     refresh();
   }else{
     controls();
     const empty=L.DomUtil.create('div','map-empty',map.getContainer());
     empty.textContent='No matches on this map. Try another sheet or reset layers.';
     const remember=()=>{positions[sheet]=[map.getCenter(),map.getZoom()]};
     map.on('moveend',remember);
     map.on('zoomend',redraw);
     remember();redraw();
   }
 }
 window.addEventListener('secretchecklistchange',refresh);
 self.atlasUI={draw,clear,refresh,positions,away,resume:''};
})();

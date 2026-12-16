'use strict';
const mapSizeButton = document.getElementById('map-full');
mapSizeButton.addEventListener('click', () => {
  const [page, marker = '', mode] = location.hash.slice(1).split('/');
  if (page !== 'map') return;
  if (mode === 'full') {
    if (history.state?.expandedFromMap) {
      history.back();
    } else {
      history.replaceState(null, '', marker ? '#map/' + marker : '#map');
      changeTab();
    }
  } else {
    history.pushState({expandedFromMap: true}, '', '#map/' + marker + '/full');
    changeTab();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('expanded-map')) {
    mapSizeButton.click();
    mapSizeButton.focus();
  }
});

// The three reference maps have different artwork and coordinate systems.
const mapSheets = {
  leonida: { name:'Leonida', image:'leonida.webp', width:4352, height:5632, credit:'GTA Master', url:'https://gtamaster.com/gta-6/maps/' },
  atlas: { name:'Leonida atlas', image:'atlas.webp', width:2016, height:3072, credit:'Enzo Alder · GTADB (CC BY 4.0)', url:'https://www.enzoalder.com/gta-vi/map' },
  vice: { name:'Vice City', image:'vice.webp', width:4096, height:4096, left:580, right:3515, credit:'Vice City Tracker', url:'https://vicecity-tracker.com/map' }
};
const missionIndex = new Map([...self.STORY_CHAPTERS.flatMap(chapter=>chapter.missions), ...self.SIDE_GROUPS.flatMap(group=>group.items)].map(m=>[m.id,m]));
const mapHost = document.getElementById('map-view');
const mapSelect = document.getElementById('map-destination');
const mapNotice = document.getElementById('map-notice');
const mapNote = document.getElementById('map-secret');
let activeMap, activeKey, mapObserver, refocus, mapRequest = 0;
let optionsSignature = '';

function releaseMap() {
  atlasUI.clear();
  mapObserver?.disconnect();
  activeMap?.remove();
  activeMap = null;
  activeKey = '';
  refocus = null;
  mapHost.replaceChildren();
}

function mapRoute(key) {
  const expanded=document.body.classList.contains('expanded-map');
  return '#map'+(key||expanded?'/'+encodeURIComponent(key):'')+(expanded?'/full':'');
}

function chooseMap(key) {
  const oldHash=location.hash;
  location.hash=mapRoute(key);
  if(oldHash===location.hash)refocus?.();
}
mapSelect.addEventListener('change',()=>chooseMap(mapSelect.value));

function updateMapOptions(key) {
  const secrets=self.LEONIDA_SECRETS;
  const signature=JSON.stringify(secrets.map(s=>[s.id,s.title]));
  if(signature!==optionsSignature){
    optionsSignature=signature;
    const views=document.createElement('optgroup');
    views.label='Map views';
    views.append(new Option('Leonida overview',''), new Option('Leonida atlas','sheet-atlas'), new Option('Vice City map','sheet-vice'));
    const places=document.createElement('optgroup');
    places.label='Secrets';
    for(const item of [...secrets].sort((a,b)=>a.title.localeCompare(b.title))){
      const option=new Option(item.title,'secret-'+item.id);
      option.dataset.secretId=item.id;
      option.dataset.title=item.title;
      places.append(option);
    }
    mapSelect.replaceChildren(views,places);
  }
  // Mission and collectible-guide links can target places outside the Secrets list.
  mapSelect.querySelector('[data-route-option]')?.remove();
  if(key&&!Array.from(mapSelect.options).some(option=>option.value===key)){
    const extra = new Option(missionIndex.get(key)?.title || (key.startsWith('secret-')?'Linked secret':key),key);
    extra.dataset.routeOption='';
    mapSelect.add(extra);
  }
  mapSelect.value=key;
}

function routeNote(title,label,link,text,secretId='') {
  mapNote.dataset.secretId=secretId;
  mapNote.dataset.markerLabel=label||'';
  mapNote.hidden=!title;
  if(!title)return;
  document.getElementById('map-secret-title').textContent=title;
  document.getElementById('map-secret-marker').textContent=label;
  const back=document.getElementById('map-secret-guide');
  back.href=link;
  back.textContent=text;
}

function refreshMapChecklist() {
  if(document.getElementById('map').hidden)return;
  const isDone=id=>self.secretChecklist?.status(id)==='done';
  for(const option of mapSelect.querySelectorAll('option[data-secret-id]')){
    const label=option.dataset.title+(isDone(option.dataset.secretId)?' · Done':'');
    if(option.text!==label)option.text=label;
  }
  for(const marker of mapHost.querySelectorAll('.location-glyph[data-secret-id]')){
    const done=isDone(marker.dataset.secretId);
    marker.classList.toggle('done-pin',done);
    const label=marker.dataset.title+(done?' · Done':'');
    marker.title=label;
    marker.setAttribute('aria-label',label);
  }
  if(mapNote.dataset.secretId){
    const suffix=isDone(mapNote.dataset.secretId)?' · Done':'';
    document.getElementById('map-secret-marker').textContent=mapNote.dataset.markerLabel+suffix;
  }
}
window.addEventListener('secretchecklistchange',refreshMapChecklist);

function setMapNotice(message) {
  mapNotice.textContent=message;
  mapNotice.hidden=!message;
}

function coordinates(sheet,point) {
  return L.latLng(-sheet.height*point.y/100,sheet.width*point.x/100);
}

function mapPin(sheet, point, title, kind, route, secretId) {
  const position=coordinates(sheet,point);
  const size=route?28:38;
  const height=route?33:44;
  const glyph=L.divIcon({className:'location-glyph '+kind+(route?' overview-pin':''),
    iconSize:[size,height],iconAnchor:[size/2,height],
    html:'<span class="pin-shape"></span><span class="pin-art">'+icon(kind)+'</span>'});
  const marker=L.marker(position,{icon:glyph,title,alt:title,interactive:!!route,keyboard:!!route}).addTo(activeMap);
  if(secretId){
    const element=marker.getElement();
    element.dataset.secretId=secretId;
    element.dataset.title=title;
  }
  if(route)marker.on('click',()=>chooseMap(route));
  if(point.area&&!route)L.circle(position,{radius:75,color:'#fff',weight:2,dashArray:'6 6',fillColor:'#d73590',fillOpacity:.18,interactive:false}).addTo(activeMap);
}

function drawSheet(sheetId, key, point, title, kind) {
  const sheet=mapSheets[sheetId];
  const items=point?[]:self.LEONIDA_SECRETS.filter(s=>s.pin?.sheet===sheetId);
  const identity=JSON.stringify(point?[key,point,title]:[sheetId,items.map(s=>[s.id,s.title,s.pin.x,s.pin.y,s.pin.area])]);
  if(activeKey===identity&&activeMap){
    activeMap.invalidateSize({pan:true,animate:false});
    return;
  }
  releaseMap();
  activeKey=identity;
  const surface=document.createElement('div');
  surface.className='waypoint-surface';
  surface.setAttribute('role','region');
  surface.setAttribute('aria-label',point?'Map showing '+title:sheet.name+' secret locations');
  mapHost.append(surface);
  const bounds=L.latLngBounds([-sheet.height,0],[0,sheet.width]);
  activeMap=L.map(surface,{crs:L.CRS.Simple,minZoom:-5,maxZoom:3,zoomSnap:.25,attributionControl:false,zoomControl:false,scrollWheelZoom:true});
  activeMap.setMaxBounds(bounds.pad(.2));
  const featureBounds=items.length>1?L.latLngBounds(items.map(s=>coordinates(sheet,s.pin))):null;
  refocus=()=>point?activeMap.setView(coordinates(sheet,point),point.area?-.75:.75,{animate:false})
    :activeMap.fitBounds(featureBounds||bounds,{padding:[34,48],maxZoom:-1,animate:false});
  if(!point&&atlasUI.positions[sheetId]){const [center,z]=atlasUI.positions[sheetId];activeMap.setView(center,z,{animate:false});}else refocus();
  L.imageOverlay('./art/maps/'+sheet.image,[[-sheet.height,sheet.left||0],[0,sheet.right||sheet.width]],{alt:sheet.name+' map'}).addTo(activeMap);
  if(point&&kind!=='secret')mapPin(sheet,point,title,kind,null,null);
  else atlasUI.draw(activeMap,sheetId,point?key.slice(7):'');
  if(!point)deskTools.attach(activeMap,sheetId);
  // The details panel changes the usable map area before the observer starts.
  activeMap.invalidateSize({pan:true,animate:false});
  if(point)refocus();
  L.control.zoom({position:'topleft'}).addTo(activeMap);
  const locate=L.control({position:'bottomleft'});
  locate.onAdd=()=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='recenter-point';
    button.textContent='Recenter';
    L.DomEvent.disableClickPropagation(button);
    button.addEventListener('click',()=>refocus());
    return button;
  };
  locate.addTo(activeMap);
  const credits=L.control.attribution({position:'bottomright',prefix:false}).addTo(activeMap);
  credits.addAttribution('<a href="'+sheet.url+'" target="_blank" rel="noopener">'+sheet.credit+'</a>');
  if(sheetId==='atlas')credits.addAttribution('<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">License</a>');
  let lastWidth=surface.clientWidth,lastHeight=surface.clientHeight;
  mapObserver=new ResizeObserver(()=>{
    if(!surface.clientWidth||!surface.clientHeight)return;
    if(lastWidth===surface.clientWidth&&lastHeight===surface.clientHeight)return;
    lastWidth=surface.clientWidth;lastHeight=surface.clientHeight;
    activeMap.invalidateSize({pan:true,animate:false});
    if(point)refocus();
  });
  mapObserver.observe(surface);
}

function drawExternal(secret) {
  const point=secret.pin;
  releaseMap();
  const card=document.createElement('div');
  card.className='external-waypoint';
  const directions=document.createElement('p');
  directions.textContent=secret.location;
  const open=document.createElement('a');
  open.className='secret-map-button';
  open.textContent='Open location on source map';
  open.href=point.external;
  open.target='_blank';
  open.rel='noopener noreferrer';
  card.append(directions,open);
  mapHost.append(card);
}

function showMapRoute(key,expanded,loaded) {
  const isSecret=key.startsWith('secret-');
  const secret=isSecret&&self.LEONIDA_SECRETS.find(s=>key==='secret-'+s.id);
  const mission=missionIndex.get(key);
  const point=secret?.pin||self.GUIDE_PINS[key];
  updateMapOptions(key);
  const sheetId=key==='sheet-atlas'?'atlas':key==='sheet-vice'?'vice':'leonida';
  document.getElementById('map-title').textContent='Leonida map';
  setMapNotice('');
  if((secret||mission)&&point){
    const title=(secret||mission).title;
    const label=point.external?'Source map':point.area?'Search area':secret?'Marked location':point.transition?'Story transition':point.objective?'Mission objective':'Mission location';
    routeNote(title,label+' · '+point.label,secret?'#secrets/'+secret.id:'#guide/'+(key.startsWith('side-')?'activities':'story')+'/'+key,secret?'Back to secret':'Back to mission',secret?.id);
    if(secret&&!point.external)mapNote.hidden=true;
    if(point.external&&/^https:\/\//.test(point.external)){drawExternal(secret);return;}
    if(Object.hasOwn(mapSheets,point.sheet)){drawSheet(point.sheet,key,point,title,secret?'secret':'mission');return;}
  }
  routeNote(null);
  if(isSecret){
    setMapNotice(loaded?'This secret’s location is unavailable. Choose another map destination or try again when online.':'Looking up this secret’s location…');
  }else if(key&&key!=='sheet-atlas'&&key!=='sheet-vice'){
    // Older collectible routes use Vice Map's named places. Preserve their search links.
    const url=new URL('https://vice-map.com/embed/map');
    url.searchParams.set('marker',key);
    if(mapHost.querySelector('iframe')?.src!==url.href){
      releaseMap();
      const frame=document.createElement('iframe');
      frame.title='World map showing '+key;
      frame.src=url.href;
      frame.allowFullscreen=true;
      mapHost.append(frame);
    }
    return;
  }
  drawSheet(sheetId,'',null,mapSheets[sheetId].name,'secret');
}

self.showLiveMap = function(key,expanded) {
  const request=++mapRequest;
  mapSizeButton.setAttribute('aria-expanded',String(expanded));
  document.getElementById('map-size-label').textContent=expanded?'Exit':'Full screen';
  if(!key&&atlasUI.resume&&atlasUI.resume!=='leonida'){key='sheet-'+atlasUI.resume;history.replaceState(history.state,'',mapRoute(key));}
  atlasUI.resume='';
  showMapRoute(key,expanded,false);
  refreshMapChecklist();
  self.secretChecklist?.load();
  const finish=()=>{
    if(request!==mapRequest||document.getElementById('map').hidden)return;
    showMapRoute(key,expanded,true);
    refreshMapChecklist();
  };
  self.loadSecretCatalog().then(finish,finish);
};

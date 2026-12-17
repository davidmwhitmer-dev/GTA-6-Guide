'use strict';
(() => {
  const find = id => document.getElementById(id);
  const html = value => String(value ?? '').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const achievementURL = 'https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap/';
  const links = sources => (sources||[]).map(s=>'<a target="_blank" rel="noopener" href="'+html(s.url)+'">'+html(s.name)+'</a>').join('');
  const playbook = [
    ['Your first save','During free roam, open the pause menu and choose Game › Save Game. Use a separate slot before starting a new chapter or trying a different story choice. Reserve one for your normal playthrough before using cheats.','PC Gamer','https://www.pcgamer.com/games/grand-theft-auto/gta-6-save-game/'],
    ['PS5 controls and accessibility','With the default layout, click L3 to run, tap the touch pad for the map, and hold L1 for your loadout. Preview the Classic and Left-Handed layouts in Settings › Control Scheme. If the dialogue is hard to follow, open the UI settings to adjust subtitles.','GTA Base','https://www.gtabase.com/articles/gta-6/gta-6-controls-guide-ps5-xbox-button-layout'],
    ['Earn money between missions','Moses starts buying requested vehicles in Chapter 2. Later, Randy looks for more expensive models. For repeatable race income, try the demolition events at Ambrosia Raceway. Renting a car there lets you enter without risking a favorite vehicle.','PC Gamer','https://www.pcgamer.com/games/grand-theft-auto/gta-6-how-to-make-money/'],
    ['Understand the wanted HUD','Stars show how intense a pursuit is. Gray stars mean the police have lost sight of your character. Heat can persist in the highlighted area afterward. Read the small icons below the stars to see which details the game still associates with Jason or Lucia.','GTA Base','https://www.gtabase.com/articles/gta-6/gta-6-wanted-level-explained-police-system-guide'],
    ['Jason and Lucia’s profiles','The game tracks a separate criminal profile for each character. Your choices can move their ratings in different directions. The Irredeemable rating is permanent, so use a separate save if you want to experiment.','PC Gamer','https://www.pcgamer.com/games/grand-theft-auto/gta-6-criminal-profile-honor-system-explained/'],
    ['Find rides and check your stats','Open your character’s phone to review health, use banking services, or request a ride with RydeMe. Food, exercise and rest affect your characters’ condition. Check their stats before committing to a long mission.','TechRadar','https://www.techradar.com/gaming/gta-6-review'],
    ['Scan vehicles and study wildlife','When the WAiNK phone app unlocks, scan unfamiliar vehicle models as you travel. Boats and aircraft count too. For wildlife, select binoculars with L1, zoom with D-pad Up, and hold R1 to study the animal.','PowerPyx',achievementURL],
    ['Find collectibles in the game','Open Map › Progress to see your discoveries. Some collection categories appear only after the first find. Open the collectible routes in Secrets for landmarks and directions.','PowerPyx','https://www.powerpyx.com/gta-6-collectible-guide-progress-database/'],
    ['Work toward 100% and trophies','The in-game 100% checklist becomes visible after the story. Discoveries from earlier chapters count. For A Long Road, compare your totals with the 35 objectives in Progress. Several categories let you skip individual locations or events.','Push Square','https://www.pushsquare.com/guides/gta-6-100percent-completion-checklist'],
    ['Choose a challenge to finish','Open Progress › Challenges and look for the completion checkmark. The 80 challenges are split across eight categories. Aim for 50 for the One Last Thing trophy, or 70 if you are going for 100% completion.','PowerPyx','https://www.powerpyx.com/gta-6-all-challenges-guide/']
  ];
  const mapAreas={'keys-anchor':'Rusty Anchor','keys-drive':'Key Lento','keys-house':'Key Lento','keys-tower':'Key Lento','keys-plaque':'Key Lento','bird-motel':'Watson Bay','scan-museum':'Vice Museum of Art','scan-ocean':'Ocean Beach','med-home':'Key Lento'};
  const collectionRoutes=[
    {id:'keys-route',title:'Key Lento starter route',summary:'A short sweep for Chapter 1. Each stop pairs a landmark with things you can do once you arrive.',sources:[{name:'Push Square',url:'https://www.pushsquare.com/guides/gta-6-key-lento-collectibles-and-secrets-walkthrough'}],items:[
      {id:'keys-anchor',title:'The Rusty Anchor',detail:'Inside the bar, play Bang For Your Buck and challenge the pool player. The Captain’s Log restroom also has a dancer card.'},
      {id:'keys-drive',title:'Dolphin Drive',detail:'Look for the house near the Corsair Key bridge. The basketball is by the entrance. In the party house next door, an upstairs bedroom holds a luxury watch and reading material.'},
      {id:'keys-house',title:'Jason’s house',detail:'Before finishing Chapter 1, check the kitchen, bedroom, workshop and balcony for reading material. The hoop is downstairs beside the parking space.'},
      {id:'keys-tower',title:'Badger R&D Tower',detail:'Scan the tower off Sunset Drive. The climb to the top rewards you with a Delights Dancers card.'},
      {id:'keys-plaque',title:'Surfside Drive',detail:'Follow the road southwest to the water. Scan the Fatal Incursion plaque to add a sculpture to your collection.'}]},
    {id:'flamingo-route',title:'Flamingos around Belpoint',summary:'Check the beak first. The destructible figures have black-and-white beaks. Break the figure and check your count under Collections › Exploration.',sources:[{name:'PowerPyx',url:'https://www.powerpyx.com/gta-6-all-cocaine-flamingo-locations/'}],items:[
      {id:'bird-dock',title:'Southeast docks',detail:'Search the docks on the southeast end of Belpoint island for one figure.'},
      {id:'bird-houses',title:'Two white houses',detail:'In the area where the flamingos are burning, check the front of the large white house and the corner of the smaller one.'},
      {id:'bird-beach',title:'Beach containers',detail:'Look in the burning container, beside the overturned chair, and on the yellow container in the water. These are three separate finds.'},
      {id:'bird-motel',title:'Watson Bay detour',detail:'At the motel on the eastern edge of Watson Bay, check the rubbish beside the southwest corner.'}]},
    {id:'scan-route',title:'Landmarks, sculptures and street art',summary:'When the nearby-scan notification appears, hold D-pad Up and aim the phone at the WAiNK symbol. Art and mural scans have their own collection counters.',sources:[{name:'PowerPyx',url:'https://www.powerpyx.com/gta-6-all-waink-scan-locations/'},{name:'GTAFinder',url:'https://www.gtafinder.com/gta-6/guides/waink-locations'}],items:[
      {id:'scan-light',title:'Belpoint Lighthouse',detail:'Scan the lighthouse when you visit Belpoint. Pair this stop with the flamingo route.'},
      {id:'scan-fair',title:'Gellhorn Fun Fair',detail:'Look for the landmark scan at the fair in Port Gellhorn.'},
      {id:'scan-museum',title:'Washington Beach',detail:'The Vice Museum of Art sculpture and Neptune Rises are two separate scan targets.'},
      {id:'scan-ocean',title:'Ocean Beach',detail:'Look on the ground east of The Banana Hole Main Bar for a No Flusher tag.'}]},
    {id:'explore-meditation',title:'Meditation and reading stops',summary:'Some discoveries count separately for each character or each title. Compare your totals under Map › Progress.',sources:[{name:'PowerPyx · meditation',url:'https://www.powerpyx.com/gta-6-all-meditation-spot-locations/'},{name:'PowerPyx · books',url:'https://www.powerpyx.com/gta-6-all-magazines-books-comics-locations/'}],items:[
      {id:'med-home',title:'Meditate at home in Chapter 1',detail:'When Lucia invites you, use the balcony at Jason’s Key Lento house. This home session is tied to the opening chapter.'},
      {id:'med-pair',title:'Revisit a meditation spot',detail:'At ordinary spots, try the session with each protagonist to advance the meditation counter.'},
      {id:'med-book',title:'Check book swaps',detail:'Reading the same title in another location does not increase the count. Book swaps also contribute to the target of 30 reading discoveries.'}]}
  ];
  const sources = refs=>refs?.length?'<div class="guide-sources">'+links(refs)+'</div>':'';
  const lower = value=>String(value||'').toLocaleLowerCase();
  const guideLabels={story:'Search missions',activities:'Search side activities',collectibles:'Search collectible routes',playbook:'Search gameplay tips'};
  const query = {story:'',activities:'',collectibles:'',playbook:''};
  let section='story';
  function guideRows(){
    const chapterMode=section==='story';
    const groups=chapterMode?self.STORY_CHAPTERS:section==='collectibles'?collectionRoutes:self.SIDE_GROUPS;
    const term=lower(query[section].trim());
    const result=[];
    for(const group of groups){
      const items=group.missions||group.items;
      const header=chapterMode?'Chapter '+group.number+' · '+group.title:group.title;
      const whole=lower(header).includes(term);
      const matches=items.filter(item=>whole||lower([item.title,item.detail,(item.steps||[]).join(' ')].join(' ')).includes(term));
      if(!matches.length)continue;
      const rows=matches.map(item=>{
        const id=html(item.id), title=html(item.title);
        const area=mapAreas[item.id];
        const target=self.GUIDE_PINS[item.id];
        let mapLink='';
        if(target){
          const action=target.transition?'Show story transition':target.objective?'Show objective on map':'Show on map';
          mapLink='<a class="secret-map-button mission-map-button" href="#map/'+id+'">'+icon('mission')+action+'</a>';
        }else if(area){
          mapLink='<a class="source-link" href="#map/'+encodeURIComponent(area)+'">Find '+html(area)+' on the map</a>';
        }
        const text=(item.steps?.length||item.detail||mapLink||item.sources?.length)?'<details class="reading"><summary>'+title+'</summary>'+(item.detail?'<p>'+html(item.detail)+'</p>':'')+(item.steps?.length?'<ol>'+item.steps.map(s=>'<li>'+html(s)+'</li>').join('')+'</ol>':'')+mapLink+sources(item.sources)+'</details>':'<span class="mission-title" tabindex="-1">'+title+'</span>';
        return '<div class="mission-row" id="entry-'+id+'">'+text+((chapterMode||item.id?.startsWith('side-'))?deskTools.tick(item.id):'')+'</div>';
      }).join('');
      result.push('<details class="group" data-group="'+html(group.id)+'"'+(term?' open':'')+'><summary><span>'+html(header)+'</span></summary><div class="group-body"><p>'+html(group.summary)+'</p>'+rows+sources(group.sources)+'</div></details>');
    }
    return result.join('')||'<p class="field-empty" role="status">No matches. Try another search.</p>';
  }
  function guideContent(){
    if(section!=='playbook')return guideRows();
    const term=lower(query.playbook.trim());
    return playbook.filter(([title,body])=>lower(title+' '+body).includes(term)).map(([title,body,name,url])=>'<details class="group"'+(term?' open':'')+'><summary>'+html(title)+'</summary><div class="group-body"><p>'+html(body)+'</p>'+sources([{name,url}])+'</div></details>').join('')||'<p class="field-empty">No matching gameplay tips.</p>';
  }
  self.showFieldGuide = (requested,missionId)=>{
    if(missionId && ['story','activities','collectibles'].includes(requested))query[requested]='';
    section=Object.hasOwn(guideLabels,requested)?requested:'story';
    const titles={story:'Story walkthrough',activities:'Side activities',collectibles:'Collectible routes',playbook:'Gameplay tips'};
    find('guide-title').textContent=titles[section];
    find('routes-back').hidden=section!=='collectibles';
    find('guide-more').hidden=section==='collectibles';
    document.querySelectorAll('#guide-more a').forEach(a=>{
      if(a.hash.endsWith('/'+section))a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    const view=find('guide-view');
    const label=guideLabels[section];
    const help={story:'Open a chapter to browse its missions and walkthroughs.',activities:'Browse optional missions and activities.',collectibles:'Choose a route for landmarks and directions to each stop.',playbook:'PS5 controls, money, wanted levels, discoveries and trophies.'}[section];
    view.innerHTML='<div class="guide-toolbar"><p>'+help+'</p><label class="search">'+icon('search')+'<input id="guide-search" type="search" placeholder="'+label+'…" aria-label="'+label+'" value="'+html(query[section])+'"></label></div><div id="guide-matches">'+guideContent()+'</div>';
    if(missionId && ['story','activities','collectibles'].includes(section)){
      const row=find('entry-'+missionId);
      if(row){
        row.closest('.group').open=true;
        const reading=row.querySelector('.reading');
        if(reading)reading.open=true;
        const title=row.querySelector('summary, .mission-title');
        requestAnimationFrame(()=>{
          if(!find('guide').hidden){
            row.scrollIntoView({block:'center'});
            title?.focus({preventScroll:true});
          }
        });
      }
    }
  };
  document.addEventListener('input',event=>{
    if(event.target.id==='guide-search'){
      query[section]=event.target.value;
      find('guide-matches').innerHTML=guideContent();
    }
  });
})();

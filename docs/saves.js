'use strict';
(()=>{
 const vault=document.getElementById('vault'),prefix=guideStorageKey;
 const sets=['done','stars','cheats','unlocks'];
 const path={done:'done-v1/',stars:'star/',unlocks:'unlock/'};
 let pending=null,folder=null,working=false,last='',interval;
 const filename='GTA-VI-Guide-saves.json';
 function snapshot(){
   const cheats=new Set(self.CATALOG.map(c=>c.id));
   const result={format:'leonida-v1',done:[],stars:[],cheats:[],unlocks:[],journal:deskTools.backup(),tips:kit.read('tips',[])};
   result.cheats=JSON.parse(localStorage.getItem(storeKey)||'[]').filter(id=>cheats.has(id));
   for(let i=0;i<localStorage.length;i++){
     const name=localStorage.key(i);
     for(const key of Object.keys(path)){
       if(name?.startsWith(prefix+path[key]))result[key].push(name.slice((prefix+path[key]).length));
     }
   }
   for(const key of sets)result[key].sort();
   return result;
 }
 function validate(data){
   if(data?.format!=='leonida-v1'||!sets.every(k=>Array.isArray(data[k])&&data[k].length<=10000&&data[k].every(id=>typeof id==='string'&&/^[a-z0-9-]{1,100}$/.test(id)))||
   !Array.isArray(data.tips)||data.tips.length>1000||!data.tips.every(r=>r&&['id','title','note','status','url'].every(key=>typeof r[key]==='string'&&r[key].length<=1500)&&['Investigating','Verified by me','Debunked'].includes(r.status)))throw Error('Choose a valid GTA VI Guide backup.');
   if(data.journal&&!deskTools.valid(data.journal))throw Error('Invalid journal');
   return data;
 }
 function merge(data){
   validate(data);
   const before=snapshot();
   const ids=new Set(kit.all().map(s=>s.id)),cheatIds=new Set(self.CATALOG.map(s=>s.id));
   let skipped=0;
   for(const key of sets){
     const allowed=['cheats','unlocks'].includes(key)?cheatIds:ids;
     const valid=data[key].filter(id=>allowed.has(id));
     skipped+=data[key].length-valid.length;
     if(key==='cheats')importCheatBookmarks(valid);
     else for(const id of valid)localStorage.setItem(prefix+path[key]+id,key==='done'?'1':'true');
   }
   const tips=before.tips.slice();
   for(const tip of data.tips)if(!tips.some(r=>r.id===tip.id))tips.push(tip);
   if(tips.length)localStorage.setItem(prefix+'tips',JSON.stringify(tips));
   if(data.journal)deskTools.merge(data.journal);
   self.secretChecklist.load();
   if(tab==='cheats')render();
   if(!el('desk').hidden)changeTab();else if(tab==='home')kit.home();
   if(!el('leads').hidden)kit.rumors();
   return skipped;
 }
 const info=()=>el('save-message');
 function report(msg){if(vault.open)info().textContent=msg;else kit.toast(msg)}
 async function parse(file){
   if(file.size>2000000)throw Error('Choose a smaller guide backup.');
   return validate(JSON.parse(await file.text()));
 }
 function disconnect(){folder=null;clearInterval(interval);last=''}
 // Merge additions only, so an older copy cannot erase a new checkmark.
 async function sync(){
   if(working||!folder||document.hidden)return;
   working=true;
   try{
     const handle=folder;
     let remote=null,raw='';
     try{
       const file=await (await handle.getFileHandle(filename)).getFile();
       remote=await parse(file);raw=JSON.stringify(remote);
     }catch(e){if(e.name!=='NotFoundError')throw e}
     if(handle!==folder)return;
     if(remote&&raw!==last){
       if(merge(remote))throw Error('Newer catalog needed. Sync paused to protect the shared file.');
     }
     const next=JSON.stringify(snapshot());
     if(next!==raw&&next!==last){
       const out=await handle.getFileHandle(filename,{create:true});
       const writer=await out.createWritable();
       await writer.write(next);await writer.close();
     }
     last=next;
     if(vault.open)report('Linked to '+folder.name+' · last checked '+new Date().toLocaleTimeString());
   }catch(e){disconnect();report('Folder sync stopped. '+e.message)}
   finally{working=false}
 }
 function show(){
   let state;
   try{state=snapshot()}catch{kit.toast('Browser storage unavailable.');return}
   pending=null;
   vault.innerHTML=`<div class="sheet"><div class="sheet-head"><h2 id="vault-title">My saves</h2><button class="icon-btn" data-close aria-label="Close saves">${icon('close')}</button></div>
   <p>${state.done.length} found · ${state.stars.length} saved finds · ${state.cheats.length} saved cheats · ${state.unlocks.length} unlocked</p>
   <section><h3>Back up or transfer</h3><p>Progress lives in this browser. Save a copy to Files or iCloud Drive to move phones. Backups include mission and side checks, trophy checks, 100% counts, daily character/vehicle answers, stash, pins and personal leads.</p>
   <div class="find-actions"><button class="main-action" id="export">Save backup</button><button id="restore">Import file</button></div><input type="file" id="file" hidden accept=".json,application/json">
   <button class="tool" id="merge" hidden>Merge into my saves</button></section>
   ${window.showDirectoryPicker?`<section><h3>Optional folder sync</h3><p>Choose a private folder on this computer or cloud drive. While open, this tab checks ${filename} every 30 seconds. Additions merge. Removals and edits stay local and may return from other copies. Numeric completion counts merge using the higher value. Reconnect after reloading.</p><button id="sync" class="tool">${folder?'Disconnect folder':'Connect folder'}</button></section>`:''}
   <p id="save-message" role="status"></p></div>`;
   if(!vault.open)vault.showModal();
   vault.querySelector('[data-close]').onclick=()=>vault.close();
   el('export').onclick=()=>{
     const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}));
     const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000);
   };
   el('restore').onclick=()=>{el('file').value='';el('file').click()};
   el('file').onchange=async e=>{
    pending=null;el('merge').hidden=true;
    if(!e.target.files.length)return;
    try{
      pending=await parse(e.target.files[0]);
      report(`File contains ${pending.done.length} completed, ${pending.stars.length} favorites, ${pending.cheats.length} saved cheats, ${pending.unlocks.length} unlocks and ${pending.tips.length} leads. ${pending.journal?'Includes mission checks, stash and pins. ':''}Existing saves will be kept.`);
      el('merge').hidden=false;
    }catch{report('Invalid backup. Nothing changed.')}
   };
   el('merge').onclick=async()=>{
     await self.loadSecretCatalog();
     if(!pending)return;
     try{const missed=merge(pending);show();report(missed?`Saves merged. ${missed} unknown entries skipped.`:'Saves merged.')}
     catch{report('Could not finish. Check available storage and try again.')}
   };
   if(el('sync'))el('sync').onclick=async()=>{
     if(folder){disconnect();show();return}
     try{
       const selected=await window.showDirectoryPicker({mode:'readwrite'});
       if(!confirm('Merge guide backups in '+selected.name+' and save your progress and leads there?'))return;
       await self.loadSecretCatalog();folder=selected;show();interval=setInterval(sync,30000);await sync();
     }catch(e){if(e.name!=='AbortError')report('Unable to link this folder. You can use Save backup instead.')}
   };
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-saves]'))show()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&folder)sync()});
})();

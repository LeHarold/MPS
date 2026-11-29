// Public OAuth client ID. Codes only control UI visibility in this static build.
const CONFIG = {clientId: '453678468119-o464ltbg6l8d5ofk1vgjiao6p7t1ofe6.apps.googleusercontent.com', userCodes: []};
const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const FILE = 'mps-google-workspace.json';
const REMEMBER_KEY='mps-google-drive-connected';

const plain=value=>value&&typeof value==='object'&&!Array.isArray(value);
const keys=(a,b)=>new Set([...Object.keys(a||{}),...Object.keys(b||{})]);
const own=(object,key)=>Object.prototype.hasOwnProperty.call(object||{},key);
export function sameWorkspace(a,b){
 if(Object.is(a,b))return true;
 if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((value,index)=>sameWorkspace(value,b[index]));
 return !!(plain(a)&&plain(b)&&[...keys(a,b)].every(key=>own(a,key)&&own(b,key)&&sameWorkspace(a[key],b[key])));
}
export function compareWorkspaces(local,cloud){
 const cloudLayers=new Map(cloud.layers.map(layer=>[layer.id,layer]));
 const localIds=new Set(local.layers.map(layer=>layer.id));
 return {
  localOnly:local.layers.filter(layer=>!cloudLayers.has(layer.id)).map(layer=>layer.name),
  cloudOnly:cloud.layers.filter(layer=>!localIds.has(layer.id)).map(layer=>layer.name),
  changed:local.layers.filter(layer=>cloudLayers.has(layer.id)&&!sameWorkspace(layer,cloudLayers.get(layer.id))).map(layer=>layer.name),
  settings:[...keys(local.settings,cloud.settings)].filter(key=>!sameWorkspace(local.settings?.[key],cloud.settings?.[key])).length,
  instruments:!sameWorkspace(local.instruments,cloud.instruments)
 };
}
export function combineWorkspaces(local,cloud,makeId){
 const result=structuredClone(local),localLayers=new Map(local.layers.map(layer=>[layer.id,layer]));
 const added=structuredClone(cloud.layers.filter(layer=>!sameWorkspace(layer,localLayers.get(layer.id))));
 const usedLayers=new Set([...local.layers,...cloud.layers].map(layer=>layer.id));
 const usedObjects=new Set([...local.layers,...cloud.layers].flatMap(layer=>layer.objects.map(object=>object.id)));
 const occupied=new Set(local.layers.flatMap(layer=>layer.objects.map(object=>object.id)));
 const ids=new Map();
 function fresh(used){let id;do{id=makeId()}while(used.has(id));used.add(id);return id}
 for(const layer of added){
  if(localLayers.has(layer.id)){layer.id=fresh(usedLayers);layer.name+='（雲端）'}
  for(const object of layer.objects)if(occupied.has(object.id)){
   const old=object.id;object.id=fresh(usedObjects);ids.set(old,object.id);
  }
 }
 for(const layer of added)for(const object of layer.objects)for(const props of object.pointProperties||[]){
  if(ids.has(props?.mom?.objectId))props.mom.objectId=ids.get(props.mom.objectId);
 }
 function fill(a,b){
  if(!plain(a)||!plain(b))return;
  for(const key of Object.keys(b)){
   if(['__proto__','constructor','prototype'].includes(key))continue;
   if(!own(a,key))a[key]=structuredClone(b[key]);else fill(a[key],b[key]);
  }
 }
 result.layers.push(...added);
 fill(result.settings,cloud.settings);
 fill(result.instruments,cloud.instruments);
 return result;
}

export function connectGoogleWorkspace({mount, capture, restore, validate, makeId, exportBackup}) {
  const panel = document.createElement('fieldset');
  panel.innerHTML = '<legend>Google 雲端同步</legend><button type="button">使用 Google 帳戶登入</button><button type="button" hidden>登出</button><button type="button" data-pull disabled>雲端更新</button><button type="button" data-review hidden>比較同步差異</button><button type="button" data-backup hidden>下載最近的雲端備份</button><p role="status"></p>';
  mount.prepend(panel);
  const [login, logout, pull, review, backup] = panel.querySelectorAll('button');
  const status = panel.querySelector('[role=status]');
  if (!CONFIG.clientId) {
    login.disabled = true;
    status.textContent = '此分支尚未設定 Google OAuth 用戶端 ID。';
    return () => {};
  }
  let client, token, expiry, remote, lastSynced, timer, busy = false, generation = 0;
  let remembered=false,requestedAction='sync',savedBackupDay='',pendingPull=false;
  try{remembered=localStorage.getItem(REMEMBER_KEY)==='1'}catch{}
  const notify = text => status.textContent = text;
  function remember(value){
    remembered=value;
    try{if(value)localStorage.setItem(REMEMBER_KEY,'1');else localStorage.removeItem(REMEMBER_KEY)}catch{}
  }
  function hasAccess(){return !!token&&Date.now()<expiry}
  function needsAccess(){
    token=null;
    login.textContent='重新連線 Google';
    notify('同步設定已保留。點「重新連線 Google」繼續備份，或點「雲端更新」下載。');
  }
  const call = async (path, options = {}) => {
    if (!token || Date.now() >= expiry) throw Error('Google 登入已到期，請重新登入。');
    const response = await fetch('https://www.googleapis.com/' + path, {
      ...options, headers: {...options.headers, Authorization: 'Bearer ' + token}
    });
    if(response.status===401){needsAccess();throw Error('Google 授權已到期，請重新連線。');}
    if (!response.ok) throw Error('Google Drive 同步失敗（' + response.status + '）');
    return response.json();
  };
  backup.onclick=async()=>{
    if(!hasAccess()){requestAccess('backup');return}
    try{
      const params=new URLSearchParams({spaces:'appDataFolder',q:"(name contains 'mps-before-sync-' or name contains 'mps-auto-backup-') and trashed = false",fields:'files(id,name)',orderBy:'createdTime desc',pageSize:'1'});
      const file=(await call('drive/v3/files?'+params)).files[0];
      if(!file){notify('此帳戶尚無可下載的雲端備份。');return}
      exportBackup(await call('drive/v3/files/'+file.id+'?alt=media'),file.name);
    }catch(error){notify(error.message)}
  };
  const list = async () => {
    const params = new URLSearchParams({spaces:'appDataFolder',q:"name = '" + FILE + "' and trashed = false",fields:'files(id,modifiedTime)',orderBy:'modifiedTime desc',pageSize:'1'});
    return (await call('drive/v3/files?' + params)).files[0];
  };
  const dialog=document.createElement('dialog');
  dialog.setAttribute('aria-labelledby','google-compare-title');
  dialog.innerHTML='<form method="dialog"><h2 id="google-compare-title">比較本機與 Google Drive</h2><div data-differences></div><p>兩邊都保留會合併圖層，同一圖層有不同版本時會分開保存。衝突設定以本機為主，可在同步設定下載雲端原版。</p><div class="row"><button value="local">以本機為主</button><button value="cloud">以雲端為主</button><button value="both">兩邊都保留</button><button value="cancel">稍後</button></div></form>';
  document.body.append(dialog);
  function choose(local,cloud){
    const diff=compareWorkspaces(local,cloud),root=dialog.querySelector('[data-differences]');
    root.replaceChildren();
    for(const [title,names] of [['僅本機有',diff.localOnly],['僅雲端有',diff.cloudOnly],['兩邊不同',diff.changed]]){
      const row=document.createElement('p');
      row.textContent=title+' '+names.length+' 個圖層'+(names.length?' · '+names.join('、'):'');
      root.append(row);
    }
    const row=document.createElement('p');
    row.textContent='不同設定 '+diff.settings+' 項'+(diff.instruments?'，尺規設定有差異':'')+'。';
    root.append(row);
    return new Promise(resolve=>{
      dialog.returnValue='cancel';
      dialog.addEventListener('close',()=>resolve(dialog.returnValue),{once:true});
      dialog.showModal();
    });
  }
  const upload=async(project,file,name=FILE)=>{
    const boundary='mps-'+crypto.randomUUID();
    const metadata=file?{}:{name,parents:['appDataFolder']};
    const body='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(metadata)+'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n'+JSON.stringify(project)+'\r\n--'+boundary+'--';
    return call('upload/drive/v3/files'+(file?'/'+file.id:'')+'?uploadType=multipart&fields=id,modifiedTime',{method:file?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body});
  };
  async function keepDailyBackup(project,session){
    const day=new Date().toISOString().slice(0,10);
    if(savedBackupDay===day)return;
    const name='mps-auto-backup-'+day+'.json';
    const params=new URLSearchParams({spaces:'appDataFolder',q:"name = '"+name+"' and trashed = false",fields:'files(id)',pageSize:'1'});
    const existing=await call('drive/v3/files?'+params);
    if(session!==generation)return;
    if(!existing.files.length)await upload(project,null,name);
    if(session===generation)savedBackupDay=day;
  }
  const sameFile=(a,b)=>a?.id===b?.id&&a?.modifiedTime===b?.modifiedTime;
  const sync = async (manual=false) => {
    if(busy||(manual!==true&&!review.hidden))return;
    if(!hasAccess()){if(token)needsAccess();return;}
    busy = true;
    const session = generation;
    try {
      const current=await list();
      if(session!==generation)return;
      let local=capture();
      if(current&&!sameFile(current,remote)){
        const cloud=validate(await call('drive/v3/files/'+current.id+'?alt=media'));
        if(session!==generation)return;
        local=capture();
        if(sameWorkspace(local,cloud)){lastSynced=local;remote=current;}
        else if(lastSynced&&sameWorkspace(local,lastSynced)){
          await restore(cloud);lastSynced=capture();remote=current;
        }else{
          review.hidden=false;
          const choice=await choose(local,cloud);
          if(session!==generation)return;
          if(!['local','cloud','both'].includes(choice)){
            review.hidden=false;notify('已暫停同步，請選擇要保留的版本。');return;
          }
          const latest=await list();
          if(session!==generation)return;
          if(!sameFile(current,latest)||!sameWorkspace(local,capture())){
            review.hidden=false;notify('比較期間資料已變更，請重新比較。');return;
          }
          if(choice==='cloud'){
            await restore(cloud);remote=current;lastSynced=capture();
          }else{
            const chosen=validate(choice==='both'?combineWorkspaces(local,cloud,makeId):local);
            await upload(cloud,null,'mps-before-sync-'+new Date().toISOString()+'.json');
            if(session!==generation)return;
            if(!sameWorkspace(local,capture())||!sameFile(current,await list())){
              review.hidden=false;notify('資料已變更，請重新比較。');return;
            }
            if(session!==generation)return;
            remote=await upload(chosen,current);
            if(session!==generation)return;
            if(choice==='both'){
              if(!sameWorkspace(local,capture())){
                remote=null;review.hidden=false;notify('本機已有新修改，請重新比較後套用合併結果。');return;
              }
              await restore(chosen);
            }
            lastSynced=choice==='both'?capture():chosen;
          }
        }
      }else if(!sameWorkspace(local,lastSynced)){
        if(!current&&lastSynced){review.hidden=false;notify('雲端工作區已移除，請重新登入後確認。');return}
        if(!current&&!confirm('此帳戶沒有雲端工作區。將目前工作區存入這個 Google 帳戶？')){
          review.hidden=false;notify('已暫停同步，尚未建立雲端工作區。');return;
        }
        const saved=await upload(local,current);
        if(session!==generation)return;
        remote=saved;lastSynced=local;
      }
      if(session!==generation)return;
      review.hidden=true;
      try{await keepDailyBackup(lastSynced,session)}
      catch(error){if(session===generation)notify('工作區已同步；自動版本備份未完成。'+error.message);return}
      if(session===generation)notify('已同步並備份至 Google Drive');
    } catch(error) { if(session===generation)notify(error.message); }
    finally {
      busy=false;
      if(pendingPull){pendingPull=false;if(session===generation)pullFromDrive()}
    }
  };
  async function pullFromDrive(){
    if(busy){pendingPull=true;notify('目前正在同步，完成後會下載雲端工作區。');return}
    if(!hasAccess()){requestAccess('pull');return}
    busy=true;
    pull.disabled=true;
    notify('正在讀取 Google Drive 工作區…');
    const session=generation;
    try{
      const current=await list();
      if(session!==generation)return;
      if(!current){notify('這個 Google 帳戶尚無雲端工作區。');return}
      const cloud=validate(await call('drive/v3/files/'+current.id+'?alt=media'));
      if(session!==generation)return;
      const local=capture();
      if(!sameWorkspace(local,cloud)){
        if(!confirm('下載雲端工作區到這台裝置？目前工作區會先備份。若想合併，請取消後按「比較同步差異」。')){
          review.hidden=false;
          notify('已取消下載，可改用比較同步差異。');
          return;
        }
        const latest=await list();
        if(session!==generation)return;
        if(!sameFile(current,latest)||!sameWorkspace(local,capture())){
          notify('比較期間已有變更，請再點一次雲端更新。');
          return;
        }
        await restore(cloud);
      }
      if(session!==generation)return;
      remote=current;lastSynced=capture();review.hidden=true;
      const objects=cloud.layers.reduce((total,layer)=>total+layer.objects.length,0);
      notify('已下載並儲存至此裝置：'+cloud.layers.length+' 個圖層、'+objects+' 個物件。');
    }catch(error){if(session===generation)notify(error.message)}
    finally{busy=false;pull.disabled=!client}
  }
  pull.onclick=pullFromDrive;
  review.onclick=()=>hasAccess()?sync(true):requestAccess('review');
  const schedule = () => { clearTimeout(timer); if (token) timer = setTimeout(sync, 1200); };
  login.disabled = true;
  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.onload = () => {
    client = google.accounts.oauth2.initTokenClient({
      client_id:CONFIG.clientId,scope:SCOPE,
      callback:response => {
        if (busy) { notify('目前正在比較或同步，請稍後登入。'); return; }
        if (!response.access_token) { notify('無法登入 Google'); return; }
        const action=requestedAction;
        requestedAction='sync';
        generation++;
        remember(true);
        token=response.access_token; expiry=Date.now()+Number(response.expires_in)*1000;
        remote=lastSynced=null;savedBackupDay='';
        logout.hidden=backup.hidden=false;
        login.textContent='切換 Google 帳戶';
        if(action==='pull')pullFromDrive();
        else if(action==='backup')backup.onclick();
        else sync(action==='review'||action==='sync');

      },
      error_callback:()=>notify('Google 登入未完成。')
    });
    login.disabled=pull.disabled=false;
    if(remembered){logout.hidden=backup.hidden=false;needsAccess()}
    let prompted=false;try{prompted=!!sessionStorage.getItem('mps-google-prompted');sessionStorage.setItem('mps-google-prompted','1')}catch{}
    if(!prompted&&!remembered){
      const section=mount.closest('details');
      if(section)section.open=true;
      notify('登入後可在此帳戶的 Google Drive 同步工作區。');
    }
  };
  script.onerror = () => notify('無法載入 Google 登入。');
  document.head.append(script);
  function requestAccess(action,selectAccount=false){
    if(!client||busy)return;
    requestedAction=action;
    client.requestAccessToken({prompt:selectAccount||!remembered?'select_account':''});
  }
  login.onclick=()=>requestAccess('sync',hasAccess());
  logout.onclick = () => { generation++; pendingPull=false; remember(false); token = remote = lastSynced = null; login.textContent='使用 Google 帳戶登入'; clearTimeout(timer); if(dialog.open)dialog.close('cancel'); review.hidden=true; logout.hidden=backup.hidden=true; notify('已停止雲端同步'); };
  window.addEventListener('focus',sync);
  window.addEventListener('online',sync);
  setInterval(()=>{if(!document.hidden)sync();},60000);
  return schedule;
}

export function validUserCode(code) {
  return CONFIG.userCodes.includes(code.trim());
}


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

export function connectGoogleWorkspace({mount,capture,restore,validate,localSavedAt=()=>0,findRecovery=async()=>null}){
 const panel=document.createElement('fieldset');
 panel.innerHTML='<legend>Google 雲端同步</legend><button type="button" data-login disabled>使用 Google 帳戶登入</button><button type="button" data-logout hidden>登出</button><button type="button" data-push disabled>備份至雲端</button><p data-local-time></p><p data-cloud-time></p><p data-applied></p><button type="button" data-recover hidden>恢復載入前版本</button><p data-progress hidden><progress max="100" value="0" aria-label="雲端同步進度"></progress> <span></span></p><p role="status" aria-live="polite"></p>';
 mount.prepend(panel);
 const [login,logout,push,recover]=panel.querySelectorAll('button');
 const status=panel.querySelector('[role=status]'),cloudTime=panel.querySelector('[data-cloud-time]');
 const localTime=panel.querySelector('[data-local-time]'),applied=panel.querySelector('[data-applied]');
 let recovery,appliedSummary='';
 const progress=panel.querySelector('progress'),progressLabel=panel.querySelector('[data-progress] span');
 let client,token,expiry,remote,downloaded,busy=false,action='load',requesting=false,generation=0,remembered=false;
 try{remembered=localStorage.getItem(REMEMBER_KEY)==='1'}catch{}
 function remember(value){
  remembered=value;
  try{if(value)localStorage.setItem(REMEMBER_KEY,'1');else localStorage.removeItem(REMEMBER_KEY)}catch{}
 }
 const receiptKey='mps-google-workspace-applied';
 function savedReceipt(){
  try{return JSON.parse(localStorage.getItem(receiptKey))}catch{return null}
 }
 function markApplied(file){
  downloaded=file;
  appliedSummary=file?'已套用雲端版本 '+(file.version||stamp(file.modifiedTime))+' · '+capture().layers.length+' 個圖層':'';
  try{localStorage.setItem(receiptKey,JSON.stringify(file))}catch{}
 }
 const hasAccess=()=>!!token&&Date.now()<expiry;
 const sameFile=(a,b)=>a?.id===b?.id&&a?.modifiedTime===b?.modifiedTime&&a?.version===b?.version;
 const stamp=value=>new Intl.DateTimeFormat('zh-TW',{dateStyle:'short',timeStyle:'medium',timeZone:'Asia/Taipei'}).format(new Date(value));
 const notify=text=>{status.textContent=text};
 const formatCloudError=async response=>{
  let reason;try{reason=(await response.json()).error?.message}catch{}
  return 'Google Drive 請求失敗（'+response.status+'）'+(reason?' '+reason:'');
 };
 function paint(){
  const blocked=!!remote&&!sameFile(remote,downloaded);
  push.disabled=!client||busy||requesting||blocked;
  login.disabled=!client||busy||requesting;
  localTime.textContent=localSavedAt()?'本機儲存時間 '+stamp(localSavedAt()):'本機尚無儲存紀錄';
  applied.textContent=appliedSummary;
  recover.hidden=!recovery;recover.disabled=busy||requesting;
  cloudTime.textContent=remote?.modifiedTime?'雲端資料時間 '+stamp(remote.modifiedTime):'';
  if(blocked)push.title='請等候雲端資料自動載入';
  else push.removeAttribute('title');
 }
 function stage(value){
  progress.parentElement.hidden=false;progress.value=value;progressLabel.textContent=value+'%';
 }
 async function call(path,options={}){
  if(!hasAccess())throw Error('Google 授權已到期，請重新連線。');
  const response=await fetch('https://www.googleapis.com/'+path,{
   ...options,cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(30000):undefined,headers:{...options.headers,Authorization:'Bearer '+token}
  });
  if(response.status===401){token=null;login.textContent='重新連線 Google';throw Error('Google 授權已到期，請重新連線。')}
  if(!response.ok)throw Error(await formatCloudError(response));
  return response.json();
 }
 async function list(){
  const params=new URLSearchParams({spaces:'appDataFolder',q:"name = '"+FILE+"' and trashed = false",fields:'files(id,modifiedTime,version)',orderBy:'modifiedTime desc',pageSize:'1'});
  return (await call('drive/v3/files?'+params)).files[0];
 }
 async function upload(project,file,name=FILE){
  const boundary='mps-'+crypto.randomUUID(),metadata=file?{}:{name,parents:['appDataFolder']};
  const body='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(metadata)+'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n'+JSON.stringify(project)+'\r\n--'+boundary+'--';
  return call('upload/drive/v3/files'+(file?'/'+file.id:'')+'?uploadType=multipart&fields=id,modifiedTime,version',{
   method:file?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body
  });
 }
 function requestAccess(next,select=false){
  if(!client||requesting||busy)return;
  action=next;requesting=true;paint();
  try{client.requestAccessToken({prompt:select||!remembered?'select_account':''})}
  catch(error){requesting=false;paint();notify(error.message)}
 }
 async function run(next){
  if(busy)return;
  if(!hasAccess()){requestAccess(next);return}
  busy=true;paint();
  const session=generation;
  const requireSession=()=>{if(session!==generation)throw Error('Google 工作階段已變更。')};
  try{
   stage(5);notify('正在查詢最新雲端工作區…');
   remote=await list();
   requireSession();
   if(remote&&sameFile(remote,savedReceipt()))markApplied(remote);
   paint();
   if(next==='push'&&remote&&!sameFile(remote,downloaded)){
    progress.parentElement.hidden=true;
    notify('雲端已有不同版本，這次未上傳。本機資料仍保留。請點「重新載入雲端」先載入。');return;
   }
   if(next==='push'){
    const local=validate(capture());
    if(remote){
     stage(25);notify('正在比對本機與雲端工作區…');
     const previous=validate(await call('drive/v3/files/'+remote.id+'?alt=media'));
     requireSession();
     if(sameWorkspace(local,previous)){stage(100);notify('兩邊資料相同，無須重新上傳。上次上傳 '+stamp(remote.modifiedTime));return}
     stage(45);notify('正在保留原雲端工作區備份…');
     await upload(previous,null,'mps-before-sync-'+new Date().toISOString()+'.json');
     requireSession();
    }
    const latest=await list();
    requireSession();
    if(!sameFile(remote,latest)){
     remote=latest;progress.parentElement.hidden=true;
     notify('備份期間雲端已有更新，這次未上傳。請先點「重新載入雲端」。');return;
    }
    stage(70);notify('正在上傳本機工作區…');
    const saved=await upload(local,latest);
    requireSession();
    stage(90);notify('正在核對 Google Drive 儲存結果…');
    const stored=await call('drive/v3/files/'+saved.id+'?alt=media');
    requireSession();
    if(!sameWorkspace(local,stored))throw Error('雲端回傳資料與本機備份不同，請重新載入確認。');
    remote=saved;markApplied(saved);stage(100);
    notify('已備份至雲端。上傳時間 '+stamp(remote.modifiedTime));
    return;
   }
   if(!remote){progress.parentElement.hidden=true;notify('此 Google 帳戶尚無雲端工作區，可按「備份至雲端」。');return}
   if(sameFile(remote,downloaded)){stage(100);notify('此裝置已載入目前雲端版本；本機修改已保留。');return}
   const selected=remote,local=capture();
   stage(25);notify('正在下載圖層與設定…');
   const cloud=validate(await call('drive/v3/files/'+selected.id+'?alt=media'));
   requireSession();
   stage(55);
   if(!sameWorkspace(local,cloud)){
    remote=await list();
    requireSession();
    if(!sameFile(selected,remote)||!sameWorkspace(local,capture()))throw Error('下載期間資料已變更，請點「重新載入雲端」再試。');
    stage(75);notify('正在備份本機並套用雲端圖層…');
    const backup=await restore(cloud,value=>{if(session===generation)stage(value)});
    if(backup)recovery=backup;
    requireSession();
   }
   markApplied(selected);
   stage(100);
   const objectCount=cloud.layers.reduce((total,layer)=>total+layer.objects.length,0);
   notify('下載完成，已核對本機資料。'+cloud.layers.length+' 個圖層、'+objectCount+' 個物件。');
  }catch(error){
   if(session===generation){
    progress.parentElement.hidden=true;
    const cause=error.name==='TimeoutError'?'Google Drive 回應逾時，請稍後重試。':error.message;
    notify((next==='load'?'自動載入未完成。':'備份至雲端未完成。')+cause);
   }
  }finally{busy=false;paint()}
 }
 const script=document.createElement('script');
 script.src='https://accounts.google.com/gsi/client';
 script.onload=()=>{
  client=google.accounts.oauth2.initTokenClient({
   client_id:CONFIG.clientId,scope:SCOPE,
   callback:response=>{
    if(!requesting)return;
    requesting=false;
    if(!response.access_token){paint();notify('Google 授權未完成。');return}
    generation++;remote=downloaded=null;
    token=response.access_token;expiry=Date.now()+Number(response.expires_in)*1000;
    remember(true);logout.hidden=false;
    login.textContent='重新載入雲端';paint();run(action);
   },
   error_callback:()=>{requesting=false;paint();notify('Google 登入未完成。')}
  });
  if(remembered){logout.hidden=false;login.textContent='重新連線 Google';}
  paint();
 };
 script.onerror=()=>notify('無法載入 Google 登入。');
 document.head.append(script);
 login.onclick=()=>hasAccess()?run('load'):requestAccess('load');
 logout.onclick=()=>{
  generation++;requesting=false;token=remote=downloaded=null;remember(false);
  logout.hidden=true;appliedSummary='';progress.parentElement.hidden=true;
  login.textContent='使用 Google 帳戶登入';notify('已停止雲端連線。');paint();
 };
 push.onclick=()=>run('push');
 recover.onclick=async()=>{
  if(busy||!recovery||!confirm('恢復雲端載入前的本機工作區？目前工作區也會保留一份本機備份。'))return;
  busy=true;paint();
  try{
   await restore(recovery.state,undefined,true);
   appliedSummary='已恢復本機版本 · '+capture().layers.length+' 個圖層';
   notify('已恢復載入前的工作區，資料已儲存在本機。');
  }catch(error){notify('復原未完成。'+error.message)}
  finally{busy=false;paint()}
 };
 findRecovery().then(record=>{if(!recovery&&record)recovery=record;paint()}).catch(()=>{});
 paint();
 return paint;
}

export function validUserCode(code) {
  return CONFIG.userCodes.includes(code.trim());
}


import {parseCoordinate} from './coordinates.mjs';
import {toPoint} from './vendor/mgrs.esm.js';

export function decimalStep(rough){
 const scale=10**Math.floor(Math.log10(Math.max(rough,1e-5)));
 return [1,2,5,10].find(n=>n*scale>=rough)*scale;
}

export function parsePair(line){
 const text=line.trim().toUpperCase().replaceAll('，',',');
 const compact=text.replace(/\s/g,'');
 if(/^\d{1,2}[C-HJ-NP-X][A-HJ-NP-Z]{2}\d{0,10}$/.test(compact)){
  const zone=parseInt(compact,10);
  if(zone<1||zone>60||/^(32|34|36)X/.test(compact))throw Error('MGRS 分區無效');
  const [lon,lat]=toPoint(compact);
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error('MGRS 超出範圍');
  return [lat,lon,0];
 }
 const aviation=compact.match(/^(\d{2})(\d{2})(\d{2})?([NS])(\d{3})(\d{2})(\d{2})?([EW])$/);
 const pair=aviation?[aviation.slice(1,5).join(' '),aviation.slice(5).join(' ')]:
  text.includes(',')?text.split(','):text.match(/^(.+?[NS])\s*(.+[EW])$/)?.slice(1)||text.split(/\s+/);
 if(pair.length!==2)throw Error('每行請填一組緯度、經度');
 return [parseCoordinate(pair[0],true),parseCoordinate(pair[1],false),0];
}

export function installPaste(root,editor,single){
 const panel=document.createElement('details');
 panel.innerHTML='<summary>貼上座標</summary><textarea rows="3" aria-label="貼上座標" placeholder="25.0330, 121.5654"></textarea><small>支援十進位、度分秒、2502N12134E、MGRS。每行一點。</small><button type="button">填入座標</button><p role="status"></p>';
 const input=panel.querySelector('textarea'),status=panel.querySelector('p');
 panel.querySelector('button').onclick=()=>{
  const lines=input.value.trim().split(/\r?\n/);
  if(single&&lines.length>1){status.textContent='多點請使用「座標區域」';return}
  const points=[];
  try{
   for(const line of lines)points.push(parsePair(line));
   const names=Array.from(root.querySelectorAll('input[aria-label="點名稱"]'),f=>f.value);
   editor.load(points,names,single?1:2);
   if(single)root.querySelector('fieldset button')?.remove();
   status.textContent='';input.value='';panel.open=false;
  }catch(error){status.textContent='第 '+(points.length+1)+' 行：'+error.message}
 };
 root.before(panel);
}

export function airportWeather(root,id,notify){
 if(!/^[A-Z]{4}$/.test(id))return;
 const button=document.createElement('button'),out=document.createElement('p');
 button.textContent='查詢 METAR / TAF';
 out.style.cssText='white-space:pre-wrap;max-height:28vh;overflow:auto;overflow-wrap:anywhere';
 root.append(button,out);
 button.onclick=async()=>{
  button.disabled=true;out.textContent='查詢中…';
  const reports=await Promise.all(['metar','taf'].map(async kind=>{
   const key='mps-g-weather-'+kind+'-'+id;
   let cached;
   try{cached=JSON.parse(localStorage.getItem(key))}catch{cached=null}
   let fromCache=true;
   try{
    if(navigator.onLine&&!(cached&&Date.now()-cached.time<60000)){
     const res=await fetch('https://api.met.no/weatherapi/tafmetar/1.0/'+kind+'?icao='+id,{signal:AbortSignal.timeout(12000)});
     if(!res.ok)throw Error('無法取得報文');
     const report=(await res.text()).split('=').map(x=>x.trim()).filter(x=>x.includes(id)&&/\d{6}Z/.test(x)).at(-1);
     if(report){
      cached={time:Date.now(),report};fromCache=false;
      localStorage.setItem(key,JSON.stringify(cached));
     }
    }
   }catch{fromCache=true}
   const when=cached?.report?weatherTime(reportDate(cached.report,cached.time)):'暫無報文';
   notify?.(id,kind,when);
   return kind.toUpperCase()+' '+(kind==='metar'?'觀測 ':'發布 ')+when+'\n'+(cached?.report?(fromCache?'快取':'')+' 抓取於 '+new Date(cached.time).toLocaleString()+'\n'+cached.report:'暫無報文');
  }));
  out.textContent=reports.join('\n\n')+'\n來源 MET Norway · 報文時間為 UTC';
  button.disabled=false;
  const popup=root.closest('.leaflet-popup');
  if(popup)requestAnimationFrame(()=>{const host=popup.closest('.leaflet-container');if(!host)return;const dy=popup.getBoundingClientRect().top-host.getBoundingClientRect().top-12;if(dy<0)root.dispatchEvent(new CustomEvent('weather-resize',{bubbles:true,detail:dy}))});
 };
}

export function installMobileTools(map,settings,save){
 const group=document.createElement('fieldset');
 group.innerHTML='<legend>地圖操作與顯示</legend><label><input type="checkbox"> 顯示地圖縮放按鈕</label><label><input type="checkbox"> 夜間暗紅模式</label>';
 document.querySelector('#settings-panel .section-body').prepend(group);
 const [zoom,night]=group.querySelectorAll('input');
 const control=L.control.zoom({position:'bottomright',zoomInTitle:'放大',zoomOutTitle:'縮小'});
 function restore(){
  zoom.checked=!!settings().showZoomButtons;night.checked=!!settings().nightRed;
  document.documentElement.classList.toggle('night-red',night.checked);
  if(zoom.checked&&!control.getContainer()?.isConnected)control.addTo(map);
  if(!zoom.checked)control.remove();
 }
 zoom.onchange=night.onchange=()=>{
  settings().showZoomButtons=zoom.checked;settings().nightRed=night.checked;
  restore();save();
 };
 return restore;
}

export function installTapZoom(map,canZoom){
 const host=map.getContainer();
 let first=null,second=null,frame=0;
 function finish(){
  if(second?.zooming&&second.dragging)map.dragging.enable();
  cancelAnimationFrame(frame);
  second=null;
 }
 host.addEventListener('touchstart',event=>{
  if(event.touches.length!==1||!canZoom()||event.target.closest('button,a,input,.leaflet-control,.leaflet-popup,.leaflet-interactive,.leaflet-marker-icon')){
   finish();first=null;return;
  }
  const {clientX:x,clientY:y}=event.touches[0],now=performance.now();
  if(first&&first.released&&now-first.time<350&&Math.hypot(first.x-x,first.y-y)<26){
   second={y,zoom:map.getZoom(),anchor:map.mouseEventToContainerPoint(event.touches[0]),dragging:map.dragging.enabled()};
   first=null;
  }else first={x,y,time:now};
 },{capture:true,passive:true});
 host.addEventListener('touchmove',event=>{
  if(event.touches.length!==1)return;
  const {clientY,clientX}=event.touches[0];
  if(first&&Math.hypot(first.x-clientX,first.y-clientY)>8)first=null;
  if(!second)return;
  const delta=clientY-second.y;
  if(!second.zooming&&Math.abs(delta)<9)return;
  if(!second.zooming){second.zooming=true;map.dragging.disable();}
  event.preventDefault();event.stopImmediatePropagation();
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>map.setZoomAround(second.anchor,Math.min(map.getMaxZoom(),Math.max(map.getMinZoom(),second.zoom+delta/100)),{animate:false}));
 },{capture:true,passive:false});
 host.addEventListener('touchend',event=>{
  if(first)first.released=true;
  if(second?.zooming)event.preventDefault();
  finish();
 },{capture:true,passive:false});
 for(const name of ['touchcancel','blur','pagehide'])window.addEventListener(name,()=>{finish();first=null});
}
export function weatherTime(date){
 if(!Number.isFinite(date.getTime()))return '時間未知';
 return date.toISOString().slice(0,16).replace('T',' ')+' UTC（裝置 '+date.toLocaleString('zh-TW',{hour12:false})+'）';
}
export function reportDate(report,time){
 const v=report.match(/\b(\d\d)(\d\d)(\d\d)Z\b/);
 if(!v||+v[2]>23||+v[3]>59)return new Date(NaN);
 const base=new Date(time);
 return [-1,0,1].map(i=>new Date(Date.UTC(base.getUTCFullYear(),base.getUTCMonth()+i,+v[1],+v[2],+v[3]))).filter(d=>d.getUTCDate()===+v[1]).sort((a,b)=>Math.abs(a-time)-Math.abs(b-time))[0]||new Date(NaN);
}

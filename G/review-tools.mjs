const paths={
  menu:'M4 5h16M4 12h16M4 19h16',
  pan:'m5 3 13 9-6 1-3 6z',
  point:'M12 3v5m0 8v5M3 12h5m8 0h5M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  line:'M4 19 20 5M3 19h2m14-14h2',
  polygon:'m12 3 8 5v8l-8 5-8-5V8z',
  free:'m5 16-1 4 4-1L20 7l-3-3Z',
  undo:'m8 4-5 5 5 5M3 9h11a6 6 0 0 1 0 12',
  redo:'m16 4 5 5-5 5m5-5H10a6 6 0 0 0 0 12',
  close:'m6 6 12 12M18 6 6 18',
  check:'m5 12 5 5L20 7',
  color:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  backup:'M4 4h16v16H4zM8 4v6h8V4M8 20v-6h8v6',
  download:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',
  copy:'M8 8h12v12H8zM4 16V4h12',
  sort:'M9 5h11M9 12h11M9 19h11M4 5h1m-1 7h1m-1 7h1',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
  moon:'M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11Z',
  help:'M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4m0 3v1M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z',
  journey:'M4 17l6-9 5 5 5-7M4 15v4m4-11h4m1 5h4m3-9v4'
};

export function reviewIcon(name){
 return '<svg class="review-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
}

function coordinate(tuple){
 const [lng,lat,elevation=0]=tuple||[];
 if(![lng,lat,elevation].every(Number.isFinite)||Math.abs(lng)>180||Math.abs(lat)>90)throw Error('有無效的經緯度或高度');
 return [lat,lng,elevation];
}

export function readGeoJSON(data){
 const objects=[];
 function visit(item,properties={}){
  if(!item)throw Error('GeoJSON 缺少幾何資料');
  const {type,coordinates:c}=item;
  const add=(type,points)=>objects.push({type,points,name:String(properties.name||properties.title||'GeoJSON 物件').slice(0,160),description:String(properties.description||'')});
  switch(type){
   case 'FeatureCollection':item.features.forEach(feature=>visit(feature));break;
   case 'Feature':visit(item.geometry,item.properties||{});break;
   case 'GeometryCollection':item.geometries.forEach(geometry=>visit(geometry,properties));break;
   case 'MultiPoint':c.forEach(coordinates=>visit({type:'Point',coordinates},properties));break;
   case 'MultiLineString':c.forEach(coordinates=>visit({type:'LineString',coordinates},properties));break;
   case 'MultiPolygon':c.forEach(coordinates=>visit({type:'Polygon',coordinates},properties));break;
   case 'Point':add('point',[coordinate(c)]);break;
   case 'LineString':
    if(c.length<2)throw Error('GeoJSON 線段至少需要兩點');
    add('line',c.map(coordinate));break;
   case 'Polygon':{
    if(c.length!==1)throw Error('目前的圖層編輯器無法保存含內孔的區域');
    const points=c[0].map(coordinate),first=points[0],last=points.at(-1);
    if(points.length<4||first.some((value,i)=>value!==last[i]))throw Error('GeoJSON 區域必須閉合');
    add('polygon',points.slice(0,-1));break;
   }
   default:throw Error('不支援的 GeoJSON 類型');
  }
 }
 visit(data);
 return objects;
}

export function writeGeoJSON(objects){
 const features=objects.map(object=>{
  const points=object.points.map(([lat,lng,z=0])=>[lng,lat,z]);
  const geometry=object.type==='point'?{type:'Point',coordinates:points[0]}:
   object.type==='polygon'?{type:'Polygon',coordinates:[[...points,points[0]]]}:{type:'LineString',coordinates:points};
  return {type:'Feature',properties:{name:object.name,description:object.description||''},geometry};
 });
 return JSON.stringify({type:'FeatureCollection',features},null,2);
}

export function readGPX(xml){
 if(xml.querySelector('parsererror')||xml.documentElement.localName!=='gpx')throw Error('GPX 格式不正確');
 const objects=[];
 const named=(node,name)=>[...node.children].find(child=>child.localName===name);
 const text=(node,name)=>named(node,name)?.textContent||'';
 function point(node){
  const number=name=>node.getAttribute(name)?.trim()?Number(node.getAttribute(name)):NaN;
  return coordinate([number('lon'),number('lat'),Number(text(node,'ele')||0)]);
 }
 for(const node of xml.documentElement.children){
  const name=text(node,'name')||'GPX 物件',description=text(node,'desc');
  if(node.localName==='wpt')objects.push({type:'point',name,description,points:[point(node)]});
  if(node.localName==='rte'||node.localName==='trk'){
   const segments=node.localName==='rte'?[node]:[...node.children].filter(child=>child.localName==='trkseg');
   for(const segment of segments){
    const points=[...segment.children].filter(child=>['rtept','trkpt'].includes(child.localName)).map(point);
    if(points.length)objects.push({type:points.length===1?'point':'line',name,description,points});
   }
  }
 }
 return objects;
}

export function writeGPX(objects,escapeXML){
 const point=([lat,lng,elevation=0],tag,metadata='')=>'<'+tag+' lat="'+lat+'" lon="'+lng+'"><ele>'+elevation+'</ele>'+metadata+'</'+tag+'>';
 const metadata=object=>'<name>'+escapeXML(object.name)+'</name><desc>'+escapeXML(object.description||'')+'</desc>';
 const waypoints=[],tracks=[];
 for(const object of objects){
  if(object.type==='point')waypoints.push(point(object.points[0],'wpt',metadata(object)));
  else{
   const points=object.type==='polygon'?[...object.points,object.points[0]]:object.points;
   tracks.push('<trk>'+metadata(object)+'<trkseg>'+points.map(position=>point(position,'trkpt')).join('')+'</trkseg></trk>');
  }
 }
 return '<?xml version="1.0" encoding="UTF-8"?>\n<gpx xmlns="http://www.topografix.com/GPX/1/1" version="1.1" creator="MPS">'+waypoints.join('')+tracks.join('')+'</gpx>';
}

export function setupReviewTools({document,map,settings,activeLayer,download,exportKML,toast,formatDistance,navigationReadout,escapeXML,startJourney,saveJourney,importObjects,editJourney,journeyExcel,journeyPDF,exportBrief,saveDraft,appendNote}){
 const byId=id=>document.getElementById(id),toolbar=document.querySelector('.toolbar');
 function tool(id,title,icon,action){
  const button=document.createElement('button');
  button.type='button';button.id=id;button.className='icon-button';
  button.setAttribute('aria-label',title);button.title=title;button.innerHTML=reviewIcon(icon);button.onclick=action;
  toolbar.append(button);return button;
 }
 const icons={'workspace-toggle':'menu',undo:'undo',redo:'redo',cancel:'close',finish:'check','color-menu-button':'color','save-project':'backup',install:'download','edit-layout':'sort'};
 for(const button of new Set([...toolbar.querySelectorAll('button.icon-button'),byId('workspace-toggle')])){
  const icon=icons[button.id]||button.dataset.tool;
  if(icon&&paths[icon]&&!button.querySelector('svg'))button.innerHTML=reviewIcon(icon);
 }
 const copy=byId('duplicate-layer');
 copy.innerHTML=reviewIcon('copy')+' <span>建立副本</span>';
 const instruments=byId('instrument-menu-button')?.closest('.tool-dropdown');
 if(instruments)instruments.dataset.sectionTitle='尺規工具';
 for(const button of toolbar.querySelectorAll('button.icon-button'))if(!button.title&&button.getAttribute('aria-label'))button.title=button.getAttribute('aria-label');
 const unit=byId('unit'),unitButton=byId('unit-status');
 if(unitButton?.tagName==='BUTTON')unitButton.onclick=()=>{
  const choices=['nm','km','mi','m'];
  unit.value=choices[(choices.indexOf(unit.value)+1)%choices.length];
  unit.onchange();
 };
 const help=document.createElement('dialog');help.id='keyboard-guide';
 help.innerHTML='<form method="dialog"><button aria-label="關閉說明">關閉</button></form><h2>快捷鍵與操作說明</h2><dl><dt>?</dt><dd>開啟此說明</dd><dt>/</dt><dd>統一搜尋</dd><dt>Esc</dt><dd>取消目前工具</dd><dt>Enter</dt><dd>完成繪圖或多段測距</dd><dt>Ctrl／⌘ + Z</dt><dd>復原</dd><dt>Ctrl／⌘ + Shift + Z</dt><dd>重做</dd><dt>+／−</dt><dd>縮放地圖</dd></dl>';
 document.body.append(help);
 tool('review-help','快捷鍵與操作說明（?）','help',()=>help.showModal());
 tool('review-journey','航線規劃／多段測距','journey',startJourney);
 const files=byId('files-panel').querySelector('.section-body'),field=document.createElement('fieldset');
 field.innerHTML='<legend>交換圖層</legend><label>格式 <select aria-label="圖層格式"><option>KML</option><option>GPX</option><option>GeoJSON</option></select></label><div class="row"><button type="button">匯入</button><button type="button">匯出目前圖層</button></div><input type="file" hidden><p>GPX 匯出時，區域會轉為封閉軌跡。</p>';
 files.append(field);
 const format=field.querySelector('select'),input=field.querySelector('input'),[open,save]=field.querySelectorAll('button');
 open.onclick=()=>{
  if(format.value==='KML'){byId('kml-file').click();return;}
  input.accept=format.value==='GPX'?'.gpx':'.geojson,.json';input.click();
 };
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  try{
   if(file.size>20*1024*1024)throw Error('檔案超過 20 MB');
   const text=await file.text(),gpx=/\.gpx$/i.test(file.name);
   const objects=gpx?readGPX(new DOMParser().parseFromString(text,'application/xml')):readGeoJSON(JSON.parse(text));
   if(!objects.length)throw Error('檔案沒有可匯入的座標物件');
   importObjects(file.name.replace(/\.[^.]+$/,''),objects);
  }catch(error){toast('匯入失敗：'+error.message);}
  finally{input.value='';}
 };
 save.onclick=()=>{
  if(format.value==='KML'){exportKML();return;}
  const layer=activeLayer(),name=layer.name.replace(/[<>:"/\\|?*]/g,'-'),gpx=format.value==='GPX';
  download(gpx?writeGPX(layer.objects,escapeXML):writeGeoJSON(layer.objects),name+(gpx?'.gpx':'.geojson'),gpx?'application/gpx+xml':'application/geo+json');
 };
 const openJourney=(points,previousSpeed='',draft=null)=>{
  const dialog=document.createElement('dialog');
  dialog.innerHTML='<form method="dialog"><button>關閉</button></form><h2>航線規劃／多段測距</h2><label>真空速 TAS <input type="number" min="1" step="any" inputmode="decimal"></label><label>速度單位<select data-unit><option>kt</option><option>km/h</option></select></label><label>風從（真北 °）<input data-from type="number" min="0" max="360" value="0"></label><label>風速（同上單位）<input data-wind type="number" min="0" value="0"></label><label>出發時間 UTC<input data-time type="text" inputmode="numeric" maxlength="5" placeholder="HH:MM" pattern="([01][0-9]|2[0-3]):[0-5][0-9]">Z</label><p aria-live="polite"></p><ol class="journey-legs"></ol><div class="row"><button type="button" data-note>加入筆記板</button><button type="button" data-save>儲存到目前圖層</button><button type="button" data-edit>拖曳插入折點</button><button type="button" data-xlsx>座標 Excel</button><button type="button" data-pdf>計畫表 PDF</button><button type="button" data-brief>完整簡報 PDF</button></div><small data-status role="status"></small>';
  const speed=dialog.querySelector('input'),summary=dialog.querySelector('p'),list=dialog.querySelector('ol');
  const reference=settings().rulerNorthReference==='true'?'true':'magnetic',suffix=reference==='true'?'T':'M';
  let total=0;const legs=[];
  speed.value=previousSpeed;
  for(let i=1;i<points.length;i++){
   const leg=navigationReadout({lat:points[i-1][0],lng:points[i-1][1]},{lat:points[i][0],lng:points[i][1]},reference);
   total+=leg.metres;
   const row=document.createElement('li');
   const heading=leg.forward===null?'—':String(Math.round(leg.forward)%360).padStart(3,'0')+'°'+suffix;
   legs.push({row,heading,metres:leg.metres,distance:formatDistance(leg.metres),minutes:null});
   list.append(row);
  }
  const unit=dialog.querySelector('[data-unit]'),wind=dialog.querySelector('[data-wind]'),from=dialog.querySelector('[data-from]'),departure=dialog.querySelector('[data-time]');
  departure.oninput=()=>{const v=departure.value.replace(/\D/g,'').slice(0,4);departure.value=v.length>2?v.slice(0,2)+':'+v:v};departure.value=new Date().toISOString().slice(11,16);
  if(!draft&&settings().planWind){wind.value=settings().planWind.kt;from.value=settings().planWind.dir;delete settings().planWind}if(draft){speed.value=draft.speed;unit.value=draft.unit;wind.value=draft.wind;from.value=draft.from;departure.value=draft.time}
  const key=Date.now();
  const store=()=>saveDraft({key,points,speed:speed.value,unit:unit.value,wind:wind.value,from:from.value,time:departure.value});
  store();dialog.addEventListener('input',store);
  const close=()=>{store();if(confirm('已保留草稿。也要將航線儲存到目前圖層嗎？'))saveJourney(points);dialog.close()};
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();close()};
  dialog.oncancel=e=>{e.preventDefault();close()};
  let parameters='';
  function paint(){
   const factor=unit.value==='kt'?1:1.852;
   const tas=speed.valueAsNumber/factor,windSpeed=wind.valueAsNumber/factor,direction=from.valueAsNumber;
   const startTime=departure.validity.valid&&departure.value?Number(departure.value.slice(0,2))*60+Number(departure.value.slice(3)):NaN;
   let elapsed=0;
   departure.setAttribute('aria-invalid',String(!Number.isFinite(startTime)));parameters='TAS '+speed.value+' '+unit.value+' / Wind '+from.value+'T '+wind.value+' '+unit.value+' / '+(Number.isFinite(startTime)?departure.value+'Z':'請輸入 HH:MM');
   legs.forEach((leg,i)=>{
    const a={lat:points[i][0],lng:points[i][1]},b={lat:points[i+1][0],lng:points[i+1][1]};
    const track=navigationReadout(a,b,'true').forward,magnetic=navigationReadout(a,b,'magnetic').forward;
    const plan=windLeg(tas,windSpeed,direction,track,magnetic,leg.metres);
    leg.minutes=plan?Math.round(plan.minutes):null;
    elapsed=plan?elapsed+plan.minutes:NaN;
    const eta=Math.round(startTime+elapsed);
    const time=Number.isFinite(eta)?new Date(eta*60000).toISOString().slice(11,16)+'Z'+(eta>=1440?' +'+Math.floor(eta/1440)+'d':''):'—';
    leg.nav=plan?'WCA '+plan.wca.toFixed(1)+' / MH '+plan.heading+' / GS '+plan.gs.toFixed(1)+' kt / ETA '+time:'';
    leg.row.textContent=(i+1)+' → '+(i+2)+'　'+leg.heading+'　'+leg.distance+(plan?'　ETE '+leg.minutes+' min　'+leg.nav:'');
   });
   summary.textContent='總距離 '+formatDistance(total)+(Number.isFinite(elapsed)?'　總耗時 '+Math.round(elapsed)+' 分鐘':speed.value?'　請檢查風向、風速與空速，部分航段無法維持航跡。':'　輸入真空速計算時間');
  }
  const copy=document.createElement('button');copy.textContent='複製量測結果';dialog.append(copy);
  copy.onclick=async()=>{try{await navigator.clipboard.writeText([parameters,summary.textContent,...legs.map(l=>l.row.textContent)].join('\n'));copy.textContent='已複製'}catch{copy.textContent='無剪貼簿權限'}};
  dialog.addEventListener('input',paint);paint();
  dialog.querySelector('[data-note]').onclick=()=>{
   const status=dialog.querySelector('[data-status]');
   try{appendNote([parameters,summary.textContent,...legs.map(l=>l.row.textContent)].join('\n'));status.textContent='已加入離線筆記板';}
   catch(error){status.textContent=error.message;}
  };
  dialog.querySelector('[data-save]').onclick=()=>{saveJourney(points);dialog.close();};
  dialog.querySelector('[data-edit]').onclick=()=>{dialog.close();editJourney(points,next=>openJourney(next,speed.value));};
  for(const [key,action] of [['brief',()=>exportBrief(points,[parameters,summary.textContent,...legs.map(l=>l.row.textContent)])],['xlsx',()=>journeyExcel(points)],['pdf',()=>journeyPDF(points,legs,parameters)]]){
   const button=dialog.querySelector('[data-'+key+']'),status=dialog.querySelector('[data-status]');
   button.onclick=async()=>{button.disabled=true;status.textContent='正在產生檔案…';try{await action();status.textContent='已產生檔案';}catch(error){status.textContent=error.message;}finally{button.disabled=false;}};
  }
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal();
 };
 return openJourney;
}

export function windLeg(tas,wind,direction,track,magnetic,metres){
 if(![tas,wind,direction,track,metres].every(Number.isFinite)||tas<=0||wind<0||direction<0||direction>360)return null;
 const angle=(direction-track)*Math.PI/180;
 const crosswind=wind*Math.sin(angle);
 if(Math.abs(crosswind)>=tas)return null;
 const correction=Math.asin(crosswind/tas);
 const gs=tas*Math.cos(correction)-wind*Math.cos(angle);
 if(gs<=0.001)return null;
 const wca=correction*180/Math.PI;
 const heading=magnetic===null?'N/A':String(Math.round(magnetic+wca+360)%360).padStart(3,'0');
 return {wca,heading,gs,minutes:metres/1852/gs*60};
}

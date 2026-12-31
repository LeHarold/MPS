import {createRiverController} from './rivers.mjs?v=295';
var riverController;
const layerVersions=new WeakMap();
import {symbolSVG,briefing,icons,csvPoints,solarPanel,meeting,edgeDistance} from './mission-extras.mjs';
let ownFix=null,chosen=[],lookupTraffic=()=>null,lastAlert='';
import {weatherTime,parsePair,installTapZoom,installMobileTools,airportWeather,installPaste,decimalStep} from './mobile-tools.mjs?v=295';
import {installScratchpad,installToolbarHints,installChecklist} from './planning-ui.mjs?v=295';
import {reviewIcon,setupReviewTools} from './review-tools.mjs?v=295';
import {installContinuousWorld, standardLongitude, pointsNearWorld} from './continuous-world.mjs?v=258';
import {mountRegionalAirways} from './regional-airways.mjs?v=258';
import {normalizePack,readBasemapPack,removeBasemapPack,downloadBasemapPack,makeOfflineBasemap} from './offline-basemaps.mjs?v=258';
import {ObjectSpatialIndex,simplifyDisplay,detailBucket,diffVisible} from './spatial-objects.mjs?v=191';
import { createNavigationRuler, navigationReadout, nearestRulerSnap } from './navigation-ruler.mjs?v=258';
import { placeNearbyWaypoints, viewportPaintDue } from './compact-waypoints.mjs?v=191';
import { coordinateRows, coordinateWorkbook } from './coordinate-excel.mjs?v=191';
import { LINE_STYLES, lineStyleOptions, installDoubleLines } from './line-appearance.mjs?v=191';
import {openWorkspaceStorage} from './workspace-storage.mjs?v=258';
import {labelDisplaySize,frameTask,memoAreaOffset} from './display-performance.mjs?v=191';
import {areaSouthwest,limitAreaOffset,areaInteriorOffset} from './area-labels.mjs?v=191';
import {stableLabelOffset,rememberLabelOffset} from './label-stability.mjs?v=191';
import {buildTimeline,seekTimeline,formatActionTime} from './history-timeline.mjs?v=191';
import {pdfTimeName,translatePixels,pointAlongScreenPath,horizontalTurn,rotatePixels,usableMapSize} from './movement.mjs?v=191';
import {applyLabelRotation,preserveLabelCenter,rotatedLabelEdge,labelBorderSize} from './label-rotation.mjs?v=191';
import {nearestPoint,attachPoint,releasePoint} from './point-snap.mjs?v=191';
import {decodeTerrainBlob,bindTouchCursor,setupIOSStorage} from './ios-pwa.mjs?v=258';
import {actionDescription} from './action-history.mjs?v=191';
import {printRaster} from './print-raster.mjs?v=258';
import {uniqueLabelIds} from './label-visibility.mjs?v=191';
import {outerVertices,transformPoints,nearestPathFraction} from './map-editing.mjs?v=191';
import {createPressControls} from './press-controls.mjs?v=191';
import {applyPointMOMs} from './point-relations.mjs?v=191';
import {connectGoogleWorkspace,validUserCode} from './google-workspace.mjs?v=295';
import {startLicensedTool,sanitizeToolIcon} from './licensed-tools.mjs?v=191';
const guidePractice=location.pathname.endsWith('/practice.html');
const offlineBundle=window.MPS_BUNDLE?.format===2;
const [{setupLiveVehicles},{setupDeviceTransfer}]=offlineBundle
  ? [{},{}]
  : await Promise.all([import('./live-vehicles.mjs?v=295'),import('./device-transfer.mjs?v=191')]);
let scheduleGoogleSync=()=>{};
let featuresUnlocked=false;
const extraTools=[];
const canPackageWebsite=()=>!offlineBundle;

if(window.MPS_IMPORT_BUNDLE)await window.MPS_IMPORT_BUNDLE();
import {intervalPlan,placeCursorBox,extensionEndpoint} from './workspace-interactions.mjs?v=295';
import {planProjectImport,mergeProjectItems} from './project-merge.mjs?v=191';
import {parseSearchPosition,searchCatalog,placeLabelBoxes,labelRank,calibrationDistance,readPrintTemplate,openBackupHistory} from './workspace-ux.mjs?v=258';
if(window.MPS_BUNDLE_READY)await window.MPS_BUNDLE_READY;
const bundleNamespace=guidePractice?'guide-practice:':offlineBundle?'bundle:'+window.MPS_BUNDLE.id+':':/(?:^|\/)(?:G|google-workspace)(?:\/|$)/.test(location.pathname)?'google-workspace:':'';
const workspaceStorage = await openWorkspaceStorage(error => {
  console.warn('MPS workspace storage', error);
  const status = document.getElementById('saved');
  if (status) status.textContent = '儲存失敗';
},bundleNamespace);
if(offlineBundle&&!workspaceStorage.getItem('map-workspace-project-v2')){
  try{workspaceStorage.setItem('map-workspace-project-v2',JSON.stringify(window.MPS_BUNDLE.state));}catch{}
}
import {createBoxPointEditor,orderedPolygon} from './map-inputs.mjs?v=295';
import {positionFromAnchor,resizeFromAnchor,positionFromRulerEnd,resizeFromRulerEnd,rulerContact,labelLayout,cursorVisibility,snapRulerToPoint} from './instrument-lock.mjs?v=191';
import {sampleGrid,openElevationStore,terrainCoordinate,sampleTerrainTile} from './elevation-store.mjs?v=191';
import {createWaypointPicker} from './waypoint-picker.mjs?v=295';
import {synchronizeCoordinateColors,resolveObjectColor,resolvePointColor,distance,factor,rad,snapRulerEndpoints,pointOnInstrument,gestureAngle,angleDelta,niceInterval,validateRange,duplicateLayer,validateProject} from './workspace-model.mjs?v=258';
const $=id=>document.getElementById(id),uid=()=>crypto.randomUUID(),clone=x=>structuredClone(x),STORE='map-workspace-project-v2';
const terrainHeightCache=new Map(),terrainHeightJobs=new Map(),terrainHeightBindings=new Set();let terrainHeightQueue=[],terrainHeightActive=0,terrainScanTimer;
const defaultLayer={id:uid(),name:'標繪圖層 1',visible:true,objects:[]};
let syncMobileSettings=()=>{};
let state={version:2,layers:[defaultLayer],activeLayerId:defaultLayer.id,settings:{unit:'nm',format:'dms',color:'#f3ba68',basemap:'vector',routes:false,fixes:true,grid:true,selectedRoutes:null,referenceVisibility:{}},instruments:{ruler:{visible:false,x:.53,y:.43,rotation:0,range:null},protractor:{visible:false,x:.55,y:.5,rotation:0}}};
let initialWarning='';
try{const stored=workspaceStorage.getItem(STORE);if(stored){state=validateProject(JSON.parse(stored));state.settings={...{unit:'nm',format:'dms',color:'#f3ba68',basemap:'vector',routes:true,fixes:true,grid:true,selectedRoutes:null,referenceVisibility:{}},...state.settings};state.instruments={ruler:{visible:false,x:.53,y:.43,rotation:0,range:null,...state.instruments?.ruler},protractor:{visible:false,x:.55,y:.5,rotation:0,...state.instruments?.protractor}}}else{const legacy=JSON.parse(workspaceStorage.getItem('atlas-objects')||'[]');if(Array.isArray(legacy)&&legacy.length){defaultLayer.objects=legacy.map(o=>({...o,description:o.description||''}));validateProject(state)}const unit=workspaceStorage.getItem('atlas-unit'),base=workspaceStorage.getItem('atlas-basemap'),color=workspaceStorage.getItem('map-drawing-color');if(['nm','km','m','mi'].includes(unit))state.settings.unit=unit;if(['vector','street','satellite','protomaps','sentinel2'].includes(base))state.settings.basemap=base;if(/^#[\da-f]{6}$/i.test(color))state.settings.color=color}}catch{initialWarning='舊資料未自動載入；原始本機資料仍保留，可使用 KML 或專案備份恢復。'}
let appendPointTools=()=>{};let profileRuler=null;let updateCivilGps=()=>{};let pointColorEditSequence=0;let locatedTarget=null;let extensionSession=null,extensionPick=null,extensionDialog=null;let layoutEditing=false,layoutScope=null;let journeyDraft=false;let clearDetour=()=>{},syncPointerInspection=()=>{};let finishJourney=()=>{};let tapeStart=null;let repairedRegionCount=0;let cursorReady=false;let future=[],inspected=null;const actionHints=new WeakMap(),actionTimes=new WeakMap();let history=[],selected=null,tool='pan',draftPoints=[],routes=[],references=[],lastCursor=[24,121],routePaths=new Map(),referencePaths=new Map(),objectPaths=new Map(),toastTimer,installPrompt,freePointer=null,clickTimer;
const moveLabels=new WeakMap(),distanceRecords=new WeakMap();
const map=L.map('map',{zoomControl:false,doubleClickZoom:false,minZoom:0,maxZoom:15,zoomSnap:0,zoomDelta:0.5,zoomAnimation:true,markerZoomAnimation:true,fadeAnimation:false}).setView([24,121],6);
installContinuousWorld(L,map);
map.attributionControl.setPrefix(false);
for(const [name,z] of [['referencePane',300],['routePane',350],['userPane',450],['userPointPane',470],['referencePointPane',480]]){map.createPane(name);map.getPane(name).style.zIndex=String(z)}
const land=L.layerGroup(),routeLines=L.layerGroup().addTo(map),fixes=L.layerGroup().addTo(map),referenceGroup=L.layerGroup().addTo(map),grid=L.layerGroup().addTo(map),draw=L.layerGroup().addTo(map),handles=L.layerGroup().addTo(map),draft=L.layerGroup().addTo(map),segmentMarkGroup=L.layerGroup().addTo(map);
const street=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'}),satellite=L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'<a href="https://doc.arcgis.com/en/data-appliance/latest/imagery-elevation/world-imagery.htm" target="_blank" rel="noopener">衛星影像</a> © Esri, Maxar, Earthstar Geographics, GIS User Community'});
const waypointPicker=createWaypointPicker({map,group:fixes,onPopup:(node,p)=>appendPointTools(node,p.name,p.position,true),onLocate:p=>toggleLocate({key:'waypoint:'+p.id,name:p.name,points:[p.position],panel:'waypoints-panel'}),onReveal:p=>revealWorkspaceItem('waypoint:'+p.id),isLocated:p=>locatedTarget?.key==='waypoint:'+p.id,onDistance:(line,a,b)=>{state.settings.distanceLabels||={};const key=[a.id,b.id].sort().join("|");const record=state.settings.distanceLabels[key]||={points:[a.position,b.position]};enableDistanceDrag(line,record)},getSettings:()=>state.settings,formatPair:pair,onChange:()=>{save();renderInstruments()},onPick:(p,name)=>{if(tool==='compass'){pickCompass(p);return true}if(tool!=='tape')return false;pickTape(p,name);return true},onCopy:(category,points)=>{if(!points.length)return toast('此類尚未選取航點');snapshot();const layer={id:uid(),name:category+' 航點副本',visible:true,objects:points.map(p=>({id:uid(),type:'point',name:p.name,description:p.station+'\n'+p.frequency+'\n來源：'+p.source,points:[clone(p.position)],color:state.settings.color}))};state.layers.push(layer);state.activeLayerId=layer.id;save('已建立可修改的航點副本圖層');renderLayers();renderObjects();openPanel('layers-panel')}});
function toast(text){$('toast').textContent=text;
 if(/^已刪除圖層|^已還原版本/.test(text)){
 const button=document.createElement('button');button.textContent='復原';button.type='button';
 const prior=history.at(-1);button.onclick=()=>{if(prior&&history.at(-1)===prior)$('undo').click();else toast('請至操作紀錄選擇復原位置')};
 $('toast').append(button);
 }$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,5500);$('notice').textContent=text}
let saveRevision=0,lastProjectSave=null;

function save(message){for(const layer of state.layers){
 const previous=layerVersions.get(layer),step=history.at(-1);
 if(previous&&previous.step!==step&&step){
  const before=step.layers?.find(l=>l.id===layer.id);
  if(!before||before.name!==layer.name||before.color!==layer.color||before.objects.length!==layer.objects.length||(layer.id===state.activeLayerId&&JSON.stringify(before.objects)!==JSON.stringify(layer.objects)))layer.modifiedAt=Date.now();
 }
 layerVersions.set(layer,{step});
}if(location.search.includes('mps-offline-test=1'))return Promise.resolve(false);renderUndoHistory();try{const revision=++saveRevision;$('saved').textContent='儲存中…';return Promise.resolve().then(()=>revision===saveRevision?workspaceStorage.setItem(STORE,JSON.stringify(state)):true).then(ok=>{if(revision!==saveRevision)return ok;$('saved').textContent=ok?'已儲存':'儲存失敗';if(ok){lastProjectSave=new Date();scheduleGoogleSync();if(message)toast(message);}return ok;}).catch(()=>{$('saved').textContent='儲存失敗';toast('本機儲存失敗，請下載備份');return false});}catch{$('saved').textContent='儲存失敗';toast('本機儲存空間不足，請下載專案備份');return Promise.resolve(false)}}
function snapshot(hint){future=[];if($('redo'))$('redo').disabled=true;const before=clone(state);actionTimes.set(before,Date.now());if(typeof hint==='string')actionHints.set(before,hint);history.push(before);if(history.length>35)history.shift();$('undo').disabled=false}
function activeLayer(){return state.layers.find(l=>l.id===state.activeLayerId)||state.layers[0]}
function getObject(id=selected){for(const layer of state.layers){const object=layer.objects.find(o=>o.id===id);if(object)return{layer,object}}return null}
function formatCoordinate(v,lat){return state.settings.format==='decimal'?v.toFixed(precision('decimal',6))+(lat?'° 緯度':'° 經度'):dms(v,lat)}
function pair(p){return state.settings.format==='decimal'?`${p[0].toFixed(precision('decimal',6))}, ${p[1].toFixed(precision('decimal',6))}`:`${dms(p[0],true)}  ${dms(p[1],false)}`}
function vertexText(points){return points.map(p=>state.settings.format==='decimal'?`${p[0].toFixed(precision('decimal',6))}, ${p[1].toFixed(precision('decimal',6))}, ${p[2]||0}`:`${dms(p[0],true)}, ${dms(p[1],false)}, ${p[2]||0}`).join('\n')}
function formatDistance(m){return (m/factor(state.settings.unit)).toFixed(precision(state.settings.unit,3))+' '+state.settings.unit.toUpperCase()}
let cursorPaintFrame=0;function queueCursorPaint(){if(cursorPaintFrame)return;cursorPaintFrame=requestAnimationFrame(()=>{cursorPaintFrame=0;if(cursorReady)paintCursorHeight()})}function updateCursor(){$('position').textContent=pair(lastCursor);if(cursorReady)queueCursorPaint()}
// Only top-level workspace sections fold automatically; nested controls stay independent.
$('workspace').addEventListener('toggle', event => {
  const section = event.target;
  if (!section.open || section.parentElement !== $('workspace')) return;
  for (const other of $('workspace').querySelectorAll(':scope > details[open]')) {
    if (other !== section && other.id !== 'editor-panel') other.open = false;
  }
}, true);
function openPanel(id){collapseWorkspace(false);const panel=$(id);panel.hidden=false;panel.open=true;for(let parent=panel.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;requestAnimationFrame(()=>panel.scrollIntoView({behavior:id==='editor-panel'?'instant':'smooth',block:id==='editor-panel'?'start':'nearest'}))}
function collapseWorkspace(collapsed){$('workspace-toggle').dataset.caption=collapsed?'展開工作空間':'收合工作空間';document.body.classList.toggle('collapsed',collapsed);$('workspace').inert=collapsed;$('workspace-toggle').setAttribute('aria-expanded',String(!collapsed));$('workspace-toggle').setAttribute('aria-label',collapsed?'展開工作空間':'收合工作空間');map.invalidateSize({pan:false});try{workspaceStorage.setItem('map-sidebar-collapsed',String(collapsed))}catch{}}
$('workspace-toggle').onclick=()=>collapseWorkspace(!document.body.classList.contains('collapsed'));
function makeCoordinateRow(name,p,action){const button=document.createElement('button');button.className='coordinate-row';const title=document.createElement('b');title.textContent=name;const coordinates=document.createElement('span');coordinates.textContent=pair(p);const altitude=document.createElement('small');bindTerrainHeight(altitude,p);button.append(title,coordinates,altitude);button.onclick=()=>{map.setView(p,Math.max(map.getZoom(),8));lastCursor=p;updateCursor();if(action)action()};return button}
const lazyCoordinateTables=new WeakMap();function makePointsTable(points,name,action){const table=document.createElement('div');table.className='points-table';table.dataset.lazyCoordinates='true';let loaded=false;const load=()=>{if(loaded)return;loaded=true;points.forEach((p,i)=>table.append(makeCoordinateRow(typeof name==='function'?name(i):name,p,action)))};lazyCoordinateTables.set(table,load);requestAnimationFrame(()=>loadVisibleTables(table));return table}function loadVisibleTables(root){for(const table of root.matches?.('.points-table')?[root]:root.querySelectorAll('.points-table')){let visible=true;for(let n=table.parentElement;n;n=n.parentElement){if(n.tagName==='DETAILS'&&!n.open){visible=false;break}if(n.hidden){visible=false;break}}if(visible)lazyCoordinateTables.get(table)?.()}}document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.open)requestAnimationFrame(()=>loadVisibleTables(e.target))},true);
function refreshLayerSelectors(){
 const active=activeLayer(),picker=$('active-layer'),destination=$('object-layer');
 picker.replaceChildren();destination.replaceChildren();
 const groups=new Map();
 for(const layer of state.layers){
  const option=new Option(layer.name,layer.id);
  destination.append(option.cloneNode(true));
  let parent=picker;
  if(layer.uiGroup){
   if(!groups.has(layer.uiGroup)){
    const group=document.createElement('optgroup');
    group.label=layer.uiGroup;groups.set(layer.uiGroup,group);picker.append(group);
   }
   parent=groups.get(layer.uiGroup);
  }
  parent.append(option);
 }
 const mobilePicker=$('mobile-active-layer');
 mobilePicker.replaceChildren(...Array.from(picker.children,item=>item.cloneNode(true)));
 mobilePicker.value=active.id;
 mobilePicker.title=[active.uiGroup,active.name].filter(Boolean).join(' › ');
 picker.value=active.id;
 picker.title=active.name;
 const crumb=$('active-layer-group');
 crumb.textContent=active.uiGroup||'';crumb.title=crumb.textContent;
 crumb.hidden=$('layer-group-separator').hidden=!active.uiGroup;
 destination.value=getObject()?.layer.id||active.id;
 $('layer-name').value=active.name;
 $('layer-count').textContent=state.layers.filter(layer=>layer.visible).length+'/'+state.layers.length;
}
const workspaceObjectLimits=new Map();
function renderLayers(){const layerList=$('layer-list'),openGroups=new Set([...layerList.querySelectorAll('.layer-ui-group[open]')].map(group=>group.dataset.groupName)),scrolls=new Map([...layerList.querySelectorAll('.layer-object-scroll,.layer-group-scroll')].map(node=>[node.dataset.scrollKey,node.scrollTop]));const openIds=new Set([...$('layer-list').querySelectorAll('details[open]')].map(x=>x.dataset.id));$('layer-list').replaceChildren();refreshLayerSelectors();for(const l of state.layers){const row=document.createElement('div');row.dataset.layerId=l.id;row.className='layer-entry'+(l.id===state.activeLayerId?' active':'');const show=document.createElement('input');show.type='checkbox';show.checked=l.visible;show.setAttribute('aria-label','顯示圖層 '+l.name);show.onchange=()=>{snapshot();l.visible=show.checked;if(!l.visible&&getObject()?.layer.id===l.id){selected=null;$('editor-panel').hidden=true;handles.clearLayers()}save();syncSpatialViewport();$('layer-count').textContent=state.layers.filter(layer=>layer.visible).length+'/'+state.layers.length};const active=document.createElement('input');active.type='radio';active.name='active-map-layer';active.checked=l.id===state.activeLayerId;active.setAttribute('aria-label','編輯圖層 '+l.name);active.onchange=()=>{state.activeLayerId=l.id;save();renderLayers()};const details=document.createElement('details');details.dataset.id=l.id;details.dataset.workspaceKey='layer:'+l.id;details.open=openIds.has(l.id);const summary=document.createElement('summary'),name=document.createElement('span'),count=document.createElement('small');name.className='layer-name';name.textContent=l.name;count.textContent=l.objects.length+' 物件';if(l.modifiedAt){const t=document.createElement('small');t.textContent='修改 '+new Date(l.modifiedAt).toLocaleString();details.append(t)}for(const control of [show,active])control.onclick=event=>event.stopPropagation();summary.append(show,active,name,count);details.prepend(summary);desk?.lockButton(l,details);details.append(layerStyle(l,()=>{renderObjects();save()},'split'),opacityControl('圖層 '+l.name,l.opacity??1,value=>{snapshot();l.opacity=value;renderObjects();save()}));const del=document.createElement('button');del.textContent='刪除圖層';del.className='danger';del.onclick=()=>deleteLayer(l.id);details.append(del,makeLocateButton({key:'layer:'+l.id,name:l.name,points:l.objects.flatMap(o=>o.points),panel:'layers-panel'}));if(!l.objects.length){const empty=document.createElement('p');empty.textContent='尚無標繪';details.append(empty)}const objectList=document.createElement('div');objectList.className='layer-object-scroll';objectList.dataset.scrollKey='layer:'+l.id;details.append(objectList);const loadObjects=()=>{if(objectList.dataset.loaded)return;objectList.dataset.loaded='1';const filtered=desk?.results(l)||l.objects;
 const end=Math.min(filtered.length,workspaceObjectLimits.get(l.id)||50),start=Math.floor(Math.max(0,end-1)/50)*50;
 const page=(title,limit)=>{const button=document.createElement('button');button.textContent=title;button.onclick=()=>{workspaceObjectLimits.set(l.id,limit);delete objectList.dataset.loaded;objectList.replaceChildren();loadObjects();objectList.scrollTop=0;if(desk?.mobile.matches)objectList.scrollIntoView({block:'start'})};objectList.append(button)};
 if(start)page('‹ 上一頁 · '+(start+1)+'–'+end+' / '+filtered.length,start);
 for(const o of filtered.slice(start,start+50)){const entry=document.createElement('details');entry.dataset.objectId=o.id;entry.dataset.workspaceKey='object:'+o.id;const label=document.createElement('summary');label.textContent=o.name;const desc=document.createElement('p');desc.textContent=isCompassArc(o)&&o.compassArc?curveTitle(o)+' · 半徑 '+formatDistance(o.compassArc.radiusM):o.description||({point:'標記',line:'線段',polygon:'區域'}[o.type]);const visibility=document.createElement('input');visibility.type='checkbox';visibility.checked=o.visible!==false;visibility.setAttribute('aria-label','顯示物件 '+o.name);visibility.onclick=e=>e.stopPropagation();visibility.onchange=()=>{snapshot();o.visible=visibility.checked;save();syncSpatialViewport()};label.prepend(visibility);desk?.entry(l,o,label);const editItem=document.createElement('button');editItem.textContent='修訂';editItem.onclick=()=>selectObject(o.id);if(!isCompassArc(o))entry.append(editItem);const coords=document.createElement('button');const updateCoords=()=>{coords.textContent=(o.showCoordinates?'隱藏':'顯示')+'各點經緯度'};updateCoords();coords.onclick=()=>{snapshot();o.showCoordinates=!o.showCoordinates;updateCoords();save();renderObjects()};entry.append(coords,objectColorControl(o),makeLocateButton({key:'object:'+o.id,name:o.name,points:o.points,panel:'layers-panel'}));entry.append(label,desc);if(isCompassArc(o)){const edit=document.createElement('button');edit.textContent='修訂'+curveTitle(o);edit.onclick=()=>selectObject(o.id);entry.append(edit)}else entry.append(makePointsTable(o.points,i=>objectVertexName(o,i),()=>selectObject(o.id)));if(o.boxVertices&&o.boxInputMode!=='ordered')entry.append(makePointsTable(o.boxVertices.map(v=>v.position),i=>o.boxVertices[i].name));objectList.append(entry)}if(start+50<filtered.length)page('下一頁 › '+(start+1)+'–'+(start+50)+' / '+filtered.length,start+100);objectList.scrollTop=scrolls.get(objectList.dataset.scrollKey)||0};details.addEventListener('toggle',()=>{if(details.open)loadObjects()});details.loadWorkspaceObjects=loadObjects;if(details.open)loadObjects();row.append(details);$('layer-list').append(row)}$('objects').hidden=true;applyLayerGroups(openGroups);for(const node of layerList.querySelectorAll('.layer-object-scroll,.layer-group-scroll'))node.scrollTop=scrolls.get(node.dataset.scrollKey)||0;desk?.refresh();if(layoutEditing)decorateLayout()}
// Keep a single editable shape. points is the compatible rendering/KML geometry.
function curveKind(o){
 if(o?.type==='line'&&(o.compassArc||o.compassDrawing===true||/^圓規圓弧/.test(o.name)))return 'arc';
 if(o?.type!=='polygon')return '';
 if(o.compassArc?.kind)return o.compassArc.kind;
 const p=o.points,sector=p.length===122&&/^方位 .*°T → .*°T/.test(o.description);
 if(!sector&&!(p.length===120&&o.description==='距離環'))return '';
 const center=sector?p[0]:destination(p[0],bearing(p[0],p[60]),distance(p[0],p[60])/2);
 const radiusM=distance(center,p[sector?1:0]);
 if(!radiusM||p.some((v,i)=>(!sector||i)&&Math.abs(distance(center,v)-radiusM)>Math.max(1,radiusM*.0001)))return '';
 const kind=sector?'sector':'ring';
 o.compassArc={kind,center:[...center],radiusM};
 return kind;
}
function isCompassArc(o){return !!curveKind(o)}
function curveTitle(o){return ({ring:'距離環',sector:'扇形',arc:'圓弧'})[curveKind(o)]}
function curveGeometry(c){
 const count=c.kind==='ring'?120:Math.max(1,Math.ceil(Math.abs(c.sweep)/2));
 const pts=Array.from({length:count+(c.kind==='ring'?0:1)},(_,i)=>destination(c.center,c.start+c.sweep*i/count,c.radiusM));
 if(c.kind==='sector')pts.unshift([...c.center]);
 return pts;
}
function curveEditor(o){
 const kind=curveKind(o),c=o.compassArc;
 if(!c?.center)return;
 const root=document.createElement('div'),editor=createBoxPointEditor(root);
 editor.setDecimal(state.settings.format==='decimal');
 editor.add(c.center,'圓心');
 root.querySelector('button')?.remove();
 const legend=root.querySelector('legend');if(legend)legend.textContent='圓心';
 detailPointRoot.append(root);
 const unit=factor(state.settings.unit);
 const number=(title,value,id)=>{
  const label=document.createElement('label'),input=document.createElement('input');
  label.textContent=title;input.type='number';input.step='any';input.id=id;input.value=Number(value.toFixed(6));label.append(input);detailPointRoot.append(label);return input;
 };
 const radius=number('半徑（'+state.settings.unit.toUpperCase()+'）',c.radiusM/unit,'curve-radius');
 const norm=x=>(x%360+360)%360;
 const angles=o.points.slice(kind==='sector'?1:0).map(p=>norm(bearing(c.center,p)));
 let sweep=0;
 for(let i=1;i<angles.length;i++)sweep+=norm(angles[i]-angles[i-1]+180)-180;
 if(angles.length===2&&c.sweep!=null)sweep=c.sweep;
 if(Math.abs(sweep)>360)sweep=360*Math.sign(sweep);
 const start=kind==='ring'?null:number('起始方位（°T）',angles[0],'curve-start');
 const turn=start&&number('旋轉角度（°，正順時針、負逆時針）',sweep,'curve-sweep');

 let changed=false;root.addEventListener('input',()=>changed=true);
 detailPointRoot.readCurve=()=>{
  const center=changed?editor.read()[0].position:[...c.center];
  const radiusM=radius.value===radius.defaultValue?c.radiusM:radius.valueAsNumber*unit;
  const from=start?start.valueAsNumber:0,span=turn?turn.valueAsNumber:360;
  if(!(radiusM>0&&radiusM<=10000000))throw Error('半徑須大於 0 且不超過 10,000 公里');
  if(!(from>=0&&from<=360&&Math.abs(span)>0&&Math.abs(span)<=360))throw Error('起始方位須為 0–360°，旋轉角度不可為零或超過一圈');
  return {kind,center,radiusM,start:from,sweep:span};
 };
 radius.defaultValue=radius.value;
}
function cleanVertexSuffix(name){return typeof name==='string'?name.replace(/(?:\s*[·．・\-—_]\s*|\s*)頂點\s*[0-9０-９]+\s*$/u,'').trim():name;}
function cleanExistingVertexNames(){for(const layer of state.layers){layer.name=cleanVertexSuffix(layer.name)||'未命名圖層';for(const o of layer.objects){o.name=cleanVertexSuffix(o.name)||'未命名物件';for(const item of [...(o.pointProperties||[]),...(o.boxVertices||[])])if(item&&typeof item.name==='string')item.name=cleanVertexSuffix(item.name);if(Array.isArray(o.pointNames))o.pointNames=o.pointNames.map(cleanVertexSuffix);}}}
function objectVertexName(o,index){if(o.pointProperties?.[index]?.name)return o.pointProperties[index].name;if(o.boxInputMode==='ordered'&&o.boxVertices?.[index]?.name)return o.boxVertices[index].name;if(o.tapeMeasure){if(o.pointNames?.[index])return o.pointNames[index];const label=(o.description||'').split('\n')[index]?.replace(/^(起點|終點)：/,'');return label&&!/[°′″]/.test(label)?label:index===0?'起點':'終點'}return o.name}
function inspectVertex(id,index){const found=getObject(id);if(!found)return;const key=id+':'+index;inspected=key;const o=found.object,content=showPointPopup(objectVertexName(o,index),o.points[index]),desc=document.createElement('p');desc.textContent=(o.pointProperties?.[index]?.description||o.name)+' · '+({normal:'一般',route:'航路',flight:'飛行'}[o.pointProperties?.[index]?.kind||'normal']);const edit=document.createElement('button');edit.textContent='編輯此圖形';edit.onclick=()=>{map.closePopup();selectObject(id)};content.append(desc,edit);L.popup().setLatLng(o.points[index]).setContent(content).openOn(map)}
function bindUserPoint(marker,o,index){const el=marker.getElement();if(el){el.setAttribute('role','button');el.setAttribute('aria-label',o.type==='point'?o.name:objectVertexName(o,index));el.setAttribute('data-object-id',o.id);el.setAttribute('data-vertex-index',String(index))}marker.on('click',e=>{L.DomEvent.stopPropagation(e);if(tool==='compass')pickCompass(o.points[index]);else if(tool==='tape')pickTape(o.points[index],o.type==='point'?o.name:objectVertexName(o,index));else if(tool==='erase')eraseObject(o.id);else if(tool==='pan'){if(o.type==='point')inspectObject(o.id);else inspectVertex(o.id,index)}});marker.on('dblclick',e=>{L.DomEvent.stopPropagation(e);clearTimeout(clickTimer);if(tool==='pan')selectObject(o.id)})}
let userSpatialIndex=null,spatialRevision=0;
const spatialObjectGroups=new Map();
function renderSpatialObject(layer,o,target=draw,owner=map,fullDetail=false){
 const displayPoints=o.id===selected?o.points:simplifyDisplay(o.points,owner.getZoom(),{polygon:o.type==='polygon',full:fullDetail});
 const alpha=(layer.opacity??1)*(o.opacity??1),style={pane:o.type==='point'?'userPointPane':'userPane',interactive:o.type==='point'||isCompassArc(o)||o.compassDrawing===true||/^圓規(?:圓弧|標點)/.test(o.name),color:o.type==='point'?(resolvePointColor(o,layer,0)):resolveObjectColor(o,layer),opacity:alpha,...lineStyleOptions(o.lineStyle||layer.lineStyle||'solid'),weight:o.id===selected?4:2,fillColor:o.type==='point'?(resolvePointColor(o,layer,0)):resolveObjectColor(o,layer),fillOpacity:(o.type==='point'?.9:.1)*alpha,bubblingMouseEvents:false};const geometry=o.type==='point'?L.circleMarker(o.points[0],{...style,radius:7*pointSize('圖層 '+layer.name)*(o.pointScale??1),className:'user-point'}):o.type==='polygon'?L.polygon(displayPoints,{...style,className:isCompassArc(o)?'curve-outline':'noninteractive-region'}):L.polyline(displayPoints,style);geometry.addTo(target);
 if(o.type==='point'&&Object.hasOwn(icons,o.symbol)){
  geometry.setRadius(12*pointSize('圖層 '+layer.name)*(o.pointScale??1));
  geometry.setStyle({fillOpacity:alpha});
  const glyph=L.marker(o.points[0],{pane:'userPointPane',opacity:alpha,interactive:false,icon:L.divIcon({className:'mission-glyph',iconSize:[24,24],html:symbolSVG(o.symbol)})}).addTo(target);
  geometry.on('move',e=>glyph.setLatLng(e.latlng));
 }
 geometry.options.mpsWorkspaceKey='object:'+o.id;if(o.type!=='point'&&(isCompassArc(o)||o.compassDrawing===true||/^圓規(?:圓弧|標點)/.test(o.name))){geometry.on('click',e=>{L.DomEvent.stopPropagation(e);clearTimeout(clickTimer);if(tool==='pan')clickTimer=setTimeout(()=>inspectObject(o.id),220)});geometry.on('dblclick',e=>{L.DomEvent.stopPropagation(e);clearTimeout(clickTimer);if(tool==='pan'){map.closePopup();selectObject(o.id)}})}if(o.type==='polygon'){if(nameVisible(layer,'areaNames'))addAreaName(target,o.points,o.name,alpha,'area:'+o.id)}else geometry.bindTooltip(o.measureDistance?formatDistance(o.points.reduce((n,p,i)=>i?n+distance(o.points[i-1],p):n,0)):(o.type==='point'?(o.pointProperties?.[0]?.name||o.name):o.name),{permanent:o.measureDistance===true||nameVisible(layer,'pointNames'),className:o.measureDistance?'mps-label-distance':'',opacity:alpha,mpsStableKey:'object:'+o.id+':name'});if(o.type==='point')bindUserPoint(geometry,o,0);else{const element=geometry.getElement();if(element){element.style.pointerEvents=o.type==='polygon'&&!isCompassArc(o)?'none':'stroke';element.setAttribute('data-geometry-id',o.id);element.setAttribute('aria-label',o.name);element.setAttribute('aria-hidden','true')}const indices=isCompassArc(o)?[]:(!fullDetail&&owner.getZoom()<9&&o.id!==selected)?[0,o.points.length-1]:(o.type==='polygon'||o.tapeMeasure)?o.points.map((_,i)=>i):[0,o.points.length-1];for(const index of indices){if(!fullDetail&&!owner.getBounds().pad(.2).contains(o.points[index]))continue;const point=L.circleMarker(o.points[index],{pane:'userPointPane',radius:5*pointSize('圖層 '+layer.name)*(o.pointScale??1),weight:1.5,color:resolvePointColor(o,layer,index),fillColor:resolvePointColor(o,layer,index),fillOpacity:alpha,opacity:alpha,bubblingMouseEvents:false,className:'user-vertex-point'}).bindTooltip(objectVertexName(o,index),{permanent:nameVisible(layer,'pointNames'),opacity:alpha,mpsStableKey:'object:'+o.id+':vertex:'+index}).addTo(target);bindUserPoint(point,o,index)}}if(o.showCoordinates)o.points.forEach((p,i)=>{if(!fullDetail&&!owner.getBounds().pad(.2).contains(p))return;L.tooltip({permanent:true,interactive:false,direction:'right',opacity:alpha,className:'object-coordinate-label',mpsCoordinateObjectId:o.id,mpsPointIndex:i}).setLatLng(p).setContent(document.createTextNode(state.settings.format==='decimal'?p[0].toFixed(precision('decimal',6))+'\n'+p[1].toFixed(precision('decimal',6)):dms(p[0],true)+'\n'+dms(p[1],false))).addTo(target);});if(o.measureDistance){enableDistanceDrag(geometry,o);const el=geometry.getTooltip()?.getElement?.();if(el){el.classList.add('mps-label-distance');el.hidden=o.distanceLabelHidden===true;}}
 addSpatialRadius(target,layer,o);
 if(o.type==='point') addPointRadius(target,layer,o,geometry);
 const marks=L.layerGroup();marks.options={mpsSegmentObject:o.id};addSpatialMarks(marks,layer,o,owner);marks.addTo(target);
 if(owner===map)objectPaths.set(o.id,geometry);
 return geometry;
}
function renderObjects(){
 draw.clearLayers();handles.clearLayers();objectPaths.clear();spatialObjectGroups.clear();
 userSpatialIndex=new ObjectSpatialIndex(state.layers);
 syncSpatialViewport(true);renderInstruments();
}

function showHandles(object){handles.clearLayers();if(isCompassArc(object))return;object.points.forEach((p,index)=>{const marker=L.marker(p,{draggable:true,icon:L.divIcon({className:'vertex',iconSize:[12,12]}),bubblingMouseEvents:false}).addTo(handles);marker.options.mpsObjectId=object.id;marker.options.mpsPointIndex=index;marker.dragging.disable();const handle=marker.getElement();if(handle){handle.dataset.objectId=object.id;handle.dataset.vertexIndex=String(index);handle.dataset.vertexHandle='true'}marker.on('click',e=>{L.DomEvent.stopPropagation(e);if(tool==='pan'){if(object.type==='point')inspectObject(object.id);else inspectVertex(object.id,index)}});marker.on('dblclick',e=>{L.DomEvent.stopPropagation(e);if(tool==='pan')selectObject(object.id)});marker.on('dragstart',snapshot);marker.on('drag',()=>{const ll=marker.getLatLng();object.points[index]=[ll.lat,standardLongitude(ll.lng),object.points[index][2]||0];if(object.distanceLocked&&object.points.length===2){const other=1-index;object.points[index]=destination(object.points[other],bearing(object.points[other],object.points[index]),object.lockedDistanceM,object.points[index][2]);marker.setLatLng(object.points[index])}if(object.boxInputMode==='ordered'&&object.boxVertices?.[index])object.boxVertices[index].position=[...object.points[index]];updateMOMGeometry();const geo=objectPaths.get(object.id);if(object.type==='point')geo?.setLatLng(object.points[0]);else geo?.setLatLngs(object.points);$('object-coords').value=vertexText(object.points)});marker.on('dragend',()=>{save();renderObjects();renderLayers();showHandles(object);loadDetailPoints(object)})})}
function selectObject(id){const found=getObject(id);if(!found||readOnly(found.layer))return;selected=id;state.activeLayerId=found.layer.id;if(!found.layer.visible)found.layer.visible=true;renderObjects();renderLayers();$('point-kind').value=found.object.pointKind||'normal';$('point-from').value=found.object.fromPoint||'';$('point-before').value=found.object.beforeNM??'';$('objname').value=found.object.name;$('objdescription').value=found.object.description||'';$('object-layer').value=found.layer.id;$('object-color').value=found.object.type==='point'?resolvePointColor(found.object,found.layer,0):resolveObjectColor(found.object,found.layer);$('object-color').dataset.initialColor=$('object-color').value;delete $('object-color').dataset.editOrder;$('object-coords').value=vertexText(found.object.points);loadDetailPoints(found.object);$('object-to-box').hidden=found.object.type!=='polygon'||isCompassArc(found.object);$('editor-feedback').textContent='';if(tool==='pan')showHandles(found.object);openPanel('editor-panel');save();desk?.editing()}
function addObject(type,points,name,description=''){if(readOnly(activeLayer()))return null;snapshot();const layer=activeLayer();layer.visible=true;const o={id:uid(),type,points:points.map(p=>[p[0],standardLongitude(p[1]),p[2]||0]),name:name||({point:'標記 ',line:'線段 ',polygon:'區域 '}[type])+(layer.objects.length+1),description,color:state.settings.color};layer.objects.push(o);selected=o.id;save();renderObjects();renderLayers();if(tool==='pan')selectObject(o.id);return o}
$('apply-object').onclick=()=>{const found=getObject();if(!found)return;try{
 const vertices=readDetailPoints(),points=vertices.map(v=>v.position),original=found.object,targetId=$('object-layer').value;if(points.length<(original.type==='polygon'?3:original.type==='point'?1:2)||original.type==='point'&&points.length!==1)throw Error('座標點數不正確');if(!state.layers.some(l=>l.id===targetId))throw Error('圖層不存在');
 const next=clone(state),source=next.layers.find(l=>l.id===found.layer.id),o=source.objects.find(x=>x.id===original.id),target=next.layers.find(l=>l.id===targetId),hasMOM=vertices.some(v=>v.properties.mom);
 if(o.distanceLocked&&o.lockedDistanceM>0&&points.length===2&&!hasMOM)points[1]=destination(points[0],bearing(points[0],points[1]),o.lockedDistanceM,points[1][2]);
 o.symbol=symbolField.lastChild.value;o.pointKind=$('point-kind').value;o.name=$('objname').value.trim()||'未命名';o.description=$('objdescription').value;o.points=points;o.pointProperties=vertices.map(v=>clone(v.properties));
 if(isCompassArc(o)&&detailPointRoot.readCurve){
   const c=detailPointRoot.readCurve();
   if((c.kind==='ring'||c.kind==='sector')&&o.name.endsWith(' · '+formatDistance(o.compassArc.radiusM)))o.name=o.name.slice(0,o.name.lastIndexOf(' · '))+' · '+formatDistance(c.radiusM);
   if(c.kind==='sector'&&/^方位 .*°T → .*°T/.test(o.description))o.description='方位 '+c.start+'°T → '+Number(((c.start+c.sweep+360)%360).toFixed(6))+'°T';
   o.compassArc=c;o.points=curveGeometry(c);delete o.pointProperties;
  }
  if(o.type==='point'&&$('object-point-radius')){
   const raw=$('object-point-radius').value.trim();
   const previous=$('object-point-radius').dataset.initial;
   const metres=raw===previous?o.pointRadiusM:Number(raw)*factor(state.settings.unit);
   if(raw&&(!Number.isFinite(metres)||metres<=0||metres>10000000))throw Error('半徑須大於 0，並且不超過 10,000 公里');
   if(raw)o.pointRadiusM=metres;else delete o.pointRadiusM;
   o.pointRadiusVisible=$('object-point-radius-visible')?.checked!==false;
 }
 if(o.type==='point'&&$('object-point-rings')){
  o.pointRings=[...$('object-point-rings').querySelectorAll('input[type=number]')].map((input,index)=>{
   if(!input.value)return null;
   const metres=input.value===input.dataset.initial?Number(input.dataset.metres):input.valueAsNumber*factor(state.settings.unit);
   if(!(metres>0&&metres<=10000000))throw Error('距離圈半徑須大於 0 且不超過 10,000 公里');
   return {metres,visible:$('object-point-rings').querySelectorAll('.ring-fields input[type=checkbox]')[index].checked};
  });
 }
 if($('object-line-style')&&(o.type!=='point'||o.pointRadiusM||o.pointRings?.length))o.lineStyle=$('object-line-style').value;
 if(o.compassArc&&$('object-show-radius'))o.showRadius=$('object-show-radius').checked;
 if(o.compassArc&&$('object-show-radius-length'))o.showRadiusLength=$('object-show-radius-length').checked;
 if(o.boxInputMode==='ordered')o.boxVertices=points.map((position,i)=>({name:o.boxVertices?.[i]?.name||'點 '+(i+1),position:[...position]}));
 const objectColorChanged=$('object-color').value!==$('object-color').dataset.initialColor||!!$('object-color').dataset.editOrder;if(objectColorChanged){o.colorOverride=true;o.color=$('object-color').value}
 if(target!==source){source.objects=source.objects.filter(x=>x.id!==o.id);target.objects.push(o);target.visible=true;next.activeLayerId=target.id}
 const momResult=applyPointMOMs(next),colorEdits=vertices.flatMap((v,index)=>v.colorChanged?[{position:o.points[index],color:v.properties.color,order:v.colorChangeOrder}]:[]);if(o.type==='point'&&objectColorChanged)colorEdits.push({position:o.points[0],color:o.color,order:Number($('object-color').dataset.editOrder)||0});colorEdits.sort((a,b)=>a.order-b.order);const synced=synchronizeCoordinateColors(next,colorEdits);
 if(readOnly(found.layer)||readOnly(target))return;snapshot();state=next;save();selectObject(o.id);desk?.restored();$('editor-feedback').textContent='已儲存詳細資料'+(synced?'；同座標同步 '+synced+' 點':'')+(momResult.followed?'；MOM 跟隨 '+momResult.followed+' 點':'');$('editor-panel').open=false;
}catch(e){$('editor-feedback').textContent=e.message}};
$('delete-object').onclick=()=>{const found=getObject();if(!found||readOnly(found.layer))return;snapshot();found.layer.objects=found.layer.objects.filter(o=>o.id!==selected);selected=null;$('editor-panel').hidden=true;save();renderObjects();renderLayers()};
$('object-to-box').onclick=()=>{const found=getObject();if(found)openBox(found.object.boxVertices?.map(v=>v.position)||found.object.points,found.object.name,found.object.boxVertices?.map(v=>v.name))};
function showEditingLayer(){
 const list=$('layer-list'),panel=$('layers-panel');
 const row=[...list.querySelectorAll('.layer-entry')].find(item=>item.dataset.layerId===state.activeLayerId);
 if(!row)return;
 collapseWorkspace(false);
 for(let ancestor=panel;ancestor;ancestor=ancestor.parentElement){
  if(ancestor.tagName==='DETAILS')ancestor.open=true;
 }
 const group=row.closest('.layer-ui-group'),details=row.querySelector(':scope > details');
 for(const item of list.querySelectorAll('.layer-ui-group,.layer-entry > details')){
  item.open=item===group||item===details;
 }
 if(desk?.mobile.matches)desk.enter(state.activeLayerId);
 else requestAnimationFrame(()=>row.scrollIntoView({block:'nearest'}));
}
for(const id of ['active-layer','mobile-active-layer']){
 const picker=$(id);
 picker.onchange=()=>{
  state.activeLayerId=picker.value;save();if(desk){desk.switchLayer()}else{renderLayers();showEditingLayer()}
 };
 picker.addEventListener('click',()=>{if(picker.id==='mobile-active-layer')showEditingLayer()});
}
$('new-layer').onclick=()=>{snapshot();const layer={id:uid(),name:'標繪圖層 '+(state.layers.length+1),visible:true,objects:[]};state.layers.push(layer);state.activeLayerId=layer.id;desk?.resetFilter();save('已建立新圖層');renderLayers();if(desk?.mobile.matches)showEditingLayer();else if(!navigator.maxTouchPoints){$('layer-name').focus();$('layer-name').select()}};
$('duplicate-layer').onclick=()=>{snapshot();const layer=duplicateLayer(activeLayer(),uid(),uid);state.layers.push(layer);state.activeLayerId=layer.id;save('已建立獨立圖層副本');renderObjects();renderLayers()};
$('save-layer').onclick=()=>{if(readOnly(activeLayer()))return;const name=$('layer-name').value.trim();if(!name)return toast('請輸入圖層名稱');snapshot();activeLayer().name=name;save('圖層已儲存於此裝置');renderLayers()};
$('zoom-layer').onclick=()=>{const layer=activeLayer();toggleLocate({key:'layer:'+layer.id,name:layer.name,points:layer.objects.flatMap(o=>o.points),geometries:layer.objects.map(o=>({type:o.type,points:o.points}))})};
const hints={tape:'依序點選兩個位置或既有標記，建立直線並標示距離。',pan:'點選標記修訂；雙擊地圖可輸入區域座標。',point:'點選地圖放置標記；可與尺規同時使用。',line:'點選各頂點，再按上方 ✓ 完成線段。',polygon:'點選至少三個頂點，再按上方 ✓ 完成區域。',free:'按住地圖拖曳繪圖；尺規拖曳列之外可穿透繪畫。',erase:'點選自己的標記、線段或區域清除；可按復原還原。'};
function setTool(next){if(['point','polygon','free','line','compass','tape'].includes(next)&&readOnly(activeLayer()))return;document.body.classList.toggle('plotting-map',['point','line','polygon'].includes(next));clearDetour();journeyDraft=false;$('review-journey')?.classList.remove('active');if(extensionSession)endExtension();tapeStart=null;tool=next;riverController?.syncTool(next);map.getContainer().classList.toggle('erase-mode',next==='erase');document.body.classList.toggle('free-mode',next==='free');draftPoints=[];draft.clearLayers();handles.clearLayers();document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('active',b.dataset.tool===next));$('finish').hidden=!['line','polygon'].includes(next);$('hint').textContent=hints[next];$('drawing-status').textContent=({tape:'鐵捲尺',pan:'平移／選取',point:'標記',line:'線段',polygon:'區域',free:'自由繪圖',erase:'橡皮擦'}[next]);map.dragging[next==='free'?'disable':'enable']();syncPointerInspection(next);map.getContainer().style.cursor=next==='pan'?'grab':'crosshair';if(next==='pan'&&getObject())showHandles(getObject().object);updateOperationGuide()}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
function redrawDraft(){if(journeyDraft&&draftPoints.length>=2){state.settings.pendingRoute=clone(draftPoints);save()}draft.clearLayers();if(draftPoints.length)L.polyline(draftPoints,{color:state.settings.color,weight:2,dashArray:'5 5',interactive:false}).addTo(draft);draftPoints.forEach(p=>L.circleMarker(p,{radius:3,color:state.settings.color,interactive:false}).addTo(draft));const total=draftPoints.reduce((s,p,i)=>i?s+distance(draftPoints[i-1],p):0,0);$('drawing-status').textContent=draftPoints.length+' 點 · '+formatDistance(total);updateOperationGuide()}
function finishDrawing(){if(readOnly(activeLayer()))return;if(draftPoints.length<(tool==='polygon'?3:2))return toast('頂點數不足');if(journeyDraft){const points=[...draftPoints];setTool('pan');finishJourney(points);return;}addObject(tool==='polygon'?'polygon':'line',draftPoints);setTool('pan');toast('已儲存標繪')}
$('finish').onclick=finishDrawing;$('cancel').onclick=()=>{freePointer=null;setTool('pan');toast('已取消目前操作，尺規保持開啟')};
$('undo').onclick=()=>{if(tool==='tape'&&tapeStart){tapeStart=null;draft.clearLayers();toast('已取消鐵捲尺起點');return}if(draftPoints.length){draftPoints.pop();redrawDraft();return}closeMoveControls();let before,description;while(history.length){before=history.pop();description=actionDescription(before,state,actionHints.get(before));if(description)break}if(!description){renderUndoHistory();return toast('沒有可復原的變更')}const after=clone(state);actionHints.set(after,description);if(actionTimes.has(before))actionTimes.set(after,actionTimes.get(before));future.push(after);state=before;selected=null;inspected=null;map.closePopup();$('editor-panel').hidden=true;refreshUI();restorePreviewLabels();save();toast('已復原：'+description)};
map.on('click',e=>{if(tool==='compass'){pickCompass([e.latlng.lat,standardLongitude(e.latlng.lng),0]);return}if(tool==='tape'){pickTape([e.latlng.lat,standardLongitude(e.latlng.lng),0]);return}if(tool==='pan'||tool==='free'||tool==='erase')return;clearTimeout(clickTimer);clickTimer=setTimeout(()=>{const p=[e.latlng.lat,standardLongitude(e.latlng.lng),0];if(tool==='point'&&!readOnly(activeLayer()))addObject('point',[p]);else{draftPoints.push(p);redrawDraft()}},200)});
map.getContainer().addEventListener('click',event=>{
 if(!journeyDraft||event.target.closest?.('button,a,input,select,textarea,.leaflet-popup,.leaflet-control'))return;
 event.stopImmediatePropagation();
 const location=map.mouseEventToLatLng(event),point=planningPoint(location);
 if(!draftPoints.length||distance(draftPoints.at(-1),point)>.01){draftPoints.push(point);redrawDraft();}
},true);
map.on('dblclick',e=>{clearTimeout(clickTimer);if(tool==='pan')openBox([[e.latlng.lat,standardLongitude(e.latlng.lng),0]],'座標區域')});
const scheduleCursorMotion=frameTask(e=>{lastCursor=[e.latlng.lat,standardLongitude(e.latlng.lng)];updateCursor();if(tool==='tape'&&tapeStart)renderTapeDraft(e.latlng)});map.on('mousemove',scheduleCursorMotion);
const mapElement=map.getContainer();mapElement.addEventListener('pointerdown',e=>{if(tool!=='free'||e.target.closest('button,a,input,select')||e.button!==0)return;freePointer=e.pointerId;draftPoints=[];mapElement.setPointerCapture(e.pointerId);const bounds=mapElement.getBoundingClientRect(),p=map.containerPointToLatLng(snapDrawing([e.clientX-bounds.left,e.clientY-bounds.top]));draftPoints.push([p.lat,p.lng,0]);e.preventDefault()});
mapElement.addEventListener('pointermove',e=>{if(freePointer!==e.pointerId)return;const pixel=snapDrawing([e.clientX-mapElement.getBoundingClientRect().left,e.clientY-mapElement.getBoundingClientRect().top]);const p=map.containerPointToLatLng(pixel);draftPoints.push([p.lat,p.lng,0]);redrawDraft()});
mapElement.addEventListener('pointerup',e=>{if(freePointer!==e.pointerId)return;freePointer=null;if(draftPoints.length>1&&!readOnly(activeLayer()))addObject('line',draftPoints,'自由繪圖 '+(activeLayer().objects.length+1));draftPoints=[];draft.clearLayers()});mapElement.addEventListener('pointercancel',()=>{freePointer=null;draftPoints=[];draft.clearLayers()});

function openBox(points,name,names=[]){boxEditor.load(points,names);$('box-name').value=name||'座標區域';$('box-feedback').textContent='';openPanel('box-panel');$('box-point-rows').querySelector('input').focus()}
$('create-box').onclick=()=>{try{const inputs=boxEditor.read({skipEmpty:true});if(inputs.length<2)throw Error('至少輸入兩個不同座標點');if(inputs.length===2&&inputs[0].position[0]===inputs[1].position[0]&&inputs[0].position[1]===inputs[1].position[1])throw Error('兩個座標點不可重複');const vertices=inputs.length===2?inputs:outerVertices(inputs),points=vertices.map(v=>[...v.position]),name=$('box-name').value.trim()||'座標區域';if(readOnly(activeLayer()))return;const o=addObject(points.length===2?'line':'polygon',points,name);o.boxInputMode='ordered';o.boxVertices=vertices.slice(0,points.length).map((v,i)=>({name:v.name,position:[...points[i]]}));o.description='';setTool('pan');selected=null;inspected=null;$('editor-panel').hidden=true;handles.clearLayers();renderObjects();renderLayers();save('已建立座標圖形，欄位已清空');map.fitBounds(L.latLngBounds(points),{padding:[40,40]});boxEditor.clear();$('box-name').value='';$('box-feedback').textContent='已依輸入座標建立 '+name+'，請輸入下一個區域';openPanel('box-panel');$('box-point-rows').querySelector('input').focus()}catch(e){$('box-feedback').textContent=e.message}};
function renderTapeDraft(cursor){draft.clearLayers();if(!tapeStart)return;L.circleMarker(tapeStart.point,{radius:5,color:state.settings.color,fillOpacity:.8,interactive:false}).addTo(draft);if(cursor){const p=[cursor.lat,cursor.lng,0];L.polyline([tapeStart.point,p],{color:state.settings.color,weight:2,dashArray:'5 4',interactive:false}).bindTooltip(formatDistance(distance(tapeStart.point,p)),{permanent:true,direction:'center',className:'mps-label-distance'}).addTo(draft)}$('drawing-status').textContent='鐵捲尺：請選第二點';updateOperationGuide()}
function pickTape(point,name=''){if(readOnly(activeLayer()))return;const p=[point[0],standardLongitude(point[1]),point[2]||0];if(!tapeStart){tapeStart={point:p,name};renderTapeDraft();toast('鐵捲尺：已選起點，請點選第二點');return}if(distance(tapeStart.point,p)<.01)return toast('請選取與起點不同的第二點');const start=tapeStart,number=state.layers.flatMap(l=>l.objects).filter(o=>o.tapeMeasure).length+1,o=addObject('line',[start.point,p],'鐵捲尺 '+number,'起點：'+(start.name||pair(start.point))+'\n終點：'+(name||pair(p)));o.measureDistance=true;o.tapeMeasure=true;o.pointNames=[start.name||'起點',name||'終點'];tapeStart=null;draft.clearLayers();draftPoints=[];renderObjects();renderLayers();save('已建立測距直線：'+formatDistance(distance(start.point,p)));$('drawing-status').textContent='鐵捲尺：請選第一點';updateOperationGuide()}

function coordinateAction(mark){try{const p=[...pointEditor.read()[0].position];setTool('pan');map.setView(p,9);lastCursor=p;updateCursor();if(mark){if(readOnly(activeLayer()))return;selectObject(addObject('point',[p],pointEditor.read()[0].name).id);pointEditor.clear();$('point-name').value=''}else L.circleMarker(p,{radius:9,color:state.settings.color,fillOpacity:.2,interactive:false}).addTo(draft);$('coordinate-feedback').textContent=(mark?'已新增：':'已定位：')+pair(p)}catch(e){$('coordinate-feedback').textContent=e.message}};
$('coordinate-form').onsubmit=e=>{e.preventDefault();coordinateAction(true)};$('locate-coordinate').onclick=()=>coordinateAction(false);
function showPointPopup(name,p,source){const node=document.createElement('div'),title=document.createElement('b'),coords=document.createElement('p');title.textContent=name;coords.textContent=pair(p);node.append(title,coords);solarPanel(node,p);const height=document.createElement('p');bindTerrainHeight(height,p);node.append(height);if(source){const a=document.createElement('a');a.textContent='資料來源 ↗';a.href=source;a.target='_blank';a.rel='noopener';node.append(a)}return node}
function selectedRouteNames(){return new Set(state.settings.selectedRoutes===null?routes.map(r=>r.name):state.settings.selectedRoutes)}
function renderRoutes(){routeLines.clearLayers();fixes.clearLayers();routePaths.clear();const selectedNames=selectedRouteNames();for(const r of routes){if(!selectedNames.has(r.name))continue;const points=r.points.map(p=>[p.lat,p.lng,0]);if(state.settings.routes){const routeStyle=state.settings.routeStyles?.[r.name]||{};const line=L.polyline(points,{pane:'routePane',interactive:false,color:r.name.includes('TRANSITION')?'#7ba6cf':'#6ed7bd',weight:1.7,opacity:.7,bubblingMouseEvents:false}).bindPopup(showPointPopup(r.name,points[0],r.source)).addTo(routeLines);line.on('dblclick',()=>{openPanel('routes-panel');const row=[...$('route-list').children].find(x=>x.dataset.name===r.name);if(row){row.querySelector('details').open=true;row.scrollIntoView({block:'nearest'})}});routePaths.set(r.name,line);line.setStyle({color:routeStyle.color||state.settings.routeColor||'#6ed7bd',opacity:routeStyle.opacity??state.settings.routeOpacity??1});if(routeStyle.names)line.bindTooltip(r.name,{permanent:true})}}$('route-count').textContent=selectedNames.size+'/'+routes.length;$('route-selection').textContent=`已選 ${selectedNames.size} / ${routes.length} 條航路`;waypointPicker.renderMap();applyRouteOpacity()}
function renderRouteList(){const opened=new Set([...$('route-list').querySelectorAll('details[open]')].map(d=>d.dataset.name)),query=$('route-search').value.trim().toUpperCase(),chosen=selectedRouteNames();$('route-list').replaceChildren();for(const r of routes){if(query&&!r.name.includes(query)&&!r.points.some(p=>p.name.includes(query)))continue;const row=document.createElement('div');row.className='route-entry';row.dataset.name=r.name;row.dataset.workspaceKey='route:'+r.name;const input=document.createElement('input');input.type='checkbox';input.checked=chosen.has(r.name);input.setAttribute('aria-label','顯示航路 '+r.name);input.onchange=()=>{const names=selectedRouteNames();if(input.checked)names.add(r.name);else names.delete(r.name);state.settings.selectedRoutes=[...names];save();renderRoutes()};const details=document.createElement('details');details.dataset.name=r.name;details.open=opened.has(r.name);const summary=document.createElement('summary');summary.textContent=r.name;const count=document.createElement('span');count.textContent=r.points.length+' 點';summary.append(count);details.append(summary,makePointsTable(r.points.map(p=>[p.lat,p.lng,0]),i=>r.points[i].name));const locate=makeLocateButton({key:'route:'+r.name,name:r.name,points:r.points.map(p=>[p.lat,p.lng]),panel:'routes-panel'});const copy=document.createElement('button');copy.textContent='建立此航路可修改副本';copy.onclick=()=>{snapshot();const layer={id:uid(),name:r.name+' 副本',visible:true,objects:[{id:uid(),name:r.name,type:'line',points:r.points.map(p=>[p.lat,p.lng,0]),color:state.settings.color,description:'來源：'+r.source}]};state.layers.push(layer);state.activeLayerId=layer.id;save();renderLayers();renderObjects();openPanel('layers-panel')};state.settings.routeStyles||={};const prefs=state.settings.routeStyles[r.name]||={name:r.name,names:false,color:'#6ed7bd',opacity:1};details.append(layerStyle(prefs,()=>{renderRoutes();save()}),opacityControl(r.name,prefs.opacity,v=>{prefs.opacity=v;renderRoutes();save()}),locate,copy);row.append(input,details);$('route-list').append(row)}}
$('route-search').oninput=renderRouteList;for(const id of ['routes-all','routes-none'])$(id).onclick=()=>{state.settings.selectedRoutes=id==='routes-all'?null:[];save();renderRoutes();renderRouteList()};for(const [id,key] of [['show-routes','routes'],['show-fixes','fixes']])$(id).onchange=()=>{state.settings[key]=$(id).checked;save();renderRoutes()};
function renderReferences(){referenceGroup.clearLayers();referencePaths.clear();$('reference-list').replaceChildren();for(const ref of references){const entry=document.createElement('div');entry.className='reference-entry';entry.dataset.workspaceKey='reference:'+ref.id;const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=state.settings.referenceVisibility?.[ref.id]!==false;input.setAttribute('aria-label','顯示 '+ref.name);label.append(input,document.createTextNode(ref.name));const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='各頂點經緯度與來源';const note=document.createElement('p');note.className='reference-note';note.textContent=ref.note+' 資料日期：'+ref.date;const link=document.createElement('a');link.href=ref.source;link.textContent=ref.sourceLabel+' ↗';link.target='_blank';link.rel='noopener';details.append(summary,note,makePointsTable(ref.points,ref.pointNames?i=>ref.pointNames[i]:ref.name),link);if(ref.additionalSource){const a=document.createElement('a');a.href=ref.additionalSource;a.textContent=ref.id==='strait-median'?'立法院公開議事錄佐證 ↗':'官方基點座標表 ↗';a.target='_blank';a.rel='noopener';details.append(document.createElement('br'),a)}const copy=document.createElement('button');copy.textContent='建立可修改副本';copy.onclick=()=>{snapshot();const layer={id:uid(),name:ref.name+' 副本',visible:true,objects:[{id:uid(),name:ref.name,type:ref.type,points:clone(ref.pathPoints||ref.points),color:ref.color,description:ref.note+'\n來源：'+ref.source}]};state.layers.push(layer);state.activeLayerId=layer.id;save('已建立獨立參考圖層副本，原始參考資料不變');renderObjects();renderLayers();openPanel('layers-panel')};details.append(document.createElement('br'),copy,makeLocateButton({key:'reference:'+ref.id,name:ref.name,points:ref.pathPoints||ref.points,panel:'reference-panel'}));entry.append(label,opacityControl(ref.name,state.settings.referenceOpacity?.[ref.id]??1,value=>{state.settings.referenceOpacity||={};state.settings.referenceOpacity[ref.id]=value;applyReferenceOpacity();save()}),details);$('reference-list').append(entry);const drawRef=()=>{if(!input.checked)return;const options={pane:'referencePane',interactive:false,referenceId:ref.id,color:ref.color,weight:2,dashArray:'8 6',fillOpacity:.025,bubblingMouseEvents:false};const line=(ref.type==='polygon'?L.polygon(ref.pathPoints||ref.points,options):L.polyline(ref.pathPoints||ref.points,options)).addTo(referenceGroup).bindTooltip(ref.name);referencePaths.set(ref.id,line);ref.points.forEach((p,i)=>L.circleMarker(p,{pane:'referencePointPane',className:'reference-pin',referenceId:ref.id,radius:5*pointSize(ref.name),color:ref.color,fillOpacity:1,bubblingMouseEvents:false}).addTo(referenceGroup).bindPopup(showPointPopup(ref.pointNames?.[i]||ref.name,p,ref.source)).on('click',e=>{if(tool==='tape'){L.DomEvent.stopPropagation(e);map.closePopup();pickTape(p,ref.pointNames?.[i]||ref.name)}}).on('dblclick',e=>{L.DomEvent.stopPropagation(e);if(tool==='pan')revealWorkspaceItem('reference:'+ref.id)}))};input.onchange=()=>{state.settings.referenceVisibility||={};state.settings.referenceVisibility[ref.id]=input.checked;save();renderReferences()};drawRef()}applyReferenceOpacity();updateOpacityInputs()}
map.createPane('basePane');map.getPane('basePane').style.zIndex='200';map.getPane('basePane').style.pointerEvents='none';
const offlineBasemapLayers=new Map();
function setBasemap(){map.getContainer().parentElement.classList.remove('street-basemap');for(const layer of [land,street,satellite,...offlineBasemapLayers.values()])map.removeLayer(layer);const preferred=state.settings.basemap;const pack=offlineBasemapLayers.get(preferred);if(pack){pack.addTo(map);$('basemap-status').textContent='使用本機離線圖包';applyBasemapOpacity();return;}const base=navigator.onLine&&!['protomaps','sentinel2'].includes(preferred)?preferred:'vector';(base==='satellite'?satellite:base==='street'?street:land).addTo(map);map.getContainer().parentElement.classList.toggle('street-basemap',base==='street');$('basemap-status').textContent=base==='vector'?(['protomaps','sentinel2'].includes(preferred)?'此裝置尚無所選圖包，目前顯示離線向量':preferred==='vector'?'離線海岸線與國界':'已切換離線向量；連線後恢復慣用底圖'):base==='satellite'?'Esri 衛星／航照影像，非即時；需網路':'OpenStreetMap 街道圖；需網路';applyBasemapOpacity()}
$('basemap').onchange=()=>{state.settings.basemap=$('basemap').value;setBasemap();save()};for(const layer of [street,satellite])layer.on('tileerror',()=>$('basemap-status').textContent='部分影像載入失敗，請檢查連線或切換離線向量底圖');
function renderGrid(){grid.clearLayers();if(!state.settings.grid)return;const b=map.getBounds(),zoom=map.getZoom(),step=zoom<4?10:zoom<6?5:zoom<8?1:zoom<11?.25:.05;for(let x=Math.ceil(b.getWest()/step)*step;x<=b.getEast();x+=step)L.polyline([[-85,x],[85,x]],{color:'#8ea7b5',weight:1,opacity:.15,interactive:false}).addTo(grid);for(let y=Math.max(-85,Math.ceil(b.getSouth()/step)*step);y<=Math.min(85,b.getNorth());y+=step)L.polyline([[y,b.getWest()],[y,(b.getWest()+b.getEast())/2],[y,b.getEast()]],{color:'#8ea7b5',weight:1,opacity:.15,interactive:false}).addTo(grid)}
$('grid').onchange=()=>{state.settings.grid=$('grid').checked;renderGrid();save()};$('taiwan').onclick=()=>map.setView([24,121],6);$('asia').onclick=()=>map.fitBounds([[2,67],[52,150]]);
$('drawing-color').onchange=()=>{state.settings.color=$('drawing-color').value;save();if(draftPoints.length)redrawDraft()};
const basicColors=[['紅','#ff5c70'],['橙','#f3ba68'],['黃','#f3ca81'],['綠','#72d7a0'],['青','#6cded6'],['藍','#69aafa'],['紫','#ae89f1'],['白','#ffffff'],['黑','#151e27']];
function chooseColor(color){state.settings.color=color;$('drawing-color').value=color;save();renderPalette();if(draftPoints.length)redrawDraft()}
function renderPalette(){const custom=Array.isArray(state.settings.customColors)?state.settings.customColors:[];$('basic-colors').replaceChildren();$('custom-colors').replaceChildren();const make=(name,color)=>{const b=document.createElement('button');b.className='swatch'+(state.settings.color.toLowerCase()===color.toLowerCase()?' selected':'');b.type='button';b.style.setProperty('--swatch',color);b.title=name+' '+color;b.setAttribute('aria-label',name+' '+color);b.setAttribute('aria-pressed',String(state.settings.color.toLowerCase()===color.toLowerCase()));b.onclick=()=>chooseColor(color);return b};basicColors.forEach(([name,color])=>$('basic-colors').append(make(name+'色',color)));custom.forEach((color,i)=>$('custom-colors').append(make('自訂色 '+(i+1),color)));const empty=document.createElement('button');empty.type='button';empty.className='swatch empty-swatch';empty.textContent='＋';empty.title='新增並儲存自訂顏色';empty.setAttribute('aria-label','新增自訂顏色');empty.onclick=()=>{$('custom-color-editor').hidden=false;$('drawing-color').value=state.settings.color;$('drawing-color').focus()};$('custom-colors').append(empty);$('color-menu-button').style.color=state.settings.color}
$('color-menu-button').onclick=()=>{$('color-menu').hidden=!$('color-menu').hidden;$('color-menu-button').setAttribute('aria-expanded',String(!$('color-menu').hidden));$('instrument-menu').hidden=true;$('instrument-menu-button').setAttribute('aria-expanded','false');renderPalette();if(!$('color-menu').hidden){const menu=$('color-menu'),r=$('color-menu-button').getBoundingClientRect();menu.style.position='fixed';menu.style.left=Math.max(8,Math.min(r.left,innerWidth-menu.offsetWidth-8))+'px';menu.style.right='auto';menu.style.top=(r.bottom+7)+'px';menu.style.maxHeight=Math.max(100,innerHeight-r.bottom-16)+'px';menu.style.overflow='auto'}};
$('store-custom-color').onclick=()=>{const color=$('drawing-color').value;state.settings.customColors||=[];state.settings.customColors.push(color);chooseColor(color);$('custom-color-editor').hidden=true;toast('自訂顏色已儲存，已補上新的空白格')};
$('drawing-color').addEventListener('change',renderPalette);
$('unit').onchange=()=>{state.settings.unit=$('unit').value;save();updateInstrumentControls();renderInstruments();updateScale();renderObjects();renderLayers();waypointPicker.renderMap();renderRangeLists();if(tapeStart)renderTapeDraft({lat:lastCursor[0],lng:lastCursor[1]});if(draftPoints.length)redrawDraft();toast('地圖單位已切換為 '+state.settings.unit.toUpperCase())};
$('coordinate-format').onchange=()=>{state.settings.format=$('coordinate-format').value;syncMobileSettings();save();updateCursor();renderAxes();renderLayers();renderRouteList();renderRoutes();renderReferences();waypointPicker.renderList();renderInstruments();const found=getObject();if(found)$('object-coords').value=vertexText(found.object.points);toast('全地圖座標已切換為'+(state.settings.format==='dms'?'度分秒':'十進位'))};
const scaleControl=L.control({position:'bottomright'}),scaleElement=document.createElement('div');scaleElement.className='unified-map-scale';scaleElement.id='map-scale';scaleControl.onAdd=()=>scaleElement;scaleControl.addTo(map);
function axisFormat(value,lat,step){const v=lat?value:((value+180)%360+360)%360-180,hemisphere=lat?(v<0?'S':'N'):(v<0?'W':'E');if(state.settings.format==='decimal')return Number(Math.abs(v).toFixed(5))+'°'+hemisphere;if(step>=1)return Math.round(Math.abs(v))+'°'+hemisphere;if(step>=1/60-1e-10){const total=Math.round(Math.abs(v)*60);return Math.floor(total/60)+'°'+String(total%60).padStart(2,'0')+'′'+hemisphere}const total=Math.round(Math.abs(v)*3600);return Math.floor(total/3600)+'°'+String(Math.floor(total%3600/60)).padStart(2,'0')+'′'+String(total%60).padStart(2,'0')+'″'+hemisphere}
function axisStep(range,count){const rough=range/Math.max(1,count);if(state.settings.format==='decimal')return decimalStep(rough);return[1/3600,2/3600,5/3600,10/3600,15/3600,30/3600,1/60,2/60,5/60,10/60,15/60,30/60,1,2,5,10,15,20,30,45,60,90,180].find(s=>s>=rough)||180}
function renderAxes(){const size=map.getSize(),height=size.y-28-($('position').closest('.bottom')?.offsetHeight||0);if(size.x<100||height<30)return;const bounds=map.getBounds();for(const lat of [false,true]){const axis=$(lat?'latitude-axis':'longitude-axis');axis.replaceChildren();const lo=lat?bounds.getSouth():bounds.getWest(),hi=lat?bounds.getNorth():bounds.getEast(),span=hi-lo,pixels=lat?height:size.x,pxPerDegree=pixels/span;const step=axisStep(span,Math.max(1,Math.floor(pixels/7)));const labels=[];let ticks=0;for(let v=Math.ceil(lo/step)*step;v<=hi&&ticks++<4000;v+=step){const pixel=map.mpsLatLngToWorldPoint(lat?[v,map.getCenter().lng]:[map.getCenter().lat,v]),position=lat?pixel.y:pixel.x;if(position<10||position>(lat?height-18:size.x-12))continue;const seconds=Math.round(v*3600),minute=Math.round(v*60),wholeMinute=seconds%60===0,degree=seconds%3600===0,tick=document.createElement('span');tick.className='axis-tick '+(lat?'lat-tick':'lng-tick')+axisTickClass(seconds,step);tick.style[lat?'top':'left']=position+'px';axis.append(tick);if(state.settings.format==='decimal')continue;const labelSeconds=Math.max(1,Math.round(axisStep(span,Math.max(1,Math.floor(pixels/(lat?40:110))))*3600));if(degree||wholeMinute&&pxPerDegree>=120&&(minute%5===0||pxPerDegree>=900)||step<1/60&&seconds%labelSeconds===0){const text=axisFormat(lat?v:standardLongitude(v),lat,degree?1:wholeMinute?1/60:step);labels.push({position,text,extent:lat?15:text.length*6+4,priority:degree?3:wholeMinute?2:1})}}if(state.settings.format==='decimal')labels.length=0;if(!labels.length){const step=axisStep(span,lat?Math.floor(height/45):Math.floor(size.x/120));for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step){const p=map.mpsLatLngToWorldPoint(lat?[v,map.getCenter().lng]:[map.getCenter().lat,v]),text=axisFormat(lat?v:standardLongitude(v),lat,step);labels.push({position:lat?p.y:p.x,text,extent:lat?15:text.length*6+4,priority:0})}}for(const item of labelLayout(labels,lat?10:8)){const el=document.createElement('span');el.className='degree-label '+(lat?'degree-lat':'degree-lng');el.textContent=item.text;el.style[lat?'top':'left']=item.position+'px';axis.append(el)}}}


let suppressMapNames=false;
const mountedMapNames=new Set(), deferredMapNames=new Set();
const tooltipMethods=L.Tooltip.prototype;
const mountTooltip=tooltipMethods.onAdd, unmountTooltip=tooltipMethods.onRemove;
const updateTooltip=tooltipMethods.update, tooltipElement=tooltipMethods.getElement;
const zoomTooltip=tooltipMethods._animateZoom, positionTooltip=tooltipMethods._updatePosition;
function isMapName(label){
 const options=label.options;
 return !options.mpsCoordinateObjectId&&!options.mpsDistancePoints&&!options.mpsWaypointDistance&&
  !/cursor-readout|object-coordinate-label|mps-label-distance/.test(options.className||'');
}
L.Tooltip.include({
 onAdd(owner){
  if(owner===map&&isMapName(this)){
   if(suppressMapNames){deferredMapNames.add(this);return;}
   mountedMapNames.add(this);
  }
  mountTooltip.call(this,owner);
 },
 onRemove(owner){
  if(deferredMapNames.delete(this))return;
  mountedMapNames.delete(this);
  unmountTooltip.call(this,owner);
 },
 update(){if(!deferredMapNames.has(this))return updateTooltip.call(this);},
 getElement(){if(!deferredMapNames.has(this))return tooltipElement.call(this);},
 _animateZoom(event){if(!deferredMapNames.has(this))zoomTooltip.call(this,event);},
 _updatePosition(){if(!deferredMapNames.has(this))positionTooltip.call(this);}
});
function scaleHidesNames(value,unit){return value*factor(unit)>50*factor('nm')+1e-8;}
function setMapNameVisibility(suppress){
 if(suppress===suppressMapNames)return;
 suppressMapNames=suppress;
 for(const label of (suppress?mountedMapNames:deferredMapNames)){
  if(suppress){
   if(!label.options.permanent){map.removeLayer(label);continue;}
   mountedMapNames.delete(label);
   deferredMapNames.add(label);
   unmountTooltip.call(label,map);
  }else{
   deferredMapNames.delete(label);
   mountedMapNames.add(label);
   mountTooltip.call(label,map);
  }
 }
 if(!suppress)repositionAreaNames();
 map.fire('mpsnamescalechange');
 scheduleLabelLayoutWhenReady();
}
// Leaflet may try to link a source element to a name that has no DOM container yet.
const linkTooltipAria=L.Layer.prototype._setAriaDescribedByOnLayer;
L.Layer.include({
 _setAriaDescribedByOnLayer(layer){
  if(this._tooltip?._container&&!deferredMapNames.has(this._tooltip))linkTooltipAria.call(this,layer);
 }
});
let scheduleLabelLayoutWhenReady=()=>{};
function updateScale(){
 const y=Math.max(0,map.getSize().y-40-($('position').closest('.bottom')?.offsetHeight||0));
 const a=map.containerPointToLatLng([15,y]),b=map.containerPointToLatLng([115,y]);
 const unit=state.settings.unit,range=distance([a.lat,a.lng],[b.lat,b.lng])/factor(unit);
 if(!(range>0))return;
 const p=10**Math.floor(Math.log10(range)),value=([5,2,1].find(n=>n*p<=range)||1)*p;
 setMapNameVisibility(scaleHidesNames(value,unit));
 scaleElement.style.width=100*value/range+'px';
 scaleElement.textContent=Number(value.toPrecision(6))+' '+unit.toUpperCase();
}
const instrumentSizes={ruler:{width:480,height:90},protractor:{width:320,height:320}};
function instrumentGeometry(name){const el=$(name),s=state.instruments[name],size=map.getSize(),w=el.clientWidth||instrumentSizes[name].width*(Number.isFinite(s.scale)&&s.scale>0?s.scale:1),h=el.clientHeight||(name==='ruler'?90:w);return{cx:(Number.isFinite(s.x)?s.x:.5)*Math.max(1,size.x),cy:(Number.isFinite(s.y)?s.y:.5)*Math.max(1,size.y),width:w,height:h,rotation:Number.isFinite(s.rotation)?s.rotation:0}}
function instrumentPoint(geometry,x,y){const g=geometry;return pointOnInstrument(g.cx,g.cy,g.rotation,g.width,g.height,x,y)}

function dialSize(px){
 const dial=state.instruments.protractor;
 dial.manualSize=true;
 dial.scale=Math.max(96,Math.min(1600,px))/320;
}
function fitDial(){
 const dial=state.instruments.protractor;
 dial.manualSize=false;dial.scale=1;if(!dial.lock){dial.x=.5;dial.y=.5;}
 renderInstruments();save();
}
const dialBox=document.createElement('div');
dialBox.className='dial-resize';dialBox.innerHTML='<label>量角器直徑 <output></output><input type="range" min="96" max="1600" step="1" aria-label="量角器直徑" style="width:100%;min-width:0"></label><button type="button">適合畫面</button>';
$('protractor-range-form').before(dialBox);
const dialSlider=dialBox.querySelector('input');
dialSlider.oninput=()=>{dialSize(+dialSlider.value);renderInstruments()};
dialSlider.onchange=()=>save();
dialBox.querySelector('button').onclick=fitDial;
let dialTimer;
$('protractor').addEventListener('wheel',e=>{
 if(!e.deltaY)return;
 e.preventDefault();e.stopPropagation();
 const delta=e.deltaY*(e.deltaMode===0?1:16);
 dialSize($('protractor').clientWidth*Math.exp(Math.max(-.25,Math.min(.25,-delta*.0015))));
 renderInstruments();clearTimeout(dialTimer);dialTimer=setTimeout(()=>save(),180);
},{passive:false});
function instrumentPosition(name){const el=$(name),s=state.instruments[name],size=map.getSize(),width=name==="protractor"&&s.manualSize?Math.max(96,Math.min(1600,320*s.scale)):Math.max(75,Math.min(instrumentSizes[name].width*(s.scale||1),name==='protractor'?Math.min(size.x-64,size.y-78-($('position').closest('.bottom')?.offsetHeight||0),matchMedia('(max-height:500px),(max-width:720px)').matches?312:Infinity):matchMedia('(max-width: 720px)').matches?size.x-52:size.x*2)),height=name==='ruler'?90:width;if(!usableMapSize(size))return;if(!Number.isFinite(s.x))s.x=.5;if(!Number.isFinite(s.y))s.y=.5;if(!Number.isFinite(s.rotation))s.rotation=0;if(s.lock){const p=map.latLngToContainerPoint(s.lock.point),g=positionFromAnchor(name,[p.x,p.y],width,height,s.rotation);s.x=g.cx/size.x;s.y=g.cy/size.y}else if(name==='ruler'&&matchMedia('(max-width: 720px)').matches){const half=Math.min(.48,(width/2+20)/size.x);s.x=Math.max(half,Math.min(1-half,s.x))}if(name==='protractor'){dialSlider.value=width;dialBox.querySelector('output').value=Math.round(width)+' px'}if(name==='protractor'&&!s.lock&&!s.manualSize&&matchMedia('(max-height: 500px), (max-width: 720px)').matches){const x=width/2+28,y=height/2+18;s.x=Math.max(x,Math.min(size.x-x,s.x*size.x))/size.x;s.y=Math.max(y,Math.min(size.y-y-36-($('position').closest('.bottom')?.offsetHeight||0),s.y*size.y))/size.y;}el.classList.toggle('origin-locked',!!s.lock);const zero=el.querySelector('[data-zero]');if(zero){zero.textContent=s.lock?'0 ▣':'0';zero.setAttribute('aria-label',(name==='ruler'?'直尺':'量角器')+' 0 點'+(s.lock?'：已鎖定，點擊解鎖':'：拖曳吸附'))}el.hidden=!s.visible;el.style.width=width+'px';el.style.height=height+'px';el.style.left=s.x*size.x+'px';el.style.top=s.y*size.y+'px';el.style.transform=`translate(-50%,-50%) rotate(${s.rotation}deg)`;}
function drawRuler(){if(!state.instruments.ruler.visible||!usableMapSize(map.getSize()))return;const g=instrumentGeometry('ruler'),pad=18,length=Math.max(10,g.width-pad*2),startPx=instrumentPoint(g,pad,20),start=map.containerPointToLatLng(startPx),metresAt=px=>{const at=map.containerPointToLatLng(instrumentPoint(g,pad+px,20));return distance([start.lat,start.lng],[at.lat,at.lng])};const range=metresAt(length)/factor(state.settings.unit),interval=niceInterval(range),decimals=Math.max(0,-Math.floor(Math.log10(interval)));const toPx=value=>{let lo=0,hi=length;for(let n=0;n<24;n++){const mid=(lo+hi)/2;if(metresAt(mid)<value*factor(state.settings.unit))lo=mid;else hi=mid}return pad+(lo+hi)/2};let svg=`<rect x="1" y="1" width="${g.width-2}" height="88" rx="4" fill="transparent" stroke="none"/><line x1="${pad}" y1="20" x2="${g.width-pad}" y2="20" stroke="#fff0c6"/>`;
 for(const band of state.instruments.ruler.ranges||[]){if(band.visible!==false){const from=band.fromM/factor(state.settings.unit),to=band.toM/factor(state.settings.unit);if(from<range){const x=toPx(from),end=toPx(Math.min(to,range));svg+=`<rect class="ruler-range-band" x="${x}" y="20" width="${Math.max(0,end-x)}" height="38" fill="${band.color}" fill-opacity="${clampOpacity(band.opacity)}"/>`}}}
 for(let i=0;i*interval/10<=range&&i<150;i++){const value=i*interval/10,x=toPx(value),major=i%10===0,middle=i%5===0;svg+=`<line x1="${x}" y1="20" x2="${x}" y2="${major?45:middle?36:28}" stroke="#fff0c6" stroke-width="${major?1.6:middle?1.1:.7}"/>`;if(major)svg+=`<text x="${x}" y="57" text-anchor="middle" fill="#fff0c6" font-size="11" font-family="monospace">${value.toFixed(Math.min(6,decimals))}</text>`}
 for(const p of rulerContacts()){svg+=`<circle class="ruler-contact-mark" cx="${18+p.contact.fraction*(g.width-36)}" cy="20" r="5" fill="#75dfc8"><title>${escapeXML(p.name+' · '+preciseRulerDistance(p.distanceM))}</title></circle>`}const label=state.settings.unit.toUpperCase()+' · '+((state.instruments.ruler.rotation%360+360)%360).toFixed(1)+'°';svg+=`<text x="${g.width/2}" y="78" text-anchor="middle" fill="#fff0c6" font-size="11">${label}</text>`;$('ruler-svg').setAttribute('viewBox',`0 0 ${g.width} 90`);$('ruler-svg').innerHTML=svg;$('ruler-svg').setAttribute('aria-label','地圖直尺 '+label);if(state.instruments.ruler.range){const band=state.instruments.ruler.range;const from=band.fromM/factor(state.settings.unit),to=band.toM/factor(state.settings.unit);$('range-feedback').textContent=`已標示 ${Number(from.toFixed(precision('decimal',6)))}–${Number(to.toFixed(precision('decimal',6)))} ${state.settings.unit.toUpperCase()}${to>range?'；超出目前尺長的部分會在可見範圍內裁切':''}`}}
function drawProtractor(){let svg='<circle cx="170" cy="170" r="166" fill="#10253115" stroke="#fff0c6"/><circle cx="170" cy="170" r="119" fill="none" stroke="#fff0c660"/>';for(const angleRange of state.instruments.protractor.ranges||[]){if(angleRange.visible!==false){const arc=angleSector(angleRange.from,angleRange.to);svg+=arc?`<path class="protractor-range-band" d="${arc}" fill="${angleRange.color}" fill-opacity="${clampOpacity(angleRange.opacity)}"/>`:`<circle class="protractor-range-band" cx="170" cy="170" r="118" fill="${angleRange.color}" fill-opacity="${clampOpacity(angleRange.opacity)}"/>`}}for(let d=0;d<360;d++){const a=rad(d),inner=d%10===0?147:d%5===0?153:158;svg+=`<line x1="${170+inner*Math.sin(a)}" y1="${170-inner*Math.cos(a)}" x2="${170+163*Math.sin(a)}" y2="${170-163*Math.cos(a)}" stroke="#fff0c6" stroke-width="${d%10===0?1.3:.7}"/>`;if(d%10===0)svg+=`<text x="${170+134*Math.sin(a)}" y="${170-134*Math.cos(a)}" text-anchor="middle" dominant-baseline="central" font-family="monospace" font-size="11" fill="#fff0c6">${d}°</text>`}svg+='<path d="M170 10V330M10 170H330" stroke="#fff0c6" stroke-width=".8" stroke-dasharray="4 5"/><circle cx="170" cy="170" r="5" fill="none" stroke="#fff0c6"/>';$('protractor-svg').innerHTML=svg}
function renderInstruments(){if(!usableMapSize(map.getSize()))return;for(const n of ['ruler','protractor'])instrumentPosition(n);drawRuler();renderRulerContactDetails()}
function updateInstrumentControls(){const angleRange=state.instruments.protractor.range;if(angleRange){$('angle-from').value=angleRange.from;$('angle-to').value=angleRange.to;$('angle-color').value=angleRange.color}$('ruler-visible').checked=state.instruments.ruler.visible;$('protractor-visible').checked=state.instruments.protractor.visible;$('ruler-badge').textContent=state.instruments.ruler.visible?'設定範圍':'開啟';$('protractor-badge').textContent=state.instruments.protractor.visible?'設定':'開啟';$('ruler-rotation').value=Number(state.instruments.ruler.rotation.toFixed(2));$('protractor-rotation').value=Number(state.instruments.protractor.rotation.toFixed(2));$('unit-status').textContent=state.settings.unit.toUpperCase();$('range-unit').textContent=state.settings.unit.toUpperCase();const range=state.instruments.ruler.range;if(range){$('range-from').value=Number((range.fromM/factor(state.settings.unit)).toFixed(precision('decimal',6)));$('range-to').value=Number((range.toM/factor(state.settings.unit)).toFixed(precision('decimal',6)));$('range-color').value=range.color}}
function toggleInstrument(name,visible){state.instruments[name].visible=visible;updateInstrumentControls();renderInstruments();save()}
$('instrument-menu-button').onclick=()=>{$('color-menu').hidden=true;$('color-menu-button').setAttribute('aria-expanded','false');$('instrument-menu').hidden=!$('instrument-menu').hidden;$('instrument-menu-button').setAttribute('aria-expanded',String(!$('instrument-menu').hidden));if(!$('instrument-menu').hidden){const menu=$('instrument-menu'),r=$('instrument-menu-button').getBoundingClientRect();menu.style.position='fixed';menu.style.left=Math.max(8,Math.min(r.left,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=(r.bottom+7)+'px';menu.style.maxHeight=Math.max(100,innerHeight-r.bottom-16)+'px'}};
$('ruler-tool').onclick=()=>{if(state.instruments.ruler.visible){openPanel('ruler-panel');$('range-from').focus()}else toggleInstrument('ruler',true);$('instrument-menu').hidden=true;$('instrument-menu-button').setAttribute('aria-expanded','false')};
$('protractor-tool').onclick=()=>{if(state.instruments.protractor.visible)openPanel('ruler-panel');else toggleInstrument('protractor',true);$('instrument-menu').hidden=true};
$('hide-instruments').onclick=()=>{toggleInstrument('ruler',false);toggleInstrument('protractor',false);$('instrument-menu').hidden=true};for(const n of ['ruler','protractor']){$(n+'-visible').onchange=()=>toggleInstrument(n,$(n+'-visible').checked);$('rotate-'+n).onclick=()=>{const angle=Number($(n+'-rotation').value);if(!Number.isFinite(angle))return toast('旋轉角度須為數字');state.instruments[n].rotation=((angle%360)+360)%360;toggleInstrument(n,true)}}
$('range-form').onsubmit=e=>{e.preventDefault();try{const [from,to]=validateRange(Number($('range-from').value),Number($('range-to').value));snapshot();state.instruments.ruler.range={id:uid(),name:'直尺範圍',visible:true,fromM:from*factor(state.settings.unit),toM:to*factor(state.settings.unit),color:$('range-color').value};state.instruments.ruler.ranges.push(clone(state.instruments.ruler.range));renderRangeLists();toggleInstrument('ruler',true);drawRuler();toast('直尺數值範圍已標色')}catch(e){$('range-feedback').textContent=e.message}};
$('range-clear').onclick=()=>{snapshot();state.instruments.ruler.ranges=[];renderRangeLists();state.instruments.ruler.range=null;$('range-feedback').textContent='已清除標色';$('range-from').value='';$('range-to').value='';drawRuler();save()};
$('reset-instruments').onclick=()=>{for(const n of ['ruler','protractor']){state.instruments[n].lock=null;state.instruments[n].x=.52;state.instruments[n].y=n==='ruler'?.4:.55;state.instruments[n].rotation=0}updateInstrumentControls();renderInstruments();save()};
function oldVisibleSnapPoints(){return [...waypointPicker.getVisiblePoints().map(p=>({name:p.name,position:p.position})),...state.layers.filter(l=>l.visible&&(l.opacity??1)>0).flatMap(l=>l.objects.filter(o=>o.type==='point').map(o=>({name:o.name,position:o.points[0]})))]}
function originPixel(name){const g=instrumentGeometry(name);return name==='ruler'?instrumentPoint(g,18,20):[g.cx,g.cy]}
function endPixel(name){const g=instrumentGeometry(name);return name==='ruler'?instrumentPoint(g,g.width-18,20):instrumentPoint(g,g.width/2,0)}
function applyInstrumentGeometry(name,g){const s=state.instruments[name],size=map.getSize();if(!usableMapSize(size)||!['cx','cy','rotation','width'].every(k=>Number.isFinite(g[k])))return;s.x=g.cx/size.x;s.y=g.cy/size.y;s.rotation=g.rotation;s.scale=g.width/instrumentSizes[name].width}
function lockOrigin(name,point){state.instruments[name].lock={point:[point[0],point[1]]};renderInstruments()}
function snapOrigin(name){if(state.settings.rulerSnap===false)return false;const origin=originPixel(name);const nearest=visibleSnapPoints().map(p=>{const q=map.latLngToContainerPoint(p.position);return{...p,pixel:[q.x,q.y],d:Math.hypot(q.x-origin[0],q.y-origin[1])}}).filter(p=>p.d<24).sort((a,b)=>a.d-b.d)[0];if(!nearest)return false;lockOrigin(name,nearest.position);toast('0 點已吸附並鎖定 '+nearest.name+'；點擊 0 解鎖');return true}
function rulerContacts(){const s=state.instruments.ruler;if(!s.visible||state.settings.rulerSnap===false)return[];const a=originPixel('ruler'),b=endPixel('ruler'),start=map.containerPointToLatLng(a),seen=new Set();return visibleSnapPoints().map(p=>{const q=map.latLngToContainerPoint(p.position),contact=rulerContact(a,b,[q.x,q.y],3);return{...p,contact,distanceM:distance([start.lat,start.lng],p.position)}}).filter(p=>{const key=p.name+','+p.position[0]+','+p.position[1];if(!p.contact||p.contact.distance<3||seen.has(key))return false;seen.add(key);return true}).sort((a,b)=>a.contact.fraction-b.contact.fraction)}
function preciseRulerDistance(m){return(m/factor(state.settings.unit)).toFixed(precision(state.settings.unit,state.settings.unit==='m'?1:4))+' '+state.settings.unit.toUpperCase()+(state.settings.unit==='m'?'':'（'+m.toFixed(precision('m',1))+' m）')}
function renderRulerContactDetails(){const contacts=rulerContacts(),floating=$('ruler-contact-info'),list=$('ruler-contact-list');if(!floating||!list)return;floating.hidden=!contacts.length;floating.replaceChildren();list.replaceChildren();if(!contacts.length){list.textContent='移動直尺靠近航點／標記，吸附後顯示距離 0 點的詳細數值。';return}const title=document.createElement('b');title.textContent='直尺 0 點 → 吸附點';floating.append(title);for(const [i,p] of contacts.entries()){const row=document.createElement('div'),name=document.createElement('b'),value=document.createElement('span'),coords=document.createElement('small');name.textContent=p.name;value.textContent=preciseRulerDistance(p.distanceM);coords.textContent=pair(p.position);row.append(name,value,coords);list.append(row);if(i<3){const line=document.createElement('p');line.textContent=p.name+' · '+preciseRulerDistance(p.distanceM);floating.append(line)}}if(contacts.length>3){const more=document.createElement('small');more.textContent='另 '+(contacts.length-3)+' 點，詳見尺規設定';floating.append(more)}const g=instrumentGeometry('ruler'),size=map.getSize();floating.style.left=Math.max(8,Math.min(Math.max(8,size.x-258),g.cx+16))+'px';floating.style.top=Math.max(8,Math.min(size.y-140,g.cy+52))+'px'}
function snapRulerBody(){if(state.settings.rulerSnap===false)return;const s=state.instruments.ruler,a=originPixel('ruler'),b=endPixel('ruler'),g=instrumentGeometry('ruler'),candidate=visibleSnapPoints().map(p=>{const at=map.latLngToContainerPoint(p.position),q=[at.x,at.y];return{...p,q,contact:rulerContact(a,b,q)}}).filter(p=>p.contact&&p.contact.distance>12).sort((a,b)=>a.contact.error-b.contact.error)[0];if(!candidate){s.contact=null;return}const snapped=snapRulerToPoint(g,a,b,candidate.q,!!s.lock);if(!snapped)return;applyInstrumentGeometry('ruler',snapped);s.contact={name:candidate.name,position:[...candidate.position]};renderInstruments()}

function settleInstrument(name){const s=state.instruments[name];if(!s.lock)snapOrigin(name);if(name==='ruler')snapRulerBody();else if(!s.lock){if(snapProtractor()){const at=map.containerPointToLatLng(originPixel(name));lockOrigin(name,[at.lat,at.lng])}}save()}
const gestures=new Map();
for(const name of ['ruler','protractor']){const el=$(name),pointers=new Map();let baseline=null,pinched=false;const begin=()=>{const ps=[...pointers.values()],s=state.instruments[name];if(name==='protractor'&&ps.length>=2)pinched=true;baseline={p:ps[0],x:s.x,y:s.y,rotation:s.rotation,scale:name==='protractor'?el.clientWidth/320:s.scale||1,width:el.clientWidth,zero:s.endLock?originPixel(name):null,end:endPixel(name)};if(ps.length>=2){baseline.mid={x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2};baseline.distance=Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y);baseline.angle=gestureAngle(ps[0],ps[1])}};
 el.addEventListener('pointerdown',e=>{if(tool==='free'&&!e.target.closest('[data-instrument]')||e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();e.stopPropagation();const s=state.instruments[name];if(e.target.closest('[data-zero]')&&s.lock){snapshot();s.lock=null;s.contact=null;renderInstruments();save('0 點已解除鎖定');return}if(!pointers.size)snapshot();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});el.setPointerCapture(e.pointerId);gestures.set(name,true);begin()});
 el.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!baseline)return;e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const ps=[...pointers.values()],size=map.getSize(),s=state.instruments[name];if(name==='ruler'&&s.endLock){if(!s.lock){const anchor=map.latLngToContainerPoint(s.endLock.point),desired=[baseline.zero[0]+e.clientX-baseline.p.x,baseline.zero[1]+e.clientY-baseline.p.y];if(ps.length>=2&&baseline.mid){s.rotation=baseline.rotation+angleDelta(gestureAngle(ps[0],ps[1]),baseline.angle);s.scale=Math.max(.2,Math.min(3,baseline.scale*Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y)/Math.max(1,baseline.distance)))}else applyInstrumentGeometry(name,resizeFromRulerEnd([anchor.x,anchor.y],desired,Math.min(size.x*2,1440)));}renderInstruments();}else if(s.lock){const anchor=map.latLngToContainerPoint(s.lock.point);if(ps.length>=2&&baseline.mid){s.rotation=baseline.rotation+angleDelta(gestureAngle(ps[0],ps[1]),baseline.angle);if(name==="protractor")dialSize(baseline.width*Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y)/Math.max(1,baseline.distance));else s.scale=Math.max(.2,Math.min(3,baseline.scale*Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y)/Math.max(1,baseline.distance)))}else{const desired=[baseline.end[0]+e.clientX-baseline.p.x,baseline.end[1]+e.clientY-baseline.p.y],g=resizeFromAnchor(name,[anchor.x,anchor.y],desired,name==="protractor"?1600:Math.min(size.x*2,instrumentSizes[name].width*3));applyInstrumentGeometry(name,g);if(name==='protractor')dialSize(g.width)}renderInstruments();if(name==='ruler')snapRulerBody()}else if(ps.length>=2&&baseline.mid){const mid={x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2};s.x=Math.max(0,Math.min(1,baseline.x+(mid.x-baseline.mid.x)/size.x));s.y=Math.max(0,Math.min(.88,baseline.y+(mid.y-baseline.mid.y)/size.y));s.rotation=baseline.rotation+angleDelta(gestureAngle(ps[0],ps[1]),baseline.angle);if(name==="protractor")dialSize(baseline.width*Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y)/Math.max(1,baseline.distance));else s.scale=Math.max(.2,Math.min(3,baseline.scale*Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y)/Math.max(1,baseline.distance)))}else{s.x=Math.max(0,Math.min(1,baseline.x+(e.clientX-baseline.p.x)/size.x));s.y=Math.max(0,Math.min(.88,baseline.y+(e.clientY-baseline.p.y)/size.y))}renderInstruments();if(name==='ruler'&&!s.lock)snapRulerBody();updateInstrumentControls()});
 const end=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(!pointers.size){baseline=null;gestures.delete(name);if(pinched){pinched=false;save()}else settleInstrument(name)}else begin()};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
}

document.addEventListener('click',e=>{if(!e.target.closest('.tool-dropdown')){$('color-menu').hidden=true;$('color-menu-button').setAttribute('aria-expanded','false');$('instrument-menu').hidden=true;$('instrument-menu-button').setAttribute('aria-expanded','false')}});
function download(text,name,type,showReceipt){
 const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=name;link.hidden=true;document.body.append(link);link.click();link.remove();
 if(showReceipt){showReceipt(new File([blob],name,{type}),url);return;}
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if((ios||matchMedia('(pointer: coarse)').matches)&&/\.(pdf|gpx|kml|json|png)$/i.test(name)){
  const alternate=document.createElement('dialog');
  alternate.innerHTML='<form method="dialog"><button>關閉</button></form><h2>匯出檔案</h2><p></p><div class="row"><a target="_blank" rel="noopener">在新分頁開啟</a><button type="button">分享檔案</button></div>';
  alternate.querySelector('p').textContent=name;
  alternate.querySelector('a').href=url;
  const file=new File([blob],name,{type}),share=alternate.querySelector('button[type=button]');
  share.hidden=!navigator.canShare?.({files:[file]});
  share.onclick=async()=>{try{await navigator.share({files:[file]});}catch(error){if(error.name!=='AbortError')alternate.querySelector('p').textContent='無法分享，可改用「在新分頁開啟」。';}};
  alternate.addEventListener('close',()=>{alternate.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);},{once:true});
  document.body.append(alternate);alternate.showModal();return;
 }
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function downloadProject(){save();const backup={...captureCompleteProject(),savedAt:new Date().toISOString()};download(JSON.stringify(backup,null,2),'map-workspace-'+new Date().toISOString().slice(0,10)+'.json','application/json');toast('所有圖層與設定已儲存，並下載專案備份')}
$('save-project').onclick=downloadProject;$('project-download').onclick=downloadProject;$('project-open').onclick=()=>$('project-file').click();
function repairNamedRegions(){for(const layer of state.layers)for(const o of layer.objects){if(o.type!=='polygon'||o.boxInputMode==='ordered'||!Array.isArray(o.boxVertices)||o.boxVertices.length<3)continue;try{const points=orderedPolygon(o.boxVertices);o.points=points;o.boxVertices=o.boxVertices.slice(0,points.length).map((v,i)=>({name:v.name||'點 '+(i+1),position:[...points[i]]}));o.boxInputMode='ordered';repairedRegionCount++}catch{}}}
function sanitizePreferences(){if(location.search.includes('mps-offline-test=1')){state.settings.basemap='vector';state.settings.liveVehicles={};}cleanExistingVertexNames();repairNamedRegions();const defaults={unit:'nm',format:'dms',color:'#f3ba68',basemap:'vector',routes:true,fixes:true,grid:true,selectedRoutes:null,referenceVisibility:{},selectedWaypointIds:null};state.settings={...defaults,...state.settings};const s=state.settings;s.cursorDisplay=cursorVisibility(s.cursorDisplay).mode;if(!['nm','km','m','mi'].includes(s.unit))s.unit='nm';if(!['dms','decimal'].includes(s.format))s.format='dms';if((offlineBundle&&!['vector','protomaps','sentinel2'].includes(s.basemap))||!['vector','street','satellite','protomaps','sentinel2'].includes(s.basemap))s.basemap='vector';if(!/^#[\da-f]{6}$/i.test(s.color))s.color='#f3ba68';if(s.selectedRoutes!==null)s.selectedRoutes=Array.isArray(s.selectedRoutes)?s.selectedRoutes.filter(x=>typeof x==='string').slice(0,300):null;if(!s.referenceVisibility||typeof s.referenceVisibility!=='object')s.referenceVisibility={};for(const key of ['routes','fixes','grid'])s[key]=s[key]!==false;for(const l of state.layers)l.opacity=clampOpacity(l.opacity);s.baseOpacity=clampOpacity(s.baseOpacity);s.routeOpacity=clampOpacity(s.routeOpacity);s.fixOpacity=clampOpacity(s.fixOpacity);s.referenceOpacity=s.referenceOpacity&&typeof s.referenceOpacity==='object'?s.referenceOpacity:{};for(const id of Object.keys(s.referenceOpacity))s.referenceOpacity[id]=clampOpacity(s.referenceOpacity[id]);s.customColors=Array.isArray(s.customColors)?s.customColors.filter(c=>/^#[\da-f]{6}$/i.test(c)).slice(0,2000):[];if(s.selectedWaypointIds!==null)s.selectedWaypointIds=Array.isArray(s.selectedWaypointIds)?s.selectedWaypointIds.filter(x=>typeof x==='string'):null;state.instruments||={};for(const name of ['ruler','protractor']){const data=state.instruments[name]||{};const normalized={visible:data.visible===true,x:Number.isFinite(data.x)?Math.max(0,Math.min(1,data.x)):.52,y:Number.isFinite(data.y)?Math.max(0,Math.min(.88,data.y)):.45,rotation:Number.isFinite(data.rotation)?data.rotation%360:0};if(name==='ruler'){normalized.range=null;if(data.range&&Number.isFinite(data.range.fromM)&&Number.isFinite(data.range.toM)&&data.range.fromM>=0&&data.range.toM>data.range.fromM&&/^#[\da-f]{6}$/i.test(data.range.color))normalized.range={fromM:data.range.fromM,toM:data.range.toM,color:data.range.color}}else{normalized.range=null;if(data.range&&Number.isFinite(data.range.from)&&Number.isFinite(data.range.to)&&data.range.from>=0&&data.range.from<=360&&data.range.to>=0&&data.range.to<=360&&data.range.from!==data.range.to&&/^#[\da-f]{6}$/i.test(data.range.color))normalized.range={from:data.range.from,to:data.range.to,color:data.range.color}}if(data.lock&&Array.isArray(data.lock.point)&&data.lock.point.length===2&&data.lock.point.every(Number.isFinite)&&Math.abs(data.lock.point[0])<=90&&Math.abs(data.lock.point[1])<=180)normalized.lock={point:[...data.lock.point]};if(name==='ruler'&&data.endLock&&Array.isArray(data.endLock.point)&&data.endLock.point.length===2&&data.endLock.point.every(Number.isFinite)&&Math.abs(data.endLock.point[0])<=90&&Math.abs(data.endLock.point[1])<=180)normalized.endLock={point:[...data.endLock.point]};if(name==='protractor')normalized.manualSize=data.manualSize===true;normalized.scale=Number.isFinite(data.scale)?Math.max(.2,Math.min(normalized.manualSize?5:3,data.scale)):1;normalized.ranges=Array.isArray(data.ranges)?data.ranges.filter(r=>r&&/^#[\da-f]{6}$/i.test(r.color)&&Number.isFinite(name==='ruler'?r.fromM:r.from)&&Number.isFinite(name==='ruler'?r.toM:r.to)).slice(0,200):data.range?[{...data.range,id:uid(),name:'標色範圍 1',visible:true}]:[];state.instruments[name]=normalized}}
$('project-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>20*1024*1024)throw Error('專案檔超過 20 MB');const imported=validateProject(JSON.parse(await file.text()));download(JSON.stringify(state,null,2),'map-workspace-before-open-'+Date.now()+'.json','application/json');snapshot();state=imported;sanitizePreferences();selected=null;$('editor-panel').hidden=true;setTool('pan');refreshUI();save('已開啟專案，原專案已下載備份')}catch(e){toast('開啟失敗：'+e.message)}e.target.value=''};
function escapeXML(s){return String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]))}
function exportKML(){const layer=activeLayer();const placemarks=layer.objects.map(o=>{const p=o.points.map(p=>`${standardLongitude(p[1])},${p[0]},${p[2]||0}`);if(o.type==='polygon')p.push(p[0]);const coordinates='<altitudeMode>'+escapeXML(o.altitudeMode||'absolute')+'</altitudeMode><coordinates>'+p.join(' ')+'</coordinates>',geometry=o.type==='point'?'<Point>'+coordinates+'</Point>':o.type==='line'?'<LineString>'+coordinates+'</LineString>':'<Polygon><outerBoundaryIs><LinearRing>'+coordinates+'</LinearRing></outerBoundaryIs></Polygon>';const c=o.color.slice(1),color='ff'+c.slice(4,6)+c.slice(2,4)+c.slice(0,2);return`<Placemark><name>${escapeXML(o.name)}</name><description>${escapeXML(o.description||'')}</description><Style><LineStyle><color>${color}</color><width>2</width></LineStyle><PolyStyle><color>30${color.slice(2)}</color></PolyStyle><IconStyle><color>${color}</color></IconStyle></Style>${geometry}</Placemark>`}).join('');download('<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>'+escapeXML(layer.name)+'</name>'+placemarks+'</Document></kml>',layer.name.replace(/[<>:"/\\|?*]/g,'_')+'.kml','application/vnd.google-earth.kml+xml');toast('已匯出目前圖層的 '+layer.objects.length+' 個物件')}
$('export-kml').onclick=exportKML;$('import-kml').onclick=()=>$('kml-file').click();
$('kml-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>50*1024*1024)throw Error('KML 超過 50 MB');reportActiveProgress(5,'讀取 KML');const xml=new DOMParser().parseFromString(await file.text(),'application/xml');reportActiveProgress(15,'解析 KML');if(xml.querySelector('parsererror'))throw Error('XML 格式不正確');const tags=(root,name)=>[...root.getElementsByTagNameNS('*',name)],objects=[];const placemarks=tags(xml,'Placemark');let parsedMarks=0;for(const mark of placemarks){if(parsedMarks%40===0){reportActiveProgress(15+parsedMarks/placemarks.length*65,'解析 KML');await new Promise(r=>setTimeout(r,0))}parsedMarks++;const name=tags(mark,'name')[0]?.textContent||'匯入標繪',description=tags(mark,'description')[0]?.textContent||'';const geometries=[...mark.getElementsByTagName('*')].filter(n=>['Point','LineString','Polygon'].includes(n.localName));for(const g of geometries){if(g.localName==='Polygon'&&tags(g,'innerBoundaryIs').length)throw Error('不支援含孔洞的多邊形；請先轉為單環');const raw=tags(g,'coordinates')[0]?.textContent?.trim();if(!raw)continue;let points=raw.split(/\s+/).map(s=>{const p=s.split(',').map(Number);return[p[1],p[0],p[2]??0]});const type=g.localName==='Point'?'point':g.localName==='LineString'?'line':'polygon';if(type==='polygon'&&points.length>1&&points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1])points.pop();const rawColor=tags(mark,'color')[0]?.textContent?.trim();let color=state.settings.color;if(/^[\da-f]{8}$/i.test(rawColor))color='#'+rawColor.slice(6,8)+rawColor.slice(4,6)+rawColor.slice(2,4);objects.push({id:uid(),name,description,type,points,color,altitudeMode:tags(g,'altitudeMode')[0]?.textContent||'clampToGround'})}}if(!objects.length)throw Error('沒有 Point、LineString 或 Polygon');const layer={id:uid(),name:file.name.replace(/\.kml$/i,''),visible:true,objects};validateProject({version:2,layers:[layer],activeLayerId:layer.id});snapshot();state.layers.push(layer);state.activeLayerId=layer.id;save('已匯入 '+objects.length+' 個幾何物件，並建立獨立圖層。其他 KML 中繼資料未保留。');renderObjects();renderLayers();openPanel('layers-panel');map.fitBounds(L.latLngBounds(objects.flatMap(o=>o.points)),{padding:[40,40],maxZoom:10})}catch(e){toast('匯入失敗：'+e.message)}e.target.value=''};
let refreshShortcutUI=()=>{},refreshExternalMouse=()=>{};
let syncRegionalAirways=()=>{},refreshScratchpad=()=>{},refreshChecklist=()=>{},refreshWaypointRings=()=>{},refreshToolCaptions=()=>{};
function refreshUI(){syncMobileSettings();refreshExternalMouse();refreshShortcutUI();syncRegionalAirways();refreshScratchpad();refreshChecklist();refreshWaypointRings();refreshToolCaptions();sanitizePreferences();renderPalette();$('unit').value=state.settings.unit;$('coordinate-format').value=state.settings.format;$('drawing-color').value=state.settings.color;$('basemap').value=state.settings.basemap;$('grid').checked=state.settings.grid;$('show-routes').checked=state.settings.routes;$('show-fixes').checked=state.settings.fixes;setBasemap();renderLayers();renderObjects();renderRouteList();renderRoutes();renderReferences();waypointPicker.renderList();waypointPicker.renderMap();renderGrid();updateCursor();updateInstrumentControls();drawProtractor();renderInstruments();updateScale();renderAxes();updateOpacityInputs();renderRangeLists();renderAirports();if($('cursor-display'))$('cursor-display').value=cursorVisibility(state.settings.cursorDisplay).mode;if($('altitude-unit'))$('altitude-unit').value=state.settings.altitudeUnit||'ft';if($('ruler-snap'))$('ruler-snap').checked=state.settings.rulerSnap!==false;}
let viewportMoving=false,lastAxisPaint=-Infinity;
const scheduleViewportPaint=frameTask(()=>{
  if(viewportMoving)return;
  updateScale();const now=performance.now();if(viewportPaintDue(now,lastAxisPaint,viewportMoving)){renderAxes();lastAxisPaint=now;}
  if(!gestures.size){if(!viewportMoving)renderInstruments();else for(const name of ['ruler','protractor'])if(state.instruments[name].visible)instrumentPosition(name);}
});
map.on('movestart zoomstart',()=>{viewportMoving=true;map.getContainer().classList.add('mps-map-moving');});
map.on('zoomstart',()=>map.getContainer().classList.add('mps-map-zooming'));
map.on('zoomend',()=>map.getContainer().classList.remove('mps-map-zooming'));
map.on('moveend',()=>{viewportMoving=false;map.getContainer().classList.remove('mps-map-moving');scheduleViewportPaint();});
map.on('move zoom resize',scheduleViewportPaint);map.on('moveend',renderGrid);map.on('moveend resize',repositionAreaNames);window.addEventListener('resize',()=>requestAnimationFrame(()=>{map.invalidateSize({pan:false});renderInstruments()}));
function network(){$('network').textContent=navigator.onLine?'● 連線':'● 離線'}window.addEventListener('online',network);window.addEventListener('offline',network);network();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install').hidden=true}};
if('serviceWorker'in navigator&&!window.MPS_BUNDLE){
 const hadController=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.register(new URL('sw.js',import.meta.url),{scope:new URL('./',import.meta.url).href,updateViaCache:'none'}).catch(()=>toast('離線快取無法啟用，請使用 HTTPS 或 localhost'));
 const checkShellUpdate=()=>{if(!document.hidden&&navigator.onLine)navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});};
 window.addEventListener('pageshow',checkShellUpdate);
 document.addEventListener('visibilitychange',checkShellUpdate);
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!hadController)return;
  const button=$('app-version');
  if(button)button.textContent='程式版本已下載新版（點擊套用更新）';
  toast('已下載新版程式，可於「設定 → 程式版本」點擊套用更新');
 });
}
function clampOpacity(v){return Number.isFinite(v)?Math.max(0,Math.min(1,v)):1}
function originalOpacityControl(name,value,apply){const b=document.createElement('button');b.className='opacity-button';let current=clampOpacity(value);const paint=()=>{b.textContent='透明度 '+Math.round(current*100)+'%';b.title='100% → 75% → 25% 循環（數值為可見度）';b.setAttribute('aria-label',name+' 透明度 '+Math.round(current*100)+'%')};paint();b.onclick=()=>{current=current===1?.75:current===.75?.25:1;apply(current);paint()};return b}
function nameVisible(layer,key){return (layer[key]??layer.names)===true}
function layerStyle(layer,apply,mode='single'){const row=document.createElement('div');row.className='row';for(const [key,label] of mode==='split'?[['areaNames','區域名稱'],['pointNames','點名稱']]:[['names','名稱']]){const button=document.createElement('button');const update=()=>{button.textContent=(nameVisible(layer,key)?'隱藏':'顯示')+label;button.setAttribute('aria-pressed',String(nameVisible(layer,key)))};update();button.onclick=()=>{snapshot();layer[key]=!nameVisible(layer,key);update();apply()};row.append(button)}const color=document.createElement('input');color.type='color';color.value=layer.color||'#75dfc8';color.setAttribute('aria-label','圖層顏色 '+(layer.name||''));color.onchange=()=>{snapshot();layer.color=color.value;apply()};row.append(color);return row}
// Scan horizontal slices from the southern edge; fit the complete label inside
// the polygon, including concave outlines, instead of using its bounding corner.
function lowerLeftLabel(points,width,height){const ys=points.map(p=>p.y),minY=Math.min(...ys),maxY=Math.max(...ys);const spans=y=>{const xs=[];for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[j],b=points[i];if((a.y>y)!==(b.y>y))xs.push(a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y))}xs.sort((a,b)=>a-b);return xs.reduce((a,x,i)=>{if(i%2===0)a.push([x,xs[i+1]]);return a},[])};for(let bottom=maxY-5;bottom-height>minY;bottom-=3){let intervals=spans(bottom);const levels=[bottom-height,...ys.filter(y=>y>bottom-height&&y<bottom).flatMap(y=>[y-.01,y+.01])];for(const y of levels){const next=[];for(const [a,b]of intervals)for(const [c,d]of spans(y)){const l=Math.max(a,c),r=Math.min(b,d);if(r-l>=width+10)next.push([l,r])}intervals=next}if(intervals.length)return {x:intervals[0][0]+5,y:bottom-height}}return null}
function addAreaName(group,points,name,opacity,key){const content=document.createElement('span');content.textContent=name;const label=L.tooltip({permanent:true,interactive:false,direction:'center',className:'area-name-label',opacity,mpsStableKey:key}).setContent(content).setLatLng(points[0]).addTo(group);label.areaPoints=points;positionAreaName(label)}
function positionAreaName(label){const el=label.getElement();if(!el)return;const width=el.offsetWidth,height=el.offsetHeight,p=lowerLeftLabel(label.areaPoints.map(p=>map.latLngToLayerPoint(p)),width,height);el.style.visibility=p?'visible':'hidden';if(p)label.setLatLng(map.layerPointToLatLng([p.x+width/2,p.y+height/2]))}
function repositionAreaNames(){for(const group of [draw,referenceGroup])eachSpatialLayer(group,l=>{if(l.areaPoints)positionAreaName(l)})}

function applyBasemapOpacity(){const alpha=clampOpacity(state.settings.baseOpacity);street.setOpacity(alpha);satellite.setOpacity(alpha);for(const layer of offlineBasemapLayers.values())layer.setOpacity(alpha);land.eachLayer(l=>{l.setStyle?.({opacity:alpha,fillOpacity:.9*alpha})});street.bringToBack();satellite.bringToBack()}
function applyRouteOpacity(){routeLines.eachLayer(l=>{const name=[...routePaths].find(([,v])=>v===l)?.[0],prefs=state.settings.routeStyles?.[name]||{};l.setStyle({opacity:clampOpacity(state.settings.routeOpacity)*(prefs.opacity??1),color:prefs.color||state.settings.routeColor||'#6ed7bd'});if(state.settings.routeNames)l.bindTooltip(l.getPopup()?.getContent()?.querySelector('b')?.textContent||'',{permanent:true})});fixes.eachLayer(l=>l.setStyle?.({opacity:clampOpacity(state.settings.fixOpacity),fillOpacity:clampOpacity(state.settings.fixOpacity)}))}
function applyReferenceOpacity(){referenceGroup.getLayers().filter(l=>l.areaPoints).forEach(l=>referenceGroup.removeLayer(l));referenceGroup.eachLayer(l=>{const id=l.options.referenceId,ref=references.find(r=>r.id===id),prefs=state.settings.referenceStyles?.[id]||{};l.setStyle?.({opacity:clampOpacity(state.settings.referenceOpacity?.[id]),fillOpacity:(l instanceof L.CircleMarker?1:.025)*clampOpacity(state.settings.referenceOpacity?.[id]),color:prefs.color||ref?.color});l.unbindTooltip();if(l instanceof L.CircleMarker){const at=l.getLatLng(),i=ref.points.findIndex(p=>Math.abs(p[0]-at.lat)<1e-7&&Math.abs(p[1]-at.lng)<1e-7),name=ref.pointNames?.[i]||ref.name;l.bindTooltip(name,{permanent:nameVisible(prefs,ref.type==='polygon'?'pointNames':'names')});const el=l.getElement();if(el){el.setAttribute('role','button');el.setAttribute('aria-label',name)}}else if(ref.type==='polygon'){if(nameVisible(prefs,'areaNames'))addAreaName(referenceGroup,ref.pathPoints||ref.points,ref.name,clampOpacity(state.settings.referenceOpacity?.[id]))}else l.bindTooltip(ref.name,{permanent:prefs.names===true})})}
function updateOpacityInputs(){for(const [panel,key,label,apply] of [['basemap-panel','baseOpacity','底圖',applyBasemapOpacity],['routes-panel','routeOpacity','航路',applyRouteOpacity],['waypoints-panel','fixOpacity','航點',()=>waypointPicker.renderMap()]]){let mount=$(key+'-control');if(!mount){mount=document.createElement('div');mount.id=key+'-control';$(panel).querySelector('.section-body').prepend(mount)}mount.replaceChildren(opacityControl(label,state.settings[key],v=>{snapshot();state.settings[key]=v;apply();save()}));if(key!=='baseOpacity'){const setting={name:label,names:state.settings[key==='routeOpacity'?'routeNames':'fixNames']!==false,color:state.settings[key==='routeOpacity'?'routeColor':'fixColor']||'#75dfc8'};mount.append(layerStyle(setting,()=>{state.settings[key==='routeOpacity'?'routeNames':'fixNames']=setting.names;state.settings[key==='routeOpacity'?'routeColor':'fixColor']=setting.color;renderRoutes();waypointPicker.renderMap();save()}))}}for(const ref of references){const el=[...$('reference-list').children].find(n=>n.querySelector('label')?.textContent===ref.name);if(el&&!el.querySelector('.reference-style')){state.settings.referenceStyles||={};const prefs=state.settings.referenceStyles[ref.id]||={name:ref.name,names:false,color:ref.color};const row=layerStyle(prefs,()=>{applyReferenceOpacity();save()},ref.type==='polygon'?'split':'single');row.classList.add('reference-style');el.append(row)}}}
function eraseObject(id){const f=getObject(id);if(!f||readOnly(f.layer))return;snapshot();f.layer.objects=f.layer.objects.filter(o=>o.id!==id);selected=null;inspected=null;$('editor-panel').hidden=true;map.closePopup();renderObjects();renderLayers();save('已清除，可按復原還原')}
function inspectObject(id){const f=getObject(id);if(!f)return;inspected=id;const content=showPointPopup(f.object.name,f.object.points[0]);if(f.object.type==='point')appendPointTools(content,f.object.name,f.object.points[0]);const desc=document.createElement('p');desc.textContent=(f.object.description||'');content.append(desc);if(f.object.points.length>1&&!isCompassArc(f.object))content.append(makePointsTable(f.object.points,f.object.name));const edit=document.createElement('button');edit.textContent='編輯詳細資料';edit.onclick=()=>{map.closePopup();selectObject(id)};content.append(edit);L.popup().setLatLng(f.object.points[0]).setContent(content).openOn(map)}
function deleteLayer(id){const l=state.layers.find(l=>l.id===id);if(!l||readOnly(l)||!confirm('刪除「'+l.name+'」？可按復原取回。'))return;snapshot();state.layers=state.layers.filter(l=>l.id!==id);if(!state.layers.length)state.layers.push({id:uid(),name:'標繪圖層 1',visible:true,objects:[]});state.activeLayerId=state.layers[0].id;selected=null;$('editor-panel').hidden=true;renderLayers();renderObjects();save('已刪除圖層，可復原')}
$('delete-layer').remove();
$('redo').onclick=()=>{if(!future.length)return toast('沒有可還原的復原');closeMoveControls();const after=future.pop(),description=actionHints.get(after)||actionDescription(state,after),before=clone(state);actionHints.set(before,description);if(actionTimes.has(after))actionTimes.set(before,actionTimes.get(after));history.push(before);state=after;selected=null;inspected=null;map.closePopup();$('editor-panel').hidden=true;refreshUI();restorePreviewLabels();save('已還原：'+description)};

function angleSector(from,to){const delta=(to-from+360)%360;if(!delta)return null;const a=rad(from),b=rad(to),r=118;return`M170 170 L${170+r*Math.sin(a)} ${170-r*Math.cos(a)} A${r} ${r} 0 ${delta>180?1:0} 1 ${170+r*Math.sin(b)} ${170-r*Math.cos(b)} Z`}
$('protractor-range-form').onsubmit=e=>{e.preventDefault();const from=Number($('angle-from').value),to=Number($('angle-to').value);if(!Number.isFinite(from)||!Number.isFinite(to)||from<0||to<0||from>360||to>360||from===to)return $('angle-range-feedback').textContent='角度需介於 0–360，起點與終點不可相同';snapshot();state.instruments.protractor.ranges.push({id:uid(),name:'角度範圍',visible:true,from,to,color:$('angle-color').value});toggleInstrument('protractor',true);drawProtractor();renderRangeLists();save('已新增角度標色範圍')};
$('angle-range-clear').onclick=()=>{snapshot();state.instruments.protractor.ranges=[];drawProtractor();renderRangeLists();save()};
function renderRangeLists(){for(const name of ['ruler','protractor']){const root=$(name+'-ranges');if(!root)continue;root.replaceChildren();const title=document.createElement('p');title.textContent=(name==='ruler'?'直尺':'量角器')+' 已儲存標色';root.append(title);for(const range of state.instruments[name]?.ranges||[]){const d=document.createElement('details'),summary=document.createElement('summary');summary.textContent=range.name+' · '+(name==='ruler'?formatDistance(range.fromM)+'–'+formatDistance(range.toM):range.from+'°–'+range.to+'°');d.append(summary);const show=document.createElement('input');show.type='checkbox';show.checked=range.visible!==false;show.onchange=()=>{snapshot();range.visible=show.checked;renderInstruments();drawProtractor();save()};const label=document.createElement('input');label.value=range.name;label.setAttribute('aria-label','標色名稱');const from=document.createElement('input'),to=document.createElement('input'),color=document.createElement('input');for(const input of [from,to]){input.type='number';input.step='any'}from.value=name==='ruler'?range.fromM/factor(state.settings.unit):range.from;to.value=name==='ruler'?range.toM/factor(state.settings.unit):range.to;from.setAttribute('aria-label','已儲存範圍起點');to.setAttribute('aria-label','已儲存範圍終點');color.type='color';color.value=range.color;const apply=document.createElement('button');apply.textContent='儲存修正';apply.onclick=()=>{const a=Number(from.value),b=Number(to.value);if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||(name==='ruler'?b<=a:b<0||a>360||b>360||a===b))return toast('範圍數值不正確');snapshot();range.name=label.value.trim()||'標色範圍';range.color=color.value;if(name==='ruler'){range.fromM=a*factor(state.settings.unit);range.toM=b*factor(state.settings.unit)}else{range.from=a;range.to=b}renderRangeLists();renderInstruments();drawProtractor();save('標色範圍已儲存')};const del=document.createElement('button');del.textContent='刪除範圍';del.onclick=()=>{snapshot();state.instruments[name].ranges=state.instruments[name].ranges.filter(r=>r!==range);renderRangeLists();renderInstruments();drawProtractor();save()};const opacity=document.createElement('button');opacity.type='button';opacity.className='range-opacity';opacity.setAttribute('aria-label',(name==='ruler'?'直尺':'量角器')+' '+range.name+' 標色透明度');const paint=()=>opacity.textContent='透明度 '+Math.round(clampOpacity(range.opacity)*100)+'%';paint();opacity.onclick=()=>{snapshot();const levels=[1,.75,.5,.25],current=clampOpacity(range.opacity);range.opacity=levels[(levels.indexOf(current)+1)%levels.length];paint();renderInstruments();drawProtractor();save()};d.append(show,label,from,to,color,opacity,apply,del);root.append(d)}}}
for(const n of ['ruler','protractor']){$(n+'-reset').onclick=()=>{state.instruments[n].rotation=0;renderInstruments();save()};$(n+'-hide').onclick=()=>toggleInstrument(n,false)}
function snapProtractor(){const s=state.instruments.protractor,g=instrumentGeometry('protractor'),center=[g.cx,g.cy],angle=rad(s.rotation),tip=[g.cx+Math.sin(angle)*g.width/2,g.cy-Math.cos(angle)*g.width/2];let best=null;const candidates=[...routePaths.values(),...objectPaths.values()].filter(l=>l instanceof L.Polyline);for(const l of candidates){const flat=l.getLatLngs().flat(Infinity).filter(p=>p?.lat!==undefined);for(let i=1;i<flat.length;i++){const a=map.latLngToContainerPoint(flat[i-1]),b=map.latLngToContainerPoint(flat[i]),project=p=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p[0]-a.x)*dx+(p[1]-a.y)*dy)/(dx*dx+dy*dy||1)));return[a.x+t*dx,a.y+t*dy]};const near=project(tip),c=project(center),d=Math.hypot(tip[0]-near[0],tip[1]-near[1]),dc=Math.hypot(center[0]-c[0],center[1]-c[1]);if(d<18&&dc<25&&(!best||d+dc<best.score)){let rotation=Math.atan2(b.x-a.x,-(b.y-a.y))*180/Math.PI;if(Math.abs(angleDelta(rotation,s.rotation))>90)rotation+=180;best={score:d+dc,c,rotation}}}}if(best){s.x=best.c[0]/map.getSize().x;s.y=best.c[1]/map.getSize().y;s.rotation=best.rotation;renderInstruments();toast('量角器中心與 0° 線已貼齊直線');return true}return false}
function snapDrawing(p){let best=p,dist=17;for(const n of ['ruler','protractor']){if(!state.instruments[n].visible)continue;const g=instrumentGeometry(n),a=rad(-g.rotation),dx=p[0]-g.cx,dy=p[1]-g.cy,x=dx*Math.cos(a)-dy*Math.sin(a)+g.width/2,y=dx*Math.sin(a)+dy*Math.cos(a)+g.height/2;let q;if(n==='ruler'){const edge=Math.abs(y)<Math.abs(y-g.height)?0:g.height;q=instrumentPoint(g,Math.max(0,Math.min(g.width,x)),edge)}else{const angle=Math.atan2(p[1]-g.cy,p[0]-g.cx),r=g.width*166/340;q=[g.cx+r*Math.cos(angle),g.cy+r*Math.sin(angle)]}const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<dist){best=q;dist=d}}return best}
const airportGroup=L.layerGroup().addTo(map);let airportData=[];
const facilityContinents={AS:'亞洲',EU:'歐洲',AF:'非洲',NA:'北美洲',SA:'南美洲',OC:'大洋洲',AN:'南極洲'};
const airportCategories={civil:'民用機場',port:'民用商港'};
const airportMarkers=new Map(), airportRenderer=L.canvas({padding:.2});
const facilityLists=new Map(),facilityLimits=new Map();
const facilityKey=facility=>facility.category+':'+(facility.continent||'AS');
function airportVisible(a){
 return state.settings.airportVisibility?.[a.id]??(a.category==='civil'&&!a.region&&!!state.settings.airportsCivil);
}
function facilityStyle(facility){
 const prefs=state.settings.airportStyles||{};
 const old=prefs[facility.category+':'+(facility.region||'TW')];
 const defaults=facility.category==='port'?{color:'#2494d0'}:prefs.airportsCivil||{color:'#ffdb8f'};
 return {...defaults,...old,...prefs[facilityKey(facility)]};
}
function updateAirportMap(){
 if(!airportData.length)return;
 const bounds=map.getBounds().pad(.15),wanted=new Set();
 for(const a of airportData){
  if(!airportVisible(a)||!bounds.contains(map.mpsNearestLatLng?.(a.position)||a.position))continue;
  wanted.add(a.id);
  if(airportMarkers.has(a.id))continue;
  const style=facilityStyle(a),hasRunway=!!a.runways?.length;
  const group=L.layerGroup().addTo(airportGroup);
  const marker=L.circleMarker(a.position,{renderer:airportRenderer,radius:6*pointSize('民用／軍民合用'),color:'#173441',weight:hasRunway?0:1.5,fillColor:style.color,fillOpacity:hasRunway?0:style.opacity??1,bubblingMouseEvents:false,className:'airport-hit-point'});
  const title=a.category==='port'?a.name:a.id+' · '+a.name;
  marker.bindPopup(()=>{const popup=showPointPopup(title,a.position,a.source);appendPointTools(popup,title,a.position,a.category==='civil');if(a.category==='civil'&&!window.MPS_BUNDLE)airportWeather(popup,a.id);return popup;}).bindTooltip(a.category==='port'?a.name:a.id,{permanent:style.names===true,opacity:style.opacity??1}).addTo(group);
  marker.on('click',event=>{if(tool==='tape'){L.DomEvent.stopPropagation(event);map.closePopup();pickTape(a.position,title)}});
  marker.on('dblclick',event=>{L.DomEvent.stopPropagation(event);if(tool==='pan')revealWorkspaceItem('airport:'+a.id)});
  for(const runway of a.runways||[])L.polyline(runway.points,{renderer:airportRenderer,interactive:false,color:style.color,weight:4,opacity:style.opacity??1}).addTo(group);
  airportMarkers.set(a.id,group);
 }
 for(const [id,group] of airportMarkers)if(!wanted.has(id)){airportGroup.removeLayer(group);airportMarkers.delete(id)}
}


function renderAirports(){
 if(!airportData.length)return;
 const root=$('airport-list');
 const open=new Set([...root.querySelectorAll('details[open]')].map(node=>node.dataset.facilityGroup));
 const offsets=new Map([...root.querySelectorAll('.facility-scroll')].map(node=>[node.dataset.facilityGroup,node.scrollTop]));
 const active=document.activeElement?.dataset.facilityCheck;
 facilityLists.clear();root.replaceChildren();
 const batchToggle=(facilities,label,key)=>{
  const enabled=facilities.filter(airportVisible).length,toggle=document.createElement('input');
  toggle.type='checkbox';toggle.checked=enabled===facilities.length;toggle.indeterminate=enabled>0&&!toggle.checked;
  toggle.dataset.facilityCheck=key;toggle.setAttribute('aria-label',label+'：全部顯示或隱藏');
  toggle.onclick=event=>event.stopPropagation();
  toggle.onchange=()=>{
   state.settings.airportVisibility||={};
   for(const facility of facilities)state.settings.airportVisibility[facility.id]=toggle.checked;
   save();renderAirports();
  };
  if(active===key)requestAnimationFrame(()=>toggle.focus({preventScroll:true}));
  return toggle;
 };
 for(const [continent,regionName] of Object.entries(facilityContinents)){
  const records=airportData.filter(a=>(a.continent||'AS')===continent);
  if(!records.length)continue;
  const section=document.createElement('details'),title=document.createElement('summary');
  section.dataset.facilityGroup=continent;section.open=open.has(continent);
  title.append(batchToggle(records,regionName,continent),regionName+'（'+records.filter(airportVisible).length+'/'+records.length+'）');
  section.append(title);root.append(section);
  for(const [category,name] of Object.entries(airportCategories)){
   const facilities=records.filter(a=>a.category===category);
   if(!facilities.length)continue;
   const sectionList=document.createElement('details'),heading=document.createElement('summary'),rows=document.createElement('div');
   const key=category+':'+continent;
   sectionList.dataset.facilityGroup=rows.dataset.facilityGroup=key;
   sectionList.open=open.has(key);
   heading.append(batchToggle(facilities,regionName+' '+name,key),name+'（'+facilities.filter(airportVisible).length+'/'+facilities.length+'）');
   rows.className='facility-scroll';rows.tabIndex=0;rows.setAttribute('role','region');rows.setAttribute('aria-label',regionName+' '+name);
   const prefs=state.settings.airportStyles||={};
   const style={...facilityStyle(facilities[0]),...prefs[key],name:regionName+' '+name};
   const styleRow=layerStyle(style,()=>{prefs[key]=style;save();renderAirports()});
   sectionList.append(heading,styleRow,rows);section.append(sectionList);
   function fillRows(targetId){
    const index=targetId?facilities.findIndex(a=>a.id===targetId):-1;
    const limit=Math.max(facilityLimits.get(key)||100,index+1);
    if(rows.dataset.limit===String(limit))return;
    const scroll=rows.scrollTop||offsets.get(key)||0;
    rows.dataset.limit=String(limit);rows.replaceChildren();
    for(const a of facilities.slice(0,limit)){
     const row=document.createElement('div'),label=document.createElement('label'),check=document.createElement('input');
     check.type='checkbox';check.checked=airportVisible(a);check.dataset.facilityCheck=a.id;
     check.onchange=()=>{state.settings.airportVisibility||={};state.settings.airportVisibility[a.id]=check.checked;save();renderAirports()};
     label.append(check,document.createTextNode(a.name+' · '+(a.region||'TW')+(category==='port'?'':' · '+a.id)));
     row.dataset.workspaceKey='airport:'+a.id;
     row.append(label,makeLocateButton({key:'airport:'+a.id,name:a.name,points:[a.position],panel:'airports-panel'}));rows.append(row);
     if(active===a.id)requestAnimationFrame(()=>check.focus({preventScroll:true}));
    }
    if(limit<facilities.length){
     const more=document.createElement('button');more.type='button';more.textContent='載入更多（'+limit+'/'+facilities.length+'）';
     more.onclick=()=>{facilityLimits.set(key,limit+100);fillRows()};rows.append(more);
    }
    if(index>=0)facilityLimits.set(key,limit);
    rows.scrollTop=scroll;
   }
   facilityLists.set(key,fillRows);
   sectionList.addEventListener('toggle',()=>{if(sectionList.open)fillRows()});
   if(sectionList.open)fillRows();
  }
 }
 $('airport-count').textContent=airportData.filter(airportVisible).length+'/'+airportData.length;
 $('airports-civil').checked=!!state.settings.airportsCivil;
 airportGroup.clearLayers();airportMarkers.clear();updateAirportMap();
}
$('airports-civil').onchange=()=>{
 state.settings.airportsCivil=$('airports-civil').checked;
 state.settings.airportVisibility||={};
 for(const airport of airportData)if(!airport.region&&airport.category==='civil')delete state.settings.airportVisibility[airport.id];
 save();renderAirports();
};
const facilityDataReady=(async()=>{
 for(const file of ['airports.json?v=258','airports.json']){
  try{
   const response=await fetch(file);
   if(!response.ok)continue;
   const data=await response.json();
   const facilities=data.airports.filter(item=>['civil','port'].includes(item.category));
   if(!facilities.length)continue;
   airportData=facilities;renderAirports();return true;
  }catch{}
 }
 toast('機場與港口資料尚未載入');return false;
})();
function altitudeText(m){return state.settings.altitudeUnit==='m'?m.toFixed(precision('m',0))+' m':(m/0.3048).toFixed(precision('ft',0))+' feet'}
let terrainRegions=[],terrainDB=null,currentHeight=null,heightMode='',lastHeightPosition=null,elevationAbort=null;
const altitudeLabel=document.createElement('strong');altitudeLabel.id='cursor-altitude';altitudeLabel.textContent='高度 —';const inline=document.createElement('div');inline.className='cursor-inline';$('position').before(inline);inline.append($('position'),altitudeLabel);
const cursorIcon=L.marker(lastCursor,{interactive:false,keyboard:false,zIndexOffset:1000,icon:L.divIcon({className:'cursor-location',html:'⊙',iconSize:[18,18],iconAnchor:[9,9]})}).addTo(map);const cursorReadout=L.tooltip({permanent:true,direction:'right',offset:[13,0],className:'cursor-readout',interactive:false});cursorIcon.bindTooltip(cursorReadout);let appliedCursorMode='';cursorReady=true;
function paintCursorHeight(){lastHeightPosition=[...lastCursor];altitudeLabel.textContent=!Number.isFinite(currentHeight)||currentHeight< -11000||currentHeight>9000?'無資料':currentHeight<0?'深度 '+altitudeText(-currentHeight):'地形 '+altitudeText(currentHeight)+' · '+heightMode;altitudeLabel.title=heightMode;applyCursorDisplay();if(cursorVisibility(state.settings.cursorDisplay).mode!=='off')cursorIcon.setLatLng(lastCursor);placeCursorReadout()}function placeCursorReadout(){const hud=$('cursor-floating-hud');if(!hud)return;hud.hidden=appliedCursorMode!=='right';if(hud.hidden)return;const longitude=hud.querySelector('[data-cursor-longitude]'),latitude=hud.querySelector('[data-cursor-latitude]'),height=hud.querySelector('[data-cursor-height]');longitude.textContent='經度 '+formatCoordinate(lastCursor[1],false);latitude.textContent='緯度 '+formatCoordinate(lastCursor[0],true);height.textContent=!Number.isFinite(currentHeight)||currentHeight< -11000||currentHeight>9000?'無資料':currentHeight<0?'深度 '+altitudeText(-currentHeight):'地形 '+altitudeText(currentHeight)+' · '+heightMode;hud.title=heightMode;const anchor=map.latLngToContainerPoint(lastCursor),root=map.getContainer().getBoundingClientRect(),r=hud.getBoundingClientRect(),obstacles=[];for(const node of document.querySelectorAll('header,#workspace,#operation-guide,.instrument:not([hidden]),#ruler-contact-info:not([hidden]),.leaflet-popup')){const b=node.getBoundingClientRect();if(b.width&&b.height)obstacles.push({x:b.left,y:b.top,w:b.width,h:b.height})}const pos=placeCursorBox({x:anchor.x+root.left,y:anchor.y+root.top},{w:innerWidth,h:innerHeight},{w:r.width,h:r.height},obstacles);hud.style.left=pos.x+'px';hud.style.top=Math.max(document.querySelector('header').offsetHeight+5,pos.y)+'px'}
const altLabel=document.createElement('label');altLabel.textContent='高度單位';const altSelect=document.createElement('select');altSelect.id='altitude-unit';altSelect.innerHTML='<option value="ft">feet</option><option value="m">公尺 m</option>';altSelect.value=state.settings.altitudeUnit||'ft';altSelect.onchange=()=>{state.settings.altitudeUnit=altSelect.value;paintCursorHeight();refreshTerrainLabels();save()};$('settings-panel').querySelector('.section-body').append(altLabel,altSelect);
const attribution=document.createElement('a');attribution.href='https://open-meteo.com/en/docs/elevation-api';attribution.target='_blank';attribution.rel='noopener';attribution.textContent='Open-Meteo / Copernicus GLO-90；離線高度依下載網格插值';$('settings-panel').querySelector('.section-body').append(attribution);
const terrainPanel=document.createElement('details');terrainPanel.id='terrain-panel';terrainPanel.innerHTML='<summary>離線地形高度 <span id="terrain-count">0 區</span></summary><div class="section-body"><label for="terrain-region">下載範圍</label><select id="terrain-region"><option value="taiwan">台灣周邊（21–26.5°N，119–123°E）</option><option value="view">目前地圖範圍</option></select><label for="terrain-step">地形瓦片精細度</label><select id="terrain-step"><option value="0.05">約 5.5 km（0.05°）</option><option value="0.01">約 1.1 km（0.01°）</option><option value="0.005">約 550 m（0.005°）</option></select><p>下載整區後，離線可查區內任意位置；以相鄰網格插值估算。山區細節受網格間距影響。較細網格請縮小下載範圍。單區最多 30,000 個網格點。</p><div class="row"><button id="terrain-download">下載區域高度</button><button id="terrain-cancel" hidden>取消下載</button></div><p id="terrain-progress" role="status"></p><div id="terrain-regions"></div></div>';$('settings-panel').before(terrainPanel);
function lookupOfflineHeight(lat,lng){for(const region of terrainRegions.filter(r=>r.values).sort((a,b)=>a.step-b.step)){const elevation=sampleGrid(region,lat,lng);if(elevation!==null)return{elevation,region}}return null}
function renderTerrainRegions(){$('terrain-count').textContent=terrainRegions.length+' 區';$('terrain-regions').replaceChildren();for(const r of terrainRegions){const row=document.createElement('div'),text=document.createElement('p'),del=document.createElement('button');text.textContent=r.name+' · '+r.step+'° 網格 · '+r.rows+' × '+r.cols+' · '+r.date;del.textContent='刪除此區高度';del.onclick=async()=>{await terrainDB.remove(r.id);terrainRegions=terrainRegions.filter(g=>g.id!==r.id);const used=new Set(terrainRegions.flatMap(g=>g.tileIds||[]));for(const id of r.tileIds||[])if(!used.has(id)){await terrainDB.removeTile(id);terrainDecoded.delete(id)}renderTerrainRegions()};row.append(text,del);$('terrain-regions').append(row)}}
openElevationStore().then(async db=>{terrainDB=db;terrainRegions=await db.all();renderTerrainRegions();const hit=await offlineTileHeight(...lastCursor)||lookupOfflineHeight(...lastCursor);if(hit){currentHeight=hit.elevation;heightMode=hit.region.z?'離線地形 z'+hit.region.z:'離線網格';paintCursorHeight()}}).catch(()=>$('terrain-progress').textContent='此瀏覽器無法開啟離線高度儲存空間');
$('terrain-cancel').onclick=()=>elevationAbort?.abort();
let altitudeTimer,altitudeRequest=0;paintCursorHeight();
let terrainWriteWarning=false;const terrainDecoded=new Map(),terrainPending=new Map();
async function terrainTile(z,x,y,online=true,signal,requireStored=false){const id=z+'/'+x+'/'+y,key=id+(requireStored?':persisted':'');if(terrainDecoded.has(id)&&!requireStored)return terrainDecoded.get(id);if(terrainPending.has(key))return terrainPending.get(key);const pending=(async()=>{let stored=await terrainDB?.tile(id);if(!stored){if(!online)return null;const response=await fetch('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+id+'.png',{signal});if(!response.ok)throw Error('地形瓦片 '+response.status);stored={id,blob:await response.blob()};try{await terrainDB?.putTile(stored)}catch(error){if(requireStored)throw error;if(!terrainWriteWarning){terrainWriteWarning=true;$('terrain-progress').textContent='此裝置未能儲存新的高度瓦片；既有資料保留，線上查詢繼續。請先備份並檢查儲存空間。'}}}const tile=await decodeTerrainBlob(stored.blob);terrainDecoded.set(id,tile);if(terrainDecoded.size>40)terrainDecoded.delete(terrainDecoded.keys().next().value);return tile})();terrainPending.set(key,pending);try{return await pending}finally{terrainPending.delete(key)}}
async function offlineTileHeight(lat,lng){if(!terrainDB)return null;const regions=terrainRegions.filter(r=>r.z&&lat>=r.south&&lat<=r.north&&lng>=r.west&&lng<=r.east).sort((a,b)=>b.z-a.z);for(const r of regions){const p=terrainCoordinate(lat,lng,r.z),tile=await terrainTile(r.z,p.x,p.y,false);if(tile){const elevation=sampleTerrainTile(tile,p.u,p.v);if(elevation!==null)return{elevation,region:r}}}return null}
$('terrain-step').innerHTML='<option value="8">約 550 m 像素（z8，台灣周邊 20 塊）</option><option value="10">約 140 m 像素（z10）</option><option value="12">約 35 m 像素（z12）</option>';
const terrainNote=$('terrain-step').nextElementSibling;terrainNote.textContent='整區地形瓦片下載後，離線可查詢區內任意位置。像素大小以台灣緯度估算，來源精度因地區而異；單區最多 400 塊，較細資料請縮小範圍。高度可含海平面以下負值。';
attribution.href='https://registry.opendata.aws/terrain-tiles/';attribution.textContent='AWS Terrain Tiles / Mapzen · USGS SRTM、GMTED2010 · NOAA ETOPO1';
renderTerrainRegions=function(){$('terrain-count').textContent=terrainRegions.length+' 區';$('terrain-regions').replaceChildren();for(const r of terrainRegions){const row=document.createElement('div'),text=document.createElement('p'),del=document.createElement('button');text.textContent=r.name+' · '+(r.z?'z'+r.z+' · '+r.tileIds.length+' 塊':r.step+'° 網格')+' · '+r.date;del.textContent='刪除此區高度';del.onclick=async()=>{await terrainDB.remove(r.id);terrainRegions=terrainRegions.filter(g=>g.id!==r.id);const used=new Set(terrainRegions.flatMap(g=>g.tileIds||[]));for(const id of r.tileIds||[])if(!used.has(id)){await terrainDB.removeTile(id);terrainDecoded.delete(id)}renderTerrainRegions()};row.append(text,del);$('terrain-regions').append(row)}};
$('terrain-download').onclick=async()=>{if(offlineBundle)return;if(!terrainDB)return toast('離線儲存空間尚未準備完成');if(!navigator.onLine)return toast('請先連線下載區域高度');const b=map.getBounds(),view=$('terrain-region').value==='view',z=Number($('terrain-step').value),south=view?Math.max(-85,b.getSouth()):21,north=view?Math.min(85,b.getNorth()):26.5,west=view?Math.max(-180,b.getWest()):119,east=view?Math.min(180,b.getEast()):123,a=terrainCoordinate(north,west,z),c=terrainCoordinate(south,east,z),total=(c.x-a.x+1)*(c.y-a.y+1);if(total>400||total<1)return $('terrain-progress').textContent='此區需要 '+total.toLocaleString()+' 塊；請放大地圖縮小範圍或選擇較粗資料';const controller=new AbortController();elevationAbort=controller;$('terrain-download').disabled=true;$('terrain-cancel').hidden=false;const tileIds=[];try{for(let y=a.y;y<=c.y;y++)for(let x=a.x;x<=c.x;x++){if(controller.signal.aborted)throw new DOMException('Cancelled','AbortError');await terrainTile(z,x,y,true,controller.signal,true);tileIds.push(z+'/'+x+'/'+y);$('terrain-progress').textContent='下載中 '+tileIds.length+' / '+total+' 塊（'+Math.round(tileIds.length/total*100)+'%）'}const region={id:uid(),name:view?'地圖範圍 '+south.toFixed(2)+','+west.toFixed(2):'台灣周邊',south,north,west,east,z,tileIds,date:new Date().toLocaleDateString('zh-TW')};await terrainDB.put(region);terrainRegions.push(region);renderTerrainRegions();$('terrain-progress').textContent='區域下載完成，離線可查詢區內任意位置';navigator.storage?.persist?.().catch(()=>{});const hit=await offlineTileHeight(...lastCursor);if(hit){currentHeight=hit.elevation;heightMode='離線地形 z'+hit.region.z;paintCursorHeight()}}catch(error){$('terrain-progress').textContent=error.name==='AbortError'?'已取消；已下載的瓦片保留，再次下載會接續使用':'下載未完成：'+error.message+'。已完成的瓦片保留，可重試。'}finally{$('terrain-download').disabled=false;$('terrain-cancel').hidden=true;elevationAbort=null}};
function requestCursorHeight(lat,lng){if(cursorVisibility(state.settings.cursorDisplay).mode==='off'){++altitudeRequest;clearTimeout(altitudeTimer);return}const request=++altitudeRequest;lastCursor=[lat,lng];updateCursor();currentHeight=null;heightMode='';queueCursorPaint();clearTimeout(altitudeTimer);altitudeTimer=setTimeout(async()=>{let hit;try{hit=await offlineTileHeight(lat,lng)||lookupOfflineHeight(lat,lng);if(!hit){const p=terrainCoordinate(lat,lng,10),tile=await terrainTile(10,p.x,p.y,false);if(tile){const elevation=sampleTerrainTile(tile,p.u,p.v);if(elevation!==null)hit={elevation,region:{z:10}}}}if(!hit&&navigator.onLine&&!window.MPS_BUNDLE&&!location.search.includes('mps-offline-test=1')){const z=10,p=terrainCoordinate(lat,lng,z),tile=await terrainTile(z,p.x,p.y,true);const elevation=sampleTerrainTile(tile,p.u,p.v);if(elevation!==null)hit={elevation,region:{z},online:true}}if(request===altitudeRequest){currentHeight=hit?.elevation??null;heightMode=hit?(hit.online?'線上 AWS z10':hit.region.z?'離線地形 z'+hit.region.z:'離線網格'):'未下載此區';paintCursorHeight()}}catch{if(request===altitudeRequest){currentHeight=null;heightMode='無資料';paintCursorHeight()}}},100)}
const scheduleCursorHeight=frameTask(e=>requestCursorHeight(e.latlng.lat,standardLongitude(e.latlng.lng)));map.on('mousemove click',scheduleCursorHeight);
bindTouchCursor({element:map.getContainer(),position:(x,y)=>map.containerPointToLatLng([x,y]),onPosition:p=>scheduleCursorHeight({latlng:p})});
window.addEventListener('pageshow',()=>requestCursorHeight(...lastCursor));document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestCursorHeight(...lastCursor)});

const fine=document.createElement('div');fine.className='row';for(const [label,delta] of [['− 微縮',-.25],['＋ 微放',.25]]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>map.setZoom(map.getZoom()+delta);fine.append(b)}$('basemap-panel').querySelector('.section-body').append(fine);map.options.zoomSnap=.25;map.options.zoomDelta=.25;
$('waypoint-distances').checked=!!state.settings.waypointDistances;$('waypoint-distances').onchange=()=>{state.settings.waypointDistances=$('waypoint-distances').checked;waypointPicker.renderMap();save()};
$('link-point').onclick=()=>{const f=getObject();if(!f||f.object.type!=='point')return toast('請先選取標記點');const name=$('point-from').value.trim();const start=waypointPicker.getPoints().find(p=>p.name===name)?.position||state.layers.flatMap(l=>l.objects).find(o=>o.type==='point'&&o.name===name)?.points[0];if(!start)return toast('找不到起點航點／標記');snapshot();f.object.pointKind=$('point-kind').value;f.object.fromPoint=name;const before=$('point-before').value;if(before!==''){const nm=Number(before);if(!Number.isFinite(nm)||nm<0)return toast('距離無效');f.object.points[0]=[start[0]-nm*1852/111195.08,start[1],f.object.points[0][2]||0]}f.object.beforeNM=before===''?null:Number(before);const points=[clone(start),clone(f.object.points[0])];f.layer.objects=f.layer.objects.filter(o=>o.connectionTo!==f.object.id);f.layer.objects.push({id:uid(),connectionTo:f.object.id,type:'line',name:name+' → '+f.object.name,measureDistance:true,description:'航路／飛行標記連線',points,color:f.object.color});renderObjects();renderLayers();$('object-coords').value=vertexText(f.object.points);showHandles(f.object);save('已儲存標記用途與連線距離')};
function saveLibrary(){const entries=JSON.parse(workspaceStorage.getItem('map-project-library')||'[]'),name=$('project-title')?.value.trim()||'地圖專案';const previous=entries.find(p=>p.name===name);if(previous)previous.state=captureCompleteProject();else entries.push({id:uid(),name,state:captureCompleteProject()});workspaceStorage.setItem('map-project-library',JSON.stringify(entries));renderLibrary()}
const projectName=document.createElement('input');projectName.id='project-title';projectName.placeholder='專案名稱';projectName.value='地圖專案';const storeProject=document.createElement('button');storeProject.textContent='儲存此裝置專案';storeProject.onclick=()=>{saveLibrary();save('專案已儲存')};$('project-library').before(projectName,storeProject);
function renderLibrary(){const root=$('project-library');root.replaceChildren();for(const entry of JSON.parse(workspaceStorage.getItem('map-project-library')||'[]')){const row=document.createElement('div');row.className='row';const open=document.createElement('button');open.textContent='開啟／編輯 '+entry.name;open.onclick=()=>{snapshot();state=validateProject(clone(entry.state));projectName.value=entry.name;refreshUI();restoreLayout();restoreCompleteProject();save()};const del=document.createElement('button');del.textContent='刪除';del.onclick=()=>{const entries=JSON.parse(workspaceStorage.getItem('map-project-library')||'[]').filter(p=>p.id!==entry.id);workspaceStorage.setItem('map-project-library',JSON.stringify(entries));renderLibrary()};row.append(open,del);root.append(row)}}renderLibrary();
function emptyProject(){snapshot();state.layers=[{id:uid(),name:'標繪圖層 1',visible:true,objects:[]}];state.activeLayerId=state.layers[0].id;selected=null;$('editor-panel').hidden=true;refreshUI();save('已建立空白專案；可使用復原還原')}
$('project-new').onclick=()=>{saveLibrary();emptyProject()};$('project-delete').onclick=emptyProject;





$('editor-panel').addEventListener('toggle',()=>{if(!$('editor-panel').open){handles.clearLayers();selected=null;inspected=null;map.closePopup();renderObjects()}});


const rulerSnapLabel=document.createElement('label'),rulerSnapToggle=document.createElement('input');rulerSnapToggle.type='checkbox';rulerSnapToggle.id='ruler-snap';rulerSnapToggle.checked=state.settings.rulerSnap!==false;rulerSnapLabel.append(rulerSnapToggle,document.createTextNode('尺規 0 點與直尺中段吸附航點／標記'));$('settings-panel').querySelector('.section-body').append(rulerSnapLabel);rulerSnapToggle.onchange=()=>{state.settings.rulerSnap=rulerSnapToggle.checked;renderInstruments();save()};
function snapRuler(){if(state.settings.rulerSnap===false)return;const locations=visibleSnapPoints().map(p=>p.position),unique=new Map();for(const p of locations){const at=map.latLngToContainerPoint(p);unique.set(p[0]+','+p[1],[at.x,at.y])}const size=map.getSize(),result=snapRulerEndpoints(instrumentGeometry('ruler'),[...unique.values()],24,Math.min(size.x*2,1440));if(!result)return;const s=state.instruments.ruler;s.x=result.cx/size.x;s.y=result.cy/size.y;s.rotation=result.rotation;s.scale=result.width/instrumentSizes.ruler.width;renderInstruments();toast(result.ends===2?'直尺兩端已分別吸附至兩個點':'直尺端點已吸附至鄰近點')}

function applyCursorDisplay(){const visibility=cursorVisibility(state.settings.cursorDisplay);if(appliedCursorMode===visibility.mode)return;appliedCursorMode=visibility.mode;const footer=$('position').closest('.bottom'),wrap=map.getContainer().parentElement;footer.hidden=!visibility.bottom;wrap.classList.toggle('cursor-no-footer',!visibility.bottom);if(visibility.mode!=='off'){cursorIcon.setLatLng(lastCursor);if(!map.hasLayer(cursorIcon))cursorIcon.addTo(map)}else if(map.hasLayer(cursorIcon))map.removeLayer(cursorIcon);renderAxes();updateScale()}
const cursorModeLabel=document.createElement('label');cursorModeLabel.htmlFor='cursor-display';cursorModeLabel.textContent='游標座標顯示方式';const cursorModeSelect=document.createElement('select');cursorModeSelect.id='cursor-display';for(const [value,text] of [['off','OFF'],['right','游標右方'],['bottom','地圖最底方']]){const option=document.createElement('option');option.value=value;option.textContent=text;cursorModeSelect.append(option)}cursorModeSelect.value=cursorVisibility(state.settings.cursorDisplay).mode;cursorModeSelect.onchange=()=>{state.settings.cursorDisplay=cursorModeSelect.value;requestCursorHeight(...lastCursor);paintCursorHeight();save('游標座標顯示方式已儲存')};$('settings-panel').querySelector('.section-body').prepend(cursorModeLabel,cursorModeSelect);

const rulerInfo=document.createElement('div');rulerInfo.id='ruler-contact-info';rulerInfo.className='ruler-contact-info';rulerInfo.hidden=true;$('ruler').parentElement.append(rulerInfo);const rulerList=document.createElement('div');rulerList.id='ruler-contact-list';const rulerDetails=document.createElement('details'),rulerSummary=document.createElement('summary');rulerSummary.textContent='吸附點詳細距離（由直尺 0 點量起）';rulerDetails.append(rulerSummary,rulerList);$('ruler-panel').querySelector('.section-body').prepend(rulerDetails);
const boxEditor=createBoxPointEditor($('box-point-rows'));boxEditor.load([]);$('box-add-point').onclick=()=>boxEditor.add();
refreshUI();try{if(workspaceStorage.getItem('map-sidebar-collapsed')==='true')collapseWorkspace(true)}catch{}
const initialDataReady=Promise.all([fetch('world.json?v=191').then(r=>{if(!r.ok)throw Error('底圖資料');return r.json()}),fetch('routes.json?v=191').then(r=>{if(!r.ok)throw Error('航路資料');return r.json()}),fetch('references.json?v=191').then(r=>{if(!r.ok)throw Error('參考圖層');return r.json()}),fetch('navaids.json?v=191').then(r=>{if(!r.ok)throw Error('航點資料');return r.json()})]).then(([world,data,refs,navaids])=>{L.geoJSON(world,{pane:'basePane',style:{color:'#567687',weight:1,fillColor:'#1b3745',fillOpacity:.9},onEachFeature:(feature,layer)=>layer.bindTooltip(feature.properties.NAME||feature.properties.ADMIN||'')}).addTo(land);routes=data.routes;references=refs.layers;waypointPicker.setSources(routes,navaids);$('source').href=data.source;refreshUI();save();$('notice').textContent=initialWarning||`已載入 ${routes.length} 條航路、8 座 VOR/DME、ADIZ、海峽中線及官方領海基線。${repairedRegionCount?' 已依原始輸入點校正 '+repairedRegionCount+' 個舊外框。':''}`;return true;}).catch(e=>toast('部分圖層載入失敗：'+e.message+'；可繼續本機標繪'));








function enableDistanceDrag(line,o){const label=line.getTooltip();if(!label||o.points.length<2)return;const path=o.points;
 const at=t=>pointAlongScreenPath(path,t,p=>map.latLngToContainerPoint(p),p=>map.containerPointToLatLng(p));
 const position=()=>label.setLatLng(at(o.distanceLabelPosition??.5));line.on('tooltipopen',position);position();label.options.mpsDistancePoints=path;label.options.mpsDistanceKey=o.id||label.options.mpsLabelKey;label.options.mpsCategory='distance';const el=label.getElement();if(!el)return;distanceRecords.set(el,o);el.dataset.distanceDrag='1';el.classList.add('distance-drag-target');attachMoveLabel(label,map);el.addEventListener('click',e=>{e.stopPropagation();if(o.id)selectObject(o.id)});
}

const pointMount=document.createElement('div');$('coordinate-form').prepend(pointMount);const pointEditor=createBoxPointEditor(pointMount);pointEditor.add();for(const el of pointMount.querySelectorAll('button'))el.remove();for(const id of ['latitude','longitude','point-name']){const input=$(id);input.required=false;input.hidden=true;document.querySelector('label[for="'+id+'"]')?.setAttribute('hidden','')}
const themeButton=document.createElement('button');themeButton.className='icon-button';themeButton.setAttribute('aria-label','切換 Dark Mode / Bright Mode');themeButton.title='切換 Dark Mode / Bright Mode';const applyTheme=()=>{queueMicrotask(()=>riverController?.syncTheme());document.body.classList.toggle('bright-mode',state.settings.theme==='bright');themeButton.innerHTML=reviewIcon(state.settings.theme==='bright'?'sun':'moon');themeButton.setAttribute('aria-pressed',String(state.settings.theme==='bright'))};themeButton.onclick=()=>{state.settings.theme=state.settings.theme==='bright'?'dark':'bright';applyTheme();save()};document.querySelector('.toolbar').append(themeButton);applyTheme();map.attributionControl.setPosition('bottomleft');

// Position the draggable scale in map coordinates, independent of attribution.
const scaleHost=map.getContainer();scaleHost.append(scaleElement);scaleElement.classList.add('draggable-scale');L.DomEvent.disableClickPropagation(scaleElement);L.DomEvent.disableScrollPropagation(scaleElement);let scaleDrag=null;
function positionScale(){const size=map.getSize(),w=scaleElement.offsetWidth,h=scaleElement.offsetHeight,axis=$('longitude-axis').getBoundingClientRect(),box=scaleHost.getBoundingClientRect(),bottomLimit=Math.min(size.y-h-6,axis.top-box.top-h-8);const saved=state.settings.scalePosition;const x=Math.max(44,Math.min(size.x-w-8,saved?saved.x*size.x:size.x-w-12)),y=Math.max(8,Math.min(bottomLimit,saved?saved.y*size.y:bottomLimit-32));scaleElement.style.left=x+'px';scaleElement.style.top=y+'px'}
scaleElement.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const rect=scaleElement.getBoundingClientRect();scaleDrag={dx:e.clientX-rect.left,dy:e.clientY-rect.top,pan:map.dragging.enabled()};map.dragging.disable();scaleElement.setPointerCapture(e.pointerId)});
scaleElement.addEventListener('pointermove',e=>{if(!scaleDrag)return;e.preventDefault();const box=scaleHost.getBoundingClientRect(),size=map.getSize();state.settings.scalePosition={x:(e.clientX-box.left-scaleDrag.dx)/size.x,y:(e.clientY-box.top-scaleDrag.dy)/size.y};positionScale()});
function finishScale(){if(!scaleDrag)return;const pan=scaleDrag.pan;scaleDrag=null;if(pan)map.dragging.enable();save()}
scaleElement.addEventListener('pointerup',finishScale);scaleElement.addEventListener('pointercancel',finishScale);map.on('resize zoomend moveend',positionScale);if(typeof ResizeObserver==='function')new ResizeObserver(positionScale).observe(scaleElement);positionScale();

function precision(key,fallback){const n=state.settings.precision?.[key];return Number.isInteger(n)&&n>=0&&n<=8?n:fallback}
function dms(value,lat){const digits=precision('seconds',1),unit=10**digits,total=Math.round(Math.abs(value)*3600*unit),degree=Math.floor(total/(3600*unit)),minute=Math.floor(total%(3600*unit)/(60*unit)),seconds=(total%(60*unit)/unit).toFixed(digits);return degree+'°'+String(minute).padStart(2,'0')+'′'+seconds.padStart(digits?digits+3:2,'0')+'″'+(lat?(value<0?'S':'N'):(value<0?'W':'E'))}
const precisionPanel=document.createElement('fieldset');const precisionTitle=document.createElement('legend');precisionTitle.textContent='顯示小數位數';precisionPanel.append(precisionTitle);for(const [key,title,fallback]of [['nm','海里 NM',3],['km','公里 km',3],['mi','英里 mi',3],['m','公尺 m',1],['ft','高度 feet',0],['decimal','十進位經緯度',6],['seconds','度分秒：秒',1]]){const label=document.createElement('label');label.textContent=title;const select=document.createElement('select');select.setAttribute('aria-label',title+'小數位數');for(let n=0;n<=8;n++){const option=document.createElement('option');option.value=n;option.textContent=n+' 位';select.append(option)}select.value=precision(key,fallback);select.onchange=()=>{state.settings.precision||={};state.settings.precision[key]=Number(select.value);save();refreshUI();paintCursorHeight();positionScale()};label.append(select);precisionPanel.append(label)}$('settings-panel').querySelector('.section-body').append(precisionPanel);

const sourceFooter=document.createElement('div');sourceFooter.className='source-footer';sourceFooter.append(map.attributionControl.getContainer());

function bearing(a,b){const x=rad(a[0]),y=rad(b[0]),d=rad(b[1]-a[1]);return Math.atan2(Math.sin(d)*Math.cos(y),Math.cos(x)*Math.sin(y)-Math.sin(x)*Math.cos(y)*Math.cos(d))*180/Math.PI}
function destination(a,heading,metres,alt=0){const d=metres/6371008.8,p=rad(a[0]),l=rad(a[1]),h=rad(heading),q=Math.asin(Math.sin(p)*Math.cos(d)+Math.cos(p)*Math.sin(d)*Math.cos(h)),r=l+Math.atan2(Math.sin(h)*Math.sin(d)*Math.cos(p),Math.cos(d)-Math.sin(p)*Math.sin(q));return[q*180/Math.PI,((r*180/Math.PI+540)%360)-180,alt]}
function visibleSnapPoints(){const pts=[...waypointPicker.getVisiblePoints().map(p=>({name:p.name,position:p.position}))];if(state.settings.routes)for(const r of routes)if(selectedRouteNames().has(r.name))for(const p of r.points)pts.push({name:p.name,position:[p.lat,p.lng,0]});for(const l of state.layers)if(l.visible&&(l.opacity??1)>0)for(const o of l.objects)if(o.visible!==false)for(let i=0;i<o.points.length;i++)pts.push({name:objectVertexName(o,i),position:o.points[i]});for(const r of references)if(state.settings.referenceVisibility?.[r.id]!==false)r.points.forEach((p,i)=>pts.push({name:r.pointNames?.[i]||r.name,position:p}));for(const a of airportData)if(airportVisible(a))pts.push({name:a.id,position:a.position});return pts}
function pointSize(name){return state.settings.pointSizes?.[name]??1}
function opacityControl(name,value,apply){const row=document.createElement('div');row.className='row';const size=document.createElement('button');const paint=()=>size.textContent='點大小 '+Math.round(pointSize(name)*100)+'%';paint();size.onclick=()=>{snapshot();state.settings.pointSizes||={};const sizes=[1,.75,.5,.25];state.settings.pointSizes[name]=sizes[(sizes.indexOf(pointSize(name))+1)%4];paint();save();renderObjects();renderRoutes();renderReferences();renderAirports()};row.append(originalOpacityControl(name,value,apply),size);return row}
const detailPointRoot=document.createElement('div');detailPointRoot.id='detail-point-rows';$('object-coords').before(detailPointRoot);$('object-coords').hidden=true;$('object-coords').nextElementSibling.hidden=true;
let detailRows=[];
function loadDetailPoints(object){symbolField.hidden=object.type!=='point';symbolField.lastChild.value=object.symbol||'';detailPointRoot.replaceChildren();detailRows=[];detailPointRoot.readCurve=null;if(isCompassArc(object)&&object.compassArc){curveEditor(object);distancePanel.hidden=true;return}if(isCompassArc(object)){const note=document.createElement('p');note.textContent='單一弧線物件；可修改名稱、備註、顏色及所屬圖層，不建立獨立取樣標記。';detailPointRoot.append(note);distancePanel.hidden=true;return}object.points.forEach((p,i)=>{const card=document.createElement('fieldset'),root=document.createElement('div');card.append(root);detailPointRoot.append(card);const editor=createBoxPointEditor(root);editor.setDecimal(state.settings.format==='decimal');const props=object.pointProperties?.[i]||{},row=editor.add(p,props.name||objectVertexName(object,i));root.querySelector('button')?.remove();if(root.querySelector('legend'))root.querySelector('legend').textContent='座標點 '+(i+1);const inputs={};for(const [key,label,type,value]of [['kind','用途','select',props.kind||'normal'],['altitude','地表高度（圖資自動更新）','number',p[2]||0],['color','點顏色','color',resolvePointColor(object,getObject(object.id)?.layer,i)],['description','點備註','text',props.description||'']]){const wrap=document.createElement('label');wrap.textContent=label;const input=document.createElement(type==='select'?'select':'input');input.setAttribute('aria-label','點 '+(i+1)+' '+label);if(type==='select'){for(const [v,t]of [['normal','一般'],['route','航路'],['flight','飛行']]){const o=document.createElement('option');o.value=v;o.textContent=t;input.append(o)}}else{input.type=type;if(type==='number')input.step='any'}input.value=value;if(key==='altitude'){input.type='text';input.readOnly=true;input.dataset.terrainReadonly='true';bindTerrainHeight(input,p,true);}if(key==='color'){input.dataset.initialColor=value;input.oninput=input.onchange=()=>{delete input.dataset.inheritColor;input.dataset.editOrder=String(++pointColorEditSequence)};input.title='修改此點時，我的圖層內相同經緯度的點會同步顏色'}wrap.append(input);card.append(wrap);inputs[key]=input}for(const field of root.querySelectorAll('input[type=number],select'))field.addEventListener('change',()=>{try{const next=editor.read()[0].position;bindTerrainHeight(inputs.altitude,next,true);}catch{}});detailRows.push({editor,inputs,originalProperties:clone(props)})});distancePanel.hidden=!object.tapeMeasure;if(object.tapeMeasure){distanceInput.value=(distance(object.points[0],object.points[1])/factor(state.settings.unit)).toFixed(precision(state.settings.unit,3));distanceLock.checked=object.distanceLocked===true;distanceUnit.textContent=state.settings.unit.toUpperCase()}}
function readDetailPoints(){const current=getObject()?.object;if(isCompassArc(current))return current.points.map((p,i)=>({position:[...p],properties:current.pointProperties?.[i]||{}}));return detailRows.map(({editor,inputs,originalProperties={}})=>{const vertex=editor.read()[0];vertex.properties={...clone(originalProperties),name:vertex.name,kind:inputs.kind.value,description:inputs.description.value};if(inputs.color.dataset.inheritColor==='true')delete vertex.properties.color;else if(inputs.color.value!==inputs.color.dataset.initialColor||inputs.color.dataset.editOrder){vertex.properties.color=inputs.color.value;vertex.colorChanged=true;vertex.colorChangeOrder=Number(inputs.color.dataset.editOrder)||0}return vertex})}
const distancePanel=document.createElement('fieldset');distancePanel.hidden=true;distancePanel.innerHTML='<legend>鐵捲尺距離</legend>';const distanceLock=document.createElement('input');distanceLock.type='checkbox';const lockLabel=document.createElement('label');lockLabel.append(distanceLock,document.createTextNode('鎖定距離'));const distanceInput=document.createElement('input');distanceInput.type='number';distanceInput.min='.000001';distanceInput.step='any';distanceInput.setAttribute('aria-label','鐵捲尺距離');const distanceUnit=document.createElement('span'),distanceApply=document.createElement('button');distanceApply.textContent='套用距離';distanceApply.onclick=()=>{const f=getObject();if(!f?.object.tapeMeasure)return;const m=Number(distanceInput.value)*factor(state.settings.unit);if(!(m>0&&m<20000000))return toast('請輸入大於 0 且小於地球半周長的距離');snapshot();const o=f.object;o.points[1]=destination(o.points[0],bearing(o.points[0],o.points[1]),m,o.points[1][2]);o.lockedDistanceM=m;o.distanceLocked=distanceLock.checked;save();selectObject(o.id)};distanceLock.onchange=()=>{const f=getObject();if(!f)return;snapshot();f.object.distanceLocked=distanceLock.checked;f.object.lockedDistanceM=distance(f.object.points[0],f.object.points[1]);save()};distancePanel.append(lockLabel,distanceInput,distanceUnit,distanceApply);detailPointRoot.before(distancePanel);
const sourceDialog=document.createElement('dialog');
sourceDialog.id='sources-dialog';
sourceDialog.setAttribute('aria-labelledby','sources-title');
sourceDialog.innerHTML='<form method="dialog"><button aria-label="關閉圖資來源">×</button></form><h2 id="sources-title">圖資來源與授權</h2><div id="sources-content"></div><p><a href="data-sources.html" target="_blank" rel="noopener">完整來源與授權</a></p>';
document.body.append(sourceDialog);
const sourcesButton=document.createElement('button');
sourcesButton.type='button';
sourcesButton.className='map-sources-toggle';
sourcesButton.textContent='ⓘ';
sourcesButton.title='圖資來源與授權';
sourcesButton.setAttribute('aria-label',sourcesButton.title);
sourcesButton.setAttribute('aria-haspopup','dialog');
document.querySelector('.map-wrap').append(sourcesButton);
function renderBasemapSources(){
 const osm='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>（ODbL）';
 const sources=[
  [street,'街道圖',osm],
  [satellite,'衛星圖','<a href="https://doc.arcgis.com/en/data-appliance/latest/imagery-elevation/world-imagery.htm" target="_blank" rel="noopener">Esri World Imagery</a>。影像歸屬 Esri 與影像供應商，依 <a href="https://www.esri.com/en-us/legal/terms/data-attributions" target="_blank" rel="noopener">Esri 圖資條款與署名</a>使用。'],
  [offlineBasemapLayers.get('protomaps'),'離線街道圖','<a href="https://protomaps.com/" target="_blank" rel="noopener">Protomaps</a>，底圖資料由 '+osm+' 提供。'],
  [offlineBasemapLayers.get('sentinel2'),'離線衛星圖','Copernicus Sentinel-2。影像處理與授權依本機圖包，見下方署名。']
 ];
 const selected=sources.find(([layer])=>layer&&map.hasLayer(layer));
 $('sources-content').innerHTML=selected
  ?'<h3>'+selected[1]+'</h3><p>'+selected[2]+'</p><p>'+selected[0].getAttribution()+'</p>'
  :'<h3>離線向量圖</h3><p><a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener">Natural Earth</a>（公有領域）及 <a href="https://github.com/dkaoster/taiwan-atlas" target="_blank" rel="noopener">Taiwan Atlas</a>（MIT），台灣輪廓原始資料來自內政部。</p>';
}
sourcesButton.onclick=()=>{renderBasemapSources();sourceDialog.showModal()};
map.on('layeradd layerremove',event=>{
 if(sourceDialog.open&&(event.layer===land||event.layer===street||event.layer===satellite||[...offlineBasemapLayers.values()].includes(event.layer)))renderBasemapSources();
});
const providerNotice=document.createElement('div');
providerNotice.className='provider-credit-strip';
providerNotice.hidden=true;
const mapFooter=$('position').closest('.bottom');
mapFooter.append(providerNotice);
function resizeMapFooter(){
 const height=mapFooter.offsetHeight;
 mapFooter.parentElement.style.setProperty('--map-footer-height',height+'px');
 renderAxes();positionScale();updateScale();
}
if(typeof ResizeObserver==='function')new ResizeObserver(resizeMapFooter).observe(mapFooter);

let providerTimer,shownBasemap;
function updateProviderNotice(){
 const active=[street,satellite,...offlineBasemapLayers.values()].find(layer=>map.hasLayer(layer));
 if(active===shownBasemap)return;
 shownBasemap=active;
 clearTimeout(providerTimer);
 const credit=active?.getAttribution?.();
 document.body.classList.remove('provider-credit-compact');
 providerNotice.innerHTML=credit||'';
 providerNotice.hidden=!credit;
 document.body.classList.toggle('has-provider-credit',!!credit);
 map.invalidateSize({pan:false});
 if(credit){
  providerTimer=setTimeout(()=>{
   if(active===street||active===offlineBasemapLayers.get('protomaps')){
    providerNotice.hidden=true;
    document.body.classList.remove('has-provider-credit');
   }else{
    document.body.classList.add('provider-credit-compact');
   }
   map.invalidateSize({pan:false});
  },5000);
 }
}
map.on('layeradd layerremove',event=>{
 if([land,street,satellite,...offlineBasemapLayers.values()].includes(event.layer))queueMicrotask(updateProviderNotice);
});
updateProviderNotice();

const locationPanel=document.createElement('fieldset');
locationPanel.className='device-location-settings';
locationPanel.innerHTML='<legend>裝置定位</legend><label><input type="checkbox" data-location> 允許 MPS 讀取裝置位置</label><label><input type="checkbox" data-position disabled checked> 顯示即時位置</label><label><input type="checkbox" data-trail disabled> 顯示移動／飛行軌跡</label><p data-location-status role="status">定位已關閉</p><button type="button" data-center disabled>移至我的位置</button><button type="button" data-clear disabled>清除軌跡</button><p>即時位置僅在目前頁面使用；軌跡儲存於我的圖層，並納入工作區備份及同步。Safari 切到背景後可能暫停定位。</p>';
$('settings-panel').querySelector('.section-body').append(locationPanel);
const locationSwitch=locationPanel.querySelector('[data-location]'),
 positionSwitch=locationPanel.querySelector('[data-position]'),
 trailSwitch=locationPanel.querySelector('[data-trail]'),
 locationStatus=locationPanel.querySelector('[data-location-status]'),
 centerLocation=locationPanel.querySelector('[data-center]'),
 clearLocation=locationPanel.querySelector('[data-clear]');
const deviceMarker=L.circleMarker([0,0],{radius:7,color:'#fff',weight:2,fillColor:'#0076e0',fillOpacity:1,interactive:false});
const deviceTrail=L.polyline([],{color:'#137ade',weight:3,opacity:.9,interactive:false});
let locationWatch=null,locationRun=0,latestPosition=null,trackPoints=[],trackLayerId=null,trackObjectId=null;
function startTrailLayer(){
 if(state.layers.length>=200){trailSwitch.checked=false;toast('已達圖層上限');return}
 const layer={id:uid(),name:new Date().toLocaleString('sv-SE',{hour12:false}),visible:true,objects:[]};
 snapshot();
 state.layers.push(layer);
 trackLayerId=layer.id;
 trackObjectId=null;
 trackPoints=latestPosition?[latestPosition]:[];
 save();renderLayers();
}
function writeTrailLayer(){
 const layer=state.layers.find(item=>item.id===trackLayerId);
 if(!layer){trailSwitch.checked=false;trackPoints=[];return}
 if(trackPoints.length<2)return;
 if(!trackObjectId){
  const object={id:uid(),type:'line',name:'裝置軌跡',description:'裝置定位自動記錄',color:'#137ade',points:trackPoints.slice()};
  layer.objects.push(object);
  trackObjectId=object.id;
  userSpatialIndex=new ObjectSpatialIndex(state.layers);
  syncSpatialViewport();
  renderLayers();
 }else{
  const object=layer.objects.find(item=>item.id===trackObjectId);
  if(!object){trailSwitch.checked=false;trackPoints=[];return}
  object.points=trackPoints.slice();
 }
 save();
}
function finishTrailLayer(){
 if(trackObjectId){
  userSpatialIndex=new ObjectSpatialIndex(state.layers);
  syncSpatialViewport(true);
 }
 trackLayerId=trackObjectId=null;
 trackPoints=[];
}
function paintDeviceLocation(){
 const showPosition=locationSwitch.checked&&positionSwitch.checked&&latestPosition;
 const layer=state.layers.find(item=>item.id===trackLayerId);
 const object=layer?.objects.find(item=>item.id===trackObjectId);
 const path=objectPaths.get(trackObjectId);
 if(path&&object)path.setLatLngs(object.points);
 const showTrail=locationSwitch.checked&&trailSwitch.checked&&layer?.visible&&object?.visible!==false&&!path&&trackPoints.length>1;
 if(showPosition){deviceMarker.setLatLng(latestPosition);deviceMarker.addTo(map)}else deviceMarker.remove();
 if(showTrail){deviceTrail.setLatLngs(trackPoints);deviceTrail.addTo(map)}else deviceTrail.remove();
 centerLocation.disabled=!latestPosition;
 clearLocation.disabled=!trackPoints.length;
}
function stopDeviceLocation(message){
 locationRun++;
 if(locationWatch!==null)navigator.geolocation.clearWatch(locationWatch);
 locationWatch=null;
 locationSwitch.checked=false;
 positionSwitch.disabled=trailSwitch.disabled=true;
 latestPosition=null;
 finishTrailLayer();
 locationStatus.textContent=message;
 paintDeviceLocation();updateCivilGps(null);
}
locationSwitch.onchange=()=>{
 if(!locationSwitch.checked){stopDeviceLocation('定位已關閉');return}
 if(!window.isSecureContext||!navigator.geolocation){stopDeviceLocation('此環境無法使用裝置定位，請從 HTTPS 開啟 MPS。');return}
 positionSwitch.disabled=trailSwitch.disabled=false;
 locationStatus.textContent='等待裝置定位…';
 if(trailSwitch.checked)startTrailLayer();
 const run=++locationRun;
 try{
  locationWatch=navigator.geolocation.watchPosition(({coords})=>{
   if(run!==locationRun)return;
   latestPosition=[coords.latitude,coords.longitude];ownFix={identifier:'GPS',position:latestPosition,speedKnots:coords.speed===null?null:coords.speed*3600/1852,heading:coords.heading,updatedAt:Date.now()};updateWatch();
   const previous=trackPoints.at(-1);
   if(trailSwitch.checked&&(!previous||map.distance(previous,latestPosition)>=5)){
    trackPoints.push(latestPosition);
    writeTrailLayer();
   }
   const accuracy=Number.isFinite(coords.accuracy)?' · 精度約 '+Math.round(coords.accuracy)+' 公尺':'';
   locationStatus.textContent=pair(latestPosition)+accuracy;
   paintDeviceLocation();updateCivilGps(coords);
  },error=>{
   if(run!==locationRun)return;
   if(error.code===1){stopDeviceLocation('未允許定位。請在瀏覽器或系統設定開放此網站的位置權限。');return}
   locationStatus.textContent=latestPosition?'暫時無法更新，地圖保留最後一次位置。':'暫時無法取得定位，正在等待裝置更新。';
  },{enableHighAccuracy:true,maximumAge:5000,timeout:20000});
 }catch{stopDeviceLocation('無法啟動裝置定位。')}
};
positionSwitch.onchange=paintDeviceLocation;
trailSwitch.onchange=()=>{
 if(trailSwitch.checked)startTrailLayer();else finishTrailLayer();
 paintDeviceLocation();
};
centerLocation.onclick=()=>{if(latestPosition)map.panTo(latestPosition)};
clearLocation.onclick=()=>{
 const layer=state.layers.find(item=>item.id===trackLayerId);
 if(layer&&trackObjectId){snapshot();layer.objects=layer.objects.filter(item=>item.id!==trackObjectId);save();renderObjects();renderLayers()}
 trackObjectId=null;
 trackPoints=latestPosition?[latestPosition]:[];
 paintDeviceLocation();
};
window.addEventListener('pagehide',()=>stopDeviceLocation('定位已關閉'));
const visitCounter=$('workspace-visits');
if(visitCounter){
 try{
  const key='mps-workspace-visit-count';
  const stored=Number(localStorage.getItem(key));
  const count=(Number.isSafeInteger(stored)&&stored>=0&&stored<Number.MAX_SAFE_INTEGER?stored:0)+1;
  localStorage.setItem(key,String(count));
  visitCounter.textContent='此裝置瀏覽 '+count.toLocaleString('zh-TW')+' 次';
  visitCounter.hidden=false;
 }catch{}
}



function layoutId(node){if(node.id)return node.id;if(node.dataset.layoutId)return node.dataset.layoutId;const id=node.dataset.tool?'tool-'+node.dataset.tool:'action-'+(node.getAttribute('aria-label')||node.title||node.textContent).trim();node.dataset.layoutId=id;return id}
function addLayoutEditor(){if($('edit-layout'))return;const button=document.createElement('button');button.id='edit-layout';button.className='icon-button';button.textContent='☷';button.title='編輯位置';button.setAttribute('aria-label','編輯位置');button.onclick=()=>toggleLayout('tool');document.querySelector('.toolbar').append(button);for(const panel of [$('settings-panel'),$('layers-panel')]){const b=document.createElement('button');b.textContent='編輯位置';b.className='edit-layout-copy';b.onclick=()=>toggleLayout('workspace');panel.querySelector('.section-body').prepend(b)}restoreLayout()}
function toggleLayout(scope='tool'){const closing=layoutEditing&&layoutScope===scope;layoutEditing=!closing;layoutScope=layoutEditing?scope:null;restoreLayout();applyLayerGroups();document.body.classList.toggle('layout-editing',layoutEditing);document.body.classList.toggle('toolbar-layout-editing',layoutEditing&&layoutScope==='tool');document.body.classList.toggle('workspace-layout-editing',layoutEditing&&layoutScope==='workspace');$('edit-layout').setAttribute('aria-pressed',String(layoutEditing&&layoutScope==='tool'));for(const b of document.querySelectorAll('.edit-layout-copy'))b.textContent=layoutEditing&&layoutScope==='workspace'?'完成編輯位置':'編輯位置';decorateLayout();if(!layoutEditing)save()}
function moveLayer(id,delta){const i=state.layers.findIndex(l=>l.id===id),j=Math.max(0,Math.min(state.layers.length-1,i+delta));if(i<0||j===i)return;snapshot();const [layer]=state.layers.splice(i,1);state.layers.splice(j,0,layer);save();renderLayers()}
function decorateLayout(){for(const n of document.querySelectorAll('.layout-handles'))n.remove();if(!layoutEditing)return;
let groupNames=$('workspace-group-names');
if(!groupNames){groupNames=document.createElement('datalist');groupNames.id='workspace-group-names';document.body.append(groupNames);}
const existingGroups=new Set([...Object.values(state.settings.layout?.[layoutScope==='tool'?'tool':'panel']?.groups||{}),...state.layers.map(layer=>layer.uiGroup)].filter(Boolean));
groupNames.replaceChildren(...[...existingGroups].map(value=>new Option(value,value)));
const toolbar=document.querySelector('.toolbar');const panels=layoutScope==='workspace'?[...$('workspace').children].filter(n=>n.tagName==='DETAILS'):[];const tools=layoutScope==='tool'?[...toolbar.querySelectorAll(':scope > button,:scope > .tool-dropdown,:scope > label')].filter(n=>n.id!=='edit-layout'):[];const add=(node,type)=>{const controls=document.createElement('span');controls.className='layout-handles';controls.addEventListener('click',e=>e.stopPropagation());for(const [label,d]of [['⇈',-Infinity],['↑',-1],['↓',1],['⇊',Infinity]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.title='移動位置';b.onclick=()=>{if(type==='layer'){moveLayer(node.dataset.layerId,d);return}const siblings=[...node.parentElement.children].filter(n=>type==='panel'?n.tagName==='DETAILS':n.matches('button,.tool-dropdown,label,details.layout-group'));const i=siblings.indexOf(node),other=siblings[Math.max(0,Math.min(siblings.length-1,i+d))];if(other&&other!==node){if(d<0)other.before(node);else other.after(node);persistLayout(type);decorateLayout()}};controls.append(b)}if(type==='layer'){const input=document.createElement('input');input.placeholder='圖層群組';input.setAttribute('aria-label','圖層群組 '+node.dataset.layerId);input.value=state.layers.find(l=>l.id===node.dataset.layerId)?.uiGroup||'';input.setAttribute('list','workspace-group-names');input.onchange=()=>{const l=state.layers.find(l=>l.id===node.dataset.layerId);if(l){l.uiGroup=input.value.trim();save()}};controls.append(input);if(input.value){const clear=document.createElement('button');clear.type='button';clear.textContent='移出群組';clear.onclick=()=>{input.value='';input.onchange();decorateLayout();};controls.append(clear);}}if(type!=='layer'){const group=document.createElement('input');group.placeholder='下拉群組';group.setAttribute('aria-label','下拉群組 '+layoutId(node));group.value=state.settings.layout?.[type]?.groups?.[layoutId(node)]||'';group.setAttribute('list','workspace-group-names');group.onchange=()=>{state.settings.layout||={};if(type==='tool'){state.settings.toolbarMode='自訂';document.querySelector('[aria-label=工具列版面]').value='自訂'}state.settings.layout[type]||={order:[],groups:{}};state.settings.layout[type].groups[layoutId(node)]=group.value.trim();persistLayout(type)};controls.append(group);if(group.value){const clear=document.createElement('button');clear.type='button';clear.textContent='移出群組';clear.onclick=()=>{group.value='';group.onchange();decorateLayout();};controls.append(clear);}}if(type==='panel'){
 const title=node.querySelector(':scope > summary');
 const move=document.createElement('select');
 move.setAttribute('aria-label','移動 '+title.textContent.trim()+' 到');
 move.add(new Option('移動到…',''));
 for(const sibling of panels){
  if(sibling===node)continue;
  const siblingTitle=sibling.querySelector(':scope > summary').cloneNode(true);
  siblingTitle.querySelectorAll('.layout-handles').forEach(child=>child.remove());
  move.add(new Option('移至 '+siblingTitle.textContent.trim()+' 前',layoutId(sibling)));
 }
 move.add(new Option('移至最下方','__last'));
 move.onchange=()=>{
  if(!move.value)return;
  const destination=panels.find(sibling=>layoutId(sibling)===move.value);
  if(destination)destination.before(node);else panels.at(-1)?.after(node);
  persistLayout('panel');decorateLayout();
 };
 move.addEventListener('keydown',event=>event.stopPropagation());
 controls.append(move);
 const grip=document.createElement('span');
 grip.textContent='⠿';grip.title='拖曳排序';grip.draggable=true;grip.className='workspace-layout-grip';
 grip.ondragstart=event=>{event.dataTransfer.setData('text/plain',layoutId(node));event.dataTransfer.effectAllowed='move';};
 title.ondragover=event=>{if(layoutEditing&&layoutScope==='workspace'){event.preventDefault();event.dataTransfer.dropEffect='move';}};
 title.ondrop=event=>{
  if(!layoutEditing||layoutScope!=='workspace')return;
  const moved=panels.find(item=>layoutId(item)===event.dataTransfer.getData('text/plain'));
  if(!moved||moved===node)return;
  event.preventDefault();
  const bounds=title.getBoundingClientRect();
  if(event.clientY<bounds.top+bounds.height/2)node.before(moved);else node.after(moved);
  persistLayout('panel');decorateLayout();
 };
 controls.prepend(grip);
 title.append(controls);
}else node.append(controls)};for(const n of panels)add(n,'panel');for(const n of tools)add(n,'tool');for(const row of layoutScope==='workspace'?$('layer-list').querySelectorAll('.layer-entry'):[]){row.dataset.layerId=row.querySelector('details')?.dataset.id;add(row,'layer')}}
function persistLayout(type){if(type==="tool"){state.settings.toolbarMode="自訂";document.querySelector("select[aria-label=工具列版面]").value="自訂"}state.settings.layout||={};state.settings.layout[type]||={groups:{}};const root=type==='panel'?$('workspace'):document.querySelector('.toolbar');state.settings.layout[type].order=[...root.children].flatMap(node=>node.matches('details.layout-group')?[...(node.querySelector(':scope > .layout-group-menu')||node).children].filter(child=>child.tagName!=='SUMMARY'):[node]).filter(n=>type==='panel'?n.tagName==='DETAILS':n.matches('button,.tool-dropdown,label')).map(layoutId);save()}
function restoreLayout(){for(const kind of ['panel','tool']){const root=kind==='panel'?$('workspace'):document.querySelector('.toolbar');for(const group of root.querySelectorAll(':scope > details.layout-group')){const menu=group.querySelector(':scope > .layout-group-menu');for(const child of [...(menu||group).children].filter(n=>n.tagName!=='SUMMARY'))group.before(child);group.remove()}const nodes=[...root.children].filter(n=>kind==='panel'?n.tagName==='DETAILS':n.matches('button,.tool-dropdown,label')),prefs=kind==='tool'?toolbarPreset(state.settings.layout?.tool):state.settings.layout?.[kind];if(!prefs)continue;const ordered=[...nodes].sort((a,b)=>{const index=n=>{const i=prefs.order?.indexOf(layoutId(n))??-1;return i<0?10000:i};return index(a)-index(b)});const groups=new Map();for(const n of ordered){const name=prefs.groups?.[layoutId(n)];if(name&&!(layoutEditing&&(layoutScope==='tool'?kind==='tool':kind==='panel'))){let g=groups.get(name);if(!g){g=document.createElement('details');g.className='layout-group';const summary=document.createElement('summary');summary.textContent=name;g.append(summary);if(kind==='tool'){summary.className='icon-button';summary.setAttribute('role','button');summary.setAttribute('aria-expanded','false');summary.title=name;summary.setAttribute('aria-label',name);const cover=document.createElement('span');cover.className='toolbar-group-name';cover.textContent=name;const caret=document.createElement('span');caret.className='caret';caret.setAttribute('aria-hidden','true');caret.textContent='▾';summary.replaceChildren(cover,caret);const menu=document.createElement('div');menu.className='layout-group-menu';menu.setAttribute('aria-label',name+'工具');g.append(menu);g.addEventListener('toggle',()=>{summary.setAttribute('aria-expanded',String(g.open));if(!g.open)return;for(const other of root.querySelectorAll(':scope > details.layout-group[open]'))if(other!==g)other.open=false;const r=summary.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(r.left,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=(r.bottom+7)+'px';menu.style.maxHeight=Math.max(100,innerHeight-r.bottom-16)+'px'})}root.append(g);groups.set(name,g)}(g.querySelector(':scope > .layout-group-menu')||g).append(n)}else root.append(n)}if(kind==='panel'){const footer=root.querySelector(':scope > footer');if(footer)root.append(footer)}}}
new MutationObserver(()=>{if(layoutEditing&&!$('layer-list').querySelector('.layout-handles'))decorateLayout()}).observe($('layer-list'),{childList:true});
addLayoutEditor();
const printButton=document.createElement('button');printButton.id='print-map';printButton.className='icon-button';printButton.textContent='⎙';printButton.title='列印／PDF';printButton.setAttribute('aria-label','列印／PDF');document.querySelector('.toolbar').append(printButton);
const printDialog=document.createElement('dialog');printDialog.id='print-dialog';printDialog.innerHTML='<h2>列印地圖／PDF</h2><label>紙張大小<select id="print-paper"><option value="a4">A4</option><option value="a3">A3</option><option value="letter">Letter</option></select></label><label>方向<select id="print-orientation"><option value="landscape">橫向</option><option value="portrait">直向</option></select></label><label>比例尺 1 : <input id="print-ratio" type="number" min="100" max="100000000" value="1000000" step="any"></label><label class="print-footer-option"><input id="print-footer" type="checkbox" checked> 顯示頁尾說明（關閉時地圖填滿所選邊界內）</label><p>以目前中心輸出離線向量底圖與已開啟圖層。固定緯度比例：每度 60 NM；經度依中心緯度校正。列印請使用實際大小（100%），勿縮放符合頁面。</p><div class="row"><button id="print-preview">產生預覽</button><button id="print-download" disabled>下載 PDF</button><button id="print-close">關閉</button></div><p id="print-status" role="status"></p><img id="print-image" alt="列印預覽" hidden></img>';document.body.append(printDialog);let pdfPreview=null;
printButton.onclick=()=>printDialog.showModal();$('print-close').onclick=()=>{clearLivePrint();printDialog.close()};for(const id of ['print-paper','print-orientation','print-ratio'])$(id).onchange=()=>{clearLivePrint();$('print-download').disabled=true;pdfPreview=null};
function loadPrintScript(src,global){if(window[global])return Promise.resolve();return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>reject(Error('列印元件載入失敗'));document.head.append(script)})}
function declutterPrint(root){const bounds=root.getBoundingClientRect(),items=[],nodes=new Map(),obstacles=[];const calibration=root.querySelector('.print-calibration');if(calibration){const r=calibration.getBoundingClientRect();obstacles.push({x:r.left-bounds.left,y:r.top-bounds.top,w:r.width,h:r.height})}let id=0;for(const label of root.querySelectorAll('.leaflet-tooltip')){if(label.classList.contains('cursor-readout')){label.style.display='none';continue}const r=label.getBoundingClientRect();if(!r.width||!r.height)continue;const category=[...label.classList].find(c=>c.startsWith('mps-label-'))?.replace('mps-label-','')||'user';nodes.set(id,label);items.push({id:id++,x:r.left-bounds.left,y:r.top-bounds.top,w:r.width,h:r.height,priority:labelRank(category,state.settings.labelPriority),anchor:label.dataset.mpsAnchorX!==undefined?{x:Number(label.dataset.mpsAnchorX),y:Number(label.dataset.mpsAnchorY)}:null,maxGapPx:label.dataset.mpsMaxGap!==undefined?Number(label.dataset.mpsMaxGap):undefined})}for(const p of placeLabelBoxes(items,{x:5,y:5,w:bounds.width-10,h:bounds.height-10},obstacles,false)){const label=nodes.get(p.id);label.style.marginLeft=(parseFloat(getComputedStyle(label).marginLeft)||0)+p.dx+'px';label.style.marginTop=(parseFloat(getComputedStyle(label).marginTop)||0)+p.dy+'px'}}
$('print-preview').onclick=async()=>{state.settings.printPreferences=currentPrintTemplate();save();const ratio=Number($('print-ratio').value);if(!(ratio>=100&&ratio<=100000000))return $('print-status').textContent='比例尺須介於 1:100 與 1:100,000,000';$('print-preview').disabled=true;$('print-download').disabled=true;$('print-status').textContent='正在依每度緯度 60 NM 校正輸出…';try{await Promise.all([loadPrintScript('vendor/html2canvas.min.js','html2canvas'),loadPrintScript('vendor/jspdf.umd.min.js','jspdf')]);const formats={a4:[210,297],a3:[297,420],letter:[215.9,279.4]},paper=formats[$('print-paper').value],landscape=$('print-orientation').value==='landscape',[pw,ph]=landscape?[paper[1],paper[0]]:paper;pdfPreview=await fixedLatitudePrint(pw,ph,ratio);$('print-image').src=pdfPreview.data;$('print-image').hidden=false;$('print-download').disabled=false;mountPrintPreview();requestAnimationFrame(()=>livePrintRoot?.scrollIntoView({block:"nearest"}));$('print-status').textContent='預覽可拖曳平移。1:'+ratio.toLocaleString()+'；每 1° 緯度 = 60 NM = '+(111120000/ratio).toFixed(2)+' mm。列印請選實際大小／100%，關閉符合頁面。'}catch(e){$('print-status').textContent='無法產生 PDF：'+e.message}finally{$('print-preview').disabled=false}};
$('print-download').onclick=()=>{if(!pdfPreview)return;const p=pdfPreview,doc=new jspdf.jsPDF({orientation:p.pw>p.ph?'landscape':'portrait',unit:'mm',format:[p.pw,p.ph]});doc.addImage(p.data,'PNG',p.x,p.y,p.mw,p.mh);drawPdfCalibration(doc,p);doc.setFontSize(9);if(p.footerVisible)doc.text('MPS | 1:'+p.ratio+' | Latitude 1 deg = 60 NM | '+new Date().toISOString(),p.x,p.y+p.mh+6);download(doc.output('blob'),pdfTimeName(),'application/pdf')};

function applyLayerGroups(openGroups){
 const root=$('layer-list'),previous=[...root.querySelectorAll(':scope > details.layer-ui-group')];
 openGroups||=new Set(previous.filter(group=>group.open).map(group=>group.dataset.groupName));
 for(const group of previous){for(const row of group.querySelectorAll('.layer-entry'))group.before(row);group.remove()}
 if(layoutEditing&&layoutScope==='workspace')return;
 const groups=new Map();
 for(const row of [...root.querySelectorAll(':scope > .layer-entry')]){
  const name=state.layers.find(layer=>layer.id===row.dataset.layerId)?.uiGroup;
  if(!name)continue;
  let list=groups.get(name);
  if(!list){
   const group=document.createElement('details'),summary=document.createElement('summary');
   group.className='layer-ui-group';
   group.dataset.groupName=name;
   group.open=openGroups.has(name);
   summary.textContent=name;
   list=document.createElement('div');list.className='layer-group-scroll';list.dataset.scrollKey='group:'+name;
   group.append(summary,list);row.before(group);groups.set(name,list);
  }
  list.append(row);
 }
}


restoreLayout();

async function fixedLatitudePrint(pw,ph,ratio){const calibrationEnabled=$('print-calibration')?.checked!==false;const footerVisible=$('print-footer').checked,layout=paperLayout(pw,ph,footerVisible),{mw,mh}=layout,w=1200,h=Math.round(w*mh/mw),metresPerPixel=ratio*mw/1000/w,degreesPerPixel=metresPerPixel/(60*1852),center=printViewCenter||map.getCenter(),cos=Math.cos(rad(printReferenceLat??center.lat));if(calibrationEnabled&&mw<60)throw Error('50 mm 檢查線需要至少 60 mm 圖面寬度；請減少邊界或關閉檢查線');const projection={project:ll=>L.point(ll.lng*cos,-ll.lat),unproject:p=>L.latLng(-p.y,p.x/cos),bounds:L.bounds([-180*cos,-90],[180*cos,90])};const crs=L.extend({},L.CRS.Simple,{projection,transformation:new L.Transformation(1,0,1,0),scale:()=>1/degreesPerPixel,zoom:()=>0,infinite:true});const sheet=document.createElement('div');sheet.className='map-wrap print-sheet';sheet.style.setProperty('--print-label-font',printFontPixels(w,mw)+'px');sheet.style.cssText='position:fixed;left:0;top:0;width:'+w+'px;height:'+h+'px;z-index:1000;background:var(--bg)';const canvasRoot=document.createElement('div');canvasRoot.style.cssText='width:100%;height:100%;background:'+getComputedStyle(map.getContainer()).backgroundColor;sheet.append(canvasRoot);document.body.append(sheet);sheet.style.setProperty('--print-label-font',printFontPixels(w,mw)+'px');const pm=L.map(canvasRoot,{crs,preferCanvas:true,zoomControl:false,attributionControl:false,zoomSnap:0,dragging:false,scrollWheelZoom:false}).setView(center,0);for(const [name,z]of [['basePane',200],['referencePane',300],['routePane',350],['userPane',450],['userPointPane',470],['referencePointPane',480]]){pm.createPane(name);pm.getPane(name).style.zIndex=z}addPrintRivers(pm);
function copyLayer(layer,group){if(layer instanceof L.LayerGroup){layer.eachLayer(l=>copyLayer(l,group));return}let clone;if(layer instanceof L.CircleMarker){clone=L.circleMarker(layer.getLatLng(),{...layer.options,...printThemeOptions(layer.options),interactive:false})}else if(layer instanceof L.Polygon){clone=L.polygon(layer.getLatLngs(),{...layer.options,...printThemeOptions(layer.options),interactive:false})}else if(layer instanceof L.Polyline){clone=L.polyline(layer.getLatLngs(),{...layer.options,...printThemeOptions(layer.options),interactive:false})}else if(layer instanceof L.Tooltip&&layer.options.permanent){clone=L.tooltip({...inheritedPrintLabelOptions(layer,group),...printThemeOptions(layer.options),interactive:false}).setLatLng(layer.getLatLng()).setContent(layer.getContent()?.cloneNode?.(true)||layer.getContent())}if(!clone)return;clone.addTo(group);const tooltip=layer.getTooltip?.();if(tooltip?.options.permanent){clone.bindTooltip(tooltip.getContent()?.cloneNode?.(true)||tooltip.getContent(),{...inheritedPrintLabelOptions(tooltip,group),interactive:false});if(tooltip.getLatLng())clone.getTooltip().setLatLng(tooltip.getLatLng())}}
try{const base=L.layerGroup().addTo(pm);copyLayer(land,base);for(const group of [referenceGroup,routeLines,fixes,draw,airportGroup,segmentMarkGroup])copyLayer(group,L.layerGroup().addTo(pm));prepareNameConstraints(pm,sheet);const bounds=pm.getBounds(),latSpan=bounds.getNorth()-bounds.getSouth(),lngSpan=bounds.getEast()-bounds.getWest(),stepLat=axisStep(latSpan,Math.max(2,Math.floor(h/90))),stepLng=axisStep(lngSpan,Math.max(2,Math.floor(w/130)));const axes=document.createElement('div');axes.className='print-axes';sheet.append(axes);for(let lat=Math.ceil(bounds.getSouth()/stepLat)*stepLat;lat<=bounds.getNorth();lat+=stepLat){const y=pm.latLngToContainerPoint([lat,center.lng]).y;if(y<14||y>h-28)continue;L.polyline([[lat,bounds.getWest()],[lat,bounds.getEast()]],{color:'#72929d',weight:.5,opacity:.3,interactive:false}).addTo(pm);const label=document.createElement('span');label.style.cssText='position:absolute;left:5px;top:'+(y-7)+'px';label.textContent=axisFormat(lat,true,stepLat);axes.append(label)}for(let lng=Math.ceil(bounds.getWest()/stepLng)*stepLng;lng<=bounds.getEast();lng+=stepLng){const x=pm.latLngToContainerPoint([center.lat,lng]).x;if(x<50||x>w-50)continue;L.polyline([[bounds.getSouth(),lng],[bounds.getNorth(),lng]],{color:'#72929d',weight:.5,opacity:.3,interactive:false}).addTo(pm);const label=document.createElement('span');label.style.cssText='position:absolute;bottom:3px;left:'+x+'px;transform:translateX(-50%)';label.textContent=axisFormat(lng,false,stepLng);axes.append(label)}const credit=sourceFooter.cloneNode(true);credit.style.cssText='position:absolute;left:90px;top:5px;right:20px;bottom:auto;z-index:850;background:transparent';sheet.append(credit);const reference=document.createElement('div');reference.className='print-reference-scale';const nm=ratio*.02/1852,power=10**Math.floor(Math.log10(nm)),nice=([5,2,1].find(n=>n*power<=nm)||1)*power,px=nice*1852/metresPerPixel;reference.style.width=px+'px';reference.textContent=nice+' NM';sheet.append(reference);addPrintCalibration(sheet,{mw,ratio,calibrationEnabled},w);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const canvas=await html2canvas(sheet,{scale:2,useCORS:true,backgroundColor:getComputedStyle(canvasRoot).backgroundColor,onclone:doc=>{doc.querySelector('#print-dialog')?.remove();doc.querySelector('.print-sheet .print-calibration')?.remove()}});return{data:canvas.toDataURL('image/png'),pw,ph,mw,mh,ratio,footerVisible,x:layout.x,y:layout.y,margins:layout.margins,calibrationEnabled,calibrationUnit:state.settings.unit,calibrationPrecision:precision(state.settings.unit,3),projection:'Latitude 1 deg = 60 NM'}}finally{pm.remove();sheet.remove()}}

let printViewCenter=null,printReferenceLat=null,livePrintMap=null,livePrintRoot=null,printRevision=0;
function clearLivePrint(){printRevision++;livePrintRoot?.mpsPressController?.destroy();livePrintMap?.remove();livePrintRoot?.remove();livePrintMap=null;livePrintRoot=null;printViewCenter=null;printReferenceLat=null}
function inheritedPrintLabelOptions(label,group){const ownerMap=group._map,width=ownerMap?.getContainer().clientWidth||1200,mm=pdfPreview?.mw||width*25.4/96,scale=width/mm*25.4/96,offset=L.point(label.options.offset||[0,0]);return{...label.options,mpsBaseOffset:[offset.x*scale,offset.y*scale],offset:L.point(offset.x*scale,offset.y*scale),mpsAutoOffset:null,mpsClampOffset:null,mpsDistanceBasePosition:null}}
function clonePrintLayer(layer,group){if(layer instanceof L.LayerGroup){layer.eachLayer(l=>clonePrintLayer(l,group));return}let clone;if(layer instanceof L.CircleMarker)clone=L.circleMarker(layer.getLatLng(),{...layer.options,...printThemeOptions(layer.options),interactive:false});else if(layer instanceof L.Polygon)clone=L.polygon(layer.getLatLngs(),{...layer.options,...printThemeOptions(layer.options),interactive:false});else if(layer instanceof L.Polyline)clone=L.polyline(layer.getLatLngs(),{...layer.options,...printThemeOptions(layer.options),interactive:false});else if(layer instanceof L.Tooltip&&layer.options.permanent)clone=L.tooltip({...inheritedPrintLabelOptions(layer,group),...printThemeOptions(layer.options),interactive:false}).setLatLng(layer.getLatLng()).setContent(layer.getContent()?.cloneNode?.(true)||layer.getContent());if(!clone)return;clone.addTo(group);const tooltip=layer.getTooltip?.();if(tooltip?.options.permanent){clone.bindTooltip(tooltip.getContent()?.cloneNode?.(true)||tooltip.getContent(),{...inheritedPrintLabelOptions(tooltip,group),interactive:false});if(tooltip.getLatLng())clone.getTooltip().setLatLng(tooltip.getLatLng())}}
function mountPrintPreview(){if(!pdfPreview)return;const p=pdfPreview,center=printViewCenter||map.getCenter();clearLivePrint();printViewCenter=center;printReferenceLat=center.lat;const root=document.createElement('div');root.id='print-interactive';root.setAttribute('aria-label','可拖曳平移的列印地圖預覽');root.style.cssText='position:relative;width:100%;aspect-ratio:'+p.mw+'/'+p.mh+';min-height:260px;margin-top:12px;overflow:hidden';$('print-image').before(root);$('print-image').hidden=true;const canvasRoot=document.createElement('div');canvasRoot.style.cssText='height:100%;width:100%;background:'+getComputedStyle(map.getContainer()).backgroundColor;root.append(canvasRoot);const width=root.clientWidth;root.style.height=width*p.mh/p.mw+'px';root.style.minHeight='0';root.style.setProperty('--print-label-font',printFontPixels(width,p.mw)+'px');const degPerPixel=p.ratio*p.mw/1000/width/(60*1852),cos=Math.cos(rad(center.lat)),projection={project:ll=>L.point(ll.lng*cos,-ll.lat),unproject:pt=>L.latLng(-pt.y,pt.x/cos),bounds:L.bounds([-180*cos,-90],[180*cos,90])},crs=L.extend({},L.CRS.Simple,{projection,transformation:new L.Transformation(1,0,1,0),scale:()=>1/degPerPixel,zoom:()=>0,infinite:true});const pm=L.map(canvasRoot,{crs,preferCanvas:true,zoomControl:false,attributionControl:false,scrollWheelZoom:false,doubleClickZoom:false,touchZoom:false,boxZoom:false,keyboard:true,zoomSnap:0}).setView(center,0);preservePrintCoordinates(pm);livePrintMap=pm;livePrintRoot=root;pm.on('layeradd',e=>attachMoveLabel(e.layer,pm));for(const [name,z]of [['basePane',200],['referencePane',300],['routePane',350],['userPane',450],['userPointPane',470],['referencePointPane',480]]){pm.createPane(name);pm.getPane(name).style.zIndex=z}addPrintRivers(pm);for(const group of [land,referenceGroup,routeLines,fixes,draw,airportGroup])clonePrintLayer(group,L.layerGroup().addTo(pm));prepareNameConstraints(pm,root);const axes=document.createElement('div');axes.className='print-axes';root.append(axes);addPrintCalibration(root,p,width);const gridLayer=L.layerGroup().addTo(pm);function redraw(){axes.replaceChildren();gridLayer.clearLayers();const b=pm.getBounds(),size=pm.getSize(),sy=axisStep(b.getNorth()-b.getSouth(),Math.max(2,Math.floor(size.y/75))),sx=axisStep(b.getEast()-b.getWest(),Math.max(2,Math.floor(size.x/110)));for(let lat=Math.ceil(b.getSouth()/sy)*sy;lat<=b.getNorth();lat+=sy){const y=pm.latLngToContainerPoint([lat,center.lng]).y;if(y<12||y>size.y-22)continue;L.polyline([[lat,b.getWest()],[lat,b.getEast()]],{weight:.5,color:'#72929d',opacity:.3,interactive:false}).addTo(gridLayer);const span=document.createElement('span');span.textContent=axisFormat(lat,true,sy);span.style.cssText='position:absolute;left:18px;top:'+(y-6)+'px';axes.append(span)}for(let lng=Math.ceil(b.getWest()/sx)*sx;lng<=b.getEast();lng+=sx){const x=pm.latLngToContainerPoint([center.lat,lng]).x;if(x<40||x>size.x-40)continue;L.polyline([[b.getSouth(),lng],[b.getNorth(),lng]],{weight:.5,color:'#72929d',opacity:.3,interactive:false}).addTo(gridLayer);const span=document.createElement('span');span.textContent=axisFormat(lng,false,sx);span.style.cssText='position:absolute;bottom:16px;left:'+x+'px;transform:translateX(-50%)';axes.append(span)}}redraw();pm.on('move',redraw);pm.on('dragstart',()=>{$('print-download').disabled=true;printRevision++});pm.on('moveend',async()=>{prepareNameConstraints(pm,root);renderLabelConnections(pm);printViewCenter=pm.getCenter();const revision=++printRevision;$('print-download').disabled=true;$('print-status').textContent='正在依拖曳後的範圍更新 PDF…';try{const next=await fixedLatitudePrint(p.pw,p.ph,p.ratio);if(revision!==printRevision)return;pdfPreview=next;$('print-download').disabled=false;$('print-status').textContent='範圍已更新。可繼續拖曳；1:'+p.ratio.toLocaleString()+'，每 1° 緯度 = '+(111120000/p.ratio).toFixed(2)+' mm。列印請選 100%。'}catch(e){if(revision===printRevision)$('print-status').textContent='更新失敗：'+e.message}})}
printDialog.addEventListener('cancel',clearLivePrint);

$('print-footer').checked=state.settings.printFooter!==false;$('print-footer').onchange=()=>{state.settings.printFooter=$('print-footer').checked;save();if(pdfPreview)$('print-preview').click()};

function labelCandidateOffsets(){const values=[[0,0]];for(let r=18;r<=216;r+=18)for(let angle=0;angle<360;angle+=45)values.push([Math.cos(rad(angle))*r,Math.sin(rad(angle))*r]);return values}

function paperMargins(){const kind=$('print-margins').value,values={normal:25.4,narrow:12.7,moderate:19.05,wide:50.8};if(kind==='custom')return{top:Number($('margin-top').value),right:Number($('margin-right').value),bottom:Number($('margin-bottom').value),left:Number($('margin-left').value)};if(kind==='none')return{top:0,right:0,bottom:0,left:0};const n=values[kind]??12.7;return{top:n,right:n,bottom:n,left:n}}
function paperLayout(pw,ph,footerVisible){const m=paperMargins(),reserved=footerVisible?10:0;if(Object.values(m).some(n=>!Number.isFinite(n)||n<0)||m.left+m.right>pw-30||m.top+m.bottom+reserved>ph-30)throw Error('邊界過大，請至少保留 30 mm 圖面');return{mw:pw-m.left-m.right,mh:ph-m.top-m.bottom-reserved,x:m.left,y:m.top,margins:m}}
const marginLabel=document.createElement('label');marginLabel.textContent='列印邊界';const margins=document.createElement('select');margins.id='print-margins';for(const [v,t]of [['normal','一般（25.4 mm）'],['narrow','窄（12.7 mm）'],['moderate','適中（19.05 mm）'],['wide','寬（50.8 mm）'],['none','無邊界（0 mm）'],['custom','自訂']]){const o=document.createElement('option');o.value=v;o.textContent=t;margins.append(o)}margins.value=state.settings.printMargins?.kind||'narrow';marginLabel.append(margins);$('print-footer').closest('label').before(marginLabel);const custom=document.createElement('div');custom.id='custom-margins';custom.className='margin-grid';for(const [key,text]of [['top','上'],['right','右'],['bottom','下'],['left','左']]){const label=document.createElement('label');label.textContent=text+'（mm）';const input=document.createElement('input');input.id='margin-'+key;input.type='number';input.min='0';input.step='0.1';input.value=state.settings.printMargins?.[key]??12.7;label.append(input);custom.append(label);input.onchange=()=>updateMargins()}marginLabel.after(custom);function updateMargins(){custom.hidden=margins.value!=='custom';state.settings.printMargins={kind:margins.value,...paperMargins()};save();if(pdfPreview)$('print-preview').click()}margins.onchange=updateMargins;custom.hidden=margins.value!=='custom';
const fontMeasurement=document.createElement('span');fontMeasurement.className='sr-only';fontMeasurement.style.fontSize='10px';fontMeasurement.textContent='MPS';document.body.append(fontMeasurement);
function printFontPixels(width,mm){const n=typeof state!=='undefined'?state.settings.labelFontSize:10;return labelDisplaySize(n,map.getZoom(),state.settings.labelZoomScaling!==false)*25.4/96*width/mm}

function attachMoveLabel(label,ownerMap){
 if(!(label instanceof L.Tooltip)||!label.options.permanent||label.options.className?.includes('cursor-readout'))return;
 const element=label.getElement(),at=label.getLatLng();if(!element||!at)return;
 const legacyKey=element.textContent.trim()+'@'+at.lat.toFixed(7)+','+at.lng.toFixed(7),stableKey=label.options.mpsStableKey||(label.options.mpsCoordinateObjectId?'coordinates:'+label.options.mpsCoordinateObjectId+':'+label.options.mpsPointIndex:null);label.options.mpsLabelKey=stableKey||label.options.mpsLabelKey||legacyKey;if(stableKey)for(const store of ['labelPositions','printLabelPositions'])if(state.settings[store]?.[legacyKey]&&!state.settings[store][stableKey])state.settings[store][stableKey]=clone(state.settings[store][legacyKey]);
 label.options.mpsBaseOffset||=[label.options.offset?.x||0,label.options.offset?.y||0];const base=label.options.mpsBaseOffset,isPrint=ownerMap!==map,scale=isPrint?ownerMap.getContainer().clientWidth/(pdfPreview?.mw||1):1,store=isPrint?'printLabelPositions':'labelPositions',saved=state.settings[store]?.[label.options.mpsLabelKey];
 if(saved)label.options.offset=L.point(base[0]+saved.x*scale,base[1]+saved.y*scale);else if(!isPrint){const auto=state.settings.labelAutoPositions?.[label.options.mpsLabelKey],offset=stableLabelOffset(base,null,auto,state.settings.labelAvoidance!==false);label.options.offset=L.point(offset.x,offset.y)}label.options.offset=constrainNameOffset(label,ownerMap,label.options.offset||L.point(0,0));label.update();
 if(isPrint)restorePrintDistance(label);moveLabels.set(element,{label,ownerMap});element.style.pointerEvents='auto';element.style.touchAction='none';element.title='長按後使用十字箭頭移動';
 if(element.dataset.moveLabel)return;element.dataset.moveLabel='1';element.addEventListener('click',e=>{e.stopPropagation();if(isPrint)return;if(['tape','compass','erase'].includes(tool)){label._source?.fire?.('click',{latlng:label.getLatLng(),originalEvent:e});return}if(tool!=='pan')return;const source=label._source,point=source?.getElement?.();if(point?.dataset.objectId){const f=getObject(point.dataset.objectId);if(f?.object.type==='point')inspectObject(f.object.id);else if(f)inspectVertex(f.object.id,Number(point.dataset.vertexIndex)||0)}else source?.openPopup?.()});
}

map.on('layeradd',e=>attachMoveLabel(e.layer,map));map.eachLayer(l=>attachMoveLabel(l,map));

map.createPane('compass-handles').style.zIndex='790';const compassGroup=L.layerGroup().addTo(map),compassDialog=document.createElement('dialog');compassDialog.id='compass-dialog';compassDialog.innerHTML='<h2>圓規半徑</h2><label>半徑<input id="compass-radius" type="number" min="0.000001" step="any" value="10"></label><p id="compass-radius-unit"></p><div class="row"><button id="compass-apply">設定半徑</button><button id="compass-hide">收起圓規</button></div>';document.body.append(compassDialog);const compassButton=document.createElement('button');compassButton.className='icon-button';compassButton.dataset.tool='compass';compassButton.setAttribute('aria-label','圓規');compassButton.title='圓規：選圓心、輸入半徑；雙擊按住筆端畫線或標點';compassButton.innerHTML="<svg class=\"instrument-tool-icon\" viewBox=\"0 0 28 28\" width=\"26\" height=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3h4v4h-4zM14 7 6 24m8-17 8 17M9 17h10M6 24l-1 2m17-2 1 2\"/><circle cx=\"14\" cy=\"8\" r=\"2.3\"/><path d=\"m19 19 3-1\"/></svg>";const compassMenuText=document.createElement('span');compassMenuText.textContent='圓規';compassButton.append(compassMenuText);compassButton.className='';const compassMenuRow=document.createElement('div');compassMenuRow.className='compass-menu-row';compassMenuRow.append(compassButton);const compassMenuHide=document.createElement('button');compassMenuHide.textContent='收起';compassMenuHide.onclick=()=>{if(compassState())compassState().visible=false;compassFollowing=false;setTool('pan');renderCompass();save()};const compassReset=document.createElement('button');compassReset.textContent='重設圓心';compassReset.onclick=()=>{snapshot();state.settings.compass=null;compassFollowing=false;renderCompass();setTool('compass');save();toast('請點選新的圓心')};compassMenuRow.append(compassReset,compassMenuHide);$('instrument-menu').append(compassMenuRow);const compassEnd=document.createElement('button');compassEnd.id='compass-end';compassEnd.className='compass-end';compassEnd.innerHTML='<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M9 3H15V23L12 29L9 23Z" fill="currentColor"/><path d="M10 23H14L12 27Z" fill="#fff"/></svg>';compassEnd.setAttribute('aria-label','圓規筆端：雙擊按住畫弧，放開標點');map.getContainer().parentElement.append(compassEnd);compassEnd.hidden=true;let compassPending=null,compassFollowing=false,compassPointer=null,compassLastDown=0,compassArm=null,compassCircle=null,compassCenterMarker=null,compassArc=[];
function compassState(){return state.settings.compass||null}
compassButton.onclick=()=>{$('instrument-menu').hidden=true;const c=compassState();if(tool==='compass'&&c){$('compass-radius').value=c.radiusM/factor(state.settings.unit);$('compass-radius-unit').textContent=state.settings.unit.toUpperCase();compassPending=c.center;compassDialog.showModal()}else{setTool('compass');if(c){c.visible=true;renderCompass()}toast('圓規：點選圓心，再輸入半徑')}};
function pickCompass(p){compassPending=[p[0],p[1],p[2]||0];$('compass-radius-unit').textContent='半徑單位：'+state.settings.unit.toUpperCase();$('compass-radius').value=(compassState()?.radiusM||factor(state.settings.unit)*10)/factor(state.settings.unit);compassDialog.showModal()}
$('compass-apply').onclick=()=>{const radius=Number($('compass-radius').value)*factor(state.settings.unit);if(!(radius>0&&radius<10000000)||!compassPending)return toast('請輸入有效半徑');snapshot();state.settings.compass={center:[...compassPending],radiusM:radius,angle:compassState()?.angle||90,visible:true,locked:true};compassDialog.close();save();renderCompass();toast('圓心已鎖定；點圓心解鎖。單擊筆端可移動，雙擊按住畫弧，直接放開標點')};$('compass-hide').onclick=()=>{if(compassState())compassState().visible=false;compassFollowing=false;setTool('pan');compassDialog.close();renderCompass();save()};
function compassTip(){const c=compassState();return destination(c.center,c.angle,c.radiusM)}
function updateCompassGeometry(){const c=compassState();if(!c?.visible)return;const tip=compassTip(),ring=[];for(let d=0;d<360;d+=2)ring.push(destination(c.center,d,c.radiusM));compassCircle?.setLatLngs(ring);compassArm?.setLatLngs([c.center,tip]);const pixel=map.latLngToContainerPoint(tip);compassEnd.style.left=pixel.x+'px';compassEnd.style.top=pixel.y+'px'}
function renderCompass(){compassGroup.clearLayers();const c=compassState();compassEnd.hidden=!c?.visible;if(!c?.visible)return;const color=state.settings.theme==='bright'?'#184c3d':'#93dfc7';compassCircle=L.polygon(Array.from({length:180},(_,i)=>destination(c.center,i*2,c.radiusM)),{color,weight:1,dashArray:'4 5',fillOpacity:0,interactive:true,className:'compass-gesture-ring'}).addTo(compassGroup);compassArm=L.polyline([c.center,compassTip()],{color,weight:2,interactive:true,className:'compass-gesture-arm'}).bindTooltip(formatDistance(c.radiusM),{permanent:true,direction:'center',className:'mps-label-distance'}).addTo(compassGroup);compassCenterMarker=L.marker(c.center,{pane:'compass-handles',draggable:!c.locked,icon:L.divIcon({className:'compass-center'+(c.locked?' locked':''),html:'<span class="compass-pin"></span>',iconSize:[22,22],iconAnchor:[11,11]}),bubblingMouseEvents:false}).addTo(compassGroup);const centerElement=compassCenterMarker.getElement();if(centerElement){centerElement.setAttribute('role','button');centerElement.setAttribute('aria-label',c.locked?'圓規圓心：已鎖定，點擊解鎖':'圓規圓心：可拖曳，點擊鎖定')}compassCenterMarker.on('click',e=>{L.DomEvent.stopPropagation(e);c.locked=!c.locked;renderCompass();save();toast(c.locked?'圓心已鎖定':'圓心已解鎖，可拖曳；靠近點會自動吸附')});compassCenterMarker.on('dragstart',snapshot);compassCenterMarker.on('drag',()=>{const ll=compassCenterMarker.getLatLng();c.center=[ll.lat,standardLongitude(ll.lng),0];updateCompassGeometry()});compassCenterMarker.on('dragend',()=>{const pixel=map.latLngToContainerPoint(c.center),near=visibleSnapPoints().map(p=>({...p,pixel:map.latLngToContainerPoint(p.position)})).filter(p=>p.pixel.distanceTo(pixel)<24).sort((a,b)=>a.pixel.distanceTo(pixel)-b.pixel.distanceTo(pixel))[0];if(near&&state.settings.rulerSnap!==false){c.center=[...near.position];c.locked=true;toast('圓心已吸附並鎖定 '+near.name)}save();renderCompass()});updateCompassGeometry()}
function moveCompassTip(latlng){const c=compassState();if(!c?.visible)return;c.angle=bearing(c.center,[latlng.lat,latlng.lng]);updateCompassGeometry();if(compassPointer?.draw){const tip=compassTip();if(!compassArc.length||distance(compassArc.at(-1),tip)>.2)compassArc.push(tip)}}
compassEnd.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();const now=performance.now(),draw=now-compassLastDown<400;compassLastDown=now;compassPointer={id:e.pointerId,draw,pan:map.dragging.enabled()};compassFollowing=false;compassArc=draw?[compassTip()]:[];if(draw)snapshot();map.dragging.disable();compassEnd.setPointerCapture(e.pointerId)});compassEnd.addEventListener('pointermove',e=>{if(!compassPointer)return;const rect=map.getContainer().getBoundingClientRect();moveCompassTip(map.containerPointToLatLng([e.clientX-rect.left,e.clientY-rect.top]))});compassEnd.addEventListener('pointerup',e=>{if(!compassPointer)return;e.stopPropagation();const draw=compassPointer.draw,pan=compassPointer.pan;compassPointer=null;if(pan)map.dragging.enable();if(draw&&readOnly(activeLayer()))return;if(draw){const points=compassArc.length?compassArc:[compassTip()];const object=addObject(points.length>1?'line':'point',points,points.length>1?'圓規圓弧':'圓規標點');object.compassDrawing=true;if(points.length>1)object.compassArc={kind:'arc',center:[...compassState().center],radiusM:compassState().radiusM};renderObjects();renderLayers();compassArc=[];compassFollowing=false}else compassFollowing=!compassFollowing;save()});compassEnd.addEventListener('pointercancel',()=>{if(compassPointer?.pan)map.dragging.enable();compassPointer=null;compassArc=[]});compassEnd.addEventListener('click',e=>e.stopPropagation());map.on('mousemove',e=>{if(compassFollowing)moveCompassTip(e.latlng)});map.on('click',()=>{if(compassFollowing){compassFollowing=false;save()}});map.on('moveend resize',updateCompassGeometry);renderCompass();


const packageButton=document.createElement('button');packageButton.className='icon-button';packageButton.id='package-offline';packageButton.textContent='▤';packageButton.setAttribute('aria-label','打包離線網站');packageButton.title='打包目前功能、圖層與離線高度';if(!offlineBundle)document.querySelector('.toolbar').append(packageButton);const packageDialog=document.createElement('dialog');packageDialog.id='package-dialog';packageDialog.innerHTML='<h2>打包離線網站</h2><p>包含網站程式、向量圖資、目前所有圖層、儲存的專案及已下載地形高度。包含已下載的離線街道與衛星圖包。</p><p>Windows：解壓縮後執行 MPS-Offline.exe，會自動啟動本機地圖。工具只監聽 127.0.0.1，不需安裝 Python 或 Node。系統匣圖示可關閉服務。</p><div class="row"><button id="package-create">產生 ZIP 壓縮檔</button><button id="package-close">關閉</button></div><p id="package-status" role="status"></p>';document.body.append(packageDialog);packageButton.onclick=async()=>{
 const info=document.createElement('p');info.id='package-inventory';info.textContent='讀取打包內容…';
 $('package-inventory')?.remove();packageDialog.querySelector('h2').after(info);
 packageDialog.showModal();
 try{
  const project=captureCompleteProject();
  const maps=await Promise.all(['protomaps','sentinel2'].map(readBasemapPack));
  const regions=terrainDB?await terrainDB.all():[];
  const backups=backupHistory?await backupHistory.list():[];
  const installed=maps.filter(Boolean);
  const mapBytes=installed.reduce((total,pack)=>total+pack.bytes,0);
  const terrainIds=new Set(regions.flatMap(region=>region.tileIds||[]));
  const projectBytes=new Blob([JSON.stringify({project,backups,tools:extraTools})]).size;
  const approximateBytes=11610000+mapBytes+projectBytes+terrainIds.size*30000;
  info.textContent=project.layers.length+' 個圖層 · '+backups.length+' 份備份 · '+extraTools.length+' 個擴充工具 · '+regions.length+' 個地形區。壓縮前約 '+(approximateBytes/1e6).toFixed(1)+' MB（地形以平均圖磚大小估計）。底圖 '+installed.map(pack=>pack.name).join('、')+'（圖包約 '+(mapBytes/1e6).toFixed(1)+' MB）。'+(maps.some(pack=>!pack)?' 尚未下載的街道或衛星圖包不會納入。':'');
 }catch(error){info.textContent='無法讀取打包清單：'+error.message;}
};$('package-close').onclick=()=>packageDialog.close();
$('package-create').onclick=async()=>{if(offlineBundle||!canPackageWebsite())return;const button=$('package-create');button.disabled=true;try{await loadPrintScript('vendor/jszip.min.js','JSZip');const excluded=new Set(['offline-files.json','sw.js','device-transfer.mjs','live-vehicles.mjs']);const files=await fetch('offline-files.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('打包清單載入失敗');return r.json()}).then(files=>files.filter(path=>!excluded.has(path))),zip=new JSZip(),bundleState=captureCompleteProject();if(['street','satellite'].includes(bundleState.settings.basemap))bundleState.settings.basemap='vector';const basemapPacks=[];for(const source of ['protomaps','sentinel2']){const pack=await readBasemapPack(source);if(!pack)continue;const {blob,...metadata}=pack;const path='basemaps/'+source+'.pmtiles';zip.file(path,blob,{compression:'STORE'});basemapPacks.push({...metadata,path});}const regions=terrainDB?await terrainDB.all():[],tileIds=[...new Set(regions.flatMap(r=>r.tileIds||[]))],id=uid();for(let i=0;i<files.length;i++){const path=files[i];$('package-status').textContent='收集網站檔案 '+(i+1)+' / '+files.length;const response=await fetch(path,{cache:'no-store'});if(!response.ok)throw Error(path+' 載入失敗');if(/^(index|workspace)\.html$/.test(path)){const policy="default-src 'self'; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; frame-src 'self' blob:; object-src 'none'; form-action 'self'";
      const html=(await response.text()).replace(/<head>/i,'<head><meta http-equiv="Content-Security-Policy" content="'+policy+'">').replace('<script src="vendor/leaflet.js">','<script src="bundle-config.js?bundle='+id+'"></script><script src="offline-bootstrap.js?bundle='+id+'"></script><script src="vendor/leaflet.js">');zip.file(path,html)}else zip.file(path,await response.blob())}for(let i=0;i<tileIds.length;i++){const tile=await terrainDB.tile(tileIds[i]);if(!tile)throw Error('地形區域不完整：'+tileIds[i]+'，請先完成下載');zip.file('terrain/'+tileIds[i]+'.png',tile.blob,{compression:'STORE'});$('package-status').textContent='收集離線高度 '+(i+1)+' / '+tileIds.length}const config={format:2,id,tools:extraTools,basemapPacks,state:bundleState,regions,tileIds,library:workspaceStorage.getItem('map-project-library'),backupVersions:backupHistory?await backupHistory.list():[]};zip.file('bundle-config.js','window.MPS_BUNDLE='+JSON.stringify(config)+';');zip.file('project.json',JSON.stringify(bundleState,null,2));zip.file('bundle-id.txt',id);zip.file('離線使用說明.txt','MPS 離線包\r\n1. 請完整解壓縮到資料夾，不要直接從 ZIP 執行。\r\n2. Windows 雙擊 MPS-Offline.exe；瀏覽器會自動開啟。啟動後可直接使用打包時的離線工具。\r\n3. 系統匣 MPS 圖示可重新開啟瀏覽器或退出服務。\r\n4. 首次啟動載入包內專案；同來源已存在資料則保留原資料，可在檔案與備份選擇載入打包專案。\r\n5. 已下載的底圖及高度區域可離線使用。\r\n6. 非 Windows 系統可自行以 localhost HTTP 伺服器服務此資料夾；不可直接雙擊 index.html。\r\n7. 使用時新增的資料保存在此瀏覽器，請另行儲存專案備份。');const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}},p=>$('package-status').textContent='壓縮中 '+Math.round(p.percent)+'%');download(blob,'MPS-offline-'+new Date().toISOString().slice(0,10)+'.zip','application/zip');$('package-status').textContent='壓縮包已下載；請完整解壓縮後執行 MPS-Offline.exe。'}catch(e){$('package-status').textContent='打包未完成：'+e.message}finally{button.disabled=false}};
if(window.MPS_BUNDLE){for(const option of [...$('basemap').options])if(option.value!=='vector')option.remove();const restore=document.createElement('button');restore.textContent='載入打包專案';restore.onclick=()=>{snapshot();state=validateProject(clone(window.MPS_BUNDLE.state));save();refreshUI();renderCompass();restoreLayout();toast('已載入離線包內的專案')};$('files-panel').querySelector('.section-body').prepend(restore);if(window.MPS_BUNDLE.library&&!workspaceStorage.getItem('map-project-library'))workspaceStorage.setItem('map-project-library',window.MPS_BUNDLE.library)}
restoreLayout();

map.getContainer().addEventListener('click',e=>{if(performance.now()<(map._mpsCompassPinchUntil||0)){e.stopImmediatePropagation();e.preventDefault();return}if(tool!=='compass'||e.target.closest('.compass-center,.leaflet-control,button,a,input,select,.draggable-scale'))return;e.stopImmediatePropagation();e.preventDefault();if(compassFollowing){compassFollowing=false;save();return}const at=map.mouseEventToContainerPoint(e),near=visibleSnapPoints().map(p=>({...p,pixel:map.latLngToContainerPoint(p.position)})).filter(p=>p.pixel.distanceTo(at)<24).sort((a,b)=>a.pixel.distanceTo(at)-b.pixel.distanceTo(at))[0],ll=map.containerPointToLatLng(at);pickCompass(near?.position||[ll.lat,standardLongitude(ll.lng),0])},true);
const refreshBeforeCompass=refreshUI;refreshUI=function(){refreshBeforeCompass();renderCompass()};

function axisTickClass(seconds, step) {
  const interval = Math.max(1, Math.round(step * 3600));
  const intervals = [1,2,5,10,15,30,60,120,300,600,900,1800,3600,7200,18000,36000,54000,72000,108000,162000,216000,324000,648000];
  // Only use a larger interval that lands on the currently visible tick grid.
  const middle = intervals.find(value => value > interval && value % interval === 0) || interval * 2;
  const major = intervals.find(value => value > middle && value % middle === 0) || middle * 2;
  if (seconds % major === 0) return ' degree-tick';
  return seconds % middle === 0 ? ' five-minute-tick' : '';
}

function printThemeOptions(options){if(state.settings.theme!=='bright')return{};if(options.pane==='basePane')return{color:'#617b6c',fillColor:'#d5e5d8',fillOpacity:1};const colors={'#6ed7bd':'#1d7763','#7ba6cf':'#315f88','#8ebeff':'#286bad','#ff8997':'#b33d52','#edc45c':'#956b16','#ffdb8f':'#8c6223'};return{color:colors[options.color]||options.color,fillColor:colors[options.fillColor]||options.fillColor}}

document.addEventListener('click',e=>{for(const group of document.querySelectorAll('.toolbar>details.layout-group[open]'))if(!group.contains(e.target)&&!e.target.closest('#instrument-menu,#color-menu'))group.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const group of document.querySelectorAll('.toolbar>details.layout-group[open]'))group.open=false});

// Search, operation guidance, label layout, backup history and print templates.
function uxButton(id,label,svg){const b=document.createElement('button');b.id=id;b.className='icon-button';b.title=label;b.setAttribute('aria-label',label);b.innerHTML=svg;document.querySelector('.toolbar').append(b);return b}
const searchButton=uxButton('global-search-button','統一搜尋（Ctrl+K）','<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>');
const searchDialog=document.createElement('dialog');searchDialog.id='global-search-dialog';searchDialog.innerHTML='<div class="ux-dialog-heading"><h2>統一搜尋</h2><button id="global-search-close" aria-label="關閉搜尋">關閉</button></div><label for="global-search-input">航點、航路、圖層、物件名稱或座標</label><input id="global-search-input" type="search" placeholder="例如 APU、B591、圖層名稱、25.05, 121.55" autocomplete="off"><p>座標順序：緯度、經度；支援 MGRS、十進位及度分秒，例如 25°03′00″N, 121°33′00″E。</p><p id="global-search-count" role="status"></p><div id="global-search-results" class="ux-result-list"></div>';document.body.append(searchDialog);
searchDialog.style.position='fixed';
searchDialog.style.inset='min(14vh,100px) 0 auto';
searchDialog.style.zIndex='1200';
map.getContainer().addEventListener('click',()=>{
  if(searchDialog.open)searchDialog.close();
},true);
searchDialog.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!event.isComposing){event.preventDefault();event.stopPropagation();searchDialog.close();}
});
const searchHighlights=L.layerGroup().addTo(map);let searchCircle=null;
function searchItems(){const items=[];for(const p of waypointPicker.getPoints())items.push({key:'waypoint:'+p.id,kind:'航點',name:p.name,detail:p.category+' · '+p.station,points:[p.position]});for(const r of routes)items.push({key:'route:'+r.name,kind:'航路',name:r.name,detail:r.points.length+' 個航點',points:r.points.map(p=>[p.lat,p.lng,0])});for(const ref of references)items.push({key:'reference:'+ref.id,kind:'圖層',name:ref.name,detail:'參考圖層',points:ref.pathPoints||ref.points});for(const layer of state.layers){items.push({key:'layer:'+layer.id,kind:'圖層',layerId:layer.id,name:layer.name,detail:(layer.visible?'已顯示':'未顯示')+' · '+layer.objects.length+' 物件',points:layer.objects.flatMap(o=>o.points),geometries:layer.objects.map(o=>({type:o.type,points:o.points}))});for(const object of layer.objects){items.push({key:'object:'+object.id,kind:isCompassArc(object)?curveTitle(object):'物件',layerId:layer.id,name:object.name,detail:layer.name+' · '+(object.description||'')+' '+(object.pointProperties||[]).map(p=>p.name||'').join(' '),points:object.points});if(!isCompassArc(object))object.points.forEach((p,i)=>{const n=object.pointProperties?.[i]?.name||object.boxVertices?.[i]?.name;if(n&&n!==object.name)items.push({key:'object:'+object.id,kind:'物件頂點',layerId:layer.id,name:n,detail:layer.name+' / '+object.name,points:[p]})})}}if(riverController)items.push(...riverController.getSearchItems());return items}
function locateSearchResult(item){if(item.key?.startsWith('river:')&&riverController){searchDialog.close();return riverController.locateRiver(item.riverId)}if(!item.points.length){toast('此圖層尚無可定位的物件');return}searchDialog.close();if(item.key){toggleLocate(item);return}setTool('pan');searchHighlights.clearLayers();if(item.points.length===1){const p=item.points[0];map.setView(p,Math.max(map.getZoom(),10));const highlight=L.circleMarker(p,{radius:13,weight:3,color:state.settings.theme==='bright'?'#9a3b09':'#ffd27c',fillOpacity:0,interactive:false}).addTo(searchHighlights);L.popup({closeOnClick:true}).setLatLng(p).setContent(showPointPopup(item.kind+' · '+item.name,p)).once('remove',()=>searchHighlights.removeLayer(highlight)).openOn(map)}else{map.fitBounds(L.latLngBounds(item.key?.startsWith('object:')?pointsNearWorld(item.points,map.getCenter().lng):item.points),{padding:[65,65],maxZoom:12});for(const geometry of item.geometries||[{type:'line',points:item.points}]){const color=state.settings.theme==='bright'?'#ac450f':'#ffd27c';if(geometry.type==='point')L.circleMarker(geometry.points[0],{radius:13,color,fillOpacity:0,weight:3,interactive:false}).addTo(searchHighlights);else L.polyline(geometry.type==='polygon'?[...geometry.points,geometry.points[0]]:geometry.points,{weight:5,color,opacity:.85,dashArray:'6 5',interactive:false}).addTo(searchHighlights)}toast('已定位 '+item.kind+'：'+item.name)}scheduleLabelLayout()}
// OurAirports public domain IATA lookup
const airportCodes={"RCSS":"TSA","RCTP":"TPE","RCKH":"KHH","RCMQ":"RMQ","RCNN":"TNN","RCQC":"MZG","RCKU":"CYI","RCYU":"HUN","RCFN":"TTT","RCBS":"KNH","RCMT":"MFK","RCFG":"LZN","RCKW":"HCN","RCLY":"KYD","RCGI":"GNI","CN-0249":"LSG","RJAA":"NRT","RJAF":"MMJ","RJAH":"IBR","RJBB":"KIX","RJBD":"SHM","RJBE":"UKB","RJBT":"TJH","RJCB":"OBO","RJCC":"CTS","RJCH":"HKD","RJCK":"KUH","RJCM":"MMB","RJCN":"SHB","RJCO":"OKD","RJCW":"WKJ","RJDA":"AXJ","RJDB":"IKI","RJDC":"UBJ","RJDT":"TSJ","RJEB":"MBE","RJEC":"AKJ","RJEO":"OIR","RJER":"RIS","RJFC":"KUM","RJFE":"FUJ","RJFF":"FUK","RJFG":"TNE","RJFK":"KOJ","RJFM":"KMI","RJFO":"OIT","RJFR":"KKJ","RJFS":"HSG","RJFT":"KMJ","RJFU":"NGS","RJGG":"NGO","RJKA":"ASJ","RJKB":"OKE","RJKI":"KKX","RJKN":"TKN","RJNA":"NKM","RJNK":"KMQ","RJNO":"OKI","RJNS":"FSZ","RJNT":"TOY","RJNW":"NTQ","RJOA":"HIJ","RJOB":"OKJ","RJOC":"IZO","RJOH":"YGJ","RJOI":"IWK","RJOK":"KCZ","RJOM":"MYJ","RJOO":"ITM","RJOR":"TTJ","RJOS":"TKS","RJOT":"TAK","RJOW":"IWJ","RJSA":"AOJ","RJSC":"GAJ","RJSD":"SDS","RJSF":"FKS","RJSI":"HNA","RJSK":"AXT","RJSM":"MSJ","RJSN":"KIJ","RJSR":"ONJ","RJSS":"SDJ","RJSY":"SYO","RJTH":"HAC","RJTO":"OIM","RJTQ":"MYE","RJTT":"HND","RKJB":"MWX","RKJJ":"KWJ","RKJK":"KUV","RKJY":"RSU","RKNW":"WJU","RKNY":"YNY","RKPC":"CJU","RKPK":"PUS","RKPS":"HIN","RKPU":"USN","RKSI":"ICN","RKSS":"GMP","RKTH":"KPO","RKTN":"TAE","RKTU":"CJJ","ROAH":"OKA","ROIG":"ISG","ROKJ":"UEO","ROMD":"MMD","ROMY":"MMY","RORA":"AGJ","RORK":"KTD","RORS":"SHI","RORT":"TRA","RORY":"RNJ","ROYN":"OGN","RPEN":"ENI","RPLB":"SFS","RPLC":"CRK","RPLE":"BSI","RPLI":"LAO","RPLK":"DRP","RPLL":"MNL","RPLO":"CYU","RPMC":"CBO","RPMD":"DVO","RPME":"BXU","RPMG":"DPL","RPMH":"CGM","RPMJ":"JOL","RPMN":"TWT","RPMO":"OZC","RPMP":"PAG","RPMR":"GES","RPMS":"SUG","RPMY":"CGY","RPMZ":"ZAM","RPNS":"IAO","RPSP":"TAG","RPSV":"SWL","RPUH":"SJI","RPUN":"WNP","RPUO":"BSO","RPUT":"TUG","RPUV":"VRC","RPUY":"CYZ","RPVA":"TAC","RPVB":"BCD","RPVC":"CYP","RPVD":"DGT","RPVE":"MPH","RPVF":"CRM","RPVI":"ILO","RPVJ":"MBT","RPVK":"KLO","RPVM":"CEB","RPVP":"PPS","RPVR":"RXS","RPVU":"TBH","RPVV":"USU","ZBAA":"PEK","ZBAD":"PKX","ZBCD":"CDE","ZBCF":"CIF","ZBCZ":"CIH","ZBDH":"BPE","ZBDS":"DSN","ZBDT":"DAT","ZBER":"ERL","ZBES":"YIE","ZBHD":"HDG","ZBHZ":"HUO","ZBLA":"HLD","ZBLF":"LFQ","ZBLL":"LLV","ZBMZ":"NZH","ZBOW":"BAV","ZBSG":"SZH","ZBSJ":"SJW","ZBSN":"TVS","ZBTJ":"TSN","ZBTL":"TGO","ZBUC":"UCB","ZBUH":"WUA","ZBUL":"HLH","ZBXH":"XIL","ZBXZ":"WUT","ZBYC":"YCU","ZBYN":"TYN","ZBYZ":"RLK","ZBZJ":"ZQZ","ZBZL":"NZL","ZGBH":"BHY","ZGBS":"AEB","ZGCD":"CGD","ZGCJ":"HJJ","ZGCZ":"HCZ","ZGDY":"DYG","ZGFS":"FUO","ZGGG":"CAN","ZGHA":"CSX","ZGHC":"HCJ","ZGHY":"HNY","ZGHZ":"HUZ","ZGKL":"KWL","ZGLG":"LLF","ZGMX":"MXZ","ZGNN":"NNG","ZGOW":"SWA","ZGSD":"ZUH","ZGSY":"WGN","ZGSZ":"SZX","ZGWZ":"WUZ","ZGXX":"DXJ","ZGYL":"YLX","ZGYY":"YYA","ZGZH":"LZH","ZGZJ":"ZHA","ZHCC":"CGO","ZHEC":"EHU","ZHES":"ENH","ZHHH":"WUH","ZHJZ":"SHS","ZHLY":"LYA","ZHNY":"NNY","ZHQQ":"HQQ","ZHSN":"HPG","ZHSY":"WDS","ZHXF":"XFN","ZHXY":"XAI","ZHYC":"YIH","ZJHK":"HAK","ZJQH":"BAR","ZJSY":"SYX","ZLAK":"AKA","ZLDH":"DNH","ZLDL":"HXD","ZLGL":"GMQ","ZLGM":"GOQ","ZLGY":"GYU","ZLHB":"HBQ","ZLHX":"HTT","ZLHZ":"HZG","ZLIC":"INC","ZLJC":"JIC","ZLJQ":"JGN","ZLLL":"LHW","ZLLN":"LNL","ZLQY":"IQN","ZLTS":"THQ","ZLXH":"GXH","ZLXN":"XNN","ZLXY":"XIY","ZLYA":"ENY","ZLYL":"UYN","ZLYS":"YUS","ZLZW":"ZHY","ZLZY":"YZY","ZPBS":"BSD","ZPCW":"CWJ","ZPDL":"DLU","ZPDQ":"DIG","ZPJH":"JHG","ZPJM":"JMJ","ZPLC":"LNJ","ZPLJ":"LJG","ZPMS":"LUM","ZPPP":"KMG","ZPSM":"SYM","ZPWS":"WNH","ZSAM":"XMN","ZSAQ":"AQG","ZSCG":"CZX","ZSCN":"KHN","ZSDY":"DOY","ZSFY":"FUG","ZSFZ":"FOC","ZSGZ":"KOW","ZSHC":"HGH","ZSHZ":"HZA","ZSJD":"JDZ","ZSJG":"JNG","ZSJJ":"JIU","ZSJN":"TNA","ZSJU":"JUZ","ZSLG":"LYG","ZSLO":"LCX","ZSLQ":"HYN","ZSLY":"LYI","ZSNB":"NGB","ZSNJ":"NKG","ZSNT":"NTG","ZSOF":"HFE","ZSPD":"PVG","ZSQD":"TAO","ZSQZ":"JJN","ZSRZ":"RIZ","ZSSH":"HIA","ZSSM":"SQJ","ZSSR":"SQD","ZSSS":"SHA","ZSTX":"TXN","ZSWA":"WHA","ZSWF":"WEF","ZSWH":"WEH","ZSWX":"WUX","ZSWY":"WUS","ZSWZ":"WNZ","ZSXZ":"XUZ","ZSYA":"YTY","ZSYC":"YIC","ZSYN":"YNZ","ZSYT":"YNT","ZSYW":"YIW","ZSZS":"HSN","ZUAL":"NGQ","ZUAS":"AVA","ZUBD":"BPX","ZUBJ":"BFJ","ZUCK":"CKG","ZUDA":"DZH","ZUDC":"DCY","ZUDX":"DAX","ZUGU":"GYS","ZUGY":"KWE","ZUGZ":"GZG","ZUJZ":"JZH","ZUKD":"KGT","ZUKJ":"KJH","ZULB":"LLB","ZULS":"LXA","ZULZ":"LZO","ZUMT":"WMT","ZUMY":"MIG","ZUNC":"NAO","ZUNP":"HZH","ZUNZ":"LZY","ZUPS":"LPF","ZUQJ":"JIQ","ZURK":"RKZ","ZUSH":"LGZ","ZUTF":"TFU","ZUTR":"TEN","ZUUU":"CTU","ZUWL":"CQW","ZUWS":"WSK","ZUWX":"WXN","ZUXC":"XIC","ZUYB":"YBP","ZUYI":"ACX","ZUZH":"PZI","ZUZY":"ZYI","ZWAK":"AKU","ZWAL":"ACF","ZWAT":"AAT","ZWBL":"BPL","ZWCM":"IQM","ZWFY":"FYN","ZWHM":"HMI","ZWHZ":"SHF","ZWKC":"KCA","ZWKL":"KRL","ZWKM":"KRY","ZWKN":"KJI","ZWNL":"NLT","ZWRQ":"RQA","ZWSC":"QSZ","ZWSH":"KHG","ZWTC":"TCG","ZWTL":"TLQ","ZWTN":"HTN","ZWWW":"URC","ZWYN":"YIN","ZWYT":"YTW","ZYAS":"AOG","ZYBA":"DBC","ZYBS":"NBS","ZYCC":"CGQ","ZYCH":"CNI","ZYCY":"CHG","ZYDD":"DDG","ZYDQ":"DQA","ZYDU":"DTU","ZYFY":"FYJ","ZYHB":"HRB","ZYHE":"HEK","ZYJD":"JGD","ZYJM":"JMU","ZYJS":"JSJ","ZYJX":"JXA","ZYJZ":"JNZ","ZYLD":"LDS","ZYMD":"MDG","ZYMH":"OHE","ZYQQ":"NDG","ZYSQ":"YSQ","ZYTL":"DLC","ZYTN":"TNH","ZYTX":"SHE","ZYYJ":"YNJ","ZYYK":"YKH","03N":"UTK","38WA":"BYW","4A2":"ATT","4K0":"PDB","4K5":"KOZ","4KA":"TNK","51Z":"MNT","5A8":"WKK","78WA":"CWS","7WA5":"SSW","90WA":"WDN","A61":"WTL","A63":"TWA","A79":"KCQ","AGGA":"AKS","AGGB":"BNY","AGGC":"CHY","AGGE":"BAS","AGGF":"FRE","AGGH":"HIR","AGGK":"IRA","AGGL":"SCZ","AGGM":"MUA","AGGN":"GZO","AGGO":"MNY","AGGR":"RNL","AGGT":"NNB","AGGU":"RUS","AGGV":"VAO","AGGY":"XYA","AGKG":"KGE","AGOB":"MHM","AGOK":"GTA","AGRM":"RBV","ANYN":"INU","AYBA":"VMU","AYBK":"BUA","AYBM":"OPU","AYCH":"CMU","AYDU":"DAU","AYET":"BOT","AYGA":"GKA","AYGN":"GUR","AYGR":"PNP","AYGT":"GMI","AYHK":"HKN","AYIQ":"KIE","AYKA":"LSA","AYKI":"UNG","AYKK":"KRI","AYKM":"KMA","AYKV":"KVG","AYKY":"LNV","AYMD":"MAG","AYMH":"HGU","AYMN":"MDU","AYMO":"MAS","AYMR":"MXH","AYMS":"MIS","AYNZ":"LAE","AYOB":"OBX","AYPY":"POM","AYSS":"TDS","AYTA":"TIZ","AYTB":"TBG","AYTI":"TPI","AYTK":"RAB","AYTU":"TFI","AYVN":"VAI","AYWD":"WBM","AYWK":"WWK","BGAA":"JEG","BGCO":"CNP","BGGH":"GOH","BGJN":"JAV","BGKK":"KUS","BGMQ":"JSU","BGPT":"JFR","BGQQ":"NAQ","BGSF":"SFJ","BGSS":"JHS","BGUK":"JUV","BGUQ":"JQA","BIAR":"AEY","BIEG":"EGS","BIGR":"GRY","BIHN":"HFN","BIIS":"IFJ","BIKF":"KEF","BIRK":"RKV","BITN":"THO","BIVO":"VPN","BKPR":"PRN","CAD4":"YZZ","CAJ4":"YAA","CAT4":"XQU","CAT5":"YMP","CBBC":"ZEL","CCA6":"YWM","CCD4":"YSO","CCE4":"YBI","CCH4":"YHG","CCK4":"YFX","CCP4":"YHA","CCZ2":"YRG","CEM3":"YLE","CJV7":"SUR","CKB6":"YAX","CKL3":"WNN","CKQ3":"YNO","CKX":"CKX","CNE3":"XBE","CNH2":"YNP","CNM5":"KIF","CO-LCR":"LCR","CPV8":"KEW","CSU2":"YKU","CTB6":"ZTB","CTT5":"ZGS","CTU5":"ZLT","CYAB":"YAB","CYAC":"YAC","CYAG":"YAG","CYAL":"YAL","CYAM":"YAM","CYAQ":"XKS","CYAS":"YKG","CYAT":"YAT","CYAY":"YAY","CYAZ":"YAZ","CYBB":"YBB","CYBC":"YBC","CYBD":"QBC","CYBE":"YBE","CYBF":"YBY","CYBG":"YBG","CYBK":"YBK","CYBL":"YBL","CYBQ":"XTL","CYBR":"YBR","CYBT":"YBT","CYBV":"YBV","CYBX":"YBX","CYCA":"YRF","CYCB":"YCB","CYCD":"YCD","CYCG":"YCG","CYCO":"YCO","CYCR":"YCR","CYCS":"YCS","CYCY":"YCY","CYDA":"YDA","CYDF":"YDF","CYDL":"YDL","CYDN":"YDN","CYDP":"YDP","CYEG":"YEG","CYEK":"YEK","CYER":"YER","CYEV":"YEV","CYFA":"YFA","CYFB":"YFB","CYFC":"YFC","CYFH":"YFH","CYFO":"YFO","CYFS":"YFS","CYFT":"YMN","CYGH":"YGH","CYGL":"YGL","CYGO":"YGO","CYGP":"YGP","CYGR":"YGR","CYGT":"YGT","CYGV":"YGV","CYGW":"YGW","CYGX":"YGX","CYGZ":"YGZ","CYHA":"YQC","CYHH":"YNS","CYHI":"YHI","CYHK":"YHK","CYHM":"YHM","CYHO":"YHO","CYHP":"YHP","CYHR":"YHR","CYHU":"YHU","CYHY":"YHY","CYHZ":"YHZ","CYIF":"YIF","CYIK":"YIK","CYIO":"YIO","CYIV":"YIV","CYKA":"YKA","CYKD":"LAK","CYKF":"YKF","CYKG":"YWB","CYKL":"YKL","CYKO":"AKV","CYKP":"YOG","CYKQ":"YKQ","CYLA":"YPJ","CYLC":"YLC","CYLH":"YLH","CYLK":"YSG","CYLL":"YLL","CYLS":"YLK","CYLU":"XGR","CYLW":"YLW","CYMH":"YMH","CYMM":"YMM","CYMO":"YMO","CYMT":"YMT","CYMU":"YUD","CYMX":"YMX","CYNA":"YNA","CYNC":"YNC","CYND":"YND","CYNE":"YNE","CYNL":"YNL","CYOC":"YOC","CYOH":"YOH","CYOJ":"YOJ","CYOW":"YOW","CYPA":"YPA","CYPC":"YPC","CYPE":"YPE","CYPH":"YPH","CYPL":"YPL","CYPM":"YPM","CYPN":"YPN","CYPO":"YPO","CYPQ":"YPQ","CYPR":"YPR","CYPW":"YPW","CYPX":"YPX","CYPY":"YPY","CYPZ":"YPZ","CYQA":"YQA","CYQB":"YQB","CYQD":"YQD","CYQG":"YQG","CYQH":"YQH","CYQK":"YQK","CYQL":"YQL","CYQM":"YQM","CYQN":"YQN","CYQQ":"YQQ","CYQR":"YQR","CYQT":"YQT","CYQU":"YQU","CYQX":"YQX","CYQY":"YQY","CYQZ":"YQZ","CYRA":"YRA","CYRB":"YRB","CYRJ":"YRJ","CYRL":"YRL","CYRO":"YRO","CYRS":"YRS","CYRT":"YRT","CYSB":"YSB","CYSF":"YSF","CYSJ":"YSJ","CYSK":"YSK","CYSM":"YSM","CYSN":"YCM","CYST":"YST","CYSY":"YSY","CYTE":"YTE","CYTH":"YTH","CYTL":"YTL","CYTQ":"YTQ","CYTS":"YTS","CYTZ":"YTZ","CYUL":"YUL","CYUT":"YUT","CYUX":"YUX","CYUY":"YUY","CYVB":"YVB","CYVC":"YVC","CYVL":"YCK","CYVM":"YVM","CYVO":"YVO","CYVP":"YVP","CYVQ":"YVQ","CYVR":"YVR","CYVV":"YVV","CYVZ":"YVZ","CYWE":"YFJ","CYWG":"YWG","CYWJ":"YWJ","CYWK":"YWK","CYWL":"YWL","CYWP":"YWP","CYXC":"YXC","CYXE":"YXE","CYXH":"YXH","CYXJ":"YXJ","CYXL":"YXL","CYXN":"YXN","CYXP":"YXP","CYXS":"YXS","CYXT":"YXT","CYXU":"YXU","CYXX":"YXX","CYXY":"YXY","CYYB":"YYB","CYYC":"YYC","CYYD":"YYD","CYYE":"YYE","CYYF":"YYF","CYYG":"YYG","CYYH":"YYH","CYYJ":"YYJ","CYYL":"YYL","CYYQ":"YYQ","CYYR":"YYR","CYYT":"YYT","CYYY":"YYY","CYYZ":"YYZ","CYZF":"YZF","CYZG":"YZG","CYZP":"YZP","CYZS":"YZS","CYZT":"YZT","CYZU":"YZU","CYZV":"YZV","CZBD":"ILF","CZBF":"ZBF","CZEM":"ZEM","CZFD":"ZFD","CZFG":"XPK","CZFM":"ZFM","CZFN":"ZFN","CZGI":"ZGI","CZKE":"ZKE","CZMD":"MSA","CZMT":"ZMT","CZPB":"ZPB","CZRJ":"ZRJ","CZSJ":"ZSJ","CZSN":"XSI","CZTA":"YDV","CZTM":"ZTM","CZUM":"ZUM","CZWH":"XLB","CZWL":"ZWL","DAAE":"BJA","DAAG":"ALG","DAAJ":"DJG","DAAP":"VVZ","DAAS":"QSF","DAAT":"TMR","DAAV":"GJL","DAAY":"MZW","DABB":"AAE","DABC":"CZL","DABS":"TEE","DABT":"BLJ","DAOF":"TIN","DAOI":"CFK","DAON":"TLM","DAOO":"ORN","DAOR":"CBH","DAOY":"EBH","DATM":"BMW","DAUA":"AZR","DAUB":"BSK","DAUE":"ELG","DAUG":"GHA","DAUH":"HME","DAUI":"INZ","DAUK":"TGR","DAUL":"LOO","DAUO":"ELU","DAUT":"TMX","DAUU":"OGX","DAUZ":"IAM","DBBB":"COO","DFFD":"OUA","DFOO":"BOY","DGAA":"ACC","DGLE":"TML","DGSI":"KMS","DGSN":"NYI","DGTK":"TKD","DIAP":"ABJ","DIBK":"BYK","DIKO":"HGO","DISP":"SPY","DLR":"DLR","DNAA":"ABV","DNAI":"QUO","DNAK":"AKR","DNAS":"ABB","DNBC":"BCU","DNBE":"BNI","DNCA":"CBQ","DNEN":"ENU","DNGO":"GMO","DNIB":"IBA","DNIL":"ILR","DNIM":"QOW","DNJO":"JOS","DNKA":"KAD","DNKN":"KAN","DNMA":"MIU","DNMK":"MDI","DNMM":"LOS","DNPO":"PHC","DNSO":"SKO","DNSU":"QRW","DNYO":"YOL","DPT":"DPT","DRRN":"NIM","DRZR":"ZND","DTKA":"TBJ","DTMB":"MIR","DTNH":"NBE","DTTA":"TUN","DTTJ":"DJE","DTTX":"SFA","DTTZ":"TOE","DXXX":"LFW","EBAW":"ANR","EBBR":"BRU","EBCI":"CRL","EBLG":"LGG","EBOS":"OST","EDAH":"HDF","EDDB":"BER","EDDC":"DRS","EDDE":"ERF","EDDF":"FRA","EDDG":"FMO","EDDH":"HAM","EDDK":"CGN","EDDL":"DUS","EDDM":"MUC","EDDN":"NUE","EDDP":"LEJ","EDDR":"SCN","EDDS":"STR","EDDV":"HAJ","EDDW":"BRE","EDFH":"HHN","EDFM":"MHG","EDHL":"LBC","EDJA":"FMM","EDLP":"PAD","EDLV":"NRN","EDLW":"DTM","EDNY":"FDH","EDSB":"FKB","EDVK":"KSF","EDWE":"EME","EDWG":"AGE","EDWJ":"JUI","EDWR":"BMK","EDWS":"NOD","EDWY":"NRD","EDWZ":"BMR","EDXB":"HEI","EDXH":"HGL","EDXW":"GWT","EEKA":"KDL","EEKE":"URE","EEPU":"EPU","EETN":"TLL","EETU":"TAY","EFET":"ENF","EFHK":"HEL","EFIV":"IVL","EFJO":"JOE","EFJY":"JYV","EFKE":"KEM","EFKI":"KAJ","EFKK":"KOK","EFKS":"KAO","EFKT":"KTT","EFKU":"KUO","EFLP":"LPP","EFMA":"MHQ","EFOU":"OUL","EFPO":"POR","EFRO":"RVN","EFSA":"SVL","EFTP":"TMP","EFTU":"TKU","EFVA":"VAA","EGAA":"BFS","EGAC":"BHD","EGAE":"LDY","EGBB":"BHX","EGCC":"MAN","EGEC":"CAL","EGED":"EOI","EGEF":"FIE","EGEL":"COL","EGEN":"NRL","EGEO":"OBN","EGEP":"PPW","EGER":"SOY","EGES":"NDY","EGET":"LWK","EGEW":"WRY","EGEY":"CSA","EGFF":"CWL","EGGD":"BRS","EGGP":"LPL","EGGW":"LTN","EGHC":"LEQ","EGHE":"ISC","EGHH":"BOH","EGHI":"SOU","EGHQ":"NQY","EGJA":"ACI","EGJB":"GCI","EGJJ":"JER","EGKK":"LGW","EGLC":"LCY","EGLL":"LHR","EGMC":"SEN","EGNJ":"HUY","EGNM":"LBA","EGNS":"IOM","EGNT":"NCL","EGNV":"MME","EGNX":"EMA","EGPA":"KOI","EGPB":"LSI","EGPC":"WIC","EGPD":"ABZ","EGPE":"INV","EGPF":"GLA","EGPH":"EDI","EGPI":"ILY","EGPK":"PIK","EGPL":"BEB","EGPN":"DND","EGPO":"SYY","EGPR":"BRR","EGPU":"TRE","EGSH":"NWI","EGSS":"STN","EGTE":"EXT","EGYP":"MPN","EHAM":"AMS","EHBK":"MST","EHEH":"EIN","EHGG":"GRQ","EHRD":"RTM","EICA":"NNR","EICK":"ORK","EIDL":"CFN","EIDW":"DUB","EIIM":"IOR","EIIR":"INQ","EIKN":"NOC","EIKY":"KIR","EIMN":"IIA","EINN":"SNN","EJT":"EJT","EKAH":"AAR","EKBI":"BLL","EKCH":"CPH","EKEB":"EBJ","EKKA":"KRP","EKLS":"BYR","EKOD":"ODE","EKRK":"RKE","EKRN":"RNN","EKSB":"SGD","EKVG":"FAE","EKYT":"AAL","ELLX":"LUX","ENAL":"AES","ENAN":"ANX","ENAT":"ALF","ENBL":"FDE","ENBN":"BNN","ENBO":"BOO","ENBR":"BGO","ENBS":"BJF","ENBV":"BVG","ENCN":"KRS","ENDU":"BDU","ENEV":"EVE","ENFL":"FRO","ENGM":"OSL","ENHD":"HAU","ENHF":"HFT","ENHK":"HAA","ENHV":"HVG","ENKB":"KSU","ENKR":"KKN","ENLK":"LKN","ENMH":"MEH","ENML":"MOL","ENMS":"MJF","ENNA":"LKL","ENNM":"OSY","ENOL":"OLA","ENOV":"HOV","ENRA":"MQN","ENRM":"RVK","ENRO":"RRS","ENRS":"RET","ENSB":"LYR","ENSD":"SDN","ENSG":"SOG","ENSH":"SVJ","ENSK":"SKN","ENSO":"SRP","ENSR":"SOJ","ENSS":"VAW","ENST":"SSJ","ENTC":"TOS","ENTO":"TRF","ENVA":"TRD","ENVD":"VDS","ENZV":"SVG","EPBY":"BZG","EPGD":"GDN","EPKK":"KRK","EPKT":"KTW","EPLB":"LUZ","EPLL":"LCJ","EPMO":"WMI","EPPO":"POZ","EPRA":"RDO","EPRZ":"RZE","EPSC":"SZZ","EPSY":"SZY","EPWA":"WAW","EPWR":"WRO","EPZG":"IEG","ESDF":"RNB","ESGG":"GOT","ESGJ":"JKG","ESGT":"THN","ESKM":"MXX","ESKN":"NYO","ESKS":"SCR","ESMQ":"KLR","ESMS":"MMX","ESMT":"HAD","ESMX":"VXO","ESND":"EVG","ESNG":"GEV","ESNK":"KRF","ESNL":"LYC","ESNN":"SDL","ESNO":"OER","ESNQ":"KRN","ESNS":"SFT","ESNU":"UME","ESNV":"VHM","ESNX":"AJR","ESNZ":"OSD","ESOE":"ORB","ESOH":"HFS","ESOK":"KSD","ESOW":"VST","ESPA":"LLA","ESSA":"ARN","ESSB":"BMA","ESSD":"BLE","ESSL":"LPI","ESSP":"NRK","ESST":"TYF","ESSV":"VBY","ESTA":"AGH","ESUP":"PJA","ESUT":"HMV","ETMN":"FCN","ETNL":"RLG","EVRA":"RIX","EYKA":"KUN","EYPA":"PLQ","EYVI":"VNO","FABL":"BFN","FACT":"CPT","FAEL":"ELS","FAGG":"GRJ","FAKM":"KIM","FAKN":"MQP","FALA":"HLA","FALE":"DUR","FAMG":"MGH","FAMM":"MBD","FAMU":"MZQ","FAOR":"JNB","FAPE":"PLZ","FAPH":"PHW","FAPM":"PZB","FAPP":"PTG","FARB":"RCB","FASS":"SIS","FASZ":"SZK","FAUP":"UTN","FAUT":"UTT","FBKE":"BBK","FBMN":"MUB","FBSK":"GBE","FBSW":"SWX","FCBB":"BZV","FCPP":"PNR","FDSK":"SHO","FEFF":"BGF","FGBT":"BSG","FGMY":"GEM","FGSL":"SSG","FHAW":"ASI","FHSH":"HLE","FIMP":"MRU","FIMR":"RRG","FKKD":"DLA","FKKL":"MVR","FKKN":"NGE","FKKR":"GOU","FKYS":"NSI","FLKS":"KAA","FLMF":"MFU","FLSK":"NLA","FLSW":"SLI","FMCH":"HAH","FMCV":"AJN","FMCZ":"DZA","FMEE":"RUN","FMEP":"ZSE","FMMI":"TNR","FMMS":"SMS","FMMT":"TMM","FMMU":"WTA","FMMV":"MOQ","FMNA":"DIE","FMNM":"MJN","FMNN":"NOS","FMNO":"DWB","FMNQ":"BPY","FMNR":"WMN","FMNS":"SVB","FMNT":"TTS","FMSD":"FTU","FMSM":"MNJ","FMST":"TLE","FNBC":"SSY","FNBJ":"NBJ","FNCA":"CAB","FNCT":"CBT","FNDU":"DUE","FNGI":"VPE","FNHU":"NOV","FNMA":"MEG","FNME":"SPP","FNMO":"MSZ","FNNG":"GXG","FNSO":"SZA","FNUB":"SDD","FOGO":"OYE","FOOG":"POG","FOOK":"MKU","FOOL":"LBV","FOON":"MVB","FPPR":"PCP","FPST":"TMS","FQBR":"BEW","FQCH":"VPY","FQIN":"INH","FQLC":"VXC","FQMA":"MPM","FQNC":"MNC","FQNP":"APL","FQPB":"POL","FQQL":"UEL","FQTT":"TET","FQVL":"VNX","FQXA":"VJB","FSIA":"SEZ","FSPP":"PRI","FTTJ":"NDJ","FVFA":"VFA","FVKB":"KAB","FWCL":"BLZ","FWKI":"LLW","FXMM":"MSU","FYHI":"HAL","FYKM":"MPA","FYLZ":"LUD","FYOA":"OND","FYOG":"OMD","FYRU":"NDU","FYWB":"WVB","FYWE":"ERS","FYWH":"WDH","FZAA":"FIH","FZBA":"INO","FZBO":"FDU","FZCA":"KKW","FZEA":"MDK","FZFD":"BDT","FZFK":"GMA","FZGN":"BNB","FZIC":"FKI","FZJH":"IRP","FZKA":"BUX","FZNA":"GOM","FZOA":"KND","FZQA":"FBM","FZQM":"KWZ","FZRF":"FMI","FZSB":"KMN","FZUA":"KGA","FZVS":"PFR","FZWA":"MJM","GABS":"BKO","GAGO":"GAQ","GAMB":"MZI","GATB":"TOM","GB-FOA":"FOA","GBYD":"BJL","GCFV":"FUE","GCGM":"GMZ","GCHI":"VDE","GCLA":"SPC","GCLP":"LPA","GCRR":"ACE","GCTS":"TFS","GCXO":"TFN","GEML":"MLN","GFLL":"FNA","GGOV":"OXB","GLMR":"MLW","GLRB":"ROB","GMAD":"AGA","GMAT":"TTA","GMAZ":"OZG","GMFB":"UAR","GMFF":"FEZ","GMFK":"ERH","GMFO":"OUD","GMMA":"SMW","GMMD":"BEM","GMME":"RBA","GMMH":"VIL","GMMI":"ESU","GMML":"EUN","GMMN":"CMN","GMMW":"NDR","GMMX":"RAK","GMMZ":"OZZ","GMTA":"AHU","GMTN":"TTU","GMTT":"TNG","GNU":"GNU","GOBD":"DSS","GOGG":"ZIG","GOGS":"CSK","GQNO":"NKC","GQPP":"NDB","GQPZ":"OUZ","GUCY":"CKY","GVAC":"SID","GVBA":"BVC","GVMA":"MMO","GVNP":"RAI","GVSF":"SFL","GVSN":"SNE","GVSV":"VXE","HAAB":"ADD","HAAM":"AMH","HAAX":"AXU","HABD":"BJR","HADC":"DSE","HADD":"DEM","HADM":"DBM","HADR":"DIR","HAGM":"GMB","HAGN":"GDQ","HAGO":"GDE","HAHU":"HUE","HAJJ":"JIJ","HAJM":"JIM","HAKD":"ABK","HALA":"AWA","HAMK":"MQX","HAMT":"MTF","HASL":"HIL","HASM":"SZE","HASO":"ASO","HATP":"TIE","HBBA":"BJM","HBBE":"GID","HBBO":"KRE","HCMF":"BSA","HCMH":"HGA","HCMI":"BBO","HCMM":"MGQ","HCMN":"BLW","HCMR":"GLK","HDAM":"JIB","HEAL":"DBB","HEAR":"AAC","HEAT":"ATZ","HEBL":"ABS","HECA":"CAI","HECP":"CCE","HEGN":"HRG","HELX":"LXR","HEMA":"RMF","HEMM":"MUH","HEPS":"PSD","HESG":"HMB","HESH":"SSH","HESN":"ASW","HESX":"SPX","HETB":"TCP","HHAS":"ASM","HJJJ":"JUB","HKAM":"ASV","HKEL":"EDL","HKJK":"NBO","HKKI":"KIS","HKLU":"LAU","HKMK":"JJM","HKML":"MYD","HKMO":"MBA","HKMS":"MRE","HKNL":"NYK","HKNW":"WIL","HKWJ":"WJR","HLKF":"AKF","HLLB":"BEN","HLLM":"MJI","HLLQ":"LAQ","HLLS":"SEB","HLMS":"MRA","HLTD":"LTD","HRYR":"KGL","HRZA":"KME","HSDN":"DOG","HSFS":"ELF","HSKA":"KSL","HSNN":"UYL","HSOB":"EBD","HSPN":"PZU","HSSK":"KRT","HSSM":"MAK","HSWW":"WUU","HTAR":"ARK","HTBU":"BKZ","HTDA":"DAR","HTDO":"DOD","HTGW":"MBI","HTKA":"TKQ","HTKJ":"JRO","HTMA":"MFA","HTMT":"MYW","HTMU":"MUZ","HTMW":"MWZ","HTSN":"SEU","HTSY":"SHY","HTTB":"TBO","HTTG":"TGT","HTZA":"ZNZ","HUAR":"RUA","HUEN":"EBB","HUGU":"ULU","HUSO":"SRT","ID-ZGP":"UGU","K74S":"OTS","KABE":"ABE","KABI":"ABI","KABQ":"ABQ","KABR":"ABR","KABY":"ABY","KACK":"ACK","KACT":"ACT","KACV":"ACV","KACY":"ACY","KAEX":"AEX","KAGS":"AGS","KAIA":"AIA","KALB":"ALB","KALO":"ALO","KALS":"ALS","KALW":"ALW","KAMA":"AMA","KAOO":"AOO","KAPN":"APN","KART":"ART","KASE":"ASE","KATL":"ATL","KATW":"ATW","KATY":"ATY","KAUG":"AUG","KAUS":"AUS","KAVL":"AVL","KAVP":"AVP","KAZO":"AZO","KBBG":"BKG","KBDL":"BDL","KBED":"BED","KBFD":"BFD","KBFF":"BFF","KBFI":"BFI","KBFL":"BFL","KBGM":"BGM","KBGR":"BGR","KBHB":"BHB","KBHM":"BHM","KBID":"BID","KBIH":"BIH","KBIL":"BIL","KBIS":"BIS","KBKW":"BKW","KBLI":"BLI","KBLV":"BLV","KBMI":"BMI","KBNA":"BNA","KBOI":"BOI","KBOS":"BOS","KBPT":"BPT","KBQK":"BQK","KBRD":"BRD","KBRL":"BRL","KBRO":"BRO","KBTM":"BTM","KBTR":"BTR","KBTV":"BTV","KBUF":"BUF","KBUR":"BUR","KBWI":"BWI","KBZN":"BZN","KCAE":"CAE","KCAK":"CAK","KCCR":"CCR","KCDC":"CDC","KCDR":"CDR","KCEC":"CEC","KCEZ":"CEZ","KCGI":"CGI","KCHA":"CHA","KCHO":"CHO","KCHS":"CHS","KCID":"CID","KCIU":"CIU","KCKB":"CKB","KCLE":"CLE","KCLL":"CLL","KCLT":"CLT","KCMH":"CMH","KCMI":"CMI","KCMX":"CMX","KCNM":"CNM","KCNY":"CNY","KCOD":"COD","KCOS":"COS","KCOU":"COU","KCPR":"CPR","KCRP":"CRP","KCRQ":"CLD","KCRW":"CRW","KCSG":"CSG","KCVG":"CVG","KCVN":"CVN","KCWA":"CWA","KCYS":"CYS","KDAB":"DAB","KDAL":"DAL","KDAY":"DAY","KDBQ":"DBQ","KDCA":"DCA","KDDC":"DDC","KDEC":"DEC","KDEN":"DEN","KDFW":"DFW","KDHN":"DHN","KDIK":"DIK","KDLH":"DLH","KDOV":"DOV","KDRO":"DRO","KDSM":"DSM","KDTS":"DSI","KDTW":"DTW","KDUJ":"DUJ","KDVL":"DVL","KEAR":"EAR","KEAT":"EAT","KEAU":"EAU","KEB":"KEB","KECP":"ECP","KEGE":"EGE","KEKO":"EKO","KELD":"ELD","KELM":"ELM","KELP":"ELP","KERI":"ERI","KESC":"ESC","KEUG":"EUG","KEVV":"EVV","KEWB":"EWB","KEWN":"EWN","KEWR":"EWR","KEYW":"EYW","KFAR":"FAR","KFAT":"FAT","KFAY":"FAY","KFHR":"FRD","KFLG":"FLG","KFLL":"FLL","KFLO":"FLO","KFNT":"FNT","KFOD":"FOD","KFSD":"FSD","KFSM":"FSM","KFTW":"FTW","KFWA":"FWA","KGCC":"GCC","KGCK":"GCK","KGCN":"GCN","KGDV":"GDV","KGEG":"GEG","KGFK":"GFK","KGGG":"GGG","KGGW":"GGW","KGJT":"GJT","KGLH":"GLH","KGNV":"GNV","KGPI":"FCA","KGPT":"GPT","KGRB":"GRB","KGRI":"GRI","KGRK":"GRK","KGRR":"GRR","KGSO":"GSO","KGSP":"GSP","KGTF":"GTF","KGTR":"GTR","KGUC":"GUC","KGUP":"GUP","KGYY":"GYY","KHDN":"HDN","KHGR":"HGR","KHHR":"HHR","KHIB":"HIB","KHII":"HII","KHLN":"HLN","KHOB":"HOB","KHOT":"HOT","KHOU":"HOU","KHPN":"HPN","KHRL":"HRL","KHRO":"HRO","KHSV":"HSV","KHTS":"HTS","KHVN":"HVN","KHVR":"HVR","KHXD":"HHH","KHYA":"HYA","KHYS":"HYS","KIAD":"IAD","KIAG":"IAG","KIAH":"IAH","KICT":"ICT","KIDA":"IDA","KILG":"ILG","KILM":"ILM","KIMT":"IMT","KIND":"IND","KINL":"INL","KIPL":"IPL","KIPT":"IPT","KIRK":"IRK","KISP":"ISP","KITH":"ITH","KIWA":"AZA","KIWD":"IWD","KJAC":"JAC","KJAN":"JAN","KJAX":"JAX","KJBR":"JBR","KJFK":"JFK","KJLN":"JLN","KJMS":"JMS","KJQF":"USA","KJST":"JST","KLAF":"LAF","KLAL":"LAL","KLAN":"LAN","KLAR":"LAR","KLAS":"LAS","KLAW":"LAW","KLAX":"LAX","KLBB":"LBB","KLBE":"LBE","KLBF":"LBF","KLBL":"LBL","KLCH":"LCH","KLCK":"LCK","KLEB":"LEB","KLEX":"LEX","KLFT":"LFT","KLGA":"LGA","KLGB":"LGB","KLIT":"LIT","KLNK":"LNK","KLNS":"LNS","KLRD":"LRD","KLRU":"LRU","KLSE":"LSE","KLUK":"LUK","KLWB":"LWB","KLWS":"LWS","KLYH":"LYH","KMAF":"MAF","KMBL":"MBL","KMBS":"MBS","KMCE":"MCE","KMCI":"MCI","KMCK":"MCK","KMCN":"MCN","KMCO":"MCO","KMCW":"MCW","KMDT":"MDT","KMDW":"MDW","KMEI":"MEI","KMEM":"MEM","KMFE":"MFE","KMFR":"MFR","KMGC":"MGC","KMGM":"MGM","KMGW":"MGW","KMHK":"MHK","KMHT":"MHT","KMIA":"MIA","KMKE":"MKE","KMKG":"MKG","KMKL":"MKL","KMLB":"MLB","KMLI":"MLI","KMLU":"MLU","KMMH":"MMH","KMOB":"MOB","KMOT":"MOT","KMRY":"MRY","KMSL":"MSL","KMSN":"MSN","KMSO":"MSO","KMSP":"MSP","KMSS":"MSS","KMSY":"MSY","KMTJ":"MTJ","KMTP":"MTP","KMVY":"MVY","KMWA":"MWA","KMWL":"MWL","KMYL":"MYL","KMYR":"MYR","KNYL":"YUM","KOAJ":"OAJ","KOAK":"OAK","KOGD":"OGD","KOGS":"OGS","KOKC":"OKC","KOLF":"OLF","KOLM":"OLM","KOMA":"OMA","KONT":"ONT","KOPF":"OPF","KORD":"ORD","KORF":"ORF","KORH":"ORH","KORS":"ESD","KOTH":"OTH","KOWB":"OWB","KOXB":"OCE","KPAE":"PAE","KPAH":"PAH","KPBG":"PBG","KPDK":"PDK","KPDT":"PDT","KPDX":"PDX","KPGA":"PGA","KPGD":"PGD","KPGV":"PGV","KPHF":"PHF","KPHL":"PHL","KPHX":"PHX","KPIA":"PIA","KPIB":"PIB","KPIE":"PIE","KPIH":"PIH","KPIR":"PIR","KPIT":"PIT","KPKB":"PKB","KPLN":"PLN","KPNS":"PNS","KPQI":"PQI","KPRC":"PRC","KPSC":"PSC","KPSM":"PSM","KPSP":"PSP","KPUB":"PUB","KPUW":"PUW","KPVD":"PVD","KPVU":"PVU","KPWM":"PWM","KRAP":"RAP","KRDD":"RDD","KRDM":"RDM","KRDU":"RDU","KRFD":"RFD","KRHI":"RHI","KRIC":"RIC","KRIW":"RIW","KRKD":"RKD","KRKS":"RKS","KRNO":"RNO","KROA":"ROA","KROC":"ROC","KROW":"ROW","KRST":"RST","KRSW":"RSW","KRUT":"RUT","KSAF":"SAF","KSAN":"SAN","KSAT":"SAT","KSAV":"SAV","KSAW":"MQT","KSBA":"SBA","KSBD":"SBD","KSBN":"SBN","KSBP":"SBP","KSBY":"SBY","KSCK":"SCK","KSDF":"SDF","KSDY":"SDY","KSEA":"SEA","KSFB":"SFB","KSFO":"SFO","KSGF":"SGF","KSGJ":"UST","KSGU":"SGU","KSHD":"SHD","KSHR":"SHR","KSHV":"SHV","KSJC":"SJC","KSJT":"SJT","KSKX":"TSM","KSLC":"SLC","KSLE":"SLE","KSLK":"SLK","KSLN":"SLN","KSMF":"SMF","KSMN":"SMN","KSMX":"SMX","KSNA":"SNA","KSOW":"SOW","KSPI":"SPI","KSPS":"SPS","KSQL":"SQL","KSRQ":"SRQ","KSTC":"STC","KSTL":"STL","KSTS":"STS","KSUN":"SUN","KSUX":"SUX","KSVC":"SVC","KSWF":"SWF","KSWO":"SWO","KSYR":"SYR","KTBN":"TBN","KTEB":"TEB","KTEX":"TEX","KTIW":"TIW","KTLH":"TLH","KTOL":"TOL","KTPA":"TPA","KTRI":"TRI","KTRK":"TKF","KTTN":"TTN","KTUL":"TUL","KTUP":"TUP","KTUS":"TUS","KTVC":"TVC","KTVF":"TVF","KTWF":"TWF","KTXK":"TXK","KTYR":"TYR","KTYS":"TYS","KUIN":"UIN","KUNV":"SCE","KUUU":"NPT","KVCT":"VCT","KVEL":"VEL","KVLD":"VLD","KVPS":"VPS","KVRB":"VRB","KWST":"WST","KWYS":"WYS","KXNA":"XNA","KXWA":"XWA","KYKM":"YKM","LATI":"TIA","LBBG":"BOJ","LBPD":"PDV","LBSF":"SOF","LBWN":"VAR","LCEN":"ECN","LCLK":"LCA","LCPH":"PFO","LDDU":"DBV","LDOS":"OSI","LDPL":"PUY","LDRI":"RJK","LDSB":"BWK","LDSP":"SPU","LDZA":"ZAG","LDZD":"ZAD","LEAL":"ALC","LEAM":"LEI","LEAS":"OVD","LEBA":"ODB","LEBB":"BIO","LEBL":"BCN","LEBZ":"BJZ","LECH":"CDT","LECO":"LCG","LEDA":"ILD","LEGE":"GRO","LEGR":"GRX","LEIB":"IBZ","LEJR":"XRY","LELN":"LEN","LEMD":"MAD","LEMG":"AGP","LEMH":"MAH","LEMI":"RMU","LEPA":"PMI","LEPP":"PNA","LERS":"REU","LESA":"SLM","LESO":"EAS","LEST":"SCQ","LESU":"LEU","LEVC":"VLC","LEVD":"VLL","LEVT":"VIT","LEVX":"VGO","LEXJ":"SDR","LEZG":"ZAZ","LEZL":"SVQ","LFBD":"BOD","LFBE":"EGC","LFBH":"LRH","LFBI":"PIS","LFBL":"LIG","LFBO":"TLS","LFBP":"PUF","LFBT":"LDE","LFBZ":"BIQ","LFCK":"DCM","LFCR":"RDZ","LFEC":"OUI","LFGJ":"DLE","LFHP":"LPY","LFJL":"ETZ","LFKB":"BIA","LFKC":"CLY","LFKF":"FSC","LFKJ":"AJA","LFLB":"CMF","LFLC":"CFE","LFLL":"LYS","LFLP":"NCY","LFLS":"GNB","LFLW":"AUR","LFMK":"CCF","LFML":"MRS","LFMN":"NCE","LFMP":"PGF","LFMT":"MPL","LFMU":"BZR","LFMV":"AVN","LFOB":"BVA","LFOK":"XCR","LFOT":"TUF","LFPG":"CDG","LFPO":"ORY","LFQQ":"LIL","LFRB":"BES","LFRG":"DOL","LFRK":"CFR","LFRN":"RNS","LFRS":"NTE","LFSB":"BSL","LFSL":"BVE","LFST":"SXB","LFTH":"TLN","LFTW":"FNI","LFTZ":"LTT","LFVM":"MQC","LFVP":"FSP","LGAL":"AXD","LGAV":"ATH","LGBL":"VOL","LGHI":"JKH","LGIK":"JIK","LGIO":"IOA","LGIR":"HER","LGKA":"KSO","LGKC":"KIT","LGKF":"EFL","LGKJ":"KZS","LGKL":"KLX","LGKO":"KGS","LGKP":"AOK","LGKR":"CFU","LGKS":"KSJ","LGKV":"KVA","LGKY":"JKL","LGKZ":"KZI","LGLE":"LRS","LGLM":"LXS","LGMK":"JMK","LGML":"MLO","LGMT":"MJT","LGNX":"JNX","LGPA":"PAS","LGPL":"JTY","LGPZ":"PVK","LGRP":"RHO","LGRX":"GPA","LGSA":"CHQ","LGSK":"JSI","LGSM":"SMI","LGSO":"JSY","LGSR":"JTR","LGST":"JSH","LGSY":"SKU","LGTS":"SKG","LGZA":"ZTH","LHBP":"BUD","LHDC":"DEB","LHPP":"PEV","LHSM":"SOB","LIBC":"CRV","LIBD":"BRI","LIBF":"FOG","LIBP":"PSR","LIBR":"BDS","LICA":"SUF","LICB":"CIY","LICC":"CTA","LICD":"LMP","LICG":"PNL","LICJ":"PMO","LICR":"REG","LICT":"TPS","LIEA":"AHO","LIEE":"CAG","LIEO":"OLB","LIMC":"MXP","LIME":"BGY","LIMF":"TRN","LIMJ":"GOA","LIML":"LIN","LIMP":"PMF","LIMZ":"CUF","LIPB":"BZO","LIPE":"BLQ","LIPH":"TSF","LIPK":"FRL","LIPO":"VBS","LIPQ":"TRS","LIPR":"RMI","LIPX":"VRN","LIPY":"AOI","LIPZ":"VCE","LIRA":"CIA","LIRF":"FCO","LIRI":"QSR","LIRJ":"EBA","LIRN":"NAP","LIRP":"PSA","LIRQ":"FLR","LIRZ":"PEG","LJLJ":"LJU","LJMB":"MBX","LKCS":"JCL","LKKV":"KLV","LKMT":"OSR","LKPD":"PED","LKPR":"PRG","LKTB":"BRQ","LLBG":"TLV","LLER":"ETM","LLHA":"HFA","LMML":"MLA","LOWG":"GRZ","LOWI":"INN","LOWK":"KLU","LOWL":"LNZ","LOWS":"SZG","LOWW":"VIE","LPAZ":"SMA","LPBG":"BGC","LPCR":"CVU","LPCS":"CAT","LPFL":"FLW","LPFR":"FAO","LPGR":"GRW","LPHR":"HOR","LPLA":"TER","LPMA":"FNC","LPPD":"PDL","LPPI":"PIX","LPPM":"PRM","LPPR":"OPO","LPPS":"PXO","LPPT":"LIS","LPSJ":"SJZ","LPVR":"VRL","LPVZ":"VSE","LQBK":"BNX","LQMO":"OMO","LQSA":"SJJ","LQTZ":"TZL","LRAR":"ARW","LRBC":"BCM","LRBM":"BAY","LRBS":"BBU","LRBV":"GHV","LRCK":"CND","LRCL":"CLJ","LRCV":"CRA","LRIA":"IAS","LROD":"OMR","LROP":"OTP","LRSB":"SBZ","LRSM":"SUJ","LRSV":"SCV","LRTM":"TGM","LRTR":"TSR","LSGG":"GVA","LSZA":"LUG","LSZB":"BRN","LSZH":"ZRH","LSZR":"ACH","LTAC":"ESB","LTAI":"AYT","LTAJ":"GZT","LTAL":"KFS","LTAN":"KYA","LTAP":"MZH","LTAR":"VAS","LTAS":"ONQ","LTAT":"MLX","LTAU":"ASR","LTAW":"TJK","LTAY":"DNZ","LTAZ":"NAV","LTBF":"BZI","LTBH":"CKZ","LTBJ":"ADB","LTBR":"YEI","LTBS":"DLM","LTBU":"TEQ","LTBY":"AOE","LTBZ":"KZR","LTCA":"EZS","LTCB":"OGU","LTCC":"DIY","LTCD":"ERC","LTCE":"ERZ","LTCF":"KSY","LTCG":"TZX","LTCI":"VAN","LTCJ":"BAL","LTCK":"MSR","LTCM":"NOP","LTCN":"KCM","LTCO":"AJI","LTCP":"ADF","LTCR":"MQM","LTCS":"GNY","LTCT":"IGD","LTCU":"BGG","LTCV":"NKT","LTCW":"YKO","LTDA":"HTY","LTDB":"COV","LTFC":"ISE","LTFD":"EDO","LTFE":"BJV","LTFG":"GZP","LTFH":"SZF","LTFJ":"SAW","LTFM":"IST","LTFO":"RZV","LUKK":"RMO","LWOH":"OHD","LWSK":"SKP","LXGB":"GIB","LYBE":"BEG","LYKV":"KVO","LYNI":"INI","LYPG":"TGD","LYTV":"TIV","LZIB":"BTS","LZKZ":"KSC","LZSL":"SLD","LZTT":"TAT","MBGT":"GDT","MBNC":"NCA","MBPV":"PLS","MBSC":"XSC","MBSY":"SLX","MDBH":"BRX","MDCY":"AZS","MDJB":"JBQ","MDLR":"LRM","MDPC":"PUJ","MDPP":"POP","MDSD":"SDQ","MDST":"STI","MGGT":"GUA","MGHT":"HUG","MGPB":"PBR","MGQZ":"AAZ","MGRT":"RER","MH-0004":"UJE","MH-AUL":"AUL","MH-JEJ":"JEJ","MH-LIK":"LIK","MH-MJE":"MJE","MH-RNP":"RNP","MH-UIT":"UIT","MH-WTE":"WTE","MH-WTO":"WTO","MHLC":"LCE","MHLM":"SAP","MHNJ":"GJA","MHPL":"PEU","MHRO":"RTB","MHTG":"TGU","MHUT":"UII","MKBS":"OCJ","MKJP":"KIN","MKJS":"MBJ","MKTP":"KTP","MLIP":"MIJ","MMAA":"ACA","MMAS":"AGU","MMBT":"HUX","MMCE":"CME","MMCL":"CUL","MMCM":"CTM","MMCN":"CEN","MMCP":"CPE","MMCS":"CJS","MMCU":"CUU","MMCV":"CVM","MMCZ":"CZM","MMDA":"CUA","MMDO":"DGO","MMEP":"TPQ","MMGL":"GDL","MMGM":"GYM","MMGR":"GUB","MMHO":"HMO","MMIA":"CLQ","MMIO":"SLW","MMIT":"IZT","MMLM":"LMM","MMLO":"BJX","MMLP":"LAP","MMLT":"LTO","MMMA":"MAM","MMMD":"MID","MMML":"MXL","MMMM":"MLM","MMMT":"MTT","MMMX":"MEX","MMMY":"MTY","MMMZ":"MZT","MMNL":"NLD","MMOX":"OAX","MMPA":"PAZ","MMPB":"PBC","MMPE":"PPE","MMPG":"PDS","MMPN":"UPN","MMPR":"PVR","MMPS":"PXM","MMQT":"QRO","MMRX":"REX","MMSD":"SJD","MMSL":"CSW","MMSM":"NLU","MMSP":"SLP","MMTC":"TRC","MMTG":"TGZ","MMTJ":"TIJ","MMTL":"TQO","MMTM":"TAM","MMTO":"TLC","MMTP":"TAP","MMUN":"CUN","MMVA":"VSA","MMVR":"VER","MMZC":"ZCL","MMZH":"ZIH","MMZO":"ZLO","MNBL":"BEF","MNCI":"RNI","MNMG":"MGA","MNPC":"PUZ","MPBO":"BOC","MPCE":"CTD","MPCH":"CHX","MPDA":"DAV","MPEJ":"ONX","MPMG":"PAC","MPPD":"PDM","MPSM":"RIH","MPTO":"PTY","MRAN":"FON","MRGF":"GLF","MRLB":"LIR","MRLM":"LIO","MRNS":"NOB","MROC":"SJO","MRPJ":"PJM","MRPV":"SYQ","MRQP":"XQP","MSLP":"SAL","MSSS":"ILS","MTCA":"CYA","MTCH":"CAP","MTJE":"JEE","MTPP":"PAP","MUBA":"BCA","MUBY":"BYM","MUCC":"CCC","MUCF":"CFG","MUCL":"CYO","MUCM":"CMW","MUCU":"SCU","MUHA":"HAV","MUHG":"HOG","MUMZ":"MZO","MUNG":"GER","MUSC":"SNU","MUTD":"TND","MUVR":"VRA","MUVT":"VTU","MWCB":"CYB","MWCR":"GCM","MY-LBP":"LBP","MYAF":"ASD","MYAK":"TZN","MYAM":"MHH","MYAN":"SAQ","MYAP":"AXP","MYAT":"TCB","MYBC":"CCZ","MYBS":"BIM","MYCA":"ATC","MYCB":"TBI","MYCI":"CRI","MYEF":"GGT","MYEH":"ELH","MYEM":"GHB","MYER":"RSD","MYGF":"FPO","MYIG":"IGA","MYK":"MYK","MYLD":"LGI","MYLS":"SML","MYMM":"MYG","MYNN":"NAS","MYSM":"ZSA","MZBZ":"BZE","MZPL":"PLJ","NCAI":"AIT","NCAT":"AIU","NCMH":"MHX","NCMK":"MUK","NCMR":"MOI","NCRG":"RAR","NFCI":"ICI","NFFN":"NAN","NFFO":"PTF","NFKD":"KDV","NFMA":"MNF","NFMO":"MFJ","NFNA":"SUV","NFNB":"LEV","NFNG":"NGI","NFNK":"LKB","NFNL":"LBS","NFNM":"TVU","NFNO":"KXF","NFNR":"RTA","NFNS":"SVU","NFSW":"YAS","NFTE":"EUA","NFTF":"TBU","NFTL":"HPA","NFTP":"NTT","NFTV":"VAV","NFVB":"VBV","NGFU":"FUN","NGTA":"TRW","NGTU":"BBG","NGUK":"AAK","NIUE":"IUE","NLWF":"FUT","NLWW":"WLS","NSAS":"OFU","NSFA":"APW","NSFQ":"FTI","NSTU":"PPG","NTAA":"PPT","NTAM":"RMT","NTAR":"RUR","NTAT":"TUB","NTAV":"RVV","NTGA":"AAA","NTGB":"FGU","NTGC":"TIH","NTGD":"APK","NTGF":"FAV","NTGH":"HHZ","NTGI":"XMH","NTGJ":"GMR","NTGK":"KKR","NTGM":"MKP","NTGN":"NAU","NTGO":"TKV","NTGP":"PKP","NTGT":"TKP","NTGU":"AXR","NTGV":"MVT","NTHE":"AHE","NTKA":"KHZ","NTKH":"FHZ","NTKN":"NIU","NTKO":"RRR","NTKR":"TKX","NTMD":"NHV","NTMN":"AUQ","NTMP":"UAP","NTMU":"UAH","NTTB":"BOB","NTTG":"RGI","NTTH":"HUH","NTTM":"MOZ","NTTO":"HOI","NTTP":"MAU","NTTR":"RFP","NVSC":"SLH","NVSF":"CCV","NVSG":"LOD","NVSH":"SSR","NVSI":"PBJ","NVSL":"LPM","NVSM":"LNB","NVSO":"LNE","NVSP":"NUS","NVSS":"SON","NVST":"TGH","NVSV":"VLS","NVSW":"WLH","NVSZ":"OLJ","NVVF":"FTA","NVVV":"VLI","NVVW":"TAH","NWWA":"TGJ","NWWC":"BMY","NWWD":"KNQ","NWWE":"ILP","NWWK":"KOC","NWWL":"LIF","NWWM":"GEA","NWWR":"MEE","NWWU":"TOU","NWWV":"UVE","NWWW":"NOU","NZAA":"AKL","NZAP":"TUO","NZCH":"CHC","NZCI":"CHT","NZDN":"DUD","NZGB":"GBZ","NZGS":"GIS","NZHK":"HKK","NZHN":"HLZ","NZKK":"KKE","NZKT":"KAT","NZNP":"NPL","NZNR":"NPE","NZNS":"NSN","NZNV":"IVC","NZPM":"PMR","NZPN":"PCN","NZQN":"ZQN","NZRO":"ROT","NZTG":"TRG","NZTU":"TIU","NZWB":"BHE","NZWF":"WKA","NZWK":"WHK","NZWN":"WLG","NZWR":"WRE","NZWS":"WSZ","NZWU":"WAG","OAFZ":"FBD","OAHR":"HEA","OAKB":"KBL","OAKN":"KDH","OAKS":"KHT","OAMS":"MZR","OBBI":"BAH","OEAB":"AHB","OEAH":"HOF","OEAO":"ULH","OEBA":"ABT","OEBH":"BHH","OEDF":"DMM","OEDM":"DWD","OEGN":"GIZ","OEGS":"ELQ","OEGT":"URY","OEHL":"HAS","OEJN":"JED","OEKK":"KMC","OEMA":"MED","OENG":"EAM","OENN":"NUM","OEPA":"AQI","OERF":"RAH","OERK":"RUH","OERR":"RAE","OESH":"SHW","OESK":"AJF","OETB":"TUU","OETF":"TIF","OETR":"TUI","OEWD":"WAE","OEWJ":"EJH","OEYN":"YNB","OIAA":"ABD","OIAD":"DEF","OIAH":"GCH","OIAM":"MRX","OIAW":"AWZ","OIBA":"AEU","OIBB":"BUZ","OIBK":"KIH","OIBL":"BDH","OIBP":"PGU","OIBQ":"KHK","OICC":"KSH","OICK":"KHD","OICS":"SDG","OIFK":"KKS","OIFM":"IFN","OIGG":"RAS","OIHH":"HDM","OIIE":"IKA","OIII":"THR","OIIP":"PYK","OIIS":"SNX","OIKB":"BND","OIKK":"KER","OIKM":"BXR","OIKQ":"GSM","OIKR":"RJN","OIMB":"XBJ","OIMM":"MHD","OIMN":"BJB","OIMS":"AFZ","OINN":"NSH","OINR":"RZR","OINZ":"SRY","OISL":"LRR","OISR":"LFM","OISS":"SYZ","OITL":"ADU","OITP":"PFQ","OITR":"OMH","OITT":"TBZ","OIYY":"AZD","OIZC":"ZBR","OIZH":"ZAH","OIZJ":"JSK","OJAI":"AMM","OJAM":"ADJ","OJAQ":"AQJ","OKKK":"KWI","OLBA":"BEY","OLH":"OLH","OMAA":"AUH","OMAL":"AAN","OMDB":"DXB","OMDL":"ZDY","OMDW":"DWC","OMFJ":"FJR","OMRK":"RKT","OMSJ":"SHJ","OOKB":"KHS","OOMS":"MCT","OOSA":"SLL","OOSH":"OHS","OPBW":"BHV","OPCH":"CJL","OPDB":"DBA","OPDG":"DEA","OPFA":"LYP","OPGT":"GIL","OPIS":"ISB","OPKC":"KHI","OPKD":"HDD","OPKH":"KDD","OPLA":"LHE","OPMF":"MFG","OPMT":"MUX","OPNH":"WNS","OPPS":"PEW","OPQT":"UET","OPRK":"RYK","OPSD":"KDU","OPSK":"SKZ","OPST":"SKT","OPTU":"TUK","OPZB":"PZH","ORBI":"BGW","ORER":"EBL","ORI":"ORI","ORKK":"KIK","ORMM":"BSR","ORNI":"NJF","OSAP":"ALP","OSDI":"DAM","OSKL":"KAC","OSLK":"LTK","OTHH":"DOH","OYAA":"ADE","OYGD":"AAY","OYRN":"RIY","OYSN":"SAH","OYSQ":"SCT","OYSY":"GXF","OYTZ":"TAI","PAAK":"AKB","PABA":"BTI","PABE":"BET","PABL":"BKC","PABR":"BRW","PABT":"BTT","PACD":"CDB","PACE":"CEM","PACI":"CIK","PACK":"CYF","PACM":"SCM","PACR":"IRC","PACV":"CDV","PACY":"CYT","PADE":"DRG","PADK":"ADK","PADL":"DLG","PADM":"MLL","PADQ":"ADQ","PADU":"DUT","PADY":"KKH","PAEE":"EEK","PAEG":"EAA","PAEM":"EMK","PAEN":"ENA","PAEW":"WWT","PAFA":"FAI","PAFM":"ABL","PAFS":"NIB","PAGA":"GAL","PAGG":"KWK","PAGH":"SHG","PAGK":"GKN","PAGL":"GLV","PAGM":"GAM","PAGS":"GST","PAGT":"NME","PAGY":"SGY","PAHC":"HCR","PAHL":"HSL","PAHN":"HNS","PAHO":"HOM","PAHP":"HPB","PAHU":"HUS","PAIG":"IGG","PAII":"EGX","PAIK":"IAN","PAIL":"ILI","PAIM":"UTO","PAIW":"WAA","PAJC":"KCG","PAJN":"JNU","PAJZ":"KGK","PAKF":"KFP","PAKH":"AKK","PAKI":"KPN","PAKK":"KKA","PAKN":"AKN","PAKO":"IKO","PAKP":"AKP","PAKT":"KTN","PAKV":"KAL","PAKW":"KLW","PAKY":"KYK","PALB":"KLN","PALG":"KLG","PALJ":"PTA","PALU":"LUR","PAMB":"KMO","PAMC":"MCG","PAMH":"LMA","PAMK":"SMK","PAML":"MLY","PAMO":"MOU","PAMR":"MRI","PAMY":"MYU","PANA":"WNA","PANC":"ANC","PANI":"ANI","PANU":"NUL","PANV":"ANV","PANW":"KNW","PAOB":"OBU","PAOH":"HNH","PAOM":"OME","PAOO":"OOK","PAOR":"ORT","PAOT":"OTZ","PAOU":"NLG","PAPB":"STG","PAPE":"KPV","PAPG":"PSG","PAPH":"PTH","PAPK":"PKA","PAPM":"PTU","PAPN":"PIP","PAPO":"PHO","PAQH":"KWN","PAQT":"NUI","PARC":"ARC","PARS":"RSH","PARY":"RBY","PASA":"SVA","PASC":"SCC","PASD":"SDP","PASH":"SHH","PASI":"SIT","PASK":"WLK","PASL":"SLQ","PASM":"KSM","PASN":"SNP","PASO":"SOV","PATA":"TAL","PATC":"TNC","PATE":"TLA","PATG":"TOG","PATQ":"ATK","PAUK":"AUK","PAUN":"UNK","PAUT":"KQA","PAVA":"VAK","PAVC":"KVC","PAVD":"VDZ","PAVE":"VEE","PAVL":"KVL","PAWB":"WBQ","PAWG":"WRG","PAWI":"AIN","PAWM":"WMO","PAWN":"WTK","PAYA":"YAK","PFAK":"AKI","PFAL":"AET","PFCB":"NCN","PFCL":"CLP","PFEL":"ELI","PFKA":"KUK","PFKK":"KNK","PFKO":"KOT","PFKT":"KTS","PFKU":"KYU","PFKW":"KWT","PFNO":"ORV","PFSH":"SKK","PFTO":"TKJ","PFWS":"WSN","PFYU":"FYU","PGM":"PGM","PGRO":"ROP","PGSN":"SPN","PGUM":"GUM","PGWT":"TIQ","PHHN":"HNM","PHJH":"JHM","PHKO":"KOA","PHLI":"LIH","PHLU":"LUP","PHMK":"MKK","PHMU":"MUE","PHNL":"HNL","PHNY":"LNY","PHOG":"OGG","PHTO":"ITO","PKMA":"ENT","PKMJ":"MAJ","PKWA":"KWA","PLCH":"CXI","PPIZ":"PIZ","PTKK":"TKK","PTPN":"PNI","PTRO":"ROR","PTSA":"KSA","PTYA":"YAP","PWAK":"AWK","Q51":"KIO","RDV":"RDV","RU-0056":"TKM","RU-0470":"MJY","RU-10046":"KVK","S31":"LPS","SAAP":"PRA","SAAR":"ROS","SAAV":"SFN","SABE":"AEP","SACO":"COR","SAEZ":"EZE","SAME":"MDZ","SAMR":"AFA","SANC":"CTC","SANE":"SDE","SANL":"IRJ","SANR":"RHD","SANT":"TUC","SANU":"UAQ","SAOU":"LUQ","SARC":"CNQ","SARE":"RES","SARF":"FMA","SARI":"IGR","SARP":"PSS","SASA":"SLA","SASJ":"JUJ","SAVC":"CRD","SAVE":"EQS","SAVH":"LHS","SAVN":"OES","SAVT":"REL","SAVV":"VDM","SAVY":"PMY","SAWC":"FTE","SAWD":"PUD","SAWE":"RGA","SAWG":"RGL","SAWH":"USH","SAWP":"PMQ","SAWR":"GGS","SAWT":"RYO","SAZB":"BHI","SAZL":"SST","SAZM":"MDQ","SAZN":"NQN","SAZO":"NEC","SAZR":"RSA","SAZS":"BRC","SAZY":"CPC","SBAE":"JTC","SBAQ":"AQA","SBAR":"AJU","SBAT":"AFL","SBAU":"ARU","SBAX":"AAX","SBBE":"BEL","SBBR":"BSB","SBBV":"BVB","SBCA":"CAC","SBCB":"CFB","SBCF":"CNF","SBCG":"CGR","SBCH":"XAP","SBCJ":"CKS","SBCN":"CLV","SBCP":"CAW","SBCR":"CMG","SBCT":"CWB","SBCX":"CXJ","SBCY":"CGB","SBCZ":"CZS","SBDB":"BYO","SBDN":"PPB","SBEG":"MAO","SBFI":"IGU","SBFL":"FLN","SBFN":"FEN","SBFZ":"FOR","SBGL":"GIG","SBGO":"GYN","SBGR":"GRU","SBGV":"GVR","SBHT":"ATM","SBIH":"ITB","SBIL":"IOS","SBIP":"IPN","SBIZ":"IMP","SBJA":"JJG","SBJE":"JJD","SBJF":"JDF","SBJI":"JPR","SBJP":"JPA","SBJU":"JDO","SBJV":"JOI","SBKG":"CPV","SBKP":"VCP","SBLE":"LEC","SBLJ":"LAJ","SBLO":"LDB","SBMA":"MAB","SBMG":"MGF","SBMK":"MOC","SBML":"MII","SBMO":"MCZ","SBMQ":"MCP","SBMS":"MVF","SBMY":"MNX","SBNF":"NVT","SBNM":"GEL","SBPA":"POA","SBPB":"PHB","SBPF":"PFB","SBPG":"PGZ","SBPJ":"PMW","SBPK":"PET","SBPL":"PNZ","SBPO":"PTO","SBPP":"PMG","SBPS":"BPS","SBPV":"PVH","SBRB":"RBR","SBRD":"ROO","SBRF":"REC","SBRJ":"SDU","SBRP":"RAO","SBSG":"NAT","SBSI":"OPS","SBSJ":"SJK","SBSL":"SLZ","SBSM":"RIA","SBSN":"STM","SBSO":"SMT","SBSP":"CGH","SBSR":"SJP","SBSV":"SSA","SBTB":"TMT","SBTC":"UNA","SBTD":"TOW","SBTE":"THE","SBTF":"TFF","SBTG":"TJL","SBTT":"TBT","SBTU":"TUR","SBUA":"SJL","SBUF":"PAV","SBUG":"URG","SBUL":"UDI","SBUR":"UBA","SBVH":"BVH","SBVT":"VIX","SBZM":"IZA","SCAR":"ARI","SCAT":"CPO","SCBA":"BBA","SCCF":"CJC","SCCI":"PUQ","SCDA":"IQQ","SCEL":"SCL","SCES":"ESR","SCFA":"ANF","SCIE":"CCP","SCIP":"IPC","SCJO":"ZOS","SCNT":"PNT","SCPC":"ZPC","SCPQ":"MHC","SCQP":"ZCO","SCSE":"LSC","SCTE":"PMC","SCVD":"ZAL","SDCO":"SOD","SECO":"OCC","SECU":"CUE","SEGS":"GPS","SEGU":"GYE","SEII":"IBB","SELT":"LTX","SEMC":"XMS","SEMT":"MEC","SEQM":"UIO","SERO":"ETR","SESA":"SNC","SEST":"SCY","SETN":"ESM","SETU":"TUA","SFAL":"PSY","SGAS":"ASU","SGEN":"ENO","SGES":"AGT","SKAR":"AXM","SKAS":"PUU","SKBG":"BGA","SKBO":"BOG","SKBQ":"BAQ","SKBS":"BSC","SKBU":"BUN","SKCC":"CUC","SKCG":"CTG","SKCL":"CLO","SKCO":"TCO","SKCZ":"CZU","SKEJ":"EJA","SKFL":"FLA","SKGP":"GPI","SKIB":"IBE","SKIP":"IPI","SKLC":"APO","SKLG":"LQM","SKLP":"LPD","SKLT":"LET","SKMD":"EOH","SKMR":"MTR","SKMU":"MVP","SKMZ":"MZL","SKNA":"LMC","SKNQ":"NQU","SKNV":"NVA","SKPC":"PCR","SKPD":"PDA","SKPE":"PEI","SKPP":"PPN","SKPS":"PSO","SKPV":"PVA","SKRA":"TCD","SKRG":"MDE","SKRH":"RCH","SKSA":"RVE","SKSJ":"SJE","SKSM":"SMR","SKSP":"ADZ","SKSV":"SVI","SKTL":"TLU","SKTM":"TME","SKUC":"AUC","SKUI":"UIB","SKVP":"VUP","SKVV":"VVC","SKYP":"EYP","SLAL":"SRE","SLCB":"CBB","SLCO":"CIJ","SLET":"SRZ","SLGM":"GYA","SLHI":"CCA","SLLP":"LPB","SLOR":"ORU","SLPS":"PSZ","SLRI":"RIB","SLRQ":"RBQ","SLTJ":"TJA","SLTR":"TDD","SLUY":"UYU","SLVR":"VVI","SMDA":"DRJ","SMJP":"PBM","SMMO":"MOJ","SMWA":"AGI","SMZO":"ORG","SNBR":"BRA","SNEB":"JPE","SNGA":"GUZ","SNHS":"SET","SNRU":"CAU","SNSM":"OPP","SNVB":"VAL","SNVS":"BVS","SNYA":"GGF","SNZR":"PYT","SOCA":"CAY","SOOA":"MPY","SOOM":"LDX","SPCL":"PCL","SPEO":"CHM","SPHI":"CIX","SPHO":"AYP","SPHY":"ANS","SPJE":"JAE","SPJJ":"JAU","SPJL":"JUL","SPJR":"CJA","SPLO":"ILQ","SPME":"TBP","SPMS":"YMS","SPNC":"HUU","SPPY":"CHH","SPQT":"IQT","SPQU":"AQP","SPRU":"TRU","SPST":"TPP","SPTN":"TCQ","SPTU":"PEM","SPUR":"PIU","SPYL":"TYL","SPZA":"NZC","SPZO":"CUZ","SRL":"SRL","SRV":"SRV","SSCN":"CEL","SSFB":"FBE","SSGY":"GGJ","SSKW":"OAL","SSUM":"UMU","SSUV":"UVI","SSZR":"SRA","SULS":"PDP","SUMU":"MVD","SURV":"RVY","SVBC":"BLA","SVBI":"BNS","SVBM":"BRM","SVCN":"CAJ","SVCP":"CUP","SVCR":"CZE","SVCU":"CUM","SVIE":"ICC","SVJC":"LSP","SVMC":"MAR","SVMG":"PMV","SVMI":"CCS","SVMT":"MUN","SVPR":"PZO","SVRS":"LRV","SVS":"SVS","SVSA":"SVZ","SVSE":"SNV","SVSO":"STD","SVST":"SOM","SVVA":"VLN","SVVG":"VIG","SVVL":"VLV","SWBC":"BAZ","SWBR":"RBB","SWCA":"CAF","SWGN":"AUX","SWLB":"LBR","SWTP":"IRZ","SWTS":"TGQ","SXP":"SXP","SYCJ":"GEO","SYKA":"KAI","SYLT":"LTM","TAPA":"ANU","TBPB":"BGI","TDCF":"DCF","TDPD":"DOM","TFFA":"DSD","TFFB":"BBR","TFFC":"SFC","TFFF":"FDF","TFFG":"SFG","TFFJ":"SBH","TFFM":"GBJ","TFFR":"PTP","TGPY":"GND","TGPZ":"CRU","TIST":"STT","TISX":"STX","TJBQ":"BQN","TJCP":"CPX","TJIG":"SIG","TJMZ":"MAZ","TJPS":"PSE","TJRV":"NRR","TJSJ":"SJU","TJVQ":"VQS","TKPK":"SKB","TKPN":"NEV","TLPC":"SLU","TLPL":"UVF","TLT":"TLT","TNCA":"AUA","TNCB":"BON","TNCC":"CUR","TNCE":"EUX","TNCM":"SXM","TNCS":"SAB","TQPF":"AXA","TRPG":"MNI","TTCP":"TAB","TTPP":"POS","TUPJ":"EIS","TUPW":"VIJ","TVSA":"SVD","TVSB":"BQU","TVSC":"CIW","TVSM":"MQS","TVSU":"UNI","TXKF":"BDA","UAAA":"ALA","UAAH":"BXH","UAAL":"USJ","UAAT":"TDK","UACC":"NQZ","UACK":"KOV","UACP":"PPK","UADD":"DMB","UAII":"CIT","UAIT":"HSA","UAKD":"DZN","UAKK":"KGF","UAOL":"BXY","UAOO":"KZO","UARR":"URA","UASK":"UKK","UASP":"PWQ","UASS":"PLX","UASZ":"SZI","UATE":"SCO","UATG":"GUW","UATT":"AKX","UAUU":"KSN","UBBB":"GYD","UBBG":"GNJ","UBBL":"LLK","UBBN":"NAJ","UBBQ":"GBB","UBLC":"LHL","UCFL":"IKU","UDSG":"LWN","UDYZ":"EVN","UEBB":"BQJ","UEBS":"SUK","UEBT":"UKG","UEEE":"YKS","UELL":"NER","UEMA":"MQJ","UEMO":"OLZ","UEMT":"USR","UEMU":"UMS","UENI":"VHV","UENS":"SUY","UENW":"VYI","UERL":"ULK","UERP":"PYJ","UERR":"MJZ","UERS":"SYS","UESK":"SEK","UESO":"CKH","UESS":"CYX","UEST":"IKS","UESU":"ZKP","UEVV":"ZIX","UG-0002":"KHX","UGKO":"KUT","UGSB":"BUS","UGSS":"SUI","UGTB":"TBS","UHBB":"BQS","UHHH":"KHV","UHKK":"KXK","UHMA":"DYR","UHMK":"KPW","UHMM":"GDX","UHMO":"KVM","UHMP":"PWE","UHNB":"BQG","UHNN":"NLI","UHOO":"OHO","UHPP":"PKC","UHSI":"ITU","UHSK":"EKS","UHSM":"DEE","UHSN":"NGK","UHSS":"UUS","UHWP":"TLY","UHWW":"VVO","UIAA":"HTA","UIBB":"BTK","UIII":"IKT","UIKB":"ODO","UITT":"UKX","UIUN":"NZG","UIUU":"UUD","ULAA":"ARH","ULAL":"LDG","ULAM":"NNM","ULAS":"CSH","ULDD":"AMV","ULKK":"KSZ","ULLI":"LED","ULMM":"MMK","ULOO":"PKV","ULPB":"PES","ULWC":"CEE","ULWU":"VUS","UMBB":"BQT","UMGG":"GME","UMKK":"KGD","UMMS":"MSQ","UMOO":"MVQ","UNAA":"ABA","UNBB":"BAX","UNEE":"KEJ","UNII":"EIE","UNIS":"VEO","UNIT":"GOY","UNIW":"VAQ","UNKL":"KJA","UNKM":"KCY","UNKY":"KYZ","UNNT":"OVB","UNOO":"OMS","UNTT":"TOF","UNWW":"NOZ","UOHH":"HTG","UOII":"IAA","UOOO":"NSK","UOTT":"THX","URKG":"GDZ","URKK":"KRR","URMG":"GRV","URML":"MCX","URMM":"MRV","URMN":"NAL","URMO":"OGZ","URMS":"IGT","URMT":"STW","URSS":"AER","URWA":"ASF","URWI":"ESL","URWW":"VOG","US-8450":"PQS","USCC":"CEK","USCM":"MQF","USDA":"SBT","USDB":"BVJ","USDD":"SLY","USHH":"HMA","USHN":"NYA","USHQ":"EYK","USHS":"OVS","USHU":"URJ","USII":"IJK","USKK":"KVX","USMM":"NYM","USMU":"NUX","USNN":"NJC","USPP":"PEE","USRK":"KGP","USRO":"NOJ","USRR":"SGC","USSS":"SVX","USTJ":"RMZ","USTR":"TJM","USUU":"KRO","UTAA":"ASB","UTAK":"KRW","UTAM":"MYP","UTAT":"TAZ","UTAV":"CRZ","UTDD":"DYU","UTDK":"TJU","UTDL":"LBD","UTDT":"KQT","UUBA":"KMW","UUBI":"IWA","UUBW":"ZIA","UUDD":"DME","UUDL":"IAR","UUEE":"SVO","UUOO":"VOZ","UUWW":"VKO","UUYH":"UCT","UUYP":"PEX","UUYS":"USK","UUYW":"VKT","UUYY":"SCW","UWGG":"GOJ","UWKB":"UUA","UWKD":"KZN","UWKE":"NBC","UWKS":"CSY","UWLL":"ULV","UWLW":"ULY","UWOO":"REN","UWOR":"OSW","UWPP":"PEZ","UWPS":"SKX","UWSB":"BWO","UWSG":"GSV","UWUU":"UFA","UWWW":"KUF","VAAH":"AMD","VAAU":"IXU","VABB":"BOM","VABJ":"BHJ","VABO":"BDQ","VABP":"BHO","VABV":"BHU","VAHS":"HSR","VAID":"IDR","VAJB":"JLR","VAJL":"JLG","VAJM":"JGA","VAKE":"IXY","VAKP":"KLH","VAKS":"IXK","VALT":"LTU","VAND":"NDC","VANP":"NAG","VAOZ":"ISK","VAPO":"PNQ","VAPR":"PBD","VASD":"SAG","VASU":"STV","VAUD":"UDR","VCBI":"CMB","VCCB":"BTC","VCCC":"RML","VCCJ":"JAF","VCCK":"KCT","VCCT":"TRR","VCRI":"HRI","VDBG":"BBM","VDSA":"SAI","VDSV":"KOS","VEAT":"IXA","VEBD":"IXB","VEBI":"SHL","VEBN":"VNS","VEBS":"BBI","VEBU":"PAB","VECC":"CCU","VEDG":"RDP","VEDH":"DBR","VEDO":"DGH","VEGK":"GOP","VEGT":"GAU","VEGY":"GAY","VEIM":"IMF","VEJH":"JRG","VEJT":"JRH","VEKU":"IXS","VELP":"AJL","VELR":"IXI","VEMN":"DIB","VEMR":"DMU","VEPT":"PAT","VERC":"IXR","VETZ":"TEZ","VEUK":"UKE","VGBR":"BZL","VGCB":"CXB","VGEG":"CGP","VGHS":"DAC","VGJR":"JSR","VGRJ":"RJH","VGSD":"SPD","VGSY":"ZYL","VHHH":"HKG","VIAG":"AGR","VIAR":"ATQ","VIAX":"AIP","VIBR":"KUU","VIBY":"BEK","VICG":"IXC","VIDN":"DED","VIDP":"DEL","VIDX":"HDO","VIGG":"DHM","VIGR":"GWL","VIHR":"HSS","VIHX":"HWR","VIJO":"JDH","VIJP":"JAI","VIJR":"JSA","VIJU":"IXJ","VIKG":"KQH","VILH":"IXL","VILK":"LKO","VIMB":"MZS","VIPK":"IXP","VIPT":"PGH","VISR":"SXR","VISV":"VSV","VLLB":"LPQ","VLLN":"LXG","VLOS":"ODY","VLPS":"PKZ","VLVT":"VTE","VLXK":"XKH","VMMC":"MFM","VNBP":"BHR","VNBW":"BWA","VNCG":"BDP","VNDP":"DOP","VNDT":"SIH","VNJL":"JUM","VNJP":"JKR","VNJS":"JMO","VNKT":"KTM","VNLK":"LUA","VNNG":"KEP","VNPK":"PKR","VNSI":"SIF","VNSK":"SKH","VNST":"IMK","VNTJ":"TPJ","VNTR":"TMI","VNVT":"BIR","VOAT":"AGX","VOBL":"BLR","VOBZ":"VGA","VOCB":"CJB","VOCI":"COK","VOCL":"CCJ","VOCP":"CDP","VOGA":"GOX","VOGB":"GBI","VOGO":"GOI","VOHS":"HYD","VOKN":"CNN","VOKU":"KJB","VOMD":"IXM","VOML":"IXE","VOMM":"MAA","VOMY":"MYQ","VOPB":"IXZ","VOPC":"PNY","VORY":"RJA","VOTK":"TCR","VOTP":"TIR","VOTR":"TRZ","VOTV":"TRV","VOVI":"VTZ","VQBT":"BUT","VQPR":"PBH","VQTY":"YON","VRAH":"HRF","VRBK":"HDK","VRDA":"NMF","VRMD":"DRV","VRMG":"GAN","VRMH":"HAQ","VRMK":"KDO","VRMM":"MLE","VRMO":"GKK","VRMT":"KDM","VRMV":"VAM","VRNT":"TMF","VRQM":"RUL","VTBD":"DMK","VTBO":"TDX","VTBS":"BKK","VTBU":"UTP","VTCC":"CNX","VTCH":"HGN","VTCL":"LPT","VTCN":"NNT","VTCT":"CEI","VTPB":"PHY","VTPH":"HHQ","VTPM":"MAQ","VTPO":"THS","VTPP":"PHS","VTSB":"URT","VTSC":"NAW","VTSE":"CJM","VTSF":"NST","VTSG":"KBV","VTSM":"USM","VTSP":"HKT","VTSR":"UNN","VTSS":"HDY","VTST":"TST","VTUD":"UTH","VTUI":"SNO","VTUJ":"PXR","VTUK":"KKC","VTUL":"LOE","VTUO":"BFV","VTUU":"UBP","VTUV":"ROI","VTUW":"KOP","VVBM":"BMV","VVCA":"VCL","VVCI":"HPH","VVCM":"CAH","VVCR":"CXR","VVCS":"VCS","VVCT":"VCA","VVDB":"DIN","VVDH":"VDH","VVDL":"DLI","VVDN":"DAD","VVNB":"HAN","VVPB":"HUI","VVPC":"UIH","VVPK":"PXU","VVPQ":"PQC","VVRG":"VKG","VVTH":"TBB","VVTS":"SGN","VVTX":"THD","VVVD":"VDO","VVVH":"VII","VYBG":"NYU","VYBM":"BMO","VYDW":"TVY","VYHH":"HEH","VYKG":"KET","VYKI":"KHM","VYKP":"KYP","VYKT":"KAW","VYLK":"LIW","VYLS":"LSH","VYMD":"MDL","VYME":"MGZ","VYMK":"MYT","VYMM":"MNU","VYMS":"MOG","VYMW":"MWQ","VYNT":"NYT","VYPN":"BSX","VYPT":"PBU","VYSW":"AKY","VYTD":"SNW","VYTL":"THL","VYYY":"RGN","WA09":"RCE","WAAA":"UPG","WABB":"BIK","WADB":"BMU","WADD":"DPS","WADL":"LOP","WADS":"SWQ","WADY":"BWX","WAEE":"TTE","WAFB":"TRT","WAFD":"LLO","WAFF":"PLW","WAFL":"TLI","WAFU":"OJU","WAGB":"HMS","WAGF":"KLP","WAGG":"PKY","WAHI":"YIA","WAHL":"CXP","WAHU":"KWB","WAJJ":"DJJ","WAJO":"OKL","WAKK":"MKQ","WAKT":"TMH","WALJ":"DTD","WALL":"BPN","WALS":"AAP","WAMG":"GTO","WAMH":"NAH","WAMI":"LKM","WAMM":"MDC","WAOC":"BTW","WAOK":"KBU","WAON":"TJG","WAOO":"BDJ","WAPF":"LUV","WAPN":"NAM","WAPP":"AMQ","WAQM":"LNU","WAQT":"BEJ","WARA":"MLG","WARE":"JBB","WARR":"SUB","WASF":"FKQ","WASK":"KNG","WASN":"RJM","WASS":"SOQ","WATA":"ABU","WATC":"MOF","WATE":"ENE","WATG":"RTG","WATL":"LKA","WATM":"ARD","WATO":"LBJ","WATR":"RTI","WATT":"KOE","WAVV":"WMX","WAWD":"WNI","WAWH":"KSR","WAWP":"KXB","WAWW":"KDI","WBB":"WBB","WBGB":"BTU","WBGF":"LGL","WBGG":"KCH","WBGI":"ODN","WBGJ":"LMN","WBGK":"MKM","WBGM":"MUR","WBGQ":"BKM","WBGR":"MYY","WBGS":"SBW","WBGW":"LWY","WBGZ":"BBN","WBKD":"LDU","WBKK":"BKI","WBKL":"LBU","WBKM":"TMG","WBKS":"SDK","WBKT":"KUD","WBKW":"TWU","WBMU":"MZV","WBSB":"BWN","WIBB":"PKU","WIBD":"DUM","WICA":"KJT","WICC":"BDO","WICN":"CJN","WIDD":"BTH","WIDN":"TNJ","WIHH":"HLP","WIII":"CGK","WILL":"TKG","WIMA":"LSW","WIMB":"GNS","WIMM":"KNO","WIMN":"DTB","WIMS":"FLZ","WIMU":"LSR","WIOD":"SKJ","WIOG":"NPO","WIOK":"KTG","WIOO":"PNK","WIOP":"PSU","WIOS":"SQG","WIPP":"PLM","WIPQ":"PDO","WITC":"MEQ","WITK":"TXE","WITT":"BTJ","WMBT":"TOD","WMKA":"AOR","WMKC":"KBR","WMKD":"KUA","WMKI":"IPH","WMKJ":"JHB","WMKK":"KUL","WMKL":"LGK","WMKM":"MKZ","WMKN":"TGG","WMKP":"PEN","WMPA":"PKG","WMSA":"SZB","WN07":"DTR","WPDB":"UAI","WPDL":"DIL","WPEC":"BCH","WPOC":"OEC","WSSL":"XSP","WSSS":"SIN","YABA":"ALH","YARM":"ARM","YAUR":"AUU","YAYE":"AYQ","YBAR":"BCI","YBAS":"ASP","YBAU":"BDD","YBBN":"BNE","YBCG":"OOL","YBCK":"BKQ","YBCS":"CNS","YBCV":"CTL","YBDG":"BXG","YBDV":"BVI","YBHI":"BHQ","YBHM":"HTI","YBIE":"BEU","YBKE":"BRK","YBKT":"BUC","YBLN":"BQB","YBMA":"ISA","YBMK":"MKY","YBNA":"BNK","YBOI":"GIC","YBOK":"OKY","YBOU":"BQL","YBPN":"PPP","YBRK":"ROK","YBRM":"BME","YBSU":"MCY","YBTH":"BHS","YBTL":"TSV","YBUD":"BDB","YBWP":"WEI","YBWW":"WTB","YCAR":"CVQ","YCBA":"CAZ","YCBP":"CPD","YCCT":"CNC","YCCY":"CNJ","YCDU":"CED","YCFS":"CFS","YCHK":"CKW","YCKN":"CTN","YCMU":"CMA","YCNM":"CNB","YCOE":"CUQ","YCOM":"OOM","YDMG":"DMD","YDNI":"NLF","YDPO":"DPO","YELD":"ELC","YEML":"EMD","YESP":"EPR","YFLI":"FLS","YFTZ":"FIZ","YGEL":"GET","YGLA":"GLT","YGTE":"GTE","YGTH":"GFF","YHBA":"HVB","YHID":"HID","YHOO":"HOK","YHOT":"MHU","YHUG":"HGD","YJLC":"JCK","YKAR":"KQR","YKBR":"KAX","YKDD":"OOD","YKII":"KNS","YKKG":"KFG","YKMB":"KRB","YKOW":"KWM","YKSC":"KGC","YKUB":"KUG","YLEO":"LNO","YLEV":"LEL","YLHI":"LDH","YLHR":"IRG","YLIS":"LSY","YLRD":"LHG","YLRE":"LRE","YLST":"LER","YLTN":"LVO","YMAA":"UBB","YMAE":"MYI","YMAV":"AVV","YMAY":"ABX","YMEK":"MKR","YMEN":"MEB","YMER":"MIM","YMGB":"MGT","YMGD":"MNG","YMHB":"HBA","YMHU":"MCV","YMIA":"MQL","YMLT":"LST","YMMB":"MBW","YMML":"MEL","YMOG":"MMG","YMOR":"MRZ","YMRB":"MOV","YMRY":"MYA","YMTG":"MGB","YMTI":"ONG","YNAR":"NRA","YNBR":"NAA","YNPE":"ABM","YNTN":"NTN","YNWN":"ZNE","YOLD":"OLP","YPAD":"ADL","YPAG":"PUG","YPAM":"PMK","YPBO":"PBO","YPCC":"CCK","YPDN":"DRW","YPGV":"GOV","YPKA":"KTA","YPKG":"KGI","YPKS":"PKE","YPKU":"KNX","YPLC":"PLO","YPLM":"LEA","YPMH":"PXH","YPMP":"EDR","YPMQ":"PQQ","YPOD":"PTJ","YPPD":"PHE","YPPH":"PER","YPXM":"XCH","YQLP":"ULP","YRMD":"RCM","YRNG":"RAM","YROM":"RMA","YSCB":"CBR","YSDU":"DBO","YSGE":"SGO","YSHK":"MJK","YSII":"SBR","YSNF":"NLK","YSSY":"SYD","YSTW":"TMW","YSWG":"WGA","YTGM":"XTG","YTNG":"THG","YTNK":"TCA","YWBS":"SYU","YWDH":"WNR","YWHA":"WYA","YWLG":"WGE","YWLM":"NTL","YWLU":"WUN","YWTN":"WIN","YWYY":"BWT","YYKI":"OKR","YYMI":"XMY","Z91":"KBC","ZKHM":"RGO","ZKPY":"FNJ","ZKSD":"DSO","ZKWS":"WOS","ZMAH":"AVK","ZMAT":"LTI","ZMBH":"BYN","ZMBN":"UGA","ZMCD":"COQ","ZMCK":"UBN","ZMDN":"ULZ","ZMDZ":"DLZ","ZMKD":"HVD","ZMMG":"MXW","ZMMN":"MXV","ZMUG":"ULO","ZMUL":"ULG"};
const searchOrigin=document.createElement('select');
searchOrigin.setAttribute('aria-label','距離排序基準');
searchOrigin.add(new Option('畫面中心','map'));searchOrigin.add(new Option('本機 GPS','gps'));
searchOrigin.onchange=runGlobalSearch;
function currentOrigin(){return searchOrigin.value==='gps'&&latestPosition?latestPosition:[map.getCenter().lat,map.getCenter().lng]}
function facilityMatches(query){
 const norm=s=>s.toUpperCase().replaceAll('台','臺').replace(/國際|機場|[ -]/g,'');
 const q=norm(query),origin=currentOrigin();
 if(!q||searchScope.value&&searchScope.value!=='facility')return [];
 return airportData.filter(a=>norm(a.name).includes(q)||a.id.includes(q)||airportCodes[a.id]===q)
 .map(a=>({name:[a.id,airportCodes[a.id],a.name].filter(Boolean).join(' '),kind:a.category==='port'?'港口':'機場',points:[a.position],facility:a,detail:a.region||'',exact:a.id===q||airportCodes[a.id]===q,dist:distance(origin,a.position)}))
 .sort((a,b)=>Number(b.exact)-Number(a.exact)||a.dist-b.dist).slice(0,60);
}
function runGlobalSearch(){const query=$('global-search-input').value.trim(),root=$('global-search-results');if(searchOrigin.value==='gps'&&!latestPosition){root.replaceChildren();$('global-search-count').textContent='請先開啟本機定位或改選畫面中心';return}root.replaceChildren();if(!query){$('global-search-count').textContent='輸入關鍵字或座標開始搜尋；包含未開啟的圖層。';return}let results=searchCatalog(filteredSearchItems(),query,60),position=null,coordinateError='';const originPoint=currentOrigin();
const rank=item=>item.exact||item.name.toLowerCase()===query.toLowerCase()?-1:item.points[0]?distance(originPoint,item.points[0]):Infinity;
results=[...facilityMatches(query),...results].sort((a,b)=>rank(a)-rank(b)).slice(0,60);try{position=/^\d{4,6}[NS]\d{5,7}[EW]$/i.test(query.replaceAll(' ',''))?parsePair(query):/^\d{1,2}\s*[A-Z]\s*[A-Z]{2}/i.test(query)?parsePair(query):parseSearchPosition(query)}catch(e){if(/[,，;；]|\d.*[NS].*\d.*[EW]/i.test(query))coordinateError=e.message}if(position&&!searchScope.value)results.unshift({kind:'座標',name:pair(position),detail:'WGS 84',points:[position]});$('global-search-count').textContent=coordinateError||(!results.length?'找不到符合的項目':'顯示 '+results.length+' 筆結果'+(results.length>=60?'，請縮小關鍵字範圍':'')+'；定位不會更動圖層開關。');for(const item of results){const b=document.createElement('button');b.className='ux-result';const name=document.createElement('b'),detail=document.createElement('small');name.textContent=item.kind+' · '+item.name;const p=item.points[0],origin=currentOrigin();
detail.textContent=(item.detail||'')+(p?' · '+(origin===latestPosition?'GPS ':'中心 ')+Math.round((bearing(origin,p)+360)%360)%360+'°T '+(distance(origin,p)/1852).toFixed(1)+' NM':'');
b.append(name,detail);b.onclick=()=>locateSearchResult(item);root.append(b);
if(p&&item.points.length===1){
 const actions=document.createElement('div'),add=document.createElement('button');
 add.textContent='加為航線點';add.onclick=()=>{searchDialog.close();if(!journeyDraft)$('review-journey').click();draftPoints.push([...p]);redrawDraft();toast('航線已加入 '+item.name)};
 actions.append(add);if(item.facility?.category==='civil'&&!offlineBundle)airportWeather(actions,item.facility.id);root.append(actions);
}}}
searchButton.onclick=()=>{searchDialog.show();runGlobalSearch();$('global-search-input').focus()};$('global-search-close').onclick=()=>searchDialog.close();$('global-search-input').oninput=runGlobalSearch;$('global-search-input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){const result=$('global-search-results').querySelector('button');if(result)result.click();else if(placeMode){clearTimeout(placeTimer);requestPlaceSuggestions();}else placeButton.click();e.preventDefault()}};


const searchFilters=document.createElement('div');
searchFilters.className='search-filter-row';
searchFilters.innerHTML='<label>搜尋圖層<select></select></label><label class="search-name-match"><input type="checkbox"><span>只比對顯示名稱</span></label><button type="button">搜尋地名</button><small>地名搜尋需連線，由 Photon / OpenStreetMap 提供。</small>';
searchFilters.append(searchOrigin);$('global-search-input').after(searchFilters);
const searchScope=searchFilters.querySelector('select');
const searchByName=searchFilters.querySelector('input');
const placeButton=searchFilters.querySelector('button');
if(offlineBundle){placeButton.hidden=true;searchFilters.querySelector('small').hidden=true;}
function filteredSearchItems(){
  const scope=searchScope.value;
  return searchItems().filter(item=>!scope||(item.layerId?'layer:'+item.layerId:item.key.split(':')[0])===scope)
    .map(item=>searchByName.checked?{...item,detail:''}:item);
}
const openSearch=searchButton.onclick;
searchButton.onclick=()=>{
  const previous=searchScope.value;
  searchScope.replaceChildren();
  const choices=[['','全部圖層'],['waypoint','航點'],['route','航路'],['reference','參考圖層'],['facility','機場與港口'],...state.layers.map(layer=>['layer:'+layer.id,layer.name])];
  for(const [value,name] of choices)searchScope.add(new Option(name,value));
  if(choices.some(([value])=>value===previous))searchScope.value=previous;
  openSearch();
  if(placeMode)schedulePlaceSuggestions();
};
searchScope.onchange=searchByName.onchange=()=>{if(!placeMode)runGlobalSearch();};
// Character variants for place search. Keep display names supplied by the provider.
const simplifiedPlaceChars={"㐀":"?","㐁":"?","㐂":"?","㐃":"?","㐄":"?","㐅":"?","㐆":"?","㐇":"?","㐈":"?","㐉":"?","㐊":"?","㐋":"?","㐌":"?","㐍":"?","㐎":"?","㐏":"?","㐐":"?","㐑":"?","㐒":"?","㐓":"?","㐔":"?","㐕":"?","㐖":"?","㐗":"?","㐘":"?","㐙":"?","㐚":"?","㐛":"?","㐜":"?","㐝":"?","㐞":"?","㐟":"?","㐠":"?","㐡":"?","㐢":"?","㐣":"?","㐤":"?","㐥":"?","㐦":"?","㐧":"?","㐨":"?","㐩":"?","㐪":"?","㐫":"?","㐬":"?","㐭":"?","㐮":"?","㐯":"?","㐰":"?","㐱":"?","㐲":"?","㐳":"?","㐴":"?","㐵":"?","㐶":"?","㐷":"?","㐸":"?","㐹":"?","㐺":"?","㐻":"?","㐼":"?","㐽":"?","㐾":"?","㐿":"?","㑀":"?","㑁":"?","㑂":"?","㑃":"?","㑄":"?","㑅":"?","㑆":"?","㑇":"?","㑈":"?","㑉":"?","㑊":"?","㑋":"?","㑌":"?","㑍":"?","㑎":"?","㑏":"?","㑐":"?","㑑":"?","㑒":"?","㑓":"?","㑔":"?","㑕":"?","㑖":"?","㑗":"?","㑘":"?","㑙":"?","㑚":"?","㑛":"?","㑜":"?","㑝":"?","㑞":"?","㑟":"?","㑠":"?","㑡":"?","㑢":"?","㑣":"?","㑤":"?","㑥":"?","㑦":"?","㑧":"?","㑨":"?","㑩":"?","㑪":"?","㑫":"?","㑬":"?","㑭":"?","㑮":"?","㑯":"?","㑰":"?","㑱":"?","㑲":"?","㑳":"?","㑴":"?","㑵":"?","㑶":"?","㑷":"?","㑸":"?","㑹":"?","㑺":"?","㑻":"?","㑼":"?","㑽":"?","㑾":"?","㑿":"?","㒀":"?","㒁":"?","㒂":"?","㒃":"?","㒄":"?","㒅":"?","㒆":"?","㒇":"?","㒈":"?","㒉":"?","㒊":"?","㒋":"?","㒌":"?","㒍":"?","㒎":"?","㒏":"?","㒐":"?","㒑":"?","㒒":"?","㒓":"?","㒔":"?","㒕":"?","㒖":"?","㒗":"?","㒘":"?","㒙":"?","㒚":"?","㒛":"?","㒜":"?","㒝":"?","㒞":"?","㒟":"?","㒠":"?","㒡":"?","㒢":"?","㒣":"?","㒤":"?","㒥":"?","㒦":"?","㒧":"?","㒨":"?","㒩":"?","㒪":"?","㒫":"?","㒬":"?","㒭":"?","㒮":"?","㒯":"?","㒰":"?","㒱":"?","㒲":"?","㒳":"?","㒴":"?","㒵":"?","㒶":"?","㒷":"?","㒸":"?","㒹":"?","㒺":"?","㒻":"?","㒼":"?","㒽":"?","㒾":"?","㒿":"?","㓀":"?","㓁":"?","㓂":"?","㓃":"?","㓄":"?","㓅":"?","㓆":"?","㓇":"?","㓈":"?","㓉":"?","㓊":"?","㓋":"?","㓌":"?","㓍":"?","㓎":"?","㓏":"?","㓐":"?","㓑":"?","㓒":"?","㓓":"?","㓔":"?","㓕":"?","㓖":"?","㓗":"?","㓘":"?","㓙":"?","㓚":"?","㓛":"?","㓜":"?","㓝":"?","㓞":"?","㓟":"?","㓠":"?","㓡":"?","㓢":"?","㓣":"?","㓤":"?","㓥":"?","㓦":"?","㓧":"?","㓨":"?","㓩":"?","㓪":"?","㓫":"?","㓬":"?","㓭":"?","㓮":"?","㓯":"?","㓰":"?","㓱":"?","㓲":"?","㓳":"?","㓴":"?","㓵":"?","㓶":"?","㓷":"?","㓸":"?","㓹":"?","㓺":"?","㓻":"?","㓼":"?","㓽":"?","㓾":"?","㓿":"?","㔀":"?","㔁":"?","㔂":"?","㔃":"?","㔄":"?","㔅":"?","㔆":"?","㔇":"?","㔈":"?","㔉":"?","㔊":"?","㔋":"?","㔌":"?","㔍":"?","㔎":"?","㔏":"?","㔐":"?","㔑":"?","㔒":"?","㔓":"?","㔔":"?","㔕":"?","㔖":"?","㔗":"?","㔘":"?","㔙":"?","㔚":"?","㔛":"?","㔜":"?","㔝":"?","㔞":"?","㔟":"?","㔠":"?","㔡":"?","㔢":"?","㔣":"?","㔤":"?","㔥":"?","㔦":"?","㔧":"?","㔨":"?","㔩":"?","㔪":"?","㔫":"?","㔬":"?","㔭":"?","㔮":"?","㔯":"?","㔰":"?","㔱":"?","㔲":"?","㔳":"?","㔴":"?","㔵":"?","㔶":"?","㔷":"?","㔸":"?","㔹":"?","㔺":"?","㔻":"?","㔼":"?","㔽":"?","㔾":"?","㔿":"?","㕀":"?","㕁":"?","㕂":"?","㕃":"?","㕄":"?","㕅":"?","㕆":"?","㕇":"?","㕈":"?","㕉":"?","㕊":"?","㕋":"?","㕌":"?","㕍":"?","㕎":"?","㕏":"?","㕐":"?","㕑":"?","㕒":"?","㕓":"?","㕔":"?","㕕":"?","㕖":"?","㕗":"?","㕘":"?","㕙":"?","㕚":"?","㕛":"?","㕜":"?","㕝":"?","㕞":"?","㕟":"?","㕠":"?","㕡":"?","㕢":"?","㕣":"?","㕤":"?","㕥":"?","㕦":"?","㕧":"?","㕨":"?","㕩":"?","㕪":"?","㕫":"?","㕬":"?","㕭":"?","㕮":"?","㕯":"?","㕰":"?","㕱":"?","㕲":"?","㕳":"?","㕴":"?","㕵":"?","㕶":"?","㕷":"?","㕸":"?","㕹":"?","㕺":"?","㕻":"?","㕼":"?","㕽":"?","㕾":"?","㕿":"?","㖀":"?","㖁":"?","㖂":"?","㖃":"?","㖄":"?","㖅":"?","㖆":"?","㖇":"?","㖈":"?","㖉":"?","㖊":"?","㖋":"?","㖌":"?","㖍":"?","㖎":"?","㖏":"?","㖐":"?","㖑":"?","㖒":"?","㖓":"?","㖔":"?","㖕":"?","㖖":"?","㖗":"?","㖘":"?","㖙":"?","㖚":"?","㖛":"?","㖜":"?","㖝":"?","㖞":"?","㖟":"?","㖠":"?","㖡":"?","㖢":"?","㖣":"?","㖤":"?","㖥":"?","㖦":"?","㖧":"?","㖨":"?","㖩":"?","㖪":"?","㖫":"?","㖬":"?","㖭":"?","㖮":"?","㖯":"?","㖰":"?","㖱":"?","㖲":"?","㖳":"?","㖴":"?","㖵":"?","㖶":"?","㖷":"?","㖸":"?","㖹":"?","㖺":"?","㖻":"?","㖼":"?","㖽":"?","㖾":"?","㖿":"?","㗀":"?","㗁":"?","㗂":"?","㗃":"?","㗄":"?","㗅":"?","㗆":"?","㗇":"?","㗈":"?","㗉":"?","㗊":"?","㗋":"?","㗌":"?","㗍":"?","㗎":"?","㗏":"?","㗐":"?","㗑":"?","㗒":"?","㗓":"?","㗔":"?","㗕":"?","㗖":"?","㗗":"?","㗘":"?","㗙":"?","㗚":"?","㗛":"?","㗜":"?","㗝":"?","㗞":"?","㗟":"?","㗠":"?","㗡":"?","㗢":"?","㗣":"?","㗤":"?","㗥":"?","㗦":"?","㗧":"?","㗨":"?","㗩":"?","㗪":"?","㗫":"?","㗬":"?","㗭":"?","㗮":"?","㗯":"?","㗰":"?","㗱":"?","㗲":"?","㗳":"?","㗴":"?","㗵":"?","㗶":"?","㗷":"?","㗸":"?","㗹":"?","㗺":"?","㗻":"?","㗼":"?","㗽":"?","㗾":"?","㗿":"?","㘀":"?","㘁":"?","㘂":"?","㘃":"?","㘄":"?","㘅":"?","㘆":"?","㘇":"?","㘈":"?","㘉":"?","㘊":"?","㘋":"?","㘌":"?","㘍":"?","㘎":"?","㘏":"?","㘐":"?","㘑":"?","㘒":"?","㘓":"?","㘔":"?","㘕":"?","㘖":"?","㘗":"?","㘘":"?","㘙":"?","㘚":"?","㘛":"?","㘜":"?","㘝":"?","㘞":"?","㘟":"?","㘠":"?","㘡":"?","㘢":"?","㘣":"?","㘤":"?","㘥":"?","㘦":"?","㘧":"?","㘨":"?","㘩":"?","㘪":"?","㘫":"?","㘬":"?","㘭":"?","㘮":"?","㘯":"?","㘰":"?","㘱":"?","㘲":"?","㘳":"?","㘴":"?","㘵":"?","㘶":"?","㘷":"?","㘸":"?","㘹":"?","㘺":"?","㘻":"?","㘼":"?","㘽":"?","㘾":"?","㘿":"?","㙀":"?","㙁":"?","㙂":"?","㙃":"?","㙄":"?","㙅":"?","㙆":"?","㙇":"?","㙈":"?","㙉":"?","㙊":"?","㙋":"?","㙌":"?","㙍":"?","㙎":"?","㙏":"?","㙐":"?","㙑":"?","㙒":"?","㙓":"?","㙔":"?","㙕":"?","㙖":"?","㙗":"?","㙘":"?","㙙":"?","㙚":"?","㙛":"?","㙜":"?","㙝":"?","㙞":"?","㙟":"?","㙠":"?","㙡":"?","㙢":"?","㙣":"?","㙤":"?","㙥":"?","㙦":"?","㙧":"?","㙨":"?","㙩":"?","㙪":"?","㙫":"?","㙬":"?","㙭":"?","㙮":"?","㙯":"?","㙰":"?","㙱":"?","㙲":"?","㙳":"?","㙴":"?","㙵":"?","㙶":"?","㙷":"?","㙸":"?","㙹":"?","㙺":"?","㙻":"?","㙼":"?","㙽":"?","㙾":"?","㙿":"?","㚀":"?","㚁":"?","㚂":"?","㚃":"?","㚄":"?","㚅":"?","㚆":"?","㚇":"?","㚈":"?","㚉":"?","㚊":"?","㚋":"?","㚌":"?","㚍":"?","㚎":"?","㚏":"?","㚐":"?","㚑":"?","㚒":"?","㚓":"?","㚔":"?","㚕":"?","㚖":"?","㚗":"?","㚘":"?","㚙":"?","㚚":"?","㚛":"?","㚜":"?","㚝":"?","㚞":"?","㚟":"?","㚠":"?","㚡":"?","㚢":"?","㚣":"?","㚤":"?","㚥":"?","㚦":"?","㚧":"?","㚨":"?","㚩":"?","㚪":"?","㚫":"?","㚬":"?","㚭":"?","㚮":"?","㚯":"?","㚰":"?","㚱":"?","㚲":"?","㚳":"?","㚴":"?","㚵":"?","㚶":"?","㚷":"?","㚸":"?","㚹":"?","㚺":"?","㚻":"?","㚼":"?","㚽":"?","㚾":"?","㚿":"?","㛀":"?","㛁":"?","㛂":"?","㛃":"?","㛄":"?","㛅":"?","㛆":"?","㛇":"?","㛈":"?","㛉":"?","㛊":"?","㛋":"?","㛌":"?","㛍":"?","㛎":"?","㛏":"?","㛐":"?","㛑":"?","㛒":"?","㛓":"?","㛔":"?","㛕":"?","㛖":"?","㛗":"?","㛘":"?","㛙":"?","㛚":"?","㛛":"?","㛜":"?","㛝":"?","㛞":"?","㛟":"?","㛠":"?","㛡":"?","㛢":"?","㛣":"?","㛤":"?","㛥":"?","㛦":"?","㛧":"?","㛨":"?","㛩":"?","㛪":"?","㛫":"?","㛬":"?","㛭":"?","㛮":"?","㛯":"?","㛰":"?","㛱":"?","㛲":"?","㛳":"?","㛴":"?","㛵":"?","㛶":"?","㛷":"?","㛸":"?","㛹":"?","㛺":"?","㛻":"?","㛼":"?","㛽":"?","㛾":"?","㛿":"?","㜀":"?","㜁":"?","㜂":"?","㜃":"?","㜄":"?","㜅":"?","㜆":"?","㜇":"?","㜈":"?","㜉":"?","㜊":"?","㜋":"?","㜌":"?","㜍":"?","㜎":"?","㜏":"?","㜐":"?","㜑":"?","㜒":"?","㜓":"?","㜔":"?","㜕":"?","㜖":"?","㜗":"?","㜘":"?","㜙":"?","㜚":"?","㜛":"?","㜜":"?","㜝":"?","㜞":"?","㜟":"?","㜠":"?","㜡":"?","㜢":"?","㜣":"?","㜤":"?","㜥":"?","㜦":"?","㜧":"?","㜨":"?","㜩":"?","㜪":"?","㜫":"?","㜬":"?","㜭":"?","㜮":"?","㜯":"?","㜰":"?","㜱":"?","㜲":"?","㜳":"?","㜴":"?","㜵":"?","㜶":"?","㜷":"?","㜸":"?","㜹":"?","㜺":"?","㜻":"?","㜼":"?","㜽":"?","㜾":"?","㜿":"?","㝀":"?","㝁":"?","㝂":"?","㝃":"?","㝄":"?","㝅":"?","㝆":"?","㝇":"?","㝈":"?","㝉":"?","㝊":"?","㝋":"?","㝌":"?","㝍":"?","㝎":"?","㝏":"?","㝐":"?","㝑":"?","㝒":"?","㝓":"?","㝔":"?","㝕":"?","㝖":"?","㝗":"?","㝘":"?","㝙":"?","㝚":"?","㝛":"?","㝜":"?","㝝":"?","㝞":"?","㝟":"?","㝠":"?","㝡":"?","㝢":"?","㝣":"?","㝤":"?","㝥":"?","㝦":"?","㝧":"?","㝨":"?","㝩":"?","㝪":"?","㝫":"?","㝬":"?","㝭":"?","㝮":"?","㝯":"?","㝰":"?","㝱":"?","㝲":"?","㝳":"?","㝴":"?","㝵":"?","㝶":"?","㝷":"?","㝸":"?","㝹":"?","㝺":"?","㝻":"?","㝼":"?","㝽":"?","㝾":"?","㝿":"?","㞀":"?","㞁":"?","㞂":"?","㞃":"?","㞄":"?","㞅":"?","㞆":"?","㞇":"?","㞈":"?","㞉":"?","㞊":"?","㞋":"?","㞌":"?","㞍":"?","㞎":"?","㞏":"?","㞐":"?","㞑":"?","㞒":"?","㞓":"?","㞔":"?","㞕":"?","㞖":"?","㞗":"?","㞘":"?","㞙":"?","㞚":"?","㞛":"?","㞜":"?","㞝":"?","㞞":"?","㞟":"?","㞠":"?","㞡":"?","㞢":"?","㞣":"?","㞤":"?","㞥":"?","㞦":"?","㞧":"?","㞨":"?","㞩":"?","㞪":"?","㞫":"?","㞬":"?","㞭":"?","㞮":"?","㞯":"?","㞰":"?","㞱":"?","㞲":"?","㞳":"?","㞴":"?","㞵":"?","㞶":"?","㞷":"?","㞸":"?","㞹":"?","㞺":"?","㞻":"?","㞼":"?","㞽":"?","㞾":"?","㞿":"?","㟀":"?","㟁":"?","㟂":"?","㟃":"?","㟄":"?","㟅":"?","㟆":"?","㟇":"?","㟈":"?","㟉":"?","㟊":"?","㟋":"?","㟌":"?","㟍":"?","㟎":"?","㟏":"?","㟐":"?","㟑":"?","㟒":"?","㟓":"?","㟔":"?","㟕":"?","㟖":"?","㟗":"?","㟘":"?","㟙":"?","㟚":"?","㟛":"?","㟜":"?","㟝":"?","㟞":"?","㟟":"?","㟠":"?","㟡":"?","㟢":"?","㟣":"?","㟤":"?","㟥":"?","㟦":"?","㟧":"?","㟨":"?","㟩":"?","㟪":"?","㟫":"?","㟬":"?","㟭":"?","㟮":"?","㟯":"?","㟰":"?","㟱":"?","㟲":"?","㟳":"?","㟴":"?","㟵":"?","㟶":"?","㟷":"?","㟸":"?","㟹":"?","㟺":"?","㟻":"?","㟼":"?","㟽":"?","㟾":"?","㟿":"?","㠀":"?","㠁":"?","㠂":"?","㠃":"?","㠄":"?","㠅":"?","㠆":"?","㠇":"?","㠈":"?","㠉":"?","㠊":"?","㠋":"?","㠌":"?","㠍":"?","㠎":"?","㠏":"?","㠐":"?","㠑":"?","㠒":"?","㠓":"?","㠔":"?","㠕":"?","㠖":"?","㠗":"?","㠘":"?","㠙":"?","㠚":"?","㠛":"?","㠜":"?","㠝":"?","㠞":"?","㠟":"?","㠠":"?","㠡":"?","㠢":"?","㠣":"?","㠤":"?","㠥":"?","㠦":"?","㠧":"?","㠨":"?","㠩":"?","㠪":"?","㠫":"?","㠬":"?","㠭":"?","㠮":"?","㠯":"?","㠰":"?","㠱":"?","㠲":"?","㠳":"?","㠴":"?","㠵":"?","㠶":"?","㠷":"?","㠸":"?","㠹":"?","㠺":"?","㠻":"?","㠼":"?","㠽":"?","㠾":"?","㠿":"?","㡀":"?","㡁":"?","㡂":"?","㡃":"?","㡄":"?","㡅":"?","㡆":"?","㡇":"?","㡈":"?","㡉":"?","㡊":"?","㡋":"?","㡌":"?","㡍":"?","㡎":"?","㡏":"?","㡐":"?","㡑":"?","㡒":"?","㡓":"?","㡔":"?","㡕":"?","㡖":"?","㡗":"?","㡘":"?","㡙":"?","㡚":"?","㡛":"?","㡜":"?","㡝":"?","㡞":"?","㡟":"?","㡠":"?","㡡":"?","㡢":"?","㡣":"?","㡤":"?","㡥":"?","㡦":"?","㡧":"?","㡨":"?","㡩":"?","㡪":"?","㡫":"?","㡬":"?","㡭":"?","㡮":"?","㡯":"?","㡰":"?","㡱":"?","㡲":"?","㡳":"?","㡴":"?","㡵":"?","㡶":"?","㡷":"?","㡸":"?","㡹":"?","㡺":"?","㡻":"?","㡼":"?","㡽":"?","㡾":"?","㡿":"?","㢀":"?","㢁":"?","㢂":"?","㢃":"?","㢄":"?","㢅":"?","㢆":"?","㢇":"?","㢈":"?","㢉":"?","㢊":"?","㢋":"?","㢌":"?","㢍":"?","㢎":"?","㢏":"?","㢐":"?","㢑":"?","㢒":"?","㢓":"?","㢔":"?","㢕":"?","㢖":"?","㢗":"?","㢘":"?","㢙":"?","㢚":"?","㢛":"?","㢜":"?","㢝":"?","㢞":"?","㢟":"?","㢠":"?","㢡":"?","㢢":"?","㢣":"?","㢤":"?","㢥":"?","㢦":"?","㢧":"?","㢨":"?","㢩":"?","㢪":"?","㢫":"?","㢬":"?","㢭":"?","㢮":"?","㢯":"?","㢰":"?","㢱":"?","㢲":"?","㢳":"?","㢴":"?","㢵":"?","㢶":"?","㢷":"?","㢸":"?","㢹":"?","㢺":"?","㢻":"?","㢼":"?","㢽":"?","㢾":"?","㢿":"?","㣀":"?","㣁":"?","㣂":"?","㣃":"?","㣄":"?","㣅":"?","㣆":"?","㣇":"?","㣈":"?","㣉":"?","㣊":"?","㣋":"?","㣌":"?","㣍":"?","㣎":"?","㣏":"?","㣐":"?","㣑":"?","㣒":"?","㣓":"?","㣔":"?","㣕":"?","㣖":"?","㣗":"?","㣘":"?","㣙":"?","㣚":"?","㣛":"?","㣜":"?","㣝":"?","㣞":"?","㣟":"?","㣠":"?","㣡":"?","㣢":"?","㣣":"?","㣤":"?","㣥":"?","㣦":"?","㣧":"?","㣨":"?","㣩":"?","㣪":"?","㣫":"?","㣬":"?","㣭":"?","㣮":"?","㣯":"?","㣰":"?","㣱":"?","㣲":"?","㣳":"?","㣴":"?","㣵":"?","㣶":"?","㣷":"?","㣸":"?","㣹":"?","㣺":"?","㣻":"?","㣼":"?","㣽":"?","㣾":"?","㣿":"?","㤀":"?","㤁":"?","㤂":"?","㤃":"?","㤄":"?","㤅":"?","㤆":"?","㤇":"?","㤈":"?","㤉":"?","㤊":"?","㤋":"?","㤌":"?","㤍":"?","㤎":"?","㤏":"?","㤐":"?","㤑":"?","㤒":"?","㤓":"?","㤔":"?","㤕":"?","㤖":"?","㤗":"?","㤘":"?","㤙":"?","㤚":"?","㤛":"?","㤜":"?","㤝":"?","㤞":"?","㤟":"?","㤠":"?","㤡":"?","㤢":"?","㤣":"?","㤤":"?","㤥":"?","㤦":"?","㤧":"?","㤨":"?","㤩":"?","㤪":"?","㤫":"?","㤬":"?","㤭":"?","㤮":"?","㤯":"?","㤰":"?","㤱":"?","㤲":"?","㤳":"?","㤴":"?","㤵":"?","㤶":"?","㤷":"?","㤸":"?","㤹":"?","㤺":"?","㤻":"?","㤼":"?","㤽":"?","㤾":"?","㤿":"?","㥀":"?","㥁":"?","㥂":"?","㥃":"?","㥄":"?","㥅":"?","㥆":"?","㥇":"?","㥈":"?","㥉":"?","㥊":"?","㥋":"?","㥌":"?","㥍":"?","㥎":"?","㥏":"?","㥐":"?","㥑":"?","㥒":"?","㥓":"?","㥔":"?","㥕":"?","㥖":"?","㥗":"?","㥘":"?","㥙":"?","㥚":"?","㥛":"?","㥜":"?","㥝":"?","㥞":"?","㥟":"?","㥠":"?","㥡":"?","㥢":"?","㥣":"?","㥤":"?","㥥":"?","㥦":"?","㥧":"?","㥨":"?","㥩":"?","㥪":"?","㥫":"?","㥬":"?","㥭":"?","㥮":"?","㥯":"?","㥰":"?","㥱":"?","㥲":"?","㥳":"?","㥴":"?","㥵":"?","㥶":"?","㥷":"?","㥸":"?","㥹":"?","㥺":"?","㥻":"?","㥼":"?","㥽":"?","㥾":"?","㥿":"?","㦀":"?","㦁":"?","㦂":"?","㦃":"?","㦄":"?","㦅":"?","㦆":"?","㦇":"?","㦈":"?","㦉":"?","㦊":"?","㦋":"?","㦌":"?","㦍":"?","㦎":"?","㦏":"?","㦐":"?","㦑":"?","㦒":"?","㦓":"?","㦔":"?","㦕":"?","㦖":"?","㦗":"?","㦘":"?","㦙":"?","㦚":"?","㦛":"?","㦜":"?","㦝":"?","㦞":"?","㦟":"?","㦠":"?","㦡":"?","㦢":"?","㦣":"?","㦤":"?","㦥":"?","㦦":"?","㦧":"?","㦨":"?","㦩":"?","㦪":"?","㦫":"?","㦬":"?","㦭":"?","㦮":"?","㦯":"?","㦰":"?","㦱":"?","㦲":"?","㦳":"?","㦴":"?","㦵":"?","㦶":"?","㦷":"?","㦸":"?","㦹":"?","㦺":"?","㦻":"?","㦼":"?","㦽":"?","㦾":"?","㦿":"?","㧀":"?","㧁":"?","㧂":"?","㧃":"?","㧄":"?","㧅":"?","㧆":"?","㧇":"?","㧈":"?","㧉":"?","㧊":"?","㧋":"?","㧌":"?","㧍":"?","㧎":"?","㧏":"?","㧐":"?","㧑":"?","㧒":"?","㧓":"?","㧔":"?","㧕":"?","㧖":"?","㧗":"?","㧘":"?","㧙":"?","㧚":"?","㧛":"?","㧜":"?","㧝":"?","㧞":"?","㧟":"?","㧠":"?","㧡":"?","㧢":"?","㧣":"?","㧤":"?","㧥":"?","㧦":"?","㧧":"?","㧨":"?","㧩":"?","㧪":"?","㧫":"?","㧬":"?","㧭":"?","㧮":"?","㧯":"?","㧰":"?","㧱":"?","㧲":"?","㧳":"?","㧴":"?","㧵":"?","㧶":"?","㧷":"?","㧸":"?","㧹":"?","㧺":"?","㧻":"?","㧼":"?","㧽":"?","㧾":"?","㧿":"?","㨀":"?","㨁":"?","㨂":"?","㨃":"?","㨄":"?","㨅":"?","㨆":"?","㨇":"?","㨈":"?","㨉":"?","㨊":"?","㨋":"?","㨌":"?","㨍":"?","㨎":"?","㨏":"?","㨐":"?","㨑":"?","㨒":"?","㨓":"?","㨔":"?","㨕":"?","㨖":"?","㨗":"?","㨘":"?","㨙":"?","㨚":"?","㨛":"?","㨜":"?","㨝":"?","㨞":"?","㨟":"?","㨠":"?","㨡":"?","㨢":"?","㨣":"?","㨤":"?","㨥":"?","㨦":"?","㨧":"?","㨨":"?","㨩":"?","㨪":"?","㨫":"?","㨬":"?","㨭":"?","㨮":"?","㨯":"?","㨰":"?","㨱":"?","㨲":"?","㨳":"?","㨴":"?","㨵":"?","㨶":"?","㨷":"?","㨸":"?","㨹":"?","㨺":"?","㨻":"?","㨼":"?","㨽":"?","㨾":"?","㨿":"?","㩀":"?","㩁":"?","㩂":"?","㩃":"?","㩄":"?","㩅":"?","㩆":"?","㩇":"?","㩈":"?","㩉":"?","㩊":"?","㩋":"?","㩌":"?","㩍":"?","㩎":"?","㩏":"?","㩐":"?","㩑":"?","㩒":"?","㩓":"?","㩔":"?","㩕":"?","㩖":"?","㩗":"?","㩘":"?","㩙":"?","㩚":"?","㩛":"?","㩜":"?","㩝":"?","㩞":"?","㩟":"?","㩠":"?","㩡":"?","㩢":"?","㩣":"?","㩤":"?","㩥":"?","㩦":"?","㩧":"?","㩨":"?","㩩":"?","㩪":"?","㩫":"?","㩬":"?","㩭":"?","㩮":"?","㩯":"?","㩰":"?","㩱":"?","㩲":"?","㩳":"?","㩴":"?","㩵":"?","㩶":"?","㩷":"?","㩸":"?","㩹":"?","㩺":"?","㩻":"?","㩼":"?","㩽":"?","㩾":"?","㩿":"?","㪀":"?","㪁":"?","㪂":"?","㪃":"?","㪄":"?","㪅":"?","㪆":"?","㪇":"?","㪈":"?","㪉":"?","㪊":"?","㪋":"?","㪌":"?","㪍":"?","㪎":"?","㪏":"?","㪐":"?","㪑":"?","㪒":"?","㪓":"?","㪔":"?","㪕":"?","㪖":"?","㪗":"?","㪘":"?","㪙":"?","㪚":"?","㪛":"?","㪜":"?","㪝":"?","㪞":"?","㪟":"?","㪠":"?","㪡":"?","㪢":"?","㪣":"?","㪤":"?","㪥":"?","㪦":"?","㪧":"?","㪨":"?","㪩":"?","㪪":"?","㪫":"?","㪬":"?","㪭":"?","㪮":"?","㪯":"?","㪰":"?","㪱":"?","㪲":"?","㪳":"?","㪴":"?","㪵":"?","㪶":"?","㪷":"?","㪸":"?","㪹":"?","㪺":"?","㪻":"?","㪼":"?","㪽":"?","㪾":"?","㪿":"?","㫀":"?","㫁":"?","㫂":"?","㫃":"?","㫄":"?","㫅":"?","㫆":"?","㫇":"?","㫈":"?","㫉":"?","㫊":"?","㫋":"?","㫌":"?","㫍":"?","㫎":"?","㫏":"?","㫐":"?","㫑":"?","㫒":"?","㫓":"?","㫔":"?","㫕":"?","㫖":"?","㫗":"?","㫘":"?","㫙":"?","㫚":"?","㫛":"?","㫜":"?","㫝":"?","㫞":"?","㫟":"?","㫠":"?","㫡":"?","㫢":"?","㫣":"?","㫤":"?","㫥":"?","㫦":"?","㫧":"?","㫨":"?","㫩":"?","㫪":"?","㫫":"?","㫬":"?","㫭":"?","㫮":"?","㫯":"?","㫰":"?","㫱":"?","㫲":"?","㫳":"?","㫴":"?","㫵":"?","㫶":"?","㫷":"?","㫸":"?","㫹":"?","㫺":"?","㫻":"?","㫼":"?","㫽":"?","㫾":"?","㫿":"?","㬀":"?","㬁":"?","㬂":"?","㬃":"?","㬄":"?","㬅":"?","㬆":"?","㬇":"?","㬈":"?","㬉":"?","㬊":"?","㬋":"?","㬌":"?","㬍":"?","㬎":"?","㬏":"?","㬐":"?","㬑":"?","㬒":"?","㬓":"?","㬔":"?","㬕":"?","㬖":"?","㬗":"?","㬘":"?","㬙":"?","㬚":"?","㬛":"?","㬜":"?","㬝":"?","㬞":"?","㬟":"?","㬠":"?","㬡":"?","㬢":"?","㬣":"?","㬤":"?","㬥":"?","㬦":"?","㬧":"?","㬨":"?","㬩":"?","㬪":"?","㬫":"?","㬬":"?","㬭":"?","㬮":"?","㬯":"?","㬰":"?","㬱":"?","㬲":"?","㬳":"?","㬴":"?","㬵":"?","㬶":"?","㬷":"?","㬸":"?","㬹":"?","㬺":"?","㬻":"?","㬼":"?","㬽":"?","㬾":"?","㬿":"?","㭀":"?","㭁":"?","㭂":"?","㭃":"?","㭄":"?","㭅":"?","㭆":"?","㭇":"?","㭈":"?","㭉":"?","㭊":"?","㭋":"?","㭌":"?","㭍":"?","㭎":"?","㭏":"?","㭐":"?","㭑":"?","㭒":"?","㭓":"?","㭔":"?","㭕":"?","㭖":"?","㭗":"?","㭘":"?","㭙":"?","㭚":"?","㭛":"?","㭜":"?","㭝":"?","㭞":"?","㭟":"?","㭠":"?","㭡":"?","㭢":"?","㭣":"?","㭤":"?","㭥":"?","㭦":"?","㭧":"?","㭨":"?","㭩":"?","㭪":"?","㭫":"?","㭬":"?","㭭":"?","㭮":"?","㭯":"?","㭰":"?","㭱":"?","㭲":"?","㭳":"?","㭴":"?","㭵":"?","㭶":"?","㭷":"?","㭸":"?","㭹":"?","㭺":"?","㭻":"?","㭼":"?","㭽":"?","㭾":"?","㭿":"?","㮀":"?","㮁":"?","㮂":"?","㮃":"?","㮄":"?","㮅":"?","㮆":"?","㮇":"?","㮈":"?","㮉":"?","㮊":"?","㮋":"?","㮌":"?","㮍":"?","㮎":"?","㮏":"?","㮐":"?","㮑":"?","㮒":"?","㮓":"?","㮔":"?","㮕":"?","㮖":"?","㮗":"?","㮘":"?","㮙":"?","㮚":"?","㮛":"?","㮜":"?","㮝":"?","㮞":"?","㮟":"?","㮠":"?","㮡":"?","㮢":"?","㮣":"?","㮤":"?","㮥":"?","㮦":"?","㮧":"?","㮨":"?","㮩":"?","㮪":"?","㮫":"?","㮬":"?","㮭":"?","㮮":"?","㮯":"?","㮰":"?","㮱":"?","㮲":"?","㮳":"?","㮴":"?","㮵":"?","㮶":"?","㮷":"?","㮸":"?","㮹":"?","㮺":"?","㮻":"?","㮼":"?","㮽":"?","㮾":"?","㮿":"?","㯀":"?","㯁":"?","㯂":"?","㯃":"?","㯄":"?","㯅":"?","㯆":"?","㯇":"?","㯈":"?","㯉":"?","㯊":"?","㯋":"?","㯌":"?","㯍":"?","㯎":"?","㯏":"?","㯐":"?","㯑":"?","㯒":"?","㯓":"?","㯔":"?","㯕":"?","㯖":"?","㯗":"?","㯘":"?","㯙":"?","㯚":"?","㯛":"?","㯜":"?","㯝":"?","㯞":"?","㯟":"?","㯠":"?","㯡":"?","㯢":"?","㯣":"?","㯤":"?","㯥":"?","㯦":"?","㯧":"?","㯨":"?","㯩":"?","㯪":"?","㯫":"?","㯬":"?","㯭":"?","㯮":"?","㯯":"?","㯰":"?","㯱":"?","㯲":"?","㯳":"?","㯴":"?","㯵":"?","㯶":"?","㯷":"?","㯸":"?","㯹":"?","㯺":"?","㯻":"?","㯼":"?","㯽":"?","㯾":"?","㯿":"?","㰀":"?","㰁":"?","㰂":"?","㰃":"?","㰄":"?","㰅":"?","㰆":"?","㰇":"?","㰈":"?","㰉":"?","㰊":"?","㰋":"?","㰌":"?","㰍":"?","㰎":"?","㰏":"?","㰐":"?","㰑":"?","㰒":"?","㰓":"?","㰔":"?","㰕":"?","㰖":"?","㰗":"?","㰘":"?","㰙":"?","㰚":"?","㰛":"?","㰜":"?","㰝":"?","㰞":"?","㰟":"?","㰠":"?","㰡":"?","㰢":"?","㰣":"?","㰤":"?","㰥":"?","㰦":"?","㰧":"?","㰨":"?","㰩":"?","㰪":"?","㰫":"?","㰬":"?","㰭":"?","㰮":"?","㰯":"?","㰰":"?","㰱":"?","㰲":"?","㰳":"?","㰴":"?","㰵":"?","㰶":"?","㰷":"?","㰸":"?","㰹":"?","㰺":"?","㰻":"?","㰼":"?","㰽":"?","㰾":"?","㰿":"?","㱀":"?","㱁":"?","㱂":"?","㱃":"?","㱄":"?","㱅":"?","㱆":"?","㱇":"?","㱈":"?","㱉":"?","㱊":"?","㱋":"?","㱌":"?","㱍":"?","㱎":"?","㱏":"?","㱐":"?","㱑":"?","㱒":"?","㱓":"?","㱔":"?","㱕":"?","㱖":"?","㱗":"?","㱘":"?","㱙":"?","㱚":"?","㱛":"?","㱜":"?","㱝":"?","㱞":"?","㱟":"?","㱠":"?","㱡":"?","㱢":"?","㱣":"?","㱤":"?","㱥":"?","㱦":"?","㱧":"?","㱨":"?","㱩":"?","㱪":"?","㱫":"?","㱬":"?","㱭":"?","㱮":"?","㱯":"?","㱰":"?","㱱":"?","㱲":"?","㱳":"?","㱴":"?","㱵":"?","㱶":"?","㱷":"?","㱸":"?","㱹":"?","㱺":"?","㱻":"?","㱼":"?","㱽":"?","㱾":"?","㱿":"?","㲀":"?","㲁":"?","㲂":"?","㲃":"?","㲄":"?","㲅":"?","㲆":"?","㲇":"?","㲈":"?","㲉":"?","㲊":"?","㲋":"?","㲌":"?","㲍":"?","㲎":"?","㲏":"?","㲐":"?","㲑":"?","㲒":"?","㲓":"?","㲔":"?","㲕":"?","㲖":"?","㲗":"?","㲘":"?","㲙":"?","㲚":"?","㲛":"?","㲜":"?","㲝":"?","㲞":"?","㲟":"?","㲠":"?","㲡":"?","㲢":"?","㲣":"?","㲤":"?","㲥":"?","㲦":"?","㲧":"?","㲨":"?","㲩":"?","㲪":"?","㲫":"?","㲬":"?","㲭":"?","㲮":"?","㲯":"?","㲰":"?","㲱":"?","㲲":"?","㲳":"?","㲴":"?","㲵":"?","㲶":"?","㲷":"?","㲸":"?","㲹":"?","㲺":"?","㲻":"?","㲼":"?","㲽":"?","㲾":"?","㲿":"?","㳀":"?","㳁":"?","㳂":"?","㳃":"?","㳄":"?","㳅":"?","㳆":"?","㳇":"?","㳈":"?","㳉":"?","㳊":"?","㳋":"?","㳌":"?","㳍":"?","㳎":"?","㳏":"?","㳐":"?","㳑":"?","㳒":"?","㳓":"?","㳔":"?","㳕":"?","㳖":"?","㳗":"?","㳘":"?","㳙":"?","㳚":"?","㳛":"?","㳜":"?","㳝":"?","㳞":"?","㳟":"?","㳠":"?","㳡":"?","㳢":"?","㳣":"?","㳤":"?","㳥":"?","㳦":"?","㳧":"?","㳨":"?","㳩":"?","㳪":"?","㳫":"?","㳬":"?","㳭":"?","㳮":"?","㳯":"?","㳰":"?","㳱":"?","㳲":"?","㳳":"?","㳴":"?","㳵":"?","㳶":"?","㳷":"?","㳸":"?","㳹":"?","㳺":"?","㳻":"?","㳼":"?","㳽":"?","㳾":"?","㳿":"?","㴀":"?","㴁":"?","㴂":"?","㴃":"?","㴄":"?","㴅":"?","㴆":"?","㴇":"?","㴈":"?","㴉":"?","㴊":"?","㴋":"?","㴌":"?","㴍":"?","㴎":"?","㴏":"?","㴐":"?","㴑":"?","㴒":"?","㴓":"?","㴔":"?","㴕":"?","㴖":"?","㴗":"?","㴘":"?","㴙":"?","㴚":"?","㴛":"?","㴜":"?","㴝":"?","㴞":"?","㴟":"?","㴠":"?","㴡":"?","㴢":"?","㴣":"?","㴤":"?","㴥":"?","㴦":"?","㴧":"?","㴨":"?","㴩":"?","㴪":"?","㴫":"?","㴬":"?","㴭":"?","㴮":"?","㴯":"?","㴰":"?","㴱":"?","㴲":"?","㴳":"?","㴴":"?","㴵":"?","㴶":"?","㴷":"?","㴸":"?","㴹":"?","㴺":"?","㴻":"?","㴼":"?","㴽":"?","㴾":"?","㴿":"?","㵀":"?","㵁":"?","㵂":"?","㵃":"?","㵄":"?","㵅":"?","㵆":"?","㵇":"?","㵈":"?","㵉":"?","㵊":"?","㵋":"?","㵌":"?","㵍":"?","㵎":"?","㵏":"?","㵐":"?","㵑":"?","㵒":"?","㵓":"?","㵔":"?","㵕":"?","㵖":"?","㵗":"?","㵘":"?","㵙":"?","㵚":"?","㵛":"?","㵜":"?","㵝":"?","㵞":"?","㵟":"?","㵠":"?","㵡":"?","㵢":"?","㵣":"?","㵤":"?","㵥":"?","㵦":"?","㵧":"?","㵨":"?","㵩":"?","㵪":"?","㵫":"?","㵬":"?","㵭":"?","㵮":"?","㵯":"?","㵰":"?","㵱":"?","㵲":"?","㵳":"?","㵴":"?","㵵":"?","㵶":"?","㵷":"?","㵸":"?","㵹":"?","㵺":"?","㵻":"?","㵼":"?","㵽":"?","㵾":"?","㵿":"?","㶀":"?","㶁":"?","㶂":"?","㶃":"?","㶄":"?","㶅":"?","㶆":"?","㶇":"?","㶈":"?","㶉":"?","㶊":"?","㶋":"?","㶌":"?","㶍":"?","㶎":"?","㶏":"?","㶐":"?","㶑":"?","㶒":"?","㶓":"?","㶔":"?","㶕":"?","㶖":"?","㶗":"?","㶘":"?","㶙":"?","㶚":"?","㶛":"?","㶜":"?","㶝":"?","㶞":"?","㶟":"?","㶠":"?","㶡":"?","㶢":"?","㶣":"?","㶤":"?","㶥":"?","㶦":"?","㶧":"?","㶨":"?","㶩":"?","㶪":"?","㶫":"?","㶬":"?","㶭":"?","㶮":"?","㶯":"?","㶰":"?","㶱":"?","㶲":"?","㶳":"?","㶴":"?","㶵":"?","㶶":"?","㶷":"?","㶸":"?","㶹":"?","㶺":"?","㶻":"?","㶼":"?","㶽":"?","㶾":"?","㶿":"?","㷀":"?","㷁":"?","㷂":"?","㷃":"?","㷄":"?","㷅":"?","㷆":"?","㷇":"?","㷈":"?","㷉":"?","㷊":"?","㷋":"?","㷌":"?","㷍":"?","㷎":"?","㷏":"?","㷐":"?","㷑":"?","㷒":"?","㷓":"?","㷔":"?","㷕":"?","㷖":"?","㷗":"?","㷘":"?","㷙":"?","㷚":"?","㷛":"?","㷜":"?","㷝":"?","㷞":"?","㷟":"?","㷠":"?","㷡":"?","㷢":"?","㷣":"?","㷤":"?","㷥":"?","㷦":"?","㷧":"?","㷨":"?","㷩":"?","㷪":"?","㷫":"?","㷬":"?","㷭":"?","㷮":"?","㷯":"?","㷰":"?","㷱":"?","㷲":"?","㷳":"?","㷴":"?","㷵":"?","㷶":"?","㷷":"?","㷸":"?","㷹":"?","㷺":"?","㷻":"?","㷼":"?","㷽":"?","㷾":"?","㷿":"?","㸀":"?","㸁":"?","㸂":"?","㸃":"?","㸄":"?","㸅":"?","㸆":"?","㸇":"?","㸈":"?","㸉":"?","㸊":"?","㸋":"?","㸌":"?","㸍":"?","㸎":"?","㸏":"?","㸐":"?","㸑":"?","㸒":"?","㸓":"?","㸔":"?","㸕":"?","㸖":"?","㸗":"?","㸘":"?","㸙":"?","㸚":"?","㸛":"?","㸜":"?","㸝":"?","㸞":"?","㸟":"?","㸠":"?","㸡":"?","㸢":"?","㸣":"?","㸤":"?","㸥":"?","㸦":"?","㸧":"?","㸨":"?","㸩":"?","㸪":"?","㸫":"?","㸬":"?","㸭":"?","㸮":"?","㸯":"?","㸰":"?","㸱":"?","㸲":"?","㸳":"?","㸴":"?","㸵":"?","㸶":"?","㸷":"?","㸸":"?","㸹":"?","㸺":"?","㸻":"?","㸼":"?","㸽":"?","㸾":"?","㸿":"?","㹀":"?","㹁":"?","㹂":"?","㹃":"?","㹄":"?","㹅":"?","㹆":"?","㹇":"?","㹈":"?","㹉":"?","㹊":"?","㹋":"?","㹌":"?","㹍":"?","㹎":"?","㹏":"?","㹐":"?","㹑":"?","㹒":"?","㹓":"?","㹔":"?","㹕":"?","㹖":"?","㹗":"?","㹘":"?","㹙":"?","㹚":"?","㹛":"?","㹜":"?","㹝":"?","㹞":"?","㹟":"?","㹠":"?","㹡":"?","㹢":"?","㹣":"?","㹤":"?","㹥":"?","㹦":"?","㹧":"?","㹨":"?","㹩":"?","㹪":"?","㹫":"?","㹬":"?","㹭":"?","㹮":"?","㹯":"?","㹰":"?","㹱":"?","㹲":"?","㹳":"?","㹴":"?","㹵":"?","㹶":"?","㹷":"?","㹸":"?","㹹":"?","㹺":"?","㹻":"?","㹼":"?","㹽":"?","㹾":"?","㹿":"?","㺀":"?","㺁":"?","㺂":"?","㺃":"?","㺄":"?","㺅":"?","㺆":"?","㺇":"?","㺈":"?","㺉":"?","㺊":"?","㺋":"?","㺌":"?","㺍":"?","㺎":"?","㺏":"?","㺐":"?","㺑":"?","㺒":"?","㺓":"?","㺔":"?","㺕":"?","㺖":"?","㺗":"?","㺘":"?","㺙":"?","㺚":"?","㺛":"?","㺜":"?","㺝":"?","㺞":"?","㺟":"?","㺠":"?","㺡":"?","㺢":"?","㺣":"?","㺤":"?","㺥":"?","㺦":"?","㺧":"?","㺨":"?","㺩":"?","㺪":"?","㺫":"?","㺬":"?","㺭":"?","㺮":"?","㺯":"?","㺰":"?","㺱":"?","㺲":"?","㺳":"?","㺴":"?","㺵":"?","㺶":"?","㺷":"?","㺸":"?","㺹":"?","㺺":"?","㺻":"?","㺼":"?","㺽":"?","㺾":"?","㺿":"?","㻀":"?","㻁":"?","㻂":"?","㻃":"?","㻄":"?","㻅":"?","㻆":"?","㻇":"?","㻈":"?","㻉":"?","㻊":"?","㻋":"?","㻌":"?","㻍":"?","㻎":"?","㻏":"?","㻐":"?","㻑":"?","㻒":"?","㻓":"?","㻔":"?","㻕":"?","㻖":"?","㻗":"?","㻘":"?","㻙":"?","㻚":"?","㻛":"?","㻜":"?","㻝":"?","㻞":"?","㻟":"?","㻠":"?","㻡":"?","㻢":"?","㻣":"?","㻤":"?","㻥":"?","㻦":"?","㻧":"?","㻨":"?","㻩":"?","㻪":"?","㻫":"?","㻬":"?","㻭":"?","㻮":"?","㻯":"?","㻰":"?","㻱":"?","㻲":"?","㻳":"?","㻴":"?","㻵":"?","㻶":"?","㻷":"?","㻸":"?","㻹":"?","㻺":"?","㻻":"?","㻼":"?","㻽":"?","㻾":"?","㻿":"?","㼀":"?","㼁":"?","㼂":"?","㼃":"?","㼄":"?","㼅":"?","㼆":"?","㼇":"?","㼈":"?","㼉":"?","㼊":"?","㼋":"?","㼌":"?","㼍":"?","㼎":"?","㼏":"?","㼐":"?","㼑":"?","㼒":"?","㼓":"?","㼔":"?","㼕":"?","㼖":"?","㼗":"?","㼘":"?","㼙":"?","㼚":"?","㼛":"?","㼜":"?","㼝":"?","㼞":"?","㼟":"?","㼠":"?","㼡":"?","㼢":"?","㼣":"?","㼤":"?","㼥":"?","㼦":"?","㼧":"?","㼨":"?","㼩":"?","㼪":"?","㼫":"?","㼬":"?","㼭":"?","㼮":"?","㼯":"?","㼰":"?","㼱":"?","㼲":"?","㼳":"?","㼴":"?","㼵":"?","㼶":"?","㼷":"?","㼸":"?","㼹":"?","㼺":"?","㼻":"?","㼼":"?","㼽":"?","㼾":"?","㼿":"?","㽀":"?","㽁":"?","㽂":"?","㽃":"?","㽄":"?","㽅":"?","㽆":"?","㽇":"?","㽈":"?","㽉":"?","㽊":"?","㽋":"?","㽌":"?","㽍":"?","㽎":"?","㽏":"?","㽐":"?","㽑":"?","㽒":"?","㽓":"?","㽔":"?","㽕":"?","㽖":"?","㽗":"?","㽘":"?","㽙":"?","㽚":"?","㽛":"?","㽜":"?","㽝":"?","㽞":"?","㽟":"?","㽠":"?","㽡":"?","㽢":"?","㽣":"?","㽤":"?","㽥":"?","㽦":"?","㽧":"?","㽨":"?","㽩":"?","㽪":"?","㽫":"?","㽬":"?","㽭":"?","㽮":"?","㽯":"?","㽰":"?","㽱":"?","㽲":"?","㽳":"?","㽴":"?","㽵":"?","㽶":"?","㽷":"?","㽸":"?","㽹":"?","㽺":"?","㽻":"?","㽼":"?","㽽":"?","㽾":"?","㽿":"?","㾀":"?","㾁":"?","㾂":"?","㾃":"?","㾄":"?","㾅":"?","㾆":"?","㾇":"?","㾈":"?","㾉":"?","㾊":"?","㾋":"?","㾌":"?","㾍":"?","㾎":"?","㾏":"?","㾐":"?","㾑":"?","㾒":"?","㾓":"?","㾔":"?","㾕":"?","㾖":"?","㾗":"?","㾘":"?","㾙":"?","㾚":"?","㾛":"?","㾜":"?","㾝":"?","㾞":"?","㾟":"?","㾠":"?","㾡":"?","㾢":"?","㾣":"?","㾤":"?","㾥":"?","㾦":"?","㾧":"?","㾨":"?","㾩":"?","㾪":"?","㾫":"?","㾬":"?","㾭":"?","㾮":"?","㾯":"?","㾰":"?","㾱":"?","㾲":"?","㾳":"?","㾴":"?","㾵":"?","㾶":"?","㾷":"?","㾸":"?","㾹":"?","㾺":"?","㾻":"?","㾼":"?","㾽":"?","㾾":"?","㾿":"?","㿀":"?","㿁":"?","㿂":"?","㿃":"?","㿄":"?","㿅":"?","㿆":"?","㿇":"?","㿈":"?","㿉":"?","㿊":"?","㿋":"?","㿌":"?","㿍":"?","㿎":"?","㿏":"?","㿐":"?","㿑":"?","㿒":"?","㿓":"?","㿔":"?","㿕":"?","㿖":"?","㿗":"?","㿘":"?","㿙":"?","㿚":"?","㿛":"?","㿜":"?","㿝":"?","㿞":"?","㿟":"?","㿠":"?","㿡":"?","㿢":"?","㿣":"?","㿤":"?","㿥":"?","㿦":"?","㿧":"?","㿨":"?","㿩":"?","㿪":"?","㿫":"?","㿬":"?","㿭":"?","㿮":"?","㿯":"?","㿰":"?","㿱":"?","㿲":"?","㿳":"?","㿴":"?","㿵":"?","㿶":"?","㿷":"?","㿸":"?","㿹":"?","㿺":"?","㿻":"?","㿼":"?","㿽":"?","㿾":"?","㿿":"?","䀀":"?","䀁":"?","䀂":"?","䀃":"?","䀄":"?","䀅":"?","䀆":"?","䀇":"?","䀈":"?","䀉":"?","䀊":"?","䀋":"?","䀌":"?","䀍":"?","䀎":"?","䀏":"?","䀐":"?","䀑":"?","䀒":"?","䀓":"?","䀔":"?","䀕":"?","䀖":"?","䀗":"?","䀘":"?","䀙":"?","䀚":"?","䀛":"?","䀜":"?","䀝":"?","䀞":"?","䀟":"?","䀠":"?","䀡":"?","䀢":"?","䀣":"?","䀤":"?","䀥":"?","䀦":"?","䀧":"?","䀨":"?","䀩":"?","䀪":"?","䀫":"?","䀬":"?","䀭":"?","䀮":"?","䀯":"?","䀰":"?","䀱":"?","䀲":"?","䀳":"?","䀴":"?","䀵":"?","䀶":"?","䀷":"?","䀸":"?","䀹":"?","䀺":"?","䀻":"?","䀼":"?","䀽":"?","䀾":"?","䀿":"?","䁀":"?","䁁":"?","䁂":"?","䁃":"?","䁄":"?","䁅":"?","䁆":"?","䁇":"?","䁈":"?","䁉":"?","䁊":"?","䁋":"?","䁌":"?","䁍":"?","䁎":"?","䁏":"?","䁐":"?","䁑":"?","䁒":"?","䁓":"?","䁔":"?","䁕":"?","䁖":"?","䁗":"?","䁘":"?","䁙":"?","䁚":"?","䁛":"?","䁜":"?","䁝":"?","䁞":"?","䁟":"?","䁠":"?","䁡":"?","䁢":"?","䁣":"?","䁤":"?","䁥":"?","䁦":"?","䁧":"?","䁨":"?","䁩":"?","䁪":"?","䁫":"?","䁬":"?","䁭":"?","䁮":"?","䁯":"?","䁰":"?","䁱":"?","䁲":"?","䁳":"?","䁴":"?","䁵":"?","䁶":"?","䁷":"?","䁸":"?","䁹":"?","䁺":"?","䁻":"?","䁼":"?","䁽":"?","䁾":"?","䁿":"?","䂀":"?","䂁":"?","䂂":"?","䂃":"?","䂄":"?","䂅":"?","䂆":"?","䂇":"?","䂈":"?","䂉":"?","䂊":"?","䂋":"?","䂌":"?","䂍":"?","䂎":"?","䂏":"?","䂐":"?","䂑":"?","䂒":"?","䂓":"?","䂔":"?","䂕":"?","䂖":"?","䂗":"?","䂘":"?","䂙":"?","䂚":"?","䂛":"?","䂜":"?","䂝":"?","䂞":"?","䂟":"?","䂠":"?","䂡":"?","䂢":"?","䂣":"?","䂤":"?","䂥":"?","䂦":"?","䂧":"?","䂨":"?","䂩":"?","䂪":"?","䂫":"?","䂬":"?","䂭":"?","䂮":"?","䂯":"?","䂰":"?","䂱":"?","䂲":"?","䂳":"?","䂴":"?","䂵":"?","䂶":"?","䂷":"?","䂸":"?","䂹":"?","䂺":"?","䂻":"?","䂼":"?","䂽":"?","䂾":"?","䂿":"?","䃀":"?","䃁":"?","䃂":"?","䃃":"?","䃄":"?","䃅":"?","䃆":"?","䃇":"?","䃈":"?","䃉":"?","䃊":"?","䃋":"?","䃌":"?","䃍":"?","䃎":"?","䃏":"?","䃐":"?","䃑":"?","䃒":"?","䃓":"?","䃔":"?","䃕":"?","䃖":"?","䃗":"?","䃘":"?","䃙":"?","䃚":"?","䃛":"?","䃜":"?","䃝":"?","䃞":"?","䃟":"?","䃠":"?","䃡":"?","䃢":"?","䃣":"?","䃤":"?","䃥":"?","䃦":"?","䃧":"?","䃨":"?","䃩":"?","䃪":"?","䃫":"?","䃬":"?","䃭":"?","䃮":"?","䃯":"?","䃰":"?","䃱":"?","䃲":"?","䃳":"?","䃴":"?","䃵":"?","䃶":"?","䃷":"?","䃸":"?","䃹":"?","䃺":"?","䃻":"?","䃼":"?","䃽":"?","䃾":"?","䃿":"?","䄀":"?","䄁":"?","䄂":"?","䄃":"?","䄄":"?","䄅":"?","䄆":"?","䄇":"?","䄈":"?","䄉":"?","䄊":"?","䄋":"?","䄌":"?","䄍":"?","䄎":"?","䄏":"?","䄐":"?","䄑":"?","䄒":"?","䄓":"?","䄔":"?","䄕":"?","䄖":"?","䄗":"?","䄘":"?","䄙":"?","䄚":"?","䄛":"?","䄜":"?","䄝":"?","䄞":"?","䄟":"?","䄠":"?","䄡":"?","䄢":"?","䄣":"?","䄤":"?","䄥":"?","䄦":"?","䄧":"?","䄨":"?","䄩":"?","䄪":"?","䄫":"?","䄬":"?","䄭":"?","䄮":"?","䄯":"?","䄰":"?","䄱":"?","䄲":"?","䄳":"?","䄴":"?","䄵":"?","䄶":"?","䄷":"?","䄸":"?","䄹":"?","䄺":"?","䄻":"?","䄼":"?","䄽":"?","䄾":"?","䄿":"?","䅀":"?","䅁":"?","䅂":"?","䅃":"?","䅄":"?","䅅":"?","䅆":"?","䅇":"?","䅈":"?","䅉":"?","䅊":"?","䅋":"?","䅌":"?","䅍":"?","䅎":"?","䅏":"?","䅐":"?","䅑":"?","䅒":"?","䅓":"?","䅔":"?","䅕":"?","䅖":"?","䅗":"?","䅘":"?","䅙":"?","䅚":"?","䅛":"?","䅜":"?","䅝":"?","䅞":"?","䅟":"?","䅠":"?","䅡":"?","䅢":"?","䅣":"?","䅤":"?","䅥":"?","䅦":"?","䅧":"?","䅨":"?","䅩":"?","䅪":"?","䅫":"?","䅬":"?","䅭":"?","䅮":"?","䅯":"?","䅰":"?","䅱":"?","䅲":"?","䅳":"?","䅴":"?","䅵":"?","䅶":"?","䅷":"?","䅸":"?","䅹":"?","䅺":"?","䅻":"?","䅼":"?","䅽":"?","䅾":"?","䅿":"?","䆀":"?","䆁":"?","䆂":"?","䆃":"?","䆄":"?","䆅":"?","䆆":"?","䆇":"?","䆈":"?","䆉":"?","䆊":"?","䆋":"?","䆌":"?","䆍":"?","䆎":"?","䆏":"?","䆐":"?","䆑":"?","䆒":"?","䆓":"?","䆔":"?","䆕":"?","䆖":"?","䆗":"?","䆘":"?","䆙":"?","䆚":"?","䆛":"?","䆜":"?","䆝":"?","䆞":"?","䆟":"?","䆠":"?","䆡":"?","䆢":"?","䆣":"?","䆤":"?","䆥":"?","䆦":"?","䆧":"?","䆨":"?","䆩":"?","䆪":"?","䆫":"?","䆬":"?","䆭":"?","䆮":"?","䆯":"?","䆰":"?","䆱":"?","䆲":"?","䆳":"?","䆴":"?","䆵":"?","䆶":"?","䆷":"?","䆸":"?","䆹":"?","䆺":"?","䆻":"?","䆼":"?","䆽":"?","䆾":"?","䆿":"?","䇀":"?","䇁":"?","䇂":"?","䇃":"?","䇄":"?","䇅":"?","䇆":"?","䇇":"?","䇈":"?","䇉":"?","䇊":"?","䇋":"?","䇌":"?","䇍":"?","䇎":"?","䇏":"?","䇐":"?","䇑":"?","䇒":"?","䇓":"?","䇔":"?","䇕":"?","䇖":"?","䇗":"?","䇘":"?","䇙":"?","䇚":"?","䇛":"?","䇜":"?","䇝":"?","䇞":"?","䇟":"?","䇠":"?","䇡":"?","䇢":"?","䇣":"?","䇤":"?","䇥":"?","䇦":"?","䇧":"?","䇨":"?","䇩":"?","䇪":"?","䇫":"?","䇬":"?","䇭":"?","䇮":"?","䇯":"?","䇰":"?","䇱":"?","䇲":"?","䇳":"?","䇴":"?","䇵":"?","䇶":"?","䇷":"?","䇸":"?","䇹":"?","䇺":"?","䇻":"?","䇼":"?","䇽":"?","䇾":"?","䇿":"?","䈀":"?","䈁":"?","䈂":"?","䈃":"?","䈄":"?","䈅":"?","䈆":"?","䈇":"?","䈈":"?","䈉":"?","䈊":"?","䈋":"?","䈌":"?","䈍":"?","䈎":"?","䈏":"?","䈐":"?","䈑":"?","䈒":"?","䈓":"?","䈔":"?","䈕":"?","䈖":"?","䈗":"?","䈘":"?","䈙":"?","䈚":"?","䈛":"?","䈜":"?","䈝":"?","䈞":"?","䈟":"?","䈠":"?","䈡":"?","䈢":"?","䈣":"?","䈤":"?","䈥":"?","䈦":"?","䈧":"?","䈨":"?","䈩":"?","䈪":"?","䈫":"?","䈬":"?","䈭":"?","䈮":"?","䈯":"?","䈰":"?","䈱":"?","䈲":"?","䈳":"?","䈴":"?","䈵":"?","䈶":"?","䈷":"?","䈸":"?","䈹":"?","䈺":"?","䈻":"?","䈼":"?","䈽":"?","䈾":"?","䈿":"?","䉀":"?","䉁":"?","䉂":"?","䉃":"?","䉄":"?","䉅":"?","䉆":"?","䉇":"?","䉈":"?","䉉":"?","䉊":"?","䉋":"?","䉌":"?","䉍":"?","䉎":"?","䉏":"?","䉐":"?","䉑":"?","䉒":"?","䉓":"?","䉔":"?","䉕":"?","䉖":"?","䉗":"?","䉘":"?","䉙":"?","䉚":"?","䉛":"?","䉜":"?","䉝":"?","䉞":"?","䉟":"?","䉠":"?","䉡":"?","䉢":"?","䉣":"?","䉤":"?","䉥":"?","䉦":"?","䉧":"?","䉨":"?","䉩":"?","䉪":"?","䉫":"?","䉬":"?","䉭":"?","䉮":"?","䉯":"?","䉰":"?","䉱":"?","䉲":"?","䉳":"?","䉴":"?","䉵":"?","䉶":"?","䉷":"?","䉸":"?","䉹":"?","䉺":"?","䉻":"?","䉼":"?","䉽":"?","䉾":"?","䉿":"?","䊀":"?","䊁":"?","䊂":"?","䊃":"?","䊄":"?","䊅":"?","䊆":"?","䊇":"?","䊈":"?","䊉":"?","䊊":"?","䊋":"?","䊌":"?","䊍":"?","䊎":"?","䊏":"?","䊐":"?","䊑":"?","䊒":"?","䊓":"?","䊔":"?","䊕":"?","䊖":"?","䊗":"?","䊘":"?","䊙":"?","䊚":"?","䊛":"?","䊜":"?","䊝":"?","䊞":"?","䊟":"?","䊠":"?","䊡":"?","䊢":"?","䊣":"?","䊤":"?","䊥":"?","䊦":"?","䊧":"?","䊨":"?","䊩":"?","䊪":"?","䊫":"?","䊬":"?","䊭":"?","䊮":"?","䊯":"?","䊰":"?","䊱":"?","䊲":"?","䊳":"?","䊴":"?","䊵":"?","䊶":"?","䊷":"?","䊸":"?","䊹":"?","䊺":"?","䊻":"?","䊼":"?","䊽":"?","䊾":"?","䊿":"?","䋀":"?","䋁":"?","䋂":"?","䋃":"?","䋄":"?","䋅":"?","䋆":"?","䋇":"?","䋈":"?","䋉":"?","䋊":"?","䋋":"?","䋌":"?","䋍":"?","䋎":"?","䋏":"?","䋐":"?","䋑":"?","䋒":"?","䋓":"?","䋔":"?","䋕":"?","䋖":"?","䋗":"?","䋘":"?","䋙":"?","䋚":"?","䋛":"?","䋜":"?","䋝":"?","䋞":"?","䋟":"?","䋠":"?","䋡":"?","䋢":"?","䋣":"?","䋤":"?","䋥":"?","䋦":"?","䋧":"?","䋨":"?","䋩":"?","䋪":"?","䋫":"?","䋬":"?","䋭":"?","䋮":"?","䋯":"?","䋰":"?","䋱":"?","䋲":"?","䋳":"?","䋴":"?","䋵":"?","䋶":"?","䋷":"?","䋸":"?","䋹":"?","䋺":"?","䋻":"?","䋼":"?","䋽":"?","䋾":"?","䋿":"?","䌀":"?","䌁":"?","䌂":"?","䌃":"?","䌄":"?","䌅":"?","䌆":"?","䌇":"?","䌈":"?","䌉":"?","䌊":"?","䌋":"?","䌌":"?","䌍":"?","䌎":"?","䌏":"?","䌐":"?","䌑":"?","䌒":"?","䌓":"?","䌔":"?","䌕":"?","䌖":"?","䌗":"?","䌘":"?","䌙":"?","䌚":"?","䌛":"?","䌜":"?","䌝":"?","䌞":"?","䌟":"?","䌠":"?","䌡":"?","䌢":"?","䌣":"?","䌤":"?","䌥":"?","䌦":"?","䌧":"?","䌨":"?","䌩":"?","䌪":"?","䌫":"?","䌬":"?","䌭":"?","䌮":"?","䌯":"?","䌰":"?","䌱":"?","䌲":"?","䌳":"?","䌴":"?","䌵":"?","䌶":"?","䌷":"?","䌸":"?","䌹":"?","䌺":"?","䌻":"?","䌼":"?","䌽":"?","䌾":"?","䌿":"?","䍀":"?","䍁":"?","䍂":"?","䍃":"?","䍄":"?","䍅":"?","䍆":"?","䍇":"?","䍈":"?","䍉":"?","䍊":"?","䍋":"?","䍌":"?","䍍":"?","䍎":"?","䍏":"?","䍐":"?","䍑":"?","䍒":"?","䍓":"?","䍔":"?","䍕":"?","䍖":"?","䍗":"?","䍘":"?","䍙":"?","䍚":"?","䍛":"?","䍜":"?","䍝":"?","䍞":"?","䍟":"?","䍠":"?","䍡":"?","䍢":"?","䍣":"?","䍤":"?","䍥":"?","䍦":"?","䍧":"?","䍨":"?","䍩":"?","䍪":"?","䍫":"?","䍬":"?","䍭":"?","䍮":"?","䍯":"?","䍰":"?","䍱":"?","䍲":"?","䍳":"?","䍴":"?","䍵":"?","䍶":"?","䍷":"?","䍸":"?","䍹":"?","䍺":"?","䍻":"?","䍼":"?","䍽":"?","䍾":"?","䍿":"?","䎀":"?","䎁":"?","䎂":"?","䎃":"?","䎄":"?","䎅":"?","䎆":"?","䎇":"?","䎈":"?","䎉":"?","䎊":"?","䎋":"?","䎌":"?","䎍":"?","䎎":"?","䎏":"?","䎐":"?","䎑":"?","䎒":"?","䎓":"?","䎔":"?","䎕":"?","䎖":"?","䎗":"?","䎘":"?","䎙":"?","䎚":"?","䎛":"?","䎜":"?","䎝":"?","䎞":"?","䎟":"?","䎠":"?","䎡":"?","䎢":"?","䎣":"?","䎤":"?","䎥":"?","䎦":"?","䎧":"?","䎨":"?","䎩":"?","䎪":"?","䎫":"?","䎬":"?","䎭":"?","䎮":"?","䎯":"?","䎰":"?","䎱":"?","䎲":"?","䎳":"?","䎴":"?","䎵":"?","䎶":"?","䎷":"?","䎸":"?","䎹":"?","䎺":"?","䎻":"?","䎼":"?","䎽":"?","䎾":"?","䎿":"?","䏀":"?","䏁":"?","䏂":"?","䏃":"?","䏄":"?","䏅":"?","䏆":"?","䏇":"?","䏈":"?","䏉":"?","䏊":"?","䏋":"?","䏌":"?","䏍":"?","䏎":"?","䏏":"?","䏐":"?","䏑":"?","䏒":"?","䏓":"?","䏔":"?","䏕":"?","䏖":"?","䏗":"?","䏘":"?","䏙":"?","䏚":"?","䏛":"?","䏜":"?","䏝":"?","䏞":"?","䏟":"?","䏠":"?","䏡":"?","䏢":"?","䏣":"?","䏤":"?","䏥":"?","䏦":"?","䏧":"?","䏨":"?","䏩":"?","䏪":"?","䏫":"?","䏬":"?","䏭":"?","䏮":"?","䏯":"?","䏰":"?","䏱":"?","䏲":"?","䏳":"?","䏴":"?","䏵":"?","䏶":"?","䏷":"?","䏸":"?","䏹":"?","䏺":"?","䏻":"?","䏼":"?","䏽":"?","䏾":"?","䏿":"?","䐀":"?","䐁":"?","䐂":"?","䐃":"?","䐄":"?","䐅":"?","䐆":"?","䐇":"?","䐈":"?","䐉":"?","䐊":"?","䐋":"?","䐌":"?","䐍":"?","䐎":"?","䐏":"?","䐐":"?","䐑":"?","䐒":"?","䐓":"?","䐔":"?","䐕":"?","䐖":"?","䐗":"?","䐘":"?","䐙":"?","䐚":"?","䐛":"?","䐜":"?","䐝":"?","䐞":"?","䐟":"?","䐠":"?","䐡":"?","䐢":"?","䐣":"?","䐤":"?","䐥":"?","䐦":"?","䐧":"?","䐨":"?","䐩":"?","䐪":"?","䐫":"?","䐬":"?","䐭":"?","䐮":"?","䐯":"?","䐰":"?","䐱":"?","䐲":"?","䐳":"?","䐴":"?","䐵":"?","䐶":"?","䐷":"?","䐸":"?","䐹":"?","䐺":"?","䐻":"?","䐼":"?","䐽":"?","䐾":"?","䐿":"?","䑀":"?","䑁":"?","䑂":"?","䑃":"?","䑄":"?","䑅":"?","䑆":"?","䑇":"?","䑈":"?","䑉":"?","䑊":"?","䑋":"?","䑌":"?","䑍":"?","䑎":"?","䑏":"?","䑐":"?","䑑":"?","䑒":"?","䑓":"?","䑔":"?","䑕":"?","䑖":"?","䑗":"?","䑘":"?","䑙":"?","䑚":"?","䑛":"?","䑜":"?","䑝":"?","䑞":"?","䑟":"?","䑠":"?","䑡":"?","䑢":"?","䑣":"?","䑤":"?","䑥":"?","䑦":"?","䑧":"?","䑨":"?","䑩":"?","䑪":"?","䑫":"?","䑬":"?","䑭":"?","䑮":"?","䑯":"?","䑰":"?","䑱":"?","䑲":"?","䑳":"?","䑴":"?","䑵":"?","䑶":"?","䑷":"?","䑸":"?","䑹":"?","䑺":"?","䑻":"?","䑼":"?","䑽":"?","䑾":"?","䑿":"?","䒀":"?","䒁":"?","䒂":"?","䒃":"?","䒄":"?","䒅":"?","䒆":"?","䒇":"?","䒈":"?","䒉":"?","䒊":"?","䒋":"?","䒌":"?","䒍":"?","䒎":"?","䒏":"?","䒐":"?","䒑":"?","䒒":"?","䒓":"?","䒔":"?","䒕":"?","䒖":"?","䒗":"?","䒘":"?","䒙":"?","䒚":"?","䒛":"?","䒜":"?","䒝":"?","䒞":"?","䒟":"?","䒠":"?","䒡":"?","䒢":"?","䒣":"?","䒤":"?","䒥":"?","䒦":"?","䒧":"?","䒨":"?","䒩":"?","䒪":"?","䒫":"?","䒬":"?","䒭":"?","䒮":"?","䒯":"?","䒰":"?","䒱":"?","䒲":"?","䒳":"?","䒴":"?","䒵":"?","䒶":"?","䒷":"?","䒸":"?","䒹":"?","䒺":"?","䒻":"?","䒼":"?","䒽":"?","䒾":"?","䒿":"?","䓀":"?","䓁":"?","䓂":"?","䓃":"?","䓄":"?","䓅":"?","䓆":"?","䓇":"?","䓈":"?","䓉":"?","䓊":"?","䓋":"?","䓌":"?","䓍":"?","䓎":"?","䓏":"?","䓐":"?","䓑":"?","䓒":"?","䓓":"?","䓔":"?","䓕":"?","䓖":"?","䓗":"?","䓘":"?","䓙":"?","䓚":"?","䓛":"?","䓜":"?","䓝":"?","䓞":"?","䓟":"?","䓠":"?","䓡":"?","䓢":"?","䓣":"?","䓤":"?","䓥":"?","䓦":"?","䓧":"?","䓨":"?","䓩":"?","䓪":"?","䓫":"?","䓬":"?","䓭":"?","䓮":"?","䓯":"?","䓰":"?","䓱":"?","䓲":"?","䓳":"?","䓴":"?","䓵":"?","䓶":"?","䓷":"?","䓸":"?","䓹":"?","䓺":"?","䓻":"?","䓼":"?","䓽":"?","䓾":"?","䓿":"?","䔀":"?","䔁":"?","䔂":"?","䔃":"?","䔄":"?","䔅":"?","䔆":"?","䔇":"?","䔈":"?","䔉":"?","䔊":"?","䔋":"?","䔌":"?","䔍":"?","䔎":"?","䔏":"?","䔐":"?","䔑":"?","䔒":"?","䔓":"?","䔔":"?","䔕":"?","䔖":"?","䔗":"?","䔘":"?","䔙":"?","䔚":"?","䔛":"?","䔜":"?","䔝":"?","䔞":"?","䔟":"?","䔠":"?","䔡":"?","䔢":"?","䔣":"?","䔤":"?","䔥":"?","䔦":"?","䔧":"?","䔨":"?","䔩":"?","䔪":"?","䔫":"?","䔬":"?","䔭":"?","䔮":"?","䔯":"?","䔰":"?","䔱":"?","䔲":"?","䔳":"?","䔴":"?","䔵":"?","䔶":"?","䔷":"?","䔸":"?","䔹":"?","䔺":"?","䔻":"?","䔼":"?","䔽":"?","䔾":"?","䔿":"?","䕀":"?","䕁":"?","䕂":"?","䕃":"?","䕄":"?","䕅":"?","䕆":"?","䕇":"?","䕈":"?","䕉":"?","䕊":"?","䕋":"?","䕌":"?","䕍":"?","䕎":"?","䕏":"?","䕐":"?","䕑":"?","䕒":"?","䕓":"?","䕔":"?","䕕":"?","䕖":"?","䕗":"?","䕘":"?","䕙":"?","䕚":"?","䕛":"?","䕜":"?","䕝":"?","䕞":"?","䕟":"?","䕠":"?","䕡":"?","䕢":"?","䕣":"?","䕤":"?","䕥":"?","䕦":"?","䕧":"?","䕨":"?","䕩":"?","䕪":"?","䕫":"?","䕬":"?","䕭":"?","䕮":"?","䕯":"?","䕰":"?","䕱":"?","䕲":"?","䕳":"?","䕴":"?","䕵":"?","䕶":"?","䕷":"?","䕸":"?","䕹":"?","䕺":"?","䕻":"?","䕼":"?","䕽":"?","䕾":"?","䕿":"?","䖀":"?","䖁":"?","䖂":"?","䖃":"?","䖄":"?","䖅":"?","䖆":"?","䖇":"?","䖈":"?","䖉":"?","䖊":"?","䖋":"?","䖌":"?","䖍":"?","䖎":"?","䖏":"?","䖐":"?","䖑":"?","䖒":"?","䖓":"?","䖔":"?","䖕":"?","䖖":"?","䖗":"?","䖘":"?","䖙":"?","䖚":"?","䖛":"?","䖜":"?","䖝":"?","䖞":"?","䖟":"?","䖠":"?","䖡":"?","䖢":"?","䖣":"?","䖤":"?","䖥":"?","䖦":"?","䖧":"?","䖨":"?","䖩":"?","䖪":"?","䖫":"?","䖬":"?","䖭":"?","䖮":"?","䖯":"?","䖰":"?","䖱":"?","䖲":"?","䖳":"?","䖴":"?","䖵":"?","䖶":"?","䖷":"?","䖸":"?","䖹":"?","䖺":"?","䖻":"?","䖼":"?","䖽":"?","䖾":"?","䖿":"?","䗀":"?","䗁":"?","䗂":"?","䗃":"?","䗄":"?","䗅":"?","䗆":"?","䗇":"?","䗈":"?","䗉":"?","䗊":"?","䗋":"?","䗌":"?","䗍":"?","䗎":"?","䗏":"?","䗐":"?","䗑":"?","䗒":"?","䗓":"?","䗔":"?","䗕":"?","䗖":"?","䗗":"?","䗘":"?","䗙":"?","䗚":"?","䗛":"?","䗜":"?","䗝":"?","䗞":"?","䗟":"?","䗠":"?","䗡":"?","䗢":"?","䗣":"?","䗤":"?","䗥":"?","䗦":"?","䗧":"?","䗨":"?","䗩":"?","䗪":"?","䗫":"?","䗬":"?","䗭":"?","䗮":"?","䗯":"?","䗰":"?","䗱":"?","䗲":"?","䗳":"?","䗴":"?","䗵":"?","䗶":"?","䗷":"?","䗸":"?","䗹":"?","䗺":"?","䗻":"?","䗼":"?","䗽":"?","䗾":"?","䗿":"?","䘀":"?","䘁":"?","䘂":"?","䘃":"?","䘄":"?","䘅":"?","䘆":"?","䘇":"?","䘈":"?","䘉":"?","䘊":"?","䘋":"?","䘌":"?","䘍":"?","䘎":"?","䘏":"?","䘐":"?","䘑":"?","䘒":"?","䘓":"?","䘔":"?","䘕":"?","䘖":"?","䘗":"?","䘘":"?","䘙":"?","䘚":"?","䘛":"?","䘜":"?","䘝":"?","䘞":"?","䘟":"?","䘠":"?","䘡":"?","䘢":"?","䘣":"?","䘤":"?","䘥":"?","䘦":"?","䘧":"?","䘨":"?","䘩":"?","䘪":"?","䘫":"?","䘬":"?","䘭":"?","䘮":"?","䘯":"?","䘰":"?","䘱":"?","䘲":"?","䘳":"?","䘴":"?","䘵":"?","䘶":"?","䘷":"?","䘸":"?","䘹":"?","䘺":"?","䘻":"?","䘼":"?","䘽":"?","䘾":"?","䘿":"?","䙀":"?","䙁":"?","䙂":"?","䙃":"?","䙄":"?","䙅":"?","䙆":"?","䙇":"?","䙈":"?","䙉":"?","䙊":"?","䙋":"?","䙌":"?","䙍":"?","䙎":"?","䙏":"?","䙐":"?","䙑":"?","䙒":"?","䙓":"?","䙔":"?","䙕":"?","䙖":"?","䙗":"?","䙘":"?","䙙":"?","䙚":"?","䙛":"?","䙜":"?","䙝":"?","䙞":"?","䙟":"?","䙠":"?","䙡":"?","䙢":"?","䙣":"?","䙤":"?","䙥":"?","䙦":"?","䙧":"?","䙨":"?","䙩":"?","䙪":"?","䙫":"?","䙬":"?","䙭":"?","䙮":"?","䙯":"?","䙰":"?","䙱":"?","䙲":"?","䙳":"?","䙴":"?","䙵":"?","䙶":"?","䙷":"?","䙸":"?","䙹":"?","䙺":"?","䙻":"?","䙼":"?","䙽":"?","䙾":"?","䙿":"?","䚀":"?","䚁":"?","䚂":"?","䚃":"?","䚄":"?","䚅":"?","䚆":"?","䚇":"?","䚈":"?","䚉":"?","䚊":"?","䚋":"?","䚌":"?","䚍":"?","䚎":"?","䚏":"?","䚐":"?","䚑":"?","䚒":"?","䚓":"?","䚔":"?","䚕":"?","䚖":"?","䚗":"?","䚘":"?","䚙":"?","䚚":"?","䚛":"?","䚜":"?","䚝":"?","䚞":"?","䚟":"?","䚠":"?","䚡":"?","䚢":"?","䚣":"?","䚤":"?","䚥":"?","䚦":"?","䚧":"?","䚨":"?","䚩":"?","䚪":"?","䚫":"?","䚬":"?","䚭":"?","䚮":"?","䚯":"?","䚰":"?","䚱":"?","䚲":"?","䚳":"?","䚴":"?","䚵":"?","䚶":"?","䚷":"?","䚸":"?","䚹":"?","䚺":"?","䚻":"?","䚼":"?","䚽":"?","䚾":"?","䚿":"?","䛀":"?","䛁":"?","䛂":"?","䛃":"?","䛄":"?","䛅":"?","䛆":"?","䛇":"?","䛈":"?","䛉":"?","䛊":"?","䛋":"?","䛌":"?","䛍":"?","䛎":"?","䛏":"?","䛐":"?","䛑":"?","䛒":"?","䛓":"?","䛔":"?","䛕":"?","䛖":"?","䛗":"?","䛘":"?","䛙":"?","䛚":"?","䛛":"?","䛜":"?","䛝":"?","䛞":"?","䛟":"?","䛠":"?","䛡":"?","䛢":"?","䛣":"?","䛤":"?","䛥":"?","䛦":"?","䛧":"?","䛨":"?","䛩":"?","䛪":"?","䛫":"?","䛬":"?","䛭":"?","䛮":"?","䛯":"?","䛰":"?","䛱":"?","䛲":"?","䛳":"?","䛴":"?","䛵":"?","䛶":"?","䛷":"?","䛸":"?","䛹":"?","䛺":"?","䛻":"?","䛼":"?","䛽":"?","䛾":"?","䛿":"?","䜀":"?","䜁":"?","䜂":"?","䜃":"?","䜄":"?","䜅":"?","䜆":"?","䜇":"?","䜈":"?","䜉":"?","䜊":"?","䜋":"?","䜌":"?","䜍":"?","䜎":"?","䜏":"?","䜐":"?","䜑":"?","䜒":"?","䜓":"?","䜔":"?","䜕":"?","䜖":"?","䜗":"?","䜘":"?","䜙":"?","䜚":"?","䜛":"?","䜜":"?","䜝":"?","䜞":"?","䜟":"?","䜠":"?","䜡":"?","䜢":"?","䜣":"?","䜤":"?","䜥":"?","䜦":"?","䜧":"?","䜨":"?","䜩":"?","䜪":"?","䜫":"?","䜬":"?","䜭":"?","䜮":"?","䜯":"?","䜰":"?","䜱":"?","䜲":"?","䜳":"?","䜴":"?","䜵":"?","䜶":"?","䜷":"?","䜸":"?","䜹":"?","䜺":"?","䜻":"?","䜼":"?","䜽":"?","䜾":"?","䜿":"?","䝀":"?","䝁":"?","䝂":"?","䝃":"?","䝄":"?","䝅":"?","䝆":"?","䝇":"?","䝈":"?","䝉":"?","䝊":"?","䝋":"?","䝌":"?","䝍":"?","䝎":"?","䝏":"?","䝐":"?","䝑":"?","䝒":"?","䝓":"?","䝔":"?","䝕":"?","䝖":"?","䝗":"?","䝘":"?","䝙":"?","䝚":"?","䝛":"?","䝜":"?","䝝":"?","䝞":"?","䝟":"?","䝠":"?","䝡":"?","䝢":"?","䝣":"?","䝤":"?","䝥":"?","䝦":"?","䝧":"?","䝨":"?","䝩":"?","䝪":"?","䝫":"?","䝬":"?","䝭":"?","䝮":"?","䝯":"?","䝰":"?","䝱":"?","䝲":"?","䝳":"?","䝴":"?","䝵":"?","䝶":"?","䝷":"?","䝸":"?","䝹":"?","䝺":"?","䝻":"?","䝼":"?","䝽":"?","䝾":"?","䝿":"?","䞀":"?","䞁":"?","䞂":"?","䞃":"?","䞄":"?","䞅":"?","䞆":"?","䞇":"?","䞈":"?","䞉":"?","䞊":"?","䞋":"?","䞌":"?","䞍":"?","䞎":"?","䞏":"?","䞐":"?","䞑":"?","䞒":"?","䞓":"?","䞔":"?","䞕":"?","䞖":"?","䞗":"?","䞘":"?","䞙":"?","䞚":"?","䞛":"?","䞜":"?","䞝":"?","䞞":"?","䞟":"?","䞠":"?","䞡":"?","䞢":"?","䞣":"?","䞤":"?","䞥":"?","䞦":"?","䞧":"?","䞨":"?","䞩":"?","䞪":"?","䞫":"?","䞬":"?","䞭":"?","䞮":"?","䞯":"?","䞰":"?","䞱":"?","䞲":"?","䞳":"?","䞴":"?","䞵":"?","䞶":"?","䞷":"?","䞸":"?","䞹":"?","䞺":"?","䞻":"?","䞼":"?","䞽":"?","䞾":"?","䞿":"?","䟀":"?","䟁":"?","䟂":"?","䟃":"?","䟄":"?","䟅":"?","䟆":"?","䟇":"?","䟈":"?","䟉":"?","䟊":"?","䟋":"?","䟌":"?","䟍":"?","䟎":"?","䟏":"?","䟐":"?","䟑":"?","䟒":"?","䟓":"?","䟔":"?","䟕":"?","䟖":"?","䟗":"?","䟘":"?","䟙":"?","䟚":"?","䟛":"?","䟜":"?","䟝":"?","䟞":"?","䟟":"?","䟠":"?","䟡":"?","䟢":"?","䟣":"?","䟤":"?","䟥":"?","䟦":"?","䟧":"?","䟨":"?","䟩":"?","䟪":"?","䟫":"?","䟬":"?","䟭":"?","䟮":"?","䟯":"?","䟰":"?","䟱":"?","䟲":"?","䟳":"?","䟴":"?","䟵":"?","䟶":"?","䟷":"?","䟸":"?","䟹":"?","䟺":"?","䟻":"?","䟼":"?","䟽":"?","䟾":"?","䟿":"?","䠀":"?","䠁":"?","䠂":"?","䠃":"?","䠄":"?","䠅":"?","䠆":"?","䠇":"?","䠈":"?","䠉":"?","䠊":"?","䠋":"?","䠌":"?","䠍":"?","䠎":"?","䠏":"?","䠐":"?","䠑":"?","䠒":"?","䠓":"?","䠔":"?","䠕":"?","䠖":"?","䠗":"?","䠘":"?","䠙":"?","䠚":"?","䠛":"?","䠜":"?","䠝":"?","䠞":"?","䠟":"?","䠠":"?","䠡":"?","䠢":"?","䠣":"?","䠤":"?","䠥":"?","䠦":"?","䠧":"?","䠨":"?","䠩":"?","䠪":"?","䠫":"?","䠬":"?","䠭":"?","䠮":"?","䠯":"?","䠰":"?","䠱":"?","䠲":"?","䠳":"?","䠴":"?","䠵":"?","䠶":"?","䠷":"?","䠸":"?","䠹":"?","䠺":"?","䠻":"?","䠼":"?","䠽":"?","䠾":"?","䠿":"?","䡀":"?","䡁":"?","䡂":"?","䡃":"?","䡄":"?","䡅":"?","䡆":"?","䡇":"?","䡈":"?","䡉":"?","䡊":"?","䡋":"?","䡌":"?","䡍":"?","䡎":"?","䡏":"?","䡐":"?","䡑":"?","䡒":"?","䡓":"?","䡔":"?","䡕":"?","䡖":"?","䡗":"?","䡘":"?","䡙":"?","䡚":"?","䡛":"?","䡜":"?","䡝":"?","䡞":"?","䡟":"?","䡠":"?","䡡":"?","䡢":"?","䡣":"?","䡤":"?","䡥":"?","䡦":"?","䡧":"?","䡨":"?","䡩":"?","䡪":"?","䡫":"?","䡬":"?","䡭":"?","䡮":"?","䡯":"?","䡰":"?","䡱":"?","䡲":"?","䡳":"?","䡴":"?","䡵":"?","䡶":"?","䡷":"?","䡸":"?","䡹":"?","䡺":"?","䡻":"?","䡼":"?","䡽":"?","䡾":"?","䡿":"?","䢀":"?","䢁":"?","䢂":"?","䢃":"?","䢄":"?","䢅":"?","䢆":"?","䢇":"?","䢈":"?","䢉":"?","䢊":"?","䢋":"?","䢌":"?","䢍":"?","䢎":"?","䢏":"?","䢐":"?","䢑":"?","䢒":"?","䢓":"?","䢔":"?","䢕":"?","䢖":"?","䢗":"?","䢘":"?","䢙":"?","䢚":"?","䢛":"?","䢜":"?","䢝":"?","䢞":"?","䢟":"?","䢠":"?","䢡":"?","䢢":"?","䢣":"?","䢤":"?","䢥":"?","䢦":"?","䢧":"?","䢨":"?","䢩":"?","䢪":"?","䢫":"?","䢬":"?","䢭":"?","䢮":"?","䢯":"?","䢰":"?","䢱":"?","䢲":"?","䢳":"?","䢴":"?","䢵":"?","䢶":"?","䢷":"?","䢸":"?","䢹":"?","䢺":"?","䢻":"?","䢼":"?","䢽":"?","䢾":"?","䢿":"?","䣀":"?","䣁":"?","䣂":"?","䣃":"?","䣄":"?","䣅":"?","䣆":"?","䣇":"?","䣈":"?","䣉":"?","䣊":"?","䣋":"?","䣌":"?","䣍":"?","䣎":"?","䣏":"?","䣐":"?","䣑":"?","䣒":"?","䣓":"?","䣔":"?","䣕":"?","䣖":"?","䣗":"?","䣘":"?","䣙":"?","䣚":"?","䣛":"?","䣜":"?","䣝":"?","䣞":"?","䣟":"?","䣠":"?","䣡":"?","䣢":"?","䣣":"?","䣤":"?","䣥":"?","䣦":"?","䣧":"?","䣨":"?","䣩":"?","䣪":"?","䣫":"?","䣬":"?","䣭":"?","䣮":"?","䣯":"?","䣰":"?","䣱":"?","䣲":"?","䣳":"?","䣴":"?","䣵":"?","䣶":"?","䣷":"?","䣸":"?","䣹":"?","䣺":"?","䣻":"?","䣼":"?","䣽":"?","䣾":"?","䣿":"?","䤀":"?","䤁":"?","䤂":"?","䤃":"?","䤄":"?","䤅":"?","䤆":"?","䤇":"?","䤈":"?","䤉":"?","䤊":"?","䤋":"?","䤌":"?","䤍":"?","䤎":"?","䤏":"?","䤐":"?","䤑":"?","䤒":"?","䤓":"?","䤔":"?","䤕":"?","䤖":"?","䤗":"?","䤘":"?","䤙":"?","䤚":"?","䤛":"?","䤜":"?","䤝":"?","䤞":"?","䤟":"?","䤠":"?","䤡":"?","䤢":"?","䤣":"?","䤤":"?","䤥":"?","䤦":"?","䤧":"?","䤨":"?","䤩":"?","䤪":"?","䤫":"?","䤬":"?","䤭":"?","䤮":"?","䤯":"?","䤰":"?","䤱":"?","䤲":"?","䤳":"?","䤴":"?","䤵":"?","䤶":"?","䤷":"?","䤸":"?","䤹":"?","䤺":"?","䤻":"?","䤼":"?","䤽":"?","䤾":"?","䤿":"?","䥀":"?","䥁":"?","䥂":"?","䥃":"?","䥄":"?","䥅":"?","䥆":"?","䥇":"?","䥈":"?","䥉":"?","䥊":"?","䥋":"?","䥌":"?","䥍":"?","䥎":"?","䥏":"?","䥐":"?","䥑":"?","䥒":"?","䥓":"?","䥔":"?","䥕":"?","䥖":"?","䥗":"?","䥘":"?","䥙":"?","䥚":"?","䥛":"?","䥜":"?","䥝":"?","䥞":"?","䥟":"?","䥠":"?","䥡":"?","䥢":"?","䥣":"?","䥤":"?","䥥":"?","䥦":"?","䥧":"?","䥨":"?","䥩":"?","䥪":"?","䥫":"?","䥬":"?","䥭":"?","䥮":"?","䥯":"?","䥰":"?","䥱":"?","䥲":"?","䥳":"?","䥴":"?","䥵":"?","䥶":"?","䥷":"?","䥸":"?","䥹":"?","䥺":"?","䥻":"?","䥼":"?","䥽":"?","䥾":"?","䥿":"?","䦀":"?","䦁":"?","䦂":"?","䦃":"?","䦄":"?","䦅":"?","䦆":"?","䦇":"?","䦈":"?","䦉":"?","䦊":"?","䦋":"?","䦌":"?","䦍":"?","䦎":"?","䦏":"?","䦐":"?","䦑":"?","䦒":"?","䦓":"?","䦔":"?","䦕":"?","䦖":"?","䦗":"?","䦘":"?","䦙":"?","䦚":"?","䦛":"?","䦜":"?","䦝":"?","䦞":"?","䦟":"?","䦠":"?","䦡":"?","䦢":"?","䦣":"?","䦤":"?","䦥":"?","䦦":"?","䦧":"?","䦨":"?","䦩":"?","䦪":"?","䦫":"?","䦬":"?","䦭":"?","䦮":"?","䦯":"?","䦰":"?","䦱":"?","䦲":"?","䦳":"?","䦴":"?","䦵":"?","䦶":"?","䦷":"?","䦸":"?","䦹":"?","䦺":"?","䦻":"?","䦼":"?","䦽":"?","䦾":"?","䦿":"?","䧀":"?","䧁":"?","䧂":"?","䧃":"?","䧄":"?","䧅":"?","䧆":"?","䧇":"?","䧈":"?","䧉":"?","䧊":"?","䧋":"?","䧌":"?","䧍":"?","䧎":"?","䧏":"?","䧐":"?","䧑":"?","䧒":"?","䧓":"?","䧔":"?","䧕":"?","䧖":"?","䧗":"?","䧘":"?","䧙":"?","䧚":"?","䧛":"?","䧜":"?","䧝":"?","䧞":"?","䧟":"?","䧠":"?","䧡":"?","䧢":"?","䧣":"?","䧤":"?","䧥":"?","䧦":"?","䧧":"?","䧨":"?","䧩":"?","䧪":"?","䧫":"?","䧬":"?","䧭":"?","䧮":"?","䧯":"?","䧰":"?","䧱":"?","䧲":"?","䧳":"?","䧴":"?","䧵":"?","䧶":"?","䧷":"?","䧸":"?","䧹":"?","䧺":"?","䧻":"?","䧼":"?","䧽":"?","䧾":"?","䧿":"?","䨀":"?","䨁":"?","䨂":"?","䨃":"?","䨄":"?","䨅":"?","䨆":"?","䨇":"?","䨈":"?","䨉":"?","䨊":"?","䨋":"?","䨌":"?","䨍":"?","䨎":"?","䨏":"?","䨐":"?","䨑":"?","䨒":"?","䨓":"?","䨔":"?","䨕":"?","䨖":"?","䨗":"?","䨘":"?","䨙":"?","䨚":"?","䨛":"?","䨜":"?","䨝":"?","䨞":"?","䨟":"?","䨠":"?","䨡":"?","䨢":"?","䨣":"?","䨤":"?","䨥":"?","䨦":"?","䨧":"?","䨨":"?","䨩":"?","䨪":"?","䨫":"?","䨬":"?","䨭":"?","䨮":"?","䨯":"?","䨰":"?","䨱":"?","䨲":"?","䨳":"?","䨴":"?","䨵":"?","䨶":"?","䨷":"?","䨸":"?","䨹":"?","䨺":"?","䨻":"?","䨼":"?","䨽":"?","䨾":"?","䨿":"?","䩀":"?","䩁":"?","䩂":"?","䩃":"?","䩄":"?","䩅":"?","䩆":"?","䩇":"?","䩈":"?","䩉":"?","䩊":"?","䩋":"?","䩌":"?","䩍":"?","䩎":"?","䩏":"?","䩐":"?","䩑":"?","䩒":"?","䩓":"?","䩔":"?","䩕":"?","䩖":"?","䩗":"?","䩘":"?","䩙":"?","䩚":"?","䩛":"?","䩜":"?","䩝":"?","䩞":"?","䩟":"?","䩠":"?","䩡":"?","䩢":"?","䩣":"?","䩤":"?","䩥":"?","䩦":"?","䩧":"?","䩨":"?","䩩":"?","䩪":"?","䩫":"?","䩬":"?","䩭":"?","䩮":"?","䩯":"?","䩰":"?","䩱":"?","䩲":"?","䩳":"?","䩴":"?","䩵":"?","䩶":"?","䩷":"?","䩸":"?","䩹":"?","䩺":"?","䩻":"?","䩼":"?","䩽":"?","䩾":"?","䩿":"?","䪀":"?","䪁":"?","䪂":"?","䪃":"?","䪄":"?","䪅":"?","䪆":"?","䪇":"?","䪈":"?","䪉":"?","䪊":"?","䪋":"?","䪌":"?","䪍":"?","䪎":"?","䪏":"?","䪐":"?","䪑":"?","䪒":"?","䪓":"?","䪔":"?","䪕":"?","䪖":"?","䪗":"?","䪘":"?","䪙":"?","䪚":"?","䪛":"?","䪜":"?","䪝":"?","䪞":"?","䪟":"?","䪠":"?","䪡":"?","䪢":"?","䪣":"?","䪤":"?","䪥":"?","䪦":"?","䪧":"?","䪨":"?","䪩":"?","䪪":"?","䪫":"?","䪬":"?","䪭":"?","䪮":"?","䪯":"?","䪰":"?","䪱":"?","䪲":"?","䪳":"?","䪴":"?","䪵":"?","䪶":"?","䪷":"?","䪸":"?","䪹":"?","䪺":"?","䪻":"?","䪼":"?","䪽":"?","䪾":"?","䪿":"?","䫀":"?","䫁":"?","䫂":"?","䫃":"?","䫄":"?","䫅":"?","䫆":"?","䫇":"?","䫈":"?","䫉":"?","䫊":"?","䫋":"?","䫌":"?","䫍":"?","䫎":"?","䫏":"?","䫐":"?","䫑":"?","䫒":"?","䫓":"?","䫔":"?","䫕":"?","䫖":"?","䫗":"?","䫘":"?","䫙":"?","䫚":"?","䫛":"?","䫜":"?","䫝":"?","䫞":"?","䫟":"?","䫠":"?","䫡":"?","䫢":"?","䫣":"?","䫤":"?","䫥":"?","䫦":"?","䫧":"?","䫨":"?","䫩":"?","䫪":"?","䫫":"?","䫬":"?","䫭":"?","䫮":"?","䫯":"?","䫰":"?","䫱":"?","䫲":"?","䫳":"?","䫴":"?","䫵":"?","䫶":"?","䫷":"?","䫸":"?","䫹":"?","䫺":"?","䫻":"?","䫼":"?","䫽":"?","䫾":"?","䫿":"?","䬀":"?","䬁":"?","䬂":"?","䬃":"?","䬄":"?","䬅":"?","䬆":"?","䬇":"?","䬈":"?","䬉":"?","䬊":"?","䬋":"?","䬌":"?","䬍":"?","䬎":"?","䬏":"?","䬐":"?","䬑":"?","䬒":"?","䬓":"?","䬔":"?","䬕":"?","䬖":"?","䬗":"?","䬘":"?","䬙":"?","䬚":"?","䬛":"?","䬜":"?","䬝":"?","䬞":"?","䬟":"?","䬠":"?","䬡":"?","䬢":"?","䬣":"?","䬤":"?","䬥":"?","䬦":"?","䬧":"?","䬨":"?","䬩":"?","䬪":"?","䬫":"?","䬬":"?","䬭":"?","䬮":"?","䬯":"?","䬰":"?","䬱":"?","䬲":"?","䬳":"?","䬴":"?","䬵":"?","䬶":"?","䬷":"?","䬸":"?","䬹":"?","䬺":"?","䬻":"?","䬼":"?","䬽":"?","䬾":"?","䬿":"?","䭀":"?","䭁":"?","䭂":"?","䭃":"?","䭄":"?","䭅":"?","䭆":"?","䭇":"?","䭈":"?","䭉":"?","䭊":"?","䭋":"?","䭌":"?","䭍":"?","䭎":"?","䭏":"?","䭐":"?","䭑":"?","䭒":"?","䭓":"?","䭔":"?","䭕":"?","䭖":"?","䭗":"?","䭘":"?","䭙":"?","䭚":"?","䭛":"?","䭜":"?","䭝":"?","䭞":"?","䭟":"?","䭠":"?","䭡":"?","䭢":"?","䭣":"?","䭤":"?","䭥":"?","䭦":"?","䭧":"?","䭨":"?","䭩":"?","䭪":"?","䭫":"?","䭬":"?","䭭":"?","䭮":"?","䭯":"?","䭰":"?","䭱":"?","䭲":"?","䭳":"?","䭴":"?","䭵":"?","䭶":"?","䭷":"?","䭸":"?","䭹":"?","䭺":"?","䭻":"?","䭼":"?","䭽":"?","䭾":"?","䭿":"?","䮀":"?","䮁":"?","䮂":"?","䮃":"?","䮄":"?","䮅":"?","䮆":"?","䮇":"?","䮈":"?","䮉":"?","䮊":"?","䮋":"?","䮌":"?","䮍":"?","䮎":"?","䮏":"?","䮐":"?","䮑":"?","䮒":"?","䮓":"?","䮔":"?","䮕":"?","䮖":"?","䮗":"?","䮘":"?","䮙":"?","䮚":"?","䮛":"?","䮜":"?","䮝":"?","䮞":"?","䮟":"?","䮠":"?","䮡":"?","䮢":"?","䮣":"?","䮤":"?","䮥":"?","䮦":"?","䮧":"?","䮨":"?","䮩":"?","䮪":"?","䮫":"?","䮬":"?","䮭":"?","䮮":"?","䮯":"?","䮰":"?","䮱":"?","䮲":"?","䮳":"?","䮴":"?","䮵":"?","䮶":"?","䮷":"?","䮸":"?","䮹":"?","䮺":"?","䮻":"?","䮼":"?","䮽":"?","䮾":"?","䮿":"?","䯀":"?","䯁":"?","䯂":"?","䯃":"?","䯄":"?","䯅":"?","䯆":"?","䯇":"?","䯈":"?","䯉":"?","䯊":"?","䯋":"?","䯌":"?","䯍":"?","䯎":"?","䯏":"?","䯐":"?","䯑":"?","䯒":"?","䯓":"?","䯔":"?","䯕":"?","䯖":"?","䯗":"?","䯘":"?","䯙":"?","䯚":"?","䯛":"?","䯜":"?","䯝":"?","䯞":"?","䯟":"?","䯠":"?","䯡":"?","䯢":"?","䯣":"?","䯤":"?","䯥":"?","䯦":"?","䯧":"?","䯨":"?","䯩":"?","䯪":"?","䯫":"?","䯬":"?","䯭":"?","䯮":"?","䯯":"?","䯰":"?","䯱":"?","䯲":"?","䯳":"?","䯴":"?","䯵":"?","䯶":"?","䯷":"?","䯸":"?","䯹":"?","䯺":"?","䯻":"?","䯼":"?","䯽":"?","䯾":"?","䯿":"?","䰀":"?","䰁":"?","䰂":"?","䰃":"?","䰄":"?","䰅":"?","䰆":"?","䰇":"?","䰈":"?","䰉":"?","䰊":"?","䰋":"?","䰌":"?","䰍":"?","䰎":"?","䰏":"?","䰐":"?","䰑":"?","䰒":"?","䰓":"?","䰔":"?","䰕":"?","䰖":"?","䰗":"?","䰘":"?","䰙":"?","䰚":"?","䰛":"?","䰜":"?","䰝":"?","䰞":"?","䰟":"?","䰠":"?","䰡":"?","䰢":"?","䰣":"?","䰤":"?","䰥":"?","䰦":"?","䰧":"?","䰨":"?","䰩":"?","䰪":"?","䰫":"?","䰬":"?","䰭":"?","䰮":"?","䰯":"?","䰰":"?","䰱":"?","䰲":"?","䰳":"?","䰴":"?","䰵":"?","䰶":"?","䰷":"?","䰸":"?","䰹":"?","䰺":"?","䰻":"?","䰼":"?","䰽":"?","䰾":"?","䰿":"?","䱀":"?","䱁":"?","䱂":"?","䱃":"?","䱄":"?","䱅":"?","䱆":"?","䱇":"?","䱈":"?","䱉":"?","䱊":"?","䱋":"?","䱌":"?","䱍":"?","䱎":"?","䱏":"?","䱐":"?","䱑":"?","䱒":"?","䱓":"?","䱔":"?","䱕":"?","䱖":"?","䱗":"?","䱘":"?","䱙":"?","䱚":"?","䱛":"?","䱜":"?","䱝":"?","䱞":"?","䱟":"?","䱠":"?","䱡":"?","䱢":"?","䱣":"?","䱤":"?","䱥":"?","䱦":"?","䱧":"?","䱨":"?","䱩":"?","䱪":"?","䱫":"?","䱬":"?","䱭":"?","䱮":"?","䱯":"?","䱰":"?","䱱":"?","䱲":"?","䱳":"?","䱴":"?","䱵":"?","䱶":"?","䱷":"?","䱸":"?","䱹":"?","䱺":"?","䱻":"?","䱼":"?","䱽":"?","䱾":"?","䱿":"?","䲀":"?","䲁":"?","䲂":"?","䲃":"?","䲄":"?","䲅":"?","䲆":"?","䲇":"?","䲈":"?","䲉":"?","䲊":"?","䲋":"?","䲌":"?","䲍":"?","䲎":"?","䲏":"?","䲐":"?","䲑":"?","䲒":"?","䲓":"?","䲔":"?","䲕":"?","䲖":"?","䲗":"?","䲘":"?","䲙":"?","䲚":"?","䲛":"?","䲜":"?","䲝":"?","䲞":"?","䲟":"?","䲠":"?","䲡":"?","䲢":"?","䲣":"?","䲤":"?","䲥":"?","䲦":"?","䲧":"?","䲨":"?","䲩":"?","䲪":"?","䲫":"?","䲬":"?","䲭":"?","䲮":"?","䲯":"?","䲰":"?","䲱":"?","䲲":"?","䲳":"?","䲴":"?","䲵":"?","䲶":"?","䲷":"?","䲸":"?","䲹":"?","䲺":"?","䲻":"?","䲼":"?","䲽":"?","䲾":"?","䲿":"?","䳀":"?","䳁":"?","䳂":"?","䳃":"?","䳄":"?","䳅":"?","䳆":"?","䳇":"?","䳈":"?","䳉":"?","䳊":"?","䳋":"?","䳌":"?","䳍":"?","䳎":"?","䳏":"?","䳐":"?","䳑":"?","䳒":"?","䳓":"?","䳔":"?","䳕":"?","䳖":"?","䳗":"?","䳘":"?","䳙":"?","䳚":"?","䳛":"?","䳜":"?","䳝":"?","䳞":"?","䳟":"?","䳠":"?","䳡":"?","䳢":"?","䳣":"?","䳤":"?","䳥":"?","䳦":"?","䳧":"?","䳨":"?","䳩":"?","䳪":"?","䳫":"?","䳬":"?","䳭":"?","䳮":"?","䳯":"?","䳰":"?","䳱":"?","䳲":"?","䳳":"?","䳴":"?","䳵":"?","䳶":"?","䳷":"?","䳸":"?","䳹":"?","䳺":"?","䳻":"?","䳼":"?","䳽":"?","䳾":"?","䳿":"?","䴀":"?","䴁":"?","䴂":"?","䴃":"?","䴄":"?","䴅":"?","䴆":"?","䴇":"?","䴈":"?","䴉":"?","䴊":"?","䴋":"?","䴌":"?","䴍":"?","䴎":"?","䴏":"?","䴐":"?","䴑":"?","䴒":"?","䴓":"?","䴔":"?","䴕":"?","䴖":"?","䴗":"?","䴘":"?","䴙":"?","䴚":"?","䴛":"?","䴜":"?","䴝":"?","䴞":"?","䴟":"?","䴠":"?","䴡":"?","䴢":"?","䴣":"?","䴤":"?","䴥":"?","䴦":"?","䴧":"?","䴨":"?","䴩":"?","䴪":"?","䴫":"?","䴬":"?","䴭":"?","䴮":"?","䴯":"?","䴰":"?","䴱":"?","䴲":"?","䴳":"?","䴴":"?","䴵":"?","䴶":"?","䴷":"?","䴸":"?","䴹":"?","䴺":"?","䴻":"?","䴼":"?","䴽":"?","䴾":"?","䴿":"?","䵀":"?","䵁":"?","䵂":"?","䵃":"?","䵄":"?","䵅":"?","䵆":"?","䵇":"?","䵈":"?","䵉":"?","䵊":"?","䵋":"?","䵌":"?","䵍":"?","䵎":"?","䵏":"?","䵐":"?","䵑":"?","䵒":"?","䵓":"?","䵔":"?","䵕":"?","䵖":"?","䵗":"?","䵘":"?","䵙":"?","䵚":"?","䵛":"?","䵜":"?","䵝":"?","䵞":"?","䵟":"?","䵠":"?","䵡":"?","䵢":"?","䵣":"?","䵤":"?","䵥":"?","䵦":"?","䵧":"?","䵨":"?","䵩":"?","䵪":"?","䵫":"?","䵬":"?","䵭":"?","䵮":"?","䵯":"?","䵰":"?","䵱":"?","䵲":"?","䵳":"?","䵴":"?","䵵":"?","䵶":"?","䵷":"?","䵸":"?","䵹":"?","䵺":"?","䵻":"?","䵼":"?","䵽":"?","䵾":"?","䵿":"?","䶀":"?","䶁":"?","䶂":"?","䶃":"?","䶄":"?","䶅":"?","䶆":"?","䶇":"?","䶈":"?","䶉":"?","䶊":"?","䶋":"?","䶌":"?","䶍":"?","䶎":"?","䶏":"?","䶐":"?","䶑":"?","䶒":"?","䶓":"?","䶔":"?","䶕":"?","䶖":"?","䶗":"?","䶘":"?","䶙":"?","䶚":"?","䶛":"?","䶜":"?","䶝":"?","䶞":"?","䶟":"?","䶠":"?","䶡":"?","䶢":"?","䶣":"?","䶤":"?","䶥":"?","䶦":"?","䶧":"?","䶨":"?","䶩":"?","䶪":"?","䶫":"?","䶬":"?","䶭":"?","䶮":"?","䶯":"?","䶰":"?","䶱":"?","䶲":"?","䶳":"?","䶴":"?","䶵":"?","䶶":"?","䶷":"?","䶸":"?","䶹":"?","䶺":"?","䶻":"?","䶼":"?","䶽":"?","䶾":"?","䶿":"?","䷀":"?","䷁":"?","䷂":"?","䷃":"?","䷄":"?","䷅":"?","䷆":"?","䷇":"?","䷈":"?","䷉":"?","䷊":"?","䷋":"?","䷌":"?","䷍":"?","䷎":"?","䷏":"?","䷐":"?","䷑":"?","䷒":"?","䷓":"?","䷔":"?","䷕":"?","䷖":"?","䷗":"?","䷘":"?","䷙":"?","䷚":"?","䷛":"?","䷜":"?","䷝":"?","䷞":"?","䷟":"?","䷠":"?","䷡":"?","䷢":"?","䷣":"?","䷤":"?","䷥":"?","䷦":"?","䷧":"?","䷨":"?","䷩":"?","䷪":"?","䷫":"?","䷬":"?","䷭":"?","䷮":"?","䷯":"?","䷰":"?","䷱":"?","䷲":"?","䷳":"?","䷴":"?","䷵":"?","䷶":"?","䷷":"?","䷸":"?","䷹":"?","䷺":"?","䷻":"?","䷼":"?","䷽":"?","䷾":"?","䷿":"?","丟":"丢","並":"并","亂":"乱","亙":"亘","亞":"亚","伋":"汲","伕":"夫","佇":"伫","佈":"布","佔":"占","佪":"徊","併":"并","來":"来","侖":"仑","侶":"侣","侷":"局","俁":"俣","係":"系","俠":"侠","倀":"伥","倆":"俩","倉":"仓","個":"个","們":"们","倖":"幸","倣":"仿","倫":"伦","偉":"伟","側":"侧","偵":"侦","偺":"咱","偽":"伪","傑":"杰","傖":"伧","傘":"伞","備":"备","傢":"家","傭":"佣","傯":"偬","傳":"传","傴":"伛","債":"债","傷":"伤","傾":"倾","僂":"偻","僅":"仅","僇":"戮","僉":"佥","僑":"侨","僕":"仆","僥":"侥","僨":"偾","僱":"雇","價":"价","儀":"仪","儂":"侬","億":"亿","儅":"当","儈":"侩","儉":"俭","儐":"傧","儔":"俦","儕":"侪","儘":"尽","償":"偿","優":"优","儲":"储","儷":"俪","儸":"罗","儺":"傩","儻":"傥","儼":"俨","兇":"凶","兌":"兑","兒":"儿","兗":"兖","內":"内","兩":"两","冊":"册","冑":"胄","冪":"幂","凈":"净","凍":"冻","凜":"凛","凱":"凯","別":"别","刪":"删","剄":"刭","則":"则","剋":"克","剎":"刹","剛":"刚","剝":"剥","剮":"剐","剴":"剀","創":"创","剷":"铲","劃":"划","劇":"剧","劉":"刘","劊":"刽","劌":"刿","劍":"剑","劑":"剂","劻":"匡","勁":"劲","動":"动","勗":"勖","務":"务","勛":"勋","勝":"胜","勞":"劳","勢":"势","勣":"积","勦":"剿","勱":"劢","勵":"励","勸":"劝","勻":"匀","匭":"匦","匯":"汇","匱":"匮","區":"区","協":"协","卹":"恤","卻":"却","厙":"厍","厭":"厌","厲":"厉","厴":"厣","參":"参","叢":"丛","吋":"寸","吳":"吴","吶":"呐","呂":"吕","呎":"尺","咼":"呙","員":"员","唄":"呗","唸":"念","問":"问","啞":"哑","啟":"启","啣":"衔","喚":"唤","喪":"丧","喫":"吃","喬":"乔","單":"单","喲":"哟","嗆":"呛","嗇":"啬","嗎":"吗","嗚":"呜","嗩":"唢","嗶":"哔","嘆":"叹","嘍":"喽","嘔":"呕","嘖":"啧","嘗":"尝","嘜":"唛","嘩":"哗","嘮":"唠","嘯":"啸","嘰":"叽","嘵":"哓","嘸":"呒","噁":"恶","噓":"嘘","噠":"哒","噥":"哝","噦":"哕","噯":"嗳","噲":"哙","噴":"喷","噸":"吨","噹":"当","嚀":"咛","嚇":"吓","嚌":"哜","嚕":"噜","嚙":"啮","嚥":"咽","嚦":"呖","嚨":"咙","嚮":"向","嚳":"喾","嚴":"严","嚶":"嘤","囀":"啭","囁":"嗫","囂":"嚣","囅":"冁","囈":"呓","囉":"罗","囌":"苏","囑":"嘱","囪":"囱","圇":"囵","國":"国","圍":"围","園":"园","圓":"圆","圖":"图","團":"团","坰":"垧","埡":"垭","執":"执","堅":"坚","堊":"垩","堝":"埚","堯":"尧","報":"报","場":"场","堿":"碱","塊":"块","塋":"茔","塏":"垲","塒":"埘","塗":"涂","塢":"坞","塤":"埙","塵":"尘","塹":"堑","墊":"垫","墑":"墒","墜":"坠","墮":"堕","墳":"坟","墻":"墙","墾":"垦","壇":"坛","壎":"埙","壓":"压","壘":"垒","壙":"圹","壚":"垆","壞":"坏","壟":"垄","壢":"坜","壩":"坝","壯":"壮","壺":"壶","壽":"寿","夠":"够","夢":"梦","夾":"夹","奐":"奂","奧":"奥","奩":"奁","奪":"夺","奮":"奋","妝":"妆","妳":"你","姍":"姗","姦":"奸","姪":"侄","娛":"娱","婁":"娄","婦":"妇","婭":"娅","媧":"娲","媯":"妫","媼":"媪","媽":"妈","嫗":"妪","嫵":"妩","嫻":"娴","嬈":"娆","嬋":"婵","嬌":"娇","嬙":"嫱","嬝":"袅","嬡":"嫒","嬤":"嬷","嬪":"嫔","嬰":"婴","嬸":"婶","孃":"娘","孌":"娈","孫":"孙","學":"学","孿":"孪","宮":"宫","寢":"寝","實":"实","寧":"宁","審":"审","寫":"写","寬":"宽","寵":"宠","寶":"宝","將":"将","專":"专","尋":"寻","對":"对","導":"导","尷":"尴","屆":"届","屜":"屉","屝":"扉","屢":"屡","層":"层","屨":"屦","屬":"属","岡":"冈","岧":"迢","峴":"岘","島":"岛","峽":"峡","崍":"崃","崗":"岗","崙":"仑","崠":"岽","崢":"峥","崳":"嵛","嵐":"岚","嵒":"岩","嶁":"嵝","嶄":"崭","嶇":"岖","嶗":"崂","嶠":"峤","嶧":"峄","嶸":"嵘","嶺":"岭","嶼":"屿","嶽":"岳","巋":"岿","巑":"漓","巒":"峦","巔":"巅","巖":"岩","巰":"巯","巹":"卺","帥":"帅","師":"师","帳":"帐","帶":"带","幀":"帧","幃":"帏","幗":"帼","幘":"帻","幟":"帜","幣":"币","幫":"帮","幬":"帱","幹":"干","幾":"几","庂":"仄","庫":"库","廁":"厕","廂":"厢","廄":"厩","廈":"厦","廚":"厨","廝":"厮","廟":"庙","廠":"厂","廡":"庑","廢":"废","廣":"广","廩":"廪","廬":"庐","廱":"痈","廳":"厅","弒":"弑","弔":"吊","弳":"弪","張":"张","強":"强","彆":"别","彈":"弹","彊":"强","彌":"弥","彎":"弯","彙":"汇","彥":"彦","彫":"雕","彿":"佛","徑":"径","從":"从","徠":"徕","復":"复","徬":"旁","徹":"彻","恆":"恒","恥":"耻","悅":"悦","悵":"怅","悶":"闷","悽":"凄","惡":"恶","惱":"恼","惲":"恽","惻":"恻","愛":"爱","愜":"惬","愨":"悫","愴":"怆","愷":"恺","愾":"忾","慄":"栗","慇":"殷","態":"态","慍":"愠","慘":"惨","慚":"惭","慟":"恸","慣":"惯","慪":"怄","慫":"怂","慮":"虑","慳":"悭","慶":"庆","慼":"戚","憂":"忧","憊":"惫","憐":"怜","憑":"凭","憒":"愦","憚":"惮","憤":"愤","憫":"悯","憮":"怃","憲":"宪","憶":"忆","懇":"恳","應":"应","懌":"怿","懍":"檩","懞":"蒙","懟":"怼","懣":"懑","懨":"恹","懲":"惩","懶":"懒","懷":"怀","懸":"悬","懺":"忏","懼":"惧","懾":"慑","戀":"恋","戇":"戆","戉":"钺","戔":"戋","戧":"戗","戩":"戬","戰":"战","戲":"戏","戶":"户","扐":"仂","扠":"叉","扢":"扦","扺":"抵","抃":"拚","抆":"擦","抎":"殒","抴":"曳","拋":"抛","挶":"局","挾":"挟","捍":"扞","捨":"舍","捫":"扪","捲":"卷","掃":"扫","掄":"抡","掙":"挣","掛":"挂","採":"采","揀":"拣","揚":"扬","換":"换","揮":"挥","揹":"背","搆":"构","損":"损","搖":"摇","搗":"捣","搟":"擀","搶":"抢","摑":"掴","摜":"掼","摟":"搂","摯":"挚","摳":"抠","摶":"抟","摻":"掺","撈":"捞","撐":"撑","撓":"挠","撚":"捻","撟":"挢","撢":"掸","撣":"掸","撥":"拨","撫":"抚","撲":"扑","撳":"揿","撻":"挞","撾":"挝","撿":"捡","擁":"拥","擄":"掳","擇":"择","擊":"击","擋":"挡","擔":"担","據":"据","擠":"挤","擣":"捣","擬":"拟","擯":"摈","擰":"拧","擱":"搁","擲":"掷","擴":"扩","擷":"撷","擺":"摆","擻":"擞","擼":"撸","擾":"扰","攄":"摅","攆":"撵","攏":"拢","攔":"拦","攖":"撄","攙":"搀","攛":"撺","攜":"携","攝":"摄","攢":"攒","攣":"挛","攤":"摊","攪":"搅","攬":"揽","攷":"考","敗":"败","敘":"叙","敵":"敌","數":"数","斂":"敛","斃":"毙","斕":"斓","斬":"斩","斷":"断","旂":"旗","時":"时","晉":"晋","晝":"昼","晞":"曦","暈":"晕","暉":"晖","暘":"阳","暢":"畅","暫":"暂","暱":"昵","暸":"了","曄":"晔","曆":"历","曇":"昙","曉":"晓","曖":"暧","曠":"旷","曬":"晒","書":"书","會":"会","朧":"胧","朮":"术","杇":"圬","東":"东","枙":"栀","枴":"拐","柵":"栅","桿":"杆","梔":"栀","條":"条","梟":"枭","棄":"弃","棖":"枨","棗":"枣","棟":"栋","棧":"栈","棲":"栖","椏":"桠","楊":"杨","楓":"枫","楨":"桢","業":"业","極":"极","榦":"干","榪":"杩","榮":"荣","榿":"桤","槃":"盘","構":"构","槍":"枪","槓":"杠","槧":"椠","槨":"椁","槳":"桨","樁":"桩","樂":"乐","樅":"枞","樑":"梁","樓":"楼","標":"标","樞":"枢","樣":"样","樸":"朴","樹":"树","樺":"桦","橈":"桡","橋":"桥","機":"机","橢":"椭","橫":"横","檁":"檩","檉":"柽","檔":"档","檜":"桧","檢":"检","檣":"樯","檯":"台","檳":"槟","檸":"柠","檻":"槛","櫃":"柜","櫓":"橹","櫚":"榈","櫛":"栉","櫝":"椟","櫞":"橼","櫟":"栎","櫥":"橱","櫧":"槠","櫨":"栌","櫪":"枥","櫬":"榇","櫳":"栊","櫸":"榉","櫺":"棂","櫻":"樱","欄":"栏","權":"权","欏":"椤","欒":"栾","欖":"榄","欞":"棂","欽":"钦","歎":"叹","歐":"欧","歟":"欤","歡":"欢","歲":"岁","歷":"历","歸":"归","歿":"殁","殘":"残","殞":"殒","殤":"殇","殫":"殚","殮":"殓","殯":"殡","殲":"歼","殺":"杀","殼":"壳","毀":"毁","毆":"殴","毌":"毋","毬":"球","毿":"毵","氈":"毡","氌":"氇","氣":"气","氫":"氢","氬":"氩","氳":"氲","氾":"泛","汍":"丸","汎":"泛","汙":"污","決":"决","沒":"没","沖":"冲","況":"况","洩":"泄","洶":"汹","浬":"里","浹":"浃","涇":"泾","涼":"凉","淒":"凄","淚":"泪","淥":"渌","淨":"净","淪":"沦","淵":"渊","淶":"涞","淺":"浅","渙":"涣","減":"减","渦":"涡","測":"测","渾":"浑","湊":"凑","湞":"浈","湧":"涌","湯":"汤","溈":"沩","準":"准","溝":"沟","溫":"温","溼":"湿","滄":"沧","滅":"灭","滌":"涤","滎":"荥","滬":"沪","滯":"滞","滲":"渗","滷":"卤","滸":"浒","滾":"滚","滿":"满","漁":"渔","漚":"沤","漢":"汉","漣":"涟","漬":"渍","漲":"涨","漸":"渐","漿":"浆","潁":"颍","潑":"泼","潔":"洁","潛":"潜","潟":"泻","潤":"润","潯":"浔","潰":"溃","潷":"滗","潿":"涠","澀":"涩","澆":"浇","澇":"涝","澗":"涧","澠":"渑","澤":"泽","澩":"泶","澮":"浍","澱":"淀","濁":"浊","濃":"浓","濕":"湿","濘":"泞","濛":"蒙","濟":"济","濤":"涛","濫":"滥","濰":"潍","濱":"滨","濺":"溅","濼":"泺","濾":"滤","瀅":"滢","瀆":"渎","瀉":"泻","瀋":"渖","瀏":"浏","瀕":"濒","瀘":"泸","瀝":"沥","瀟":"潇","瀠":"潆","瀧":"泷","瀨":"濑","瀰":"弥","瀲":"潋","瀾":"澜","灃":"沣","灄":"滠","灑":"洒","灕":"漓","灘":"滩","灝":"灏","灣":"湾","灤":"滦","災":"灾","為":"为","烏":"乌","烴":"烃","無":"无","煉":"炼","煒":"炜","煙":"烟","煢":"茕","煥":"焕","煩":"烦","煬":"炀","熒":"荧","熗":"炝","熱":"热","熾":"炽","燁":"烨","燄":"焰","燈":"灯","燉":"炖","燐":"磷","燒":"烧","燙":"烫","燜":"焖","營":"营","燦":"灿","燬":"毁","燭":"烛","燴":"烩","燼":"烬","燾":"焘","爍":"烁","爐":"炉","爛":"烂","爭":"争","爺":"爷","爾":"尔","牆":"墙","牘":"牍","牪":"瘪","牴":"抵","牽":"牵","犖":"荦","犛":"犁","犢":"犊","犧":"牺","狀":"状","狹":"狭","狽":"狈","猙":"狰","猶":"犹","猻":"狲","獄":"狱","獅":"狮","獎":"奖","獨":"独","獪":"狯","獫":"猃","獮":"猕","獰":"狞","獲":"获","獵":"猎","獷":"犷","獸":"兽","獺":"獭","獻":"献","獼":"猕","玀":"猡","玆":"兹","玨":"珏","珮":"佩","現":"现","琺":"珐","琿":"珲","瑋":"玮","瑣":"琐","瑤":"瑶","瑩":"莹","瑪":"玛","瑯":"琅","璉":"琏","璣":"玑","璦":"瑷","環":"环","璽":"玺","瓊":"琼","瓏":"珑","瓔":"璎","瓖":"镶","瓚":"瓒","甌":"瓯","甕":"瓮","產":"产","甦":"苏","畝":"亩","畢":"毕","畫":"画","畬":"畲","異":"异","當":"当","疇":"畴","疊":"叠","疿":"痱","痙":"痉","痠":"酸","痲":"麻","痳":"麻","痺":"痹","瘋":"疯","瘍":"疡","瘓":"痪","瘞":"瘗","瘡":"疮","瘧":"疟","瘺":"瘘","療":"疗","癆":"痨","癇":"痫","癉":"瘅","癘":"疠","癟":"瘪","癡":"痴","癢":"痒","癤":"疖","癥":"症","癩":"癞","癬":"癣","癭":"瘿","癮":"瘾","癰":"痈","癱":"瘫","癲":"癫","發":"发","皚":"皑","皰":"疱","皸":"皲","皺":"皱","皻":"隳","盜":"盗","盞":"盏","盡":"尽","監":"监","盤":"盘","盧":"卢","盪":"荡","眥":"眦","眾":"众","睏":"困","睜":"睁","睞":"睐","睪":"睾","瞇":"眯","瞞":"瞒","瞭":"了","瞼":"睑","矇":"蒙","矓":"胧","矚":"瞩","矯":"矫","砲":"炮","硃":"朱","硤":"硖","硨":"砗","硯":"砚","碩":"硕","碭":"砀","確":"确","碼":"码","磚":"砖","磣":"碜","磧":"碛","磯":"矶","磽":"硗","礎":"础","礙":"碍","礦":"矿","礪":"砺","礫":"砾","礬":"矾","礱":"砻","祅":"祆","祇":"只","祐":"佑","祕":"秘","祿":"禄","禍":"祸","禎":"祯","禦":"御","禪":"禅","禮":"礼","禰":"祢","禱":"祷","禿":"秃","秈":"籼","稅":"税","稈":"秆","稜":"棱","稟":"禀","種":"种","稱":"称","穀":"谷","穌":"稣","積":"积","穎":"颖","穡":"穑","穢":"秽","穩":"稳","穫":"获","窩":"窝","窪":"洼","窮":"穷","窯":"窑","窶":"窭","窺":"窥","竄":"窜","竅":"窍","竇":"窦","竊":"窃","競":"竞","笻":"筇","筆":"笔","筍":"笋","筧":"笕","箄":"箅","箇":"个","箋":"笺","箏":"筝","節":"节","範":"范","築":"筑","篋":"箧","篠":"筱","篤":"笃","篩":"筛","篳":"筚","簀":"箦","簍":"篓","簑":"蓑","簞":"箪","簡":"简","簣":"篑","簫":"箫","簷":"檐","簽":"签","簾":"帘","籃":"篮","籌":"筹","籐":"藤","籜":"箨","籟":"籁","籠":"笼","籤":"签","籥":"龠","籩":"笾","籪":"簖","籬":"篱","籮":"箩","籲":"吁","粵":"粤","糝":"糁","糞":"粪","糢":"馍","糧":"粮","糰":"团","糲":"粝","糴":"籴","糶":"粜","糾":"纠","紀":"纪","紂":"纣","約":"约","紅":"红","紆":"纡","紇":"纥","紈":"纨","紉":"纫","紋":"纹","納":"纳","紐":"纽","紓":"纾","純":"纯","紕":"纰","紗":"纱","紙":"纸","級":"级","紛":"纷","紜":"纭","紡":"纺","細":"细","紱":"绂","紲":"绁","紳":"绅","紹":"绍","紺":"绀","紼":"绋","紿":"绐","絀":"绌","終":"终","絃":"弦","組":"组","絆":"绊","絎":"绗","結":"结","絕":"绝","絛":"绦","絞":"绞","絡":"络","絢":"绚","給":"给","絨":"绒","統":"统","絲":"丝","絳":"绦","絹":"绢","綁":"绑","綃":"绡","綆":"绠","綈":"绨","綏":"绥","經":"经","綜":"综","綞":"缍","綠":"绿","綢":"绸","綣":"绻","綬":"绶","維":"维","綰":"绾","綱":"纲","網":"网","綴":"缀","綵":"彩","綸":"纶","綹":"绺","綺":"绮","綻":"绽","綽":"绰","綾":"绫","綿":"绵","緄":"绲","緇":"缁","緊":"紧","緋":"绯","緒":"绪","緗":"缃","緘":"缄","緙":"缂","線":"线","緝":"缉","緞":"缎","締":"缔","緡":"缗","緣":"缘","緦":"缌","編":"编","緩":"缓","緬":"缅","緯":"纬","緱":"缑","緲":"缈","練":"练","緶":"缏","緹":"缇","緻":"致","縈":"萦","縉":"缙","縊":"缢","縋":"缒","縐":"绉","縑":"缣","縚":"绦","縛":"缚","縝":"缜","縞":"缟","縟":"缛","縣":"县","縫":"缝","縭":"缡","縮":"缩","縯":"演","縱":"纵","縲":"缧","縳":"缚","縴":"纤","縵":"缦","縶":"絷","縷":"缕","縹":"缥","總":"总","績":"绩","繃":"绷","繅":"缫","繆":"缪","繈":"襁","繒":"缯","織":"织","繕":"缮","繚":"缭","繞":"绕","繡":"绣","繢":"缋","繩":"绳","繪":"绘","繫":"系","繭":"茧","繯":"缳","繰":"缲","繳":"缴","繹":"绎","繼":"继","繽":"缤","繾":"缱","纈":"缬","纊":"纩","續":"续","纍":"累","纏":"缠","纓":"缨","纔":"才","纖":"纤","纘":"缵","纜":"缆","缽":"钵","罈":"坛","罌":"罂","罰":"罚","罵":"骂","罷":"罢","羅":"罗","羆":"罴","羈":"羁","羋":"芈","羥":"羟","羨":"羡","義":"义","習":"习","翹":"翘","耑":"端","耬":"耧","聖":"圣","聞":"闻","聯":"联","聰":"聪","聲":"声","聳":"耸","聵":"聩","聶":"聂","職":"职","聹":"聍","聽":"听","聾":"聋","肅":"肃","脅":"胁","脈":"脉","脛":"胫","脣":"唇","脧":"睃","脩":"修","脫":"脱","脹":"胀","腎":"肾","腡":"脶","腦":"脑","腫":"肿","腳":"脚","腸":"肠","膃":"腽","膚":"肤","膠":"胶","膩":"腻","膽":"胆","膾":"脍","膿":"脓","臉":"脸","臍":"脐","臏":"膑","臘":"腊","臚":"胪","臟":"脏","臠":"脔","臥":"卧","臨":"临","臺":"台","與":"与","興":"兴","舉":"举","舊":"旧","艙":"舱","艣":"橹","艤":"舣","艦":"舰","艫":"舻","艱":"艰","艷":"艳","艸":"艹","芐":"苄","芻":"刍","苧":"苎","茍":"苟","茲":"兹","荊":"荆","莊":"庄","莖":"茎","莢":"荚","莧":"苋","華":"华","菴":"庵","萇":"苌","萊":"莱","萬":"万","萵":"莴","葉":"叶","葒":"荭","著":"着","葦":"苇","葯":"药","葷":"荤","蒔":"莳","蒞":"莅","蒼":"苍","蓀":"荪","蓋":"盖","蓮":"莲","蓯":"苁","蓽":"荜","蔆":"菱","蔔":"卜","蔞":"蒌","蔣":"蒋","蔥":"葱","蔦":"茑","蔭":"荫","蕁":"荨","蕆":"蒇","蕎":"荞","蕓":"芸","蕕":"莸","蕘":"荛","蕢":"蒉","蕩":"荡","蕪":"芜","蕭":"萧","蕷":"蓣","薈":"荟","薊":"蓟","薌":"芗","薑":"姜","薔":"蔷","薟":"莶","薦":"荐","薧":"槁","薩":"萨","薺":"荠","藍":"蓝","藎":"荩","藝":"艺","藥":"药","藪":"薮","藶":"苈","藷":"薯","藹":"蔼","藺":"蔺","蘄":"蕲","蘆":"芦","蘇":"苏","蘊":"蕴","蘋":"苹","蘗":"蘖","蘚":"藓","蘞":"蔹","蘢":"茏","蘭":"兰","蘺":"蓠","蘿":"萝","處":"处","虛":"虚","虜":"虏","號":"号","虧":"亏","蛺":"蛱","蛻":"蜕","蜆":"蚬","蝕":"蚀","蝦":"虾","蝸":"蜗","螄":"蛳","螞":"蚂","螢":"萤","螻":"蝼","蟄":"蛰","蟈":"蝈","蟣":"虮","蟬":"蝉","蟯":"蛲","蟲":"虫","蟶":"蛏","蟻":"蚁","蠅":"蝇","蠆":"虿","蠐":"蛴","蠑":"蝾","蠔":"蚝","蠟":"蜡","蠣":"蛎","蠱":"蛊","蠶":"蚕","蠻":"蛮","衊":"蔑","術":"术","衛":"卫","衝":"冲","衹":"只","袞":"衮","裊":"袅","裏":"里","補":"补","裝":"装","裡":"里","製":"制","複":"复","褲":"裤","褳":"裢","褸":"褛","褻":"亵","襖":"袄","襝":"裣","襠":"裆","襤":"褴","襪":"袜","襬":"摆","襯":"衬","襲":"袭","覈":"核","見":"见","規":"规","覓":"觅","視":"视","覘":"觇","覡":"觋","覦":"觎","親":"亲","覬":"觊","覯":"觏","覲":"觐","覷":"觑","覺":"觉","覽":"览","覿":"觌","觀":"观","觔":"筋","觴":"觞","觶":"觯","觸":"触","訂":"订","訃":"讣","計":"计","訊":"讯","訌":"讧","討":"讨","訐":"讦","訓":"训","訕":"讪","訖":"讫","託":"托","記":"记","訛":"讹","訝":"讶","訟":"讼","訢":"欣","訣":"诀","訥":"讷","訪":"访","設":"设","許":"许","訴":"诉","訶":"诃","診":"诊","註":"注","証":"证","詁":"诂","詆":"诋","詎":"讵","詐":"诈","詒":"诒","詔":"诏","評":"评","詘":"诎","詛":"诅","詞":"词","詠":"咏","詡":"诩","詢":"询","詣":"诣","試":"试","詩":"诗","詫":"诧","詬":"诟","詭":"诡","詮":"诠","詰":"诘","話":"话","該":"该","詳":"详","詵":"诜","詼":"诙","詿":"诖","誄":"诔","誅":"诛","誆":"诓","誇":"夸","誌":"志","認":"认","誑":"诳","誒":"诶","誕":"诞","誘":"诱","誚":"诮","語":"语","誠":"诚","誡":"诫","誣":"诬","誤":"误","誥":"诰","誦":"诵","誨":"诲","說":"说","誰":"谁","課":"课","誶":"谇","誹":"诽","誼":"谊","調":"调","諂":"谄","諄":"谆","談":"谈","諉":"诿","請":"请","諍":"诤","諏":"诹","諑":"诼","諒":"谅","論":"论","諗":"谂","諛":"谀","諜":"谍","諞":"谝","諢":"诨","諤":"谔","諦":"谛","諧":"谐","諫":"谏","諭":"谕","諮":"谘","諱":"讳","諳":"谙","諶":"谌","諷":"讽","諸":"诸","諺":"谚","諼":"谖","諾":"诺","謀":"谋","謁":"谒","謂":"谓","謄":"誊","謅":"诌","謊":"谎","謎":"谜","謐":"谧","謔":"谑","謖":"谡","謗":"谤","謙":"谦","謚":"谥","講":"讲","謝":"谢","謠":"谣","謨":"谟","謫":"谪","謬":"谬","謳":"讴","謹":"谨","謾":"谩","證":"证","譎":"谲","譏":"讥","譖":"谮","識":"识","譙":"谯","譚":"谭","譜":"谱","譟":"噪","譫":"谵","譯":"译","議":"议","譴":"谴","護":"护","譽":"誉","讀":"读","變":"变","讎":"雠","讒":"谗","讓":"让","讕":"谰","讖":"谶","讚":"赞","讜":"谠","讞":"谳","豈":"岂","豎":"竖","豐":"丰","豔":"艳","豬":"猪","貍":"狸","貓":"猫","貝":"贝","貞":"贞","負":"负","財":"财","貢":"贡","貧":"贫","貨":"货","販":"贩","貪":"贪","貫":"贯","責":"责","貯":"贮","貰":"贳","貲":"赀","貳":"贰","貴":"贵","貶":"贬","買":"买","貸":"贷","貺":"贶","費":"费","貼":"贴","貽":"贻","貿":"贸","賀":"贺","賁":"贲","賂":"赂","賃":"赁","賄":"贿","賅":"赅","資":"资","賈":"贾","賊":"贼","賑":"赈","賒":"赊","賓":"宾","賕":"赇","賚":"赉","賜":"赐","賞":"赏","賠":"赔","賡":"赓","賢":"贤","賣":"卖","賤":"贱","賦":"赋","賧":"赕","質":"质","賬":"账","賭":"赌","賴":"赖","賺":"赚","賻":"赙","購":"购","賽":"赛","賾":"赜","贄":"贽","贅":"赘","贈":"赠","贊":"赞","贍":"赡","贏":"赢","贐":"赆","贓":"赃","贖":"赎","贗":"赝","贛":"赣","趕":"赶","趙":"赵","趨":"趋","趲":"趱","跡":"迹","跼":"局","踐":"践","踡":"蜷","踫":"碰","踴":"踊","蹌":"跄","蹕":"跸","蹠":"跖","蹣":"蹒","蹤":"踪","蹺":"跷","躉":"趸","躊":"踌","躋":"跻","躍":"跃","躑":"踯","躒":"跞","躓":"踬","躕":"蹰","躚":"跹","躡":"蹑","躥":"蹿","躦":"躜","躪":"躏","軀":"躯","車":"车","軋":"轧","軌":"轨","軍":"军","軒":"轩","軔":"轫","軛":"轭","軟":"软","軫":"轸","軸":"轴","軹":"轵","軺":"轺","軻":"轲","軼":"轶","軾":"轼","較":"较","輅":"辂","輇":"辁","載":"载","輊":"轾","輒":"辄","輓":"挽","輔":"辅","輕":"轻","輛":"辆","輜":"辎","輝":"辉","輞":"辋","輟":"辍","輥":"辊","輦":"辇","輩":"辈","輪":"轮","輯":"辑","輳":"辏","輸":"输","輻":"辐","輾":"辗","輿":"舆","轂":"毂","轄":"辖","轅":"辕","轆":"辘","轉":"转","轍":"辙","轎":"轿","轔":"辚","轟":"轰","轡":"辔","轢":"轹","轤":"轳","辦":"办","辭":"辞","辮":"辫","辯":"辩","農":"农","迆":"迤","迴":"回","迺":"乃","逕":"迳","這":"这","連":"连","週":"周","進":"进","遊":"游","運":"运","過":"过","達":"达","違":"违","遙":"遥","遜":"逊","遞":"递","遠":"远","適":"适","遲":"迟","遷":"迁","選":"选","遺":"遗","遼":"辽","邁":"迈","還":"还","邇":"迩","邊":"边","邏":"逻","邐":"逦","郃":"合","郟":"郏","郵":"邮","鄆":"郓","鄉":"乡","鄒":"邹","鄔":"邬","鄖":"郧","鄧":"邓","鄭":"郑","鄰":"邻","鄲":"郸","鄴":"邺","鄶":"郐","鄺":"邝","酈":"郦","醃":"腌","醜":"丑","醞":"酝","醫":"医","醬":"酱","釀":"酿","釁":"衅","釃":"酾","釅":"酽","釋":"释","釐":"厘","釓":"钆","釔":"钇","釕":"钌","釗":"钊","釘":"钉","釙":"钋","針":"针","釣":"钓","釤":"钐","釦":"扣","釧":"钏","釩":"钒","釬":"钎","釵":"钗","釷":"钍","釹":"钕","鈀":"钯","鈁":"钫","鈄":"钭","鈉":"钠","鈍":"钝","鈐":"钤","鈑":"钣","鈔":"钞","鈕":"钮","鈞":"钧","鈣":"钙","鈥":"钬","鈦":"钛","鈧":"钪","鈮":"铌","鈰":"铈","鈳":"钶","鈴":"铃","鈷":"钴","鈸":"钹","鈹":"铍","鈺":"钰","鈽":"钸","鈾":"铀","鈿":"钿","鉀":"钾","鉅":"钜","鉆":"钻","鉈":"铊","鉉":"铉","鉋":"刨","鉍":"铋","鉑":"铂","鉗":"钳","鉚":"铆","鉛":"铅","鉞":"钺","鉤":"钩","鉦":"钲","鉬":"钼","鉭":"钽","鉸":"铰","鉺":"铒","鉻":"铬","鉿":"铪","銀":"银","銃":"铳","銅":"铜","銑":"铣","銓":"铨","銖":"铢","銘":"铭","銚":"铫","銜":"衔","銠":"铑","銣":"铷","銥":"铱","銦":"铟","銨":"铵","銩":"铥","銪":"铕","銫":"铯","銬":"铐","銲":"焊","銳":"锐","銷":"销","銹":"锈","銻":"锑","銼":"锉","鋁":"铝","鋃":"锒","鋅":"锌","鋇":"钡","鋌":"铤","鋏":"铗","鋒":"锋","鋝":"锊","鋟":"锓","鋤":"锄","鋦":"锔","鋨":"锇","鋪":"铺","鋮":"铖","鋯":"锆","鋰":"锂","鋱":"铽","鋸":"锯","鋼":"钢","錁":"锞","錄":"录","錆":"锖","錈":"锩","錐":"锥","錒":"锕","錕":"锟","錘":"锤","錙":"锱","錚":"铮","錛":"锛","錟":"锬","錠":"锭","錢":"钱","錦":"锦","錨":"锚","錫":"锡","錮":"锢","錯":"错","錳":"锰","錶":"表","錸":"铼","鍆":"钔","鍇":"锴","鍊":"链","鍋":"锅","鍍":"镀","鍔":"锷","鍘":"铡","鍛":"锻","鍤":"锸","鍥":"锲","鍬":"锹","鍰":"锾","鍵":"键","鍶":"锶","鍺":"锗","鍾":"锺","鎂":"镁","鎊":"镑","鎔":"熔","鎖":"锁","鎗":"枪","鎘":"镉","鎢":"钨","鎣":"蓥","鎦":"镏","鎧":"铠","鎩":"铩","鎪":"锼","鎬":"镐","鎮":"镇","鎰":"镒","鎳":"镍","鎵":"镓","鏃":"镞","鏇":"镟","鏈":"链","鏌":"镆","鏍":"镙","鏑":"镝","鏗":"铿","鏘":"锵","鏜":"镗","鏝":"镘","鏞":"镛","鏟":"铲","鏡":"镜","鏢":"镖","鏤":"镂","鏨":"錾","鏵":"铧","鏷":"镤","鏹":"镪","鏽":"锈","鐃":"铙","鐉":"铣","鐋":"铴","鐐":"镣","鐒":"铹","鐓":"镦","鐔":"镡","鐘":"钟","鐙":"镫","鐠":"镨","鐨":"镄","鐫":"镌","鐮":"镰","鐲":"镯","鐳":"镭","鐵":"铁","鐸":"铎","鐺":"铛","鐽":"钽","鐿":"镱","鑄":"铸","鑊":"镬","鑌":"镔","鑑":"监","鑒":"鉴","鑠":"铄","鑣":"镳","鑤":"刨","鑭":"镧","鑰":"钥","鑲":"镶","鑷":"镊","鑼":"锣","鑽":"钻","鑾":"銮","鑿":"凿","長":"长","門":"门","閂":"闩","閃":"闪","閆":"闫","閉":"闭","開":"开","閌":"闶","閎":"闳","閏":"闰","閑":"闲","閒":"闲","間":"间","閔":"闵","閘":"闸","閡":"阂","閣":"阁","閤":"合","閥":"阀","閨":"闺","閩":"闽","閫":"阃","閬":"阆","閭":"闾","閱":"阅","閶":"阊","閹":"阉","閻":"阎","閼":"阏","閽":"阍","閾":"阈","閿":"阌","闃":"阒","闆":"板","闈":"闱","闊":"阔","闋":"阕","闌":"阑","闐":"阗","闔":"阖","闕":"阙","闖":"闯","關":"关","闞":"阚","闡":"阐","闢":"辟","闥":"闼","阨":"厄","阯":"址","陘":"陉","陜":"陕","陝":"陕","陣":"阵","陰":"阴","陳":"陈","陸":"陆","陽":"阳","隄":"堤","隉":"陧","隊":"队","階":"阶","隕":"陨","際":"际","隨":"随","險":"险","隱":"隐","隴":"陇","隸":"隶","隻":"只","雋":"隽","雖":"虽","雙":"双","雛":"雏","雜":"杂","雞":"鸡","離":"离","難":"难","雲":"云","電":"电","霑":"沾","霤":"溜","霧":"雾","霽":"霁","靂":"雳","靄":"霭","靈":"灵","靚":"靓","靜":"静","靦":"腼","靨":"靥","鞏":"巩","鞦":"秋","韁":"缰","韃":"鞑","韆":"千","韉":"鞯","韋":"韦","韌":"韧","韓":"韩","韙":"韪","韜":"韬","韞":"韫","韻":"韵","響":"响","頁":"页","頂":"顶","頃":"顷","項":"项","順":"顺","頇":"顸","須":"须","頊":"顼","頌":"颂","頎":"颀","頏":"颃","預":"预","頑":"顽","頒":"颁","頓":"顿","頗":"颇","領":"领","頜":"颌","頡":"颉","頤":"颐","頦":"颏","頭":"头","頰":"颊","頷":"颔","頸":"颈","頹":"颓","頻":"频","顆":"颗","題":"题","額":"额","顎":"颚","顏":"颜","顓":"颛","願":"愿","顙":"颡","顛":"颠","類":"类","顢":"颟","顥":"颢","顧":"顾","顫":"颤","顯":"显","顰":"颦","顱":"颅","顳":"颞","顴":"颧","風":"风","颮":"飑","颯":"飒","颱":"台","颳":"刮","颶":"飓","颺":"扬","颼":"飕","飄":"飘","飆":"飙","飛":"飞","飢":"饥","飩":"饨","飪":"饪","飫":"饫","飭":"饬","飯":"饭","飲":"饮","飴":"饴","飼":"饲","飽":"饱","飾":"饰","餃":"饺","餅":"饼","餉":"饷","養":"养","餌":"饵","餑":"饽","餒":"馁","餓":"饿","餘":"余","餚":"肴","餛":"馄","餞":"饯","餡":"馅","館":"馆","餳":"饧","餵":"喂","餼":"饩","餽":"馈","餾":"馏","餿":"馊","饃":"馍","饅":"馒","饈":"馐","饉":"馑","饋":"馈","饌":"馔","饑":"饥","饒":"饶","饗":"飨","饜":"餍","饞":"馋","馬":"马","馭":"驭","馮":"冯","馱":"驮","馳":"驰","馴":"驯","駁":"驳","駐":"驻","駑":"驽","駒":"驹","駔":"驵","駕":"驾","駘":"骀","駙":"驸","駛":"驶","駝":"驼","駟":"驷","駢":"骈","駭":"骇","駱":"骆","駿":"骏","騁":"骋","騅":"骓","騍":"骒","騎":"骑","騏":"骐","騖":"骛","騙":"骗","騫":"骞","騭":"骘","騮":"骝","騰":"腾","騶":"驺","騷":"骚","騸":"骟","騾":"骡","驀":"蓦","驁":"骜","驂":"骖","驃":"骠","驄":"骢","驅":"驱","驊":"骅","驍":"骁","驏":"骣","驕":"骄","驗":"验","驚":"惊","驛":"驿","驟":"骤","驢":"驴","驤":"骧","驥":"骥","驪":"骊","骯":"肮","髏":"髅","髒":"脏","體":"体","髕":"髌","髖":"髋","髮":"发","鬆":"松","鬍":"胡","鬚":"须","鬢":"鬓","鬥":"斗","鬧":"闹","鬨":"哄","鬩":"阋","鬮":"阄","鬱":"郁","魎":"魉","魘":"魇","魚":"鱼","魯":"鲁","魴":"鲂","魷":"鱿","鮐":"鲐","鮑":"鲍","鮒":"鲋","鮚":"鲒","鮞":"鲕","鮪":"鲔","鮫":"鲛","鮭":"鲑","鮮":"鲜","鯀":"鲧","鯁":"鲠","鯇":"鲩","鯉":"鲤","鯊":"鲨","鯔":"鲻","鯖":"鲭","鯛":"鲷","鯡":"鲱","鯢":"鲵","鯤":"鲲","鯧":"鲳","鯨":"鲸","鯪":"鲮","鯫":"鲰","鯰":"鲶","鯽":"鲫","鰈":"鲽","鰉":"鳇","鰍":"鳅","鰒":"鳆","鰓":"鳃","鰣":"鲥","鰥":"鳏","鰨":"鳎","鰩":"鳐","鰭":"鳍","鰱":"鲢","鰲":"鳌","鰳":"鳓","鰷":"鲦","鰹":"鲣","鰻":"鳗","鰾":"鳔","鱈":"鳕","鱉":"鳖","鱒":"鳟","鱔":"鳝","鱖":"鳜","鱗":"鳞","鱘":"鲟","鱟":"鲎","鱧":"鳢","鱭":"鲚","鱷":"鳄","鱸":"鲈","鱺":"鲡","鳥":"鸟","鳧":"凫","鳩":"鸠","鳳":"凤","鳴":"鸣","鳶":"鸢","鴆":"鸩","鴇":"鸨","鴉":"鸦","鴕":"鸵","鴛":"鸳","鴝":"鸲","鴟":"鸱","鴣":"鸪","鴦":"鸯","鴨":"鸭","鴯":"鸸","鴰":"鸹","鴻":"鸿","鴿":"鸽","鵂":"鸺","鵑":"鹃","鵒":"鹆","鵓":"鹁","鵜":"鹈","鵝":"鹅","鵠":"鹄","鵡":"鹉","鵪":"鹌","鵬":"鹏","鵯":"鹎","鵲":"鹊","鶇":"鸫","鶉":"鹑","鶘":"鹕","鶚":"鹗","鶩":"鹜","鶯":"莺","鶱":"骞","鶴":"鹤","鶻":"鹘","鶼":"鹣","鶿":"鹚","鷂":"鹞","鷓":"鹧","鷗":"鸥","鷙":"鸷","鷚":"鹨","鷥":"鸶","鷦":"鹪","鷯":"鹩","鷲":"鹫","鷳":"鹇","鷴":"鹇","鷸":"鹬","鷹":"鹰","鷺":"鹭","鸕":"鸬","鸚":"鹦","鸛":"鹳","鸝":"鹂","鸞":"鸾","鹵":"卤","鹹":"咸","鹺":"鹾","鹼":"硷","鹽":"盐","麗":"丽","麥":"麦","麩":"麸","麵":"面","麼":"麽","黃":"黄","黌":"黉","點":"点","黨":"党","黲":"黪","黴":"霉","黷":"黩","黽":"黾","黿":"鼋","鼇":"鳌","鼉":"鼍","鼕":"冬","鼴":"鼹","齊":"齐","齋":"斋","齏":"齑","齒":"齿","齔":"龀","齙":"龅","齜":"龇","齟":"龃","齠":"龆","齡":"龄","齣":"出","齦":"龈","齧":"啮","齪":"龊","齬":"龉","齲":"龋","齷":"龌","龍":"龙","龐":"庞","龔":"龚","龕":"龛","龜":"龟","龦":"?","龧":"?","龨":"?","龩":"?","龪":"?","龫":"?","龬":"?","龭":"?","龮":"?","龯":"?","龰":"?","龱":"?","龲":"?","龳":"?","龴":"?","龵":"?","龶":"?","龷":"?","龸":"?","龹":"?","龺":"?","龻":"?","龼":"?","龽":"?","龾":"?","龿":"?","鿀":"?","鿁":"?","鿂":"?","鿃":"?","鿄":"?","鿅":"?","鿆":"?","鿇":"?","鿈":"?","鿉":"?","鿊":"?","鿋":"?","鿌":"?","鿍":"?","鿎":"?","鿏":"?","鿐":"?","鿑":"?","鿒":"?","鿓":"?","鿔":"?","鿕":"?","鿖":"?","鿗":"?","鿘":"?","鿙":"?","鿚":"?","鿛":"?","鿜":"?","鿝":"?","鿞":"?","鿟":"?","鿠":"?","鿡":"?","鿢":"?","鿣":"?","鿤":"?","鿥":"?","鿦":"?","鿧":"?","鿨":"?","鿩":"?","鿪":"?","鿫":"?","鿬":"?","鿭":"?","鿮":"?","鿯":"?","鿰":"?","鿱":"?","鿲":"?","鿳":"?","鿴":"?","鿵":"?","鿶":"?","鿷":"?","鿸":"?","鿹":"?","鿺":"?","鿻":"?","鿼":"?","鿽":"?","鿾":"?","鿿":"?"};
function simplifyPlaceName(name){
  return [...name].map(char=>simplifiedPlaceChars[char]||char).join('');
}
let placeRequest, placeTimer;
let placeMode=false;
const searchInput=$('global-search-input');
placeButton.setAttribute('aria-pressed','false');
function schedulePlaceSuggestions(){
  clearTimeout(placeTimer);
  placeRequest?.abort();
  if(!placeMode)return;
  $('global-search-results').replaceChildren();
  if(Array.from(searchInput.value.trim()).length<2){
    $('global-search-count').textContent='輸入至少兩個字以顯示地名建議';
    return;
  }
  placeTimer=setTimeout(requestPlaceSuggestions,650);
}
$('global-search-input').addEventListener('input',()=>placeRequest?.abort());
searchDialog.addEventListener('close',()=>{clearTimeout(placeTimer);placeRequest?.abort();});
searchInput.addEventListener('input',event=>{if(!event.isComposing)schedulePlaceSuggestions();else if(placeMode)$('global-search-results').replaceChildren();});
searchInput.addEventListener('compositionend',schedulePlaceSuggestions);
placeButton.onclick=()=>{
  placeMode=!placeMode;
  placeButton.setAttribute('aria-pressed',String(placeMode));
  placeButton.textContent=placeMode?'地名模式已開啟':'搜尋地名';
  searchInput.focus();
  schedulePlaceSuggestions();
  if(!placeMode)runGlobalSearch();
};
async function requestPlaceSuggestions(){
  const query=$('global-search-input').value.trim();
  if(!query){$('global-search-count').textContent='請先輸入地名';return;}
  if(offlineBundle||!navigator.onLine){$('global-search-count').textContent='地名搜尋需連線';return;}
  placeRequest?.abort();
  const controller=new AbortController();
  placeRequest=controller;
  const timeout=setTimeout(()=>controller.abort('timeout'),10000);
  const count=$('global-search-count'),root=$('global-search-results');
  root.replaceChildren();count.textContent='正在搜尋地名…';
  try{
    const endpoint=new URL('https://photon.komoot.io/api/');
    const {lat,lng}=map.getCenter();
    const normalized=query.normalize('NFKC').trim();
    const prefix=/^(?:中國大陸|中国大陆|大陸|大陆)[\s、，,:：-]*/u;
    const mainland=prefix.test(normalized);
    const place=normalized.replace(prefix,'').trim();
    if(!place){count.textContent='請在地區名稱後輸入要找的地名';return;}
    const simplified=simplifyPlaceName(place);
    const xiagong=/^下宫(?:镇|乡)?$/u.test(simplified);
    const searchTerms=xiagong?['下宫镇',simplified]:mainland?[simplified,place]:[place,simplified];
    let features=[];
    for(const term of new Set(searchTerms)){
      endpoint.search=new URLSearchParams({q:term,limit:'10',lat:String(lat),lon:String(lng)});
      if(mainland)endpoint.searchParams.set('countrycode','CN');
      const response=await fetch(endpoint,{signal:controller.signal});
      if(!response.ok)throw Error();
      const data=await response.json();
      features=Array.isArray(data.features)?data.features:[];
      if(mainland)features=features.filter(feature=>feature.properties?.countrycode?.toUpperCase()==='CN');
      if(features.some(feature=>feature.geometry?.type==='Point'&&feature.properties?.name))break;
    }
    if(controller.signal.aborted||!searchDialog.open)return;
    const seenPlaces=new Set();for(const feature of features){
      const [lon,lat]=feature.geometry?.coordinates||[];
      const p=feature.properties||{};
      if(feature.geometry?.type!=='Point'||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||!p.name)continue;
      const row=document.createElement('button');
      row.className='ux-result';
      const label=document.createElement('b'),detail=document.createElement('small');
      label.textContent=xiagong&&p.name==='下宫镇'?'下宮鎮':p.name;
      const key=p.name+lat.toFixed(3)+','+lon.toFixed(3);if(seenPlaces.has(key))continue;seenPlaces.add(key);
      detail.textContent=[...new Set([p.district,p.city,p.state,p.country,p.osm_value].filter(Boolean)),pair([lat,lon]),formatDistance(distance([map.getCenter().lat,map.getCenter().lng],[lat,lon]))].join(' · ');
      row.append(label,detail);
      row.onclick=()=>locateSearchResult({kind:'地名',name:label.textContent,points:[[lat,lon]]});
      root.append(row);
    }
    count.textContent=root.childElementCount?'找到 '+root.childElementCount+' 個地名，點選可在地圖上標示':'圖資未找到符合的地名。可加上縣市、改用舊名，或關閉地名模式後貼上經緯度定位。';
    if(query.normalize('NFKC')==='小祚'){
      const suggestion=document.createElement('button');
      suggestion.type='button';
      suggestion.className='ux-result';
      suggestion.textContent='可能想找：小岞鎮（福建泉州惠安）';
      suggestion.onclick=()=>{
        $('global-search-input').value='小岞镇';
        requestPlaceSuggestions();
      };
      root.prepend(suggestion);
    }
  }catch{
    if(!controller.signal.aborted||controller.signal.reason==='timeout')count.textContent='地名服務暫時無法使用，請稍後重試';
  }finally{clearTimeout(timeout);if(placeRequest===controller)placeRequest=null;}
};

const operationGuide=document.createElement('details');operationGuide.id='operation-guide';operationGuide.className='operation-guide';operationGuide.open=state.settings.operationHintsOpen!==false;operationGuide.innerHTML='<summary id="operation-current"></summary><p id="operation-next"></p><button id="operation-pan">回到平移／選取</button>';map.getContainer().parentElement.append(operationGuide);operationGuide.addEventListener('toggle',()=>{state.settings.operationHintsOpen=operationGuide.open;save();scheduleLabelLayout()});$('operation-pan').onclick=()=>setTool('pan');
function useDrawingBar(){return matchMedia('(max-width:720px),(max-height:500px) and (pointer:coarse)').matches}
function updateOperationGuide(){$('operation-pan').hidden=tool==='pan';if(!$('operation-current'))return;const names={pan:'平移／選取',point:'新增標記',line:journeyDraft?'航線規劃':'繪製線段',polygon:'繪製區域',free:'自由繪圖',erase:'橡皮擦',tape:'鐵捲尺',compass:'圓規'};let next={pan:'拖曳地圖平移。長按物件顯示移動／旋轉／縮放控制。點一下標記查看資料，雙擊標記進入修訂及對應圖層位置；雙擊地圖可輸入區域座標。',point:'點選地圖放置標記；新物件會加入目前編輯圖層。',line:'點選頂點；至少兩點後按上方 ✓ 完成，Esc 取消。',polygon:'點選至少三個頂點，再按上方 ✓ 完成區域，Esc 取消。',free:'按住並拖動繪圖，放開儲存；可沿尺規邊緣畫線。',erase:'點選自己的標記清除；上方復原可還原刪除。',tape:tapeStart?'起點已選：請選第二點，完成後在線上顯示距離。':'請先選第一點，再選第二點建立測距線。',compass:compassState()?.visible?'圓心點一下可解鎖／鎖定。雙擊按住筆端拖動畫弧；直接放開則標點。收起圓規後可連點兩次弧線進入修訂。':'請點選圓心並輸入半徑。'}[tool]||'';if(['line','polygon'].includes(tool))next='已選 '+draftPoints.length+' 點。'+(useDrawingBar()?'點選頂點，按下方 ✓ 完成或 × 取消。':next);$('operation-current').textContent='目前：'+(names[tool]||tool);$('operation-next').textContent=next}
map.on('click',()=>setTimeout(updateOperationGuide,260));map.on('mouseup',updateOperationGuide);updateOperationGuide();

const labelControls=document.createElement('fieldset');labelControls.innerHTML='<legend>標籤避讓與優先順序</legend><label><input id="label-avoidance" type="checkbox"> 自動避讓名稱</label><label>優先顯示<select id="label-priority"><option value="user">使用者標繪</option><option value="waypoint">航點</option><option value="route">航路</option><option value="airport">機場</option></select></label><label><input id="label-hide-overflow" type="checkbox"> 隱藏擠不下的低優先標籤</label><p>密度只調整自動名稱的顯示數量；完整模式允許名稱重疊。原始座標與手動位置保留，區域名稱維持在區域左下角內。</p><p id="label-layout-status" role="status"></p>';$('settings-panel').querySelector('.section-body').append(labelControls);$('label-avoidance').checked=state.settings.labelAvoidance!==false;$('label-priority').value=state.settings.labelPriority||'user';$('label-hide-overflow').checked=false;$('label-hide-overflow').closest('label').hidden=true;for(const id of ['label-avoidance','label-priority','label-hide-overflow'])$(id).onchange=()=>{delete state.settings.labelAutoPositions;state.settings.labelAvoidance=$('label-avoidance').checked;state.settings.labelPriority=$('label-priority').value;state.settings.labelHideOverflow=false;save();scheduleLabelLayout()};
const labelLeaders=document.createElementNS('http://www.w3.org/2000/svg','svg');labelLeaders.classList.add('label-leader-overlay');labelLeaders.setAttribute('aria-hidden','true');map.getContainer().append(labelLeaders);if(window.ResizeObserver)new ResizeObserver(()=>scheduleLabelLayout()).observe(map.getContainer().parentElement.querySelector('.bottom'));
const fontLabel=document.createElement('label');fontLabel.textContent='名稱／座標標籤字體（px）';const fontInput=document.createElement('input');fontInput.id='label-font-size';fontInput.type='number';fontInput.min='8';fontInput.max='24';fontInput.step='1';fontInput.value=state.settings.labelFontSize||10;fontLabel.append(fontInput);labelControls.append(fontLabel);const zoomLabel=document.createElement('label');zoomLabel.innerHTML='<input id="label-zoom-scaling" type="checkbox"> 標籤隨地圖縮放';zoomLabel.title='縮小地圖時，名稱、經緯度與距離標籤一併縮小；放大恢復設定字體';labelControls.append(zoomLabel);$('label-zoom-scaling').checked=state.settings.labelZoomScaling!==false;$('label-zoom-scaling').onchange=()=>{state.settings.labelZoomScaling=$('label-zoom-scaling').checked;applyLabelFont();repositionAreaNames();scheduleLabelLayout();save();if(pdfPreview)invalidatePrint()};map.on('zoomend',applyLabelFont);function applyLabelFont(){const value=labelDisplaySize(state.settings.labelFontSize,map.getZoom(),state.settings.labelZoomScaling!==false)+'px';if(document.documentElement.style.getPropertyValue('--map-label-font-size')!==value)document.documentElement.style.setProperty('--map-label-font-size',value)}fontInput.onchange=()=>{const n=Number(fontInput.value);if(!Number.isInteger(n)||n<8||n>24){fontInput.value=state.settings.labelFontSize||10;toast('標籤字體請輸入 8–24 px 的整數');return}state.settings.labelFontSize=n;save();applyLabelFont();scheduleLabelLayout();if(pdfPreview)invalidatePrint()};fontInput.oninput=()=>{const n=Number(fontInput.value);if(Number.isInteger(n)&&n>=8&&n<=24)fontInput.onchange()};applyLabelFont();
let labelLayoutTimer=null,labelPositionSaveFrame=0;function queueLabelPositionSave(){if(labelPositionSaveFrame)return;labelPositionSaveFrame=requestAnimationFrame(()=>{labelPositionSaveFrame=0;save()})}
function scheduleLabelLayout(){clearTimeout(labelLayoutTimer);labelLayoutTimer=setTimeout(layoutMapLabels,140)}
function labelCategory(label){if(label.options.mpsCategory)return label.options.mpsCategory;const source=label._source||label,at=label.getLatLng();let category=draw.hasLayer(source)||draw.hasLayer(label)?'user':fixes.hasLayer(source)?'waypoint':routeLines.hasLayer(source)?'route':airportGroup.hasLayer(source)?'airport':referenceGroup.hasLayer(source)||referenceGroup.hasLayer(label)?'reference':'user';if(label.options.mpsDistancePoints||label.getElement()?.dataset.distanceDrag)category='distance';return category}
function layoutMapLabels(){
 if(map._animatingZoom)return;deduplicateMapLabels(map);labelLeaders.replaceChildren();const labels=[],elements=new Map(),bounds=map.getContainer().getBoundingClientRect(),enabled=state.settings.labelAvoidance!==false;let id=0;
 map.eachLayer(label=>{if(!(label instanceof L.Tooltip)||!label.options.permanent||label.options.className?.includes('cursor-readout'))return;const el=label.getElement(),at=label.getLatLng();if(!el||!at||el.dataset.mpsDuplicate==='true'||compassGroup.hasLayer(label._source||label)||draft.hasLayer(label._source||label))return;const key=label.options.mpsLabelKey||label.options.mpsStableKey||el.textContent.trim()+'@'+at.lat.toFixed(7)+','+at.lng.toFixed(7),manual=state.settings.labelPositions?.[key],automatic=label.areaPoints?null:state.settings.labelAutoPositions?.[key],base=label.options.mpsBaseOffset||[label.options.offset?.x||0,label.options.offset?.y||0],value=stableLabelOffset(base,manual,automatic,enabled),initial=L.point(value.x,value.y);label.options.mpsLabelKey=key;label.options.offset=initial;label.options.mpsAutoOffset=manual?null:enabled&&automatic?[automatic.x,automatic.y]:null;label.update();el.style.visibility='';let r=el.getBoundingClientRect();const origin=constrainNameOffset(label,map,initial,r,bounds),sx=origin.x-initial.x,sy=origin.y-initial.y;if(sx||sy){label.options.offset=origin;label.update();r={left:r.left+sx,right:r.right+sx,top:r.top+sy,bottom:r.bottom+sy,width:r.width,height:r.height};label.options.mpsAutoOffset=[sx,sy]}if(!r.width||r.right<bounds.left||r.left>bounds.right||r.bottom<bounds.top||r.top>bounds.bottom){if(enabled&&!manual&&!automatic&&rememberLabelOffset(state.settings,key,initial,base))queueLabelPositionSave();return}let category=labelCategory(label);label.options.mpsCategory=category;el.dataset.mpsCategory=category;el.classList.add('mps-label-'+category);if(!label.options.className?.includes('mps-label-'+category))label.options.className=((label.options.className||'')+' mps-label-'+category).trim();if(manual)category='manual';const object=getObject()?.object;if(object&&(objectPaths.get(selected)===label._source||(draw.hasLayer(label._source||label)&&object.points.some(p=>Math.abs(p[0]-at.lat)<1e-7&&Math.abs(p[1]-at.lng)<1e-7))))category='selected';const n=id++,anchor=map.latLngToContainerPoint(at),limited=constrainedName(label);elements.set(n,{label,el,base,manual,at,origin,rect:r,key});labels.push({id:n,x:r.left-bounds.left,y:r.top-bounds.top,w:r.width,h:r.height,priority:labelRank(category,state.settings.labelPriority),fixed:!!label.areaPoints||!!automatic||category==='manual'||category==='distance'||category==='selected',anchor:limited?{x:anchor.x,y:anchor.y}:null,maxGapPx:undefined})});
 if(!enabled){renderLabelConnections(map);$('label-layout-status').textContent='已關閉自動避讓；標籤可自由移動';return}const guide=operationGuide.getBoundingClientRect(),obstacles=[];if(guide.width)obstacles.push({x:guide.left-bounds.left,y:guide.top-bounds.top,w:guide.width,h:guide.height});const placed=placeLabelBoxes(labels,{x:Math.min(62,bounds.width/4),y:24,w:Math.max(1,bounds.width-Math.min(62,bounds.width/4)-8),h:Math.max(1,bounds.height-58)},obstacles,false);let moved=0,hidden=0;
 for(const p of placed){const{label,el,base,manual,at,origin,rect,key}=elements.get(p.id);el.style.visibility=p.hidden?'hidden':'';if(p.hidden){hidden++;continue}const proposed=L.point(origin.x+p.dx,origin.y+p.dy),predicted={left:rect.left+p.dx,right:rect.right+p.dx,top:rect.top+p.dy,bottom:rect.bottom+p.dy,width:rect.width,height:rect.height},offset=constrainNameOffset(label,map,proposed,predicted,bounds);label.options.offset=offset;label.options.mpsAutoOffset=[offset.x-base[0]-(manual?.x||0),offset.y-base[1]-(manual?.y||0)];if(!manual&&rememberLabelOffset(state.settings,key,offset,base))queueLabelPositionSave();label.update();const dx=offset.x-origin.x,dy=offset.y-origin.y;if(dx||dy){const start=map.latLngToContainerPoint(at),box={left:rect.left+dx-bounds.left,right:rect.right+dx-bounds.left,top:rect.top+dy-bounds.top,bottom:rect.bottom+dy-bounds.top},line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('x1',start.x);line.setAttribute('y1',start.y);line.setAttribute('x2',Math.max(box.left,Math.min(box.right,start.x)));line.setAttribute('y2',Math.max(box.top,Math.min(box.bottom,start.y)));labelLeaders.append(line);moved++}}
 renderLabelConnections(map);$('label-layout-status').textContent='標籤無移動距離限制；已避讓 '+moved+' 個標籤'+(hidden?'；暫隱 '+hidden+' 個':'');
}

scheduleLabelLayoutWhenReady=scheduleLabelLayout;
map.on('layeradd moveend zoomend resize',scheduleLabelLayout);map.getContainer().addEventListener('pointerup',scheduleLabelLayout);scheduleLabelLayout();

let backupHistory=null;try{backupHistory=await openBackupHistory(bundleNamespace)}catch(e){console.warn('Backup history unavailable',e)}
const backupButton=$('save-project');backupButton.title='備份與還原';backupButton.setAttribute('aria-label','備份與還原');
const backupDialog=document.createElement('dialog');backupDialog.id='backup-center';backupDialog.innerHTML='<div class="ux-dialog-heading"><h2>備份與還原</h2><button id="backup-center-close">關閉</button></div><p id="backup-last-time" role="status"></p><label>備份名稱<input id="backup-version-name" placeholder="可填工作名稱或備註"></label><div class="row"><button id="backup-create-download" class="primary">建立備份並下載 JSON</button><button id="backup-create-local">建立本機版本</button><button id="backup-restore-file">從 JSON 還原</button></div><p>備份包含所有圖層、參考圖層勾選、航路／航點選項、群組、位置、點大小與完整設定。下載 JSON 可帶到其他裝置；還原前自動建立保護版本。</p><p id="backup-center-status" role="status"></p><h3>版本清單</h3><div id="backup-version-list"></div><details id="backup-legacy"><summary>命名專案</summary><div id="backup-legacy-content"></div></details>';document.body.append(backupDialog);
$('backup-legacy-content').append(projectName,storeProject,$('project-library'));const backupEntry=document.createElement('button');backupEntry.textContent='開啟備份與還原';backupEntry.onclick=()=>backupButton.click();$('files-panel').querySelector('.section-body').append(backupEntry);for(const id of ['project-download','project-open','save-project'])$(id).onclick=()=>backupButton.click();
const backupReceipt=document.createElement('section');
backupReceipt.hidden=true;
$('backup-center-status').after(backupReceipt);
let backupReceiptUrl='';
function clearBackupReceipt(){
 if(backupReceiptUrl)URL.revokeObjectURL(backupReceiptUrl);
 backupReceiptUrl='';
 backupReceipt.replaceChildren();
 backupReceipt.hidden=true;
}
backupDialog.addEventListener('close',clearBackupReceipt);
function showBackupReceipt(file,url){
 clearBackupReceipt();
 backupReceiptUrl=url;
 const details=document.createElement('p');
 details.textContent='備份完成 '+backupDate(Date.now())+' · '+file.name;
 const open=document.createElement('a');
 open.href=url;open.target='_blank';open.rel='noopener';open.textContent='開啟備份檔';
 backupReceipt.append(details,open);
 if(navigator.canShare?.({files:[file]})){
  const share=document.createElement('button');
  share.type='button';share.textContent='分享備份檔';
  share.onclick=async()=>{
   try{await navigator.share({files:[file]});}
   catch(error){if(error.name!=='AbortError')$('backup-center-status').textContent='分享失敗，可開啟備份檔後另存。';}
  };
  backupReceipt.append(' ',share);
 }
 backupReceipt.hidden=false;
}
async function createBackupVersion(reason='手動備份',downloadFile=false,{markProject=true}={}){if(!backupHistory)throw Error('此瀏覽器無法開啟版本儲存空間，請改用匯出 JSON');const now=new Date().toISOString(),data=captureCompleteProject();data.savedAt=now;reportActiveProgress(30,'儲存完整設定');const record={id:uid(),name:reason==='手動備份'?($('backup-version-name').value.trim()||reason):reason,reason,createdAt:now,state:data};await backupHistory.put(record);reportActiveProgress(85,'完成備份版本');if(markProject){state.settings.lastBackupAt=now;save()}if(downloadFile)download(JSON.stringify(data,null,2),'MPS-backup-'+now.replace(/[:.]/g,'-')+'.json','application/json',showBackupReceipt);return record}
function backupDate(value){return new Date(value).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false})}
function previewBackupRecord(record){
 const preview=document.createElement('dialog');
 preview.innerHTML='<form method="dialog"><h2>預覽備份</h2><p></p><ul class="backup-preview-layers"></ul><div class="row"><button value="cancel" autofocus>取消</button><button value="restore">還原此版本</button></div></form>';
 preview.querySelector('p').textContent=record.name+' · '+backupDate(record.createdAt);
 const list=preview.querySelector('ul');
 for(const layer of record.state.layers){const item=document.createElement('li');item.textContent=layer.name+' · '+layer.objects.length+' 個物件';list.append(item);}
 return new Promise(resolve=>{
  preview.addEventListener('close',()=>{resolve(preview.returnValue==='restore');preview.remove();},{once:true});
  document.body.append(preview);preview.showModal();
 });
}
async function renderBackupVersions(){const root=$('backup-version-list');root.replaceChildren();if(lastProjectSave){const saved=document.createElement('p');saved.textContent='最近成功保存工作區 '+backupDate(lastProjectSave);root.append(saved);}if(!backupHistory){$('backup-center-status').textContent='版本儲存空間無法使用；仍可下載 JSON。';$('backup-last-time').textContent='無可讀取的版本記錄';return}const versions=await backupHistory.list();$('backup-last-time').textContent=versions.length?'最後備份：'+backupDate(versions[0].createdAt)+'（台北時間）':'尚未建立備份';if(!versions.length){const p=document.createElement('p');p.textContent='尚無版本。建立第一份備份後會顯示於此。';root.append(p)}for(const record of versions){const row=document.createElement('div');row.className='backup-version';const title=document.createElement('b'),detail=document.createElement('small'),actions=document.createElement('div');title.textContent=record.name;detail.textContent=backupDate(record.createdAt)+' · '+record.reason+' · '+record.state.layers.length+' 圖層';actions.className='row';for(const[action,handler]of [['預覽後還原',async()=>{if(!await previewBackupRecord(record))return;const validated=validateProject(clone(record.state));await createBackupVersion('還原前自動保護');snapshot();state=validated;selected=null;$('editor-panel').hidden=true;setTool('pan');sanitizePreferences();refreshUI();restoreLayout();restoreCompleteProject();save();await renderBackupVersions();$('backup-center-status').textContent='已還原 '+record.name+'；還原前狀態已保留。';toast('已還原版本，可復原')}],['下載 JSON',()=>download(JSON.stringify(record.state,null,2),'MPS-backup-'+record.createdAt.replace(/[:.]/g,'-')+'.json','application/json')],['刪除版本',async()=>{await backupHistory.remove(record.id);await renderBackupVersions();$('backup-center-status').textContent='已刪除此版本；目前地圖未更動。'}]]){const b=document.createElement('button');b.textContent=action;b.onclick=async()=>{try{await handler()}catch(e){$('backup-center-status').textContent=e.message}};actions.append(b)}row.append(title,detail,actions);root.append(row)}}
backupButton.onclick=async()=>{backupDialog.showModal();$('backup-center-status').textContent='';await renderBackupVersions();renderLibrary()};$('backup-center-close').onclick=()=>backupDialog.close();for(const[id,downloadFile]of [['backup-create-download',true],['backup-create-local',false]])$(id).onclick=async()=>{const b=$(id);b.disabled=true;try{if(!backupHistory&&downloadFile){download(JSON.stringify({...captureCompleteProject(),savedAt:new Date().toISOString()},null,2),'MPS-backup.json','application/json',showBackupReceipt);$('backup-center-status').textContent='已送出 JSON 下載；未建立本機版本。'}else{await createBackupVersion('手動備份',downloadFile);await renderBackupVersions();$('backup-center-status').textContent=downloadFile?'備份版本已建立，並送出 JSON 下載。':'本機備份版本已建立。'}}catch(e){$('backup-center-status').textContent='備份未完成：'+e.message}finally{b.disabled=false}};$('backup-restore-file').onclick=()=>$('project-file').click();
$('project-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>20*1024*1024)throw Error('專案檔超過 20 MB');const incoming=validateProject(JSON.parse(await file.text()));if(backupHistory)await createBackupVersion('匯入前自動保護');else download(JSON.stringify(state,null,2),'MPS-before-restore.json','application/json');snapshot();state=incoming;selected=null;$('editor-panel').hidden=true;setTool('pan');sanitizePreferences();refreshUI();restoreLayout();restoreCompleteProject();save();await renderBackupVersions();$('backup-center-status').textContent='已開啟專案；匯入前狀態已保留。'}catch(error){$('backup-center-status').textContent='還原未完成：'+error.message}finally{e.target.value=''}};

const builtinPrintTemplates=[{id:'a4-million',name:'A4 橫向 · 1:1,000,000',paper:'a4',orientation:'landscape',ratio:1000000,margins:{kind:'narrow'},footer:true,calibration:true},{id:'a3-million',name:'A3 橫向 · 1:1,000,000',paper:'a3',orientation:'landscape',ratio:1000000,margins:{kind:'narrow'},footer:true,calibration:true},{id:'a4-detail',name:'A4 直向 · 1:500,000',paper:'a4',orientation:'portrait',ratio:500000,margins:{kind:'narrow'},footer:false,calibration:true}];
const printTemplateUI=document.createElement('fieldset');printTemplateUI.innerHTML='<legend>常用版型</legend><label>選擇版型<select id="print-template-list"></select></label><div class="row"><button id="print-template-apply">套用版型</button><button id="print-template-delete">刪除自訂版型</button></div><label>自訂版型名稱<input id="print-template-name" placeholder="例如 A3 任務圖"></label><button id="print-template-save">儲存目前設定為版型</button><p id="print-template-status" role="status"></p>';printDialog.querySelector('h2').after(printTemplateUI);const printCalibrationLabel=document.createElement('label');printCalibrationLabel.className='print-footer-option';printCalibrationLabel.innerHTML='<input id="print-calibration" type="checkbox"> 顯示 50 mm 紙上檢查線與對應地圖距離';$('print-footer').closest('label').after(printCalibrationLabel);$('print-calibration').checked=state.settings.printCalibration!==false;
function currentPrintTemplate(){return{paper:$('print-paper').value,orientation:$('print-orientation').value,ratio:Number($('print-ratio').value),margins:{kind:$('print-margins').value,...paperMargins()},footer:$('print-footer').checked,calibration:$('print-calibration').checked}}
function invalidatePrint(){clearLivePrint();pdfPreview=null;$('print-download').disabled=true;$('print-status').textContent='設定已變更，請重新產生預覽。'}
function storePrintPreferences(){state.settings.printPreferences=currentPrintTemplate();state.settings.printCalibration=$('print-calibration').checked;save();invalidatePrint()}
function applyPrintTemplate(raw){const p=readPrintTemplate(raw);$('print-paper').value=p.paper;$('print-orientation').value=p.orientation;$('print-ratio').value=p.ratio;$('print-margins').value=p.margins?.kind||'narrow';for(const side of ['top','right','bottom','left'])$('margin-'+side).value=p.margins?.[side]??12.7;$('print-footer').checked=p.footer!==false;$('print-calibration').checked=p.calibration!==false;custom.hidden=$('print-margins').value!=='custom';state.settings.printMargins={kind:$('print-margins').value,...paperMargins()};state.settings.printFooter=$('print-footer').checked;storePrintPreferences()}
function renderPrintTemplates(){const select=$('print-template-list');select.replaceChildren();for(const p of [...builtinPrintTemplates,...(state.settings.printTemplates||[])]){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;select.append(o)}}
$('print-template-apply').onclick=()=>{try{const t=[...builtinPrintTemplates,...(state.settings.printTemplates||[])].find(t=>t.id===$('print-template-list').value);if(t){applyPrintTemplate(t);$('print-template-status').textContent='已套用 '+t.name}}catch(e){$('print-template-status').textContent=e.message}};$('print-template-save').onclick=()=>{try{const name=$('print-template-name').value.trim();if(!name)throw Error('請填寫版型名稱');const template=readPrintTemplate({...currentPrintTemplate(),id:uid(),name});state.settings.printTemplates||=[];const old=state.settings.printTemplates.findIndex(p=>p.name===name);if(old>=0)state.settings.printTemplates[old]=template;else state.settings.printTemplates.push(template);save();renderPrintTemplates();$('print-template-list').value=template.id;$('print-template-status').textContent='已儲存版型；會隨專案備份保留。'}catch(e){$('print-template-status').textContent=e.message}};$('print-template-delete').onclick=()=>{const id=$('print-template-list').value;if(builtinPrintTemplates.some(p=>p.id===id))return $('print-template-status').textContent='內建版型不能刪除';state.settings.printTemplates=(state.settings.printTemplates||[]).filter(p=>p.id!==id);save();renderPrintTemplates();$('print-template-status').textContent='已刪除自訂版型'};for(const id of ['print-paper','print-orientation','print-ratio','print-calibration'])$(id).addEventListener('change',storePrintPreferences);renderPrintTemplates();if(state.settings.printPreferences){try{applyPrintTemplate(state.settings.printPreferences)}catch{}}
function printCalibrationMarkup(p,width){const pixelsPerMm=width/p.mw,d=calibrationDistance(p.ratio,factor(state.settings.unit)),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('print-calibration');svg.setAttribute('viewBox','0 0 55 13');svg.setAttribute('aria-label','50 mm 紙上比例尺檢查線');svg.style.cssText='position:absolute;right:'+5*pixelsPerMm+'px;bottom:'+4*pixelsPerMm+'px;width:'+55*pixelsPerMm+'px;height:'+13*pixelsPerMm+'px;z-index:860;pointer-events:none';const text=(d.toFixed(precision(state.settings.unit,3))+' '+state.settings.unit.toUpperCase()+' | 1:'+p.ratio).replace(/&/g,'&amp;');svg.innerHTML='<rect width="55" height="13" fill="#fff" fill-opacity=".95"/><text x="2" y="4" font-size="2.2" fill="#111">50 mm · Print at 100%</text><path d="M2 7H52M2 5.5V8.5M12 6V8M22 6V8M32 6V8M42 6V8M52 5.5V8.5" stroke="#111" stroke-width=".25"/><text x="2" y="11.5" font-size="2.2" fill="#111">'+text+'</text>';return svg}
function addPrintCalibration(root,p,width){if(p.calibrationEnabled)root.append(printCalibrationMarkup(p,width))}
function drawPdfCalibration(doc,p){if(!p.calibrationEnabled)return;const x=p.x+p.mw-60,y=p.y+p.mh-17;doc.setFillColor(258,258,258);doc.rect(x,y,55,13,'F');doc.setDrawColor(0,0,0);doc.setTextColor(0,0,0);doc.setLineWidth(.25);doc.line(x+2,y+7,x+52,y+7);for(let i=0;i<=5;i++)doc.line(x+2+i*10,y+(i===0||i===5?5.5:6),x+2+i*10,y+(i===0||i===5?8.5:8));doc.setFontSize(6.2);doc.text('50 mm | Print at 100%',x+2,y+4);doc.text(calibrationDistance(p.ratio,factor(p.calibrationUnit)).toFixed(p.calibrationPrecision)+' '+p.calibrationUnit.toUpperCase()+' | 1:'+p.ratio,x+2,y+11.5)}
restoreLayout();

const refreshBeforeUx=refreshUI;refreshUI=function(){refreshBeforeUx();$('label-avoidance').checked=state.settings.labelAvoidance!==false;$('label-priority').value=state.settings.labelPriority||'user';$('label-hide-overflow').checked=state.settings.labelHideOverflow===true;operationGuide.open=state.settings.operationHintsOpen!==false;fontInput.value=state.settings.labelFontSize||10;$('label-zoom-scaling').checked=state.settings.labelZoomScaling!==false;applyLabelFont();renderPrintTemplates();updateOperationGuide();scheduleLabelLayout()};

for(const id of ['print-paper','print-orientation','print-ratio','print-footer','print-margins','margin-top','margin-right','margin-bottom','margin-left','print-calibration']){const input=$(id);input.removeEventListener('change',storePrintPreferences);input.onchange=()=>{const hadPreview=!!pdfPreview;try{custom.hidden=$('print-margins').value!=='custom';state.settings.printMargins={kind:$('print-margins').value,...paperMargins()};state.settings.printFooter=$('print-footer').checked;storePrintPreferences();if(hadPreview&&!['print-paper','print-orientation','print-ratio'].includes(id))$('print-preview').click()}catch(e){$('print-status').textContent=e.message;invalidatePrint()}}}

$('project-download').parentElement.hidden=true;$('backup-legacy-content').append($('project-new').parentElement);

const cursorHud=document.createElement('div');cursorHud.id='cursor-floating-hud';cursorHud.className='cursor-floating-hud';cursorHud.hidden=true;cursorHud.innerHTML='<span data-cursor-longitude></span><span data-cursor-latitude></span><span data-cursor-height></span>';document.body.append(cursorHud);queueCursorPaint();map.on('moveend resize',queueCursorPaint);
const workspacePreferences=document.createElement('fieldset');workspacePreferences.innerHTML='<legend>工作空間</legend><label>寬度<select id="workspace-width"><option value="230">較窄 · 230 px</option><option value="260">適中 · 260 px</option><option value="300">寬 · 300 px</option><option value="330">加寬 · 330 px</option></select></label><label><input id="workspace-compact" type="checkbox"> 精簡顯示（隱藏輔助說明）</label>';$('settings-panel').querySelector('.section-body').append(workspacePreferences);function applyWorkspacePreferences(){const w=Number(state.settings.workspaceWidth)||230;document.documentElement.style.setProperty('--workspace-width',([230,260,300,330].includes(w)?w:230)+'px');document.body.classList.toggle('workspace-compact',state.settings.workspaceCompact!==false);$('workspace-width').value=String(w);$('workspace-compact').checked=state.settings.workspaceCompact!==false;map.invalidateSize({pan:false})}$('workspace-width').onchange=()=>{state.settings.workspaceWidth=Number($('workspace-width').value);save();applyWorkspacePreferences()};$('workspace-compact').onchange=()=>{state.settings.workspaceCompact=$('workspace-compact').checked;save();applyWorkspacePreferences()};applyWorkspacePreferences();
map.on('popupclose',()=>{if(!$('editor-panel').open||$('editor-panel').hidden)inspected=null});
const segmentMarkPanel=document.createElement('fieldset');segmentMarkPanel.id='segment-mark-panel';segmentMarkPanel.hidden=true;segmentMarkPanel.innerHTML='<legend>線段記號</legend><label><input id="segment-marks-enabled" type="checkbox"> 顯示等距記號</label><label>每隔多少 <span id="segment-mark-unit"></span><input id="segment-mark-spacing" type="number" min="0.000001" step="any"></label><label>在線段上做幾個記號<input id="segment-mark-count" type="number" step="1"></label><p>正值：東北端 → 西南端；負值：西南端 → 東北端。</p><p id="segment-mark-capacity" role="status"></p><button id="segment-mark-apply">套用記號</button><p id="segment-mark-feedback" role="status"></p>';detailPointRoot.before(segmentMarkPanel);
function updateSegmentMarkCapacity(){const object=getObject()?.object;if(object?.type!=='line')return;try{const plan=intervalPlan(object.points,Number($('segment-mark-spacing').value)*factor(state.settings.unit),0);$('segment-mark-count').max=String(Math.min(1000,plan.maximum));$('segment-mark-count').min=String(-Math.min(1000,plan.maximum));$('segment-mark-capacity').textContent='此線段最多可做 '+plan.maximum+' 個記號；做最多後剩 '+formatDistance(plan.remainder)+(plan.maximum>1000?'。為保持順暢，單線最多顯示 1000 個，請增加間隔。':'');$('segment-mark-apply').disabled=false}catch(e){$('segment-mark-capacity').textContent=e.message;$('segment-mark-apply').disabled=true}}
const detailBeforeMarks=loadDetailPoints;loadDetailPoints=function(object){detailBeforeMarks(object);segmentMarkPanel.hidden=object.type!=='line';if(object.type!=='line')return;const config=object.intervalMarks||{};$('segment-marks-enabled').checked=config.enabled===true;$('segment-mark-unit').textContent=state.settings.unit.toUpperCase();$('segment-mark-spacing').value=(config.spacingM||factor(state.settings.unit))/factor(state.settings.unit);const plan=intervalPlan(object.points,config.spacingM||factor(state.settings.unit),0);$('segment-mark-count').value=config.count??Math.min(1000,plan.maximum);$('segment-mark-feedback').textContent='';updateSegmentMarkCapacity()};$('segment-mark-spacing').oninput=updateSegmentMarkCapacity;$('segment-mark-apply').onclick=()=>{const object=getObject()?.object;if(object?.type!=='line')return;try{const spacingM=Number($('segment-mark-spacing').value)*factor(state.settings.unit),count=Number($('segment-mark-count').value),plan=intervalPlan(object.points,spacingM,count);if(Math.abs(count)>plan.maximum)throw Error('記號數量超過此線段可容納的 '+plan.maximum+' 個');if(Math.abs(count)>1000)throw Error('單線最多顯示 1000 個記號，請增加間隔或減少數量');snapshot();object.intervalMarks={...object.intervalMarks,enabled:$('segment-marks-enabled').checked,spacingM,count};save();renderSegmentMarks();$('segment-mark-feedback').textContent='已儲存 '+(object.intervalMarks.enabled?Math.abs(count):0)+' 個記號；剩餘 '+formatDistance(Math.max(0,plan.total-Math.abs(count)*spacingM))}catch(e){$('segment-mark-feedback').textContent=e.message}};
function renderSegmentMarks(){segmentMarkGroup.clearLayers();for(const layer of state.layers){if(!layer.visible)continue;for(const object of layer.objects){if(object.visible===false||object.type!=='line'||!object.intervalMarks?.enabled)continue;try{const plan=intervalPlan(object.points,object.intervalMarks.spacingM,object.intervalMarks.count);for(const mark of plan.marks){const a=object.points[mark.segmentIndex],b=object.points[mark.segmentIndex+1],at=destination(a,bearing(a,b),mark.offsetM,(a[2]||0)+((b[2]||0)-(a[2]||0))*mark.offsetM/Math.max(.01,distance(a,b))),point=map.latLngToContainerPoint(at),pa=map.latLngToContainerPoint(a),pb=map.latLngToContainerPoint(b),dx=pb.x-pa.x,dy=pb.y-pa.y,n=Math.hypot(dx,dy)||1,x=-dy/n*5*(object.intervalMarks.scale??1),y=dx/n*5*(object.intervalMarks.scale??1);L.polyline([map.containerPointToLatLng([point.x-x,point.y-y]),map.containerPointToLatLng([point.x+x,point.y+y])],{pane:'userPointPane',color:layer.color||object.color,opacity:layer.opacity??1,weight:2,interactive:false,className:'segment-interval-mark'}).addTo(segmentMarkGroup)}}catch{}}}}
const objectsBeforeMarks=renderObjects;renderObjects=function(){objectsBeforeMarks();renderSegmentMarks()};renderSegmentMarks();const refreshBeforeInteractions=refreshUI;refreshUI=function(){refreshBeforeInteractions();applyWorkspacePreferences();queueCursorPaint();renderSegmentMarks()};

const grant={tools:extraTools};
function endExtension(){const previous=extensionSession;if(previous?.createdIds?.has(selected)){$('editor-panel').open=false;selected=null;handles.clearLayers()}if(previous?.openedHints)operationGuide.open=previous.previousHintsOpen;extensionSession?.runtime?.stop();extensionSession?.button?.classList.remove('active');extensionSession=null;if(extensionPick){extensionPick.reject(Error('已取消選點'));extensionPick=null}if(extensionDialog){extensionDialog.close();extensionDialog.remove();extensionDialog=null}updateOperationGuide()}
function extensionInput(options={}){if(!options||typeof options!=='object'||!Array.isArray(options.fields)||options.fields.length>10)throw Error('工具輸入欄位不正確');return new Promise(resolve=>{const dialog=document.createElement('dialog'),form=document.createElement('form'),title=document.createElement('h2'),controls=new Map();extensionDialog=dialog;title.textContent=String(options.title||'工具輸入').slice(0,100);form.append(title);for(const field of options.fields){if(!/^[\w-]{1,40}$/.test(field.id)||controls.has(field.id)||!['number','text','color','select'].includes(field.type))throw Error('工具欄位格式無效');const label=document.createElement('label');label.textContent=String(field.label||field.id).slice(0,100);const input=document.createElement(field.type==='select'?'select':'input');if(field.type==='select'){for(const option of (field.options||[]).slice(0,30)){const o=document.createElement('option');o.value=String(option.value??option);o.textContent=String(option.label??option);input.append(o)}}else{input.type=field.type;if(field.type==='number'){input.step=String(field.step||'any');if(Number.isFinite(field.min))input.min=String(field.min);if(Number.isFinite(field.max))input.max=String(field.max)}}input.value=String(field.value??'');input.required=field.required!==false;label.append(input);form.append(label);controls.set(field.id,{input,type:field.type})}const actions=document.createElement('div');actions.className='row';const apply=document.createElement('button'),cancel=document.createElement('button');apply.textContent='套用';cancel.textContent='取消';cancel.type='button';actions.append(apply,cancel);form.append(actions);dialog.append(form);document.body.append(dialog);const finish=value=>{dialog.close();dialog.remove();if(extensionDialog===dialog)extensionDialog=null;resolve(value)};form.onsubmit=e=>{e.preventDefault();const values={};for(const[id,{input,type}]of controls)values[id]=type==='number'?Number(input.value):input.value;finish(values)};cancel.onclick=()=>finish(null);dialog.addEventListener('cancel',e=>{e.preventDefault();finish(null)});dialog.showModal()})}
function validExtensionPoints(points,min=1){if(!Array.isArray(points)||points.length<min||points.length>20000||points.some(p=>!Array.isArray(p)||p.length<2||p.length>3||p.some(v=>!Number.isFinite(v))||Math.abs(p[0])>90||Math.abs(p[1])>180))throw Error('工具座標資料無效');return points.map(p=>[p[0],p[1],p[2]||0])}
async function extensionCall(method,args){if(!featuresUnlocked&&!offlineBundle)throw Error('請先輸入使用者代號');if(!extensionSession)throw Error('工具已停止');if(method==='getContext')return{center:[map.getCenter().lat,standardLongitude(map.getCenter().lng)],zoom:map.getZoom(),unit:state.settings.unit,format:state.settings.format,metresPerUnit:factor(state.settings.unit),activeLayer:{id:activeLayer().id,name:activeLayer().name},selected:getObject()?clone(getObject().object):null,visiblePoints:visibleSnapPoints().slice(0,10000).map(p=>({name:p.name,position:[...p.position]}))};if(method==='notify'){toast(String(args[0]||'').slice(0,300));return true}if(method==='pickPoint'){operationHintTool=null;if(!extensionSession.openedHints){extensionSession.previousHintsOpen=operationGuide.open;extensionSession.openedHints=true;operationGuide.open=true}if(extensionPick)throw Error('已有進行中的選點');return new Promise((resolve,reject)=>{extensionPick={resolve,reject,prompt:String(args[0]||'請在地圖上選點').slice(0,200)};updateOperationGuide()})}if(method==='input')return extensionInput(args[0]);if(method==='fitBounds'){const points=validExtensionPoints(args[0]);map.fitBounds(L.latLngBounds(points),{maxZoom:12,padding:[50,50]});return true}if(method==='updateObject'){const input=args[0],found=getObject(input?.id);if(!found||!extensionSession.createdIds?.has(input.id))throw Error('只能更新此次工具建立的物件');applyExtensionPresentation(found.object,input);save();renderObjects();renderLayers();return{id:found.object.id}}if(method==='addObject'){const input=args[0];if(!input||!['point','line','polygon'].includes(input.type))throw Error('工具物件類型無效');const points=validExtensionPoints(input.points,input.type==='polygon'?3:input.type==='line'?2:1),color=/^#[\da-f]{6}$/i.test(input.color)?input.color:state.settings.color;if(input.type==='point'&&points.length!==1)throw Error('點物件只能有一個座標');const object=addObject(input.type,points,String(input.name||extensionSession.tool.name).slice(0,200),String(input.description||'').slice(0,5000));object.color=color;object.extensionToolId=extensionSession.tool.id;applyExtensionPresentation(object,input);extensionSession.createdIds||=new Set();extensionSession.createdIds.add(object.id);save();renderObjects();renderLayers();return{id:object.id,name:object.name}}throw Error('不支援的工具接口')}
for(const tool of grant.tools){const button=document.createElement('button');button.id='licensed-tool-'+tool.id;button.className='icon-button licensed-tool';button.title=tool.name+'（額外工具）';button.setAttribute('aria-label',tool.name+'（授權擴充）');const icon=sanitizeToolIcon(tool.iconSvg);if(icon)button.append(icon);else button.textContent=[...(tool.iconText||'◇')].slice(0,2).join('');button.onclick=()=>{endExtension();setTool('pan');button.classList.add('active');const session={tool,button,runtime:null};extensionSession=session;session.runtime=startLicensedTool(tool,{onCall:extensionCall,onDone:()=>{if(extensionSession===session)endExtension()},onError:message=>{if(extensionSession===session){toast('擴充工具：'+message);endExtension()}}});updateOperationGuide()};document.querySelector('.toolbar').append(button)}
const guideBeforeExtensions=updateOperationGuide;updateOperationGuide=function(){guideBeforeExtensions();if(extensionSession){$('operation-current').textContent='目前：'+extensionSession.tool.name;$('operation-next').textContent=extensionPick?.prompt||'擴充工具執行中；按 Esc 可停止。'}};
// Give each newly selected tool five seconds of guidance; interaction keeps it open.
let operationHintTimer=0,operationHintTool=null;
function keepOperationHint(){clearTimeout(operationHintTimer);operationHintTimer=setTimeout(()=>{operationHintTimer=0;operationGuide.hidden=true;operationGuide.open=false;scheduleLabelLayout()},5000)}
operationGuide.addEventListener('pointerdown',keepOperationHint);
operationGuide.addEventListener('keydown',keepOperationHint);
const guideBeforeAutoClose=updateOperationGuide;
updateOperationGuide=function(){guideBeforeAutoClose();const key=(extensionSession?'extension:'+extensionSession.tool.name:tool)+'|'+$('operation-next').textContent;if(key===operationHintTool)return;operationHintTool=key;if(state.settings.muteGuide){operationGuide.hidden=true;return}operationGuide.hidden=false;operationGuide.open=true;keepOperationHint()};
updateOperationGuide();
map.getContainer().addEventListener('click',event=>{if(!extensionPick||event.target.closest('button,a,input,select'))return;event.stopImmediatePropagation();event.preventDefault();const at=map.mouseEventToContainerPoint(event),near=visibleSnapPoints().map(p=>({...p,pixel:map.latLngToContainerPoint(p.position)})).filter(p=>p.pixel.distanceTo(at)<22).sort((a,b)=>a.pixel.distanceTo(at)-b.pixel.distanceTo(at))[0],ll=map.containerPointToLatLng(at),pick=extensionPick;extensionPick=null;pick.resolve(near?.position||[ll.lat,standardLongitude(ll.lng),0]);updateOperationGuide()},true);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&extensionSession){endExtension();toast('已停止擴充工具')}});if(grant.expiresAt)setInterval(()=>{if(Date.now()>=Date.parse(grant.expiresAt)){endExtension();document.body.classList.add('mps-locked');location.reload()}},30000);restoreLayout();

let segmentEditorUnit=state.settings.unit;const detailBeforeUnitSync=loadDetailPoints;loadDetailPoints=function(object){detailBeforeUnitSync(object);segmentEditorUnit=state.settings.unit};$('unit').addEventListener('change',()=>{const object=getObject()?.object;if(object?.type==='line'&&!segmentMarkPanel.hidden){const m=Number($('segment-mark-spacing').value)*factor(segmentEditorUnit);$('segment-mark-spacing').value=m/factor(state.settings.unit);$('segment-mark-unit').textContent=state.settings.unit.toUpperCase();if(object.tapeMeasure){distanceInput.value=Number(distanceInput.value)*factor(segmentEditorUnit)/factor(state.settings.unit);distanceUnit.textContent=state.settings.unit.toUpperCase()}updateSegmentMarkCapacity()}segmentEditorUnit=state.settings.unit});printButton.onclick=()=>{invalidatePrint();printDialog.showModal()};

const detailBeforeContextUi=loadDetailPoints;loadDetailPoints=function(object){detailBeforeContextUi(object);for(const id of ['point-kind','point-from','point-before']){const input=$(id),label=document.querySelector('label[for="'+id+'"]');input.hidden=object.type!=='point';if(label)label.hidden=object.type!=='point';if(input.closest('label'))input.closest('label').hidden=object.type!=='point'}$('link-point').hidden=object.type!=='point'};

function constrainedName(label){const el=label.getElement?.(),classes=label.options?.className||'',text=el?.textContent||'';return !!el&&!/cursor-readout/.test(classes)&&label.options?.mpsCategory!=='distance'&&!el.dataset.distanceDrag}
function nameRadiusPixels(){return Infinity}
function constrainNameOffset(label,ownerMap,offset,rect=null,rootRect=null){if(!label.options?.mpsAreaCorner||!label.options?.className?.includes('area-name-label'))return offset;const el=label.getElement();if(!el)return offset;const corner=label.options.mpsAreaCorner,anchor=ownerMap.latLngToContainerPoint(corner),center={x:anchor.x+offset.x,y:anchor.y+offset.y},points=label.options.mpsAreaPoints||label.areaPoints;if(points?.length){const config={points,corner,offset,width:el.offsetWidth,height:el.offsetHeight,angle:label.options.mpsHeading||0,project:p=>ownerMap.latLngToContainerPoint(p),unproject:p=>ownerMap.containerPointToLatLng(p),distance};return L.point(memoAreaOffset(label,ownerMap,{...config,compute:()=>areaInteriorOffset(config)}))}return L.point(limitAreaOffset({offset,center,anchor,corner,unproject:p=>ownerMap.containerPointToLatLng(p),distance}))}

function prepareNameConstraints(ownerMap,root){const bounds=ownerMap.getContainer().getBoundingClientRect();ownerMap.eachLayer(label=>{if(!(label instanceof L.Tooltip)||!label.options.permanent||!constrainedName(label))return;const el=label.getElement(),at=label.getLatLng();if(!el||!at)return;const old=L.point(label.options.offset||[0,0]),offset=constrainNameOffset(label,ownerMap,old,el.getBoundingClientRect(),bounds);label.options.offset=offset;label.update();const base=label.options.mpsBaseOffset||[0,0],manual=state.settings.labelPositions?.[label.options.mpsLabelKey]||{x:0,y:0};label.options.mpsAutoOffset=[offset.x-base[0]-manual.x,offset.y-base[1]-manual.y];const anchor=ownerMap.latLngToContainerPoint(at);el.dataset.mpsAnchorX=anchor.x;el.dataset.mpsAnchorY=anchor.y;el.dataset.mpsMaxGap=nameRadiusPixels(label,ownerMap)})}
map.on('tooltipopen',event=>{const label=event.tooltip;if(label&&!label.options.permanent&&constrainedName(label)){label.options.offset=constrainNameOffset(label,map,L.point(label.options.offset||[0,0]));label.update()}});

// Complete project snapshots include the view and workspace presentation as well as every setting.
function captureCompleteProject(){const data=clone(state);data.settings.workspacePresentation={collapsed:document.body.classList.contains('collapsed'),openPanels:[...$('workspace').querySelectorAll(':scope>details[id][open]')].map(n=>n.id),openDetails:[...$('workspace').querySelectorAll('details')].filter(n=>n.open).map(n=>workspaceDetailKey(n)),scrollTop:$('workspace').scrollTop};if(typeof references!=='undefined'&&references.length)data.settings.referenceVisibility=Object.fromEntries(references.map(ref=>[ref.id,state.settings.referenceVisibility?.[ref.id]!==false]));data.settings.mapView={center:[map.getCenter().lat,standardLongitude(map.getCenter().lng)],zoom:map.getZoom()};return data}
function focusRestoredLayers(project){
 const visible=layer=>layer.visible&&(layer.opacity??1)>0&&layer.objects.some(object=>object.visible!==false&&(object.opacity??1)>0);
 const preferred=project.layers.find(layer=>layer.id===project.activeLayerId&&visible(layer))||project.layers.find(visible);
 if(!preferred||!userSpatialIndex||!usableMapSize(map.getSize()))return false;
 const onScreen=userSpatialIndex.query(spatialBounds(map),0).some(({layer,object})=>(layer.opacity??1)>0&&(object.opacity??1)>0);
 if(onScreen)return false;
 const bounds=L.latLngBounds([]);
 for(const object of preferred.objects)if(object.visible!==false&&(object.opacity??1)>0)for(const point of object.points)bounds.extend(point);
 if(!bounds.isValid())return false;
 map.fitBounds(bounds,{animate:false,maxZoom:10,padding:[36,36]});
 return true;
}
function restoreCompleteProject(){if(state.settings.printPreferences){try{applyPrintTemplate(state.settings.printPreferences)}catch{}}$('print-grid').checked=state.settings.printGrid===true;const prefs=state.settings.workspacePresentation,view=state.settings.mapView;applyTheme();if(prefs){document.body.classList.toggle('collapsed',!!prefs.collapsed);$('workspace-toggle').setAttribute('aria-expanded',String(!prefs.collapsed));for(const panel of $('workspace').querySelectorAll(':scope>details[id]'))panel.open=prefs.openPanels?.includes(panel.id)||false;if(Array.isArray(prefs.openDetails)){const opened=new Set(prefs.openDetails);for(const detail of $('workspace').querySelectorAll('details'))detail.open=opened.has(workspaceDetailKey(detail))}requestAnimationFrame(()=>{$('workspace').scrollTop=prefs.scrollTop||0;map.invalidateSize()})}if(view?.center?.length===2&&view.center.every(Number.isFinite)&&Number.isFinite(view.zoom))map.setView(view.center,view.zoom,{animate:false})}

// Progress represents completed stages or counted items, never a time-based invented percentage.
const processTasks=new Map();let processSequence=0;
const processHud=document.createElement('div');processHud.className='process-progress';processHud.hidden=true;processHud.setAttribute('role','status');processHud.innerHTML='<span></span><strong></strong><progress max="100" value="0"></progress>';document.body.append(processHud);
function showProcess(){const task=[...processTasks.values()].findLast(t=>Date.now()-t.started>=2000);processHud.hidden=!task;if(task){processHud.querySelector('span').textContent=task.label;processHud.querySelector('strong').textContent=Math.floor(task.percent)+'%';processHud.querySelector('progress').value=task.percent}}
async function processing(label,action){const id=++processSequence,task={label,percent:0,started:Date.now()};processTasks.set(id,task);const timer=setTimeout(showProcess,2000),report=(p,text)=>{task.percent=Math.max(task.percent,Math.min(100,p));if(text)task.label=text;showProcess()};try{return await action(report)}catch(error){
 if(/匯出|PDF|圖卡|列印預覽/.test(label)){
 const host=document.querySelector('dialog[open]')||document.body;
 const retry=document.createElement('div');retry.className='export-retry';retry.setAttribute('role','alert');
 document.querySelector('.export-retry')?.remove();retry.textContent=label+' · '+error.message;
 const again=document.createElement('button'),close=document.createElement('button');
 again.textContent='重試';close.textContent='關閉';close.onclick=()=>retry.remove();
 again.onclick=()=>{retry.remove();processing(label,action).catch(e=>toast(e.message))};
 retry.append(again,close);host.prepend(retry);
 }throw error
 }finally{clearTimeout(timer);processTasks.delete(id);showProcess()}}
function reportActiveProgress(percent,label){const task=[...processTasks.values()].at(-1);if(task){task.percent=Math.max(task.percent,Math.min(100,percent));if(label)task.label=label;showProcess()}}

// Long-press dragging captures the pointer immediately, preventing the map from stealing a touch.
// Print is a two-step workflow: move the map, then lock its extent and position labels manually.
let printRangeLocked=false;
const lockPrintButton=document.createElement('button');lockPrintButton.id='print-lock-range';lockPrintButton.textContent='鎖定範圍';lockPrintButton.disabled=true;lockPrintButton.setAttribute('aria-pressed','false');$('print-download').before(lockPrintButton);
const gridPrintLabel=document.createElement('label');gridPrintLabel.className='print-footer-option';gridPrintLabel.innerHTML='<input id="print-grid" type="checkbox"> 網格（緯度 5 分 × 經度 5 分）';$('print-footer').closest('label').after(gridPrintLabel);$('print-grid').checked=state.settings.printGrid===true;$('print-grid').onchange=()=>{state.settings.printGrid=$('print-grid').checked;save()};
function resetPrintLock(){printRangeLocked=false;lockPrintButton.setAttribute('aria-pressed','false');lockPrintButton.classList.remove('active');lockPrintButton.textContent='鎖定範圍';$('print-download').disabled=true}
function printReferenceScale(root,p,width){root.querySelector('.print-reference-scale')?.remove();if(p.calibrationEnabled)return;const desired=p.ratio*.03/factor(state.settings.unit),power=10**Math.floor(Math.log10(desired)),nice=([5,2,1].find(n=>n*power<=desired)||1)*power,metres=nice*factor(state.settings.unit),bar=document.createElement('div');bar.className='print-reference-scale';bar.style.width=(metres/(p.ratio*p.mw/1000/width))+'px';bar.textContent=nice+' '+state.settings.unit.toUpperCase();bar.dataset.ratio='1:'+p.ratio;root.append(bar)}
mountPrintPreview=function(){if(!pdfPreview)return;const p=pdfPreview,center=printViewCenter||map.getCenter();clearLivePrint();printViewCenter=center;printReferenceLat=center.lat;resetPrintLock();lockPrintButton.disabled=false;
 const root=document.createElement('div');root.id='print-interactive';root.setAttribute('aria-label','列印預覽：平移確認後鎖定範圍');root.style.cssText='position:relative;width:100%;margin-top:12px;overflow:hidden';$('print-image').before(root);$('print-image').hidden=true;const canvasRoot=document.createElement('div');canvasRoot.style.cssText='height:100%;width:100%;background:'+getComputedStyle(map.getContainer()).backgroundColor;root.append(canvasRoot);const width=root.clientWidth;root.style.width=width+'px';root.style.maxWidth='none';root.style.height=width*p.mh/p.mw+'px';root.style.setProperty('--print-label-font',printFontPixels(width,p.mw)+'px');
 const degPerPixel=p.ratio*p.mw/1000/width/(60*1852),cos=Math.cos(rad(center.lat)),projection={project:ll=>L.point(ll.lng*cos,-ll.lat),unproject:pt=>L.latLng(-pt.y,pt.x/cos),bounds:L.bounds([-180*cos,-90],[180*cos,90])},crs=L.extend({},L.CRS.Simple,{projection,transformation:new L.Transformation(1,0,1,0),scale:()=>1/degPerPixel,zoom:()=>0,infinite:true});const pm=L.map(canvasRoot,{crs,preferCanvas:true,zoomControl:false,attributionControl:false,scrollWheelZoom:false,doubleClickZoom:false,touchZoom:false,boxZoom:false,keyboard:false,zoomSnap:0}).setView(center,0);preservePrintCoordinates(pm);livePrintMap=pm;livePrintRoot=root;
 pm.on('layeradd',e=>attachMoveLabel(e.layer,pm));pm.on('moveend',()=>renderLabelConnections(pm));for(const[name,z]of [['basePane',200],['referencePane',300],['routePane',350],['userPane',450],['userPointPane',470],['referencePointPane',480]]){pm.createPane(name);pm.getPane(name).style.zIndex=z}addPrintRivers(pm);
 for(const group of [land,referenceGroup,routeLines,fixes,airportGroup])clonePrintLayer(group,L.layerGroup().addTo(pm));pm.eachLayer(l=>attachMoveLabel(l,pm));
 const axes=document.createElement('div');axes.className='print-axes';root.append(axes);addPrintCalibration(root,p,width);printReferenceScale(root,p,width);const credit=sourceFooter.cloneNode(true);credit.style.cssText='position:absolute;left:8px;top:5px;right:8px;z-index:850;pointer-events:none;background:transparent';root.append(credit);
 const gridLayer=L.layerGroup().addTo(pm);function redraw(){axes.replaceChildren();gridLayer.clearLayers();printAxisTicks(axes,pm);const b=pm.getBounds(),size=pm.getSize(),sy=axisStep(b.getNorth()-b.getSouth(),Math.max(2,Math.floor(size.y/65))),sx=axisStep(b.getEast()-b.getWest(),Math.max(2,Math.floor(size.x/110)));
  if($('print-grid').checked){const step=5/60;for(let lat=Math.max(-90,Math.ceil(b.getSouth()/step)*step);lat<=Math.min(90,b.getNorth());lat+=step)L.polyline([[lat,b.getWest()],[lat,b.getEast()]],{weight:.6,color:state.settings.theme==='bright'?'#34515d':'#c1dadb',opacity:.5,interactive:false}).addTo(gridLayer);for(let lng=Math.ceil(b.getWest()/step)*step;lng<=b.getEast();lng+=step)L.polyline([[b.getSouth(),lng],[b.getNorth(),lng]],{weight:.6,color:state.settings.theme==='bright'?'#34515d':'#c1dadb',opacity:.5,interactive:false}).addTo(gridLayer)}
  for(let lat=Math.ceil(b.getSouth()/sy)*sy;lat<=b.getNorth();lat+=sy){const y=pm.latLngToContainerPoint([lat,center.lng]).y;if(y<16||y>size.y-20)continue;const span=document.createElement('span');span.textContent=axisFormat(lat,true,sy);span.style.cssText='position:absolute;left:18px;top:'+(y-6)+'px';axes.append(span)}printLongitudeLabels(axes,pm,center,sx)
 }
 redraw();const schedulePrintAxes=frameTask(redraw);pm.on('move',schedulePrintAxes);pm.on('moveend',()=>{schedulePrintAxes.flush();printViewCenter=pm.getCenter()});pm.on('unload',()=>schedulePrintAxes.cancel());$('print-grid').onchange=()=>{state.settings.printGrid=$('print-grid').checked;save();redraw()};
};
lockPrintButton.onclick=()=>{if(!livePrintMap)return;printRangeLocked=!printRangeLocked;lockPrintButton.setAttribute('aria-pressed',String(printRangeLocked));lockPrintButton.classList.toggle('active',printRangeLocked);lockPrintButton.textContent=printRangeLocked?'解除範圍鎖定':'鎖定範圍';livePrintRoot.classList.toggle('print-range-locked',printRangeLocked);livePrintMap.dragging[printRangeLocked?'disable':'enable']();$('print-download').disabled=!printRangeLocked;$('print-status').textContent=printRangeLocked?'範圍已鎖定。長按標籤，再拖動十字箭頭調整位置；完成後下載。':'可平移調整範圍；確認後再鎖定。'};
$('print-preview').onclick=()=>processing('建立列印預覽',async report=>{resetPrintLock();lockPrintButton.disabled=true;state.settings.printPreferences=currentPrintTemplate();save();const ratio=Number($('print-ratio').value);if(!(ratio>=100&&ratio<=100000000))throw Error('比例尺須介於 1:100 與 1:100,000,000');$('print-preview').disabled=true;try{report(10,'載入 PDF 元件');await Promise.all([loadPrintScript('vendor/html2canvas.min.js','html2canvas'),loadPrintScript('vendor/jspdf.umd.min.js','jspdf')]);report(45,'設定紙張比例尺');const sizes={a4:[210,297],a3:[297,420],letter:[215.9,279.4]},paper=sizes[$('print-paper').value],[pw,ph]=$('print-orientation').value==='landscape'?[paper[1],paper[0]]:paper,layout=paperLayout(pw,ph,$('print-footer').checked);if($('print-calibration').checked&&layout.mw<60)throw Error('檢查線需要至少 60 mm 圖面寬度');pdfPreview={...layout,pw,ph,ratio,footerVisible:$('print-footer').checked,calibrationEnabled:$('print-calibration').checked,calibrationUnit:state.settings.unit,calibrationPrecision:precision(state.settings.unit,3)};report(65,'沿用目前地圖標籤排列');state.settings.printLabelPositions={};state.settings.printLabelRotations={...state.settings.labelRotations};state.settings.printDistancePositions={};mountPrintPreview();requestAnimationFrame(()=>livePrintRoot?.scrollIntoView({block:"nearest"}));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));report(100);$('print-status').textContent='請平移地圖，再點「確認範圍」調整標籤。1:'+ratio.toLocaleString()+'；列印使用 100%。'}finally{$('print-preview').disabled=false}}).catch(e=>$('print-status').textContent=e.message);
$('print-download').onclick=()=>processing('準備 PDF',async report=>{if(!pdfPreview||!printRangeLocked||!livePrintRoot)throw Error('請先鎖定範圍');$('print-download').disabled=true;try{report(10,'擷取使用者確認的版面');const p=pdfPreview;await new Promise(r=>requestAnimationFrame(r));const canvas=await html2canvas(livePrintRoot,{scale:Math.max(2,1800/livePrintRoot.clientWidth),useCORS:true,backgroundColor:getComputedStyle(map.getContainer()).backgroundColor,onclone:doc=>{doc.querySelector('.print-calibration')?.remove();doc.querySelector('.print-range-locked')?.classList.remove('print-range-locked')}});report(80,'生成 PDF');const doc=new jspdf.jsPDF({orientation:p.pw>p.ph?'landscape':'portrait',unit:'mm',format:[p.pw,p.ph]});doc.addImage(canvas.toDataURL('image/png'),'PNG',p.x,p.y,p.mw,p.mh);drawPdfCalibration(doc,p);if(p.footerVisible){doc.setFontSize(9);doc.text('MPS | 1:'+p.ratio+' | Latitude 1 deg = 60 NM | '+new Date().toISOString(),p.x,p.y+p.mh+6)}report(95,'下載 PDF');download(doc.output('blob'),pdfTimeName(),'application/pdf');report(100)}finally{$('print-download').disabled=!printRangeLocked}}).catch(e=>$('print-status').textContent=e.message);
const invalidateBeforeLock=invalidatePrint;invalidatePrint=function(){resetPrintLock();lockPrintButton.disabled=true;invalidateBeforeLock()};

// Count-based ZIP progress and asynchronous file/backup operations use the same delayed indicator.
for(const[id,event]of [['package-create','onclick'],['kml-file','onchange'],['project-file','onchange'],['backup-create-download','onclick'],['backup-create-local','onclick'],['save-project','onclick'],['terrain-download','onclick']]){const el=$(id),previous=el?.[event];if(previous)el[event]=function(...args){return processing(id.includes('backup')||id==='save-project'?'備份與還原':id==='package-create'?'打包離線網站':'載入檔案',()=>previous.apply(this,args))}}
new MutationObserver(()=>{const text=$('package-status')?.textContent||'';let m;if(m=text.match(/收集網站檔案 (\d+) \/ (\d+)/))reportActiveProgress(Number(m[1])/Number(m[2])*55,'收集網站檔案');else if(m=text.match(/收集離線高度 (\d+) \/ (\d+)/))reportActiveProgress(55+Number(m[1])/Number(m[2])*15,'收集離線高度');else if(m=text.match(/壓縮中 (\d+)%/))reportActiveProgress(70+Number(m[1])*.3,'壓縮離線網站')}).observe($('package-status'),{childList:true,characterData:true,subtree:true});



function makeLocateButton(item){const button=document.createElement('button');button.type='button';button.textContent='定位';button.className='locate-toggle';button.dataset.locateKey=item.key;button.setAttribute('aria-pressed',String(locatedTarget?.key===item.key));button.onclick=e=>{e.stopPropagation();toggleLocate(item)};return button}
function syncLocationButtons(){$('zoom-layer').dataset.locateKey='layer:'+activeLayer().id;$('zoom-layer').classList.add('locate-toggle');for(const button of document.querySelectorAll('[data-locate-key]')){const active=locatedTarget?.key===button.dataset.locateKey;button.setAttribute('aria-pressed',String(active));button.title=active?'取消定位':'定位並標示';button.classList.toggle('active',active)}}
function revealWorkspaceItem(key){if(key.startsWith('airport:')){const facility=airportData.find(item=>item.id===key.slice(8));if(facility)facilityLists.get(facilityKey(facility))?.(facility.id)}if(key.startsWith('object:')){const found=getObject(key.slice(7));if(found){const index=found.layer.objects.indexOf(found.object);if(index>=0&&Math.floor(index/50)!==Math.floor(((workspaceObjectLimits.get(found.layer.id)||50)-1)/50)){workspaceObjectLimits.set(found.layer.id,index+1);renderLayers()}const row=[...$('layer-list').querySelectorAll('.layer-entry')].find(row=>row.dataset.layerId===found.layer.id);row?.querySelector(':scope > details')?.loadWorkspaceObjects?.()}}const row=[...document.querySelectorAll('[data-workspace-key]')].find(n=>n.dataset.workspaceKey===key);if(!row)return;document.body.classList.remove('collapsed');$('workspace-toggle').setAttribute('aria-expanded','true');for(let n=row;n&&n!==$('workspace');n=n.parentElement){if(n.tagName==='DETAILS')n.open=true;n.hidden=false}for(const old of document.querySelectorAll('.workspace-location'))old.classList.remove('workspace-location');row.classList.add('workspace-location');requestAnimationFrame(()=>{loadVisibleTables(row);row.scrollIntoView({block:'nearest',behavior:'smooth'});map.invalidateSize()})}
function toggleLocate(item){setTool('pan');searchHighlights.clearLayers();if(locatedTarget?.key===item.key){locatedTarget=null;syncLocationButtons();for(const row of document.querySelectorAll('.workspace-location'))row.classList.remove('workspace-location');return}if(!item.points?.length)return toast('此物件沒有可定位座標');locatedTarget=item;syncLocationButtons();const color=state.settings.theme==='bright'?'#b65208':'#ffd27c';if(item.points.length===1){map.setView(item.points[0],Math.max(9,map.getZoom()));L.circleMarker(item.points[0],{radius:14,weight:3,color,fillOpacity:0,bubblingMouseEvents:false}).addTo(searchHighlights).on('click',()=>revealWorkspaceItem(item.key))}else{map.fitBounds(item.key?.startsWith('object:')||item.key?.startsWith('route:')?pointsNearWorld(item.points,map.getCenter().lng):item.points,{padding:[45,45],maxZoom:11});for(const g of item.geometries||[{type:'line',points:item.points}]){const shape=g.type==='point'?L.circleMarker(g.points[0],{radius:14,color,fillOpacity:0,weight:3}):L.polyline(g.type==='polygon'?[...g.points,g.points[0]]:g.points,{weight:8,color,opacity:.65,dashArray:'7 5',bubblingMouseEvents:false});shape.addTo(searchHighlights).on('click',()=>revealWorkspaceItem(item.key))}}revealWorkspaceItem(item.key)}

function printAxisTicks(axes,pm){const bounds=pm.getBounds(),size=pm.getSize(),color=state.settings.theme==='bright'?'#163341':'#e5f2f3';for(const lat of [true,false]){const lo=lat?bounds.getSouth():bounds.getWest(),hi=lat?bounds.getNorth():bounds.getEast(),step=axisStep(hi-lo,Math.max(1,Math.floor((lat?size.y:size.x)/3)));let count=0;for(let value=Math.ceil(lo/step)*step;value<=hi&&count++<4000;value+=step){const point=pm.latLngToContainerPoint(lat?[value,pm.getCenter().lng]:[pm.getCenter().lat,value]),position=lat?point.y:point.x;if(position<2||position>(lat?size.y-24:size.x-2))continue;const tick=document.createElement('span'),kind=axisTickClass(Math.round(value*3600),step),length=kind.includes('degree')?15:kind.includes('five-minute')?9:4,width=kind.includes('degree')?2:1;tick.className='axis-tick print-axis-mark '+(lat?'lat-tick':'lng-tick')+kind;tick.dataset.axis=lat?'latitude':'longitude';tick.style.cssText='position:absolute;display:block;border:0;padding:0;margin:0;background:'+color+';width:'+(lat?length:width)+'px;height:'+(lat?width:length)+'px;'+(lat?'left:0;top:'+position+'px':'top:auto;bottom:0;left:'+position+'px');axes.append(tick)}}}



function applyExtensionPresentation(object,input){for(const key of ['visible','showCoordinates','measureDistance','tapeMeasure'])if(typeof input[key]==='boolean')object[key]=input[key];if(Object.hasOwn(icons,input.symbol))object.symbol=input.symbol;if(Number.isFinite(input.pointScale)&&input.pointScale>=.25&&input.pointScale<=1)object.pointScale=input.pointScale;if(Array.isArray(input.pointNames)&&input.pointNames.length<=object.points.length)object.pointProperties=input.pointNames.map(name=>({name:String(name).slice(0,100)}));if(input.intervalMarks){const c=input.intervalMarks;if(!Number.isFinite(c.spacingM)||c.spacingM<=0||!Number.isInteger(c.count)||Math.abs(c.count)>1000)throw Error('擴充記號設定無效');object.intervalMarks={enabled:c.enabled===true,spacingM:c.spacingM,count:c.count}}}
processing('載入地圖資料',async report=>{report(5);await initialDataReady;report(100)});
new MutationObserver(()=>{const m=$('terrain-progress').textContent.match(/(\d+)%/);if(m)reportActiveProgress(Number(m[1]),'下載地形高度')}).observe($('terrain-progress'),{childList:true,characterData:true,subtree:true});


const layersBeforeLocateSync=renderLayers;renderLayers=function(){layersBeforeLocateSync();syncLocationButtons()};syncLocationButtons();

function workspaceDetailKey(node){if(node.id)return 'id:'+node.id;if(node.dataset.workspaceKey)return node.dataset.workspaceKey;if(node.dataset.category)return 'category:'+node.dataset.category;const owner=node.parentElement?.closest('[data-workspace-key]');if(owner)return owner.dataset.workspaceKey+'/details:'+[...owner.querySelectorAll('details')].indexOf(node);return 'summary:'+(node.querySelector(':scope>summary')?.textContent||'').trim()}


// Selective JSON addition stages differences before modifying the working project.
const addJsonButton=document.createElement('button');addJsonButton.id='backup-add-json';addJsonButton.textContent='新增／選擇性匯入 JSON';$('backup-restore-file').after(addJsonButton);
const addJsonFile=document.createElement('input');addJsonFile.id='backup-add-file';addJsonFile.type='file';addJsonFile.accept='.json,application/json';addJsonFile.hidden=true;document.body.append(addJsonFile);addJsonButton.onclick=()=>addJsonFile.click();
const addJsonDialog=document.createElement('dialog');addJsonDialog.id='project-add-dialog';addJsonDialog.innerHTML='<div class="ux-dialog-heading"><h2>新增 JSON 項目</h2><button id="project-add-close">關閉</button></div><p>勾選要新增的物件或套用的設定。已存在的物件若勾選，會建立副本；只更新勾選的設定，其餘內容保留。母點與吸附點一起匯入時，MOM 關係會跟著對應新副本。</p><p id="project-add-summary" role="status"></p><div class="row"><button id="project-add-new">只選目前沒有的項目</button><button id="project-add-all">全選</button><button id="project-add-none">取消全選</button></div><div id="project-add-items"></div><p id="project-add-status" role="status"></p><div class="row"><button id="project-add-apply" class="primary">匯入勾選項目</button><button id="project-add-cancel">取消</button></div>';document.body.append(addJsonDialog);
let stagedImport=null,importSelection=new Set();
const settingNames={riversVisible:'全球河川',riverOpacity:'河川透明度',riverColor:'河川顏色',riverNames:'河川名稱',riverCountry:'河川國家',hiddenRiverIds:'隱藏河川',settings:'設定',instruments:'尺規',referenceVisibility:'參考圖層開關',referenceStyles:'參考圖層樣式',referenceOpacity:'參考圖層透明度',selectedRoutes:'已選航路',selectedWaypointIds:'已選航點',pointSizes:'點大小',layout:'群組及位置',labelPositions:'標籤位置',printLabelPositions:'列印標籤位置',mapView:'地圖視野',workspacePresentation:'工作空間展開狀態',unit:'地圖單位',format:'經緯度格式',theme:'顯示模式',baseOpacity:'底圖透明度',printGrid:'列印網格'};
function importItemLabel(item){if(item.kind!=='setting')return item.label;return item.path.map(part=>settingNames[part]||references.find(r=>r.id===part)?.name||part).join(' › ')}
function importSummary(){if(!stagedImport)return;const items=stagedImport.items,counts=Object.fromEntries(['new','different','same'].map(status=>[status,items.filter(i=>i.status===status).length]));$('project-add-summary').textContent='目前沒有 '+counts.new+' 項；已存在但不同 '+counts.different+' 項；已存在且相同 '+counts.same+' 項。已勾選 '+importSelection.size+' 項。';$('project-add-apply').disabled=!importSelection.size;for(const input of $('project-add-items').querySelectorAll('input[data-import-id]'))input.checked=importSelection.has(input.dataset.importId)}
function renderImportGroups(){const root=$('project-add-items');root.replaceChildren();if(!stagedImport)return;for(const[status,title]of [['new','目前沒有的項目'],['different','已存在但內容不同'],['same','已存在且內容相同']]){const items=stagedImport.items.filter(i=>i.status===status),group=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('div'),actions=document.createElement('div');group.className='import-diff-group import-'+status;summary.textContent=title+' · '+items.length+' 項';group.append(summary);actions.className='row';for(const[label,select]of [['勾選此組',true],['取消此組',false]]){const button=document.createElement('button');button.textContent=label;button.onclick=()=>{for(const item of items)select?importSelection.add(item.id):importSelection.delete(item.id);importSummary()};actions.append(button)}group.append(actions,list);list.className='import-diff-list';let shown=0;
 const more=document.createElement('button');more.textContent='顯示下 50 項';more.className='import-load-more';const append=()=>{more.remove();for(const item of items.slice(shown,shown+50)){const row=document.createElement('details'),head=document.createElement('summary'),check=document.createElement('input'),label=document.createElement('span');check.type='checkbox';check.dataset.importId=item.id;check.checked=importSelection.has(item.id);check.setAttribute('aria-label','匯入 '+importItemLabel(item));check.onclick=e=>e.stopPropagation();check.onchange=()=>{check.checked?importSelection.add(item.id):importSelection.delete(item.id);importSummary()};label.textContent=({layer:'圖層設定',object:'物件',setting:'設定'}[item.kind])+'｜'+importItemLabel(item);head.append(check,label);row.append(head);const content=document.createElement('pre');content.textContent='目前：\n'+(item.current===undefined?'目前沒有此項目':JSON.stringify(item.current,null,2))+'\n\n檔案內容：\n'+JSON.stringify(item.incoming,null,2);row.append(content);list.append(row)}shown+=50;if(shown<items.length){more.textContent='顯示下 50 項（尚有 '+(items.length-shown)+' 項）';list.append(more)}};more.onclick=append;group.addEventListener('toggle',()=>{if(group.open&&!shown)append()});root.append(group);if(status==='new'&&items.length)group.open=true}importSummary()}
addJsonFile.onchange=async event=>{const file=event?.target?.files?.[0]||addJsonFile.files[0];if(!file)return;try{await processing('分析 JSON 新增項目',async report=>{if(file.size>20*1024*1024)throw Error('JSON 超過 20 MB');report(10,'讀取 JSON');const current=captureCompleteProject(),analysis=await runProjectWorker({mode:'analyze',text:await file.text(),current},report),{project,items}=analysis;stagedImport={project,current,items};importSelection=new Set(items.filter(i=>i.status==='new').map(i=>i.id));report(80,'建立可勾選的差異清單');renderImportGroups();$('project-add-status').textContent='尚未變更目前專案。';addJsonDialog.showModal();report(100)})}catch(e){$('backup-center-status').textContent='無法新增：'+e.message}finally{addJsonFile.value=''}};
for(const id of ['project-add-close','project-add-cancel'])$(id).onclick=()=>addJsonDialog.close();
for(const[id,mode]of [['project-add-new','new'],['project-add-all','all'],['project-add-none','none']])$(id).onclick=()=>{importSelection=new Set(stagedImport.items.filter(i=>mode==='all'||mode==='new'&&i.status==='new').map(i=>i.id));importSummary()};
$('project-add-apply').onclick=async()=>{if(!stagedImport||!importSelection.size)return;const button=$('project-add-apply');button.disabled=true;try{await processing('匯入勾選項目',async report=>{report(10,'檢查合併結果');const merged=await runProjectWorker({mode:'merge',current:stagedImport.current,project:stagedImport.project,selected:[...importSelection]},(p,label)=>report(p*.25,label)),next=validateProject(merged.project);report(30,'建立匯入前保護備份');if(backupHistory)await createBackupVersion('新增匯入前自動保護');else download(JSON.stringify(captureCompleteProject(),null,2),'MPS-before-add.json','application/json');snapshot();report(70,'套用勾選項目');state=next;selected=null;inspected=null;locatedTarget=null;searchHighlights.clearLayers();$('editor-panel').hidden=true;setTool('pan');sanitizePreferences();refreshUI();restoreLayout();restoreCompleteProject();save();await renderBackupVersions();const stats=merged.stats;$('backup-center-status').textContent='已新增 '+stats.layers+' 圖層、'+stats.objects+' 物件（含 '+stats.copies+' 份副本），套用 '+stats.settings+' 項設定及 '+stats.layerSettings+' 組圖層設定；原狀態已備份。';addJsonDialog.close();stagedImport=null;report(100)})}catch(e){$('project-add-status').textContent='匯入未完成：'+e.message}finally{button.disabled=false}};


function runProjectWorker(input,report){if(typeof Worker==='undefined'){return Promise.resolve().then(()=>{if(input.mode==='analyze'){const project=validateProject(JSON.parse(input.text));return{project,items:planProjectImport(input.current,project)}}return mergeProjectItems(input.current,input.project,input.selected,uid)})}return new Promise((resolve,reject)=>{const worker=new Worker(new URL('./project-merge-worker.mjs?v=295',import.meta.url),{type:'module'});worker.onmessage=e=>{if(e.data.progress!==undefined){report(e.data.progress,e.data.label);return}worker.terminate();e.data.error?reject(Error(e.data.error)):resolve(e.data.result)};worker.onerror=()=>{worker.terminate();reject(Error('JSON 比較元件無法載入，請重新整理後再試'))};worker.postMessage(input)})}

initialDataReady.then(()=>{
  restoreCompleteProject();
  try{const view=JSON.parse(workspaceStorage.getItem('mps-map-view'));if(view?.center?.every(Number.isFinite)&&Number.isFinite(view.zoom))map.setView(view.center,view.zoom);}catch{}
  map.on('moveend',()=>{
    try{workspaceStorage.setItem('mps-map-view',JSON.stringify({center:[map.getCenter().lat,standardLongitude(map.getCenter().lng)],zoom:map.getZoom()}));}catch{}
  });
});

function objectColorControl(object){const label=document.createElement('label'),input=document.createElement('input');label.textContent=object.type==='point'?'此標記顏色':'此物件顏色';input.type='color';input.setAttribute('aria-label','物件顏色 '+object.name);input.value=object.type==='point'?resolvePointColor(object,getObject(object.id)?.layer,0):resolveObjectColor(object,getObject(object.id)?.layer);input.onchange=()=>{snapshot();object.color=input.value;object.colorOverride=true;if(object.type==='point')synchronizeCoordinateColors(state,[{position:object.points[0],color:input.value}]);save();renderObjects();renderLayers()};label.append(input);return label}

$('object-color').oninput=$('object-color').onchange=()=>{$('object-color').dataset.editOrder=String(++pointColorEditSequence)};


const momOptions=document.createElement('datalist');momOptions.id='mom-point-options';document.body.append(momOptions);let momChoices=new Map();
function buildMOMOptions(){momChoices=new Map();momOptions.replaceChildren();const fragment=document.createDocumentFragment();for(const layer of state.layers)for(const object of layer.objects){if(isCompassArc(object))continue;object.points.forEach((position,index)=>{const title=layer.name+' / '+objectVertexName(object,index)+' ['+object.id.slice(0,8)+':'+(index+1)+']';momChoices.set(title,{objectId:object.id,pointIndex:index});const option=document.createElement('option');option.value=title;fragment.append(option)})}momOptions.append(fragment)}
const detailBeforeMOM=loadDetailPoints;loadDetailPoints=function(object){detailBeforeMOM(object);const followsMOM=object.tapeMeasure&&(object.pointProperties||[]).some(p=>p?.mom);distanceLock.disabled=!!followsMOM;distanceInput.disabled=!!followsMOM;distanceApply.disabled=!!followsMOM;distanceLock.title=followsMOM?'MOM 跟隨時距離自動更新；解除 MOM 後可編輯距離':'';if(isCompassArc(object))return;buildMOMOptions();detailRows.forEach((row,index)=>{const label=document.createElement('label'),input=document.createElement('input');label.textContent='吸附點 MOM（輸入名稱搜尋）';input.type='text';input.setAttribute('list','mom-point-options');input.setAttribute('aria-label','點 '+(index+1)+' MOM');input.placeholder='留白表示獨立點';const mom=object.pointProperties?.[index]?.mom;input.value=mom?[...momChoices].find(([,p])=>p.objectId===mom.objectId&&p.pointIndex===mom.pointIndex)?.[0]||'':'';label.append(input);detailPointRoot.children[index]?.append(label);row.inputs.mom=input});const note=document.createElement('p');note.textContent='選擇 MOM 後直接貼齊；母點移動時跟隨，鐵捲尺距離同步更新。留白可解除跟隨。';detailPointRoot.append(note)};
const readBeforeMOM=readDetailPoints;readDetailPoints=function(){const vertices=readBeforeMOM();if(isCompassArc(getObject()?.object))return vertices;vertices.forEach((vertex,index)=>{const input=detailRows[index]?.inputs.mom;if(!input)return;const value=input.value.trim();if(!value){delete vertex.properties.mom;delete vertex.properties.snapped;return}const mom=momChoices.get(value);if(!mom)throw Error('座標點 '+(index+1)+'：請選擇清單中的 MOM，或留白解除');vertex.properties.mom={...mom};vertex.properties.snapped=true});return vertices};
function updateMOMGeometry(){const result=applyPointMOMs(state);for(const layer of state.layers)for(const object of layer.objects){const geometry=objectPaths.get(object.id);if(geometry){if(object.type==='point')geometry.setLatLng(object.points[0]);else geometry.setLatLngs(object.points);if(object.measureDistance){geometry.setTooltipContent(formatDistance(object.points.reduce((sum,p,i)=>i?sum+distance(object.points[i-1],p):sum,0)));const t=object.distanceLabelPosition??.5,v=t*(object.points.length-1),i=Math.min(object.points.length-2,Math.floor(v)),f=v-i,a=object.points[i],b=object.points[i+1];geometry.getTooltip()?.setLatLng([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}}}eachSpatialLayer(draw,marker=>{if(marker instanceof L.Tooltip&&marker.options.mpsCoordinateObjectId){const object=getObject(marker.options.mpsCoordinateObjectId)?.object,p=object?.points[marker.options.mpsPointIndex];if(p)marker.setLatLng(p).setContent(document.createTextNode(state.settings.format==='decimal'?p[0].toFixed(precision('decimal',6))+'\n'+p[1].toFixed(precision('decimal',6)):dms(p[0],true)+'\n'+dms(p[1],false)))}const element=marker.getElement?.(),id=element?.dataset.objectId,index=Number(element?.dataset.vertexIndex);if(id&&Number.isInteger(index)){const object=getObject(id)?.object;if(object?.points[index])marker.setLatLng(object.points[index])}});handles.eachLayer(marker=>{const object=getObject(marker.options.mpsObjectId)?.object;if(object?.points[marker.options.mpsPointIndex])marker.setLatLng(object.points[marker.options.mpsPointIndex])});renderSegmentMarks();scheduleLabelLayout();return result}

const objectsBeforeMOM=renderObjects;renderObjects=function(){const result=applyPointMOMs(state);objectsBeforeMOM();if(result.detached)save()};

// Workspace fields share the toolbar palette without changing the drawing tool's active color.
const workspaceColorDialog=document.createElement('dialog');workspaceColorDialog.id='workspace-color-dialog';workspaceColorDialog.innerHTML='<div class="ux-dialog-heading"><h2 id="workspace-color-title">選擇顏色</h2><button id="workspace-color-close">關閉</button></div><p>基本色</p><div id="workspace-basic-colors" class="color-grid"></div><p>已儲存自訂色</p><div id="workspace-custom-colors" class="color-grid"></div><div id="workspace-custom-editor" hidden><label>自訂色 <input id="workspace-custom-native" type="color" value="#ff0000"></label><label>色碼 <input id="workspace-custom-hex" type="text" value="#ff0000" maxlength="7" placeholder="#RRGGBB"></label><button id="workspace-custom-save">儲存並使用自訂色</button><p id="workspace-color-status" role="status"></p></div>';document.body.append(workspaceColorDialog);let workspaceColorTarget=null;const workspaceColorButtons=new WeakMap();
function workspaceColorName(input){return input.getAttribute('aria-label')||input.closest('label')?.textContent.trim()||(input.id?document.querySelector('label[for="'+input.id+'"]')?.textContent:'')||'顏色'}
function refreshWorkspaceColors(){for(const input of $('workspace').querySelectorAll('input[type=color]')){let button=workspaceColorButtons.get(input);if(!button?.isConnected){button=document.createElement('button');button.type='button';button.className='workspace-color-button';button.textContent='▾';button.setAttribute('aria-haspopup','dialog');button.onclick=()=>{workspaceColorTarget=input;$('workspace-color-title').textContent=workspaceColorName(input);$('workspace-custom-editor').hidden=true;renderWorkspacePalette();workspaceColorDialog.showModal()};input.after(button);workspaceColorButtons.set(input,button);input.hidden=true}button.style.setProperty('--swatch',input.value);button.title=workspaceColorName(input)+' '+input.value;button.setAttribute('aria-label','選擇 '+workspaceColorName(input));button.dataset.color=input.value}}
function useWorkspaceColor(color){const input=workspaceColorTarget;if(!input?.isConnected){workspaceColorDialog.close();return toast('此項目已更新，請重新開啟色盤')}input.value=color;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));workspaceColorDialog.close();refreshWorkspaceColors()}
function renderWorkspacePalette(){const active=workspaceColorTarget?.value?.toLowerCase(),make=(name,color)=>{const button=document.createElement('button');button.type='button';button.className='swatch'+(active===color.toLowerCase()?' selected':'');button.style.setProperty('--swatch',color);button.title=name+' '+color;button.setAttribute('aria-label',name+' '+color);button.setAttribute('aria-pressed',String(active===color.toLowerCase()));button.onclick=()=>useWorkspaceColor(color);return button};$('workspace-basic-colors').replaceChildren(...basicColors.map(([name,color])=>make(name+'色',color)));const custom=Array.isArray(state.settings.customColors)?state.settings.customColors:[];$('workspace-custom-colors').replaceChildren(...custom.map((color,index)=>make('自訂色 '+(index+1),color)));const empty=document.createElement('button');empty.type='button';empty.className='swatch empty-swatch';empty.textContent='＋';empty.setAttribute('aria-label','新增自訂顏色');empty.onclick=()=>{$('workspace-custom-editor').hidden=false;const color=workspaceColorTarget?.value||state.settings.color;$('workspace-custom-native').value=color;$('workspace-custom-hex').value=color;$('workspace-color-status').textContent='';$('workspace-custom-hex').focus()};$('workspace-custom-colors').append(empty)}
$('workspace-color-close').onclick=()=>workspaceColorDialog.close();$('workspace-custom-native').oninput=()=>{$('workspace-custom-hex').value=$('workspace-custom-native').value};$('workspace-custom-hex').oninput=()=>{const color=$('workspace-custom-hex').value;if(/^#[\da-f]{6}$/i.test(color))$('workspace-custom-native').value=color};$('workspace-custom-save').onclick=()=>{const color=$('workspace-custom-hex').value.toLowerCase();if(!/^#[\da-f]{6}$/i.test(color))return $('workspace-color-status').textContent='請輸入 #RRGGBB 色碼';state.settings.customColors||=[];if(!state.settings.customColors.some(c=>c.toLowerCase()===color))state.settings.customColors.push(color);save();renderPalette();useWorkspaceColor(color)};
let workspaceColorsFrame=0;
new MutationObserver(records=>{
 if(workspaceColorsFrame||!records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&(node.matches('input[type=color]')||node.querySelector('input[type=color]')))))return;
 workspaceColorsFrame=requestAnimationFrame(()=>{workspaceColorsFrame=0;refreshWorkspaceColors()});
}).observe($('workspace'),{childList:true,subtree:true});
const paletteBeforeShared=renderPalette;renderPalette=function(){paletteBeforeShared();refreshWorkspaceColors();if(workspaceColorDialog.open)renderWorkspacePalette()};
refreshWorkspaceColors();


// Consistent map editing: long press prepares; the cross, ring and scale handle act.
const markSizeButton=document.createElement('button');markSizeButton.id='segment-mark-size';markSizeButton.type='button';segmentMarkPanel.append(markSizeButton);
function paintMarkSize(){const o=getObject()?.object;markSizeButton.textContent='記號大小 '+Math.round((o?.intervalMarks?.scale??1)*100)+'%'}
markSizeButton.onclick=()=>{const o=getObject()?.object;if(o?.type!=='line')return;snapshot();o.intervalMarks||={enabled:false,spacingM:factor(state.settings.unit),count:0};const sizes=[1,.75,.5,.25];o.intervalMarks.scale=sizes[(sizes.indexOf(o.intervalMarks.scale??1)+1)%sizes.length];paintMarkSize();renderSegmentMarks();save()};
const detailBeforeMarkSize=loadDetailPoints;loadDetailPoints=function(o){detailBeforeMarkSize(o);paintMarkSize()};
const layersBeforeMoveGroup=renderLayers;renderLayers=function(){layersBeforeMoveGroup();for(const layer of state.layers){const entry=[...$('layer-list').querySelectorAll('[data-workspace-key]')].find(n=>n.dataset.workspaceKey==='layer:'+layer.id);if(!entry)continue;const b=document.createElement('button');b.type='button';b.className='layer-move-group';b.dataset.groupLayer=layer.id;b.setAttribute('aria-pressed',String(layer.moveAsGroup===true));b.textContent=layer.moveAsGroup?'解除各點群組':'群組圖層各點';b.title='群組後長按圖上任一物件，可整組移動、旋轉及縮放';b.onclick=()=>{snapshot();layer.moveAsGroup=!layer.moveAsGroup;save();renderLayers();mainTransform.close()};entry.querySelector(':scope>summary').after(b)}};

function renderLabelConnections(ownerMap){
 if(ownerMap===map&&typeof viewportMoving!=='undefined'&&viewportMoving)return;
 deduplicateMapLabels(ownerMap);const host=ownerMap.getContainer();let svg=ownerMap===map?labelLeaders:host.querySelector('.label-leader-overlay');if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('label-leader-overlay');svg.setAttribute('aria-hidden','true');host.append(svg)}
 const root=host.getBoundingClientRect(),lines=[];
 if(ownerMap===map){
  const footer=host.parentElement.querySelector('.bottom')?.getBoundingClientRect();
  svg.style.clipPath=footer?.height?'inset(0 0 '+Math.max(0,root.bottom-footer.top)+'px 0)':'none';
 }
 ownerMap.eachLayer(label=>{if(!(label instanceof L.Tooltip)||!label.options.permanent||!constrainedName(label))return;const el=label.getElement(),at=label.getLatLng();if(!el||!at||el.dataset.mpsDuplicate==='true'||el.style.visibility==='hidden'||el.hidden)return;if(ownerMap===map&&(compassGroup.hasLayer(label._source||label)||draft.hasLayer(label._source||label)))return;const old=L.point(label.options.offset||[0,0]),offset=label.options.mpsManagedNear?old:constrainNameOffset(label,ownerMap,old);if(Math.hypot(offset.x-old.x,offset.y-old.y)>.001){label.options.offset=offset;label.update()}const r=el.getBoundingClientRect();if(!r.width||!r.height)return;const a=ownerMap.latLngToContainerPoint(at);if((r.right<root.left&&a.x<0)||(r.left>root.right&&a.x>root.width)||(r.bottom<root.top&&a.y<0)||(r.top>root.bottom&&a.y>root.height))return;const {x,y}=rotatedLabelEdge(a,{cx:(r.left+r.right)/2-root.left,cy:(r.top+r.bottom)/2-root.top,...labelBorderSize(el),angle:label.options.mpsHeading||0});if(Math.hypot(x-a.x,y-a.y)<1)return;const line=document.createElementNS('http://www.w3.org/2000/svg','line');for(const [k,v]of Object.entries({x1:a.x,y1:a.y,x2:x,y2:y}))line.setAttribute(k,v);lines.push(line)});svg.replaceChildren(...lines);
}

// Keep area names near the actual boundary vertex rather than a remote centre.
positionAreaName=function(label,owner=map){const el=label.getElement();if(!el||!label.areaPoints?.length)return;const key=label.options.mpsLabelKey||label.options.mpsStableKey||label.getContent()?.textContent,corner=areaSouthwest(label.areaPoints),base=[el.offsetWidth/2+4,-el.offsetHeight/2-4];label.options.mpsAreaCorner=corner;label.options.mpsAreaPoints=label.areaPoints;label.setLatLng(corner);label.options.mpsBaseOffset=base;el.style.visibility='';const value=stableLabelOffset(base,state.settings.labelPositions?.[key],null,false);label.options.offset=constrainNameOffset(label,owner,L.point(value.x,value.y));label.update();paintLabelHeading(label,owner)};


function localAnchor(ownerMap,position,host){const at=ownerMap.latLngToContainerPoint(position),r=ownerMap.getContainer().getBoundingClientRect(),h=host.getBoundingClientRect();return{x:at.x+r.left-h.left,y:at.y+r.top-h.top}}
function objectMoveTarget(id,host,vertexIndex=null,anchorIndex=null){const found=getObject(id);if(!found||readOnly(found.layer))return null;const layer=found.layer,grouped=layer.moveAsGroup===true,objects=grouped?layer.objects:[found.object];const pivot=()=>{if(vertexIndex!==null&&!grouped)return found.object.points[vertexIndex];const pts=objects.flatMap(o=>o.points),origin=pts[0][1],lngs=pts.map(p=>((p[1]-origin+540)%360)-180+origin);return[(Math.min(...pts.map(p=>p[0]))+Math.max(...pts.map(p=>p[0])))/2,((Math.min(...lngs)+Math.max(...lngs))/2+540)%360-180,0]};
 return{key:'object:'+id+':'+anchorIndex,name:grouped?'群組：'+layer.name:found.object.name,doubleTap(){map.closePopup();selectObject(id)},tap(){if(tool!=='pan')return;if(found.object.type==='point'||anchorIndex===null)inspectObject(id);else inspectVertex(id,anchorIndex)},rotate:vertexIndex===null||grouped,scale:(vertexIndex===null||grouped)&&!objects.some(o=>o.distanceLocked),anchor:()=>localAnchor(map,anchorIndex===null?pivot():found.object.points[anchorIndex],host),capture(){return{origin:[...pivot()],objects:objects.map(o=>clone(o))}},apply(delta,base,mode){const at=map.latLngToContainerPoint(base.origin),next=mode==='move'?map.containerPointToLatLng([at.x+delta.dx,at.y+delta.dy]):L.latLng(base.origin[0],base.origin[1]);for(const original of base.objects){const object=getObject(original.id)?.object;if(!object)continue;const angle=mode==='rotate'?delta.angle:0,scale=mode==='scale'?delta.scale:1;if(vertexIndex!==null&&!grouped){object.points[vertexIndex]=translatePixels([original.points[vertexIndex]],delta.dx,delta.dy,p=>map.latLngToContainerPoint(p),p=>map.containerPointToLatLng(p))[0];if(object.distanceLocked&&object.points.length===2){const other=1-vertexIndex;object.points[vertexIndex]=destination(object.points[other],bearing(object.points[other],object.points[vertexIndex]),object.lockedDistanceM,object.points[vertexIndex][2])}}else{object.points=mode==='move'?translatePixels(original.points,delta.dx,delta.dy,p=>map.latLngToContainerPoint(p),p=>map.containerPointToLatLng(p)):transformPoints(original.points,base.origin,[next.lat,next.lng],angle,scale);if(original.type==='point'&&mode==='scale')object.pointScale=Math.max(.05,Math.min(4,(original.pointScale??1)*scale));if(original.compassArc){object.compassArc={...original.compassArc,center:(mode==='move'?translatePixels([original.compassArc.center],delta.dx,delta.dy,p=>map.latLngToContainerPoint(p),p=>map.containerPointToLatLng(p)):transformPoints([original.compassArc.center],base.origin,[next.lat,next.lng],angle,scale))[0],radiusM:original.compassArc.radiusM*scale}}}if(object.boxInputMode==='ordered'&&object.boxVertices)object.boxVertices.forEach((v,i)=>v.position=[...object.points[i]])}applyPointMOMs(state);renderObjects();renderLabelConnections(map)},finish(){renderLayers();if(selected&&getObject()){showHandles(getObject().object);loadDetailPoints(getObject().object)}}};
}

function labelMoveTarget(record,host){const {label,ownerMap}=record,el=label.getElement(),isPrint=ownerMap!==map,path=label.options.mpsDistancePoints,metric=distanceRecords.get(el);if(isPrint&&!printRangeLocked)return null;const key=label.options.mpsLabelKey,scale=isPrint?ownerMap.getContainer().clientWidth/(pdfPreview?.mw||1):1,store=isPrint?'printLabelPositions':'labelPositions';
 return{key:'label:'+key,name:el.textContent.trim(),doubleTap(){if(isPrint)return;const id=label.options.mpsCoordinateObjectId||label._source?.getElement?.()?.dataset.objectId||metric?.id;if(id){ownerMap.closePopup();selectObject(id)}else el.click()},tap(){if(!isPrint)el.click()},rotate:false,scale:false,anchor:()=>{const r=el.getBoundingClientRect(),h=host.getBoundingClientRect();return{x:r.left+r.width/2-h.left,y:r.top+r.height/2-h.top}},capture:()=>({offset:L.point(label.options.offset||[0,0]),at:label.getLatLng(),fraction:metric?.distanceLabelPosition}),apply(delta,base){if(path?.length>1){const p=ownerMap.latLngToContainerPoint(base.at),fraction=nearestPathFraction(path,{x:p.x+delta.dx,y:p.y+delta.dy},v=>ownerMap.latLngToContainerPoint(v)),v=fraction*(path.length-1),i=Math.min(path.length-2,Math.floor(v)),f=v-i;label.setLatLng(pointAlongScreenPath(path,fraction,p=>ownerMap.latLngToContainerPoint(p),p=>ownerMap.containerPointToLatLng(p)));label.options.offset=L.point(0,0);if(metric)metric.distanceLabelPosition=fraction;if(isPrint){state.settings.printDistancePositions||={};state.settings.printDistancePositions[label.options.mpsDistanceKey||key]=fraction}}else{const offset=constrainNameOffset(label,ownerMap,L.point(base.offset.x+delta.dx,base.offset.y+delta.dy));label.options.offset=offset;const initial=label.options.mpsBaseOffset||[0,0];state.settings[store]||={};state.settings[store][key]={x:(offset.x-initial[0])/scale,y:(offset.y-initial[1])/scale};label.options.mpsAutoOffset=null}label.update();renderLabelConnections(ownerMap)},finish(){renderLabelConnections(ownerMap)}};
}

function instrumentMoveTarget(name,host){const stateOf=()=>state.instruments[name];return{name:name==='ruler'?'直尺':'量角器',move:!stateOf().lock,anchor:()=>{const g=instrumentGeometry(name);return localAnchor(map,map.containerPointToLatLng([g.cx,g.cy]),host)},capture:()=>clone(stateOf()),apply(d,base,mode){const s=stateOf(),size=map.getSize();if(mode==='move'){if(base.lock)return;s.x=base.x+d.dx/size.x;s.y=base.y+d.dy/size.y}else if(mode==='rotate')s.rotation=base.rotation+d.angle;else if(mode==='scale')s.scale=Math.max(.2,Math.min(3,(base.scale||1)*d.scale));renderInstruments();updateInstrumentControls()},finish(){settleInstrument(name)}}}
function compassMoveTarget(part,host){const c=compassState();if(!c)return null;return{name:part==='center'?'圓規圓心':'圓規筆端',move:part!=='center'||!c.locked,rotate:true,scale:true,anchor:()=>localAnchor(map,part==='center'?c.center:compassTip(),host),capture:()=>clone(c),apply(d,base,mode){const c=compassState();if(mode==='move'&&part==='center'&&!base.locked){const p=map.latLngToContainerPoint(base.center),next=map.containerPointToLatLng([p.x+d.dx,p.y+d.dy]);c.center=[next.lat,next.lng,base.center[2]||0]}else if(mode==='move'&&part==='tip'){const p=map.latLngToContainerPoint(destination(base.center,base.angle||0,base.radiusM)),next=map.containerPointToLatLng([p.x+d.dx,p.y+d.dy]);c.angle=bearing(c.center,[next.lat,next.lng]);c.radiusM=distance(c.center,[next.lat,next.lng])}else if(mode==='rotate')c.angle=(base.angle||0)+d.angle;else if(mode==='scale')c.radiusM=Math.max(.1,Math.min(20000000,base.radiusM*d.scale));updateCompassGeometry();if(compassCenterMarker)compassCenterMarker.setLatLng(c.center)},finish(){const c=compassState();if(part==='center'&&!c.locked&&state.settings.rulerSnap!==false){const p=map.latLngToContainerPoint(c.center),near=visibleSnapPoints().map(v=>({...v,error:map.latLngToContainerPoint(v.position).distanceTo(p)})).filter(v=>v.error<24).sort((a,b)=>a.error-b.error)[0];if(near){c.center=[...near.position];c.locked=true}}renderCompass()}}}

function resolveMapMove(node,host,ownerMap=map,event){if(node.closest?.('.instrument,.compass-center,#compass-end,.compass-arm-label,.compass-gesture-arm,.compass-gesture-ring'))return null;const label=node.closest?.('.leaflet-tooltip');if(label&&moveLabels.has(label)){const record=moveLabels.get(label);if(ownerMap===map&&compassGroup.hasLayer(record.label._source||record.label))return null;return labelMoveTarget(record,host)}if(ownerMap!==map)return null;if(node.closest?.('#map-scale'))return{name:'比例尺',rotate:false,scale:false,anchor:()=>{const r=scaleElement.getBoundingClientRect(),h=host.getBoundingClientRect();return{x:r.left+r.width/2-h.left,y:r.bottom-h.top}},capture:()=>({x:parseFloat(scaleElement.style.left),y:parseFloat(scaleElement.style.top)}),apply(d,b){const size=map.getSize();state.settings.scalePosition={x:(b.x+d.dx)/size.x,y:(b.y+d.dy)/size.y};positionScale()}};
 if(tool!=='pan')return null;const point=node.closest?.('[data-object-id]'),geometry=node.closest?.('[data-geometry-id]');if(point)return objectMoveTarget(point.dataset.objectId,host,point.dataset.vertexHandle==='true'?Number(point.dataset.vertexIndex):null,Number(point.dataset.vertexIndex)||0);if(geometry)return objectMoveTarget(geometry.dataset.geometryId,host);return null;
}
const mainTransform=createPressControls({host:document.querySelector('.map-wrap'),resolve:(node,event)=>resolveMapMove(node,document.querySelector('.map-wrap'),map,event),onBegin:(name,mode)=>snapshot(({move:"移動",rotate:"旋轉",scale:"縮放",level:"水平歸位並鎖定旋轉","unlock-rotation":"解除旋轉鎖定"}[mode]||"移動")+"："+name),onCommit:()=>save()});
map.on('moveend zoomend resize',()=>{mainTransform.position();scheduleLabelLayout()});
const toolBeforeTransform=setTool;setTool=function(next){mainTransform.close();operationHintTool=null;toolBeforeTransform(next)};
const previewBeforeTransform=mountPrintPreview;mountPrintPreview=function(){mainTransform.close();previewBeforeTransform();if(!livePrintRoot)return;const pm=livePrintMap,root=livePrintRoot;root.querySelectorAll('.object-transform').forEach(e=>e.remove());const controller=createPressControls({host:root,resolve:(node,event)=>resolveMapMove(node,root,pm,event),onBegin:(name,mode)=>snapshot(({move:"移動",rotate:"旋轉",scale:"縮放",level:"水平歸位並鎖定旋轉","unlock-rotation":"解除旋轉鎖定"}[mode]||"移動")+"："+name),onCommit:()=>save()});root.mpsPressController=controller;controller.element.setAttribute('data-html2canvas-ignore','true');pm.on('moveend',controller.position);$('print-download').addEventListener('click',()=>controller.close(),{once:true});renderLabelConnections(pm)};
mainTransform.element.setAttribute('data-html2canvas-ignore','true');
renderLayers();repositionAreaNames();scheduleLabelLayout();





const clearBeforeTransform=clearLivePrint;clearLivePrint=function(){livePrintRoot?.mpsPressController?.destroy();clearBeforeTransform()};

 document.querySelector('.map-wrap').addEventListener('mps-transform-ready',()=>{$('instrument-menu').hidden=true;$('color-menu').hidden=true;$('instrument-menu-button').setAttribute('aria-expanded','false')});



// A compass pinch changes its radius and heading, never draws an accidental arc.
const compassTouches=new Map();let compassTouchSession=null,compassPinch=null,compassIgnoreClickUntil=0;
const compassTouchHost=map.getContainer();
compassTouchHost.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!compassState()?.visible)return;const target=e.target.closest?.('.compass-center,#compass-end,.compass-gesture-arm,.compass-gesture-ring');if(!compassTouchSession&&!target)return;if(!compassTouchSession)compassTouchSession={pan:map.dragging.enabled(),zoom:map.touchZoom.enabled(),pinched:false};compassTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});map.dragging.disable();map.touchZoom.disable();if(compassTouches.size>=2){const p=[...compassTouches.values()],c=compassState();snapshot();compassPinch={radiusM:c.radiusM,angle:c.angle,center:[...c.center],distance:Math.max(1,Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)),heading:gestureAngle(p[0],p[1]),mid:{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2}};compassTouchSession.pinched=true;compassPointer=null;compassArc=[];compassFollowing=false;compassCenterMarker?.dragging?.disable();e.preventDefault();e.stopImmediatePropagation()}else if(target?.matches('.compass-gesture-arm,.compass-gesture-ring')){e.preventDefault();e.stopImmediatePropagation()}},true);
compassTouchHost.addEventListener('pointermove',e=>{if(!compassTouches.has(e.pointerId))return;compassTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!compassTouchSession?.pinched)return;e.preventDefault();e.stopImmediatePropagation();if(!compassPinch||compassTouches.size<2)return;const p=[...compassTouches.values()],c=compassState(),b=compassPinch;c.radiusM=Math.max(.1,Math.min(20000000,b.radiusM*Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)/b.distance));c.angle=b.angle+angleDelta(gestureAngle(p[0],p[1]),b.heading);if(!c.locked){const a=map.latLngToContainerPoint(b.center),mid={x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2},at=map.containerPointToLatLng([a.x+mid.x-b.mid.x,a.y+mid.y-b.mid.y]);c.center=[at.lat,at.lng,b.center[2]||0]}updateCompassGeometry();compassCenterMarker?.setLatLng(c.center)},true);
function endCompassTouch(e){if(!compassTouches.has(e.pointerId))return;const pinched=compassTouchSession?.pinched;compassTouches.delete(e.pointerId);if(pinched){e.preventDefault();e.stopImmediatePropagation();compassIgnoreClickUntil=performance.now()+600;map._mpsCompassPinchUntil=compassIgnoreClickUntil}if(compassTouches.size<2)compassPinch=null;if(!compassTouches.size){const session=compassTouchSession;compassTouchSession=null;if(session?.pan)map.dragging.enable();if(session?.zoom)map.touchZoom.enable();if(pinched){renderCompass();save()}}}
for(const type of ['pointerup','pointercancel'])compassTouchHost.addEventListener(type,endCompassTouch,true);
compassTouchHost.addEventListener('click',e=>{if(performance.now()<compassIgnoreClickUntil){e.preventDefault();e.stopImmediatePropagation()}},true);




function deduplicateMapLabels(ownerMap){const records=[];ownerMap.eachLayer(label=>{if(!(label instanceof L.Tooltip)||!label.options.permanent)return;const el=label.getElement(),at=label.getLatLng();if(!el||!at)return;if(!constrainedName(label)||(ownerMap===map&&(compassGroup.hasLayer(label._source||label)||draft.hasLayer(label._source||label))))return;const key=label.options.mpsLabelKey,id=label.options.mpsCoordinateObjectId||label._source?.getElement?.()?.dataset.objectId,manual=state.settings[ownerMap===map?'labelPositions':'printLabelPositions']?.[key],category=id===selected&&selected?'selected':manual?'manual':labelCategory(label);records.push({id:records.length,label,element:el,position:[at.lat,at.lng],text:el.textContent,priority:labelRank(category,state.settings.labelPriority)})});const keep=uniqueLabelIds(records);for(const record of records){const value=String(!keep.has(record.id));if(record.element.dataset.mpsDuplicate!==value)record.element.dataset.mpsDuplicate=value}}

// Leaflet normally rounds projected vertices to preview pixels. Printing retains
// fractional positions so degree ticks and geometry share the exact page scale.
function preservePrintCoordinates(ownerMap){ownerMap.latLngToLayerPoint=function(position){return this.project(L.latLng(position),this.getZoom()).subtract(this.getPixelOrigin())}}


function printLongitudeLabels(axes,ownerMap,center,step){const b=ownerMap.getBounds(),size=ownerMap.getSize(),values=new Map();let count=0;for(let value=Math.ceil(b.getWest()/step)*step;value<=b.getEast()&&count++<2000;value+=step)values.set(Math.round(value*3600000),value);for(let degree=Math.ceil(b.getWest());degree<=b.getEast();degree++)values.set(degree*3600000,degree);const labels=[];for(const value of values.values()){const position=ownerMap.latLngToContainerPoint([center.lat,value]).x;if(position<8||position>size.x-8)continue;const whole=Math.abs(value-Math.round(value))<1e-9,text=axisFormat(value,false,whole?1:step);labels.push({position,text,extent:text.length*6+4,priority:whole?3:1,value})}for(const item of labelLayout(labels,6)){const span=document.createElement('span');span.className='print-longitude-label';span.dataset.longitude=String(item.value);span.textContent=item.text;span.style.cssText='position:absolute;top:auto;bottom:16px;left:'+item.position+'px;transform:translateX(-50%)';axes.append(span)}}
// Print the same basemap type selected in the live map.
if(typeof clonePrintLayer==='function'){const _clonePrintLayerBase=clonePrintLayer;
clonePrintLayer=function(layer,group){
  if(layer===land&&state.settings.basemap!=='vector'){
    const url=state.settings.basemap==='satellite'?'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}':'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    L.tileLayer(url,{maxZoom:19,opacity:state.settings.baseOpacity??1,interactive:false,crossOrigin:true}).addTo(group);
    return;
  }
  return _clonePrintLayerBase(layer,group);
};}
// UX refinements: hideable tape distance labels, wait for online print tiles,
// and touch-resizable mobile workspace.
if(typeof renderObjects==='function'){const _renderObjectsDistance=renderObjects;
renderObjects=function(){_renderObjectsDistance();for(const layer of state.layers)for(const o of layer.objects)if(o.measureDistance){const geometry=objectPaths.get(o.id),tip=geometry?.getTooltip?.(),el=tip?.getElement?.();if(el){el.classList.add('mps-label-distance');el.hidden=o.distanceLabelHidden===true}}};}
if(typeof loadDetailPoints==='function'){const _loadDetailDistance=loadDetailPoints;
loadDetailPoints=function(object){_loadDetailDistance(object);if(!object?.tapeMeasure||!distancePanel||distancePanel.querySelector('.distance-visibility'))return;const label=document.createElement('label');label.className='distance-visibility';const input=document.createElement('input');input.type='checkbox';input.checked=object.distanceLabelHidden!==true;input.setAttribute('aria-label','顯示鐵捲尺距離');input.onchange=()=>{snapshot();object.distanceLabelHidden=!input.checked;renderObjects();save()};label.append(input,document.createTextNode('顯示距離'));distancePanel.append(label)};}
if(typeof mountPrintPreview==='function'){const _mountPrintBasemap=mountPrintPreview;
mountPrintPreview=function(){_mountPrintBasemap();const root=livePrintRoot,pm=livePrintMap;if(!root||!pm)return;const online=[];pm.eachLayer(layer=>{if(layer._url)online.push(layer)});if(!online.length)return;root.hidden=true;let shown=false;const show=()=>{if(shown)return;shown=true;root.hidden=false;root.dataset.basemapReady='true';scheduleLabelLayout()};let pending=online.length;online.forEach(layer=>{const done=()=>{layer.off('load',done);layer.off('tileerror',done);if(--pending<=0)show()};layer.on('load',done);layer.on('tileerror',done)});setTimeout(show,12000)};}
if(typeof document!=='undefined'){const resizeHandle=document.createElement('div');resizeHandle.className='workspace-resize-handle';resizeHandle.setAttribute('aria-label','拖曳調整工作空間寬度');document.querySelector('main')?.prepend(resizeHandle);let resizing=false;resizeHandle.addEventListener('pointerdown',e=>{if(!useDrawingBar())return;resizing=true;resizeHandle.setPointerCapture(e.pointerId);document.body.classList.add('workspace-resizing');e.preventDefault()});resizeHandle.addEventListener('pointermove',e=>{if(!resizing)return;const w=Math.round(Math.max(110,Math.min(420,innerWidth-44,e.clientX-$('workspace').getBoundingClientRect().left)));document.documentElement.style.setProperty('--workspace-width',w+'px');state.settings.workspaceWidth=w;map.invalidateSize({pan:false})});const finishResize=()=>{if(!resizing)return;resizing=false;document.body.classList.remove('workspace-resizing');applyWorkspacePreferences();save()};for(const event of ['pointerup','pointercancel','lostpointercapture'])resizeHandle.addEventListener(event,finishResize)}
if(typeof mountPrintPreview==='function'){const _mountPrintBasemap2=mountPrintPreview;
mountPrintPreview=function(){_mountPrintBasemap2();const root=livePrintRoot,pm=livePrintMap;if(!root||!pm)return;const online=[];const scan=layer=>{if(layer._url)online.push(layer);else if(layer.eachLayer)layer.eachLayer(scan)};pm.eachLayer(scan);if(!online.length){root.hidden=false;return}root.hidden=true;let shown=false;const show=()=>{if(shown)return;shown=true;root.hidden=false;root.dataset.basemapReady='true';scheduleLabelLayout()};let pending=online.length;online.forEach(layer=>{const done=()=>{layer.off('load',done);layer.off('tileerror',done);if(--pending<=0)show()};layer.on('load',done);layer.on('tileerror',done)});setTimeout(show,12000)};}
// Final print controller: a complete projected raster replaces ordinary tiles.
if(typeof document!=='undefined'&&typeof mountPrintPreview==='function'){
const previousMount=mountPrintPreview;let rasterRevision=0;
const retryPrint=document.createElement('button');retryPrint.type='button';retryPrint.textContent='重試列印底圖';retryPrint.hidden=true;$('print-status').after(retryPrint);
mountPrintPreview=function(){const kind=state.settings.basemap,alpha=state.settings.baseOpacity??1;state.settings.basemap='vector';try{previousMount()}finally{state.settings.basemap=kind}const root=livePrintRoot,pm=livePrintMap;if(!root)return;root.dataset.basemapReady='false';let overlay=null,hasBasemap=false;const printTileCache=new Map();
const reload=async()=>{const revision=++rasterRevision;retryPrint.hidden=true;if(!hasBasemap)root.style.visibility='hidden';lockPrintButton.disabled=true;$('print-download').disabled=true;try{const source=offlineBasemapLayers.get(kind)?.mpsPrintSource;if(['protomaps','sentinel2'].includes(kind)&&!source)throw Error('所選離線底圖尚未安裝');if(kind==='street'||kind==='satellite'||source){const image=await printRaster(pm,kind,alpha,n=>{$('print-status').textContent='載入列印底圖：'+n+'%';},printTileCache,source);if(revision!==rasterRevision||root!==livePrintRoot)return;overlay?.remove();overlay=image.addTo(pm);pm.getPane('basePane').querySelectorAll('svg,canvas').forEach(el=>el.style.display='none')}await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(revision!==rasterRevision||root!==livePrintRoot)return;hasBasemap=true;if(overlay?.mpsMissingTiles){root.style.visibility='visible';root.dataset.basemapReady='false';retryPrint.hidden=false;$('print-status').textContent='橙色條紋為缺圖或超出圖包範圍。請縮小列印範圍、換底圖或重試。';return;}root.style.visibility='visible';root.dataset.basemapReady='true';lockPrintButton.disabled=false;$('print-download').disabled=!printRangeLocked;$('print-status').textContent=printRangeLocked?'範圍已鎖定，可長按標籤調整位置後下載。':'底圖已完整載入，請確認範圍後鎖定。'}catch(error){if(root!==livePrintRoot)return;root.dataset.basemapReady='false';$('print-status').textContent='底圖未完成：'+error.message+'；請重試。';root.style.visibility='visible';retryPrint.hidden=false;throw error}};
retryPrint.onclick=()=>{root.mpsBasemapReady=reload();root.mpsBasemapReady.catch(()=>{});};retryPrint.onclick();pm.on('dragstart',()=>{root.dataset.basemapReady='false';lockPrintButton.disabled=true;$('print-download').disabled=true});pm.on('moveend',()=>{root.mpsBasemapReady=reload();root.mpsBasemapReady.catch(()=>{})});};
const previewClick=$('print-preview').onclick;$('print-preview').onclick=async()=>{await previewClick();if(livePrintRoot?.mpsBasemapReady){$('print-preview').disabled=true;try{await livePrintRoot.mpsBasemapReady}catch{}finally{$('print-preview').disabled=false}}};
const downloadClick=$('print-download').onclick;$('print-download').onclick=async()=>{try{await livePrintRoot?.mpsBasemapReady;if(livePrintRoot?.dataset.basemapReady!=='true')throw Error('請先完成底圖載入');return downloadClick()}catch(e){$('print-status').textContent=e.message}};
const previousDetails=loadDetailPoints;loadDetailPoints=function(object){distancePanel.querySelector('.distance-visibility')?.remove();previousDetails(object)};
const previousClone=clonePrintLayer;clonePrintLayer=function(layer,group){if(layer instanceof L.Tooltip&&layer.getElement?.()?.hidden&&layer.getElement?.()?.dataset.mpsDensityHidden!=='true')return;const tip=layer.getTooltip?.();if(tip?.getElement?.()?.hidden&&tip.getElement().dataset.mpsDensityHidden!=='true'){const permanent=tip.options.permanent;tip.options.permanent=false;try{return previousClone(layer,group)}finally{tip.options.permanent=permanent}}return previousClone(layer,group)};
}
if(typeof document!=='undefined'&&typeof applyWorkspacePreferences==='function'){
const previousWorkspacePreferences=applyWorkspacePreferences;applyWorkspacePreferences=function(){previousWorkspacePreferences();const w=Number(state.settings.workspaceWidth);if(w>=110&&w<=420){document.documentElement.style.setProperty('--workspace-width',w+'px');const select=$('workspace-width');if(![...select.options].some(o=>Number(o.value)===w)){const option=document.createElement('option');option.value=w;option.textContent='自訂 · '+w+' px';select.append(option)}select.value=String(w);map.invalidateSize({pan:false})}};applyWorkspacePreferences();
}


if(typeof window!=='undefined'&&typeof document!=='undefined'){
const viewport=window.visualViewport,header=document.querySelector('header');
let viewportFrame=0,lastMapWidth,lastMapHeight;
function updateViewport(){
 if(viewportFrame)return;
 viewportFrame=requestAnimationFrame(()=>{
  viewportFrame=0;
  if(viewport&&Math.abs(viewport.scale-1)>.01)return;
  const root=document.documentElement;
  root.style.setProperty('--mps-viewport-height',Math.round(viewport?.height||window.innerHeight)+'px');
  root.style.setProperty('--toolbar-height',Math.round(header.getBoundingClientRect().height)+'px');
  const container=map.getContainer(),width=container.clientWidth,height=container.clientHeight;
  if(width===lastMapWidth&&height===lastMapHeight)return;
  lastMapWidth=width;lastMapHeight=height;
  map.invalidateSize({pan:false});renderAxes();renderInstruments();
 });
}
viewport?.addEventListener('resize',updateViewport);
for(const event of ['resize','orientationchange','pageshow'])window.addEventListener(event,updateViewport);
if(typeof ResizeObserver==='function')new ResizeObserver(updateViewport).observe(header);
updateViewport();
}
if(typeof document!=='undefined'&&!guidePractice&&typeof setupDeviceTransfer==='function')setupDeviceTransfer({mount:$('files-panel').querySelector('.section-body'),getBackup:captureCompleteProject,onImport:async file=>{const kml=/\.kml$/i.test(file.name),input=$(kml?'kml-file':'project-file');await input.onchange({target:{files:[file],value:''}});const result=$(kml?'notice':'backup-center-status')?.textContent||'';if(/匯入失敗|還原未完成|開啟失敗/.test(result))throw Error(result);return result}});
const pairingPanel=$('device-transfer');
if(pairingPanel){
 const pairingDialog=document.createElement('dialog'),open=document.createElement('button');
 pairingDialog.innerHTML='<form method="dialog"><button>關閉</button></form><h2>兩裝置配對傳檔</h2>';
 open.id='mission-pair';pairingPanel.before(open);open.type='button';open.textContent='兩裝置配對傳檔';
 pairingDialog.append(pairingPanel.querySelector('.section-body'));pairingPanel.remove();
 document.body.append(pairingDialog);open.onclick=()=>pairingDialog.showModal();
}

function labelRotationKey(label){return label.options.mpsLabelKey||label.options.mpsStableKey||label.getContent()?.textContent||String(label.getContent())}
function paintLabelHeading(label,ownerMap){if(!(label instanceof L.Tooltip))return;const key=labelRotationKey(label),store=ownerMap===map?'labelRotations':'printLabelRotations',angle=state.settings[store]?.[key]??state.settings.labelRotations?.[key]??0;const el=label.getElement();if(el){label.options.direction='center';label.options.mpsClampOffset=null;if(label.options.mpsAreaCorner&&label.options.className?.includes('area-name-label'))label.options.mpsClampOffset=tip=>{const old=L.point(tip.options.offset||[0,0]),next=constrainNameOffset(tip,ownerMap,old);return Math.hypot(next.x-old.x,next.y-old.y)>.001?next:null};applyLabelRotation(label,angle)}}
function insertTapeVertex(object,index,point){object.points.splice(index,0,point);if(object.pointProperties)object.pointProperties.splice(index,0,{});if(object.pointNames)object.pointNames.splice(index,0,'中間點');for(const layer of state.layers)for(const item of layer.objects)for(const prop of item.pointProperties||[])if(prop?.mom?.objectId===object.id&&prop.mom.pointIndex>=index)prop.mom.pointIndex++;object.distanceLocked=false;delete object.lockedDistanceM}
// Persist label heading independently of Leaflet's positioning transform.
if(typeof document!=='undefined'){
const attachBeforeHeading=attachMoveLabel;attachMoveLabel=function(label,ownerMap){attachBeforeHeading(label,ownerMap);paintLabelHeading(label,ownerMap)};
const targetBeforeHeading=labelMoveTarget;labelMoveTarget=function(record,host){const target=targetBeforeHeading(record,host);if(!target)return target;const {label,ownerMap}=record,key=labelRotationKey(label),store=ownerMap===map?'labelRotations':'printLabelRotations',capture=target.capture,apply=target.apply;target.rotate=true;target.capture=()=>{const r=label.getElement().getBoundingClientRect();return{...capture(),center:{x:r.left+r.width/2,y:r.top+r.height/2},heading:state.settings[store]?.[key]??state.settings.labelRotations?.[key]??0}};target.apply=(delta,base,mode)=>{if(mode==='rotate'){state.settings[store]||={};state.settings[store][key]=((base.heading+delta.angle)%360+360)%360;paintLabelHeading(label,ownerMap);preserveLabelCenter(label,base.center,L.point);renderLabelConnections(ownerMap);const offset=L.point(label.options.offset||[0,0]),initial=label.options.mpsBaseOffset||[0,0],scale=ownerMap===map?1:ownerMap.getContainer().clientWidth/(pdfPreview?.mw||1),positions=ownerMap===map?'labelPositions':'printLabelPositions';state.settings[positions]||={};state.settings[positions][key]={x:(offset.x-initial[0])/scale,y:(offset.y-initial[1])/scale}}else apply(delta,base,mode)};return target};
const bindBeforeTapeVertices=bindUserPoint;bindUserPoint=function(marker,object,index){bindBeforeTapeVertices(marker,object,index);if(object.tapeMeasure)marker.getElement()?.setAttribute('data-vertex-handle','true')};
const marksBeforeMove=renderSegmentMarks;renderSegmentMarks=function(){marksBeforeMove();for(const layer of state.layers){if(!layer.visible)continue;for(const object of layer.objects){if(!object.tapeMeasure||object.visible===false||!object.intervalMarks?.enabled)continue;try{const plan=intervalPlan(object.points,object.intervalMarks.spacingM,object.intervalMarks.count);for(const mark of plan.marks){const a=object.points[mark.segmentIndex],b=object.points[mark.segmentIndex+1],at=destination(a,bearing(a,b),mark.offsetM,(a[2]||0)+((b[2]||0)-(a[2]||0))*mark.offsetM/Math.max(.01,distance(a,b)));if(object.points.some(p=>distance(p,at)<.1))continue;const marker=L.circleMarker(at,{pane:'userPointPane',radius:4*(object.intervalMarks.scale??1),weight:1.5,color:resolveObjectColor(object,layer),fillOpacity:.9,bubblingMouseEvents:false}).addTo(segmentMarkGroup),el=marker.getElement();if(el){el.dataset.tapeMark=object.id;el.dataset.segmentIndex=mark.segmentIndex;el.dataset.markLat=at[0];el.dataset.markLng=at[1];el.dataset.markAlt=at[2];el.setAttribute('aria-label',object.name+' 可移動記號')}}}catch{}}}};
const resolveBeforeTapeMarks=resolveMapMove;resolveMapMove=function(node,host,ownerMap=map,event){const el=node.closest?.('[data-tape-mark]');if(ownerMap!==map||!el||tool!=='pan')return resolveBeforeTapeMarks(node,host,ownerMap,event);const object=getObject(el.dataset.tapeMark)?.object;if(!object)return null;const point=[Number(el.dataset.markLat),Number(el.dataset.markLng),Number(el.dataset.markAlt)||0],index=Number(el.dataset.segmentIndex)+1;let delegate;return{key:'tape-mark:'+object.id+':'+index,name:'鐵捲尺中間點',rotate:false,scale:false,anchor:()=>localAnchor(map,point,host),capture(){if(!delegate){insertTapeVertex(object,index,[...point]);delegate=objectMoveTarget(object.id,host,index,index)}return delegate.capture()},apply(delta,base,mode){delegate.apply(delta,base,mode)},finish(){delegate?.finish();save()},tap(){inspectObject(object.id)},doubleTap(){selectObject(object.id)}}};
const extendStart=document.createElement('button');extendStart.id='segment-extend-start';extendStart.type='button';extendStart.textContent='依正負值向外新增一點';segmentMarkPanel.append(extendStart);extendStart.onclick=()=>{const object=getObject()?.object;if(object?.type!=='line'||object.points.length<2)return;try{const spacing=Number($('segment-mark-spacing').value)*factor(state.settings.unit);if(!(spacing>0&&spacing<20000000))throw Error('請先輸入有效的記號間隔');const count=Number($('segment-mark-count').value),{endpoint,neighbor}=extensionEndpoint(object.points,count),p=destination(endpoint,bearing(endpoint,neighbor)+180,spacing,endpoint[2]||0);snapshot();const index=endpoint===object.points[0]?0:object.points.length;insertTapeVertex(object,index,p);renderObjects();renderLayers();showHandles(object);loadDetailPoints(object);save(count>0?'已在左／西南端外側新增座標點':'已在右／東北端外側新增座標點')}catch(e){$('segment-mark-feedback').textContent=e.message}};
const detailsBeforeMultiTape=loadDetailPoints;loadDetailPoints=function(object){detailsBeforeMultiTape(object);if(!object.tapeMeasure||object.points.length<3)return;distanceInput.value=(object.points.reduce((n,p,i)=>i?n+distance(object.points[i-1],p):n,0)/factor(state.settings.unit)).toFixed(precision(state.settings.unit,3));distanceLock.disabled=true;distanceInput.disabled=true;distanceApply.disabled=true;distanceLock.title='多段鐵捲尺距離依各段加總，移動各點即可調整'};
renderObjects();
}
if(typeof document!=='undefined'&&typeof loadPrintScript==='function'){
const loadBeforeLabelRotation=loadPrintScript;loadPrintScript=async function(...args){const result=await loadBeforeLabelRotation(...args);if(window.html2canvas&&!window.html2canvas.mpsRotation){const capture=window.html2canvas;window.html2canvas=function(element,options={}){const previous=options.onclone;return capture(element,{...options,onclone:async doc=>{await previous?.(doc);for(const label of doc.querySelectorAll('.leaflet-tooltip'))if(label.style.rotate&&label.style.rotate!=='none'){label.style.transform=(label.style.transform||'')+' rotate('+label.style.rotate+')';label.style.rotate='none'}}})};window.html2canvas.mpsRotation=true}return result};
}


if(typeof window!=='undefined'&&typeof map!=='undefined')map.on('click',()=>{if(window.matchMedia('(max-width: 720px)').matches&&!document.body.classList.contains('collapsed'))collapseWorkspace(true)});

function closeMoveControls(){mainTransform.close();livePrintRoot?.mpsPressController?.close()}
function restorePreviewLabels(){if(!livePrintMap)return;livePrintMap.eachLayer(label=>{if(!(label instanceof L.Tooltip))return;const key=label.options.mpsLabelKey,base=label.options.mpsBaseOffset||[0,0],saved=state.settings.printLabelPositions?.[key],scale=livePrintMap.getContainer().clientWidth/(pdfPreview?.mw||1);label.options.offset=constrainNameOffset(label,livePrintMap,L.point(base[0]+(saved?.x||0)*scale,base[1]+(saved?.y||0)*scale));label.update();paintLabelHeading(label,livePrintMap);restorePrintDistance(label)});renderLabelConnections(livePrintMap)}
function renderUndoHistory(){const list=$('action-history-list');if(!list)return;const scroll=list.scrollTop;list.replaceChildren();const steps=buildTimeline({history,state,future,describe:actionDescription,hints:actionHints,times:actionTimes}),done=steps.filter(s=>s.done).length;function entry(name,time,index,status){const row=document.createElement('li'),button=document.createElement('button'),title=document.createElement('strong'),stamp=document.createElement('time'),badge=document.createElement('small');button.type='button';button.className='history-step';button.title=name;button.dataset.historyStep=index;if(index===done)button.setAttribute('aria-current','step');title.textContent=name;stamp.textContent=formatActionTime(time);if(Number.isFinite(time))stamp.dateTime=new Date(time).toISOString();badge.textContent=index===done?'目前位置':status;button.append(title,stamp,badge);button.onclick=()=>jumpActionHistory(index);row.append(button);list.append(row)}if(steps.length){entry('保留紀錄起點',steps[0].time,0,'起點');steps.forEach((s,i)=>entry(s.name,s.time,i+1,s.done?'已執行':'已復原'))}else{const row=document.createElement('li');row.textContent='本次開啟尚無操作紀錄';list.append(row)}list.scrollTop=scroll;$('undo').disabled=!history.length;$('redo').disabled=!future.length;$('undo').title=history.length?'復原：'+(actionDescription(history.at(-1),state,actionHints.get(history.at(-1)))||'上一步'):'復原';$('redo').title=future.length?'還原：'+actionHints.get(future.at(-1)):'重做'}


function jumpActionHistory(count){closeMoveControls();setTool('pan');const steps=buildTimeline({history,state,future,describe:actionDescription,hints:actionHints,times:actionTimes});if(!steps.length)return;const next=seekTimeline(steps,count,{hints:actionHints,times:actionTimes,clone});history=next.history;future=next.future;state=next.state;selected=null;inspected=null;map.closePopup();$('editor-panel').hidden=true;refreshUI();restorePreviewLabels();save('已回到：'+(count?steps[count-1].name:'保留紀錄起點'))}

if(typeof document!=='undefined'){
const actionDialog=document.createElement('div');actionDialog.id='action-history-dialog';actionDialog.className='history-menu';actionDialog.hidden=true;actionDialog.setAttribute('role','region');actionDialog.setAttribute('aria-label','操作紀錄');actionDialog.innerHTML='<div class="history-menu-heading"><strong>操作紀錄</strong><button type="button" aria-label="關閉操作紀錄">×</button></div><p>選擇動作回到該步完成後；後續仍可還原。時間為台灣時間。</p><ol id="action-history-list"></ol>';document.body.append(actionDialog);const historyButton=document.createElement('button');historyButton.type='button';historyButton.id='action-history-button';historyButton.className='icon-button';historyButton.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/></svg>';historyButton.title='操作紀錄';historyButton.setAttribute('aria-label','操作紀錄');historyButton.setAttribute('aria-controls','action-history-dialog');historyButton.setAttribute('aria-expanded','false');$('undo').after(historyButton);const closeHistoryMenu=()=>{actionDialog.hidden=true;historyButton.setAttribute('aria-expanded','false')};const positionHistoryMenu=()=>{if(actionDialog.hidden)return;const r=historyButton.getBoundingClientRect(),width=actionDialog.getBoundingClientRect().width,top=r.bottom+6;actionDialog.style.left=Math.max(8,Math.min(r.left,innerWidth-width-8))+'px';actionDialog.style.top=top+'px';actionDialog.style.setProperty('--history-menu-max-height',Math.max(60,innerHeight-top-8)+'px')};actionDialog.querySelector('button').onclick=closeHistoryMenu;historyButton.onclick=()=>{if(!actionDialog.hidden){closeHistoryMenu();return}renderUndoHistory();actionDialog.hidden=false;historyButton.setAttribute('aria-expanded','true');positionHistoryMenu();const list=$('action-history-list'),current=list.querySelector('[aria-current=step]');if(current)list.scrollTop=Math.max(0,current.offsetTop+current.offsetHeight-list.clientHeight)};document.addEventListener('pointerdown',e=>{if(!actionDialog.hidden&&!actionDialog.contains(e.target)&&!historyButton.contains(e.target))closeHistoryMenu()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!actionDialog.hidden){closeHistoryMenu();historyButton.focus({preventScroll:true})}});window.addEventListener('resize',positionHistoryMenu);document.querySelector('.toolbar')?.addEventListener('scroll',closeHistoryMenu);renderUndoHistory();
}

function restorePrintDistance(label){const path=label.options.mpsDistancePoints;if(!path?.length||path.length<2)return;const at=label.getLatLng();label.options.mpsDistanceBasePosition||=[at.lat,at.lng];const key=label.options.mpsDistanceKey||label.options.mpsLabelKey,t=state.settings.printDistancePositions?.[key];if(t===undefined){label.setLatLng(label.options.mpsDistanceBasePosition);return}const v=Math.max(0,Math.min(1,t))*(path.length-1),i=Math.min(path.length-2,Math.floor(v)),f=v-i;label.setLatLng([path[i][0]+(path[i+1][0]-path[i][0])*f,path[i][1]+(path[i+1][1]-path[i][1])*f]);label.options.offset=L.point(0,0);label.update()}

if(typeof document!=='undefined')setupIOSStorage({mount:$('settings-panel').querySelector('.section-body'),getSettings:()=>state.settings,save,installButton:$('install'),onInstallHelp:()=>{collapseWorkspace(false);openPanel('settings-panel')}});

if(typeof document!=='undefined'){
function unlockMapPoint(object,index){const props=object.pointProperties?.[index];if(!props?.snapLock&&!props?.mom)return false;snapshot('解除吸附：'+objectVertexName(object,index));releasePoint(object,index);mainTransform.close();map.closePopup();inspected=null;renderObjects();renderLayers();if(selected===object.id){showHandles(object);loadDetailPoints(object)}save('已解除吸附，可移動此點');return true}
const moveBeforePointSnap=objectMoveTarget;objectMoveTarget=function(id,host,vertexIndex=null,anchorIndex=null){const found=getObject(id);if(!found||readOnly(found.layer))return null;const object=found.object,grouped=found.layer.moveAsGroup===true,index=object.type==='point'?0:vertexIndex??anchorIndex;if(grouped||index===null||isCompassArc(object))return moveBeforePointSnap(id,host,vertexIndex,anchorIndex);const target=moveBeforePointSnap(id,host,object.type==='point'?null:index,anchorIndex),capture=target.capture,apply=target.apply,finish=target.finish,tap=target.tap,locked=()=>!!(object.pointProperties?.[index]?.snapLock||object.pointProperties?.[index]?.mom);target.move=!locked();if(locked()){target.rotate=false;target.scale=false}target.capture=()=>({...capture(),pointWasLocked:locked()});target.tap=()=>{if(!unlockMapPoint(object,index))tap?.()};target.apply=(delta,base,mode)=>{if(base.pointWasLocked)return;apply(delta,base,mode);if(mode!=='move')return;const own=new Set(object.points),props=object.pointProperties?.[index],position=object.points[index],project=p=>map.latLngToContainerPoint(p),threshold=matchMedia('(pointer:coarse)').matches?24:18,ignore=props?.snapIgnore;const near=nearestPoint(position,visibleSnapPoints().filter(p=>!own.has(p.position)),project,threshold,ignore);if(ignore){const a=project(position),b=project(ignore);if(a.distanceTo(b)>threshold)delete props.snapIgnore}if(near)attachPoint(object,index,near);else if(props?.snapLock){delete props.snapLock;if(!props.mom)delete props.snapped}applyPointMOMs(state);renderObjects();renderLabelConnections(map)};target.finish=()=>{finish?.();if(locked()){mainTransform.close();toast('此點已吸附，點一下解除吸附')}};return target};
const bindBeforePointSnap=bindUserPoint;bindUserPoint=function(marker,object,index){bindBeforePointSnap(marker,object,index);if(object.pointProperties?.[index]?.snapLock||object.pointProperties?.[index]?.mom){const el=marker.getElement();if(el){el.classList.add('point-snap-locked');el.setAttribute('aria-label',objectVertexName(object,index)+'（已吸附，點擊解除）')}}marker.off('click');marker.on('click',e=>{L.DomEvent.stopPropagation(e);if((tool==='pan'||tool==='point')&&unlockMapPoint(object,index))return;if(tool==='pan'){if(object.type==='point')inspectObject(object.id);else inspectVertex(object.id,index)}else if(tool==='compass')pickCompass(object.points[index]);else if(tool==='tape')pickTape(object.points[index],objectVertexName(object,index));else if(tool==='erase')eraseObject(object.id)})};
renderObjects();

const addBeforePointSnap=addObject;addObject=function(...args){const object=addBeforePointSnap(...args);if(object.type==='point'&&tool==='point'){const own=new Set(object.points),near=nearestPoint(object.points[0],visibleSnapPoints().filter(p=>!own.has(p.position)),p=>map.latLngToContainerPoint(p),matchMedia('(pointer:coarse)').matches?24:18);if(near){attachPoint(object,0,near);renderObjects();renderLayers();save('標記已吸附，點一下可解除')}}return object};
const renderBeforePointSnap=renderObjects;renderObjects=function(){renderBeforePointSnap();eachSpatialLayer(draw,marker=>{if(marker.getElement?.()?.classList.contains('point-snap-locked'))marker.bringToFront?.()})};renderObjects();
}

if(typeof document!=='undefined'){map.on('tooltipopen',e=>paintLabelHeading(e.tooltip,map));map.eachLayer(label=>paintLabelHeading(label,map));scheduleLabelLayout()}

if(typeof document!=='undefined'){
const resolveBeforeRotationLock=resolveMapMove;resolveMapMove=function(node,host,ownerMap=map,event){const target=resolveBeforeRotationLock(node,host,ownerMap,event);if(!target)return target;let rawKey=target.key||target.name;if(rawKey.startsWith('object:')){const id=rawKey.split(':')[1],layer=getObject(id)?.layer;rawKey=layer?.moveAsGroup?'group:'+layer.id:'object:'+id}const key=(ownerMap===map?'map:':'print:')+rawKey,locks=()=>state.settings.rotationLocks||{},allowed=target.rotate!==false;if(!allowed)return target;target.rotationLocked=locks()[key]===true;target.rotate=!target.rotationLocked;const apply=target.apply;target.apply=(delta,base,mode)=>{if(mode==='rotate'&&target.rotationLocked)return;apply(delta,base,mode)};target.toggleRotationLock=()=>{if(target.rotationLocked){state.settings.rotationLocks||={};delete state.settings.rotationLocks[key];target.rotationLocked=false;target.rotate=true;return}const base=target.capture();let angle;if(Number.isFinite(base.heading))angle=-base.heading;else if(base.objects){const points=base.objects.find(o=>o.points.length>1)?.points||base.objects.flatMap(o=>o.points);angle=points.length>1?horizontalTurn(points,p=>ownerMap.latLngToContainerPoint(p)):0}else if(Number.isFinite(base.rotation))angle=-base.rotation;else if(Number.isFinite(base.angle))angle=-base.angle;else return;if(base.objects){const origin=ownerMap.latLngToContainerPoint(base.origin);for(const original of base.objects){const object=getObject(original.id)?.object;if(!object)continue;object.points=rotatePixels(original.points,angle,origin,p=>ownerMap.latLngToContainerPoint(p),p=>ownerMap.containerPointToLatLng(p));if(original.compassArc)object.compassArc={...original.compassArc,center:rotatePixels([original.compassArc.center],angle,origin,p=>ownerMap.latLngToContainerPoint(p),p=>ownerMap.containerPointToLatLng(p))[0]};if(object.boxInputMode==='ordered'&&object.boxVertices)object.boxVertices.forEach((v,i)=>v.position=[...object.points[i]])}applyPointMOMs(state);renderObjects();renderLabelConnections(ownerMap)}else apply({dx:0,dy:0,angle,scale:1},base,'rotate');target.finish?.();state.settings.rotationLocks||={};state.settings.rotationLocks[key]=true;target.rotationLocked=true;target.rotate=false};return target};
}

// One saved opacity preference for both live-map and print movement controls.
if(typeof document!=='undefined'){
const opacityButton=document.createElement('button');opacityButton.type='button';opacityButton.id='movement-control-opacity';opacityButton.title='100% → 75% → 50% → 25%；100% 為完全不透明';
function paintMovementOpacity(){const value=[1,.75,.5,.25].includes(state.settings.movementControlOpacity)?state.settings.movementControlOpacity:.5;document.documentElement.style.setProperty('--movement-control-opacity',String(value));opacityButton.textContent='移動搖桿透明度 '+Math.round(value*100)+'%';opacityButton.setAttribute('aria-label',opacityButton.textContent)}
opacityButton.onclick=()=>{const levels=[1,.75,.5,.25],value=levels.includes(state.settings.movementControlOpacity)?state.settings.movementControlOpacity:.5;state.settings.movementControlOpacity=levels[(levels.indexOf(value)+1)%levels.length];paintMovementOpacity();save()};
$('settings-panel').querySelector('.section-body').append(opacityButton);const refreshBeforeMovementOpacity=refreshUI;refreshUI=function(){refreshBeforeMovementOpacity();paintMovementOpacity()};paintMovementOpacity();
}

if(typeof document!=='undefined'){const version=document.createElement('p');version.id='app-version';version.textContent='程式版本 v296（Google 分支）';$('settings-panel').querySelector('.section-body').append(version)}

// Quick navigation ruler and persistent graduated ruler are independent tools.
if (typeof document !== 'undefined') {
  const label = document.createElement('label');
  label.textContent = '量尺航向基準';
  const select = document.createElement('select');
  select.id = 'ruler-north-reference';
  select.innerHTML = '<option value="magnetic">磁航向（M）</option><option value="true">真航向（T）</option>';
  label.append(select);
  $('settings-panel').querySelector('.section-body').append(label);
  const ruler = profileRuler = createNavigationRuler({
    map, getReference: () => state.settings.rulerNorthReference === 'true' ? 'true' : 'magnetic',
    formatDistance,
    getSnapPoints: visibleSnapPoints,
    snapEnabled: () => state.settings.rulerSnap !== false,
    onGestureStart: () => mainTransform?.close(),
    onClaim: () => {
      map.stop();
      // End Leaflet's pending stationary pinch before the ruler owns the fingers.
      const zoom = map.touchZoom;
      if (zoom?._zooming) {
        L.Util.cancelAnimFrame(zoom._animRequest);
        L.DomEvent.off(document, 'touchmove', zoom._onTouchMove, zoom);
        L.DomEvent.off(document, 'touchend touchcancel', zoom._onTouchEnd, zoom);
        zoom._zooming = false;
        if(zoom._moved){zoom._moved=false;map._moveEnd(true);}
      }
    },
    onVisibility: visible => { const button=$('navigation-ruler-tool');if(button)button.setAttribute('aria-pressed',String(visible)); }
  });
  select.value = state.settings.rulerNorthReference === 'true' ? 'true' : 'magnetic';
  select.onchange = () => { state.settings.rulerNorthReference = select.value; renderInstruments(); save(); };
  const priorRefresh = refreshUI;
  refreshUI = function () { priorRefresh(); select.value = state.settings.rulerNorthReference === 'true' ? 'true' : 'magnetic'; ruler.render(); };
  renderInstruments = function () {
    if (!usableMapSize(map.getSize())) return;
    for(const name of ['ruler','protractor'])instrumentPosition(name);
    if(!viewportMoving){drawRuler();renderRulerContactDetails();}
    ruler.render();
  };
  $('ruler-tool').onclick = () => {
    toggleInstrument('ruler',!state.instruments.ruler.visible);
    $('instrument-menu').hidden = true;
    $('instrument-menu-button').setAttribute('aria-expanded', 'false');
  };
  $('ruler-tool').title = '刻度直尺：開啟／收起；點擊地圖不會收起';
  $('ruler-tool').querySelector('span').textContent='刻度直尺';
  $('ruler-reset').onclick = () => {state.instruments.ruler.rotation=0;renderInstruments();save();};
  $('ruler-hide').onclick = () => toggleInstrument('ruler',false);
  let releasedGraduatedCenter=null,adjustingGraduatedEnd=false;
  const graduatedSnapAllowed=()=>{
    if(!releasedGraduatedCenter)return true;
    const g=instrumentGeometry('ruler');
    if(Math.hypot(g.cx-releasedGraduatedCenter[0],g.cy-releasedGraduatedCenter[1])>38){releasedGraduatedCenter=null;return true;}
    return false;
  };
  const priorOriginSnap=snapOrigin,priorBodySnap=snapRulerBody,priorEndpointSnap=snapRuler;
  snapOrigin=function(name){return name==='ruler'&&!graduatedSnapAllowed()?false:priorOriginSnap(name);};
  snapRulerBody=function(){const s=state.instruments.ruler;if(!s.lock&&!s.endLock&&!adjustingGraduatedEnd&&graduatedSnapAllowed())return priorBodySnap();};
  snapRuler=function(){const s=state.instruments.ruler;if(!s.lock&&!s.endLock&&graduatedSnapAllowed())return priorEndpointSnap();};
  const originalInstrumentPosition=instrumentPosition;
  instrumentPosition=function(name){
    if(name==='ruler'){
      const s=state.instruments.ruler,size=map.getSize();
      if(s.endLock&&usableMapSize(size)){
        const b=map.latLngToContainerPoint(s.endLock.point);
        if(s.lock){const a=map.latLngToContainerPoint(s.lock.point);applyInstrumentGeometry(name,resizeFromAnchor(name,[a.x,a.y],[b.x,b.y],Math.min(size.x*2,1440)));}
        else{const width=Math.max(100,Math.min(480*(s.scale||1),size.x*2)),g=positionFromRulerEnd([b.x,b.y],width,s.rotation||0);s.x=g.cx/size.x;s.y=g.cy/size.y;}
      }
    }
    originalInstrumentPosition(name);
    if(name==='ruler'){const s=state.instruments.ruler,el=$('ruler'),end=el.querySelector('.instrument-end');el.classList.toggle('end-locked',!!s.endLock);end.textContent=s.endLock?'▣':'●';end.setAttribute('aria-label',s.endLock?'直尺末端：已鎖定，點擊解鎖':'直尺末端：拖曳吸附');}
  };
  $('ruler').addEventListener('pointerdown',event=>{
    const target=event.target.closest('.instrument-zero,.instrument-end');
    if(!target)return;
    const s=state.instruments.ruler,isZero=target.classList.contains('instrument-zero'),key=isZero?'lock':'endLock';
    if(s[key]){
      event.preventDefault();event.stopImmediatePropagation();snapshot('直尺端點解除鎖定');
      const g=instrumentGeometry('ruler');releasedGraduatedCenter=[g.cx,g.cy];s[key]=null;s.contact=null;renderInstruments();save(isZero?'直尺 0 點已解除鎖定':'直尺末端已解除鎖定');return;
    }
    adjustingGraduatedEnd=true;
  },true);
  for(const type of ['pointerup','pointercancel'])$('ruler').addEventListener(type,()=>queueMicrotask(()=>{adjustingGraduatedEnd=false;}),true);
  const settleBeforeGraduatedSnap=settleInstrument;
  settleInstrument=function(name){
    if(name!=='ruler'){settleBeforeGraduatedSnap(name);return;}
    const s=state.instruments.ruler;
    if(state.settings.rulerSnap!==false&&graduatedSnapAllowed()){
      if(!s.lock&&!s.endLock&&!adjustingGraduatedEnd)snapRulerBody();
      const points=visibleSnapPoints(),near=end=>points.map(p=>{const q=map.latLngToContainerPoint(p.position);return{...p,q,d:Math.hypot(q.x-end[0],q.y-end[1])};}).filter(p=>p.d<24).sort((a,b)=>a.d-b.d)[0];
      const a=s.lock?null:near(originPixel(name)),b=s.endLock?null:near(endPixel(name));
      if(a&&(!s.endLock||distance(a.position,s.endLock.point)>1))s.lock={point:[...a.position]};
      if(b&&(!s.lock||distance(b.position,s.lock.point)>1))s.endLock={point:[...b.position]};
    }
    renderInstruments();save();
  };
  const quickButton=document.createElement('button');quickButton.id='navigation-ruler-tool';quickButton.textContent='雙點量尺';quickButton.setAttribute('aria-pressed','false');
  quickButton.onclick=()=>{if(ruler.visible)ruler.hide();else ruler.showDefault();$('instrument-menu').hidden=true;};
  $('instrument-menu').append(quickButton);
  const oldResolve = resolveMapMove;
  resolveMapMove = function (...args) { return ruler.visible && (!args[2] || args[2] === map) ? null : oldResolve(...args); };
  const drawGraduatedTicks=drawRuler;
  drawRuler=function(){
    drawGraduatedTicks();if(!state.instruments.ruler.visible)return;
    const svg=$('ruler-svg'),g=instrumentGeometry('ruler'),a=map.containerPointToLatLng(originPixel('ruler')),b=map.containerPointToLatLng(endPixel('ruler')),reference=state.settings.rulerNorthReference==='true'?'true':'magnetic';
    const data=navigationReadout(a,b,reference),suffix=reference==='true'?'T':'M',format=v=>(v===null?'—':String(Math.round(v)%360).padStart(3,'0')+'°')+suffix;
    const caption=svg.lastElementChild;caption.id='graduated-ruler-bearings';caption.textContent=format(data.forward)+' →   ← '+format(data.reverse);caption.setAttribute('font-size',g.width<220?'9':'11');caption.setAttribute('y','76');
    const unit=document.createElementNS('http://www.w3.org/2000/svg','text');unit.setAttribute('x',g.width/2);unit.setAttribute('y','88');unit.setAttribute('text-anchor','middle');unit.setAttribute('fill','#fff0c6');unit.setAttribute('font-size','8');unit.textContent=state.settings.unit.toUpperCase();svg.append(unit);
    svg.setAttribute('aria-label','刻度直尺 '+caption.textContent+' '+unit.textContent);
  };
  renderInstruments();
}

// Persisted line appearance and optional construction radius for saved compass arcs.
if (typeof document !== 'undefined') {
  installDoubleLines(L);
  function styleSelect(value, inheritLabel) {
    const select=document.createElement('select');
    for(const [key,title] of [['',inheritLabel],...LINE_STYLES]) {
      const option=document.createElement('option');option.value=key;option.textContent=({solid:'━━━━━━━━',dashed:'━ ━ ━ ━',dotted:'• • • • •',dashdot:'━ • ━ •',double:'════════'})[key]||title;option.setAttribute('aria-label',title);option.title=title;select.append(option);
    }
    select.value=value||'';return select;
  }
  const lineLabel=document.createElement('label');lineLabel.className='line-style-field';lineLabel.textContent='線段樣式';
  const lineSelect=styleSelect('', '跟隨圖層（預設實線）');lineSelect.id='object-line-style';lineLabel.append(lineSelect);
  const radiusLabel=document.createElement('label'),radiusToggle=document.createElement('input');
  radiusToggle.type='checkbox';radiusToggle.id='object-show-radius';radiusLabel.append(radiusToggle,document.createTextNode('顯示半徑（虛線）'));
  const lengthLabel=document.createElement('label'),lengthToggle=document.createElement('input');lengthToggle.type='checkbox';lengthToggle.id='object-show-radius-length';lengthLabel.append(lengthToggle,document.createTextNode('顯示半徑長度'));
  $('object-color').after(lineLabel,radiusLabel,lengthLabel);
  const oldSelect=selectObject;
  selectObject=function(id){oldSelect(id);const o=getObject(id)?.object;if(!o)return;lineLabel.hidden=o.type==='point';lineSelect.value=o.lineStyle||'';radiusLabel.hidden=lengthLabel.hidden=!o.compassArc;radiusToggle.checked=o.showRadius===true;lengthToggle.checked=o.showRadiusLength??o.showRadius===true;};
  const oldLayerStyle=layerStyle;
  layerStyle=function(record,changed,...args){
    const control=oldLayerStyle(record,changed,...args),label=document.createElement('label');
    label.className='line-style-field';label.textContent='線段樣式';const input=styleSelect(record.lineStyle||(record.name==='航路'&&!state.layers.includes(record)?state.settings.routeLineStyle:''),'原線型');label.append(input);
    input.onchange=()=>{snapshot('修改線段樣式');record.lineStyle=input.value;if(record.name==='航路'&&!state.layers.includes(record))state.settings.routeLineStyle=input.value;changed();};if(record.name!=='航點'||state.layers.includes(record)){control.classList.add('line-style-row');control.append(label);}return control;
  };
  function paintUserLines() {
    for(const layer of state.layers) for(const object of layer.objects) {
      const geometry=objectPaths.get(object.id);
      if(!geometry||object.type==='point')continue;
      geometry.setStyle(lineStyleOptions(object.lineStyle||layer.lineStyle||'solid'));

    }
  }
  const oldRender=renderObjects;
  renderObjects=function(){oldRender();paintUserLines();};
  const oldRoutes=renderRoutes;
  renderRoutes=function(...args){const result=oldRoutes(...args);for(const [name,path] of routePaths){const style=state.settings.routeStyles?.[name]?.lineStyle||state.settings.routeLineStyle;if(style)path.setStyle(lineStyleOptions(style));}return result;};
  const oldReferenceOpacity=applyReferenceOpacity;
  applyReferenceOpacity=function(...args){const result=oldReferenceOpacity(...args);for(const [id,path] of referencePaths)path.setStyle(lineStyleOptions(state.settings.referenceStyles?.[id]?.lineStyle||'dashed'));return result;};
  const oldReferences=renderReferences;
  renderReferences=function(...args){const result=oldReferences(...args);for(const [id,path] of referencePaths){const style=state.settings.referenceStyles?.[id]?.lineStyle;if(style)path.setStyle(lineStyleOptions(style));}return result;};
  renderObjects();renderLayers();renderRoutes();renderReferences();
}

// Export the same displayed-coordinate objects, filtered to the current print extent.
if(typeof document!=='undefined'){
  const button=document.createElement('button');button.id='print-export-excel';button.textContent='匯出座標 Excel';
  button.title='匯出目前預覽範圍內、已開啟經緯度顯示的物件與各點名稱';
  $('print-download').before(button);
  button.onclick=()=>processing('匯出座標 Excel',async report=>{
    button.disabled=true;
    try{
      const owner=livePrintMap||map,bounds=owner.getBounds();
      const rows=coordinateRows(state,{west:bounds.getWest(),east:bounds.getEast(),north:bounds.getNorth(),south:bounds.getSouth()},{pointName:objectVertexName,formatLatitude:v=>dms(v,true),formatLongitude:v=>dms(v,false)});
      if(!rows.length)throw Error('目前範圍內沒有已開啟經緯度顯示的物件。請先在我的圖層開啟「顯示各點經緯度」。');
      report(10,'準備 '+rows.length+' 筆座標');
      await loadPrintScript('vendor/jszip.min.js','JSZip');
      const file=await coordinateWorkbook(rows,window.JSZip,p=>report(20+p*.75,'產生 Excel'));
      download(file,pdfTimeName().replace(/\.pdf$/i,'_座標.xlsx'),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      report(100);$('print-status').textContent='已匯出 '+rows.length+' 筆座標與物件名稱。';
    }finally{button.disabled=false;}
  }).catch(error=>$('print-status').textContent=error.message);
}

// Bounded waypoint decluttering. Other labels retain their saved/manual arrangement.
if(typeof document!=='undefined'){
  const nearbyPositions=new WeakMap(),hoverBound=new WeakSet();
  map.on('movestart zoomstart',()=>clearTimeout(labelLayoutTimer));
  layoutMapLabels=function(){
    if(viewportMoving||map._animatingZoom)return;
    deduplicateMapLabels(map);
    const size=map.getSize(),root=map.getContainer().getBoundingClientRect(),items=[],records=new Map(),obstacles=[],updates=[];
    let id=0;
    map.eachLayer(label=>{
      if(!(label instanceof L.Tooltip)||!label.options.permanent)return;
      const el=label.getElement(),at=label.getLatLng();
      if(!el||!at||el.dataset.mpsDuplicate==='true'||compassGroup.hasLayer(label._source||label)||draft.hasLayer(label._source||label))return;
      const category=labelCategory(label),key=label.options.mpsLabelKey||label.options.mpsStableKey||el.textContent.trim()+'@'+at.lat.toFixed(7)+','+at.lng.toFixed(7);
      let manual=state.settings.labelPositions?.[key];
      label.options.mpsLabelKey=key;label.options.mpsCategory=category;el.dataset.mpsCategory=category;
      const automaticName=!label.areaPoints&&!label.options.mpsAreaCorner&&category!=='distance'&&!label.options.className?.includes('coordinate-label')&&!label.options.className?.includes('cursor-readout');
      if(manual&&automaticName){
        const anchor=map.latLngToContainerPoint(at),rect=el.getBoundingClientRect(),x=anchor.x+root.left,y=anchor.y+root.top;
        // Preserve close manual arrangements; repair remote legacy offsets without deleting saved settings.
        if(Math.hypot(Math.max(rect.left-x,0,x-rect.right),Math.max(rect.top-y,0,y-rect.bottom))>32)manual=null;
      }
      if((automaticName||label.options.mpsWaypointDistance)&&!manual&&el.textContent.trim()){
        label.options.mpsManagedNear=true;
        const anchor=map.latLngToContainerPoint(at);
        if(anchor.x<0||anchor.x>size.x||anchor.y<0||anchor.y>size.y){updates.push({label,el,hidden:true});return;}
        // Hidden labels still have measurable layout via their cached dimensions.
        const previous=nearbyPositions.get(label),w=el.offsetWidth||previous?.w||Math.max(20,el.textContent.length*8),h=el.offsetHeight||previous?.h||16,n=id++;
        const priority=map._popup?._source===label._source?1100:label.options.mpsWaypointDistance?200:labelRank(category,state.settings.labelPriority)+(label.options.mpsWaypointPriority||0);
        records.set(n,{label,el,w,h});items.push({id:n,key,anchor,w,h,priority,previous});
        if(label._source&&!hoverBound.has(label._source)){
          hoverBound.add(label._source);
          label._source.on('mouseover',()=>{if(el.dataset.mpsDensityHidden==='true'){el.hidden=false;el.style.visibility='';el.classList.add('mps-label-peek');label.update();}});
          label._source.on('mouseout',()=>{el.classList.remove('mps-label-peek');if(el.dataset.mpsDensityHidden==='true')el.hidden=true;});
        }
        return;
      }
      if(el.hidden)return;
      const rect=el.getBoundingClientRect();
      if(rect.width&&rect.height&&rect.right>=root.left&&rect.left<=root.right&&rect.bottom>=root.top&&rect.top<=root.bottom)obstacles.push({x:rect.left-root.left,y:rect.top-root.top,w:rect.width,h:rect.height});
    });
    const result=placeNearbyWaypoints(items,{x:0,y:0,w:size.x,h:size.y},obstacles,state.settings.labelAvoidance!==false,{density:state.settings.labelDensity||'standard',zoom:map.getZoom()});
    let hidden=0;
    for(const p of result.placements){
      const record=records.get(p.id);updates.push({...record,...p});
      nearbyPositions.set(record.label,{x:p.dx,y:p.dy,w:record.w,h:record.h});if(p.hidden)hidden++;
    }
    // Batched writes after all measurements avoid read/write layout thrashing.
    for(const {label,el,dx,dy,hidden}of updates){
      el.dataset.mpsDensityHidden=String(hidden);el.hidden=hidden;
      if(el.style.visibility)el.style.visibility='';
      if(dx===undefined)continue;
      const old=L.point(label.options.offset||[0,0]),direction=label.options.direction;
      label.options.direction='center';label.options.mpsAutoOffset=[dx,dy];
      if(Math.abs(old.x-dx)>.01||Math.abs(old.y-dy)>.01||direction!=='center'){label.options.offset=L.point(dx,dy);label.update();}
    }
    renderLabelConnections(map);
    $('label-layout-status').textContent='自動名稱標籤靠近對應物件'+(hidden?'；密集處暫隱 '+hidden+' 個名稱／相鄰距離，點選物件可查看':'');
  };
  scheduleLabelLayout();
  map.on('popupopen popupclose',scheduleLabelLayout);
}
// Viewport rendering keeps original object data separate from display-only geometry.
function spatialBounds(owner){const b=owner.getBounds();return{west:b.getWest(),east:b.getEast(),south:b.getSouth(),north:b.getNorth()};}
function addPointRadius(target,layer,object,marker){
 const radii=[object.pointRadiusVisible===false?null:object.pointRadiusM,...(Array.isArray(object.pointRings)?object.pointRings.slice(0,2).filter(r=>r?.visible!==false).map(r=>r?.metres):[])];
 for(const [ringIndex,metres] of [...new Set(radii)].entries()){
 if(!Number.isFinite(metres)||metres<=0||metres>10000000)continue;
 const color=resolvePointColor(object,layer,0),opacity=(layer.opacity??1)*(object.opacity??1);
 const options={pane:'userPane',color,opacity,weight:2,interactive:false};
 const circle=L.polygon([],{...options,...lineStyleOptions(object.lineStyle||layer.lineStyle||'solid'),fillOpacity:.06*opacity});
 const radius=L.polyline([],{...options,dashArray:'5 5'});
 const label=L.tooltip({permanent:true,interactive:false,direction:'top',opacity,className:'mps-label-distance'}).setContent('半徑 '+formatDistance(metres));
 function update({lat,lng}){
   const center=[lat,lng];
   const at=(angle,distance)=>{const point=destination(center,angle,distance);point[1]+=360*Math.round((lng-point[1])/360);return point;};
   circle.setLatLngs(Array.from({length:120},(_,i)=>at(i*3,metres)));
   const az=[90,55,125][ringIndex]??90;radius.setLatLngs([center,at(az,metres)]);
   label.setLatLng(at(az,metres/2));
 }
 update(marker.getLatLng());
 circle.addTo(target);radius.addTo(target);label.addTo(target);
 marker.on('move',event=>update(event.latlng));
 }
}
function addSpatialRadius(target,layer,object){
 if(!object.compassArc||!(object.showRadius===true||object.showRadiusLength===true)||!object.points.length)return;
 const tip=object.points[Math.floor((object.points.length-1)/2)],alpha=(layer.opacity??1)*(object.opacity??1),radius=L.polyline([object.compassArc.center,tip],{pane:'userPane',color:resolveObjectColor(object,layer),weight:1.5,opacity:object.showRadius===true?alpha:0,dashArray:'5 5',interactive:false,bubblingMouseEvents:false,mpsRadiusOf:object.id});
 if(object.showRadiusLength!==false)radius.bindTooltip(formatDistance(distance(object.compassArc.center,tip)),{permanent:true,opacity:alpha,className:'mps-label-distance',mpsStableKey:'radius:'+object.id});radius.addTo(target);
}
function addSpatialMarks(target,layer,object,owner){
 if(object.type!=='line'||!object.intervalMarks?.enabled)return;
 const plan=intervalPlan(object.points,object.intervalMarks.spacingM,object.intervalMarks.count);
 for(const mark of plan.marks){
  const a=object.points[mark.segmentIndex],b=object.points[mark.segmentIndex+1],at=destination(a,bearing(a,b),mark.offsetM,(a[2]||0)+((b[2]||0)-(a[2]||0))*mark.offsetM/Math.max(.01,distance(a,b))),p=owner.latLngToContainerPoint(at),pa=owner.latLngToContainerPoint(a),pb=owner.latLngToContainerPoint(b),dx=pb.x-pa.x,dy=pb.y-pa.y,n=Math.hypot(dx,dy)||1,x=-dy/n*5*(object.intervalMarks.scale??1),y=dx/n*5*(object.intervalMarks.scale??1);
  L.polyline([owner.containerPointToLatLng([p.x-x,p.y-y]),owner.containerPointToLatLng([p.x+x,p.y+y])],{pane:'userPointPane',color:resolveObjectColor(object,layer),opacity:layer.opacity??1,weight:2,interactive:false,className:'segment-interval-mark'}).addTo(target);
  if(owner===map&&object.tapeMeasure&&!object.points.some(p=>distance(p,at)<.1)){
   const marker=L.circleMarker(at,{pane:'userPointPane',radius:4*(object.intervalMarks.scale??1),weight:1.5,color:resolveObjectColor(object,layer),fillOpacity:.9,bubblingMouseEvents:false}).addTo(target),el=marker.getElement();
   if(el){el.dataset.tapeMark=object.id;el.dataset.segmentIndex=mark.segmentIndex;el.dataset.markLat=at[0];el.dataset.markLng=at[1];el.dataset.markAlt=at[2];el.setAttribute('aria-label',object.name+' 可移動記號');}
  }
 }
}
function syncSpatialViewport(force=false){
 if(!userSpatialIndex||!usableMapSize(map.getSize()))return;
 const revision=++spatialRevision;
 const detailBounds=map.getBounds(),bufferedBounds=detailBounds.pad(.2);
 const bucket=detailBucket(map.getZoom()),records=userSpatialIndex.query(spatialBounds(map),.2);
 if(selected){const retained=userSpatialIndex.byObjectId.get(selected);if(retained&&retained.layer.visible&&retained.object.visible!==false&&!records.some(r=>r.key===retained.key))records.push(retained);}
 if(desk){const visible=desk.cluster(records);if(visible!==records){records.length=0;for(const r of visible)records.push(r)}}const delta=diffVisible(spatialObjectGroups,records);let added=0,removed=0;
 for(const key of delta.removed){const old=spatialObjectGroups.get(key);draw.removeLayer(old.group);objectPaths.delete(old.object.id);spatialObjectGroups.delete(key);removed++;}
 const pending=records.filter(record=>{const old=spatialObjectGroups.get(record.key);return force||!old||old.bucket!==bucket||((record.object.type!=='point'||record.object.showCoordinates)&&!old.detailBounds?.contains(detailBounds));}).sort((a,b)=>(b.object.id===selected)-(a.object.id===selected));
 const root=map.getContainer();root.dataset.spatialReady='false';
 const renderRecord=record=>{
  const old=spatialObjectGroups.get(record.key);
  if(old)draw.removeLayer(old.group);
  const group=L.layerGroup().addTo(draw);group.options={mpsSpatialObjectId:record.object.id};
  renderSpatialObject(record.layer,record.object,group,map,false);
  spatialObjectGroups.set(record.key,{...record,group,bucket,detailBounds:bufferedBounds});added++;
 };
 const publish=()=>{root.dataset.spatialRendered=String(spatialObjectGroups.size);root.dataset.spatialTotal=String(userSpatialIndex.records.size);root.dataset.spatialAdded=String(added);root.dataset.spatialRemoved=String(removed);};
 const finish=()=>{publish();root.dataset.spatialReady='true';const status=$('spatial-status');if(status)status.textContent='畫面載入 '+spatialObjectGroups.size+' / '+userSpatialIndex.records.size+' 物件（20% 緩衝）';if(status)scheduleLabelLayout();};
 if(!pending.length){finish();return;}
 const pump=async()=>{let done=0;try{while(done<pending.length){if(revision!==spatialRevision||viewportMoving)return;const start=performance.now();do{renderRecord(pending[done++]);}while(done<pending.length&&performance.now()-start<5);publish();root.dataset.spatialProgress=String(Math.floor(done/pending.length*100));const status=$('spatial-status')||$('notice');if(activeViewportUpdate)showViewportProgress(Math.round(done/pending.length*60),'地圖物件');if(status)status.textContent='載入地圖物件：'+root.dataset.spatialProgress+'%（'+done+' / '+pending.length+'）';await new Promise(resolve=>requestAnimationFrame(resolve));}if(revision===spatialRevision)finish();}catch(error){if(revision===spatialRevision){root.dataset.spatialReady='false';$('notice').textContent='物件載入未完成：'+error.message;console.error(error);}}};
 pump();
}

if(typeof document!=='undefined'){
 const densityLabel=document.createElement('label');densityLabel.htmlFor='label-density';densityLabel.textContent='標籤密度';
 const density=document.createElement('select');density.id='label-density';
 for(const[value,text]of[['compact','精簡（優先重要名稱）'],['standard','標準（自動避讓）'],['full','完整（允許名稱重疊）']]){const option=document.createElement('option');option.value=value;option.textContent=text;density.append(option);}
 density.value=['compact','standard','full'].includes(state.settings.labelDensity)?state.settings.labelDensity:'standard';
 density.onchange=()=>{state.settings.labelDensity=density.value;save();scheduleLabelLayout();};
 labelControls.querySelector('legend').after(densityLabel,density);
 const spatialStatus=document.createElement('p');spatialStatus.id='spatial-status';$('layers-panel').querySelector('.section-body').prepend(spatialStatus);
 const updateSpatial=()=>{syncSpatialViewport();spatialStatus.textContent='畫面載入 '+spatialObjectGroups.size+' / '+(userSpatialIndex?.records.size||0)+' 物件（20% 緩衝）';scheduleLabelLayout();};
 map.on('movestart zoomstart',()=>{spatialRevision++;});
 renderSegmentMarks=function(){segmentMarkGroup.clearLayers();for(const record of spatialObjectGroups.values()){const groups=record.group.getLayers().filter(l=>l.options?.mpsSegmentObject===record.object.id);for(const group of groups){group.clearLayers();addSpatialMarks(group,record.layer,record.object,map);}}};
 const refreshDensity=refreshUI;refreshUI=function(...args){const result=refreshDensity(...args);density.value=state.settings.labelDensity||'standard';updateSpatial();return result;};
 // Index construction happens on every import/edit/restore render, never on map pan.
 renderObjects();updateSpatial();

 // Print has its own extent query and full-resolution object groups.
 const mountSpatialPrint=mountPrintPreview;
 mountPrintPreview=function(){
  mountSpatialPrint();const root=livePrintRoot,pm=livePrintMap;if(!root||!pm)return;
  const groups=new Map();let revision=0;
  const load=async()=>{
   const current=++revision;root.dataset.spatialReady='false';lockPrintButton.disabled=true;$('print-download').disabled=true;
   const ready=root.mpsBasemapReady;
   const records=userSpatialIndex.query(spatialBounds(pm),0),delta=diffVisible(groups,records);
   for(const key of delta.removed){pm.removeLayer(groups.get(key).group);groups.delete(key);}
   for(let i=0;i<delta.added.length;i++){
    if(current!==revision||root!==livePrintRoot)return;
    const r=delta.added[i],group=L.layerGroup().addTo(pm);group.options={mpsPrintObjectId:r.object.id};renderSpatialObject(r.layer,r.object,group,pm,true);groups.set(r.key,{...r,group});
    if(i%25===0){$('print-status').textContent='載入列印物件：'+Math.floor((i+1)/Math.max(1,delta.added.length)*100)+'%';await new Promise(resolve=>requestAnimationFrame(resolve));}
   }
   await ready;await new Promise(resolve=>requestAnimationFrame(resolve));
   if(current!==revision||root!==livePrintRoot)return;
   pm.eachLayer(l=>{attachMoveLabel(l,pm);if(l.areaPoints)positionAreaName(l,pm);});layoutSpatialPrintLabels(pm);renderLabelConnections(pm);
   root.dataset.spatialCount=String(groups.size);root.dataset.spatialReady='true';lockPrintButton.disabled=false;$('print-download').disabled=!printRangeLocked;
   $('print-status').textContent='列印範圍已完整載入 '+groups.size+' 個物件。確認後鎖定範圍。';
  };
  const start=()=>{root.mpsSpatialReady=load();root.mpsSpatialReady.catch(error=>{$('print-status').textContent='列印物件載入失敗：'+error.message;});};
  pm.on('moveend',start);start();
 };
 lockPrintButton.addEventListener('click',event=>{if(livePrintRoot?.dataset.spatialReady!=='true'){event.preventDefault();event.stopImmediatePropagation();$('print-status').textContent='請等待列印範圍物件完成載入';}},true);
 const previewSpatial=$('print-preview').onclick;$('print-preview').onclick=async()=>{await previewSpatial();try{await livePrintRoot?.mpsSpatialReady;}catch(error){$('print-status').textContent=error.message;}};
 const downloadSpatial=$('print-download').onclick;$('print-download').onclick=async()=>{try{await livePrintRoot?.mpsSpatialReady;if(livePrintRoot?.dataset.spatialReady!=='true')throw Error('列印物件尚未載入完成');return downloadSpatial();}catch(error){$('print-status').textContent=error.message;}};
}


function eachSpatialLayer(group,callback){group.eachLayer(layer=>{if(layer.eachLayer)eachSpatialLayer(layer,callback);else callback(layer);});}
function layoutSpatialPrintLabels(owner){
 const size=owner.getSize(),items=[],labels=[],obstacles=[],root=owner.getContainer().getBoundingClientRect();
 owner.eachLayer(label=>{
  if(!(label instanceof L.Tooltip)||!label.options.permanent)return;
  const el=label.getElement(),at=label.getLatLng();if(!el||!at)return;
  const key=label.options.mpsLabelKey||label.options.mpsStableKey,automatic=!label.areaPoints&&!label.options.mpsAreaCorner&&!label.options.className?.includes('coordinate-label')&&(label.options.mpsWaypointDistance||labelCategory(label)!=='distance')&&!state.settings.labelPositions?.[key]&&!state.settings.printLabelPositions?.[key];
  if(!automatic){const r=el.getBoundingClientRect();if(!el.hidden&&r.width)obstacles.push({x:r.left-root.left,y:r.top-root.top,w:r.width,h:r.height});return;}
  const anchor=owner.latLngToContainerPoint(at),id=labels.length;labels.push({label,el});
  items.push({id,key:key||String(id),anchor,w:el.offsetWidth||20,h:el.offsetHeight||14,priority:label.options.mpsWaypointDistance?200:labelRank(labelCategory(label),state.settings.labelPriority)+(label.options.mpsWaypointPriority||0)});
 });
 const span=owner.getBounds().getEast()-owner.getBounds().getWest(),zoom=Math.log2(360*size.x/(258*Math.max(.000001,span))),result=placeNearbyWaypoints(items,{x:0,y:0,w:size.x,h:size.y},obstacles,state.settings.labelAvoidance!==false,{density:state.settings.labelDensity||'standard',zoom});
 for(const p of result.placements){const {label,el}=labels[p.id];el.hidden=p.hidden;el.dataset.mpsDensityHidden=String(p.hidden);label.options.mpsManagedNear=true;label.options.direction='center';label.options.offset=L.point(p.dx,p.dy);label.update();}
}
if(typeof document!=='undefined'){
 const revealSpatialItem=revealWorkspaceItem;
 revealWorkspaceItem=function(key){if(key.startsWith('object:')){const id=key.slice(7),found=getObject(id);if(found){const index=found.layer.objects.indexOf(found.object),limit=workspaceObjectLimits.get(found.layer.id)||50;if(index>=0&&Math.floor(index/50)!==Math.floor((limit-1)/50)){workspaceObjectLimits.set(found.layer.id,Math.ceil((index+1)/50)*50);renderLayers();}}}return revealSpatialItem(key);};
}

if(typeof document!=='undefined'){
 const popupPane=map.getPane('popupPane');map.getContainer().append(popupPane);popupPane.style.zIndex='900';const syncPopupPane=()=>{popupPane.style.transform=map.getPane('mapPane').style.transform;};map.on('move zoom resize',syncPopupPane);syncPopupPane();
 map.on('popupopen',()=>map.getContainer().classList.add('mps-popup-open'));
 map.on('popupclose',()=>{map.getContainer().classList.remove('mps-popup-open');inspected=null;scheduleLabelLayout();});
 if(!offlineBundle){
 const liveVehicles=setupLiveVehicles({L,map,pickTraffic,mount:$('workspace'),getSettings:()=>state.settings,save,formatPair:pair,onPick:(p,name)=>{if(tool==='tape'){pickTape(p,name);return true;}if(tool==='compass'){pickCompass(p);return true;}return false;},onReveal:(kind,id)=>{const panel=liveVehicles.panel;panel.open=true;document.body.classList.remove('collapsed');$('workspace-toggle').setAttribute('aria-expanded','true');const row=[...panel.querySelectorAll('[data-live-id]')].find(x=>x.dataset.liveId===id);(row||panel).scrollIntoView({block:'nearest'});}});
 lookupTraffic=liveVehicles.lookup;$('reference-panel').after(liveVehicles.panel);const refreshWithLive=refreshUI;refreshUI=function(...args){const result=refreshWithLive(...args);liveVehicles.refresh();return result;};const printWithLive=mountPrintPreview;mountPrintPreview=function(){printWithLive();if(!livePrintMap)return;for(const group of [...Object.values(liveVehicles.groups),liveVehicles.tracks])if(map.hasLayer(group))clonePrintLayer(group,L.layerGroup().addTo(livePrintMap));};
}

}

// Terrain heights are queried separately from imported / transmitted flight altitude.

function terrainHeightKey(p){return Number(p[0]).toFixed(7)+','+Number(p[1]).toFixed(7)}
function bindTerrainHeight(node,p,input=false){for(const old of terrainHeightBindings)if(old.node===node)terrainHeightBindings.delete(old);const key=terrainHeightKey(p);const record={node,p,key,input};terrainHeightBindings.add(record);paintTerrainHeight(record);setTimeout(()=>requestPointTerrain(p).then(()=>paintTerrainHeight(record)),0);}
function paintTerrainHeight(r){if(!terrainHeightBindings.has(r))return;if(terrainHeightKey(r.p)!==r.key)return;const hit=terrainHeightCache.get(r.key),value=hit?.value;const text=Number.isFinite(value)?altitudeText(value):hit?'無資料（請連線或下載此區地形）':'圖資查詢中…';if(r.input)r.node.value=text;else r.node.textContent='地表高度 '+text;r.node.title=hit?.source||'地形圖資自動取得';}
function refreshTerrainLabels(){for(const r of terrainHeightBindings){if(!r.node.isConnected){terrainHeightBindings.delete(r);continue}paintTerrainHeight(r)}}
function requestPointTerrain(p){const key=terrainHeightKey(p),cached=terrainHeightCache.get(key);if(cached&&(Number.isFinite(cached.value)||Date.now()-(cached.at||0)<60000))return Promise.resolve(cached);if(terrainHeightJobs.has(key))return terrainHeightJobs.get(key);const point=[p[0],p[1]];const task=new Promise(resolve=>terrainHeightQueue.push({key,point,resolve}));terrainHeightJobs.set(key,task);drainPointTerrain();return task;}
async function drainPointTerrain(){if(terrainHeightActive>=3||!terrainHeightQueue.length)return;const job=terrainHeightQueue.shift();terrainHeightActive++;try{let hit=await offlineTileHeight(...job.point)||lookupOfflineHeight(...job.point);if(!hit){const p=terrainCoordinate(...job.point,10),tile=await terrainTile(10,p.x,p.y,navigator.onLine&&!window.MPS_BUNDLE);if(tile){const value=sampleTerrainTile(tile,p.u,p.v);if(Number.isFinite(value))hit={elevation:value};}}const result={value:Number.isFinite(hit?.elevation)?hit.elevation:null,at:Date.now(),source:'地形圖資（地表高度）'};terrainHeightCache.set(job.key,result);refreshTerrainLabels();job.resolve(result);}catch{const result={value:null,at:Date.now(),source:'無可用地形圖資'};terrainHeightCache.set(job.key,result);job.resolve(result);}finally{terrainHeightActive--;terrainHeightJobs.delete(job.key);drainPointTerrain();}}
let pointTerrainRevision=0;
function schedulePointTerrain(){
 clearTimeout(terrainScanTimer);
 const revision=++pointTerrainRevision;
 terrainScanTimer=setTimeout(async()=>{
  const project=state;
  let changed=false;
  for(const layer of project.layers){
   if(!layer.visible)continue;
   for(const object of layer.objects){
    if(object.visible===false)continue;
    for(let start=0;start<object.points.length;start+=12){
     if(revision!==pointTerrainRevision||state!==project)return;
     const rows=object.points.slice(start,start+12).map((p,i)=>({p,i:start+i,key:terrainHeightKey(p)})).filter(({p,i,key})=>{
      const props=object.pointProperties?.[i];
      return props?.terrainPosition!==key||props.terrainHeightMeters!==p[2];
     });
     if(!rows.length)continue;
     const results=await Promise.all(rows.map(row=>requestPointTerrain(row.p)));
     if(revision!==pointTerrainRevision||state!==project)return;
     rows.forEach(({p,i,key},index)=>{
      const value=results[index].value;
      if(object.points[i]!==p||terrainHeightKey(p)!==key||!Number.isFinite(value))return;
      object.pointProperties||=[];
      const props=object.pointProperties[i]||={};
      if(props.sourceAltitudeMeters===undefined&&Number.isFinite(p[2]))props.sourceAltitudeMeters=p[2];
      props.terrainPosition=key;props.terrainHeightMeters=value;p[2]=value;changed=true;
     });
     await new Promise(resolve=>requestAnimationFrame(resolve));
    }
   }
  }
  if(changed&&state===project)try{await workspaceStorage.setItem(STORE,JSON.stringify(project));refreshTerrainLabels()}catch{}
 },500);
}
if(typeof window!=='undefined'&&!location.search.includes('mps-offline-test=1')){
const saveBeforeTerrain=save;
save=function(...args){
 const result=saveBeforeTerrain(...args);
 schedulePointTerrain();
 return result;
};
window.addEventListener('online',()=>{for(const [key,value]of terrainHeightCache)if(value.value===null)terrainHeightCache.delete(key);schedulePointTerrain();for(const r of terrainHeightBindings)if(r.node.isConnected)requestPointTerrain(r.p).then(()=>paintTerrainHeight(r));});
setTimeout(schedulePointTerrain,1000);
}

if (typeof document !== 'undefined') {
  const bookmarkPanel = document.createElement('details');
  bookmarkPanel.innerHTML = '<summary>常用視圖書籤</summary><div class="section-body"><label>書籤名稱<input maxlength="80"></label><button type="button">儲存目前視圖</button><div class="view-bookmark-list"></div></div>';
  $('basemap').closest('details').after(bookmarkPanel);
  const viewKeys = ['riversVisible','riverOpacity','riverColor','riverNames','riverCountry','hiddenRiverIds','basemap','baseOpacity','routes','fixes','grid','selectedRoutes','selectedWaypointIds','referenceVisibility','airportVisibility','liveVehicles'];
  const bookmarkName = bookmarkPanel.querySelector('input');
  const bookmarkList = bookmarkPanel.querySelector('.view-bookmark-list');
  const renderBookmarks = () => {
    bookmarkList.replaceChildren();
    for (const book of Array.isArray(state.settings.viewBookmarks)?state.settings.viewBookmarks:[]) {
      if (!book || typeof book.name!=='string'||!book.settings||!book.layers||!Array.isArray(book.center)||book.center.length!==2||!book.center.every(Number.isFinite)||!Number.isFinite(book.zoom)) continue;
      const row = document.createElement('div');
      row.className = 'row';
      const restore = document.createElement('button');
      restore.textContent = book.name;
      restore.onclick = () => {
        for (const key of viewKeys) {
          if (Object.hasOwn(book.settings,key)) state.settings[key] = clone(book.settings[key]);
          else delete state.settings[key];
        }
        for (const layer of state.layers) if (Object.hasOwn(book.layers,layer.id)) layer.visible = book.layers[layer.id];
        map.setView(book.center,book.zoom);if(innerWidth<=600&&!document.body.classList.contains('collapsed'))$('workspace-toggle').click();
        refreshUI();
        save('已套用視圖 '+book.name);
      };
      const remove = document.createElement('button');
      remove.textContent = '移除';
      remove.setAttribute('aria-label','移除書籤 '+book.name);
      remove.onclick = () => {
        state.settings.viewBookmarks = state.settings.viewBookmarks.filter(item=>item.id!==book.id);
        save();
        renderBookmarks();
      };
      const preview = document.createElement('details');
      const title = document.createElement('summary');
      title.textContent = book.name;
      const info = document.createElement('p');
      const layers = state.layers.filter(layer=>book.layers[layer.id]).map(layer=>layer.name);
      const limits = book.bounds?.map(value=>Number(value).toFixed(4));
      const extent = limits ? '南、西、北、東界 '+limits.join(' / ') : '中心 '+book.center.map(value=>value.toFixed(4)).join(', ');
      info.textContent = extent+' · 縮放 '+book.zoom+' · 底圖 '+({vector:'向量',street:'街道',satellite:'衛星'}[book.settings.basemap]||'向量')+' · 我的圖層 '+(layers.join('、')||'無');
      restore.textContent = '套用視圖';
      const update = document.createElement('button');
      update.textContent = '用目前視圖更新';
      update.onclick = () => {
        Object.assign(book,captureBookmarkView());
        save('已更新視圖書籤 '+book.name);
        renderBookmarks();
      };
      const missing=Object.keys(book.layers).filter(id=>book.layers[id]&&!state.layers.some(layer=>layer.id===id));
      if(missing.length)info.textContent+=' · 缺少 '+missing.length+' 個圖層'+(book.layerNames?'：'+missing.map(id=>book.layerNames[id]||'未知圖層').join('、'):'');
      let frame;
      const clearFrame=()=>{frame?.remove();frame=null;};
      preview.addEventListener('toggle',()=>{
        clearFrame();
        if(preview.open&&Array.isArray(book.bounds)&&book.bounds.length===4&&book.bounds.every(Number.isFinite)){
          const [south,west,north,east]=book.bounds;
          frame=L.rectangle([[south,west],[north,east]],{color:'#ad55ec',dashArray:'6 4',fillOpacity:.08,interactive:false}).addTo(map);
        }
      });
      bookmarkPanel.addEventListener('toggle',()=>{if(!bookmarkPanel.open){clearFrame();preview.open=false;}});
      for(const action of [restore,update,remove])action.addEventListener('click',clearFrame);
      preview.append(title,info,restore,update,remove);
      row.append(preview);
      bookmarkList.append(row);
    }
  };
  function captureBookmarkView() {
    const {lat,lng} = map.getCenter(), bounds = map.getBounds();
    const settings = Object.fromEntries(viewKeys.filter(key=>Object.hasOwn(state.settings,key)).map(key=>[key,clone(state.settings[key])]));
    return {center:[lat,lng],zoom:map.getZoom(),bounds:[bounds.getSouth(),bounds.getWest(),bounds.getNorth(),bounds.getEast()],settings,layerNames:Object.fromEntries(state.layers.map(layer=>[layer.id,layer.name])),layers:Object.fromEntries(state.layers.map(layer=>[layer.id,layer.visible]))};
  }
  bookmarkPanel.querySelector('button').onclick = () => {
    const books = Array.isArray(state.settings.viewBookmarks) ? state.settings.viewBookmarks : (state.settings.viewBookmarks=[]);
    books.push({id:uid(),name:bookmarkName.value.trim()||'視圖 '+(books.length+1),...captureBookmarkView()});
    bookmarkName.value='';
    save('已儲存視圖書籤');
    renderBookmarks();
  };
  bookmarkPanel.addEventListener('toggle',()=>{if(bookmarkPanel.open)renderBookmarks();});

  function reviewCoordinates(file,text) {
    const kml = /\.kml$/i.test(file.name);
    const groups = [];
    let xml, project;
    if (kml) {
      xml = new DOMParser().parseFromString(text,'application/xml');
      if(xml.querySelector('parsererror')) throw Error('XML 格式不正確');
      for (const mark of xml.getElementsByTagNameNS('*','Placemark')) {
        const name=mark.getElementsByTagNameNS('*','name')[0]?.textContent || 'KML 物件';
        for (const geometry of mark.getElementsByTagName('*')) {
          if (!['Point','LineString','Polygon'].includes(geometry.localName)) continue;
          const field=geometry.getElementsByTagNameNS('*','coordinates')[0];
          if(!field?.textContent.trim())continue;
          const points=field.textContent.trim().split(/\s+/).map(tuple=>{
            const [lon,lat,height]=tuple.split(',');
            return [lat,lon,height].map((value,index)=>value?.trim()?Number(value):index===2?0:NaN);
          });
          if(geometry.localName==='Polygon'&&points.length>1&&points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1])points.pop();
          groups.push({name,points,field,closed:geometry.localName==='Polygon',min:geometry.localName==='Polygon'?3:geometry.localName==='LineString'?2:1});
        }
      }
    } else {
      project=JSON.parse(text);
      if(!Array.isArray(project.layers)) throw Error('JSON 缺少圖層清單');
      for(const layer of project.layers) for(const object of layer.objects||[]) groups.push({name:[layer.name,object.name].filter(Boolean).join(' / '),points:object.points||[],object,min:object.type==='polygon'?3:object.type==='line'?2:1});
    }
    return {groups,xml,project};
  }

  function confirmCoordinates(review,file) {
    const {groups,xml,project}=review;
    const hasLinks=project?.layers.some(layer=>layer.objects?.some(object=>object.pointProperties?.some(point=>point?.mom)));
    const dialog=document.createElement('dialog');
    dialog.innerHTML='<form method="dialog"><h2>匯入座標檢查</h2><p></p><div style="max-height:45vh;overflow:auto"></div><div class="row"><button value="cancel" autofocus>關閉</button><button value="import">確認匯入</button></div></form>';
    const list=dialog.querySelector('form > div');
    const previewNode=document.createElement('div');
    previewNode.style.cssText='height:220px;width:min(70vw,560px)';
    const legend=document.createElement('p');
    legend.textContent='藍色：待匯入 · 綠色：已修正 · 橙色：已略過（有有效位置時）';
    list.before(legend,previewNode);
    const skipped=[], repaired=new WeakSet();
    let previewMap, previewPoints;
    function drawPreview(){
      if(!previewMap)return;
      previewPoints.clearLayers();
      const add=(point,color)=>{
        if(!Array.isArray(point)||!Number.isFinite(point[0])||!Number.isFinite(point[1])||Math.abs(point[0])>90||Math.abs(point[1])>180)return;
        L.circleMarker(point,{radius:4,color,fillOpacity:.85,interactive:false}).addTo(previewPoints);
      };
      for(const group of groups)for(const point of group.points)add(point,repaired.has(point)?'#15803d':'#2563eb');
      for(const point of skipped)add(point,'#ea580c');
      if(previewPoints.getLayers().length)previewMap.fitBounds(previewPoints.getBounds(),{maxZoom:14,padding:[16,16]});
    }
    function render(){
      list.replaceChildren();
      let invalid=0,duplicates=0,tooFew=0;
      for(const group of groups){
        const seen=new Map(), repeats=[];
        group.points.forEach((point,index)=>{
          const valid=Array.isArray(point)&&point.length>=2&&point.every(Number.isFinite)&&Math.abs(point[0])<=90&&Math.abs(point[1])<=180;
          const key=valid?point[0]+','+point[1]:null;
          const duplicate=valid&&seen.has(key);
          if(!valid)invalid++;
          else if(duplicate){duplicates++;repeats.push(index);}
          else seen.set(key,index);
          if(valid&&!duplicate)return;
          const row=document.createElement('div');
          const label=document.createElement('label');
          label.textContent=group.name+' · 第 '+(index+1)+' 筆 '+(valid?'重複':'無效');
          const input=document.createElement('input');
          input.value=Array.isArray(point)?point.map(value=>Number.isFinite(value)?value:'').join(', '):'';
          input.placeholder='緯度, 經度, 高度（可省略）';
          label.append(input);
          const apply=document.createElement('button');
          apply.type='button';apply.textContent='套用修正';
          apply.onclick=()=>{
            const fields=input.value.split(',').map(value=>value.trim());
            group.points[index]=fields.map(value=>value?Number(value):NaN);
            if(fields.length<2||fields.length>3)group.points[index]=[NaN,NaN];
            repaired.add(group.points[index]);
            render();
          };
          const skip=document.createElement('button');
          skip.type='button';skip.textContent='略過此筆';
          skip.disabled=group.points.length<=group.min||!!hasLinks||!!group.object?.compassArc;
          skip.onclick=()=>{removeRows(group,[index]);render();};
          row.append(label,apply,skip);list.append(row);
        });
        if(repeats.length){
          const dedupe=document.createElement('button');
          dedupe.type='button';dedupe.textContent='移除重複點 · '+group.name;
          dedupe.disabled=group.points.length-repeats.length<group.min||!!hasLinks||!!group.object?.compassArc;
          dedupe.onclick=()=>{removeRows(group,repeats);render();};
          list.append(dedupe);
        }
        if(group.points.length<group.min){tooFew++;const line=document.createElement('p');line.textContent=group.name+' 至少需要 '+group.min+' 點';list.append(line);}
      }
      dialog.querySelector('p').textContent='物件 '+groups.length+' 個 · 重複點 '+duplicates+' 筆 · 無效座標 '+invalid+' 筆'+(hasLinks?' · 含連動座標，僅允許修正數值':'');
      dialog.querySelector('[value=import]').disabled=!!(invalid||tooFew);
      drawPreview();
    }
    function removeRows(group,indices){
      const removed=new Set(indices);
      for(const index of indices)skipped.push(group.points[index]);
      group.points=group.points.filter((_,index)=>!removed.has(index));
      if(group.object)for(const key of ['pointProperties','pointNames','boxVertices'])if(Array.isArray(group.object[key]))group.object[key]=group.object[key].filter((_,index)=>!removed.has(index));
    }
    render();document.body.append(dialog);
    return new Promise(resolve=>{
      dialog.addEventListener('close',()=>{
        previewMap?.remove();
        dialog.remove();
        if(dialog.returnValue!=='import'){resolve(null);return;}
        for(const group of groups){
          if(group.field){
            const points=group.closed?[...group.points,group.points[0]]:group.points;
            group.field.textContent=points.map(([lat,lon,height=0])=>[lon,lat,height].join(',')).join(' ');
          }else{
            group.object.points=group.points.map(([lat,lon,height=0])=>[lat,lon,height]);
            group.object.boxVertices?.forEach((vertex,index)=>{if(group.object.points[index])vertex.position=[...group.object.points[index]];});
          }
        }
        resolve(new File([xml?new XMLSerializer().serializeToString(xml):JSON.stringify(project)],file.name,{type:file.type}));
      },{once:true});
      dialog.showModal();
      previewMap=L.map(previewNode,{attributionControl:false}).setView(map.getCenter(),map.getZoom());
      if(land?.toGeoJSON)L.geoJSON(land.toGeoJSON(),{interactive:false,style:{color:'#728089',weight:1,fillOpacity:.17}}).addTo(previewMap);
      previewPoints=L.featureGroup().addTo(previewMap);
      drawPreview();
    });
  }
  for (const [id,maxSize] of [['kml-file',50],['project-file',20],[addJsonFile.id,20]]) {
    const input=id===addJsonFile.id?addJsonFile:$(id);
    if(!input||!input.onchange) continue;
    const importFile=input.onchange;
    input.onchange=async event=>{
      const file=event.target.files[0];
      if(!file)return;
      try {
        if(file.size>maxSize*1024*1024)throw Error('檔案超過 '+maxSize+' MB');
        const reviewed=await confirmCoordinates(reviewCoordinates(file,await file.text()),file);
        if(reviewed) await importFile.call(input,{target:{files:[reviewed],value:''}});
      } catch(error){toast('無法檢查匯入檔案：'+error.message);}
      finally {input.value='';}
    };
  }
}

if (typeof document !== 'undefined') {
  const panel=document.createElement('details');
  panel.id='offline-readiness';
  panel.innerHTML='<summary>離線就緒檢查</summary><div class="section-body"><label>最低地形解析度 <select><option value="8">z8</option><option value="10">z10</option><option value="12">z12</option></select></label><button type="button">檢查目前視圖</button><div role="status"></div></div>';
  $('terrain-download').closest('details').after(panel);
  const button=panel.querySelector('button'), status=panel.querySelector('[role=status]');
  const assetNames=['world.json?v=191','routes.json?v=191','navaids.json?v=191','references.json?v=191','airports.json?v=258'];
  const fill=document.createElement('button'), boot=document.createElement('button');
  fill.type=boot.type='button';
  fill.textContent='下載缺少的地形圖磚';fill.disabled=true;
  boot.textContent='測試離線啟動';
  if(!offlineBundle)button.after(fill,boot);
  let missing=[], checkedRegion=null;
  fill.onclick=async()=>{
    fill.disabled=button.disabled=true;
    let failed=0,done=0;
    const jobs=[...missing];
    for(const [z,x,y] of jobs){
      try{if(!await terrainTile(z,x,y,true,undefined,true))failed++;}catch{failed++;}
      status.textContent='地形補下載 '+(++done)+'／'+jobs.length+'，失敗 '+failed+' 塊';
    }
    if(!failed&&checkedRegion&&terrainDB){
      const region={...checkedRegion,id:uid(),name:'視圖補下載 z'+checkedRegion.z,date:new Date().toLocaleDateString('zh-TW')};
      try{await terrainDB.put(region);terrainRegions.push(region);renderTerrainRegions();}catch{failed++;}
    }
    button.disabled=false;
    await button.onclick();
    if(failed)status.append(document.createTextNode(' · '+failed+' 塊補下載失敗，可再重試。'));
  };
  boot.onclick=async()=>{
    if(window.MPS_BUNDLE){status.textContent='目前已由離線包啟動。';return;}
    if(!navigator.serviceWorker?.controller){status.textContent='離線服務尚未接管此頁，請重新整理後重試。';return;}
    const frame=document.createElement('iframe');
    frame.title='離線啟動驗證';
    frame.style.cssText='position:fixed;left:-2000px;top:0;width:900px;height:700px';
    boot.disabled=true;status.textContent='測試從快取啟動地圖…';
    const finish=message=>{clearInterval(timer);frame.remove();boot.disabled=false;status.textContent=message;};
    let attempts=0;
    const timer=setInterval(()=>{
      const doc=frame.contentDocument;
      const ready=doc?.documentElement.dataset.offlineReady==='true';
      if(ready)finish('離線啟動測試通過，地圖與內建圖層已載入。');
      else if(++attempts>=40)finish('離線啟動未通過，請檢查應用程式快取或授權狀態。');
    },500);
    frame.src=new URL('./?mps-offline-test=1',location.href);
    document.body.append(frame);
  };
  button.onclick=async()=>{
    button.disabled=true;fill.disabled=true;missing=[];checkedRegion=null;
    status.textContent='檢查離線資料中…';
    try {
      const view=map.getBounds(), z=Number(panel.querySelector('select').value);
      const first=terrainCoordinate(view.getNorth(),view.getWest(),z), last=terrainCoordinate(view.getSouth(),view.getEast(),z);
      const total=(last.x-first.x+1)*(last.y-first.y+1);
      let available=0;
      if(total>0&&total<=400&&terrainDB){
        checkedRegion={z,south:view.getSouth(),north:view.getNorth(),west:view.getWest(),east:view.getEast(),tileIds:[]};
        for(let y=first.y;y<=last.y;y++){
          const row=[];
          for(let x=first.x;x<=last.x;x++){const id=z+'/'+x+'/'+y;checkedRegion.tileIds.push(id);row.push(terrainDB.tile(id));}
          const tiles=await Promise.all(row);
          tiles.forEach((tile,index)=>{if(tile?.blob)available++;else missing.push([z,first.x+index,y]);});
        }
      }
      const assetChecks=await Promise.all(assetNames.map(async name=>{
        const url=new URL(name,location.href);
        const cache=window.MPS_BUNDLE?null:await window.caches?.open('mps-g-shell-v296');
        const response=window.MPS_BUNDLE?await fetch(name.split('?')[0]):await cache?.match(url);
        if(!response?.ok)return false;
        if(name.startsWith('airports'))return airportData.length>0&&(await response.json()).airports?.some(item=>['civil','port'].includes(item.category));
        return true;
      }));
      const labels=['離線向量底圖','航路','航點','參考圖層','機場'];
      const rows=labels.map((label,index)=>label+(assetChecks[index]?'已備妥':'未確認已儲存'));
      rows.unshift('目前底圖 '+({vector:'離線向量',street:'街道（需連線）',satellite:'衛星（需連線）'}[state.settings.basemap]||'離線向量'));
      rows.push(total>400||total<1?'地形檢查範圍過大，請放大地圖後再檢查':'地形圖磚 z'+z+' 已有 '+available+'／'+total+' 塊');
      rows.push('已開啟的自訂圖層 '+state.layers.filter(layer=>layer.visible).length+' 個，本機專案保存');
      const list=document.createElement('ul');
      for(const line of rows){const item=document.createElement('li');item.textContent=line;list.append(item);}
      status.replaceChildren(list);
    }catch(error){status.textContent='無法完成檢查 '+error.message;}
    finally {button.disabled=false;fill.disabled=!missing.length||!navigator.onLine||!!window.MPS_BUNDLE;}
  };
}

if(typeof document!=='undefined'){
 const field=document.createElement('label');
 const title=document.createElement('span');
 const radius=document.createElement('input');
 radius.id='object-point-radius';radius.type='number';radius.min='0';radius.step='any';
 radius.placeholder='留空可移除圓形';
 const rings=document.createElement('fieldset');rings.id='object-point-rings';rings.hidden=true;
 rings.innerHTML='<legend>距離圈</legend><label><input type="checkbox" id="object-point-radius-visible" checked> 顯示第 1 圈</label>'+[2,3].map(n=>'<div class="ring-fields"><label>第 '+n+' 圈 <input type="number" min="0" step="any" inputmode="decimal"></label><label><input type="checkbox" checked> 顯示</label></div>').join('');
 field.hidden=true;field.append(title,radius);
 $('object-color').after(field,rings);
 const previousSelect=selectObject;
 selectObject=function(id){
   previousSelect(id);
   const object=getObject(id)?.object;
   field.hidden=object?.type!=='point';
   const unit=state.settings.unit;
   title.textContent='距離圈 1 半徑（'+unit.toUpperCase()+'）';
   radius.value=field.hidden||!object.pointRadiusM?'':String(Number((object.pointRadiusM/factor(unit)).toPrecision(12)));
   radius.dataset.initial=radius.value;
   rings.hidden=field.hidden;
   $('object-point-radius-visible').checked=object?.pointRadiusVisible!==false;
   rings.querySelector('legend').textContent='更多距離圈（'+unit.toUpperCase()+'）';
   rings.querySelectorAll('.ring-fields').forEach((row,index)=>{
    const ring=object?.pointRings?.[index],input=row.querySelector('input[type=number]');
    input.value=ring?String(Number((ring.metres/factor(unit)).toPrecision(12))):'';
    input.dataset.initial=input.value;input.dataset.metres=ring?.metres??'';
    row.querySelector('input[type=checkbox]').checked=ring?.visible!==false;
   });
   if(!field.hidden){const style=$('object-line-style');style.closest('label').hidden=false;style.value=object.lineStyle||'';}
 };
}

if(typeof document!=='undefined'&&!offlineBundle){
 const version=$('app-version');
 const update=document.createElement('button');
 update.type='button';update.id=version.id;update.textContent=version.textContent;
 update.title='點擊檢查更新';
 update.setAttribute('aria-label',version.textContent+'，點擊檢查更新');
 version.replaceWith(update);
 update.onclick=async()=>{
   if(!navigator.onLine||window.MPS_BUNDLE){toast('請連線並開啟線上版檢查更新');return;}
   update.disabled=true;
   const label=update.textContent;
   update.textContent='正在檢查更新…';
   try{
     const registration=await navigator.serviceWorker?.getRegistration();
     if(registration)await registration.update();
     const worker=registration?.installing||registration?.waiting;
     if(worker&&worker.state!=='activated'){
       await new Promise((resolve,reject)=>{
         const timer=setTimeout(()=>{worker.removeEventListener('statechange',check);reject(Error('等待新版安裝逾時'));},15000);
         function check(){
           if(worker.state!=='activated'&&worker.state!=='redundant')return;
           clearTimeout(timer);worker.removeEventListener('statechange',check);
           if(worker.state==='activated')resolve();else reject(Error('新版安裝未完成'));
         }
         worker.addEventListener('statechange',check);check();
       });
     }
     save();
     const next=new URL(location.href);
     next.searchParams.set('update',String(Date.now()));
     location.replace(next.href);
   }catch(error){toast('更新未完成：'+error.message);}
   finally{update.textContent=label;update.disabled=false;}
 };
}

if(typeof document!=='undefined'&&!offlineBundle){
 const panel=$('basemap-status');
 const downloadBase=document.createElement('button');
 downloadBase.type='button';
 downloadBase.textContent='下載離線向量底圖';
 const progress=document.createElement('p');
 progress.setAttribute('role','status');
 panel.after(downloadBase,progress);
 window.addEventListener('offline',setBasemap);
 window.addEventListener('online',setBasemap);
 downloadBase.onclick=async()=>{
   if(window.MPS_BUNDLE){progress.textContent='離線包已包含向量底圖。';return;}
   if(!navigator.onLine){progress.textContent='請先連線以下載底圖。';return;}
   downloadBase.disabled=true;
   try{
     const registration=await navigator.serviceWorker?.getRegistration();
     const worker=registration?.active;
     if(!worker)throw Error('離線服務尚未就緒，請重新整理後再試');
     const channel=new MessageChannel();
     const cacheName=await new Promise((resolve,reject)=>{
       const timer=setTimeout(()=>{channel.port1.close();reject(Error('離線服務回應逾時'));},5000);
       channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data?.cache);};
       worker.postMessage({type:'MPS_CACHE_STATUS'},[channel.port2]);
     });
     if(!cacheName)throw Error('找不到離線快取');
     const cache=await caches.open(cacheName);
     const asset=new URL('world.json?v=191',location.href);
     if(!await cache.match(asset)){
       progress.textContent='正在下載離線向量底圖…';
       const response=await fetch(asset);
       if(!response.ok)throw Error('底圖下載失敗');
       const data=await response.clone().json();
       if(!data?.type)throw Error('底圖格式無效');
       await cache.put(asset,response);
     }
     progress.textContent='離線向量底圖已備妥。街道及衛星圖需連線。';
   }catch(error){progress.textContent='無法準備離線底圖：'+error.message;}
   finally{downloadBase.disabled=false;}
 };
}

if(typeof document!=='undefined'){
 const select=$('basemap');
 if(offlineBundle){
   void (async()=>{
   for(const pack of window.MPS_BUNDLE.basemapPacks||[]){
     try{
       const response=await fetch(pack.path);
       if(!response.ok)throw Error('圖包檔案遺失');
       const layer=await makeOfflineBasemap(L,{...pack,blob:await response.blob()});
       offlineBasemapLayers.set(pack.source,layer);
       select.add(new Option(pack.name,pack.source));
     }catch(error){toast('離線圖包無法開啟：'+error.message);}
   }
   select.value=state.settings.basemap;
   setBasemap();
   })();
 }else{
 select.add(new Option('離線街道 · Protomaps','protomaps'));
 select.add(new Option('離線衛星 · Sentinel-2','sentinel2'));
 select.value=state.settings.basemap;
 const packs=document.createElement('details');
 packs.innerHTML='<summary>下載離線底圖</summary><div class="offline-pack-catalog"></div><details><summary>自訂圖包</summary><label>圖包清單網址<input type="url" placeholder="HTTPS JSON 清單網址"></label><button type="button">查看下載資訊</button><div class="offline-pack-preview"></div></details><p role="status"></p>';
 $('basemap-status').after(packs);
 const address=packs.querySelector('input'),check=packs.querySelector('button'),preview=packs.querySelector('.offline-pack-preview'),status=packs.querySelector('[role=status]');
 const registerPack=async pack=>{
   const layer=await makeOfflineBasemap(L,pack);
   layer.on('tileerror',()=>{if(state.settings.basemap===pack.source)$('basemap-status').textContent='本機底圖載入失敗';});
   offlineBasemapLayers.get(pack.source)?.remove();
   offlineBasemapLayers.set(pack.source,layer);
 };
 Promise.allSettled(['protomaps','sentinel2'].map(async source=>{
   const pack=await readBasemapPack(source);
   if(pack)await registerPack(pack);
 })).then(()=>setBasemap());
 const packCards=new Set();
 const busySources=new Set();
 async function refreshPackCards(source){
   const current=await readBasemapPack(source);
   for(const update of packCards)update(source,current);
 }
 const catalog=packs.querySelector('.offline-pack-catalog');
 function showPack(pack,parent){
   const card=document.createElement('section');
   const name=document.createElement('strong');
   name.textContent=pack.name;
   const details=document.createElement('p');
   const [west,south,east,north]=pack.bounds;
   details.textContent=(pack.coverage||'範圍 '+south+'° 至 '+north+'° 緯度，'+west+'° 至 '+east+'° 經度')+' · '+(pack.imageryYears||((pack.source==='sentinel2'?'影像拍攝日期 ':'資料日期 ')+pack.date))+' · '+(pack.bytes/1e6).toFixed(1)+' MB'+(pack.resolution?' · '+pack.resolution:'');
   const download=document.createElement('button');
   download.type='button';download.textContent='下載並使用';
   const remove=document.createElement('button');
   remove.type='button';remove.textContent='刪除本機圖包';remove.hidden=true;
   const currentInfo=document.createElement('p');
   const useCurrent=document.createElement('button');
   useCurrent.type='button';useCurrent.textContent='使用已安裝版';useCurrent.hidden=true;
   useCurrent.onclick=()=>{if(localPack)applyPack(localPack);};
   card.append(name,details,currentInfo,useCurrent,download,remove);parent.append(card);
   const applyPack=(selectedPack=pack)=>{
     const [w,s,e,n]=selectedPack.bounds;
     state.settings.basemap=pack.source;select.value=pack.source;save();
     map.fitBounds(selectedPack.bounds[0]===-180&&selectedPack.bounds[2]===180?[[s,23],[n,191]]:[[s,w],[n,e]]);
     setBasemap();
   };
   let installed=false;
   let localPack;
   packCards.add((source,current)=>{
     if(!card.isConnected||source!==pack.source)return;
     localPack=current;
     installed=current?.url===pack.url&&current.date===pack.date&&current.bytes===pack.bytes;
     download.textContent=installed?'使用已下載底圖':'下載並使用';
     remove.hidden=!current||!installed;
     currentInfo.textContent=current?'已安裝 '+current.name+' · '+(current.imageryYears||current.date)+' · '+(current.bytes/1e6).toFixed(1)+' MB':'此裝置尚未安裝';
     useCurrent.hidden=!current||installed||parent!==catalog;
     if(current&&!installed)download.textContent='更換為此圖包';
     if(current)remove.textContent='移除已安裝圖包';
   });
   refreshPackCards(pack.source).catch(()=>{});
   remove.onclick=async()=>{
     if(!localPack||busySources.has(pack.source)||!confirm('刪除此裝置上的「'+localPack.name+'」？之後可重新下載。'))return;
     busySources.add(pack.source);
     remove.disabled=true;
     try{
       await removeBasemapPack(localPack);
       offlineBasemapLayers.get(pack.source)?.remove();
       offlineBasemapLayers.delete(pack.source);
       if(state.settings.basemap===pack.source){
         state.settings.basemap='vector';select.value='vector';save();setBasemap();
       }
       await refreshPackCards(pack.source);
       status.textContent='已刪除本機圖包';
     }catch(error){status.textContent='無法刪除本機圖包。'+error.message;}
     finally{busySources.delete(pack.source);remove.disabled=false;}
   };
   download.onclick=async()=>{
     if(busySources.has(pack.source))return;
     if(installed&&offlineBasemapLayers.has(pack.source)){applyPack();status.textContent='正在使用本機圖包';return;}
     if(!navigator.onLine){status.textContent='請先連線再下載。';return;}
     if(localPack&&!installed&&!confirm('下載完成後，會以「'+pack.name+'」更換同類型的已安裝圖包。繼續？'))return;
     busySources.add(pack.source);
     download.disabled=true;
     try{
       if(!navigator.serviceWorker?.controller){
         status.textContent='準備離線儲存…';
         await new Promise((resolve,reject)=>{
           const worker=navigator.serviceWorker;
           if(!worker){reject(Error('此瀏覽器無法使用離線儲存'));return;}
           const done=()=>{clearTimeout(timer);worker.removeEventListener('controllerchange',done);resolve();};
           const timer=setTimeout(()=>{worker.removeEventListener('controllerchange',done);reject(Error('離線功能尚未就緒，請重新整理再試'));},15000);
           worker.addEventListener('controllerchange',done);
           if(worker.controller)done();
         });
       }
       const storage=await navigator.storage?.estimate?.();
       if(storage?.quota&&storage.quota-(storage.usage||0)<pack.bytes)throw Error('裝置可用儲存空間不足');
       const saved=await downloadBasemapPack(pack,n=>{status.textContent='下載 '+Math.floor(n*100)+'%';});
       await registerPack(saved);
       applyPack();await refreshPackCards(pack.source);
       status.textContent='已下載並套用 '+pack.name;
     }catch(error){status.textContent='下載未完成。'+error.message;}
     finally{busySources.delete(pack.source);download.disabled=false;}
   };
 }
 const asia={bounds:[-180,-15,180,82],coverage:'全亞洲概覽 · 西亞至白令海，涵蓋東南亞群島',};
 showPack({...asia,source:'protomaps',name:'全亞洲離線街道圖 · Protomaps',resolution:'概覽，圖源最高 z6',date:'2026-11-29',bytes:19429837,url:new URL('packs/asia-streets.pmtiles',location.href).href},catalog);
 showPack({...asia,source:'sentinel2',name:'全亞洲離線衛星圖 · Sentinel-2',resolution:'概覽，圖源最高 z4',date:'2016-01-01',imageryYears:'2016–2017 合成影像',bytes:891023,url:new URL('packs/asia-sentinel.pmtiles',location.href).href},catalog);
 const streets={source:'protomaps',name:'台灣本島與福建省街道圖 · Protomaps',bounds:[115.75,21.8,122.2,28.5],date:'2026-11-23',bytes:16307978,url:new URL('packs/taiwan-fujian-streets.pmtiles',location.href).href};
 showPack(streets,catalog);
 showPack({source:'sentinel2',name:'台灣本島與福建省衛星圖 · Sentinel-2',bounds:streets.bounds,date:'2016-01-01',imageryYears:'2016–2017 合成影像',bytes:5278557,url:new URL('packs/taiwan-fujian-sentinel.pmtiles',location.href).href},catalog);
 check.onclick=async()=>{
   check.disabled=true;preview.replaceChildren();status.textContent='正在讀取圖包清單…';
   try{
     const url=new URL(address.value);
     if(url.protocol!=='https:'||url.username||url.password)throw Error('請輸入 HTTPS 圖包清單網址');
     const response=await fetch(url,{signal:AbortSignal.timeout(12000)});
     if(!response.ok)throw Error('圖包清單讀取失敗');
     showPack(normalizePack(await response.json(),response.url),preview);
     status.textContent='請確認涵蓋範圍後下載。';
   }catch(error){status.textContent='無法查看下載資訊。'+error.message;}
   finally{check.disabled=false;}
 };
}
}

if(typeof document!=='undefined'){
 const toolbar=document.querySelector('.toolbar');
 const commands=[
   ['global-search-button','統一搜尋'],['instrument-menu-button','尺規工具'],['print-map','列印／PDF'],
   ['save-project','備份與還原'],['action-history-button','操作紀錄'],['package-offline','打包離線網站']
 ].filter(([id])=>$(id));
 const settings=document.createElement('fieldset');
 settings.innerHTML='<legend>常用工具列</legend>';
 $('settings-panel').querySelector('.section-body').append(settings);
 const toggles=[];
 function refreshPins(){
  const visible=Array.isArray(state.settings.pinnedToolbarTools)?state.settings.pinnedToolbarTools:commands.map(([id])=>id);
  for(const [id,toggle] of toggles){
   const pinned=visible.includes(id);
   toggle.checked=pinned;
   $(id).classList.toggle('mps-unpinned',!pinned);
  }
 }
 for(const [id,name] of commands){
  const label=document.createElement('label');
  const toggle=document.createElement('input');toggle.type='checkbox';toggles.push([id,toggle]);
  toggle.onchange=()=>{state.settings.pinnedToolbarTools=toggles.filter(([,input])=>input.checked).map(([id])=>id);refreshPins();save();};
  label.append(toggle,document.createTextNode(name));settings.append(label);
 }
 refreshPins();
 const beforePins=refreshUI;
 refreshUI=function(...args){const result=beforePins(...args);refreshPins();return result;};
 const commandResults=document.createElement('div');commandResults.className='row';commandResults.id='global-command-results';
 $('global-search-input').after(commandResults);
 function renderCommandResults(){
  const query=$('global-search-input').value.trim().toLocaleLowerCase();
  commandResults.replaceChildren();
  if(!query||placeMode)return;
  const sections=[['settings-panel','設定'],['basemap-panel','底圖與格線'],['files-panel','檔案與備份'],['offline-readiness','離線就緒檢查']];
  for(const [id,name] of [...commands,...sections]){
   if(!name.toLocaleLowerCase().includes(query)||!$(id))continue;
   const shortcut=document.createElement('button');shortcut.type='button';shortcut.textContent=name;
   shortcut.onclick=()=>{
    searchDialog.close();
    const target=$(id);
    if(target instanceof HTMLDetailsElement){collapseWorkspace(false);target.open=true;target.scrollIntoView({block:'nearest'});}
    else target.click();
   };
   commandResults.append(shortcut);if(!$('global-search-results').children.length)$('global-search-count').textContent='符合的操作';
  }
 }
 $('global-search-input').addEventListener('input',renderCommandResults);
 searchDialog.addEventListener('close',()=>commandResults.replaceChildren());
}

if(typeof document!=='undefined'){
 const field=$('global-search-input');
 const results=() => [...searchDialog.querySelectorAll('#global-command-results button, #global-search-results button')]
   .filter(button=>!button.disabled&&!button.hidden);
 searchDialog.addEventListener('keydown',event=>{
   if(event.isComposing||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
   const buttons=results();
   const index=buttons.indexOf(event.target);
   if(!['ArrowDown','ArrowUp'].includes(event.key)||(event.target!==field&&index<0)||!buttons.length)return;
   event.preventDefault();
   if(event.key==='ArrowUp'&&index===0){field.focus();return;}
   const next=index<0?(event.key==='ArrowDown'?0:buttons.length-1):Math.min(buttons.length-1,index+(event.key==='ArrowDown'?1:-1));
   buttons[next].focus();
 });
 const saved=$('saved');
 if(saved){
   const update=()=>{saved.dataset.state=saved.textContent.includes('失敗')?'error':saved.textContent.includes('儲存中')?'pending':'saved';};
   update();
   new MutationObserver(update).observe(saved,{childList:true,characterData:true,subtree:true});
 }
}

if(typeof document!=='undefined'&&!offlineBundle&&!guidePractice){
 const mount=$('settings-panel').querySelector('.section-body');
 const features=document.createElement('fieldset');
 features.innerHTML='<legend>額外功能</legend><label>使用者代號<input autocomplete="off"></label><button type="button">開啟額外功能</button><p role="status"></p>';
 mount.prepend(features);
 const input=features.querySelector('input'),activate=features.querySelector('button'),notice=features.querySelector('[role=status]');
 activate.onclick=()=>{
   if(!validUserCode(input.value)){notice.textContent='代號無效或分支尚未設定可用代號。';return;}
   featuresUnlocked=true;
   input.value='';
   notice.textContent='已開啟額外功能';

 };
 scheduleGoogleSync=connectGoogleWorkspace({
   mount,capture:()=>clone(state),validate:validateProject,localSavedAt:()=>workspaceStorage.getSavedAt(STORE),
   findRecovery:async()=>{if(!backupHistory)return null;return (await backupHistory.list()).find(record=>record.reason==='雲端同步前自動保護')||null},
   restore:async(data,progress,recovering=false)=>{
     const incoming=validateProject(data);
     const prior=state,serialized=JSON.stringify(state);
     const recovery=backupHistory?await createBackupVersion(recovering?'復原前自動保護':'雲端同步前自動保護',false,{markProject:false}):null;
     if(!backupHistory)download(serialized,'MPS-before-cloud-sync.json','application/json');
     if(state!==prior||JSON.stringify(state)!==serialized)throw Error('本機資料已變更，請重新比較。');
     const priorSelection=selected,editorHidden=$('editor-panel').hidden;
     snapshot();
     state=incoming;selected=null;$('editor-panel').hidden=true;
     try{
      sanitizePreferences();refreshUI();restoreLayout();restoreCompleteProject();
      if(recovering){
       await new Promise(resolve=>requestAnimationFrame(resolve));
       if(state!==incoming)throw Error('復原期間工作區已變更。');
       map.invalidateSize({pan:false,animate:false});
       const focused=focusRestoredLayers(incoming);
       syncSpatialViewport();renderAxes();updateScale();
       if(focused)toast('已移至恢復的可見圖層');
      }
      progress?.(90);
      if(!await save())throw Error('無法在此裝置儲存雲端工作區。');
      return recovery;
     }catch(error){
      if(state===incoming){
       state=prior;selected=priorSelection;$('editor-panel').hidden=editorHidden;
       refreshUI();restoreLayout();restoreCompleteProject();await save();
      }
      throw error;
     }
   }
 });
}

if(typeof document!=='undefined')syncRegionalAirways=mountRegionalAirways({L,map,mount:$('routes-panel'),getSettings:()=>state.settings,save,formatPair:pair,namesEnabled:()=>!suppressMapNames});

if(typeof document!=='undefined'&&bundleNamespace==='google-workspace:'){
 const recovery=document.createElement('details');
 recovery.innerHTML='<summary>找回舊版圖層與設定</summary><p>從舊版 MPS 或本機備份選擇圖層。勾選還原設定會套用該版本的設定，並先備份目前工作區。</p><label>資料來源<select></select></label><label><input type="checkbox" class="recovery-settings" checked> 還原使用者設定（含工作空間排列、群組、地圖與工具偏好）</label><div class="recovery-layers"></div><button type="button" disabled>還原選取項目</button><p role="status"></p>';
 $('backup-version-list').before(recovery);
 const source=recovery.querySelector('select'),list=recovery.querySelector('.recovery-layers');
 const apply=recovery.querySelector('button'),status=recovery.querySelector('[role=status]');
 const settingsCheck=recovery.querySelector('.recovery-settings');
 const updateButton=()=>{apply.disabled=!records[Number(source.value)]||(!settingsCheck.checked&&!list.querySelector(':checked'));};
 settingsCheck.onchange=updateButton;
 let records=[];
 function showLayers(){
  list.replaceChildren();
  const selected=records[Number(source.value)];
  if(!selected){apply.disabled=true;return;}
  for(const layer of selected.project.layers){
   const label=document.createElement('label'),check=document.createElement('input');
   check.type='checkbox';check.value=layer.id;check.checked=layer.objects.length>0;
   check.onchange=updateButton;
   label.append(check,document.createTextNode(layer.name+'（'+layer.objects.length+' 個物件）'));
   list.append(label);
  }
  updateButton();
 }
 async function load(){
  status.textContent='尋找本機舊版資料…';
  source.replaceChildren();list.replaceChildren();apply.disabled=true;records=[];
  const legacy=await openWorkspaceStorage(()=>{},'',{readOnly:true});
  const rejected=[];
  const read=(storage,key)=>{try{return JSON.parse(storage.getItem(key));}catch{return null;}};
  const add=(name,data)=>{
   try{const project=validateProject(clone(data));records.push({name,project,objects:project.layers.reduce((total,layer)=>total+layer.objects.length,0)});}catch{rejected.push(name);}
  };
  try{const data=JSON.parse(legacy.getItem('map-workspace-project-v2'));if(data){
   data.settings||={};
   const view=read(legacy,'mps-map-view');
   if(view?.center?.length===2&&view.center.every(Number.isFinite)&&Number.isFinite(view.zoom))data.settings.mapView=view;
   const collapsed=legacy.getItem('map-sidebar-collapsed');
   if(collapsed==='true'||collapsed==='false')data.settings.workspacePresentation={openPanels:[...$('workspace').querySelectorAll(':scope>details[id][open]')].map(panel=>panel.id),...data.settings.workspacePresentation,collapsed:collapsed==='true'};
   add('舊版 MPS 最後儲存的工作區',data);
  }}catch{}
  for(const [label,storage] of [['舊版命名專案',legacy],['Google 版命名專案',workspaceStorage]]){
   const library=read(storage,'map-project-library');
   if(Array.isArray(library))for(const entry of library){if(entry?.state)add(label+' · '+entry.name,entry.state);}
  }
  for(const namespace of ['',bundleNamespace]){
   try{
    const store=namespace?backupHistory:await openBackupHistory('');
    for(const record of await store?.list()||[]){
     add((namespace?'Google 版備份':'舊版備份')+' · '+record.name+' · '+backupDate(record.createdAt),record.state);
    }
   }catch{}
  }
  for(const [index,record] of records.entries())source.add(new Option(record.name+'（'+record.project.layers.length+' 圖層／'+record.objects+' 物件）',String(index)));
  if(records[0]?.objects===0){const useful=records.findIndex(record=>record.objects>0);if(useful>=0)source.value=String(useful);}
  status.textContent=records.length?'選取要還原的圖層與設定。':'此瀏覽器找不到舊版工作區或本機備份。可從「從 JSON 還原」載入外部備份。';
  showLayers();
 }
 recovery.addEventListener('toggle',()=>{if(recovery.open)load().catch(e=>{status.textContent=e.message;});});
 source.onchange=showLayers;
 apply.onclick=async()=>{
  const selected=records[Number(source.value)];
  if(!selected)return;
  const chosen=new Set([...list.querySelectorAll(':checked')].map(input=>input.value));
  apply.disabled=true;
  try{
   const base=state;
   const restoreSettings=settingsCheck.checked;
   const incoming={...selected.project,layers:selected.project.layers.filter(layer=>chosen.has(layer.id)),settings:restoreSettings?selected.project.settings:{},instruments:restoreSettings?selected.project.instruments:{}};
   const plan=planProjectImport(base,incoming);
   const keys=plan.filter(item=>item.status!=='same'&&(item.kind==='object'||item.kind==='setting'||item.kind==='layer'&&(item.status==='new'||restoreSettings))).map(item=>item.id);
   if(!keys.length&&!restoreSettings){status.textContent='選取的圖層與設定和目前工作區相同。';return;}
   if(!backupHistory)throw Error('本機備份空間無法使用，請先匯出 JSON。');
   await createBackupVersion('還原圖層與設定前自動保護');
   if(state!==base)throw Error('目前工作區已變更，請重新選擇資料來源。');
   const result=mergeProjectItems(state,incoming,keys,uid);
   snapshot();state=validateProject(result.project);sanitizePreferences();refreshUI();restoreLayout();
   if(restoreSettings){
    restoreCompleteProject();
    const prefs=state.settings.workspacePresentation;if(prefs)collapseWorkspace(!!prefs.collapsed);
    if(state.settings.mapView)workspaceStorage.setItem('mps-map-view',JSON.stringify(state.settings.mapView));
    renderCompass();
   }
   save();
   status.textContent='已找回 '+result.stats.layers+' 個新圖層、'+result.stats.objects+' 個物件'+(restoreSettings?'，並套用所選版本的使用者設定。':'。')+'原有物件已保留。';
   await renderBackupVersions();
  }catch(error){status.textContent='找回未完成。'+error.message;}
  finally{updateButton();}
 };
}

if(typeof document!=='undefined'){
 const workspace=$('workspace'),toolbar=document.querySelector('.toolbar');
 let drag=null,suppressedClick=null;
 function findItem(target,root){
  if(root===toolbar){
   let node=target.closest('button,label,.tool-dropdown,details.layout-group');
   while(node&&node.parentElement!==root&&!node.parentElement?.matches('.layout-group-menu')){
    node=node.parentElement?.closest('button,label,.tool-dropdown,details.layout-group');
   }
   return node&&node.id!=='edit-layout'?{node,header:node,kind:'tool'}:null;
  }
  const header=target.closest('summary');
  const layer=header?.closest('.layer-entry');
  const object=header?.parentElement;
  if(object?.dataset.objectId&&layer)return {node:object,header,kind:'object'};
  if(layer?.dataset.layerId)return {node:layer,header,kind:'layer'};
  if(header?.parentElement.matches('.layer-ui-group'))return {node:header.parentElement,header,kind:'layer-group'};
  const panel=header?.parentElement;
  return panel&&(panel.parentElement===workspace||panel.parentElement?.matches('#workspace .layout-group'))
   ?{node:panel,header,kind:'panel'}:null;
 }
 function clearDrag(){
  if(!drag)return;
  const active=drag;
  drag=null;
  clearTimeout(active.timer);
  cancelAnimationFrame(active.frame);
  active.item.header.classList.remove('layout-held');
  active.destination?.header.classList.remove('layout-drop-before','layout-drop-after','layout-drop-inside');
  if(active.item.header.hasPointerCapture(active.pointer))active.item.header.releasePointerCapture(active.pointer);
 }
 function updateDestination(){
  const {root,item,x,y}=drag;
  const target=document.elementFromPoint(x,y);
  const destination=target&&root.contains(target)&&findItem(target,root);
  const compatible=destination&&destination.node!==item.node&&!item.node.contains(destination.node)&&(destination.kind===item.kind||item.kind==='layer'&&destination.kind==='layer-group'||item.kind==='object'&&destination.kind==='layer');
  const horizontal=root===toolbar&&!document.body.classList.contains('toolbar-layout-editing')&&item.node.parentElement===toolbar;
  const bounds=compatible&&destination.header.getBoundingClientRect();
  const fraction=compatible?(horizontal?(x-bounds.left)/bounds.width:(y-bounds.top)/bounds.height):0;
  const newGroup=compatible&&item.kind===destination.kind&&['layer','panel','tool'].includes(item.kind)&&!item.node.matches('.layout-group')&&!destination.node.closest('.layout-group,.layer-ui-group')&&fraction>.35&&fraction<.65;
  const inside=newGroup||compatible&&(item.kind==='layer'&&destination.kind==='layer-group'||item.kind==='object'&&destination.kind==='layer'||item.kind===destination.kind&&!item.node.matches('.layout-group')&&destination.node.matches('.layout-group')&&fraction>.25&&fraction<.75);
  const before=fraction<.5;
  if(drag.destination?.node===destination?.node&&drag.before===before&&drag.inside===inside&&drag.newGroup===newGroup)return;
  drag.destination?.header.classList.remove('layout-drop-before','layout-drop-after','layout-drop-inside');
  drag.destination=compatible?destination:null;
  drag.before=before;drag.inside=inside;drag.newGroup=newGroup;
  if(compatible)destination.header.classList.add(inside?'layout-drop-inside':before?'layout-drop-before':'layout-drop-after');
 }
 function scrollDuringDrag(){
  const {root,x,y}=drag;
  const nested=root===workspace?document.elementFromPoint(x,y)?.closest('.layer-object-scroll,.layer-group-scroll,#layer-list'):null;
  const scroller=nested&&nested.scrollHeight>nested.clientHeight?nested:root;
  const bounds=scroller.getBoundingClientRect();
  const horizontal=root===toolbar&&!document.body.classList.contains('toolbar-layout-editing');
  const position=horizontal?x:y,start=horizontal?bounds.left:bounds.top,end=horizontal?bounds.right:bounds.bottom;
  if(position>=start-16&&position<=end+16){
   const speed=position<start+32?-6:position>end-32?6:0;
   if(speed){if(horizontal)scroller.scrollLeft+=speed;else{const previous=scroller.scrollTop;scroller.scrollTop+=speed;if(scroller!==root&&scroller.scrollTop===previous)root.scrollTop+=speed}updateDestination()}
  }
  drag.frame=requestAnimationFrame(scrollDuringDrag);
 }
 for(const root of [workspace,toolbar]){
  root.addEventListener('pointerdown',event=>{
   if(!event.isPrimary||event.button!==0||
    event.target.closest('.layout-handles,input,select,textarea,a,.popover')||
    root===workspace&&event.target.closest('button'))return;
   if(root===workspace&&!event.target.closest('.sort-grip'))return;const item=findItem(event.target,root);
   if(!item)return;
   clearDrag();
   suppressedClick=null;
   drag={root,item,pointer:event.pointerId,x:event.clientX,y:event.clientY,held:false};
   drag.timer=setTimeout(()=>{
    drag.held=true;
    item.header.classList.add('layout-held');
    try{item.header.setPointerCapture(event.pointerId)}catch{clearDrag();return}
    drag.frame=requestAnimationFrame(scrollDuringDrag);
   },400);
  });
  root.addEventListener('touchmove',event=>{
   if(drag?.root===root&&drag.held&&event.cancelable)event.preventDefault();
  },{passive:false});
  root.addEventListener('contextmenu',event=>{
   if(drag?.root===root)event.preventDefault();
  });
  root.addEventListener('click',event=>{
   if(event.detail&&suppressedClick?.root===root&&performance.now()<suppressedClick.until){
    suppressedClick=null;
    event.preventDefault();event.stopImmediatePropagation();
   }
  },true);
 }
 window.addEventListener('pointermove',event=>{
  if(drag?.pointer!==event.pointerId)return;
  if(!drag.held&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>9){clearDrag();return}
  if(drag.held){drag.x=event.clientX;drag.y=event.clientY;updateDestination()}
 });
 window.addEventListener('pointerup',event=>{
  if(drag?.pointer!==event.pointerId)return;
  const {root,item,held,destination,before,inside,newGroup}=drag;
  clearDrag();
  if(!held)return;
  suppressedClick={root,until:performance.now()+400};
  if(!destination)return;
  const groupName=newGroup?window.prompt('輸入新群組名稱')?.trim():null;
  if(newGroup&&!groupName)return;
  if(item.kind==='object'){
   const source=getObject(item.node.dataset.objectId);
   const neighbor=destination.kind==='object'?getObject(destination.node.dataset.objectId):null;
   const target=neighbor?.layer||state.layers.find(layer=>layer.id===destination.node.dataset.layerId);
   if(!source||!target||readOnly(source.layer)||readOnly(target)||target!==source.layer&&target.objects.length>=20000)return;
   snapshot();
   source.layer.objects.splice(source.layer.objects.indexOf(source.object),1);
   const index=neighbor?target.objects.indexOf(neighbor.object)+(before?0:1):target.objects.length;
   target.objects.splice(index,0,source.object);
   save();renderLayers();renderObjects();return;
  }
  if(item.kind==='layer'||item.kind==='layer-group'){
   const find=node=>state.layers.find(layer=>layer.id===node.dataset.layerId);
   const members=node=>node.matches('.layer-ui-group')?[...node.querySelectorAll('.layer-entry')].map(find).filter(Boolean):[find(node)].filter(Boolean);
   const moved=members(item.node),target=members(destination.node);
   if(!moved.length||!target.length)return;
   snapshot();
   if(groupName)target[0].uiGroup=groupName;
   if(item.kind==='layer')moved[0].uiGroup=target[0].uiGroup||'';
   state.layers=state.layers.filter(layer=>!moved.includes(layer));
   const reference=before&&!inside?target[0]:target.at(-1);
   state.layers.splice(state.layers.indexOf(reference)+(before&&!inside?0:1),0,...moved);
   save();renderLayers();renderObjects();return;
  }
  if(!item.node.matches('.layout-group')){
   state.settings.layout||={};
   state.settings.layout[item.kind]||={};
   const groups=state.settings.layout[item.kind].groups||={};
   const group=destination.node.closest('.layout-group');
   const member=group?.querySelector(item.kind==='tool'?'.layout-group-menu > *':':scope > details');
   if(groupName)groups[layoutId(destination.node)]=groupName;
   groups[layoutId(item.node)]=groupName||(member&&(inside||group!==destination.node)?groups[layoutId(member)]||'':'');
  }
  if(inside&&!newGroup)(destination.node.querySelector(':scope > .layout-group-menu')||destination.node).append(item.node);
  else if(before)destination.node.before(item.node);else destination.node.after(item.node);
  persistLayout(item.kind);restoreLayout();decorateLayout();
 });
 window.addEventListener('pointercancel',event=>{if(drag?.pointer===event.pointerId)clearDrag()});
 window.addEventListener('blur',clearDrag);
}

if(typeof document!=='undefined'){
 const editor=document.createElement('dialog');
 editor.className='layout-order-dialog';
 editor.setAttribute('aria-labelledby','layout-order-title');
 editor.innerHTML='<form method="dialog"><button aria-label="關閉排序">×</button></form><h2 id="layout-order-title">排序與群組</h2><label>編輯範圍 <select></select></label><p>用 ↑ ↓ 移動。填入相同群組名稱即可合併，清空名稱即可移出群組。</p><div class="layout-order-list"></div>';
 document.body.append(editor);
 const picker=editor.querySelector('select'),list=editor.querySelector('.layout-order-list');
 const workspace=$('workspace'),toolbar=document.querySelector('.toolbar');
 const textOf=node=>(node.dataset.sectionTitle||node.getAttribute('aria-label')||node.title||node.textContent).trim().replace(/\s+/g,' ').slice(0,80);
 const panels=()=>[...workspace.querySelectorAll(':scope > details[id], :scope > .layout-group > details[id]')];
 function scopeItems(scope){
  if(scope==='layers')return state.layers.map(layer=>({id:layer.id,name:layer.name}));
  if(scope==='tool'||scope==='panel'){
   const root=scope==='tool'?toolbar:workspace;
   return [...root.children].flatMap(node=>node.matches('.layout-group')?
    [...(node.querySelector(':scope > .layout-group-menu')||node).children].filter(child=>child.tagName!=='SUMMARY'):[node])
    .filter(node=>scope==='tool'?!node.hidden&&node.id!=='edit-layout'&&node.matches('button,.tool-dropdown,label'):!node.hidden&&node.matches('details[id]'))
    .map(node=>({id:layoutId(node),name:textOf(node.querySelector(':scope > summary, :scope > button[aria-label]')||node),nodes:[node]})).filter(item=>item.name);
  }
  const root=$(scope)?.querySelector(':scope > .section-body');
  if(!root)return [];
  const nodes=[...root.children].flatMap(node=>node.matches('.layout-section-group')?[...node.children].slice(1):[node]);
  const items=[];
  for(let i=0;i<nodes.length;i++){
   const node=nodes[i];
   if(node.hidden||node.matches('input[type="hidden"], input[type="file"], p, .edit-layout-copy, [role="status"]'))continue;
   const next=nodes[i+1];
   const paired=node.matches('label')&&next&&!next.hidden&&(node.htmlFor===next.id&&!!next.id||!node.htmlFor&&!node.querySelector('input,select,button')&&next.matches('input,select,textarea,div[id]'));
   const controls=paired?[node,next]:[node];
   if(paired)i++;
   const identifier=node.id||(paired?next.id:'')||node.querySelector('[id]')?.id;
   const content=node.querySelector(':scope > summary,:scope > legend')||node;
   const name=textOf(content)||identifier;
   if(!name)continue;
   const id=identifier||node.dataset.layoutItem||'label:'+name;
   node.dataset.layoutItem=id;
   if(!items.some(item=>item.id===id))items.push({id,name,nodes:controls});
  }
  return items;
 }
 function settingsFor(scope){
  if(scope==='layers')return {groups:Object.fromEntries(state.layers.map(layer=>[layer.id,layer.uiGroup||'']))};
  state.settings.layout||={};
  if(scope==='tool'||scope==='panel')return state.settings.layout[scope]||={};
  state.settings.layout.sections||={};
  return state.settings.layout.sections[scope]||={};
 }
 function applySection(scope){
  const root=$(scope)?.querySelector(':scope > .section-body');
  if(!root)return;
  const openGroups=new Set([...root.querySelectorAll(':scope > .layout-section-group[open]')].map(group=>group.dataset.groupName));
  const items=scopeItems(scope),preferences=state.settings.layout?.sections?.[scope];
  for(const group of root.querySelectorAll(':scope > .layout-section-group')){
   group.before(...[...group.children].slice(1));group.remove();
  }
  if(!preferences)return;
  const positions=new Map((preferences.order||[]).map((id,index)=>[id,index]));
  items.sort((a,b)=>(positions.get(a.id)??Infinity)-(positions.get(b.id)??Infinity));
  const groups=new Map();
  for(const item of items){
   const name=Object.hasOwn(preferences.groups||{},item.id)?preferences.groups[item.id]:'';
   let container=root;
   if(name){
    if(!groups.has(name)){
     const group=document.createElement('details'),summary=document.createElement('summary');
     group.className='layout-section-group';
     group.dataset.groupName=name;
     group.open=openGroups.has(name);
     summary.textContent=name;
     group.append(summary);root.append(group);groups.set(name,group);
    }
    container=groups.get(name);
   }
   container.append(...item.nodes);
  }
 }
 const restorePreviousLayout=restoreLayout;
 restoreLayout=function(){
  restorePreviousLayout();
  for(const panel of panels())applySection(panel.id);
 };
 restoreLayout();
 function renderOrder(){
  list.replaceChildren();
  const scope=picker.value,items=scopeItems(scope),preferences=settingsFor(scope);
  const layerOrder=scope==='layers',section=!layerOrder&&scope!=='tool'&&scope!=='panel';
  function commit(){
   if(layerOrder){
    snapshot();
    const layers=new Map(state.layers.map(layer=>[layer.id,layer]));
    state.layers=(preferences.order||items.map(item=>item.id)).map(id=>layers.get(id)).filter(Boolean);
    for(const layer of state.layers)layer.uiGroup=preferences.groups[layer.id]||'';
    renderLayers();
   }else if(section)applySection(scope);else restoreLayout();
   save();renderOrder();
  }
  function move(index,delta,groupName){
   const groupOf=item=>Object.hasOwn(preferences.groups||{},item.id)?preferences.groups[item.id]:'';
   const moved=groupName?items.filter(item=>groupOf(item)===groupName):[items[index]];
   const remaining=items.filter(item=>!moved.includes(item));
   const at=Math.min(...moved.map(item=>items.indexOf(item)));
   let destination=Math.max(0,Math.min(remaining.length,at+delta));
   const adjacent=remaining[delta<0?destination:destination-1];
   const neighbor=adjacent&&groupOf(adjacent);
   if(neighbor&&neighbor!==groupOf(moved[0])){
    const indices=remaining.map((item,i)=>groupOf(item)===neighbor?i:-1).filter(i=>i>=0);
    destination=delta<0?indices[0]:indices.at(-1)+1;
   }
   remaining.splice(destination,0,...moved);
   preferences.order=remaining.map(item=>item.id);
   commit();
  }
  function button(glyph,name,action){
   const control=document.createElement('button');control.type='button';control.textContent=glyph;control.setAttribute('aria-label',name);control.onclick=action;return control;
  }
  const renderedGroups=new Set();
  items.forEach((item,index)=>{
   const groupName=Object.hasOwn(preferences.groups||{},item.id)?preferences.groups[item.id]:'';
   if(groupName&&!renderedGroups.has(groupName)){
    renderedGroups.add(groupName);
    const header=document.createElement('div'),name=document.createElement('strong');
    header.className='layout-order-row layout-order-group';name.textContent=groupName;
    header.append(name,button('↑','上移群組 '+groupName,()=>move(index,-1,groupName)),button('↓','下移群組 '+groupName,()=>move(index,1,groupName)));list.append(header);
   }
   const row=document.createElement('div'),name=document.createElement('span'),input=document.createElement('input');
   row.className='layout-order-row';name.textContent=item.name;
   input.value=groupName;
   input.placeholder='群組名稱';
   input.maxLength=40;
   input.setAttribute('aria-label',item.name+' 的群組');
   const applyGroup=()=>{
    const value=input.value.trim();
    if(value===groupName)return;
    preferences.groups||={};
    preferences.order=items.map(entry=>entry.id);
    Object.defineProperty(preferences.groups,item.id,{value,enumerable:true,writable:true,configurable:true});
    commit();
   };
   input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();applyGroup()}});
   row.append(name,button('↑','上移 '+item.name,()=>move(index,-1)),button('↓','下移 '+item.name,()=>move(index,1)),input,button('套用','套用 '+item.name+' 的群組',applyGroup));
   list.append(row);
  });
  if(!items.length)list.textContent='此區塊沒有可排序的項目。';
 }
 picker.onchange=renderOrder;
 function openOrder(scope){
  picker.replaceChildren(new Option('工具列','tool'),new Option('工作空間區塊','panel'),new Option('我的圖層','layers'),...panels().map(panel=>new Option('區塊內 · '+textOf(panel.querySelector('summary')),panel.id)));
  picker.value=scope;renderOrder();editor.showModal();
 }
 $('edit-layout').onclick=()=>openOrder('tool');
 for(const control of document.querySelectorAll('.edit-layout-copy'))control.onclick=()=>openOrder(control.closest('#layers-panel')?'layers':'panel');
 const workspaceOrder=document.createElement('button');
 workspaceOrder.type='button';
 workspaceOrder.className='workspace-order-button';
 workspaceOrder.textContent='排序與群組';
 workspaceOrder.onclick=()=>openOrder('panel');
 workspace.querySelector('.workspace-heading').after(workspaceOrder);
}

if(typeof document!=='undefined'){
 const toolbar=document.querySelector('.toolbar');
 const compact=matchMedia('(max-width: 720px), (max-height: 500px) and (pointer: coarse)');
 const fixedToggle=$('workspace-toggle');
 function placeWorkspaceToggle(){
  if(compact.matches){
   if(fixedToggle.parentElement!==toolbar.parentElement)toolbar.before(fixedToggle);
  }else if(!toolbar.contains(fixedToggle)){toolbar.prepend(fixedToggle);restoreLayout();}
 }
 const scrollTools=document.createElement('button');
 scrollTools.type='button';
 scrollTools.className='toolbar-scroll-next';
 scrollTools.textContent='›';
 scrollTools.setAttribute('aria-label','向右捲動工具列');
 scrollTools.onclick=()=>toolbar.scrollBy({left:Math.max(110,toolbar.clientWidth*.7),behavior:'smooth'});
 toolbar.after(scrollTools);
 function updateToolbarScroll(){
  const max=toolbar.scrollWidth-toolbar.clientWidth;
  scrollTools.hidden=max-toolbar.scrollLeft<4;
 }
 toolbar.addEventListener('scroll',updateToolbarScroll,{passive:true});
 if(typeof ResizeObserver==='function')new ResizeObserver(updateToolbarScroll).observe(toolbar);
 window.addEventListener('resize',updateToolbarScroll,{passive:true});
 compact.addEventListener?.('change',()=>{placeWorkspaceToggle();updateToolbarScroll();renderInstruments();renderAxes();updateOperationGuide()});
 placeWorkspaceToggle();updateToolbarScroll();
 if(new URLSearchParams(location.search).has('embedded')&&compact.matches){document.body.classList.add('collapsed');$('workspace').inert=true;fixedToggle.setAttribute('aria-expanded','false')}
 const pill=document.createElement('div');
 pill.className='mobile-drawing-actions';
 pill.setAttribute('aria-label','繪圖操作');
 pill.innerHTML='<button type="button">↶ 復原</button><button type="button">× 取消</button><button type="button">✓ 完成</button>';
 const [undo,cancel,finish]=pill.children;
 undo.onclick=()=>['line','polygon'].includes(tool)&&draftPoints.length?(draftPoints.pop(),redrawDraft()):$('undo').click();
 cancel.onclick=()=>$('cancel').click();
 finish.onclick=()=> $('finish').click();
 map.getContainer().parentElement.append(pill);
 function paintDrawingControls(){
  pill.hidden=!useDrawingBar()||!['line','polygon','tape','free'].includes(tool);
  finish.hidden=$('finish').hidden;
  finish.disabled=draftPoints.length<(tool==='polygon'?3:2);
  undo.disabled=tool==='free'?$('undo').disabled:!(draftPoints.length||tapeStart);
 }
 const previousGuide=updateOperationGuide;
 updateOperationGuide=function(){
  previousGuide();
  paintDrawingControls();

 };
 paintDrawingControls();
 $('print-map').addEventListener('click',()=>requestAnimationFrame(()=>{printDialog.scrollTop=0}));
}

function planningPoint(latlng){
 const candidates=visibleSnapPoints();
 const match=nearestRulerSnap(latlng,candidates,p=>map.latLngToContainerPoint(p),null,20);
 return match?[...match.position]:[latlng.lat,standardLongitude(latlng.lng),0];
}
const detourLayer=L.layerGroup().addTo(map);
const detourBar=document.createElement('div');
detourBar.className='detour-bar';detourBar.hidden=true;
detourBar.innerHTML='<span>拖曳菱形插入航線折點</span><button type="button">完成</button><button type="button">取消</button>';
$('map').parentElement.append(detourBar);
function editJourney(points,done){
 const working=points.map(point=>[...point]);
 detourBar.hidden=false;
 const close=()=>{detourLayer.clearLayers();detourBar.hidden=true;clearDetour=()=>{};};
 clearDetour=close;
 const [finish,cancel]=detourBar.querySelectorAll('button');
 finish.onclick=()=>{close();done(working);};
 cancel.onclick=()=>{close();done(points);};
 const paint=()=>{
  detourLayer.clearLayers();
  const line=L.polyline(working,{color:'#37b6a3',weight:3,interactive:false}).addTo(detourLayer);
  for(let i=1;i<working.length;i++){
   const a=working[i-1],b=working[i];
   const lng=b[1]+360*Math.round((a[1]-b[1])/360);
   const mid=[(a[0]+b[0])/2,standardLongitude((a[1]+lng)/2)];
   const handle=L.marker(mid,{draggable:true,bubblingMouseEvents:false,icon:L.divIcon({className:'detour-handle',iconSize:[18,18]}),title:'拖曳插入折點'}).addTo(detourLayer);
   handle.on('drag',()=>line.setLatLngs([...working.slice(0,i),handle.getLatLng(),...working.slice(i)]));
   handle.on('dragend',()=>{working.splice(i,0,planningPoint(handle.getLatLng()));paint();});
  }
 };
 paint();
}
async function journeyExcel(points){
 await loadPrintScript('vendor/jszip.min.js','JSZip');
 const rows=points.map(([lat,lng,alt],i)=>['航線','航行計畫','點 '+(i+1),dms(lat,true),dms(lng,false),lat,lng,alt??0]);
 const file=await coordinateWorkbook(rows,window.JSZip);
 download(file,'MPS-route.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
async function journeyPDF(points,legs,gs){
 await loadPrintScript('vendor/jspdf.umd.min.js','jspdf');
 const pdf=new window.jspdf.jsPDF(),lines=['MPS Route Plan','Start: '+points[0][0].toFixed(5)+', '+points[0][1].toFixed(5),gs||'No wind calculation','Leg   Destination (lat, lon)        Course       Distance / ETE'];
 legs.forEach((leg,i)=>lines.push((i+1)+'       '+points[i+1][0].toFixed(5)+', '+points[i+1][1].toFixed(5)+'       '+leg.heading+'       '+leg.distance+(leg.minutes===null?'':' / '+leg.minutes+' min')));
 lines.push('Total: '+formatDistance(legs.reduce((sum,leg)=>sum+leg.metres,0)));
 for(const [i,leg] of legs.entries())if(leg.nav)lines.push('Leg '+(i+1)+' '+leg.nav);
 pdf.setFont('courier');pdf.setFontSize(11);
 lines.forEach((line,index)=>{if(index&&index%40===0)pdf.addPage();pdf.text(line.replaceAll('°',' deg '),12,15+index%40*6);});
 download(pdf.output('blob'),'MPS-route.pdf','application/pdf');
}
finishJourney=setupReviewTools({
  document,map,settings:()=>state.settings,activeLayer,download,exportKML,toast,
  formatDistance,navigationReadout,escapeXML,editJourney,journeyExcel,journeyPDF,exportBrief,saveDraft,appendNote:text=>{const note=state.settings.scratchpad??={text:'',strokes:[]};const value=[note.text,text].filter(Boolean).join('\n');if(value.length>20000)throw Error('筆記超過 20000 字');note.text=value;refreshScratchpad();save()},
  startJourney(){setTool('line');journeyDraft=true;updateOperationGuide();document.querySelector('[data-tool=line]')?.classList.remove('active');$('review-journey').classList.add('active');toast('逐點選取測距位置，按完成查看分段航向與時間');},
  saveJourney(points){if(readOnly(activeLayer()))return;addObject('line',points,'多段測距');toast('已儲存多段測距線');},
  importObjects(name,objects){
   const next=structuredClone(state),layer={id:uid(),name,visible:true,objects:objects.map(object=>({color:state.settings.color,...object,id:uid()}))};
   next.layers.push(layer);next.activeLayerId=layer.id;
   const checked=validateProject(next);
   snapshot();state=checked;selected=null;$('editor-panel').hidden=true;refreshUI();save('已匯入 '+objects.length+' 個物件');
  }
});

refreshScratchpad=installScratchpad({document,settings:()=>state.settings,save,toolbar:document.querySelector('.toolbar'),icon:reviewIcon('free')});
installToolbarHints(document);

refreshChecklist=installChecklist({document,settings:()=>state.settings,save,toolbar:document.querySelector('.toolbar'),icon:reviewIcon('check'),download,toast});

const captionSetting=document.createElement('label');
captionSetting.innerHTML='<input type="checkbox"> 顯示工具列文字標籤';
$('settings-panel').querySelector('.section-body').append(captionSetting);
const captionInput=captionSetting.querySelector('input');
refreshToolCaptions=()=>{
 captionInput.checked=state.settings.toolbarCaptions??true;
 document.body.classList.toggle('toolbar-captions',captionInput.checked);
 for(const tool of document.querySelectorAll('.toolbar button.icon-button,#workspace-toggle')){
  const name=(tool.getAttribute('aria-label')||tool.title||'').split(/[：:（]/)[0];
  if(name)tool.dataset.caption=name;
 }
};
captionInput.onchange=()=>{state.settings.toolbarCaptions=captionInput.checked;refreshToolCaptions();save();};
refreshToolCaptions();

const waypointRingLayer=L.layerGroup().addTo(map);
refreshWaypointRings=()=>{
 waypointRingLayer.clearLayers();
 const pins=state.settings.waypointRings;
 if(!Array.isArray(pins))return;
 for(const pin of pins.slice(0,200)){
  if(!Array.isArray(pin?.position)||!pin.position.every(Number.isFinite)||pin.position.length!==2||Math.abs(pin.position[0])>90||Math.abs(pin.position[1])>180)continue;
  const marker=L.marker(pin.position);
  addPointRadius(waypointRingLayer,{color:'#6ed7bd'},{color:'#6ed7bd',pointRadiusM:pin.rings?.[0]?.visible===false?null:pin.rings?.[0]?.metres,pointRings:pin.rings?.slice?.(1)},marker);
 }
};
refreshWaypointRings();
const ringsTool=uxButton('waypoint-rings-tool','距離圈：選取已顯示的航點或標記',reviewIcon('color'));
const ringDialog=document.createElement('dialog');
ringDialog.innerHTML='<form><h2>航點距離圈</h2><p></p><div class="ring-list"></div><div class="row"><button type="button">取消</button><button>套用</button></div></form>';
document.body.append(ringDialog);
ringDialog.querySelector('button').onclick=()=>ringDialog.close();
let ringSelection=null,ringPick=false;
function stopRingPick(){
 ringPick=false;ringsTool.setAttribute('aria-pressed','false');$('map').style.cursor='grab';
}
ringsTool.onclick=()=>{
 if(ringPick){stopRingPick();return;}
 setTool('pan');ringPick=true;ringsTool.setAttribute('aria-pressed','true');
 $('map').style.cursor='crosshair';toast('在地圖點選一個已顯示的航點或標記');
};
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&ringPick)stopRingPick();});
$('map').addEventListener('click',event=>{
 if(!ringPick||event.target.closest?.('button,a,input,.leaflet-control,.leaflet-popup'))return;
 event.stopImmediatePropagation();
 const candidates=state.settings.fixes?waypointPicker.getVisiblePoints().map(p=>({name:p.name,position:p.position,id:p.id})):[];
 for(const layer of state.layers)if(layer.visible)for(const object of layer.objects){
  if(object.type==='point'&&object.visible!==false)candidates.push({name:object.name,position:object.points[0],object:object.id});
 }
 const found=nearestRulerSnap(map.mouseEventToLatLng(event),candidates,p=>map.latLngToContainerPoint(p),null,22);
 if(!found){toast('請靠近已顯示的航點或標記再點選');return;}
 stopRingPick();
 if(found.object){selectObject(found.object);$('object-point-radius').focus();return;}
 ringSelection=found;
 const old=state.settings.waypointRings?.find?.(pin=>pin.id===found.id),unit=state.settings.unit;
 ringDialog.querySelector('p').textContent=found.name+' · '+unit.toUpperCase();
 const list=ringDialog.querySelector('.ring-list');list.replaceChildren();
 for(let index=0;index<3;index++){
  const row=document.createElement('div');row.className='ring-fields';
  row.innerHTML='<label>第 '+(index+1)+' 圈 <input type="number" min="0" step="any" inputmode="decimal"></label><label><input type="checkbox"> 顯示</label>';
  const number=row.querySelector('[type=number]'),value=old?.rings?.[index];
  number.value=value?String(Number((value.metres/factor(unit)).toPrecision(12))):'';
  number.dataset.initial=number.value;number.dataset.metres=value?.metres??'';
  row.querySelector('[type=checkbox]').checked=value?.visible!==false;list.append(row);
 }
 ringDialog.showModal();
},true);
refreshToolCaptions();
ringDialog.querySelector('form').onsubmit=event=>{
 event.preventDefault();
 const rings=[...ringDialog.querySelectorAll('.ring-fields')].map(row=>{
  const number=row.querySelector('[type=number]');
  if(!number.value)return null;
  return {metres:number.value===number.dataset.initial?Number(number.dataset.metres):number.valueAsNumber*factor(state.settings.unit),visible:row.querySelector('[type=checkbox]').checked};
 });
 if(rings.some(ring=>ring&&!(ring.metres>0&&ring.metres<=10000000))){toast('距離圈半徑須大於 0 且不超過 10,000 公里');return;}
 const records=(Array.isArray(state.settings.waypointRings)?state.settings.waypointRings:[]).filter(pin=>pin.id!==ringSelection.id);
 if(rings.some(Boolean)&&records.length>=200){toast('最多可設定 200 個航點的距離圈');return;}
 if(rings.some(Boolean))records.push({id:ringSelection.id,position:ringSelection.position.slice(0,2),rings});
 state.settings.waypointRings=records;refreshWaypointRings();save();ringDialog.close();
};

const distanceElements='.leaflet-tooltip:is(.mps-label-distance,.distance-label,.distance-drag-target)';
const avoidProtractor=frameTask(()=>{
 const dial=$('protractor'),entries=[...$('map').querySelectorAll(distanceElements)];
 if(dial.hidden){
  for(const label of entries)label.style.removeProperty('--protractor-avoidance');
  return;
 }
 const area=$('map').getBoundingClientRect(),circle=dial.getBoundingClientRect();
 const cx=(circle.left+circle.right)/2,cy=(circle.top+circle.bottom)/2,radius=Math.min(circle.width,circle.height)/2;
 const moves=entries.map(label=>{
  const box=label.getBoundingClientRect(),previous=parseFloat(label.style.getPropertyValue('--protractor-avoidance'))||0;
  const top=box.top-previous,bottom=box.bottom-previous;
  const dx=Math.max(box.left-cx,cx-box.right,0),dy=Math.max(top-cy,cy-bottom,0);
  if(dx*dx+dy*dy>radius*radius)return [label,0];
  const above=Math.floor(circle.top-5-bottom),below=Math.ceil(circle.bottom+5-top);
  const fitsAbove=top+above>=area.top+5,fitsBelow=bottom+below<=area.bottom-30;
  return [label,fitsAbove&&(!fitsBelow||Math.abs(above)<=below)?above:fitsBelow?below:0];
 });
 for(const [label,dy] of moves)label.style.setProperty('--protractor-avoidance',dy+'px');
});
const renderBeforeAvoidance=renderInstruments;
renderInstruments=function(){renderBeforeAvoidance();avoidProtractor();};
map.on('tooltipopen moveend zoomend resize',avoidProtractor);
avoidProtractor();

Promise.all([initialDataReady,facilityDataReady]).then(([base,facilities])=>{if(base&&facilities)document.documentElement.dataset.offlineReady='true';});

const cross=document.createElement('span'),crossControls=document.createElement('div');
cross.className='center-plot-cross';cross.textContent='┼';cross.setAttribute('aria-hidden','true');
crossControls.className='center-plot-controls';
crossControls.innerHTML='<output></output> <button type="button">＋落點</button>';
cross.hidden=crossControls.hidden=true;
$('map').parentElement.append(cross,crossControls);
let crossLast=null,crossRevision=0;
function crossPosition(){const p=map.getCenter();return [p.lat,standardLongitude(p.lng),0];}
function paintCross(){
 if(cross.hidden)return;
 const position=crossPosition(),out=crossControls.querySelector('output');
 const course=crossLast?((bearing(crossLast,position)+360)%360).toFixed(0)+'°T · '+formatDistance(distance(crossLast,position)):'';
 const text=[pair(position),course].filter(Boolean).join(' · '),revision=++crossRevision;
 out.textContent=text;
 void offlineTileHeight(position[0],position[1]).then(tile=>{
  if(revision!==crossRevision||cross.hidden)return;
  const hit=tile||lookupOfflineHeight(position[0],position[1]);
  if(hit)out.textContent=text+' · '+altitudeText(hit.elevation);
 }).catch(()=>{});
}
const crossTool=uxButton('center-plot-tool','準星落點',reviewIcon('point'));
crossTool.onclick=()=>{
 cross.hidden=crossControls.hidden=!cross.hidden;
 crossTool.setAttribute('aria-pressed',String(!cross.hidden));crossLast=null;
 paintCross();
};
crossControls.querySelector('button').onclick=()=>{
 const point=crossPosition();crossLast=point;
 if(tool==='line'||tool==='polygon'){draftPoints.push(point);redrawDraft();}
 else {if(readOnly(activeLayer()))return;const pin=addObject('point',[point]);toast('已新增 '+pin.name+' · '+activeLayer().name)}
 paintCross();
};
map.on('moveend zoomend',paintCross);

function selectedMeasurement(){
 const object=getObject()?.object;
 if(object?.type==='line'&&object.points.length>=2)return object.points;
 return profileRuler?.getPoints()||[];
}
function profileSamples(points){
 const samples=[{point:points[0],metres:0}];let total=0;
 for(let index=1;index<points.length;index++){
  const a=points[index-1],b=points[index],leg=distance(a,b),steps=Math.ceil(leg/926);
  if(samples.length+steps>1000)throw Error('剖面最多採樣 1,000 點，請選擇較短的航段。');
  for(let n=1;n<=steps;n++){
   const metres=Math.min(n*926,leg);
   samples.push({point:n===steps?b:destination(a,bearing(a,b),metres),metres:total+metres});
  }
  total+=leg;
 }
 return samples;
}
async function openTerrainProfile(){
 const points=selectedMeasurement();
 if(points.length<2){toast('請先選取線段，或開啟雙點量尺');return;}
 try{
  const samples=profileSamples(points),dialog=document.createElement('dialog');
  dialog.innerHTML='<form method="dialog"><button>關閉</button></form><h2>離線地形剖面</h2><label>預計高度 <input type="number" step="any" inputmode="decimal"></label><label>地形高差提示門檻 <input type="number" min="0" step="any" inputmode="decimal" value="0"></label><p role="status"></p><svg class="mobile-profile" viewBox="0 0 620 190" aria-label="沿線地形剖面"></svg>';
  const text=dialog.querySelector('p'),svg=dialog.querySelector('svg'),[alt,margin]=dialog.querySelectorAll('input');
  const feet=state.settings.altitudeUnit!=='m';
  alt.closest('label').firstChild.textContent+='（'+(feet?'ft':'m')+'） ';
  margin.closest('label').firstChild.textContent+='（'+(feet?'ft':'m')+'） ';
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal();
  text.textContent='讀取已下載的高程資料…';
  for(let i=0;i<samples.length&&dialog.open;i+=16){
   await Promise.all(samples.slice(i,i+16).map(async sample=>{
    const [lat,lng]=sample.point,hit=await offlineTileHeight(lat,lng)||lookupOfflineHeight(lat,lng);
    sample.elevation=hit?.elevation;
   }));
   text.textContent='讀取 '+Math.min(samples.length,i+16)+'／'+samples.length+' 點';
  }
  if(!dialog.open)return;
  const values=samples.map(sample=>sample.elevation).filter(Number.isFinite);
  const total=samples.at(-1).metres;
  if(!values.length||total<=0){text.textContent='此範圍沒有可用的離線地形資料。';return;}
  const high=Math.max(...values),low=Math.min(...values),range=Math.max(1,high-low);
  const paint=()=>{
   const planned=alt.valueAsNumber*(feet ? 0.3048 : 1),limit=margin.valueAsNumber*(feet ? 0.3048 : 1);
   svg.replaceChildren();
   const x=p=>12+p.metres/total*596,y=p=>175-(p.elevation-low)/range*155;
   let caution=0;
   for(let i=1;i<samples.length;i++){
    const a=samples[i-1],b=samples[i];
    if(!Number.isFinite(a.elevation)||!Number.isFinite(b.elevation))continue;
    const line=document.createElementNS(svg.namespaceURI,'line'),alert=Number.isFinite(planned)&&Number.isFinite(limit)&&planned-Math.max(a.elevation,b.elevation)<limit;
    if(alert)caution++;
    for(const [key,value] of Object.entries({x1:x(a),y1:y(a),x2:x(b),y2:y(b),stroke:alert?'#e34f4f':'#3ab59c','stroke-width':3}))line.setAttribute(key,value);
    svg.append(line);
   }
   text.textContent='最高採樣點 '+altitudeText(high)+' · '+formatDistance(total)+' · 缺值 '+(samples.length-values.length)+' 點'+(Number.isFinite(planned)?' · 低於設定高差 '+caution+' 段':'')+'。剖面僅反映採樣點與已下載圖磚。';
  };
  alt.oninput=margin.oninput=paint;paint();
 }catch(error){toast(error.message);}
}
uxButton('terrain-profile-tool','離線地形剖面',reviewIcon('journey')).onclick=openTerrainProfile;

const gpsHud=document.createElement('output');gpsHud.className='civil-gps-readout';gpsHud.hidden=true;
let gpsProximity=null;
$('map').parentElement.append(gpsHud);
const wakeLabel=document.createElement('label');
wakeLabel.innerHTML='<input type="checkbox"> 定位時保持螢幕恆亮';
locationSwitch.closest('fieldset')?.append(wakeLabel);
const wakeToggle=wakeLabel.querySelector('input');
let wakeLock=null,wakePending=false;
async function syncWakeLock(){
 const enabled=wakeToggle.checked&&locationSwitch.checked&&!document.hidden;
 if(!enabled){const lock=wakeLock;wakeLock=null;await lock?.release();return;}
 if(wakePending||wakeLock&&!wakeLock.released)return;
 wakePending=true;
 try{
  if(!navigator.wakeLock)throw Error('此裝置未提供螢幕恆亮');
  wakeLock=await navigator.wakeLock.request('screen');
  if(!wakeToggle.checked||!locationSwitch.checked)await wakeLock.release();
 }catch(error){wakeToggle.checked=false;toast(error.message);}
 finally{wakePending=false;}
}
wakeToggle.onchange=syncWakeLock;
document.addEventListener('visibilitychange',syncWakeLock);
updateCivilGps=coords=>{
 gpsHud.hidden=!coords;
 void syncWakeLock();
 if(!coords)return;
 const values=[];
 if(Number.isFinite(coords.speed))values.push((coords.speed*3600/1852).toFixed(1)+' KT');
 if(Number.isFinite(coords.heading))values.push(Math.round(coords.heading)%360+'°T');
 if(Number.isFinite(coords.altitude))values.push(altitudeText(coords.altitude));
 if(gpsProximity){
  const metres=distance([coords.latitude,coords.longitude],gpsProximity.point);
  values.push(gpsProximity.name+' '+formatDistance(metres));
  if(metres<=gpsProximity.metres&&!gpsProximity.inside){
   toast('已接近 '+gpsProximity.name);navigator.vibrate?.(180);
  }
  gpsProximity.inside=metres<=gpsProximity.metres;
 }
 const route=selectedMeasurement();
 if(route.length>=2){
  const [lat,lng]=[coords.latitude,coords.longitude],p=[lat,lng];
  let nearest=Infinity;
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],leg=distance(a,b),radial=distance(a,p),delta=rad(bearing(a,p)-bearing(a,b));
   const cross=Math.asin(Math.max(-1,Math.min(1,Math.sin(radial/6371008.8)*Math.sin(delta))))*6371008.8;
   const along=Math.atan2(Math.sin(radial/6371008.8)*Math.cos(delta),Math.cos(radial/6371008.8))*6371008.8;
   nearest=Math.min(nearest,along<0?radial:along>leg?distance(b,p):Math.abs(cross));
  }
  if(Number.isFinite(nearest))values.push('距航線 '+formatDistance(nearest));
 }
 gpsHud.textContent=values.join(' · ')||'已取得 GPS 位置';
};

function addPermanentRings(name,point){
 const dialog=document.createElement('dialog');
 dialog.innerHTML='<form><h2>建立距離環</h2><label>半徑（以逗號分隔） <input required placeholder="10, 25, 50"></label><label>起方位（°T，可留空） <input type="number" min="0" max="360" step="any"></label><label>終方位（°T，可留空） <input type="number" min="0" max="360" step="any"></label><p role="status"></p><div class="row"><button type="button">取消</button><button>建立</button></div></form>';
 const status=dialog.querySelector('p'),[radii,start,end]=dialog.querySelectorAll('input');
 status.textContent=name+' · '+state.settings.unit.toUpperCase();
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.querySelector('form').onsubmit=event=>{
  event.preventDefault();
  const entries=[...new Set(radii.value.split(/[,，]/).map(x=>Number(x.trim())))];
  const unit=factor(state.settings.unit);
  if(entries.length>8||entries.some(n=>!(n>0&&n*unit<=10000000))){
   status.textContent='請輸入 1–8 組正半徑，每組最多 10,000 公里。';return;
  }
  const sector=start.value!==''||end.value!=='';
  if(sector&&(!Number.isFinite(start.valueAsNumber)||!Number.isFinite(end.valueAsNumber)||(end.valueAsNumber-start.valueAsNumber)%360===0)){
   status.textContent='扇形須填入兩個不同方向的方位。';return;
  }
  const first=sector?start.valueAsNumber:0,sweep=sector?(end.valueAsNumber-first+360)%360:360;
  if(readOnly(activeLayer()))return;snapshot();const layer=activeLayer();layer.visible=true;
  for(const value of entries){
   const geometry=Array.from({length:121},(_,i)=>destination(point,first+i*sweep/120,value*unit));
   if(sector)geometry.unshift(point.slice(0,3));
   else geometry.pop();
   const object={id:uid(),type:'polygon',points:geometry,name:name+' · '+formatDistance(value*unit),color:state.settings.color,
    compassArc:{kind:sector?'sector':'ring',center:[...point],radiusM:value*unit,start:first,sweep},description:sector?'方位 '+first+'°T → '+end.valueAsNumber+'°T':'距離環'};
   layer.objects.push(object);
  }
  layer.areaNames=true;
  renderObjects();renderLayers();save();dialog.close();
 };
 document.body.append(dialog);dialog.showModal();
}
appendPointTools=(node,name,point,allowProximity=false)=>{
 const row=document.createElement('div');row.className='row';
 const ring=document.createElement('button');ring.type='button';ring.textContent='建立距離環';
 ring.onclick=()=>{map.closePopup();addPermanentRings(name,point);};
 row.append(ring);
 if(allowProximity){
  const alert=document.createElement('button');alert.type='button';alert.textContent='設定接近提示';
  alert.onclick=()=>{
   const entered=prompt('接近 '+name+' 的提示距離（NM），輸入 0 可清除','5');
   if(entered===null)return;
   const nm=Number(entered);
   if(!entered.trim()||!Number.isFinite(nm)||nm<0||nm>100){toast('請輸入 0–100 NM');return;}
   gpsProximity=nm?{name,point,metres:nm*1852,inside:false}:null;
   toast(nm?'已設定接近提示':'已清除接近提示');
  };
  row.append(alert);
 }
 node.append(row);
};

const corridorButton=uxButton('map-corridor-tool','線段緩衝區',reviewIcon('polygon'));
corridorButton.onclick=()=>{
 const points=selectedMeasurement();
 if(points.length<2){toast('請先選取線段，或開啟雙點量尺');return;}
 const form=document.createElement('dialog');
 form.innerHTML='<form><h2>線段緩衝區</h2><label>單側寬度 <input type="number" required min="0" step="any" value="5"></label><p></p><button type="button">取消</button> <button>建立圖層物件</button></form>';
 form.querySelector('p').textContent='單位 '+state.settings.unit.toUpperCase();
 form.querySelector('button[type=button]').onclick=()=>form.close();
 form.addEventListener('close',()=>form.remove(),{once:true});
 form.querySelector('form').onsubmit=event=>{
  event.preventDefault();
  const width=form.querySelector('input').valueAsNumber*factor(state.settings.unit);
  if(!(width>0&&width<=185200)){form.querySelector('p').textContent='單側寬度須大於 0 且不超過 100 NM';return;}
  const left=[],right=[];
  for(let i=0;i<points.length;i++){
   const current=points[i],incoming=i?bearing(points[i-1],current):bearing(current,points[i+1]);
   const outgoing=i+1<points.length?bearing(current,points[i+1]):incoming;
   const delta=((outgoing-incoming+540)%360)-180,course=incoming+delta/2,offset=width/Math.max(.4,Math.cos(rad(delta/2)));
   left.push(destination(current,course-90,offset));right.push(destination(current,course+90,offset));
  }
  if(readOnly(activeLayer()))return;addObject('polygon',left.concat(right.reverse()),'線段緩衝區','單側 '+formatDistance(width)+'，依各航段方向近似產生');
  form.close();
 };
 document.body.append(form);form.showModal();
};

const captureCard=uxButton('map-card-tool','匯出地圖座標圖卡',reviewIcon('download'));
async function captureMap(report){
 const host=$('map').parentElement,center=crossPosition(),stamp=new Date();
 report(15,'準備地圖畫面');
 await loadPrintScript('vendor/html2canvas.min.js','html2canvas');
 const canvas=await window.html2canvas(host,{scale:2,useCORS:true,onclone(doc){const copy=doc.getElementById('map').parentElement;
  // Normalize Leaflet translations before html2canvas computes SVG and tile bounds.
  for(const el of copy.querySelectorAll('.leaflet-map-pane,.leaflet-tile-container,.leaflet-tile,.leaflet-pane>svg,.leaflet-pane>canvas,.leaflet-tooltip,.leaflet-marker-icon')){
   const style=doc.defaultView.getComputedStyle(el);
   if(style.transform==='none')continue;
   const m=new DOMMatrix(style.transform);
   if(m.a!==1||m.d!==1||m.b||m.c)continue;
   el.style.left=((parseFloat(style.left)||0)+m.e)+'px';
   el.style.top=((parseFloat(style.top)||0)+m.f)+'px';
   el.style.transform='none';
  }
 },ignoreElements:el=>el.matches('.leaflet-control-zoom,.scratchpad-panel,.detour-bar,#toast,.center-plot-controls')});
 const ctx=canvas.getContext('2d'),label=pair(center)+'  |  '+stamp.toISOString();
 ctx.font='20px system-ui';ctx.textBaseline='middle';
 const width=Math.min(ctx.measureText(label).width+24,canvas.width),top=canvas.height-38;
 ctx.fillStyle='#102531';ctx.fillRect(0,top,width,38);ctx.fillStyle='#fff';ctx.fillText(label,10,top+19,width-20);return canvas;}
captureCard.onclick=()=>processing('產生地圖圖卡',async report=>{const stamp=new Date(),canvas=await captureMap(report);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 if(!blob)throw Error('無法產生 PNG 圖卡');
 download(blob,'MPS-map-'+stamp.toISOString().replace(/[:.]/g,'-')+'.png','image/png');report(100);
}).catch(error=>toast(error.message));

refreshToolCaptions();

const fullscreenButton=document.createElement('button');
fullscreenButton.type='button';
fullscreenButton.id='fullscreen-toggle';
fullscreenButton.className='icon-button';
fullscreenButton.textContent='⛶';
document.querySelector('.toolbar').append(fullscreenButton);
function updateFullscreenButton(){
 const active=!!document.fullscreenElement;
 const label=active?'退出全螢幕':'進入全螢幕';
 fullscreenButton.title=label;
 fullscreenButton.setAttribute('aria-label',label);
 fullscreenButton.setAttribute('aria-pressed',String(active));
 fullscreenButton.disabled=!active&&(!document.fullscreenEnabled||typeof document.documentElement.requestFullscreen!=='function');
 if(fullscreenButton.disabled)fullscreenButton.title='此瀏覽器不支援網頁全螢幕';
}
fullscreenButton.onclick=async()=>{
 fullscreenButton.disabled=true;
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
 }catch{
  toast('無法切換全螢幕，請確認瀏覽器允許此操作。');
 }finally{updateFullscreenButton()}
};
document.addEventListener('fullscreenchange',updateFullscreenButton);
updateFullscreenButton();

// Apply saved groups once all dynamically created tools have registered.
restoreLayout();
refreshToolCaptions();

// Keep the existing print actions as the single path for toolbar and settings changes.
const previewPrint=$('print-preview'),downloadPrint=$('print-download');
const primaryPrint=document.createElement('button');
primaryPrint.id='print-next';primaryPrint.className='primary';
previewPrint.before(primaryPrint);
previewPrint.hidden=true;downloadPrint.hidden=true;lockPrintButton.hidden=true;
const adjustRange=document.createElement('button');
adjustRange.textContent='重新調整範圍';adjustRange.hidden=true;
primaryPrint.after(adjustRange);
adjustRange.onclick=()=>lockPrintButton.click();
function currentPrintAction(){
 if(!pdfPreview||!livePrintRoot)return previewPrint;
 return printRangeLocked?downloadPrint:lockPrintButton;
}
function syncPrintAction(){
 const action=currentPrintAction();
 const text=action===previewPrint?'產生預覽':action===lockPrintButton?'確認範圍':'下載 PDF';
 if(primaryPrint.textContent!==text)primaryPrint.textContent=text;
 const ready=action===previewPrint||(livePrintRoot.dataset.basemapReady==='true'&&livePrintRoot.dataset.spatialReady==='true');
 const disabled=action.disabled||previewPrint.disabled||!ready;
 if(primaryPrint.disabled!==disabled)primaryPrint.disabled=disabled;
 adjustRange.hidden=action!==downloadPrint;
}
primaryPrint.onclick=()=>{syncPrintAction();if(!primaryPrint.disabled)currentPrintAction().click();};
new MutationObserver(syncPrintAction).observe(printDialog,{subtree:true,attributes:true,attributeFilter:['open','disabled','aria-pressed','data-basemap-ready','data-spatial-ready']});
syncPrintAction();

const hoverCard=document.createElement('div');
hoverCard.className='map-hover-card';hoverCard.hidden=true;
hoverCard.setAttribute('role','tooltip');
const hoverHost=map.getContainer();
hoverHost.parentElement.append(hoverCard);
const hoverLayers=new WeakSet();
const hoverElements=new WeakMap();
const connectedTouches=new Set();
let lastTouchAt=-Infinity,lastMousePointerAt=-Infinity;
const mousePreference=document.createElement('label');
mousePreference.innerHTML='<input type="checkbox"> 外接滑鼠相容模式';
const mouseStatus=document.createElement('small');
mouseStatus.textContent='等待滑鼠移動';
const pointerProbe=document.createElement('button'),pointerReport=document.createElement('output');
pointerProbe.type='button';pointerProbe.textContent='測試滑鼠事件';
pointerReport.className='mouse-event-report';pointerReport.hidden=true;
hoverHost.parentElement.append(pointerReport);
const initialPointerCounts={raw:0,move:0,win:0,mouse:0,over:0,click:0,detail:'無',state:'等待'};
const pointerCounts={...initialPointerCounts};
const probeKey='mps-g-mouse-probe';
const reloaded=performance.getEntriesByType('navigation')[0]?.type==='reload';
let previousProbe='';
if(reloaded){
 try{previousProbe=sessionStorage.getItem(probeKey)||'';}catch{}
 if(previousProbe)pointerReport.hidden=false;
}
function rememberMouseProbe(){
 try{
  if(pointerReport.hidden)sessionStorage.removeItem(probeKey);
  else sessionStorage.setItem(probeKey,'視窗移動 '+pointerCounts.win+'、地圖移動 '+pointerCounts.move+'、滑鼠移動 '+pointerCounts.mouse);
 }catch{}
}
window.addEventListener('pagehide',rememberMouseProbe);
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberMouseProbe();});
pointerProbe.onclick=()=>{
 pointerReport.hidden=!pointerReport.hidden;
 if(pointerReport.hidden){previousProbe='';rememberMouseProbe();return;}
 Object.assign(pointerCounts,initialPointerCounts);
 collapseWorkspace(true);paintPointerReport();
};
function mouseProbeSummary(){
 return (previousProbe?'刷新前：'+previousProbe+' ｜ ':'')+(reloaded?'重新整理':'開啟頁面')+' v296｜原始 '+pointerCounts.raw+' · 指標 '+pointerCounts.move+' · 視窗 '+pointerCounts.win+' · 滑鼠 '+pointerCounts.mouse+' · 移入 '+pointerCounts.over+' · 點擊 '+pointerCounts.click+'｜'+pointerCounts.detail+' · '+pointerCounts.state;
}
const paintPointerReport=frameTask(()=>{if(!pointerReport.hidden)pointerReport.textContent=mouseProbeSummary();});
if(!pointerReport.hidden)paintPointerReport();
const reopenMap=document.createElement('a');
reopenMap.href=location.href;reopenMap.target='_blank';reopenMap.rel='noopener';
reopenMap.textContent='在新分頁開啟地圖';
function recordHoverDiag(event,state){
 if(pointerReport.hidden)return;
 pointerCounts.detail=(event.pointerType||event.type)+'/b'+(event.buttons??0)+'/t'+connectedTouches.size;
 pointerCounts.state=state;
 paintPointerReport();
}
const inspectPointer=document.createElement('button');
inspectPointer.type='button';inspectPointer.textContent='鎖定平移並查看物件';
inspectPointer.setAttribute('aria-pressed','false');
const mouseDiagnostics=document.createElement('details');
const mouseSummary=document.createElement('summary');
mouseSummary.textContent='輸入裝置診斷';
const copyProbe=document.createElement('button');
copyProbe.type='button';copyProbe.textContent='複製診斷摘要';
const copyFeedback=document.createElement('small');
copyFeedback.setAttribute('role','status');
const manualCopy=document.createElement('textarea');
manualCopy.readOnly=true;manualCopy.hidden=true;manualCopy.setAttribute('aria-label','診斷摘要');
copyProbe.onclick=async()=>{
 const summary=[mouseProbeSummary(),'焦點：'+(document.hasFocus()?'有':'無'),'外接滑鼠相容模式：'+(forceMouse.checked?'開':'關'),'事件測試：'+(pointerReport.hidden?'關':'開')].join('\n');
 try{await navigator.clipboard.writeText(summary);manualCopy.hidden=true;copyFeedback.textContent='已複製診斷摘要';}
 catch{manualCopy.value=summary;manualCopy.hidden=false;manualCopy.select();copyFeedback.textContent='請複製已選取的摘要';}
};
mouseDiagnostics.append(mouseSummary,inspectPointer,pointerProbe,reopenMap,mouseStatus,copyProbe,copyFeedback,manualCopy);
$('settings-panel').querySelector('.section-body').append(mousePreference,mouseDiagnostics);
let pointerInspection=false;
const forceMouse=mousePreference.querySelector('input');
refreshExternalMouse=()=>{forceMouse.checked=state.settings.externalMouseCompatibility===true;document.body.classList.toggle('mouse-mode',forceMouse.checked);};
refreshExternalMouse();
const exitInspect=document.createElement('button');
exitInspect.type='button';exitInspect.className='map-inspection-exit';exitInspect.textContent='解除平移鎖定';exitInspect.hidden=true;
hoverHost.parentElement.append(exitInspect);
function updatePointerInspection(){
 exitInspect.hidden=!pointerInspection;
 hoverHost.classList.toggle('map-pointer-inspection',pointerInspection);
 inspectPointer.setAttribute('aria-pressed',String(pointerInspection));
 inspectPointer.textContent=pointerInspection?'解除平移鎖定':'鎖定平移並查看物件';
 hideMapHover();
}
syncPointerInspection=next=>{if(next!=='pan')pointerInspection=false;if(pointerInspection)map.dragging.disable();updatePointerInspection();};
inspectPointer.onclick=exitInspect.onclick=()=>{
 pointerInspection=!pointerInspection;
 setTool('pan');
 if(pointerInspection){
  collapseWorkspace(true);
  toast('移到物件上等待一秒，或點一下查看資訊');
 }
};
forceMouse.onchange=()=>{
 state.settings.externalMouseCompatibility=forceMouse.checked;
 document.body.classList.toggle('mouse-mode',forceMouse.checked);
 hideMapHover();save();
};
function resetInterruptedTouches(){
 connectedTouches.clear();
 finishInterruptedMapDrag();
 hideMapHover();
}
window.addEventListener('pointerdown',event=>{
 if(event.pointerType==='touch'||event.pointerType==='pen'){
  connectedTouches.add(event.pointerId);lastTouchAt=performance.now();
  if(!forceMouse.checked)document.body.classList.remove('mouse-mode');
 }
},{capture:true,passive:true});
window.addEventListener('pointermove',event=>{
 if(connectedTouches.has(event.pointerId))lastTouchAt=performance.now();

},{capture:true,passive:true});
for(const name of ['pointerup','pointercancel','lostpointercapture']){
 window.addEventListener(name,event=>{
  if(connectedTouches.delete(event.pointerId))lastTouchAt=performance.now();
 },{capture:true,passive:true});
}
window.addEventListener('touchend',event=>{
 if(!event.touches?.length){connectedTouches.clear();lastTouchAt=performance.now();}
},{capture:true,passive:true});
window.addEventListener('touchcancel',event=>{
 if(!event.touches?.length)resetInterruptedTouches();
},{capture:true,passive:true});
let hoverLayer=null,hoverTimer=0,hoverStart=null,hoverEvent=null;
function hideMapHover(){
 clearTimeout(hoverTimer);hoverTimer=0;hoverStart=null;hoverEvent=null;hoverLayer=null;
 hoverCard.hidden=true;hoverCard.replaceChildren();
}
function attachHoverLayer(layer){
 const element=layer.getElement?.();
 if(element)hoverElements.set(element,layer);
 if(hoverLayers.has(layer)||!(layer instanceof L.Path||layer instanceof L.Marker))return;
 hoverLayers.add(layer);
 layer.on('mouseover',event=>{
  if(event.originalEvent?.sourceCapabilities?.firesTouchEvents&&(connectedTouches.size||recentMapTouch(performance.now())))return;
  hoverLayer=layer;
  if(event.originalEvent&&!hoverTimer&&hoverCard.hidden)queueMapHover(event.originalEvent);
 });
 layer.on('mouseout',()=>{if(hoverLayer===layer)hideMapHover();});
 layer.on('remove',()=>{if(hoverLayer===layer)hideMapHover();});
}
map.eachLayer(attachHoverLayer);
map.on('layeradd',event=>attachHoverLayer(event.layer));
function hoverObjectLayer(point,target){
 for(let node=target;node&&node!==hoverHost;node=node.parentElement){
  const layer=hoverElements.get(node);
  if(layer&&(layer.getPopup?.()||layer.getTooltip?.()||layer.options?.mpsWorkspaceKey||layer.options?.mpsObjectId))return layer;
 }
 if(hoverLayer&&(hoverLayer.getPopup?.()||hoverLayer.options?.mpsWorkspaceKey||hoverLayer.options?.mpsObjectId))return hoverLayer;
 const at=map.containerPointToLayerPoint(point);
 for(const paths of [objectPaths,referencePaths,routePaths]){
  for(const layer of paths.values()){
   if(layer instanceof L.CircleMarker&&layer._point?.distanceTo(at)<=layer.getRadius()+3)return layer;
   if(layer._parts?.length&&layer._containsPoint?.(at))return layer;
  }
 }
 return hoverLayer;
}
function hoverContent(layer,position){
 if(!layer)return null;
 const vertex=layer.getElement?.()?.dataset;
 const id=vertex?.objectId||layer.options?.mpsObjectId||layer.options?.mpsWorkspaceKey?.match(/^object:(.*)$/)?.[1];
 const object=id?getObject(id)?.object:null;
 if(object){
  const index=Number(vertex?.vertexIndex??layer.options?.mpsPointIndex);
  const single=Number.isInteger(index)&&!!object.points[index];
  const result=showPointPopup(single?objectVertexName(object,index):object.name,single?object.points[index]:position);
  if(object.description){const note=document.createElement('p');note.textContent=object.description;result.append(note);}
  if(!single&&object.points.length>1){
   const info=document.createElement('p');info.textContent=curveKind(object)&&object.compassArc?curveTitle(object)+' · 半徑 '+formatDistance(object.compassArc.radiusM):object.points.length+' 點';
   result.append(info);
  }
  return result;
 }
 const popup=layer.getPopup?.(),data=popup?.getContent();
 const content=typeof data==='function'?data(layer):data;
 if(content instanceof Element){
  const copy=typeof data==='function'?content:content.cloneNode(true);
  copy.querySelectorAll('button,input,select,textarea,form').forEach(node=>node.remove());
  return copy;
 }
 const label=layer.getTooltip?.()?.getContent();
 const name=typeof label==='string'?label:label?.textContent;
 if(typeof content==='string'||name){
  const result=document.createElement('div');result.textContent=typeof content==='string'?content:name;return result;
 }
 return null;
}
function revealMapHover(positionEvent=hoverEvent){
 hoverTimer=0;
 if(!positionEvent||tool!=='pan'||(!pointerInspection&&map.dragging.moving())||document.querySelector('dialog[open]'))return;
 const pixel=map.mouseEventToContainerPoint(positionEvent),where=map.containerPointToLatLng(pixel);
 const layer=hoverObjectLayer(pixel,positionEvent.target);
 const content=hoverContent(layer,[where.lat,standardLongitude(where.lng),0]);
 if(!content)return;
 hoverCard.replaceChildren(content);hoverCard.hidden=false;
 const size=map.getSize(),edge=10;
 hoverCard.style.left=Math.max(edge,Math.min(pixel.x+15,size.x-hoverCard.offsetWidth-edge))+'px';
 hoverCard.style.top=Math.max(edge,Math.min(pixel.y+16,size.y-hoverCard.offsetHeight-edge))+'px';
}
const hoverDwellMs=1000;
function finishInterruptedMapDrag(){
 const drag=map.dragging?._draggable;
 if(drag?._moving)drag.finishDrag(true);
}
function recentMapTouch(now){
 return now-lastTouchAt<750;
}
function queueMapHover(event){
 const now=performance.now();
 if(!Number.isFinite(event.clientX)||!Number.isFinite(event.clientY))return;
 const legacy=event.type==='mousemove'||event.type==='mouseover'||event.type==='mouseenter';
 const manual=pointerInspection||state.settings.externalMouseCompatibility===true;
 const pointerMouse=event.pointerType==='mouse';
 if(connectedTouches.size&&!event.buttons&&(pointerMouse?now-lastTouchAt>=500:lastTouchAt>-Infinity&&now-lastTouchAt>=1200)){
  connectedTouches.clear();
 }
 const passivePointer=!legacy&&!connectedTouches.size&&(!event.pressure||manual)&&
  (manual||event.pointerType==='pen'||event.pointerType==='');
 if(legacy&&now-lastMousePointerAt<40&&hoverTimer)return;
 // Distinguish an actual recent touch from a compatibility event on a touch-capable device.
 const recentTouch=recentMapTouch(now);
 const legacyMouse=legacy&&(!recentTouch||event.sourceCapabilities?.firesTouchEvents===false);
 const mouse=pointerMouse||passivePointer||legacyMouse;
 if(!mouse||event.buttons||connectedTouches.size){
  recordHoverDiag(event,!mouse?'略過型別':event.buttons?'按鍵中':'觸控中');
  hideMapHover();return;
 }
 if(pointerMouse)finishInterruptedMapDrag();
 if(pointerMouse)lastMousePointerAt=now;
 const latlng=map.mouseEventToLatLng(event);
 scheduleCursorMotion({latlng});scheduleCursorHeight({latlng});
 if(tool!=='pan'){
  recordHoverDiag(event,'工具:'+tool);
  hideMapHover();return;
 }
 document.body.classList.add('mouse-mode');
 const mode=pointerMouse?'已收到滑鼠指標事件':legacy?'已收到相容滑鼠事件':'已收到相容指標移動';
 if(mouseStatus.textContent!==mode)mouseStatus.textContent=mode;
 recordHoverDiag(event,'通過');
 if(event.target.closest?.('.leaflet-popup,.leaflet-control')){hideMapHover();return;}
 const element=event.target.closest?.('.leaflet-interactive,.leaflet-marker-icon');
 if(hoverStart&&(element&&element===hoverStart.element||Math.hypot(hoverStart.x-event.clientX,hoverStart.y-event.clientY)<=4)){
  hoverEvent=event;
  return;
 }
 const candidate=hoverLayer;
 hideMapHover();hoverLayer=candidate;
 hoverStart={x:event.clientX,y:event.clientY,element};hoverEvent=event;
 hoverTimer=setTimeout(revealMapHover,hoverDwellMs);
}
window.connectMapMouseInput(event=>{
 if(event.type==='pointermove'&&!pointerReport.hidden&&!event.buttons&&event.pointerType!=='touch'){
  pointerCounts.win++;paintPointerReport();
 }
 if(event.target instanceof Node&&hoverHost.contains(event.target))queueMapHover(event);
});
for(const [name,key] of [['pointerrawupdate','raw'],['pointermove','move'],['mousemove','mouse'],['mouseover','over'],['click','click']]){
 hoverHost.addEventListener(name,()=>{
  if(!pointerReport.hidden){pointerCounts[key]++;paintPointerReport();}
 },{capture:true,passive:true});
}
hoverHost.addEventListener('pointerout',event=>{
 const element=hoverStart?.element;
 if(element?.contains(event.target)&&!element.contains(event.relatedTarget))hideMapHover();
},{capture:true,passive:true});
hoverHost.addEventListener('click',event=>{
 if(!pointerInspection||tool!=='pan'||event.target.closest?.('.leaflet-control,.leaflet-popup,button,a,input'))return;
 event.stopImmediatePropagation();
 hideMapHover();
 revealMapHover(event);
},true);
for(const event of ['pointerleave','mouseleave','pointerdown','wheel'])hoverHost.addEventListener(event,hideMapHover,{passive:true});
map.on('movestart zoomstart popupopen',hideMapHover);
for(const event of ['blur','pagehide','pageshow'])window.addEventListener(event,resetInterruptedTouches);
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInterruptedTouches();});

document.querySelector('.toolbar').addEventListener('wheel',event=>{
 const bar=event.currentTarget;
 if(event.ctrlKey||Math.abs(event.deltaX)>=Math.abs(event.deltaY)||bar.scrollWidth<=bar.clientWidth)return;
 const scale=event.deltaMode===1?16:event.deltaMode===2?bar.clientWidth:1;
 const left=bar.scrollLeft;
 bar.scrollLeft+=event.deltaY*scale;
 if(bar.scrollLeft!==left)event.preventDefault();
},{passive:false});

const keyboardGuide=$('keyboard-guide'),keyboardEntries=keyboardGuide.querySelector('dl');
const defaultShortcuts=[
 ['help','快捷鍵說明',['?'],()=>$('review-help').click()],
 ['search','統一搜尋',['/','Ctrl/⌘+K'],()=>$('global-search-button').click()],
 ['cancel','取消工具',['Escape'],()=>{if(ringPick)stopRingPick();$('instrument-menu').hidden=true;setTool('pan');}],
 ['finish','完成繪圖',['Enter'],()=>{if(!$('finish').hidden)finishDrawing();}],
 ['undo','復原',['Ctrl/⌘+Z'],()=>$('undo').click()],
 ['redo','重做',['Ctrl/⌘+Shift+Z','Ctrl/⌘+Y'],()=>$('redo').click()],
 ['zoomIn','放大',['+'],()=>map.setZoom(map.getZoom()+1,{animate:false})],
 ['zoomOut','縮小',['-'],()=>map.setZoom(map.getZoom()-1,{animate:false})],
 ['pan','平移／選取',[],()=>setTool('pan')],
 ['point','新增標記',[],()=>setTool('point')],
 ['line','繪製線段',[],()=>setTool('line')],
 ['polygon','繪製區域',[],()=>setTool('polygon')],
 ['tape','鐵捲尺',[],()=>setTool('tape')],
 ['journey','航線規劃',[],()=>$('review-journey').click()],
 ['workspace','工作空間',[],()=>$('workspace-toggle').click()]
];
const shortcutSettings=document.createElement('dialog');
shortcutSettings.innerHTML='<form method="dialog"><button>關閉</button></form><h2>自訂快捷鍵</h2><p>點選「設定」後按下組合鍵。變更會立即儲存。</p><p role="status"></p><div class="shortcut-settings-list"></div><button type="button" data-defaults>恢復預設</button>';
document.body.append(shortcutSettings);
const shortcutButton=document.createElement('button');
shortcutButton.type='button';shortcutButton.textContent='自訂快捷鍵';
shortcutButton.onclick=()=>{renderShortcuts();shortcutSettings.showModal();};
$('settings-panel').querySelector('.section-body').append(shortcutButton);
keyboardGuide.append(shortcutButton.cloneNode(true));
keyboardGuide.lastElementChild.onclick=()=>{keyboardGuide.close();shortcutButton.click();};
let recordingShortcut=null;
const shortcutStatus=shortcutSettings.querySelector('[role=status]');
function shortcutKeys(id,defaults){
 const custom=state.settings.keyboardShortcuts?.[id];
 return typeof custom==='string'?(custom?[custom]:[]):defaults;
}
function keyCombination(event){
 if(['Control','Alt','Meta','Shift','Tab','CapsLock'].includes(event.key))return '';
 const letter=event.key.length===1&&/[a-z]/i.test(event.key);
 const shifted=event.shiftKey&&(letter||event.key.length>1);
 const modifiers=[event.ctrlKey||event.metaKey?'Ctrl/⌘':'',event.altKey?'Alt':'',shifted?'Shift':''].filter(Boolean);
 return [...modifiers,letter?event.key.toUpperCase():event.key].join('+');
}
function changeShortcut(id,value){
 state.settings.keyboardShortcuts||={};
 state.settings.keyboardShortcuts[id]=value;
 save();recordingShortcut=null;renderShortcuts();
}
function renderShortcuts(){
 const list=shortcutSettings.querySelector('.shortcut-settings-list');
 list.replaceChildren();keyboardEntries.replaceChildren();
 for(const [id,name,defaults] of defaultShortcuts){
  const keys=shortcutKeys(id,defaults),row=document.createElement('div'),title=document.createElement('span'),set=document.createElement('button'),clear=document.createElement('button');
  row.className='row';title.textContent=name;
  set.type=clear.type='button';set.textContent=keys.join(' 或 ')||'設定';
  set.setAttribute('aria-label','設定 '+name+' 快捷鍵');
  set.onclick=()=>{recordingShortcut=id;shortcutStatus.textContent='正在設定 '+name+'。請按下按鍵，Esc 取消。';};
  clear.textContent='清除';clear.onclick=()=>changeShortcut(id,'');row.append(title,set,clear);list.append(row);
  const toolbarAction={help:'review-help',search:'global-search-button',cancel:'cancel',finish:'finish',undo:'undo',redo:'redo'}[id];
  if(toolbarAction){
   const button=$(toolbarAction);
   button.title=name+(keys.length?'（'+keys.join(' 或 ')+'）':'');
  }
  if(keys.length){
   const term=document.createElement('dt'),description=document.createElement('dd');
   term.textContent=keys.join(' 或 ');description.textContent=name;keyboardEntries.append(term,description);
  }
 }
}
shortcutSettings.querySelector('[data-defaults]').onclick=()=>{
 delete state.settings.keyboardShortcuts;recordingShortcut=null;save();renderShortcuts();
 shortcutStatus.textContent='已恢復預設快捷鍵';
};
shortcutSettings.addEventListener('close',()=>{recordingShortcut=null;shortcutStatus.textContent='';});
refreshShortcutUI=renderShortcuts;
renderShortcuts();
document.addEventListener('keydown',event=>{
 if(event.isComposing||event.defaultPrevented)return;
 const combo=keyCombination(event);
 if(recordingShortcut&&shortcutSettings.open){
  if(!combo)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(combo==='Escape'){recordingShortcut=null;shortcutStatus.textContent='已取消設定';return;}
  const existing=defaultShortcuts.find(([id,,defaults])=>id!==recordingShortcut&&shortcutKeys(id,defaults).includes(combo));
  if(existing){shortcutStatus.textContent='此按鍵已設定給「'+existing[1]+'」。';return;}
  changeShortcut(recordingShortcut,combo);shortcutStatus.textContent='已儲存 '+combo;return;
 }
 if(!combo||document.querySelector('dialog[open]')||event.target.closest?.('input,textarea,select,[contenteditable],.object-transform'))return;
 if((combo==='Enter'||combo===' ')&&event.target.closest?.('button,a,summary'))return;
 const item=defaultShortcuts.find(([id,,defaults])=>shortcutKeys(id,defaults).includes(combo));
 if(!item)return;
 event.preventDefault();event.stopPropagation();
 if(!event.repeat||item[0].startsWith('zoom'))item[3]();
},true);

// A mobile Back action dismisses the topmost visible surface before leaving MPS.
if(matchMedia('(pointer: coarse), (max-width: 720px)').matches){
 const dialogs=[];
 const backSurface=()=>{
  while(dialogs.length&&!dialogs.at(-1).open)dialogs.pop();
  return dialogs.at(-1)||(!document.body.classList.contains('collapsed')&&matchMedia('(max-width: 720px)').matches?$('workspace'):null);
 };
 let unwinding=false;
 function syncBackSurface(){
  if(unwinding)return;
  if(backSurface()&&!window.history.state?.mpsSurface)window.history.pushState({mpsSurface:true},'');
  else if(!backSurface()&&window.history.state?.mpsSurface){unwinding=true;window.history.back();}
 }
 new MutationObserver(records=>{
  for(const {target} of records)if(target instanceof HTMLDialogElement){
   const index=dialogs.indexOf(target);
   if(index>=0)dialogs.splice(index,1);
   if(target.open)dialogs.push(target);
  }
  syncBackSurface();
 }).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
 new MutationObserver(syncBackSurface).observe(document.body,{attributes:true,attributeFilter:['class']});
 window.addEventListener('popstate',()=>{
  if(unwinding){unwinding=false;syncBackSurface();return;}
  const surface=backSurface();
  if(surface instanceof HTMLDialogElement)surface.close();
  else if(surface)collapseWorkspace(true);
  syncBackSurface();
 });
}

installTapZoom(map,()=>tool==='pan'&&!ringPick&&!pointerInspection);
const applyMobileOptions=installMobileTools(map,()=>state.settings,save);
installPaste(pointMount,pointEditor,true);
installPaste($('box-point-rows'),boxEditor,false);
const missionPanel=document.createElement('details');
missionPanel.id='mission-panel';
missionPanel.innerHTML='<summary>任務專案</summary><div class="section-body"><label>目前專案<select aria-label="切換任務專案"></select></label><button type="button">新增空白專案</button><button type="button">配對傳送目前專案</button><small role="status"></small></div>';
$('layers-panel').before(missionPanel);
const missionSelect=missionPanel.querySelector('select');
const [newMission,sendMission]=missionPanel.querySelectorAll('button');
const missionStatus=missionPanel.querySelector('small');
const libraryKey='map-project-library';
function readLibrary(){return JSON.parse(workspaceStorage.getItem(libraryKey)||'[]')}
function refreshMissions(){
 const entries=readLibrary();
 const current=state.settings.missionId;
 missionSelect.replaceChildren();
 if(!entries.some(item=>item.id===current))missionSelect.add(new Option('目前工作區',''));
 for(const item of entries)missionSelect.add(new Option(item.name,item.id));
 missionSelect.value=current&&entries.some(item=>item.id===current)?current:'';
}
syncMobileSettings=()=>{
 const decimal=state.settings.format==='decimal';
 for(const row of detailRows)row.editor.setDecimal(decimal);pointEditor.setDecimal(decimal);boxEditor.setDecimal(decimal);
 applyMobileOptions();refreshMissions();document.querySelector("select[aria-label=工具列版面]")&&applyMode();
};
syncMobileSettings();
missionPanel.addEventListener('toggle',refreshMissions);
async function switchMission(id,name){
 if(missionSelect.disabled)return;
 const entries=readLibrary();
 const current=captureCompleteProject();
 const prior=entries.find(item=>item.id===state.settings.missionId);
 if(id&&prior?.id===id)return;
 const next=id?entries.find(item=>item.id===id):{name,id:uid(),state:clone(current)};
 if(!next){refreshMissions();return}
 if(!id){
  const layer={id:uid(),name:'標繪圖層 1',visible:true,objects:[]};
  next.state.layers=[layer];next.state.activeLayerId=layer.id;
  Object.assign(next.state.settings,{routeDrafts:[],pendingRoute:null,viewBookmarks:[],scratchpad:{text:'',strokes:[]},checklist:{},labelPositions:{},labelRotations:{},distanceLabels:{}});
  entries.push(next);
 }
 const previous=prior||{id:uid(),name:'工作區 '+new Date().toLocaleString()};
 current.settings.missionId=previous.id;
 previous.state=current;
 if(!prior)entries.unshift(previous);
 missionSelect.disabled=newMission.disabled=true;
 try{
  const project=validateProject(clone(next.state));
  project.settings.missionId=next.id;
  if(!await workspaceStorage.setItem(libraryKey,JSON.stringify(entries)))throw Error('本機空間不足');
  if(locationWatch!=null)stopDeviceLocation('已停止定位');
  setTool('pan');selected=null;inspected=null;locatedTarget=null;handles.clearLayers();searchHighlights.clearLayers();
  $('editor-panel').hidden=true;
  state=project;projectName.value=next.name;
  history.length=0;future=[];$('undo').disabled=true;$('redo').disabled=true;
  sanitizePreferences();refreshUI();restoreLayout();restoreCompleteProject();renderLibrary();
  if(!await save())throw Error('工作區儲存失敗');
  missionStatus.textContent='已切換至 '+next.name;
 }catch(error){missionStatus.textContent=error.message}
 finally{missionSelect.disabled=newMission.disabled=false;refreshMissions()}
}
missionSelect.onchange=()=>switchMission(missionSelect.value);
newMission.onclick=()=>{
 const name=prompt('新任務專案名稱')?.trim();
 if(!name)return;
 if(readLibrary().some(item=>item.name===name)){missionStatus.textContent='專案名稱已使用';return}
 switchMission(null,name);
};
sendMission.hidden=!$('mission-pair');
sendMission.onclick=()=>{document.querySelector('.transfer-file').value='';$('mission-pair').click()};

function toolbarPreset(custom){
 const mode=state.settings.toolbarMode||'精簡';
 if(mode==='自訂'||layoutEditing||(!state.settings.toolbarMode&&custom))return custom;
 const groups={};
 const sets={'標繪':['tool-line','tool-free','tool-polygon','tool-erase','map-corridor-tool','waypoint-rings-tool'],'航行':['review-journey','terrain-profile-tool','center-plot-tool'],'任務':['scratchpad-tool','checklist-tool','map-card-tool','print-map','save-project','review-help']};
 for(const [name,ids] of Object.entries(sets))if(name!==mode)for(const id of ids)groups[id]=name;
 return {groups,order:custom?.order};
}
const modePicker=document.createElement('select');
modePicker.setAttribute('aria-label','工具列版面');
for(const [label,value] of [['精簡','精簡'],['規劃','標繪'],['航行','航行'],['簡報','任務'],['自訂','自訂']])modePicker.add(new Option(label,value));
modePicker.value=state.settings.toolbarMode||(state.settings.layout?.tool?'自訂':'精簡');
function applyMode(){
 modePicker.value=state.settings.toolbarMode||(state.settings.layout?.tool?'自訂':'精簡');
 document.body.classList.toggle('watch-mode',modePicker.value==='航行');
}
modePicker.onchange=()=>{state.settings.toolbarMode=modePicker.value;applyMode();restoreLayout();save()};
applyMode();
const modeLabel=document.createElement('label');modeLabel.textContent='工具列版面';modeLabel.append(modePicker);$('settings-panel').querySelector('.section-body').append(modeLabel);
$('map').addEventListener('weather-resize',e=>map.panBy([0,e.detail],{animate:false}));
restoreLayout();

const symbolField=document.createElement('label');
symbolField.innerHTML='標記圖示<select><option value="">圓點</option></select>';
for(const [key,value] of Object.entries(icons))symbolField.lastChild.add(new Option(value+' '+key,key));
$('objname').after(symbolField);
const csvLabel=document.createElement('label');
csvLabel.innerHTML='CSV 匯入 · 名稱,緯度,經度,備註（十進位）<input type="file" accept=".csv,text/csv">';
$('files-panel').querySelector('.section-body').prepend(csvLabel);
csvLabel.lastChild.style.display='none';const chooseCSV=document.createElement('button');chooseCSV.type='button';chooseCSV.textContent='選取 CSV';chooseCSV.onclick=()=>csvLabel.lastChild.click();const templateCSV=document.createElement('button');templateCSV.textContent='下載範本';templateCSV.onclick=()=>download('\uFEFF名稱,緯度,經度,備註\n範例,25,121,測試','MPS.csv','text/csv');csvLabel.after(chooseCSV,templateCSV);csvLabel.lastChild.onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  const points=csvPoints(await file.text());
  if(!confirm(points.slice(0,4).map(p=>p.name+' '+pair(p.points[0])).join('\n')+'\n將 '+points.length+' 點匯入新圖層「'+file.name+'」？'))return;
  const layer={id:uid(),name:file.name,visible:true,objects:points.map(p=>({...p,id:uid(),color:state.settings.color}))};
  const next=validateProject({...clone(state),layers:[...clone(state.layers),layer],activeLayerId:layer.id});
  snapshot();state=next;selected=null;$('editor-panel').hidden=true;refreshUI();save();toast('已匯入 '+points.length+' 點');
 }catch(err){toast(err.message)}finally{e.target.value=''}
};
async function exportBrief(points,lines){
 await loadPrintScript('vendor/jspdf.umd.min.js','jspdf');
 const canvas=await captureMap(()=>{});
 const samples=[],total=points.slice(1).reduce((s,p,i)=>s+distance(points[i],p),0);
 let offset=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],d=distance(a,b),n=Math.max(1,Math.ceil(d/Math.max(926,total/450)));
  for(let j=i===1?0:1;j<=n;j++){
   const [lat,lon]=j===n?b:destination(a,bearing(a,b),d*j/n);
   let hit;try{hit=await offlineTileHeight(lat,lon)||lookupOfflineHeight(lat,lon)}catch{}
   samples.push({m:offset+d*j/n,h:hit?.elevation});
  }offset+=d;
 }
 const pdf=new window.jspdf.jsPDF({format:'a4',unit:'mm'});
 briefing(pdf,canvas,lines,samples,state.settings.scratchpad||{},state.settings.checklist||{});
 pdf.save('MPS-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.pdf');
}
const alertPanel=document.createElement('details');
alertPanel.innerHTML='<summary>接近提醒與會遇試算</summary><div class="section-body"><label>本機 GPS 圍籬<select></select></label><label>距離 NM<input type="number" min="0" step="any" value="2"></label><p role="status"></p><button type="button">以本機 GPS 為第一點</button><button type="button">清除會遇試算</button><p></p><small>在即時載具資訊卡依序選取兩點。平面等速估算，忽略高度與轉向，僅供參考。僅前景更新。</small></div>';
$('reference-panel').after(alertPanel);
const fence=alertPanel.querySelector('select'),limit=alertPanel.querySelector('input'),[warning,readout]=alertPanel.querySelectorAll('p');
const predictions=L.layerGroup().addTo(map);

function fences(){
 return [...state.layers.flatMap(l=>l.objects.filter(o=>o.type==='polygon')), ...references.filter(r=>/ADIZ/i.test(r.name))];
}
function fillFence(){
 fence.replaceChildren(new Option('關閉',''));
 for(const o of fences())fence.add(new Option(o.name,o.id));
 fence.value=state.settings.fenceId||'';limit.value=state.settings.fenceNM??2;
}
alertPanel.ontoggle=()=>{fillFence();updateWatch()};
fence.onchange=limit.onchange=()=>{
 state.settings.fenceId=fence.value;state.settings.fenceNM=Math.max(0,+limit.value);lastAlert='';save();updateWatch();
};
function pickTraffic(t){
 if(chosen.length>=2)chosen=[];
 if(!chosen.includes(t))chosen.push(t);
 alertPanel.open=true;updateWatch();toast(readout.textContent);
}
const [own,reset]=alertPanel.querySelectorAll('button');
own.onclick=()=>{chosen=[];pickTraffic('gps')};
reset.onclick=()=>{chosen=[];updateWatch()};
function updateWatch(){
 const area=state.settings.fenceId&&fences().find(o=>o.id===state.settings.fenceId);
 warning.textContent='';
 if(area){
  if(!latestPosition||!ownFix||Date.now()-ownFix.updatedAt>60000)warning.textContent='等待本機定位';
  else{
   const d=edgeDistance(latestPosition,area.points),flag=d<=0?'已進入':d<=state.settings.fenceNM?'接近':'';
   warning.textContent=(flag||'區域外')+' '+area.name+' · 距邊界 '+Math.abs(d).toFixed(2)+' NM';
   if(flag&&flag!==lastAlert)toast(warning.textContent);lastAlert=flag;
  }
 }
 predictions.clearLayers();readout.textContent='';
 if(!chosen.length)return;
 const targets=chosen.map(id=>id==='gps'?latestPosition&&ownFix:lookupTraffic(id));
 if(targets.some(t=>!t||t.stale||!(Math.abs(Date.now()-new Date(t.updatedAt).getTime())<120000)||![t.speedKnots,t.heading].every(Number.isFinite)||t.speedKnots<0||t.heading<0||t.heading>=360)){readout.textContent='位置過期、未開啟或缺少速度／航向';return}
 readout.textContent=targets.map(t=>t.identifier).join(' / ');
 if(targets.length===1){readout.textContent+=' · 請選第二點';return}
 const [a,b]=targets;
 if(distance(a.position,b.position)>185200){readout.textContent+=' · 超過 100 NM 試算範圍';return}
 const now=Date.now();
 const aligned=targets.map(t=>({...t,position:destination(t.position,t.heading,t.speedKnots*1852*Math.max(0,now-new Date(t.updatedAt).getTime())/3600000)}));
 const plan=meeting(...aligned);
 if(plan.hours>1){readout.textContent+=' · 最近點超過 60 分鐘預測範圍';return}
 readout.textContent+=' · CPA '+plan.nm.toFixed(2)+' NM / TCPA '+(plan.hours*60).toFixed(1)+' min';
 const ends=aligned.map(t=>{
  const end=destination(t.position,t.heading,t.speedKnots*1852*plan.hours);end[1]+=360*Math.round((t.position[1]-end[1])/360);
  L.polyline([t.position,end],{interactive:false,color:'#ed931d',dashArray:'6 5'}).addTo(predictions);return end;
 });
 ends[1][1]+=360*Math.round((ends[0][1]-ends[1][1])/360);L.polyline(ends,{interactive:false,color:'#db495f'}).addTo(predictions);
}
setInterval(()=>{if(!document.hidden&&(chosen.length||state.settings.fenceId))updateWatch()},5000);
function saveDraft(draft){delete state.settings.pendingRoute;
 const list=state.settings.routeDrafts??=[];
 if(list[0]?.key===draft.key)list.shift();
 list.unshift(structuredClone(draft));list.splice(10);
 refreshDrafts();save();
}
function refreshDrafts(){
 drafts.replaceChildren(new Option('最近 10 版航線草稿',''));
 if(state.settings.pendingRoute?.length>=2)drafts.add(new Option('尚未完成 · '+state.settings.pendingRoute.length+' 點','pending'));for(const [i,d] of (state.settings.routeDrafts||[]).entries())drafts.add(new Option(new Date(d.key).toLocaleString()+' · '+d.points.length+' 點',i));
}
const toolbox=document.createElement('details');
toolbox.innerHTML='<summary>任務工具與分享</summary><div class="section-body"><select aria-label="航線草稿"></select><button>批次座標轉換</button><button>分享目前圖層</button><button>離線健檢報告</button><label><input type="checkbox">高對比與地圖摘要</label><output aria-live="polite"></output></div>';
missionPanel.after(toolbox);
const drafts=toolbox.querySelector('select'),[convert,share,audit]=toolbox.querySelectorAll('button'),contrast=toolbox.querySelector('input');
toolbox.ontoggle=refreshDrafts;
drafts.onchange=()=>{if(drafts.value==='')return;if(drafts.value==='pending'){const pts=clone(state.settings.pendingRoute);$('review-journey').click();draftPoints.push(...pts);redrawDraft();drafts.value='';return}const d=state.settings.routeDrafts[drafts.value];finishJourney(d.points,d.speed,d);drafts.value=''};
function utility(title){
 const d=document.createElement('dialog');d.className='utility';
 d.innerHTML='<form method="dialog"><button>關閉</button></form><h2></h2>';d.querySelector('h2').textContent=title;
 document.body.append(d);d.onclose=()=>d.remove();d.showModal();return d;
}
convert.onclick=()=>{
 const d=utility('批次座標轉換');
 d.insertAdjacentHTML('beforeend','<textarea rows="6" aria-label="每行一組座標" placeholder="25.03, 121.56&#10;51N 354000 2770000"></textarea><button>轉換</button><button>下載 TSV</button><pre></pre>');
 const [go,out]=d.querySelectorAll(':scope>button'),pre=d.querySelector('pre');
 go.onclick=()=>{pre.textContent=['緯度 / 經度　DMS　MGRS　UTM',...d.querySelector('textarea').value.trim().split(/\r?\n/).map((s,i)=>{
 try{
 const u=s.trim().match(/^(\d{1,2})([NS])\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)$/i);
 const utm=(zone,south)=>'+proj=utm +datum=WGS84 +zone='+zone+(south?' +south':'');
 if(u&&(+u[1]<1||+u[1]>60||+u[3]<100000||+u[3]>900000||+u[4]>10000000))throw Error('UTM 無效');
 const [lat,lon]=u?proj4(utm(+u[1],u[2].toUpperCase()==='S'),'WGS84',[+u[3],+u[4]]).reverse():parsePair(s);
 const dms=(v,a)=>{const t=Math.round(Math.abs(v)*360000);return Math.floor(t/360000)+'°'+Math.floor(t/6000)%60+'′'+(t%6000/100).toFixed(2)+'″'+(a?v<0?'S':'N':v<0?'W':'E')};
 const base=[lat.toFixed(7)+', '+lon.toFixed(7),dms(lat,true)+' '+dms(lon,false)];
 if(lat>84||lat< -80)return base.join('\t')+'　超出 UTM 範圍';
 const m=proj4.mgrs.forward([lon,lat]),zone=parseInt(m,10);
 return [...base,m,zone+(lat<0?'S ':'N ')+proj4('WGS84',utm(zone,lat<0),[lon,lat]).map(x=>x.toFixed(2)).join(' ')].join('\t')
 }catch{return '第 '+(i+1)+' 行無法轉換'}
 })].join('\n')};
 out.onclick=()=>{go.click();download(pre.textContent,'MPS.tsv','text/tab-separated-values')};
};
share.onclick=()=>{
 const l=activeLayer(),data={center:[map.getCenter().lat,map.getCenter().lng],zoom:map.getZoom(),items:l.objects.filter(o=>l.visible&&o.visible!==false).map(o=>[o.type,o.name,o.points.map(p=>p.slice(0,2)),o.color])};
 if(!data.items.length)return toast('沒有可分享的可見物件');
 const d=utility('唯讀分享 · '+data.items.length+' 個物件');
 d.insertAdjacentHTML('beforeend','<p>任何持有者都能讀取、另存名稱與座標。僅含點線面和視角，不含底圖包、備註與附件。無法撤回。</p><button>產生連結與 QR Code</button>');
 d.lastChild.onclick=e=>{
 e.target.disabled=true;
 const url=new URL('view.html',location.href);url.hash=LZString.compressToEncodedURIComponent(JSON.stringify(data));
 if(offlineBundle||location.protocol==='file:'||url.href.length>30000){download(JSON.stringify(data),'MPS-view.json','application/json');d.append('請將下載的檔案交給對方，在 view.html 開啟。');return}
 const field=document.createElement('textarea');field.readOnly=true;field.value=url.href;field.onclick=()=>field.select();d.append(field);
 if(url.href.length<2100){const q=qrcode(0,'L');q.addData(url.href);q.make();d.insertAdjacentHTML('beforeend',q.createSvgTag(3,12))}else d.append('超過 QR 容量，請複製連結。');
 };
};
audit.onclick=async()=>{
 const panel=$('offline-readiness');panel.open=true;
 const check=panel.querySelector('button');await check.onclick();
 const d=utility('離線健檢'),p=document.createElement('p');
 p.textContent=['MPS v296',new Date().toLocaleString(),state.settings.basemap,state.layers.length+' 圖層',state.layers.reduce((n,l)=>n+l.objects.length,0)+' 物件',panel.querySelector('[role=status]').textContent].join(' · ');
 const b=document.createElement('button');b.textContent='下載報告';b.onclick=()=>download(p.textContent,'MPS-check.txt','text/plain');d.append(p,b)
};
function describeMap(){
 const c=map.getCenter(),summary='中心 '+pair([c.lat,c.lng])+' · 縮放 '+map.getZoom().toFixed(1)+' · '+state.layers.filter(l=>l.visible).map(l=>l.name+' '+l.objects.length+' 件').join('、');
 $('map').setAttribute('aria-label',summary);toolbox.querySelector('output').textContent=contrast.checked?summary:'';
}
contrast.onchange=()=>{document.body.classList.toggle('high-contrast',contrast.checked);state.settings.highContrast=contrast.checked;describeMap();save()};
contrast.checked=!!state.settings.highContrast;document.body.classList.toggle('high-contrast',contrast.checked);map.on('moveend',describeMap);describeMap();
$('map').addEventListener('keydown',e=>{if(e.target!==$('map')||e.key!=='Enter')return;e.preventDefault();crossControls.querySelector('button').click()});
map.on('click',()=>{if(locatedTarget?.key?.startsWith('reference:')){locatedTarget=null;searchHighlights.clearLayers();syncLocationButtons()}});
const tileInfo=document.createElement('button');tileInfo.className='tile-status';tileInfo.hidden=true;$('map').parentElement.append(tileInfo);
for(const tiles of [street,satellite]){
 let failed=false;
 tiles.on('loading',()=>{failed=false;tileInfo.hidden=false;tileInfo.disabled=true;tileInfo.textContent='載入底圖中…'});
 tiles.on('tileerror',()=>{failed=true});
 tiles.on('remove',()=>tileInfo.hidden=true);
 tiles.on('load',()=>{if(!map.hasLayer(tiles))return;tileInfo.hidden=!failed;tileInfo.disabled=false;tileInfo.textContent='部分圖磚失敗 · 重試';tileInfo.onclick=()=>tiles.redraw()});
}
if(!offlineBundle){
 const weather=document.createElement('details');weather.innerHTML='<summary>天氣圖層</summary><div class="section-body"><label><input type="checkbox"> 機場 METAR / TAF</label><label><input type="checkbox"> 10 m 地面風場</label><label><input type="checkbox"> 雷達回波</label><button>更新目前視野</button><p role="status"></p><small>MET Norway · Open-Meteo · RainViewer。地面風不代表巡航風，無回波可能為未涵蓋。</small></div>';
 toolbox.after(weather);
 const timestamps=document.createElement('div');timestamps.setAttribute('aria-live','polite');weather.querySelector('button').after(timestamps);
 const [stations,wind,radar]=weather.querySelectorAll('input'),group=L.layerGroup().addTo(map),status=weather.querySelector('p');
 let revision=0;
 async function refresh(){
 const run=++revision;group.clearLayers();status.textContent='';timestamps.replaceChildren();const times={};const mark=(key,value)=>{if(run!==revision)return;const el=times[key]??=document.createElement('p');el.textContent=key+' · '+value;timestamps.append(el)};
 const b=map.getBounds(),info=t=>{if(run===revision)status.textContent+=t+' '};
 if(stations.checked){
 const list=airportData.filter(a=>a.category==='civil'&&b.contains(a.position)).sort((a,b)=>distance(currentOrigin(),a.position)-distance(currentOrigin(),b.position)).slice(0,50);
 for(const a of list)L.circleMarker(a.position,{radius:8,color:'#0188ff',fillOpacity:.7}).bindTooltip(a.id).bindPopup(()=>{const el=showPointPopup(a.id,a.position);airportWeather(el,a.id,(id,kind,when)=>mark(id+' '+kind.toUpperCase()+(kind==='metar'?' 觀測':' 發布'),when));return el}).addTo(group);
 info(list.length+' 座機場，點藍圈查詢報文和資料時間');
 }
 if(!wind.checked&&!radar.checked)return;
 info('更新中…');
 async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status);return r.json()}
 try{
 if(radar.checked){
 const data=await json('https://api.rainviewer.com/public/weather-maps.json');if(run!==revision)return;
 const last=data.radar.past.at(-1);
 L.tileLayer(data.host+last.path+'/256/{z}/{x}/{y}/2/1_1.png',{opacity:.6,maxNativeZoom:7,attribution:'RainViewer'}).on('tileerror',()=>{if(!status.textContent.includes('缺圖'))info('雷達缺圖')}).addTo(group);
 mark('雷達影像',weatherTime(new Date(last.time*1000)));
 }
 }catch{info('雷達無法取得，請重試')}
 if(wind.checked&&run===revision)try{
 const pts=[];for(const x of [.2,.5,.8])for(const y of [.2,.5,.8])pts.push(map.containerPointToLatLng([map.getSize().x*x,map.getSize().y*y]).wrap());
 const data=await json('https://api.open-meteo.com/v1/forecast?current=wind_speed_10m,wind_direction_10m&wind_speed_unit=kn&latitude='+pts.map(p=>p.lat.toFixed(4))+'&longitude='+pts.map(p=>p.lng.toFixed(4)));
 if(run!==revision)return;
 data.forEach(({current:c},i)=>{
 const dir=c.wind_direction_10m,kt=c.wind_speed_10m;if(![dir,kt].every(Number.isFinite))return;
 const btn=document.createElement('button');btn.textContent=dir+'° '+kt+' kt · 填入航線風';
 btn.onclick=()=>{state.settings.planWind={dir,kt};toast('已帶入下一次新航線，請確認飛行高度風況');map.closePopup()};
 L.marker(pts[i],{icon:L.divIcon({className:'wind-grid',iconSize:[54,24],html:'<span style="display:inline-block;transform:rotate('+dir+'deg)">↓</span> '+Math.round(kt)+' kt'})}).bindPopup(btn).addTo(group);
 });mark('10 m 風場有效時間',weatherTime(new Date(data[0].current.time+'Z')));
 }catch{info('風場無法取得，請重試')}
 if(run===revision)status.textContent=status.textContent.replace('更新中…','');
 }
 weather.onchange=weather.querySelector('button').onclick=refresh;
}

// Workspace navigation and object operations
var desk;
function readOnly(layer){
 if(!layer?.locked)return false;
 toast('圖層已鎖定，請先解鎖');return true;
}
function setupDesk(){
 const ws=$('workspace'),list=$('layer-list'),panel=$('layers-panel'),mobile=matchMedia('(max-width:720px), (max-height:500px) and (pointer:coarse)');
 const bar=document.createElement('div');bar.id='layer-tools';list.before(bar);
 const crumb=panel.querySelector('.layer-breadcrumb');
 bar.append(crumb);
 const actions=document.createElement('div');actions.className='layer-actions';
 actions.innerHTML='<button type="button" id="layer-back">‹ 總覽</button><button id="layer-top">回頂端</button><button id="layer-fold">全收合</button><button id="layer-batch">多選</button>';
 bar.append(actions);
 const filter=document.createElement('div');filter.className='layer-actions';
 filter.innerHTML='<select id="layer-kind" aria-label="物件類型"><option value="">全部</option><option value="point">點</option><option value="line">線</option><option value="polygon">面</option><option value="curve">圓弧／環</option></select>';
 bar.after(filter);const empty=document.createElement('p');empty.textContent='沒有符合的圖層或物件';list.after(empty);
 const batch=document.createElement('div');batch.id='batch-actions';batch.hidden=true;
 batch.innerHTML='<button id="pick-all">全選結果</button><button id="pick-none">清空</button><button id="apply-batch">操作</button>';filter.after(batch);
 const chosen=new Set(),type=$('layer-kind');
 let current='',scroll=0,frame=0,kind='';
 const top=()=>requestAnimationFrame(()=>ws.scrollTop+=bar.parentElement.getBoundingClientRect().top-ws.getBoundingClientRect().top-50);
 function matches(o,l){return (!kind||(curveKind(o)?'curve':o.type)===kind)}
 function results(l){return kind?l.objects.filter(o=>matches(o,l)):l.objects}
 function refresh(){
  if(!mobile.matches||!state.layers.some(l=>l.id===current))current='';
  list.classList.toggle('drilling',!!current);
  $('layer-back').hidden=!current;
  const layers=new Map(state.layers.map(l=>[l.id,l]));
  for(const row of list.querySelectorAll('.layer-entry')){
   const l=layers.get(row.dataset.layerId);if(!l)continue;
   const show=(!current||current===l.id)&&(!kind||l.objects.some(o=>matches(o,l))||current===l.id);
   row.hidden=!show;
   const d=row.querySelector('details');
   if(current&&show&&!d.open)d.open=true;
   if(!batch.hidden&&show&&d.open)d.loadWorkspaceObjects?.();
  }
  for(const g of list.querySelectorAll('.layer-ui-group')){
   g.hidden=!g.querySelector('.layer-entry:not([hidden])');
   if(!g.hidden&&(current||kind))g.open=true;
  }
  empty.hidden=!!list.querySelector('.layer-entry:not([hidden])');$('apply-batch').textContent='操作 ('+chosen.size+')';
 }
 function enter(id){
  if(!current)scroll=ws.scrollTop;
  current=mobile.matches?id:'';
  if(id&&state.activeLayerId!==id){state.activeLayerId=id;refreshLayerSelectors();save()}
  for(const row of list.querySelectorAll('.layer-entry')){
   const active=row.dataset.layerId===state.activeLayerId;
   row.classList.toggle('active',active);row.querySelector('input[type=radio]').checked=active;
   row.querySelector('details').open=row.dataset.layerId===id;
  }
  refresh();top()
 }
 function back(){current='';refresh();list.querySelectorAll('.layer-entry>details').forEach(d=>d.open=false);ws.scrollTop=scroll}
 $('layer-back').onclick=back;$('layer-top').onclick=top;$('layer-fold').onclick=()=>{back();list.querySelectorAll('details').forEach(d=>d.open=false);top()};
 list.addEventListener('click',e=>{
  const title=e.target.closest('.layer-entry>details>summary');
  if(!mobile.matches||!title||e.target.closest('input,button,.sort-grip')||layoutEditing)return;
  e.preventDefault();if(current)back();else enter(title.parentElement.dataset.id)
 });
 function search(){
  workspaceObjectLimits.clear();kind=type.value;
  cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{renderLayers();refresh();if(kind)top()})
 }
 type.onchange=search;
 function resetFilter(){type.value=kind='';current=''}
 function switchLayer(){
  if((kind)||!mobile.matches){resetFilter();renderLayers()}
  else{refreshLayerSelectors();syncLocationButtons()}
  showEditingLayer()
 }
 function step(n){
  const all=[...$('active-layer').options],i=$('active-layer').selectedIndex,l={id:all[(i+n+all.length)%all.length].value};
  state.activeLayerId=l.id;save();switchLayer()
 }
 for(const n of [-1,1]){
  const b=document.createElement('button');b.textContent=n<0?'‹':'›';b.title=n<0?'上一圖層':'下一圖層';b.setAttribute('aria-label',b.title);b.onclick=()=>step(n);
  if(n<0)crumb.prepend(b);else crumb.append(b)
 }
 function lockButton(l,d){
  const b=document.createElement('button');b.className='lock-layer';b.textContent=l.locked?'解鎖圖層':'鎖定圖層';b.setAttribute('aria-pressed',String(!!l.locked));
  b.onclick=()=>{snapshot();l.locked=!l.locked;if(l.locked){closeMoveControls();if(l===activeLayer())setTool('pan');}if(l.locked&&getObject()?.layer===l){handles.clearLayers();selected=null;$('editor-panel').hidden=true}save();renderLayers();renderObjects()};
  d.querySelector('summary').after(b);
  if(l.locked)d.querySelector('summary .layer-name').prepend('🔒 ');
 }
 function entry(l,o,label){
  if(batch.hidden)return;
  const c=document.createElement('input');c.type='checkbox';c.checked=chosen.has(o.id);c.disabled=!!l.locked;c.setAttribute('aria-label','選取 '+o.name);
  c.onclick=e=>e.stopPropagation();c.onchange=()=>{if(c.checked)chosen.add(o.id);else chosen.delete(o.id);refresh()};label.prepend(c)
 }
 $('layer-batch').onclick=()=>{batch.hidden=!batch.hidden;chosen.clear();$('layer-batch').textContent=batch.hidden?'多選':'完成';renderLayers()};
 $('pick-none').onclick=()=>{chosen.clear();renderLayers()};
 $('pick-all').onclick=()=>{for(const l of state.layers)if(!l.locked&&(!current||l.id===current))for(const o of results(l))chosen.add(o.id);renderLayers()};
 const dialog=document.createElement('dialog');document.body.append(dialog);
 dialog.id='batch-dialog';dialog.innerHTML='<h2>批次操作</h2><p></p><label>動作<select id="batch-action"><option value="move">移動至圖層</option><option value="copy">複製至圖層</option><option value="color">修改顏色</option><option value="hide">隱藏</option><option value="show">顯示</option><option value="route">依勾選順序串成航線</option><option value="delete">刪除</option></select></label><label>目的圖層<select id="batch-target"></select></label><label>顏色<input type="color" id="batch-color"></label><label>航速（kt）<input type="number" min="1" id="batch-speed" value="120"></label><ol></ol><output></output><div class="row"><button id="batch-close">取消</button><button class="primary" id="batch-confirm">套用</button></div>';
 const action=$('batch-action'),target=$('batch-target'),speed=$('batch-speed'),preview=dialog.querySelector('ol'),out=dialog.querySelector('output');
 let rows=[];
 function review(){
  const route=action.value==='route';
  speed.parentElement.hidden=!route;target.parentElement.hidden=!['route','move','copy'].includes(action.value);$('batch-color').parentElement.hidden=action.value!=='color';
  preview.replaceChildren();out.textContent='';$('batch-confirm').disabled=false;
  if(!route)return;
  if(rows.length<2||rows.some(r=>r.object.type!=='point')||!(speed.valueAsNumber>0)){out.textContent='請選取至少兩個標記點並輸入正航速';$('batch-confirm').disabled=true;return}
  let total=0;
  rows.forEach(({object:o},i)=>{
   const li=document.createElement('li');li.textContent=o.name;
   if(i){const a=rows[i-1].object.points[0],b=o.points[0],d=distance(a,b);total+=d;li.append(' · '+((bearing(a,b)+360)%360).toFixed(1)+'°T · '+formatDistance(d)+' · '+(d/1852/speed.valueAsNumber*60).toFixed(1)+' 分')}
   if(i){const up=document.createElement('button');up.textContent='↑';up.title='上移';up.onclick=()=>{[rows[i-1],rows[i]]=[rows[i],rows[i-1]];review()};li.append(up)}
   preview.append(li)
  });
  const mins=total/1852/speed.valueAsNumber*60;
  out.textContent=formatDistance(total)+' · '+mins.toFixed(1)+' 分 · 現在出發預計 '+new Date(Date.now()+mins*60000).toLocaleString()+' 抵達（等地速估算）'
 }
 action.onchange=speed.oninput=review;$('batch-close').onclick=()=>dialog.close();
 $('apply-batch').onclick=()=>{
  rows=[...chosen].map(id=>getObject(id)).filter(Boolean);
  if(!rows.length)return toast('請先勾選物件');
  dialog.querySelector('p').textContent='已選 '+rows.length+' 個物件';
  target.replaceChildren(...state.layers.filter(l=>!l.locked).map(l=>new Option(l.name,l.id)));if(!activeLayer().locked)target.value=activeLayer().id;
  $('batch-color').value=state.settings.color;review();dialog.showModal()
 };
 $('batch-confirm').onclick=()=>{
  const dest=state.layers.find(l=>l.id===target.value),a=action.value;
  if(rows.some(r=>r.layer.locked)||(!target.parentElement.hidden&&(!dest||dest.locked)))return toast('請先解除圖層鎖定');
  if(a==='delete'&&!confirm('刪除所選 '+rows.length+' 個物件？'))return;
  snapshot('批次操作');
  if(a==='move'||a==='delete')for(const l of state.layers)if(!l.locked&&(a==='delete'||l!==dest))l.objects=l.objects.filter(o=>!chosen.has(o.id));
  if(a==='route'){
   dest.visible=true;dest.objects.push({id:uid(),type:'line',name:'航線 '+rows[0].object.name+' → '+rows.at(-1).object.name,points:rows.map(r=>[...r.object.points[0]]),color:state.settings.color,description:[...preview.children].map(li=>li.textContent.replace('↑','')).join('\n')+'\n'+out.textContent})
  }else for(const {layer,object:o} of rows){
   if(a==='move'&&layer!==dest)dest.objects.push(o);
   if(a==='copy')dest.objects.push({...clone(o),id:uid(),name:o.name+' 副本'});
   if(a==='color'){o.colorOverride=true;o.color=$('batch-color').value;for(const p of o.pointProperties||[])if(p)p.color=o.color}
   if(a==='hide'||a==='show')o.visible=a==='show'
  }
  selected=null;handles.clearLayers();$('editor-panel').hidden=true;dialog.close();chosen.clear();renderLayers();renderObjects();save('批次操作完成，可復原')
 };

 list.addEventListener('click',e=>{
  const row=e.target.closest('.layer-entry'),l=row&&state.layers.find(x=>x.id===row.dataset.layerId);
  if(!l?.locked||e.target.closest('summary,.locate-toggle,.lock-layer'))return;
  if(e.target.closest('button,input,select,label')){e.preventDefault();e.stopImmediatePropagation();readOnly(l)}
 },true);
 const head=ws.querySelector('.workspace-heading');
 head.innerHTML='<span>工作空間</span><button id="sheet-close" aria-label="收合工作空間">‹</button>';
 $('sheet-close').onclick=()=>collapseWorkspace(true);
 mobile.addEventListener('change',()=>{current='';refresh();map.invalidateSize()});
 function grips(){
  for(const s of ws.querySelectorAll(':scope>details>summary,.layout-group>details>summary,.layer-entry>details>summary,.layer-ui-group>summary,[data-object-id]>summary')){
   if(s.querySelector('.sort-grip'))continue;
   const g=document.createElement('span');g.className='sort-grip';g.textContent='⠿';g.title='長按拖曳排序';g.onclick=e=>{e.stopPropagation();e.preventDefault()};s.append(g)
  }
 }
 const originalSelect=selectObject;
 selectObject=id=>{if(!readOnly(getObject(id)?.layer))originalSelect(id)};
 const orderButton=ws.querySelector('.workspace-order-button');
 const hint=ws.querySelector('.workspace-sort-hint');
 if(hint)hint.textContent='長按 ⠿ 拖曳排序';
 const headerLine=document.createElement('div');
 headerLine.className='workspace-heading-line';
 headerLine.append(head.firstElementChild,...[orderButton,hint].filter(Boolean));
 head.prepend(headerLine);
 const historyList=$('action-history-list');if(historyList){const note=document.createElement('small');note.textContent='重新整理後會清除本次復原紀錄';historyList.before(note)}
 const settings=$('settings-panel').querySelector('.section-body')||$('settings-panel');
 for(const [key,title] of [['clusterPoints','縮小時聚合標記點'],['muteGuide','不再顯示操作提示']]){
  const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id=key;c.checked=!!state.settings[key];l.append(c,title);settings.prepend(l);
  c.onchange=()=>{state.settings[key]=c.checked;save();if(key==='clusterPoints')syncSpatialViewport();else operationGuide.hidden=c.checked}
 }
 const clusters=L.layerGroup().addTo(map);
 function cluster(records){
  clusters.clearLayers();if(!state.settings.clusterPoints||map.getZoom()>=12)return records;
  const bins=new Map(),skip=new Set();
  for(const r of records){
   if(r.object.type!=='point'||r.object.id===selected||r.object.pointRings?.length||r.object.pointRadiusM)continue;
   const a=map.latLngToContainerPoint(r.object.points[0]);if(!map.getSize().contains(a))continue;
   const key=Math.floor(a.x/52)+':'+Math.floor(a.y/52);
   if(!bins.has(key))bins.set(key,[]);bins.get(key).push(r)
  }
  for(const bin of bins.values()){
   if(bin.length<2)continue;
   const bounds=L.latLngBounds(pointsNearWorld(bin.map(r=>r.object.points[0]),map.getCenter().lng));
   L.marker(bounds.getCenter(),{icon:L.divIcon({className:'object-cluster',html:String(bin.length),iconSize:[36,36]}),title:'放大查看 '+bin.length+' 個標記'}).on('click',()=>map.setView(bounds.getCenter(),Math.min(12,map.getZoom()+2))).addTo(clusters);
   bin.forEach(r=>skip.add(r))
  }
  return records.filter(r=>!skip.has(r))
 }
 list.addEventListener('click',e=>{if(e.target.closest('[data-object-id] button')){returnTo=current;lastPosition=ws.scrollTop}},true);const editor=$('editor-panel'),body=editor.querySelector('.section-body'),advanced=document.createElement('details');
 advanced.className='editor-advanced';advanced.innerHTML='<summary>進階設定</summary>';
 const apply=$('apply-object').parentElement;apply.classList.add('edit-actions');
 const basic=new Set([$('objname'),$('object-layer'),$('object-color'),$('object-coords'),detailPointRoot,apply,$('editor-feedback')]);
 for(const node of [...body.children]){
  if(basic.has(node)||node.matches('label[for="objname"],label[for="object-layer"],label[for="object-color"]')||node.contains(detailPointRoot)||node.querySelector('#object-color,#objname,#object-layer,.palette,.color-grid'))continue;
  advanced.append(node)
 }
 body.append(advanced,$('editor-feedback'),apply);
 let lastPosition=0,returnTo='';function editing(){
  advanced.open=false;
  requestAnimationFrame(()=>{ws.scrollTop+=editor.getBoundingClientRect().top-ws.getBoundingClientRect().top-48})
 }
 function restored(){if(!mobile.matches)return;requestAnimationFrame(()=>{if(returnTo===activeLayer().id){enter(returnTo);requestAnimationFrame(()=>ws.scrollTop=lastPosition)}else{showEditingLayer()}returnTo=''})}
 let timer;
 const observer=new MutationObserver(changes=>{
  if(changes.every(x=>[...x.addedNodes].every(n=>n.classList?.contains('sort-grip'))))return;
  clearTimeout(timer);timer=setTimeout(grips,35)
 });observer.observe(ws,{childList:true,subtree:true});
 grips();
 return {refresh,enter,switchLayer,resetFilter,entry,lockButton,results,editing,restored,cluster,mobile,guard:()=>readOnly(activeLayer())}
}
desk=setupDesk();renderLayers();syncSpatialViewport();

const interfaceZoom=document.createElement('fieldset');
interfaceZoom.innerHTML='<legend>縮放</legend>';
$('settings-panel').querySelector('.section-body').prepend(interfaceZoom);
const zoomControls=[
 ['toolbarZoom','工具列','--toolbar-zoom'],
 ['workspaceZoom','工作空間','--workspace-zoom']
].map(([key,title,property])=>{
 const label=document.createElement('label');
 const input=document.createElement('input');
 const result=document.createElement('output');
 input.type='range';input.min='10';input.max='130';input.step='5';
 input.setAttribute('aria-label',title+'縮放');
 label.append(title+' ',result,input);interfaceZoom.append(label);
 input.oninput=()=>{state.settings[key]=input.valueAsNumber;applyInterfaceZoom()};
 input.onchange=()=>save();
 return {key,property,input,result};
});
const resetZoom=document.createElement('button');
resetZoom.type='button';resetZoom.textContent='恢復 100%';
resetZoom.onclick=()=>{
 for(const {key} of zoomControls)state.settings[key]=100;
 applyInterfaceZoom();save();
};
interfaceZoom.append(resetZoom);
function applyInterfaceZoom(){
 for(const {key,property,input,result} of zoomControls){
  const value=Number(state.settings[key])||100;
  input.value=String(Math.max(Number(input.min),Math.min(Number(input.max),value)));
  result.value=input.value+'%';
  document.documentElement.style.setProperty(property,String(input.valueAsNumber/100));
 }
 requestAnimationFrame(()=>map.invalidateSize({pan:false}));
}
const refreshBeforeInterfaceZoom=refreshUI;
refreshUI=function(){refreshBeforeInterfaceZoom();applyInterfaceZoom()};
applyInterfaceZoom();

function addPrintRivers(pm){
 if(!riverController)return;
 pm.createPane('riverPane').style.zIndex='260';
 for(const layer of riverController.getPrintLayers())layer.addTo(pm);
}
if($('rivers-panel-body')){
riverController = createRiverController({
  map,
  L,
  managedViewport:true,
  baseUrl: new URL('./rivers',import.meta.url).href,
  panelMount: $('rivers-panel-body'),
  getSettings: () => state.settings,
  onSettingsChange: next => {
    state.settings.riversVisible = next.visible;
    state.settings.riverOpacity = next.opacity;
    state.settings.riverColor = next.color;
    state.settings.riverNames = next.showNames;
    state.settings.riverCountry = next.selectedCountry;
    state.settings.hiddenRiverIds = next.hiddenIds;
    save();
  },
  getTool: () => tool,
  isBrightMode: () => state.settings.theme === 'bright',
  pair,
  bindTerrainHeight,
  onCopyToLayer: (summary, detail, geom) => {
    const lines = geom?.type === 'MultiLineString'
      ? geom.coordinates
      : geom?.type === 'LineString'
        ? [geom.coordinates]
        : [];
    if (!lines.length) {
      toast('找不到可複製的河川幾何資料');
      return;
    }
    snapshot();
    const layer = {
      id: uid(),
      name: `${summary.name} 副本`,
      visible: true,
      objects: lines.map((line, idx) => ({
        id: uid(),
        type: 'line',
        name: lines.length > 1 ? `${summary.name} (${idx + 1})` : summary.name,
        description: `${detail?.summary || ''}\n來源：${detail?.source || 'Natural Earth'}`,
        points: line.map(([lng, lat]) => [lat, lng, 0]),
        color: state.settings.riverColor || '#4cc3f7',
      })),
    };
    state.layers.push(layer);
    state.activeLayerId = layer.id;
    save('已建立可修改的河川副本圖層');
    renderLayers();
    renderObjects();
    openPanel('layers-panel');
  },
  onRevealItem: key => revealWorkspaceItem(key),
  onToast: toast,
});
const refreshBeforeRivers=refreshUI;
refreshUI=function(){refreshBeforeRivers();riverController.refresh()};
}

let viewportUpdateTimer,viewportProgressTimer,viewportUpdateId=0;
var activeViewportUpdate=false;
const viewportProgress=document.createElement('div');
viewportProgress.className='viewport-update-progress';
viewportProgress.hidden=true;
viewportProgress.setAttribute('role','status');
map.getContainer().parentElement.append(viewportProgress);
function showViewportProgress(percent,stage){
 viewportProgress.textContent='更新圖層 '+percent+'% · '+stage;
}
function cancelViewportUpdate(){
 viewportUpdateId++;
 activeViewportUpdate=false;
 clearTimeout(viewportUpdateTimer);
 clearTimeout(viewportProgressTimer);
 viewportProgress.hidden=true;
 riverController?.cancelRefresh();
}
const viewportFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
async function updateViewportLayers(id){
 activeViewportUpdate=true;
 showViewportProgress(0,'地圖物件');
 viewportProgressTimer=setTimeout(()=>{if(id===viewportUpdateId)viewportProgress.hidden=false},350);
 try{
  await viewportFrame();
  if(id!==viewportUpdateId)return;
  await syncSpatialViewport();
  if(id!==viewportUpdateId)return;
  showViewportProgress(60,'機場與港口');
  await viewportFrame();
  if(id!==viewportUpdateId)return;
  updateAirportMap();
  showViewportProgress(80,'河川');
  await viewportFrame();
  if(id!==viewportUpdateId)return;
  await riverController?.refresh();
  if(id===viewportUpdateId)showViewportProgress(100,'完成');
 }catch(error){
  if(id===viewportUpdateId)toast('圖層更新未完成：'+error.message);
 }finally{
  if(id===viewportUpdateId){
   clearTimeout(viewportProgressTimer);
   activeViewportUpdate=false;
   viewportProgress.hidden=true;
  }
 }
}
map.on('movestart zoomstart',cancelViewportUpdate);
map.on('moveend resize',()=>{
 cancelViewportUpdate();
 const id=viewportUpdateId;
 viewportUpdateTimer=setTimeout(()=>{if(!viewportMoving&&id===viewportUpdateId)updateViewportLayers(id)},110);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {connectGoogleWorkspace} from '../G/google-workspace.mjs';
import {ObjectSpatialIndex,diffVisible} from '../G/spatial-objects.mjs';
import {standardLongitude,unwrapLongitudes,pointsNearWorld,worldMinimumZoom} from '../G/continuous-world.mjs';
import {printRaster} from '../G/print-raster.mjs';

test('current release loads Drive data, remembers it and restores the pre-load project', async () => {
 const storage=new Map();
 const cloud={layers:[{id:'cloud',objects:[{}]}]};
 const previous={layers:[{id:'local',objects:[]}]};
 let local=previous, oauth, script, writable=false, restores=0, writes=0, stored=cloud, version=2;
 const controls=Array.from({length:4},()=>({removeAttribute(){}}));
 const nodes={'[role=status]':{},'[data-cloud-time]':{},'[data-local-time]':{},'[data-applied]':{},progress:{parentElement:{}},'[data-progress] span':{}};
 globalThis.localStorage={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)};
 globalThis.document={head:{append:node=>script=node},createElement:()=>({querySelectorAll:()=>controls,querySelector:key=>nodes[key]})};
 globalThis.google={accounts:{oauth2:{initTokenClient(options){oauth=options.callback;return{requestAccessToken(){}}}}}};
 globalThis.confirm=()=>true;
 globalThis.fetch=async(url,options)=>{
  if(options.method)writes++;
  if(options.method==='PATCH'){stored=JSON.parse(options.body.split('\r\n\r\n').at(-1).split('\r\n--')[0]);version++}
  const metadata={id:'a',version:String(version),modifiedTime:'2026-12-01T00:00:00Z'};
  return {ok:true,json:async()=>options.method?metadata:url.includes('alt=media')?stored:{files:[metadata]}};
 };
 connectGoogleWorkspace({mount:{prepend(){}},capture:()=>structuredClone(local),validate:value=>value,localSavedAt:()=>Date.now(),
  restore:async(data,progress)=>{
   if(!writable)throw Error('storage failed');
   const before=local;
   progress?.(90);
   local=data;restores++;
   return {state:before};
  }});
 script.onload();
 controls[0].onclick();oauth({access_token:'fixture',expires_in:3600});
 await new Promise(resolve=>setImmediate(resolve));
 assert(!controls[2].disabled);
 assert.match(nodes['[role=status]'].textContent,/storage failed/);
 assert(!storage.has('mps-google-workspace-applied'));
 writable=true;
 await controls[0].onclick();
 assert.equal(nodes.progress.value,100);
 assert(!controls[2].disabled);
 assert(!controls[3].hidden);
 assert.match(nodes['[data-applied]'].textContent,/2.*1 個圖層/);
 assert.match(nodes['[data-local-time]'].textContent,/本機儲存時間/);
 await controls[3].onclick();
 assert.deepEqual(local,previous);
 assert.equal(restores,2);
 assert.equal(writes,0);
 version++; // Another device uploaded after this device finished loading.
 await controls[2].onclick();
 assert.equal(writes,2);
 assert.deepEqual(stored,previous);
 assert.equal(nodes.progress.value,100);
 assert.match(nodes['[role=status]'].textContent,/上傳時間/);
 await controls[2].onclick();
 assert.equal(writes,2);
 assert.match(nodes['[role=status]'].textContent,/無須重新上傳/);
});

test('visibility toggles reuse the index for many layers', () => {
 const layers=Array.from({length:150},(_,l)=>({id:String(l),visible:true,objects:Array.from({length:60},(_,i)=>({id:l+':'+i,points:[[25,121]]}))}));
 const index=new ObjectSpatialIndex(layers),bounds={west:120,east:122,south:24,north:26};
 const original=index.query(bounds);
 assert.equal(original.length,9000);
 layers[0].visible=false;
 const diff=diffVisible(new Map(original.map(item=>[item.key,item])),index.query(bounds));
 assert.equal(diff.removed.length,60);
 assert.equal(diff.added.length,0);
});

test('print preview retries only missing tiles and applies opacity to the raster', async () => {
 let failedUrl,requests=0,marks=0;
 const draws=[];
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){draws.push(this.globalAlpha)},fillRect(){marks++}}),toDataURL:()=> 'data:image/png;base64,test'})};
 globalThis.L={imageOverlay:(url,bounds,options)=>({url,bounds,options})};
 globalThis.createImageBitmap=async()=>({close(){}});
 const bounds={getWest:()=>120,getEast:()=>122,getNorth:()=>26,getSouth:()=>24};
 const map={getSize:()=>({x:256,y:256}),getBounds:()=>bounds,containerPointToLatLng:([x,y])=>({lat:26-y/128,lng:120+x/128})};
 globalThis.fetch=async url=>{requests++;failedUrl??=url;return {ok:url!==failedUrl,blob:async()=>new Blob()}};
 const cache=new Map();
 const incomplete=await printRaster(map,'street',.75,undefined,cache);
 assert.equal(incomplete.mpsMissingTiles,1);assert(marks>0);assert(draws.every(alpha=>alpha===.75));
 const before=requests;
 globalThis.fetch=async()=>{requests++;return{ok:true,blob:async()=>new Blob()}};
 assert.equal((await printRaster(map,'street',.75,undefined,cache)).mpsMissingTiles,0);
 assert.equal(requests-before,1);
});

test('app and PWA shell versions align and cached files exist', () => {
 const file=name=>new URL('../G/'+name,import.meta.url);
 const index=fs.readFileSync(file('index.html'),'utf8'),worker=fs.readFileSync(file('sw.js'),'utf8');
 const version=/workspace\.js\?v=(\d+)/.exec(index)?.[1];
 assert(version);assert(worker.includes('mps-g-shell-v'+version));
 assert(worker.includes('workspace.js?v='+version));
 for(const path of JSON.parse(fs.readFileSync(file('offline-files.json'),'utf8')))assert(fs.existsSync(file(path)),path);
 const source=fs.readFileSync(file('workspace.js'),'utf8');
 const start=source.indexOf('const saveBeforeTerrain=save;'),end=source.indexOf('\n};',start)+3;
 assert.equal(vm.runInNewContext(source.slice(start,end)+'\nsave()', {save:()=>true,schedulePointTerrain(){}}),true);
});

test('main-map names are deferred above 50 NM and remounted without affecting measurements or print', () => {
 const source=fs.readFileSync(new URL('../G/workspace.js',import.meta.url),'utf8');
 const start=source.indexOf('let suppressMapNames'),end=source.indexOf('const linkTooltipAria=',start);
 const map={fire(){}},printMap={},events=[];
 class Tooltip {
  constructor(options){this.options=options;}
  onAdd(){events.push('mount');this.element={};}
  onRemove(){events.push('unmount');}
  update(){events.push('update');}
  getElement(){return this.element;}
  _animateZoom(){events.push('zoom');}
  _updatePosition(){events.push('position');}
  static include(methods){Object.assign(this.prototype,methods);}
 }
 const context=vm.createContext({map,L:{Tooltip},factor:unit=>({nm:1852,km:1000,m:1})[unit],repositionAreaNames(){},scheduleLabelLayoutWhenReady(){}});
 vm.runInContext(source.slice(start,end),context);
 assert.equal(context.scaleHidesNames(50,'nm'),false);
 assert.equal(context.scaleHidesNames(100,'nm'),true);
 assert.equal(context.scaleHidesNames(92.6,'km'),false);
 assert.equal(context.scaleHidesNames(100,'km'),true);
 assert.equal(context.scaleHidesNames(92600,'m'),false);
 const name=new Tooltip({permanent:true,className:'regional-route-name'});
 context.setMapNameVisibility(true);
 name.onAdd(map);name.update();name._animateZoom({});name._updatePosition();
 assert.equal(name.getElement(),undefined);
 assert.deepEqual(events,[]);
 const distance=new Tooltip({className:'mps-label-distance'}),printName=new Tooltip({});
 distance.onAdd(map);printName.onAdd(printMap);
 assert.deepEqual(events,['mount','mount']);
 context.setMapNameVisibility(false);
 assert(name.getElement());
 context.setMapNameVisibility(true);
 assert.equal(name.getElement(),undefined);
 name.onRemove(map);
 context.setMapNameVisibility(false);
 assert.deepEqual(events,['mount','mount','mount','unmount']);
});

test('recovering a workspace locates its visible layer only when the current view is empty', () => {
 const source=fs.readFileSync(new URL('../G/workspace.js',import.meta.url),'utf8');
 const from=source.indexOf('function focusRestoredLayers('),to=source.indexOf('function restoreCompleteProject()',from);
 const layer={id:'visible',visible:true,objects:[{points:[[25,121]]},{visible:false,points:[[60,40]]}]};
 const project={activeLayerId:'hidden',layers:[{id:'hidden',visible:false,objects:[{points:[[1,2]]}]},layer]};
 let current=[],fitted;
 const context=vm.createContext({
  userSpatialIndex:{query:()=>current},usableMapSize:()=>true,spatialBounds:()=>({}),
  map:{getSize:()=>({x:300,y:400}),fitBounds:bounds=>{fitted=bounds.points}},
  L:{latLngBounds:()=>({points:[],extend(point){this.points.push(point)},isValid(){return !!this.points.length}})}
 });
 vm.runInContext(source.slice(from,to),context);
 assert.equal(context.focusRestoredLayers(project),true);
 assert.deepEqual(fitted.map(point=>Array.from(point)),[[25,121]]);
 current=[{layer,object:layer.objects[0]}];
 assert.equal(context.focusRestoredLayers(project),false);
 assert.equal(context.focusRestoredLayers({layers:[project.layers[0]]}),false);
});

test('imagery credits compact after five seconds', () => {
 const source=fs.readFileSync(new URL('../G/workspace.js',import.meta.url),'utf8');
 const from=source.indexOf('function updateProviderNotice()'),to=source.indexOf("map.on(",from);
 const street={getAttribution:()=> 'OSM'},satellite={getAttribution:()=> 'Esri'};
 const classes=new Set(),notice={};
 let active=satellite,timer;
 const context=vm.createContext({street,satellite,offlineBasemapLayers:new Map(),providerNotice:notice,shownBasemap:null,providerTimer:null,
  setTimeout:(callback,delay)=>{assert.equal(delay,5000);timer=callback},clearTimeout(){},
  map:{hasLayer:layer=>layer===active,invalidateSize(){}},
  document:{body:{classList:{remove:key=>classes.delete(key),add:key=>classes.add(key),toggle:(key,on)=>on?classes.add(key):classes.delete(key)}}}
 });
 vm.runInContext(source.slice(from,to),context);
 context.updateProviderNotice();assert.equal(notice.hidden,false);
 timer();assert(classes.has('provider-credit-compact'));assert.equal(notice.hidden,false);
 active=street;context.updateProviderNotice();timer();
 assert.equal(notice.hidden,true);assert(!classes.has('has-provider-credit'));
});

test('world wrapping uses short paths and a single viewport-wide world', () => {
 assert.deepEqual(unwrapLongitudes([{lng:179},{lng:-179},{lng:-177}]),[179,181,183]);
 assert.deepEqual(pointsNearWorld([[4,179,0],[4,-179,0]],-175),[[4,-181,0],[4,-179,0]]);
 assert.equal(standardLongitude(181),-179);
 assert.equal(standardLongitude(-181),179);
 for(const width of [375,390,430,844,1694,2560]){
  assert(Math.abs(256*2**worldMinimumZoom(width)-width)<1e-8);
 }
});

test('both regional and global airway controls load geometry without exposing new waypoints', async () => {
 const {mountRegionalAirways,joinAirwaySegments}=await import('../G/regional-airways.mjs');
 const paths=[];
 const makeElement=()=>({
  children:[],append(...children){this.children.push(...children);this.lastElementChild=this.children.at(-1)},
  setAttribute(){},after(element){this.panel=element},
  set innerHTML(value){this.append(makeElement(),makeElement())}
 });
 const makeGroup=()=>({items:new Set(),addTo(owner){owner.addLayer(this);return this},addLayer(layer){this.items.add(layer)},removeLayer(layer){this.items.delete(layer)},getLayers(){return [...this.items]},hasLayer(layer){return this.items.has(layer)},clearLayers(){this.items.clear()},eachLayer(fn){this.items.forEach(fn)}});
 const bounds={getWest:()=>100,getEast:()=>160,getSouth:()=>-10,getNorth:()=>60,contains:()=>true};
 const map={...makeGroup(),getBounds:()=>bounds,getCenter:()=>({lat:25,lng:125}),getZoom:()=>6,on(){}};
 const L={layerGroup:makeGroup,canvas:()=>({}),polyline(segments){paths.push(segments);return {addTo(group){group.addLayer(this);return this},bindPopup(){return this},setLatLngs(next){paths.push(next)}}}};
 globalThis.document={createElement:makeElement,createTextNode:text=>text};
 globalThis.fetch=async url=>({ok:true,json:async()=>({region:url.includes('japan')?'japan':'north-east-asia',routes:[url.includes('japan')?['T1','',30,120,'',31,121]:['T1','',31,121,'',32,122]],points:[]})});
 const mount=makeElement();let settings={regionalAirways:{}};
 let saves=0;
 const sync=mountRegionalAirways({L,map,mount,getSettings:()=>settings,save(){saves++},formatPair:String});
 const [japan,,,global]=mount.panel.lastElementChild.children;
 const children=section=>section.children.slice(2).map(label=>label.children[0]);
 assert.equal(children(japan).length,4);assert.equal(children(global).length,2);
 for(const section of [japan,global]){
  const [show]=children(section);show.checked=true;show.onchange();
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(section.children[1].textContent,/^1 航段/);
 }
 assert.equal(paths.length,2);
 assert.deepEqual(paths.at(-1),[[[30,120],[31,121],[32,122]]]);
 settings={regionalAirways:{'north-east-asia':{routes:true}}};
 await sync();
 assert.equal(children(japan)[0].checked,false);
 assert.equal(children(global)[0].checked,true);
 assert.deepEqual(paths.at(-1),[[[31,121],[32,122]]]);
 assert.equal(saves,2);
 settings={regionalAirways:{japan:{routes:true},'north-east-asia':{routes:true}}};
 await sync();
 assert.deepEqual(paths.at(-1),[[[30,120],[31,121],[32,122]]]);
 assert.equal(saves,2);
 assert.deepEqual(joinAirwaySegments([
  [[0,179],[0,180]],[[0,-180],[0,-179]],[[0,180],[0,179]],[[1,15],[2,16]]
 ]),[[[0,179],[0,180],[0,-179]],[[1,15],[2,16]]]);
});

test('global facility snapshot contains unique civil airports and commercial ports in six continents', () => {
 const {airports}=JSON.parse(fs.readFileSync(new URL('../G/airports.json',import.meta.url),'utf8'));
 assert.equal(new Set(airports.map(row=>row.id)).size,airports.length);
 assert(airports.every(({category,position})=>['civil','port'].includes(category)&&Math.abs(position[0])<=90&&Math.abs(position[1])<=180));
 for(const continent of ['AS','EU','AF','NA','SA','OC'])for(const category of ['civil','port'])assert(airports.some(row=>row.continent===continent&&row.category===category));
});

test('GeoJSON exchanges point, line and polygon coordinates with elevations', async () => {
 const {readGeoJSON,writeGeoJSON}=await import('../G/review-tools.mjs');
 const fixtures=[
  {type:'point',name:'A',description:'Point',points:[[25,120,45]]},
  {type:'line',name:'B',description:'',points:[[25,179,75],[26,-179,80]]},
  {type:'polygon',name:'C',description:'',points:[[1,2,0],[2,3,0],[2,2,0]]}
 ];
 assert.deepEqual(readGeoJSON(JSON.parse(writeGeoJSON(fixtures))),fixtures);
 assert.throws(()=>readGeoJSON({type:'Point',coordinates:[181,25]}),/無效/);
});

test('GPX exchanges waypoints and separated track segments, with optional heights', async () => {
 const {readGPX,writeGPX}=await import('../G/review-tools.mjs');
 const node=(localName,children=[],attrs={},textContent='')=>({localName,children,getAttribute:key=>attrs[key],textContent});
 const a=node('trkpt',[node('ele',[],{},'123')],{lat:'25',lon:'121'});
 const b=node('trkpt',[],{lat:'26',lon:'122'});
 const xml={querySelector:()=>null,documentElement:node('gpx',[node('trk',[node('name',[],{},'A&B'),node('trkseg',[a,b]),node('trkseg',[b,a])])])};
 const tracks=readGPX(xml);
 assert.equal(tracks.length,2);
 assert.deepEqual(tracks[0].points,[[25,121,123],[26,122,0]]);
 assert.match(writeGPX(tracks,value=>value.replaceAll('&','&amp;')),/<name>A&amp;B<\/name>/);
 assert.throws(()=>readGPX({...xml,documentElement:node('gpx',[node('wpt')])}),/無效/);
});

test('Google PWA has a fixed identity and cleanup only selects its shell cache family', async () => {
 const {oldAppCaches}=await import('../G/ios-pwa.mjs');
 const manifest=JSON.parse(fs.readFileSync(new URL('../G/manifest.webmanifest',import.meta.url),'utf8'));
 const url='https://leharold.github.io/MPS/G/manifest.webmanifest';
 assert.equal(manifest.id,'/MPS/G/');
 assert.equal(new URL(manifest.start_url,url).pathname,'/MPS/G/');
 assert.equal(new URL(manifest.scope,url).pathname,'/MPS/G/');
 assert.deepEqual(oldAppCaches(['map-workspace-v210','mps-g-shell-v254','mps-g-shell-v253','map-workspace-google-v253','shared-offline-maps','other-pwa-shell-v3'],'mps-g-shell-v254'),['mps-g-shell-v253','map-workspace-google-v253']);
 assert.throws(()=>oldAppCaches([],'map-workspace-v210'));
});

test('Google service worker leaves sibling and cross-origin requests unhandled', () => {
 const listeners={};
 const self={registration:{scope:'https://leharold.github.io/MPS/G/'},addEventListener:(name,listener)=>listeners[name]=listener};
 const context=vm.createContext({self,URL,caches:{open:()=>Promise.resolve({match:()=>Promise.resolve(null)})},Response});
 vm.runInContext(fs.readFileSync(new URL('../G/sw.js',import.meta.url),'utf8'),context);
 const sends=[];
 for(const url of ['https://leharold.github.io/MPS/index.html','https://leharold.github.io/MPS/G-alt/','https://leharold.github.io/another-pwa/','https://example.org/MPS/G/']){
  listeners.fetch({request:{url,method:'GET'},respondWith:value=>sends.push(value)});
 }
 assert.equal(sends.length,0);
});

test('mobile mouse entry starts dwell without movement and object jitter retains the timer', () => {
 const source=fs.readFileSync(new URL('../G/workspace.js',import.meta.url),'utf8');
 const start=source.indexOf('const hoverDwellMs='),end=source.indexOf("window.connectMapMouseInput(",start);
 let timerCount=0,delay,cleared=0;
 const context=vm.createContext({performance:{now:()=>1000},pointerInspection:true,state:{settings:{}},connectedTouches:new Set(),lastTouchAt:-Infinity,recordHoverDiag(){},lastMousePointerAt:-Infinity,tool:'pan',document:{body:{classList:{add(){}}}},mouseStatus:{},map:{mouseEventToLatLng:()=>({lat:25,lng:121})},scheduleCursorMotion(){},scheduleCursorHeight(){},hoverStart:null,hoverEvent:null,hoverLayer:null,hoverTimer:0,hideMapHover(){cleared++},setTimeout(callback,ms){timerCount++;delay=ms;return timerCount},revealMapHover(){}});
 vm.runInContext(source.slice(start,end),context);
 const element={},target={closest:selector=>selector.includes('leaflet-interactive')?element:null};
 context.queueMapHover({type:'pointerover',pointerType:'touch',pressure:.5,buttons:0,clientX:20,clientY:20,target});
 assert.equal(timerCount,1);assert.equal(delay,1000);
 context.queueMapHover({type:'pointermove',pointerType:'touch',pressure:0,buttons:0,clientX:30,clientY:20,target});
 assert.equal(timerCount,1);
 context.connectedTouches.add(1);
 context.queueMapHover({type:'pointermove',pointerType:'touch',buttons:1,clientX:30,clientY:20,target});
 assert.equal(cleared,2);
});

test('external mouse motion recovers from stale touch gestures and stuck map drag state', () => {
 const source=fs.readFileSync(new URL('../G/workspace.js',import.meta.url),'utf8');
 const start=source.indexOf('const hoverDwellMs='),end=source.indexOf("window.connectMapMouseInput(",start);
 let now=2000,cursorUpdates=0,heightUpdates=0,timers=0,finishedDrag=0;
 const draggable={_moving:true,finishDrag(){this._moving=false;finishedDrag++;}};
 const context=vm.createContext({
  performance:{now:()=>now},pointerInspection:false,state:{settings:{externalMouseCompatibility:true}},
  connectedTouches:new Set([7]),lastTouchAt:1000,recordHoverDiag(){},lastMousePointerAt:-Infinity,tool:'pan',
  document:{body:{classList:{add(){}}}},mouseStatus:{},
  map:{mouseEventToLatLng:()=>({lat:24.5,lng:121.2}),dragging:{_draggable:draggable}},
  scheduleCursorMotion(){cursorUpdates++;},scheduleCursorHeight(){heightUpdates++;},
  hoverStart:null,hoverEvent:null,hoverLayer:null,hoverTimer:0,hideMapHover(){},
  setTimeout(){return ++timers;},revealMapHover(){}
 });
 vm.runInContext(source.slice(start,end),context);
 const target={closest:()=>null};
 // Active recent touch (<500ms) still suppresses mouse hover.
 now=1300;
 context.queueMapHover({type:'pointermove',pointerType:'mouse',buttons:0,pressure:0,clientX:40,clientY:50,target});
 assert.equal(cursorUpdates,0);
 assert.equal(context.connectedTouches.size,1);
 // Once the interrupted app-switch touch is stale, unclicked mouse motion heals both states.
 now=1600;
 context.queueMapHover({type:'pointermove',pointerType:'mouse',buttons:0,pressure:0,clientX:40,clientY:50,target});
 assert.equal(context.connectedTouches.size,0);
 assert.equal(finishedDrag,1);
 assert.equal(cursorUpdates,1);
 assert.equal(heightUpdates,1);
 assert.equal(timers,1);
});

test('fresh page accepts legacy hover while touch-generated entry just after a tap stays suppressed', () => {
 const source=fs.readFileSync(new URL('../G/workspace.js',import.meta.url),'utf8');
 const start=source.indexOf('const hoverDwellMs='),end=source.indexOf("window.connectMapMouseInput(",start);
 let updates=0,delay;
 const context=vm.createContext({
  performance:{now:()=>100},pointerInspection:false,state:{settings:{}},connectedTouches:new Set(),
  lastTouchAt:-Infinity,recordHoverDiag(){},lastMousePointerAt:-Infinity,tool:'pan',document:{body:{classList:{add(){}}}},
  map:{mouseEventToLatLng:()=>({lat:0,lng:0})},scheduleCursorMotion(){updates++;},scheduleCursorHeight(){},
  mouseStatus:{},hoverTimer:0,hoverStart:null,hoverLayer:null,hoverEvent:null,
  hideMapHover(){},setTimeout(fn,ms){delay=ms;return 1;},revealMapHover(){}
 });
 vm.runInContext(source.slice(start,end),context);
 const event={type:'mouseover',clientX:20,clientY:40,target:{closest:()=>null},buttons:0,sourceCapabilities:{firesTouchEvents:true}};
 context.queueMapHover(event);
 assert.equal(updates,1);
 assert.equal(delay,1000);
 context.lastTouchAt=90;
 context.queueMapHover(event);
 assert.equal(updates,1);
 context.queueMapHover({...event,type:'mousemove',sourceCapabilities:{firesTouchEvents:false}});
 assert.equal(updates,2);
});

test('reload comparison retains only enabled probe counts for the current tab', () => {
 const source=fs.readFileSync(new URL('../G/workspace.js',import.meta.url),'utf8');
 const code=source.slice(source.indexOf('const probeKey='),source.indexOf('pointerProbe.onclick='));
 const storage=new Map();
 function open(type){
  const report={hidden:true},events={};
  const context=vm.createContext({
   pointerReport:report,pointerCounts:{win:2,move:2,mouse:3},
   window:{addEventListener:(name,fn)=>events[name]=fn},document:{addEventListener(){}},
   performance:{getEntriesByType:()=>[{type}]},
   sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
  });
  vm.runInContext(code,context);
  return {report,events};
 }
 const first=open('navigate');
 first.report.hidden=false;
 first.events.pagehide();
 const second=open('reload');
 assert.equal(second.report.hidden,false);
 assert.equal(open('navigate').report.hidden,true);
 second.report.hidden=true;
 second.events.pagehide();
 assert.equal(open('reload').report.hidden,true);
});

test('both workspace entries receive hover before later gesture handlers across fresh loads', () => {
 const bootstrap=fs.readFileSync(new URL('../G/mouse-input.js',import.meta.url),'utf8');
 for(const entry of ['index.html','workspace.html']){
  const html=fs.readFileSync(new URL('../G/'+entry,import.meta.url),'utf8');
  assert.match(html,/<script src="mouse-input\.js\?v=\d+"><\/script>[\s\S]*<script src="vendor\/leaflet\.js">/);
  const window=new EventTarget(),received=[];
  vm.runInNewContext(bootstrap,{window});
  window.addEventListener('pointermove',event=>event.stopImmediatePropagation(),{capture:true});
  window.connectMapMouseInput(event=>received.push(event.type));
  window.dispatchEvent(new Event('pointermove'));
  window.dispatchEvent(new Event('mousemove'));
  assert.deepEqual(received,['pointermove','mousemove']);
 }
});

test('mouse input leaves map touch sequences available to gesture handlers', () => {
 const window=new EventTarget();
 const bootstrap=fs.readFileSync(new URL('../G/mouse-input.js',import.meta.url),'utf8');
 vm.runInNewContext(bootstrap,{window});
 window.connectMapMouseInput(()=>{});
 const types=['pointerdown','touchstart','pointermove','touchmove','pointerup','touchend'];
 const received=[];
 for(const type of types){
  window.addEventListener(type,()=>received.push(type));
  const event=new Event(type,{cancelable:true});
  Object.defineProperty(event,'pointerType',{value:'touch'});
  assert.equal(window.dispatchEvent(event),true);
 }
 assert.deepEqual(received,types);
});

test('coordinate paste supports aviation, decimal, DMS and MGRS with bounds checks',async()=>{
 const {parsePair}=await import('../G/mobile-tools.mjs');
 assert.deepEqual(parsePair('2502N12134E'),[25+2/60,121+34/60,0]);
 assert.deepEqual(parsePair('25°30′00″N, 121°15′00″E'),parsePair('25.5,121.25'));
 const [lat,lon]=parsePair('31U DQ 48251 11932');
 assert.ok(Math.abs(lat-48.8582)<0.0001&&Math.abs(lon-2.2945)<0.0001);
 for(const bad of ['00UDQ4825111932','61UDQ4825111932','91,0','25,181'])assert.throws(()=>parsePair(bad));
});

test('navlog handles calm, headwind, crosswind, missing declination and impossible legs',async()=>{
 const {windLeg}=await import('../G/review-tools.mjs');
 assert.equal(windLeg(100,0,0,0,null,185200).heading,'N/A');
 assert.deepEqual(windLeg(120,20,0,0,0,185200),{gs:100,wca:0,heading:'000',minutes:60});
 assert.equal(windLeg(100,50,90,0,350,185200).heading,'020');
 assert.equal(windLeg(100,101,90,0,0,185200),null);
 assert.equal(windLeg(100,110,0,0,0,185200),null);
});

import {meeting,daylight,csvPoints,edgeDistance} from '../G/mission-extras.mjs';
test('CSV reads quoted notes, rejects invalid rows before import',()=>{
 assert.equal(csvPoints('名稱,緯度,經度,備註\n甲,25,121,"b,c"')[0].description,'b,c');
 assert.throws(()=>csvPoints('a,25,121\nb,,130'));
 assert.throws(()=>csvPoints('a,91,180'));
});
test('civil twilight brackets sunrise and sunset, polar night has no sunrise',()=>{
 const t=daylight(0,0,'2026-03-20');
 assert.ok(t[0]<t[1]&&t[1]<t[2]&&t[2]<t[3]);
 assert.equal(t[1].getUTCHours(),6);
 assert.equal(daylight(85,0,'2026-12-20')[1],null);
});
test('short range CPA distinguishes future crossing and divergence',()=>{
 const a={position:[0,0],speedKnots:60,heading:90},b={position:[0,1],speedKnots:60,heading:270};
 assert.ok(meeting(a,b).nm<.001);
 assert.equal(meeting(a,b).hours,.5);
 assert.equal(meeting({...a,heading:270},{...b,heading:90}).hours,0);
});
test('date line polygon has signed boundary distance',()=>{
 const area=[[-1,179],[1,179],[1,-179],[-1,-179]];
 assert.equal(edgeDistance([0,180],area),-60);
 assert.equal(edgeDistance([0,-178],area),60);
});

test('waypoint editor imports the cached coordinate editor URL',()=>{
 const file=name=>fs.readFileSync(new URL('../G/'+name,import.meta.url),'utf8');
 const dep=file('waypoint-picker.mjs').match(/map-inputs[.]mjs[?]v=\d+/)[0];
 assert.ok(file('sw.js').includes(dep));
 assert.ok(file('workspace.js').includes(dep));
});

test('weather times preserve UTC across months and reject invalid dates',async()=>{
 const {reportDate,weatherTime}=await import('../G/mobile-tools.mjs');
 const base=Date.parse('2027-01-01T00:05:00Z');
 assert.equal(reportDate('RCTP 312330Z',base).toISOString(),'2026-12-31T23:30:00.000Z');
 assert.match(weatherTime(reportDate('TAF RCTP 010000Z 0100/0206',base)),/2027-01-01 00:00 UTC/);
 assert.equal(weatherTime(reportDate('RCTP 999999Z',base)),'時間未知');
});

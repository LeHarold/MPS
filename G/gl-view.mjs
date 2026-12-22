// Separate camera keeps editing and print coordinates in their original projection.
function overlays(map,state,nameVisible){
 const features=[];
 function add(geometry,color,alpha=1,label=''){
  features.push({type:'Feature',geometry,properties:{color,alpha,label}});
 }
 map.eachLayer(layer=>{
  if(!(layer instanceof L.Path||layer instanceof L.Marker)||!layer.toGeoJSON)return;
  const opt=layer.options;
  if(!['userPointPane','userPane','routePane','fixPane','referencePane','referencePointPane','liveVehiclePane','airportPane','markerPane','overlayPane'].includes(opt.pane))return;
  if(opt.mpsWorkspaceKey?.startsWith('object:')||opt.pane==='userPointPane'||opt.opacity===0)return;
  const g=layer.toGeoJSON().geometry;
  if(!g)return;
  const tip=layer.getTooltip?.(),text=tip?.options.permanent?tip.getContent():'';
  add(g,opt.fillColor||opt.color||'#ffb95d',opt.opacity??1,typeof text==='string'&&!text.includes('<')?text:'');
 });
 for(const l of state.layers)if(l.visible)for(const o of l.objects){
  if(o.visible===false||!o.points.length)continue;
  const coords=o.points.map(([lat,lon])=>[lon,lat]);
  const geometry=o.type==='point'?{type:'Point',coordinates:coords[0]}:o.type==='polygon'?{type:'Polygon',coordinates:[[...coords,coords[0]]]}:{type:'LineString',coordinates:coords};
  add(geometry,o.color||l.color||'#f8ab49',(l.opacity??1)*(o.opacity??1),nameVisible(l,o.type==="polygon"?"areaNames":"pointNames")?o.name:"");
 }
 return {type:'FeatureCollection',features};
}
async function styleFor(light,signal){
 const res=await fetch('https://tiles.openfreemap.org/styles/'+(light?'positron':'dark'),{signal});
 if(!res.ok)throw Error('OpenFreeMap HTTP '+res.status);
 const style=await res.json();
 for(const layer of style.layers){
  const paint=layer.paint??={};
  if(paint['fill-pattern']==='wood-pattern')delete paint['fill-pattern'];
  if(layer.type==='background')paint['background-color']=light?'#e8eaec':'#172d43';
  if(layer.id==='water')paint['fill-color']=light?'#aecddd':'#071a30';
  if(!light&&layer.type==='fill'&&/wood|park|residential/.test(layer.id))paint['fill-color']=layer.id.includes('residential')?'#213c54':'#183e45';
  if(!light&&layer.type==='symbol'&&layer.layout?.['text-field'])Object.assign(paint,{'text-color':'#d3e4f4','text-halo-color':'#102237','text-halo-width':1});
 }
 return style;
}
export async function openGl({map,state,theme,load,nameVisible}){
 const dialog=document.createElement('dialog');
 dialog.className='gl-view';
 dialog.innerHTML='<div class="gl-tools"><button data-back>返回編輯</button><button data-mode="flat">平面</button><button data-mode="terrain">立體地形</button><button data-mode="globe">地球儀</button><button data-mount>中央山脈</button><button data-theme></button><button data-layer aria-pressed="true">圖層</button><button data-retry>重新載入</button><label>傾角 <input type="range" min="0" max="75" step="1"></label></div><div class="gl-stage"></div><div class="gl-status" role="status"></div>';
 document.body.append(dialog);dialog.showModal();
 const q=s=>dialog.querySelector(s),status=q('.gl-status'),pitch=q('input'),stage=q('.gl-stage');
 let gl,mode='flat',light=state.settings.theme==='bright',revision=0,controller,visible=true,frame,ready=false;
 const home=map.getCenter().wrap(),data=overlays(map,state,nameVisible);
 function say(text){status.textContent=text}
 function showLayers(){
  for(const id of ['areas','paths','pins','names'])if(gl.getLayer(id))gl.setLayoutProperty(id,'visibility',visible?'visible':'none');
  q('[data-layer]').setAttribute('aria-pressed',String(visible));
 }
 function switchMode(next,animate=true){
  mode=next;
  for(const b of dialog.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  if(!ready)return;
  gl.stop();
  if(gl.getTerrain())gl.setTerrain(null);if(mode!=='terrain'&&gl.getSource('dem'))gl.removeSource('dem');
  gl.setProjection({type:mode==='globe'?'globe':'mercator'});
  const target={duration:animate?750:0,pitch:0,bearing:0};
  if(mode==='terrain'){
  if(!gl.getSource('dem'))gl.addSource('dem',{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:14,attribution:'Elevation © Mapzen / AWS Terrarium'});
   gl.setTerrain({source:'dem',exaggeration:1.35});
   Object.assign(target,{pitch:58,bearing:-18,zoom:Math.max(gl.getZoom(),9)});
  }else if(mode==='globe'){
   if(animate)target.zoom=1.6;
  }
  gl.easeTo(target);
 }
 function setup(){

  gl.addSource('mps',{type:'geojson',data});
  const color=['get','color'],opacity=['get','alpha'];
  gl.addLayer({id:'areas',type:'fill',source:'mps',filter:['==','$type','Polygon'],paint:{'fill-color':color,'fill-opacity':['*',.13,opacity]}});
  gl.addLayer({id:'paths',type:'line',source:'mps',filter:['!=','$type','Point'],paint:{'line-color':color,'line-width':2,'line-opacity':opacity}});
  gl.addLayer({id:'pins',type:'circle',source:'mps',filter:['==','$type','Point'],paint:{'circle-radius':4,'circle-color':color,'circle-opacity':opacity,'circle-stroke-width':1,'circle-stroke-color':light?'#364956':'#fff','circle-stroke-opacity':opacity}});
  gl.addLayer({id:'names',type:'symbol',minzoom:7,source:'mps',layout:{'text-field':['get','label'],'text-font':['Noto Sans Regular'],'text-size':12,'text-offset':[0,1.1]},paint:{'text-color':light?'#142635':'#fff','text-opacity':opacity,'text-halo-width':1.5,'text-halo-color':light?'#fff':'#102238'}});
  ready=true;showLayers();switchMode(mode,false);
 }
 function update(){
  if(!gl||!ready)return;
  const p=gl.getCenter();pitch.value=gl.getPitch();
  say(p.lat.toFixed(4)+'°, '+p.wrap().lng.toFixed(4)+'° · '+Math.round(gl.getPitch())+'°'+(mode==='terrain'?' · 地形 1.35×':'')+' · '+(gl.loaded()?'圖層快照':'載入中…'));
 }
 async function refresh(){
  const id=++revision;controller?.abort();controller=new AbortController();
  ready=false;say('載入 OpenFreeMap…');
  q('[data-theme]').textContent=light?'深色':'淺色';
  try{
   const style=await styleFor(light,AbortSignal.any([controller.signal,AbortSignal.timeout(20000)]));
   if(id!==revision)return;
   if(gl){if(gl.getTerrain())gl.setTerrain(null);gl.setStyle(style,{diff:false});return}
   gl=new maplibregl.Map({container:stage,style,center:[home.lng,home.lat],zoom:map.getZoom()-1,maxPitch:75,attributionControl:false});
   gl.addControl(new maplibregl.NavigationControl({visualizePitch:true}));
   gl.addControl(new maplibregl.AttributionControl({compact:true,customAttribution:'OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors'}));
   gl.on('styleimagemissing',({id})=>{
    if(!['circle-11','wood-pattern'].includes(id)||gl.hasImage(id))return;
    const c=document.createElement('canvas');c.width=c.height=11;const ctx=c.getContext('2d');
    ctx.fillStyle=light?'#506880':'#adc9dd';ctx.beginPath();ctx.arc(5.5,5.5,id==='circle-11'?3:1,0,2*Math.PI);ctx.fill();
    gl.addImage(id,ctx.getImageData(0,0,11,11));
   });
   gl.on('style.load',setup);
   gl.on('error',e=>{say('圖資載入異常 · '+e.error.message);console.warn(e.error.message)});
   gl.on('move',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update)});
   gl.on('idle',update);
  }catch(e){if(id===revision)say('無法啟動 WebGL，請檢查連線與硬體加速。'+e.message)}
 }
 dialog.onclose=()=>{
  revision++;controller?.abort();cancelAnimationFrame(frame);
  if(gl){const pos=gl.getCenter().wrap(),z=gl.getZoom();gl.remove();map.setView([pos.lat,pos.lng],z+1,{animate:false})}
  dialog.remove();
 };
 q('[data-back]').onclick=()=>dialog.close();
 q('[data-retry]').onclick=refresh;
 q('[data-theme]').onclick=()=>{theme();light=state.settings.theme==='bright';refresh()};
 q('[data-layer]').onclick=()=>{if(ready){visible=!visible;showLayers()}};
 for(const b of dialog.querySelectorAll('[data-mode]'))b.onclick=()=>switchMode(b.dataset.mode);
 q('[data-mount]').onclick=()=>{if(!ready)return;switchMode('terrain',false);gl.easeTo({center:[121.05,23.48],zoom:10.6,pitch:63,bearing:-22,duration:1000})};
 pitch.oninput=()=>{if(ready)gl.setPitch(+pitch.value)};
 say('啟動 WebGL…');
 try{await load('vendor/maplibre-gl.js','maplibregl');if(dialog.open)await refresh()}catch{say('無法載入 MapLibre，請重新連線')}
}
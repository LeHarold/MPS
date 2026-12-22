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
export function integrate({detach,map,stage,getState,redraw,toast}){
 const host=map.getContainer(),wrapper=host.parentElement;
 const original={};
 for(const key of ['getCenter','getBounds','latLngToLayerPoint','layerPointToLatLng','mpsLatLngToWorldPoint'])original[key]=map[key];
 let mode='flat',pitch=55,bearing=0,gl,active=false,frame=0,revision=0,light,lastBase,abort;
 const center=()=>map.unproject(map.containerPointToLayerPoint(map.getSize().divideBy(2)).add(map.getPixelOrigin()));
 const camera=()=>{const p=center().wrap();return {center:[p.lng,p.lat],zoom:Math.max(0,map.getZoom()-1),pitch:mode==='terrain'?pitch:0,bearing:mode==='flat'?0:bearing}};
 function screen(ll){
  const p=L.latLng(ll),v=new maplibregl.LngLat(p.wrap().lng,Math.min(85.05,Math.max(-85.05,p.lat)));
  if(mode==='globe'&&gl.transform.isLocationOccluded?.(v))return null;
  const pt=gl.project(v);
  if(!Number.isFinite(pt.x+pt.y))return null;
  return L.point(pt.x,pt.y);
 }
 function inverse(point){
  const p=L.point(point),ll=gl.unproject([p.x,p.y]);
  return L.latLng(ll.lat,ll.lng+360*Math.round((center().lng-ll.lng)/360));
 }
 function projectLine(ring,result,bounds){
  let line=[];
  const flush=()=>{if(line.length>1)result.push(line);line=[]};
  function append(ll){
   const p=screen(ll);
   if(!p){flush();return}
   const pixel=map.containerPointToLayerPoint(p);
   if(line.length&&Math.abs(pixel.x-line.at(-1).x)>map.getSize().x*.9)flush();
   bounds.extend(pixel);line.push(pixel);
  }
  for(let i=0;i<ring.length;i++){
   const b=ring[i],a=ring[i-1];
   if(a){
    const dx=((b.lng-a.lng+540)%360)-180,dy=b.lat-a.lat;
    const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/(mode==='globe'?1.5:5));
    for(let j=1;j<n;j++)append([a.lat+dy*j/n,a.lng+dx*j/n]);
   }
   append(b);
  }
  flush();
 }
 function repaint(){
  frame=0;
  if(!active)return;
  map.eachLayer(layer=>{
   if(layer instanceof L.Path)layer._reset();
   else if(layer instanceof L.Marker&&!layer.dragging?._draggable?._moving)layer.update();
   else if(layer instanceof L.DivOverlay)layer._updatePosition();
  });
  redraw();
 }
 function schedule(){if(active&&!frame)frame=requestAnimationFrame(repaint)}
 function sync(){
  if(!active)return;
  gl.jumpTo(camera());schedule();
 }
 function resize(){if(active){gl.resize();sync()}}
 function radar(){
  if(!active||!gl.getStyle()?.layers)return;
  let url;
  map.eachLayer(layer=>{if(layer.options?.attribution==='RainViewer')url=layer._url});
  if(gl.getSource('rain')?.tiles?.[0]===url)return;
  if(gl.getLayer('rain'))gl.removeLayer('rain');
  if(gl.getSource('rain'))gl.removeSource('rain');
  if(url){
   gl.addSource('rain',{type:'raster',tiles:[url],tileSize:256,maxzoom:7});
   gl.addLayer({id:'rain',type:'raster',source:'rain',paint:{'raster-opacity':.6}});
  }
 }
 function onLayer(e){if(e.layer.options?.attribution==='RainViewer')radar()}
 function enable(){
  detach();active=true;
  wrapper.classList.add('gl-active');stage.hidden=false;
  map.getCenter=center;
  map.latLngToLayerPoint=ll=>map.containerPointToLayerPoint(screen(ll)||L.point(-1e5,-1e5));
  map.mpsLatLngToWorldPoint=ll=>screen(ll)||L.point(-1e5,-1e5);
  map.layerPointToLatLng=p=>inverse(map.layerPointToContainerPoint(p));
  map.mpsProjectLine=projectLine;
  map.getBounds=()=>{
   if(mode==='globe'&&map.getZoom()<6)return L.latLngBounds([-85,center().lng-180],[85,center().lng+180]);
   const b=gl.getBounds(),c=center().lng,shift=360*Math.round((c-b.getCenter().lng)/360);
   return L.latLngBounds([b.getSouth(),b.getWest()+shift],[b.getNorth(),b.getEast()+shift]);
  };
  map.on('layeradd layerremove',onLayer);map.on('move zoom',sync);map.on('resize',resize);
  gl.on('idle',schedule);gl.on('sourcedata',e=>{if(e.sourceId==='dem')schedule()});
 }
 function close(){
  ++revision;abort?.abort();cancelAnimationFrame(frame);frame=0;
  if(active){
   active=false;map.off('layeradd layerremove',onLayer);map.off('move zoom',sync);map.off('resize',resize);
   Object.assign(map,original);delete map.mpsProjectLine;
  }
  wrapper.classList.remove('gl-active','gl-perspective');
  wrapper.style.removeProperty('--north-angle');stage.hidden=true;
  gl?.remove();gl=null;map.fire('viewreset');map.fire('moveend');redraw();
 }
 function apply(){
  if(!gl)return;
  if(!active)enable();
  wrapper.classList.toggle('gl-perspective',mode!=='flat');
  wrapper.style.setProperty('--north-angle',-bearing+'deg');
  if(gl.getTerrain())gl.setTerrain(null);
  gl.setProjection({type:mode==='globe'?'globe':'mercator'});
  if(mode==='terrain'){
   if(!gl.getSource('dem'))gl.addSource('dem',{type:'raster-dem',encoding:'terrarium',tileSize:256,maxzoom:14,tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png']});
   gl.setTerrain({source:'dem',exaggeration:1.35});
  }else if(gl.getSource('dem'))gl.removeSource('dem');
  radar();resize();map.fire('viewreset');map.fire('moveend');schedule();
 }
 async function set(next,force=false){
  if(next==='original'){close();return}
  const state=getState(),bright=state.settings.theme==='bright',base=state.settings.basemap;
  mode=next;
  if(active&&!force&&bright===light&&base===lastBase){apply();return}
  const id=++revision;abort?.abort();abort=new AbortController();
  light=bright;lastBase=base;
  try{
   const style=await styleFor(light,AbortSignal.any([abort.signal,AbortSignal.timeout(18000)]));
   if(id!==revision)return;
   if(base==='satellite'||base==='street'){
    const url=base==='satellite'?'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}':'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    style.sources={base:{type:'raster',tiles:[url],tileSize:256,maxzoom:19}};
    style.layers=[{id:'base',type:'raster',source:'base'}];
   }
   if(gl){gl.setStyle(style,{diff:false});return}
   stage.hidden=false;
   gl=new maplibregl.Map({container:stage,interactive:false,attributionControl:false,canvasContextAttributes:{preserveDrawingBuffer:true},maxPitch:70,style,...camera()});
   gl.on('style.load',apply);
   gl.on('error',e=>{if(!active)toast(e.error.message)});
  }catch(e){if(id===revision){close();throw e}}
 }
 function guard(e){
  if(!active||mode!=='globe'||map.getZoom()>6)return;
  const pt=map.mouseEventToContainerPoint(e);
  const actual=screen(inverse(pt));
  if(!actual||actual.distanceTo(pt)>3){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}
 }
 for(const type of ['click','dblclick','pointerdown','mousedown','mousemove'])host.addEventListener(type,guard,true);
 return {set,close,get active(){return active},get mode(){return mode},
  rotate(v){bearing=v;wrapper.style.setProperty('--north-angle',-v+'deg');sync()},
  tilt(v){pitch=v;sync()},
  refresh(){if(active&&(getState().settings.theme==='bright')!==light)return set(mode,true)},
  async ready(){if(!active)return;if(!gl.loaded())await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('圖資尚未載入完成，請重試')),20000);gl.once('idle',()=>{clearTimeout(t);resolve()})});repaint()}
 };
}

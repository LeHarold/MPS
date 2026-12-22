export function standardLongitude(value){
 if(value>=-180&&value<=180)return value;
 return ((value+180)%360+360)%360-180;
}
export function longitudeNear(value,reference){return value+360*Math.round((reference-value)/360)}
export function unwrapLongitudes(points){
 let previous;
 return points.map(point=>{
  const longitude=previous===undefined?point.lng:longitudeNear(point.lng,previous);
  previous=longitude;
  return longitude;
 });
}
export function pointsNearWorld(points,reference){
 const longitude=unwrapLongitudes(points.map(point=>({lng:point[1]})));
 if(!longitude.length)return [];
 let west=Infinity,east=-Infinity;
 for(const value of longitude){west=Math.min(west,value);east=Math.max(east,value)}
 const middle=(west+east)/2,shift=longitudeNear(middle,reference)-middle;
 return points.map((point,index)=>[point[0],longitude[index]+shift,point[2]]);
}
export function worldMinimumZoom(width){
 return Math.max(0,Math.log2(Math.max(1,width)/256));
}

export function installContinuousWorld(L,map){
 const originalLayerPoint=map.latLngToLayerPoint;
 const originalContainerPoint=map.containerPointToLatLng;
 const originalMousePoint=map.mouseEventToLatLng;
 const originalSetView=map.setView;
 const center=()=>map.getCenter().lng;
 const paths=new Map(),points=new Map();
 const rawPoint=latlng=>originalLayerPoint.call(map,latlng);
 const standard=point=>L.latLng(point.lat,standardLongitude(point.lng),point.alt);
 map.mpsLatLngToWorldPoint=latlng=>map.layerPointToContainerPoint(rawPoint(latlng));
 map.mpsNearestLatLng=value=>{
  const point=L.latLng(value);
  return L.latLng(point.lat,longitudeNear(point.lng,center()),point.alt);
 };
 map.latLngToLayerPoint=value=>rawPoint(map.mpsNearestLatLng(value));
 map.setView=function(value,zoom,options){return originalSetView.call(this,this.mpsNearestLatLng(value),zoom,options)};
 map.containerPointToLatLng=value=>standard(originalContainerPoint.call(map,value));
 map.mouseEventToLatLng=value=>standard(originalMousePoint.call(map,value));
 const projectRings=L.Polyline.prototype._projectLatlngs;
 function projectPath(latlngs,result,bounds){
  if(!latlngs.length)return;
  if(!(latlngs[0] instanceof L.LatLng)){
   for(const ring of latlngs)projectPath(ring,result,bounds);
   return;
  }
  if(map.mpsProjectLine)return map.mpsProjectLine(latlngs,result,bounds);
  const longitude=unwrapLongitudes(latlngs);
  let west=Infinity,east=-Infinity;
  for(const value of longitude){west=Math.min(west,value);east=Math.max(east,value)}
  const anchor=(west+east)/2,shift=longitudeNear(anchor,center())-anchor;
  const projected=latlngs.map((point,index)=>rawPoint([point.lat,longitude[index]+shift]));
  const worldWidth=map.getPixelWorldBounds().getSize().x;
  for(const copy of [-worldWidth,0,worldWidth]){
   const ring=copy?projected.map(point=>L.point(point.x+copy,point.y)):projected;
   for(const pixel of ring)bounds.extend(pixel);
   result.push(ring);
  }
 }
 function add(layer){
  if(layer instanceof L.Polyline){
   layer._projectLatlngs=projectPath;
   paths.set(layer,Math.floor((center()+180)/360));
   layer._reset();
  }else if(layer instanceof L.Marker||layer instanceof L.CircleMarker||layer instanceof L.Popup||layer instanceof L.Tooltip){
   const position=layer.getLatLng?.();
   if(position)points.set(layer,longitudeNear(position.lng,center()));
  }
 }
 map.on('layeradd',event=>add(event.layer));
 map.on('layerremove',event=>{
  if(paths.delete(event.layer))event.layer._projectLatlngs=projectRings;
  points.delete(event.layer);
 });
 let frame=0;
 function refresh(){
  frame=0;
  const longitude=center(),world=Math.floor((longitude+180)/360);
  for(const [layer,previous] of paths)if(previous!==world){paths.set(layer,world);layer._reset()}
  for(const [layer,previous] of points){
   const position=layer.getLatLng?.();
   if(!position)continue;
   const display=longitudeNear(position.lng,longitude);
   if(Math.abs(display-previous)<180){points.set(layer,display);continue}
   points.set(layer,display);
   if(layer instanceof L.Marker){if(!layer.dragging?.moving())layer.update()}
   else if(layer instanceof L.CircleMarker)layer._reset();
   else layer.update();
  }
 }
 map.on('move zoomend viewreset',()=>{if(!frame)frame=requestAnimationFrame(refresh)});
 function fitWorldWidth(){
  const zoom=worldMinimumZoom(map.getSize().x);
  if(map.getMinZoom()!==zoom)map.setMinZoom(zoom);
 }
 map.on('resize',fitWorldWidth);
 fitWorldWidth();
}

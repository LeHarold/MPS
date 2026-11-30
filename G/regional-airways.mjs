import {ObjectSpatialIndex} from './spatial-objects.mjs?v=191';
const regions = [
  ['japan','日本周邊','#63b3ed'],
  ['philippines','菲律賓周邊','#78d9af'],
  ['china','中國周邊','#d7a9eb'],
  ['north-east-asia','東亞與北亞其餘','','routes'],
  ['west-asia','西亞與中亞西部','','routes'],
  ['south-asia','南亞與印度洋北部','','routes'],
  ['southeast-asia','東南亞其餘','','routes'],
  ['europe','歐洲與鄰近空域','','routes'],
  ['africa','非洲與鄰近空域','','routes'],
  ['north-america','北美洲、中美洲與加勒比海','','routes'],
  ['south-america','南美洲','','routes'],
  ['atlantic','北大西洋','','routes'],
  ['oceania-pacific','大洋洲、太平洋及其餘洋區','','routes']
];

// Join shared source vertices only. A reused route code can have unrelated branches.
export function joinAirwaySegments(segments){
  const nodes=new Map(),edges=new Map();
  function vertex(point){
    const [lat,lng]=point,key=lat+','+(lng===180?-180:lng);
    if(!nodes.has(key))nodes.set(key,{key,point,edges:[]});
    return nodes.get(key);
  }
  for(const [start,end] of segments){
    const a=vertex(start),b=vertex(end),key=[a.key,b.key].sort().join('|');
    if(a===b||edges.has(key))continue;
    const edge={a,b,used:false};
    edges.set(key,edge);a.edges.push(edge);b.edges.push(edge);
  }
  const chains=[];
  function trace(start,edge){
    const chain=[start.point];
    let node=start;
    while(edge&&!edge.used){
      edge.used=true;node=edge.a===node?edge.b:edge.a;chain.push(node.point);
      edge=node.edges.length===2?node.edges.find(candidate=>!candidate.used):null;
    }
    chains.push(chain);
  }
  for(const node of nodes.values())if(node.edges.length!==2){
    for(const edge of node.edges)if(!edge.used)trace(node,edge);
  }
  for(const edge of edges.values())if(!edge.used)trace(edge.a,edge);
  return chains;
}

export function mountRegionalAirways({L,map,mount,getSettings,save,formatPair,namesEnabled=()=>true}) {
  const panel=document.createElement('details');
  panel.id='regional-airways';
  panel.innerHTML='<summary>全球民航航路與區域航點（歷史）</summary><div class="section-body"><p>FlightGear／Robin A. Peel，AIRAC 2013.10。新增全球分區僅包含航路線。地理分區採航段中點，涵蓋範圍依來源。僅供歷史比對，勿用於現行飛航或航行規劃。</p><p><a href="https://gitlab.com/flightgear/fgdata/-/tree/next/Navaids" target="_blank" rel="noopener">來源資料</a> · <a href="regional-airways-COPYING.txt">GPL v2 或更新版本</a></p></div>';
  mount.after(panel);
  const section=panel.lastElementChild;
  const overlays=L.layerGroup().addTo(map);
  const loaded=new Map();
  const active=new Map();
  const renderer=L.canvas({padding:.2});
  function detail(name,lines,checked,onChange) {
    const content=document.createElement('div');
    const title=document.createElement('strong');title.textContent=name;
    content.append(title);
    for(const text of lines){const row=document.createElement('p');row.textContent=text;content.append(row);}
    const label=document.createElement('label');
    const check=document.createElement('input');check.type='checkbox';check.checked=checked;
    check.onchange=()=>onChange(check.checked);
    label.append(check,document.createTextNode('在地圖顯示此名稱'));content.append(label);
    return content;
  }
  const routeLabels=L.layerGroup().addTo(overlays);
  const palette=['#4a97d8','#a16dc4','#21866c','#c27827','#cd586b','#3b8f9e','#657bd2','#718830'];
  const routeColor=name=>{
    let hash=0;
    for(const char of name)hash=(Math.imul(hash,31)+char.charCodeAt(0))>>>0;
    return palette[hash%palette.length];
  };
  const shown=(options,kind,key)=>options.nameOverrides?.[kind]?.[key]??!!options[kind+'Names'];
  const makeName=name=>{const span=document.createElement('span');span.textContent=name;return span;};
  function indexRoutes(pack){
    const routes=new Map();
    for(const [name,,lat,lng,,lat2,lng2] of pack.routes){
      if(!routes.has(name))routes.set(name,[]);
      routes.get(name).push([[lat,lng],[lat2,lng2]]);
    }
    return routes;
  }
  const routePaths=new Map();
  function updateVisibleRoutes(routes){
    for(const [name,path] of routePaths)if(!routes.has(name)){overlays.removeLayer(path);routePaths.delete(name);}
    for(const [name,route] of routes){
      const current=routePaths.get(name);
      const segments=route.segments;
      if(current&&segments.length===current.mpsSegments.length&&segments.every((segment,index)=>segment===current.mpsSegments[index])){
        current.mpsRegions=route.regions;continue;
      }
      const chains=joinAirwaySegments(segments);
      if(current){current.mpsSegments=segments;current.mpsRegions=route.regions;current.setLatLngs(chains);continue;}
      const path=L.polyline(chains,{renderer,color:routeColor(name),weight:1.35,opacity:.82});
      path.mpsSegments=segments;path.mpsRegions=route.regions;
      path.bindPopup(()=>detail(name,[path.mpsSegments.length+' 航段（畫面及周邊） · AIRAC 2013.10'],
        [...path.mpsRegions].some(id=>shown(getSettings().regionalAirways[id],'routes',name)),visible=>{
          for(const id of path.mpsRegions){
            const setting=getSettings().regionalAirways[id];
            setting.nameOverrides||={};setting.nameOverrides.routes||={};setting.nameOverrides.routes[name]=visible;
          }
          refreshViewport();save();
        }));
      routePaths.set(name,path);overlays.addLayer(path);
    }
  }
  function refreshViewport(){
    const prefs=getSettings().regionalAirways||{};
    const bounds=map.getBounds(),center=map.getCenter(),occupied=new Set(),names=new Map(),visibleRoutes=new Map();
    routeLabels.clearLayers();
    const showNames=namesEnabled();
    function canPlace(position){
      const pixel=map.latLngToContainerPoint(position);
      if(pixel.x<28||pixel.y<15||pixel.x>map.getSize().x-28||pixel.y>map.getSize().y-15)return false;
      const cell=Math.floor(pixel.x/78)+':'+Math.floor(pixel.y/34);
      if(occupied.has(cell))return false;
      occupied.add(cell);return true;
    }
    for(const [id,label,color] of regions){
      const pack=loaded.get(id),options=prefs[id]||{};
      if(!pack)continue;
      if(!active.has(id))active.set(id,{points:L.layerGroup().addTo(overlays)});
      const layers=active.get(id);
      const routeIndex=new Map();
      if(options.routes){
        for(const {object} of pack.spatial.query({west:bounds.getWest(),east:bounds.getEast(),south:bounds.getSouth(),north:bounds.getNorth()},.2)){
          const {name,points}=object;
          if(!visibleRoutes.has(name))visibleRoutes.set(name,{segments:[],regions:new Set()});
          const route=visibleRoutes.get(name);
          route.segments.push(points);route.regions.add(id);
          if(showNames&&shown(options,'routes',name)){
            if(!routeIndex.has(name))routeIndex.set(name,[]);
            routeIndex.get(name).push(points);
          }
        }
      }
      if(showNames&&options.routes)for(const [name,segments] of routeIndex){
        if(!shown(options,'routes',name))continue;
        for(const [a,b] of segments){
          const lng=b[1]+360*Math.round((a[1]-b[1])/360);
          const position=[(a[0]+b[0])/2,(a[1]+lng)/2];
          if(!bounds.contains(map.mpsNearestLatLng?.(position)||position))continue;
          const score=(position[0]-center.lat)**2+((map.mpsNearestLatLng?.(position)?.lng??position[1])-center.lng)**2;
          if(!names.has(name)||score<names.get(name).score)names.set(name,{position,score});
        }
      }
      layers.points.clearLayers();
      if(!options.points||map.getZoom()<7)continue;
      for(const [name,lat,lng] of pack.points){
        const position=[lat,lng];
        if(!bounds.contains(map.mpsNearestLatLng?.(position)||position))continue;
        const key=[name,lat,lng].join(':');
        const marker=L.circleMarker(position,{renderer,radius:3,color,weight:1.2,fillOpacity:.72,mpsName:name});
        marker.bindPopup(()=>detail(name,[formatPair(position),label+' · AIRAC 2013.10'],shown(options,'points',key),visible=>{
          options.nameOverrides||={};options.nameOverrides.points||={};options.nameOverrides.points[key]=visible;
          if(visible)marker.bindTooltip(makeName(name),{permanent:true,direction:'top'});else marker.unbindTooltip();
          save();
        })).addTo(layers.points);
      }
    }
    updateVisibleRoutes(visibleRoutes);
    if(!showNames)return;
    for(const [name,{position}] of names){
      if(!canPlace(position))continue;
      L.tooltip({permanent:true,direction:'center',className:'regional-route-name',opacity:1})
        .setLatLng(position).setContent(makeName(name)).addTo(routeLabels);
    }
    for(const [id] of regions){
      const options=prefs[id]||{};
      active.get(id)?.points.eachLayer(marker=>{
        const position=marker.getLatLng();
        const name=marker.options.mpsName;
        if(name&&shown(options,'points',[name,position.lat,position.lng].join(':'))&&canPlace(position)){
          marker.bindTooltip(makeName(name),{permanent:true,direction:'top',className:'regional-point-name'});
        }
      });
    }
  }
  const refreshControls=[];
  for(const [id,label,color,mode] of regions){
    const hasWaypoints=mode!=='routes';
    const card=document.createElement('fieldset');
    const heading=document.createElement('legend');heading.textContent=label;
    const status=document.createElement('p');status.setAttribute('role','status');
    card.append(heading,status);
    const checks={};
    let loading;
    const load=async()=>{
      if(loaded.has(id))return loaded.get(id);
      if(!loading){
        status.textContent='載入歷史參考資料…';
        loading=fetch('regional-'+id+'.json').then(response=>{
          if(!response.ok)throw Error('圖層檔案無法讀取');
          return response.json();
        }).then(pack=>{pack.routeIndex=indexRoutes(pack);
          {let nextId=0;const objects=[...pack.routeIndex].flatMap(([name,segments])=>segments.map(points=>({id:String(nextId++),name,points})));pack.spatial=new ObjectSpatialIndex([{id,visible:true,objects}]);}
          loaded.set(id,pack);return pack;}).finally(()=>loading=null);
      }
      return loading;
    };
    let revision=0;
    const update=async()=>{
      const current=++revision;
      const options=getSettings().regionalAirways?.[id];
      for(const [kind,check] of Object.entries(checks))check.checked=options?.[kind]===true;
      if(!checks.routes.checked&&!checks.points?.checked){status.textContent='';return;}
      try{
        const pack=await load();
        if(current!==revision)return;
        status.textContent=pack.routes.length+' 航段'+(hasWaypoints?' · '+pack.points.length+' 航點（放大至第 7 級顯示）':'');
        refreshViewport();
      }catch(error){
        if(current!==revision)return;
        console.error('Regional airways '+id,error);
        status.textContent='航路資料載入失敗，可重新勾選重試。';
      }
    };
    for(const [kind,text] of [['routes','航路'],['routesNames','顯示航路名稱'],['points','航點'],['pointsNames','顯示航點名稱']]){
      if(!hasWaypoints&&kind.startsWith('points'))continue;
      const row=document.createElement('label');
      const check=document.createElement('input');check.type='checkbox';checks[kind]=check;
      check.checked=!!getSettings().regionalAirways?.[id]?.[kind];
      check.onchange=()=>{
        const settings=getSettings();
        settings.regionalAirways||={};
        settings.regionalAirways[id]||={};
        settings.regionalAirways[id][kind]=check.checked;
        void update();refreshViewport();save();
      };
      row.append(check,document.createTextNode(text));card.append(row);
    }
    section.append(card);
    refreshControls.push(update);
  }
  const sync=()=>{
    const pending=refreshControls.map(update=>update());
    refreshViewport();
    return Promise.all(pending);
  };
  map.on('moveend mpsnamescalechange',refreshViewport);
  void sync();
  return sync;
}

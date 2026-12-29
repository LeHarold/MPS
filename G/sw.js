const CACHE='mps-g-shell-v289',FILES=["rivers.mjs?v=289","rivers.css?v=289","rivers/countries.json","rivers/index.json","rivers/overview.json","rivers/details/africa.json","rivers/details/central-west-asia.json","rivers/details/east-asia.json","rivers/details/europe.json","rivers/details/north-america.json","rivers/details/oceania.json","rivers/details/south-america.json","rivers/details/south-asia.json","rivers/details/southeast-asia.json","rivers/geom/africa.json","rivers/geom/central-west-asia.json","rivers/geom/east-asia.json","rivers/geom/europe.json","rivers/geom/north-america.json","rivers/geom/oceania.json","rivers/geom/south-america.json","rivers/geom/south-asia.json","rivers/geom/southeast-asia.json",'vendor/lz-string.min.js','vendor/qrcode.js','vendor/proj4.js','view.html','mouse-input.js?v=289','vendor/mgrs.esm.js','vendor/mgrs.LICENSE','mobile-tools.mjs?v=289','planning-ui.mjs?v=289','review-tools.mjs?v=289','workspace-model.mjs?v=258',"regional-north-east-asia.json","regional-west-asia.json","regional-south-asia.json","regional-southeast-asia.json","regional-europe.json","regional-africa.json","regional-north-america.json","regional-south-america.json","regional-atlantic.json","regional-oceania-pacific.json",'continuous-world.mjs?v=258','regional-airways.mjs?v=258','regional-japan.json','regional-philippines.json','regional-china.json','regional-airways-COPYING.txt',"offline-basemaps.mjs?v=258","vendor/pmtiles.js","vendor/protomaps-leaflet.js","vendor/pmtiles.LICENSE","vendor/protomaps-leaflet.LICENSE",'live-vehicles.mjs?v=289','mission-extras.mjs','spatial-objects.mjs?v=191','compact-waypoints.mjs?v=191','coordinate-excel.mjs?v=191','line-appearance.mjs?v=191','navigation-ruler.mjs?v=258','navigation-ruler.css?v=191','vendor/wmm2025.mjs','vendor/wmm2025.LICENSE','workspace-storage.mjs?v=258','display-performance.mjs?v=191','area-labels.mjs?v=191','label-stability.mjs?v=191','history-timeline.mjs?v=191','movement.mjs?v=191','label-rotation.mjs?v=191','point-snap.mjs?v=191','ios-pwa.mjs?v=258','action-history.mjs?v=191','device-transfer.mjs?v=191','print-raster.mjs?v=258','./','index.html','workspace.html','workspace.css?v=289','workspace.js?v=289','point-relations.mjs?v=191','label-visibility.mjs?v=191','map-editing.mjs?v=191','press-controls.mjs?v=191','waypoint-picker.mjs?v=289','instrument-lock.mjs?v=191','elevation-store.mjs?v=191','map-inputs.mjs?v=289','coordinates.mjs','google-workspace.mjs?v=289','licensed-tools.mjs?v=191','project-merge.mjs?v=191','project-merge-worker.mjs?v=289','workspace-ux.mjs?v=258','workspace-interactions.mjs?v=289','manifest.webmanifest?v=258','icon.svg','icon-192.png','icon-512.png','vendor/leaflet.js','vendor/leaflet.css','vendor/html2canvas.min.js','vendor/jspdf.umd.min.js','vendor/jszip.min.js','offline-bootstrap.js','offline-files.json','world.json?v=191','routes.json?v=191','references.json?v=191','navaids.json?v=191','data-sources.html','airports.json?v=258'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('message',event=>{if(event.data?.type==='MPS_CACHE_STATUS')event.ports?.[0]?.postMessage({cache:CACHE})});
const scope=new URL(self.registration.scope);
function inScope(url){return url.origin===scope.origin&&url.pathname.startsWith(scope.pathname);}
function navigationKey(url){
 const path=url.pathname.slice(scope.pathname.length);
 if(path===''||path==='index.html')return new URL('index.html',scope);
 if(path==='view.html')return new URL('view.html',scope);
 if(path==='workspace.html')return new URL('workspace.html',scope);
 return null;
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||!inScope(url))return;
 event.respondWith(fetchProjectResource(event,request,url));
});
async function fetchProjectResource(event,request,url){
 const route=new URL('__offline-basemap/',scope);
 if(url.pathname.startsWith(route.pathname)){
  const id=/^(protomaps|sentinel2)\.pmtiles$/.exec(url.pathname.slice(route.pathname.length))?.[1];
  return id?serveOfflineBasemap(request,id):new Response(null,{status:404});
 }
 const cache=await caches.open(CACHE);
 const navigation=request.mode==='navigate',key=navigation?navigationKey(url):request;
 const client=event.clientId?await self.clients.get(event.clientId):null;
 const test=url.searchParams.has('mps-offline-test')||(client&&new URL(client.url).searchParams.has('mps-offline-test'));
 if(test)return (key&&await cache.match(key))||new Response('Missing offline resource',{status:503});
 if(url.pathname.endsWith('.pmtiles'))return fetch(request);
 if(!navigation){
  const cached=await cache.match(request);
  if(cached)return cached;
 }
 try{
  const response=await fetch(request,navigation?{cache:'no-cache'}:undefined);
  if(navigation&&response.status>=500&&key)return await cache.match(key)||response;
  const staysInProject=!response.redirected||inScope(new URL(response.url));
  if(response.ok&&key&&staysInProject)try{await cache.put(key,response.clone());}catch{}
  return response;
 }catch(error){
  const cached=key&&await cache.match(key);
  if(cached)return cached;
  throw error;
 }
}

function openBasemapStore() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('mps-offline-basemaps', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('packs');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function serveOfflineBasemap(request, id) {
  const db = await openBasemapStore();
  try {
    const pack = await new Promise((resolve, reject) => {
      const read = db.transaction('packs').objectStore('packs').get(id);
      read.onsuccess = () => resolve(read.result);
      read.onerror = () => reject(read.error);
    });
    if (!pack) return new Response('Offline basemap missing', {status:404});
    const blob = pack.blob;
    const range = /^bytes=(\d+)-(\d+)$/.exec(request.headers.get('Range') || '');
    if (!range) return new Response(blob, {headers:{'Content-Length':String(blob.size)}});
    const start=Number(range[1]), end=Math.min(Number(range[2]),blob.size-1);
    if (!Number.isSafeInteger(start)||start>end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
    return new Response(blob.slice(start,end+1),{status:206,headers:{
      'Content-Range':`bytes ${start}-${end}/${blob.size}`,
      'Content-Length':String(end-start+1),
      'ETag':'"'+pack.revision+'"'
    }});
  } finally { db.close(); }
}

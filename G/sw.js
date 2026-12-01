const CACHE='map-workspace-google-v252',FILES=['workspace-model.mjs?v=191','airports.json','planning-ui.mjs?v=252','review-tools.mjs?v=252','workspace-model.mjs?v=252',"regional-north-east-asia.json","regional-west-asia.json","regional-south-asia.json","regional-southeast-asia.json","regional-europe.json","regional-africa.json","regional-north-america.json","regional-south-america.json","regional-atlantic.json","regional-oceania-pacific.json",'continuous-world.mjs?v=252','regional-airways.mjs?v=252','regional-japan.json','regional-philippines.json','regional-china.json','regional-airways-COPYING.txt',"offline-basemaps.mjs?v=252","vendor/pmtiles.js","vendor/protomaps-leaflet.js","vendor/pmtiles.LICENSE","vendor/protomaps-leaflet.LICENSE",'live-vehicles.mjs?v=191','spatial-objects.mjs?v=191','compact-waypoints.mjs?v=191','coordinate-excel.mjs?v=191','line-appearance.mjs?v=191','navigation-ruler.mjs?v=252','navigation-ruler.css?v=191','vendor/wmm2025.mjs','vendor/wmm2025.LICENSE','workspace-storage.mjs?v=252','display-performance.mjs?v=191','area-labels.mjs?v=191','label-stability.mjs?v=191','history-timeline.mjs?v=191','movement.mjs?v=191','label-rotation.mjs?v=191','point-snap.mjs?v=191','ios-pwa.mjs?v=252','action-history.mjs?v=191','device-transfer.mjs?v=191','print-raster.mjs?v=252','./','index.html','workspace.css?v=252','workspace.js?v=252','point-relations.mjs?v=191','label-visibility.mjs?v=191','map-editing.mjs?v=191','press-controls.mjs?v=191','waypoint-picker.mjs?v=252','instrument-lock.mjs?v=191','elevation-store.mjs?v=191','map-inputs.mjs?v=252','coordinates.mjs','google-workspace.mjs?v=252','licensed-tools.mjs?v=191','project-merge.mjs?v=191','project-merge-worker.mjs?v=191','workspace-ux.mjs?v=252','workspace-interactions.mjs?v=191','manifest.webmanifest?v=191','icon.svg','icon-192.png','icon-512.png','vendor/leaflet.js','vendor/leaflet.css','vendor/html2canvas.min.js','vendor/jspdf.umd.min.js','vendor/jszip.min.js','offline-bootstrap.js','offline-files.json','world.json?v=191','routes.json?v=191','references.json?v=191','navaids.json?v=191','data-sources.html','airports.json?v=252'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('message',event=>{if(event.data?.type==='MPS_CACHE_STATUS')event.ports?.[0]?.postMessage({cache:CACHE})});
function normalFetch(event){const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==location.origin)return;event.respondWith((async()=>{const cache=await caches.open(CACHE);if(request.mode==='navigate'){const home=new URL(self.registration.scope),shell=url.pathname===home.pathname||url.pathname===new URL('index.html',home).pathname,key=shell?'index.html':request;try{const response=await fetch(request,{cache:'no-cache'});if(!response.ok)throw Error('navigation unavailable');try{await cache.put(key,response.clone())}catch{}return response}catch{return await cache.match(key)||await caches.match(key)}}const cached=await cache.match(request)||await caches.match(request);if(cached)return cached;try{const response=await fetch(request);if(response.ok)try{await cache.put(request,response.clone())}catch{}return response}catch(error){const fallback=url.searchParams.has('v')?null:await cache.match(request,{ignoreSearch:true});if(fallback)return fallback;throw error}})())}
self.addEventListener('fetch',event=>{const request=event.request,url=new URL(request.url);event.respondWith(handleOfflineTest(event,request,url));});
async function handleOfflineTest(event,request,url){
 const route=new URL('__offline-basemap/',self.registration.scope);
 if(request.method==='GET'&&url.origin===route.origin&&url.pathname.startsWith(route.pathname)){
   const id=/^(protomaps|sentinel2)\.pmtiles$/.exec(url.pathname.slice(route.pathname.length))?.[1];
   return id?serveOfflineBasemap(request,id):new Response(null,{status:404});
 }
 const client=event.clientId?await self.clients.get(event.clientId):null;
 const test=url.searchParams.has('mps-offline-test')||(client&&new URL(client.url).searchParams.has('mps-offline-test'));
 if(test){
  if(request.method!=='GET'||url.origin!==location.origin)return new Response('Offline test',{status:503});
  const cache=await caches.open(CACHE);
  const key=request.mode==='navigate'?'index.html':request;
  return await cache.match(key)||new Response('Missing offline resource',{status:503});
 }
 if(url.pathname.endsWith(".pmtiles"))return fetch(request);
 let response;
 normalFetch({request,clientId:null,respondWith:value=>{response=value;}});
 return response||fetch(request);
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

import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {longitudeNear,standardLongitude} from './continuous-world.mjs';

const root=new URL('./',import.meta.url);
const counts=new Map(),packs=new Map(),known=new Set();
const segmentKey=(name,a,b)=>name+'|'+[a.join(','),b.join(',')].sort().join('|');
for(const region of ['japan','philippines','china']){
 const pack=JSON.parse(fs.readFileSync(new URL('regional-'+region+'.json',root),'utf8'));
 for(const [name,,a1,a2,,b1,b2] of pack.routes)known.add(segmentKey(name,[a1,a2],[b1,b2]));
}
function regionOf(lat,lng){
 if(lng>=-168&&lng< -30)return lat>=12?'north-america':'south-america';
 if(lng< -24&&lng>=-80&&lat>=12)return 'atlantic';
 if(lng>=-25&&lng<45&&lat>=33)return 'europe';
 if(lng>=-25&&lng<55&&lat<34)return 'africa';
 if(lng>=26&&lng<75&&lat>=12&&lat<46)return 'west-asia';
 if(lng>=55&&lng<97&&lat>=-15&&lat<34)return 'south-asia';
 if(lng>=95&&lng<150&&lat>=-15&&lat<25)return 'southeast-asia';
 if(lng>=45&&lng<=180&&lat>=25)return 'north-east-asia';
 return 'oceania-pacific';
}
const source=gunzipSync(fs.readFileSync(process.argv[2])).toString('latin1').split(/\r?\n/);
if(!source[1]?.includes('data cycle 2013.10'))throw Error('Unexpected historical data cycle');
for(const line of source.slice(3)){
 const fields=line.trim().split(/\s+/);
 if(fields.length!==10)continue;
 const [,lat1,lng1,,lat2,lng2,,,,name]=fields;
 const a=[+lat1,+lng1],b=[+lat2,+lng2];
 if(![...a,...b].every(Number.isFinite))continue;
 const key=segmentKey(name,a,b);
 if(known.has(key))continue;
 known.add(key);
 const lng=standardLongitude((a[1]+longitudeNear(b[1],a[1]))/2),id=regionOf((a[0]+b[0])/2,lng);
 if(!packs.has(id))packs.set(id,[]);
 packs.get(id).push([name,'',...a,'',...b]);
}
for(const [region,routes] of packs){
 fs.writeFileSync(new URL('regional-'+region+'.json',root),JSON.stringify({cycle:'2013.10',region,routes,points:[]})+'\n');
 counts.set(region,routes.length);
}
console.log(Object.fromEntries(counts),[...counts.values()].reduce((a,b)=>a+b,0));

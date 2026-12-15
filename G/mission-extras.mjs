export const icons={'機場':'✈','港口':'⚓','觀測站':'◉','船舶':'⛴','飛機':'⬈','集合點':'★','注意區':'⚠','備降點':'Ⓗ','醫療':'✚','旗標':'⚑'};
export function csvPoints(text){
 const rows=[];let row=[],field='',quoted=false;
 text=text.replace(/^\uFEFF/,'')+'\n';
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(ch==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted}
  else if(!quoted&&(ch===','||ch==='\n')){
   row.push(field.trim());field='';
   if(ch==='\n'){if(row.some(Boolean))rows.push(row);row=[]}
  }else field+=ch;
 }
 if(quoted)throw Error('CSV 引號未閉合');
 const header=/^(緯度|lat|latitude)$/i.test(rows[0]?.[1]);
 if(header)rows.shift();
 if(!rows.length)throw Error('CSV 沒有資料');
 return rows.map(([name,a,b,description='',...extra],i)=>{
  if(extra.length||!a||!b||!Number.isFinite(+a)||!Number.isFinite(+b)||Math.abs(+a)>90||Math.abs(+b)>180)throw Error('第 '+(i+1+Number(header))+' 筆格式或座標錯誤');
  return {type:'point',name,description,points:[[+a,+b,0]]};
 });
}
const rad=Math.PI/180;
export function daylight(lat,lon,date){
 const day=Date.parse(date+'T00:00Z'),n=(day-Date.UTC(new Date(day).getUTCFullYear(),0,1))/86400000;
 const g=2*Math.PI*n/365,c=Math.cos,s=Math.sin;
 const eq=229.18*(.000075+.001868*c(g)-.032077*s(g)-.014615*c(2*g)-.040849*s(2*g));
 const dec=.006918-.399912*c(g)+.070257*s(g)-.006758*c(2*g)+.000907*s(2*g)-.002697*c(3*g)+.00148*s(3*g);
 return [96,90.833,90.833,96].map((z,i)=>{
  const cosH=(c(z*rad)-s(lat*rad)*s(dec))/(c(lat*rad)*c(dec));
  return Math.abs(cosH)>1?null:new Date(day+Math.round(720-4*lon-eq+(i<2?-4:4)*Math.acos(cosH)/rad)*60000);
 });
}
export function solarPanel(root,p){
 const box=document.createElement('details');
 box.innerHTML='<summary>日出日落與民用晨昏</summary><input aria-label="日期" type="date"><pre></pre>';
 const input=box.querySelector('input');
 input.value=new Date(Date.now()+p[1]*240000).toISOString().slice(0,10);
 input.onchange=()=>{if(input.value)box.lastChild.textContent='估算 · UTC / 裝置時間\n'+daylight(p[0],p[1],input.value).map((d,i)=>['始曉','日出','日落','終昏'][i]+' '+(d?d.toISOString().slice(5,16).replace('T',' ')+'Z / '+d.toLocaleString('zh-TW',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}):'無事件')).join('\n')};
 box.ontoggle=input.onchange;root.append(box);
}
export function meeting(a,b){
 const vel=t=>[Math.sin(t.heading*rad)*t.speedKnots,Math.cos(t.heading*rad)*t.speedKnots];
 const [x,y]=vel(a),[u,v]=vel(b),dx=u-x,dy=v-y;
 const east=((b.position[1]-a.position[1]+540)%360-180)*60*Math.cos((a.position[0]+b.position[0])*.5*rad),north=(b.position[0]-a.position[0])*60;
 const t=dx*dx+dy*dy<1e-8?0:Math.max(0,-(east*dx+north*dy)/(dx*dx+dy*dy));
 return {hours:t,nm:Math.hypot(east+t*dx,north+t*dy)};
}
export function edgeDistance(p,ring){
 let min=Infinity,inside=false;
 const points=ring.map(([lat,lon])=>[((lon-p[1]+540)%360-180)*Math.cos(p[0]*rad)*60,(lat-p[0])*60]);
 points.forEach(([x,y],i)=>{
  const [u,v]=points[(i+1)%points.length],dx=u-x,dy=v-y;
  if((y>0)!==(v>0)&&x-y*dx/dy>0)inside=!inside;
  const t=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy||1)));
  min=Math.min(min,Math.hypot(x+t*dx,y+t*dy));
 });
 return inside?-min:min;
}
export function briefing(pdf,mapImage,lines,samples,note,checks){
 const canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1754;
 const ctx=canvas.getContext('2d');let y=0;
 function start(title){ctx.fillStyle='white';ctx.fillRect(0,0,1240,1754);ctx.fillStyle='#115d62';ctx.font='bold 42px sans-serif';ctx.fillText(title,70,100);ctx.fillStyle='#132e40';ctx.font='26px sans-serif';y=165}
 function flush(){pdf.addImage(canvas.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297)}
 function next(title){flush();pdf.addPage();start(title)}
 function line(str){for(const part of String(str).split('\n')){let buf='';for(const ch of part){if(ctx.measureText(buf+ch).width>1090){write(buf);buf=''}buf+=ch}write(buf)}}
 function write(str){if(y>1650)next('MPS  /  續頁');ctx.fillText(str,70,y);y+=42}
 start('MPS  /  地圖概覽');const scale=Math.min(1100/mapImage.width,1440/mapImage.height);
 ctx.drawImage(mapImage,70,160,mapImage.width*scale,mapImage.height*scale);
 next('02  /  航線計畫');lines.forEach(line);
 next('地形剖面  /  m');const valid=samples.filter(s=>Number.isFinite(s.h));
 line('離線高程 · 缺資料處留白 · 有效樣本 '+valid.length+' / '+samples.length);
 if(valid.length){
 const lo=Math.min(...valid.map(s=>s.h)),hi=Math.max(...valid.map(s=>s.h));
 line('最低 '+lo.toFixed(0)+' m   最高 '+hi.toFixed(0)+' m   全長 '+(samples.at(-1).m/1852).toFixed(1)+' NM');
 ctx.strokeStyle='#176d74';ctx.lineWidth=4;ctx.beginPath();let joined=false;
 for(const {m,h} of samples){if(!Number.isFinite(h)){joined=false;continue}
 const x=70+1090*m/(samples.at(-1).m||1),py=1050-700*(h-lo)/(hi-lo||1);
 if(joined)ctx.lineTo(x,py);else ctx.moveTo(x,py);ctx.fillRect(x-2,py-2,4,4);joined=true}
 ctx.stroke()}
 next('離線筆記');line(note.text||'');
 if(note.strokes?.length){if(y>950)next('手寫筆記');ctx.beginPath();ctx.lineWidth=3;for(const stroke of note.strokes)stroke.forEach(([x,z],i)=>ctx[i?'lineTo':'moveTo'](70+x*1090,y+z*650));ctx.stroke()}
 next('檢查表');for(const [key,items] of Object.entries(checks)){line(key);for(const item of items)line((({done:'✓ ',skip:'略過 '})[item.status]||'□ ')+item.text)}
 flush();
}

const paths={
 '機場':'M12 2v19M3 14l9-7 9 7M8 21l4-3 4 3',
 '港口':'M12 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6v13M6 10h12M3 14q1 6 9 7 8-1 9-7M3 14l4 2m14-2-4 2',
 '觀測站':'M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M12 2v4M12 18v4M2 12h4M18 12h4',
 '船舶':'M4 17l-2-6 10-3 10 3-2 6M6 10V5h12v5M12 5V2M12 9v8M2 20q3-3 5 0t5 0 5 0 5 0',
 '飛機':'M3 9l8 2 8-8 2 2-8 8 2 8-3-1-3-5-4 4-2-2 4-4z',
 '集合點':'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 '注意區':'M12 2L2 21h20zM12 9v5m0 3v.5',
 '備降點':'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M8 7v10M16 7v10M8 12h8',
 '醫療':'M9 2h6v7h7v6h-7v7H9v-7H2V9h7z',
 '旗標':'M5 22V3q4-3 8 0t8 0v10q-4 3-8 0t-8 0'
};
export function symbolSVG(name){
 if(!Object.hasOwn(paths,name))return '';
 return '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="white" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" style="vertical-align:middle;filter:drop-shadow(0 1px 1px #000)"><path d="'+paths[name]+'"/></svg>';
}

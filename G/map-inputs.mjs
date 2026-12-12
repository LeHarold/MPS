import {distance} from './workspace-model.mjs?v=258';
export function adjacentPairs(points){if(points.length<2)return[];const used=new Set([0]),best=Array(points.length).fill(Infinity),parent=Array(points.length).fill(0),edges=[];let last=0;while(used.size<points.length){for(let i=0;i<points.length;i++)if(!used.has(i)){const d=distance(points[last].position,points[i].position);if(d<best[i]){best[i]=d;parent[i]=last}}let next=-1;for(let i=0;i<points.length;i++)if(!used.has(i)&&(next<0||best[i]<best[next]))next=i;if(next<0)break;edges.push([points[parent[next]],points[next]]);used.add(next);last=next}return edges}
export function dmsParts(value){const t=Math.round(Math.abs(value)*3600000);return{degree:Math.floor(t/3600000),minute:Math.floor(t%3600000/60000),second:Math.round(t%60000)/1000,negative:value<0}}
export function fromParts(degree,minute,second,direction,latitude){if([degree,minute,second].some(v=>String(v).trim()===''))throw Error('度、分、秒欄位均須填寫');const [d,m,s]=[degree,minute,second].map(Number),max=latitude?90:180;if(![d,m,s].every(Number.isFinite)||!Number.isInteger(d)||!Number.isInteger(m)||d<0||d>max||m<0||m>=60||s<0||s>=60||d===max&&(m!==0||s!==0))throw Error('度分秒範圍不正確');if(!(latitude?['N','S']:['E','W']).includes(direction))throw Error('座標方向不正確');return(d+m/60+s/3600)*(['S','W'].includes(direction)?-1:1)}
export function orderedPolygon(vertices){let points=vertices.map(v=>[...v.position]);if(points.some(p=>p.length<2||p.some(v=>!Number.isFinite(v))||Math.abs(p[0])>90||Math.abs(p[1])>180))throw Error('座標資料不正確');if(points.length>3&&points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1])points.pop();if(points.length<3)throw Error('至少輸入三個不同座標點，依序連成區域');const keys=points.map(p=>p[0]+','+p[1]);if(new Set(keys).size!==points.length)throw Error('座標點重複，請保留不同的各頂點');let area=0;for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];area+=(a[1]-points[0][1])*(b[0]-points[0][0])-(b[1]-points[0][1])*(a[0]-points[0][0])}if(Math.abs(area)<1e-14)throw Error('座標無法形成區域，請檢查各點及連線順序');return points}
export function padCoordinateField(value){const text=String(value).trim();if(!text)return '000';if(!/^\d*(?:\.\d*)?$/.test(text))return text;const [whole,fraction]=text.split('.');return (whole||'0').padStart(3,'0')+(fraction!==undefined?'.'+fraction:'');}
export function createBoxPointEditor(root){let rows=[],decimal=false;
function setMode(group){
 const {fields,direction,lat,input,container}=group;
 if(decimal&&!group.decimal&&fields.some(f=>f.value)){
  try{input.value=Number(fromParts(...fields.map(f=>f.value||0),direction.value,lat).toFixed(9))}
  catch{input.value=''}
 }
 if(!decimal&&group.decimal){
  if(input.value&&input.validity.valid){
   const parts=dmsParts(input.valueAsNumber);
   fields.forEach((f,i)=>f.value=padCoordinateField([parts.degree,parts.minute,parts.second][i]));
   direction.value=lat?(parts.negative?'S':'N'):(parts.negative?'W':'E');
  }else fields.forEach(f=>f.value='');
 }
 group.decimal=decimal;
 container.hidden=decimal;input.parentElement.hidden=!decimal;
 input.disabled=!decimal;
 fields.forEach(f=>f.disabled=decimal);
}
function readGroup(g){
 if(!decimal)return fromParts(...g.fields.map(f=>f.value||0),g.direction.value,g.lat);
 if(!g.input.value||!g.input.validity.valid)throw Error('請檢查十進位經緯度範圍');
 return g.input.valueAsNumber;
}
function add(point,name=''){const index=rows.length+1,card=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent='座標點 '+index;const title=document.createElement('input');title.value=name||'';title.placeholder=index<=26?String.fromCharCode(64+index):'點 '+index;title.setAttribute('aria-label','點名稱');const titleLabel=document.createElement('label');titleLabel.textContent='點名稱';titleLabel.append(title);card.append(legend,titleLabel);const groups=[];for(const [axis,lat] of [['緯度',true],['經度',false]]){const g=document.createElement('div');g.className='dms-input-row';const parts=point?dmsParts(point[lat?0:1]):null,fields=[];for(const [key,label,max] of [['degree','度',lat?90:180],['minute','分',59],['second','秒',59.999999]]){const wrap=document.createElement('label');wrap.textContent=key==='degree'?axis+' °':label+(key==='minute'?' ′':' ″');const input=document.createElement('input');input.type='number';input.min='0';input.max=String(max);input.step=key==='second'?'any':'1';input.value=parts?padCoordinateField(parts[key]):'';input.addEventListener('blur',()=>{if(input.value.trim())input.value=padCoordinateField(input.value);});input.placeholder=label;input.setAttribute('aria-label',axis+label);wrap.append(input);g.append(wrap);fields.push(input)}const direction=document.createElement('select');direction.setAttribute('aria-label',axis+'方向');for(const dir of lat?['N','S']:['E','W']){const o=document.createElement('option');o.value=dir;o.textContent=dir;direction.append(o)}if(parts?.negative)direction.value=lat?'S':'W';g.append(direction);
 const label=document.createElement('label'),input=document.createElement('input');
 label.textContent=axis+'（十進位）';input.type='number';input.step='any';input.min=lat?-90:-180;input.max=lat?90:180;
 label.append(input);card.append(g,label);
 const group={fields,direction,lat,input,container:g};
 groups.push(group);setMode(group);if(decimal&&point)input.value=point[lat?0:1];
}const remove=document.createElement('button');remove.type='button';remove.textContent='刪除此點';const row={card,title,groups,altitude:point?.[2]||0};remove.onclick=()=>{if(rows.length<=2)return;rows=rows.filter(r=>r!==row);card.remove();renumber()};card.append(remove);root.append(card);rows.push(row);renumber();return row}function renumber(){rows.forEach((row,i)=>{row.card.querySelector('legend').textContent='座標點 '+(i+1);row.card.querySelector('button').disabled=rows.length<=2})}return{add,setDecimal(value){decimal=value;rows.forEach(row=>row.groups.forEach(setMode))},clear(){for(const row of rows){row.title.value='';row.altitude=0;for(const g of row.groups){g.input.value='';g.fields.forEach(f=>f.value='');g.direction.value=g.lat?'N':'E'}}},load(points,names=[],minimum=points.length?2:4){root.replaceChildren();rows=[];points.forEach((p,i)=>add(p,names[i]));while(rows.length<minimum)add()},read({skipEmpty=false}={}){return rows.filter(row=>!skipEmpty||row.title.value.trim()||row.groups.some(g=>decimal?g.input.value!=='':g.fields.some(f=>f.value.trim()!==''))).map((row,i)=>{const fields=row.groups.flatMap(g=>decimal?[g.input]:g.fields);fields.forEach(f=>f.removeAttribute('aria-invalid'));try{if(row.groups.some(g=>decimal?!g.input.value:!g.fields.some(f=>f.value.trim()!=='')))throw Error('緯度和經度各須輸入至少一項數值');return{name:row.title.value.trim()||(i<26?String.fromCharCode(65+i):'點 '+(i+1)),position:[...row.groups.map(readGroup),row.altitude]}}catch(e){fields.forEach(f=>f.setAttribute('aria-invalid','true'));fields[0].focus();throw Error('座標點 '+(i+1)+'：'+e.message)}})}}}


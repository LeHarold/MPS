export function installToolbarHints(document){
 const tip=document.createElement('div');
 tip.className='toolbar-hover-hint';tip.setAttribute('role','tooltip');tip.hidden=true;
 document.body.append(tip);
 let current,timer;
 const selector='#workspace-toggle,#unit-status,.toolbar .icon-button';
 function clear(){clearTimeout(timer);current=null;tip.hidden=true;}
 function show(event){
  const button=event.target.closest?.(selector);
  if(!button){clear();return;}
  if(button===current||event.pointerType==='touch'||button.disabled)return;
  clear();current=button;
  timer=setTimeout(()=>{
   const title=button.title||button.getAttribute('aria-label');
   if(!title||!button.isConnected)return;
   tip.textContent=title;tip.hidden=false;
   const at=button.getBoundingClientRect();
   tip.style.top=at.bottom+5+'px';
   tip.style.left=Math.max(4,Math.min(window.innerWidth-tip.offsetWidth-4,at.left+(at.width-tip.offsetWidth)/2))+'px';
  },350);
 }
 function leave(event){if(current?.contains(event.target)&&!current.contains(event.relatedTarget))clear();}
 document.addEventListener('pointerover',show);
 document.addEventListener('pointerout',leave);
 document.addEventListener('focusin',show);
 document.addEventListener('focusout',leave);
 document.addEventListener('click',clear,true);
 document.addEventListener('scroll',clear,true);
 document.addEventListener('pointerleave',clear);
 document.addEventListener('visibilitychange',clear);
 window.addEventListener('blur',clear);
}

const checklistPhases=[['preflight','飛行前'],['inflight','飛行中'],['emergency','緊急程序']];
export function installChecklist({document,settings,save,toolbar,icon,download,toast}){
 const button=document.createElement('button');
 button.type='button';button.id='checklist-tool';button.className='icon-button';
 button.title='離線檢查表';button.setAttribute('aria-label',button.title);button.innerHTML=icon;
 toolbar.append(button);
 const panel=document.createElement('details');panel.className='scratchpad-panel checklist-panel';panel.hidden=true;
 panel.innerHTML='<summary>離線檢查表</summary><div><label>階段 <select></select></label><ul></ul><form><label>新增項目 <input required maxlength="160"></label><button>新增</button></form><div class="row"><button type="button" data-reset>重設勾選</button><button type="button" data-import>匯入 JSON</button><button type="button" data-export>匯出 JSON</button><button type="button" data-close>關閉</button></div><input type="file" accept=".json" hidden></div>';
 document.querySelector('.map-wrap').append(panel);
 const phase=panel.querySelector('select'),list=panel.querySelector('ul'),form=panel.querySelector('form'),file=panel.querySelector('[type=file]');
 const data=()=>settings().checklist??={};
 const items=()=>data()[phase.value]??=[];
 const sample=document.createElement('button');sample.textContent='加入離線準備範本';sample.type='button';list.before(sample);
 sample.onclick=()=>{for(const text of ['確認專案版本與圖層','檢查離線底圖和地形涵蓋','確認裝置電量與備用電源','確認離線開啟測試通過'])if(!items().some(i=>i.text===text))items().push({text,status:''});paint();save()};
 for(const [value,name] of checklistPhases)phase.add(new Option(name,value));
 function paint(){
  list.replaceChildren();
  for(const [index,item] of items().entries()){
   const row=document.createElement('li'),label=document.createElement('label'),check=document.createElement('input'),skip=document.createElement('button'),remove=document.createElement('button');
   check.type='checkbox';check.checked=item.status==='done';check.onchange=()=>{item.status=check.checked?'done':'';save();paint();};
   label.append(check,item.text);
   skip.type=remove.type='button';skip.textContent=item.status==='skip'?'已略過':'略過';remove.textContent='移除';
   skip.onclick=()=>{item.status=item.status==='skip'?'':'skip';save();paint();};
   remove.onclick=()=>{items().splice(index,1);save();paint();};
   row.append(label,skip,remove);list.append(row);
  }
 }
 function close(){panel.open=false;panel.hidden=true;}
 button.onclick=()=>{if(panel.open){close();return;}panel.hidden=false;panel.open=true;paint();};
 panel.querySelector('[data-close]').onclick=close;
 phase.onchange=paint;
 form.onsubmit=event=>{event.preventDefault();const input=form.querySelector('input'),text=input.value.trim();if(!text||items().length>=150)return;items().push({text,status:''});input.value='';save();paint();};
 panel.querySelector('[data-reset]').onclick=()=>{items().forEach(item=>item.status='');save();paint();};
 panel.querySelector('[data-export]').onclick=()=>download(JSON.stringify(data(),null,2),'MPS-checklist.json','application/json');
 panel.querySelector('[data-import]').onclick=()=>file.click();
 file.onchange=async()=>{
  const selected=file.files[0];if(!selected)return;
  try{
   if(selected.size>200000)throw Error('檢查表超過 200 KB');
   const value=JSON.parse(await selected.text()),next={};
   if(!value||typeof value!=='object'||Array.isArray(value))throw Error('檢查表格式不正確');
   for(const [key] of checklistPhases){
    const entries=value[key]??[];
    if(!Array.isArray(entries)||entries.length>150||entries.some(item=>typeof item?.text!=='string'||!item.text.trim()||item.text.length>160))throw Error('檢查表項目無效');
    next[key]=entries.map(({text,status})=>({text,status:['done','skip'].includes(status)?status:''}));
   }
   if(!confirm('以匯入的檢查表取代目前檢查表？'))return;
   settings().checklist=next;save();paint();
  }catch(error){toast(error.message);}
  finally{file.value='';}
 };
 return ()=>{if(panel.open)paint();};
}

const templates={
 ATIS:'機場：\n資訊代號／時間：\n風向風速：\n能見度／雲況：\n氣壓：\n跑道／備註：\n',
 CRAFT:'許可航限：\n航路：\n高度：\n離場頻率：\n應答機代碼：\n'
};
export function installScratchpad({document,settings,save,toolbar,icon}){
 const button=document.createElement('button');
 button.type='button';button.id='scratchpad-tool';button.className='icon-button';
 button.title='離線筆記板';button.setAttribute('aria-label',button.title);button.innerHTML=icon;
 toolbar.append(button);
 const panel=document.createElement('details');panel.className='scratchpad-panel';panel.hidden=true;
 panel.innerHTML='<summary>離線筆記板</summary><div><label>範本 <select><option value="">選擇範本</option><option>ATIS</option><option>CRAFT</option></select></label><button type="button" data-template>插入</button><label>文字筆記<textarea rows="5" maxlength="20000"></textarea></label><canvas width="640" height="300" aria-label="手寫筆記畫布"></canvas><div class="row"><button type="button" data-undo>復原筆畫</button><button type="button" data-close>關閉</button></div></div>';
 document.querySelector('.map-wrap').append(panel);
 const text=panel.querySelector('textarea'),canvas=panel.querySelector('canvas'),context=canvas.getContext('2d');
 let stroke=null,pointer=null;
 const note=()=>settings().scratchpad??={text:'',strokes:[]};
 function draw(){
  context.clearRect(0,0,canvas.width,canvas.height);
  context.strokeStyle='#183746';context.lineWidth=4;context.lineJoin='round';context.lineCap='round';
  for(const points of [...(Array.isArray(note().strokes)?note().strokes:[]),...(stroke?[stroke]:[])]){
   if(!Array.isArray(points)||!points.length)continue;
   context.beginPath();
   for(const [index,point] of points.entries()){
    if(!Array.isArray(point))continue;
    const x=point[0]*canvas.width,y=point[1]*canvas.height;
    if(index===0){context.moveTo(x,y);context.lineTo(x+.5,y);}
    else context.lineTo(x,y);
   }
   context.stroke();
  }
 }
 function open(){panel.hidden=false;panel.open=true;text.value=note().text||'';draw();}
 function close(){panel.hidden=true;panel.open=false;}
 button.onclick=()=>panel.hidden||!panel.open?open():close();
 panel.querySelector('[data-close]').onclick=close;
 text.oninput=()=>{note().text=text.value;save();};
 panel.querySelector('[data-template]').onclick=()=>{
  const template=templates[panel.querySelector('select').value];
  if(!template)return;
  text.setRangeText(template,text.selectionStart,text.selectionEnd,'end');
  text.oninput();
 };
 panel.querySelector('[data-undo]').onclick=()=>{if(note().strokes?.length){note().strokes.pop();draw();save();}};
 const at=event=>{
  const box=canvas.getBoundingClientRect();
  const unit=value=>Math.round(Math.max(0,Math.min(1,value))*10000)/10000;
  return [unit((event.clientX-box.left)/box.width),unit((event.clientY-box.top)/box.height)];
 };
 canvas.onpointerdown=event=>{
  if(pointer!==null||event.button!==0)return;
  pointer=event.pointerId;stroke=[at(event)];canvas.setPointerCapture(pointer);draw();
 };
 canvas.onpointermove=event=>{if(event.pointerId===pointer&&stroke.length<2000){stroke.push(at(event));draw();}};
 function end(event){
  if(event.pointerId!==pointer)return;
  const completed=stroke;stroke=null;pointer=null;
  if(event.type==='pointerup'){
   if(!Array.isArray(note().strokes))note().strokes=[];
   if(note().strokes.length<500){note().strokes.push(completed);save();}
  }
  draw();
 }
 canvas.onpointerup=end;canvas.onpointercancel=end;canvas.onlostpointercapture=end;
 return ()=>{if(!panel.hidden){text.value=note().text||'';draw();}};
}

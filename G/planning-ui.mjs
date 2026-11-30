export function installToolbarHints(document){
 const tip=document.createElement('div');
 tip.className='toolbar-hover-hint';tip.setAttribute('role','tooltip');tip.hidden=true;
 document.body.append(tip);
 let current,timer;
 const selector='.toolbar button.icon-button,#workspace-toggle,#unit-status';
 function clear(){clearTimeout(timer);current=null;tip.hidden=true;}
 function show(event){
  const button=event.target.closest?.(selector);
  if(!button||button===current||event.pointerType==='touch'||button.disabled)return;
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

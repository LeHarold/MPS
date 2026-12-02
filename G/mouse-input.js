// Register before Leaflet and the workspace install their gesture listeners.
(() => {
  let receiver;
  let pauseMapTouch = () => false;
  window.setMapTouchPreference = read => { pauseMapTouch = read; };
  const blockedPointers = new Set();
  const blockedTouches = new Set();
  const inMap = target => !!target?.closest?.('.map-wrap');
  function suppress(event) {
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();
  }
  function filterPointer(event) {
    if (event.pointerType !== 'touch') return;
    if (event.type === 'pointerdown') {
      blockedPointers.delete(event.pointerId);
      if (pauseMapTouch() && inMap(event.target)) blockedPointers.add(event.pointerId);
    }
    if (!blockedPointers.has(event.pointerId)) return;
    if (event.type === 'pointerup' || event.type === 'pointercancel') blockedPointers.delete(event.pointerId);
    suppress(event);
  }
  function filterTouch(event) {
    let blocked = false;
    for (const touch of event.changedTouches) {
      if (event.type === 'touchstart') {
        blockedTouches.delete(touch.identifier);
        if (pauseMapTouch() && inMap(touch.target)) blockedTouches.add(touch.identifier);
      }
      if (blockedTouches.has(touch.identifier)) {
        blocked = true;
        if (event.type === 'touchend' || event.type === 'touchcancel') blockedTouches.delete(touch.identifier);
      }
    }
    if (blocked) suppress(event);
  }
  for (const type of ['pointerdown','pointermove','pointerup','pointercancel']) {
    window.addEventListener(type, filterPointer, {capture:true, passive:false});
  }
  for (const type of ['touchstart','touchmove','touchend','touchcancel']) {
    window.addEventListener(type, filterTouch, {capture:true, passive:false});
  }
  window.addEventListener('pagehide', () => {blockedPointers.clear(); blockedTouches.clear();});

  const diagnostic = window.location && new URLSearchParams(window.location.search).has('mouseTrace');
  let observe;
  if (diagnostic) {
    let pointer=0, mouse=0, mapMoves=0, lastType='無', firstError='', display, pending=false;
    function paint() {
      pending=false;
      if(!display)return;
      const focus=document.hasFocus()?'頁面有焦點':'頁面無焦點';
      display.textContent=['輸入診斷 v263', receiver?'工作區已連接':'等待工作區', focus,
        '視窗指標 '+pointer+'／滑鼠 '+mouse+'／地圖內 '+mapMoves,
        '最後移動 '+lastType,firstError].filter(Boolean).join(' ｜ ');
    }
    function refresh(){
      if(!pending&&display){pending=true;requestAnimationFrame(paint);}
    }
    observe=event=>{
      if(event.type!=='mousemove'&&event.type!=='pointermove')return;
      if(event.type==='mousemove')mouse++;else pointer++;
      if(event.target.closest?.('#map'))mapMoves++;
      lastType=(event.pointerType||event.type)+'／按鍵 '+event.buttons;
      refresh();
    };
    window.addEventListener('error',event=>{
      if(!firstError&&event.message)firstError='程式錯誤 '+(event.error?.name||'Error')+' 行 '+event.lineno;
      refresh();
    });
    window.addEventListener('focus',refresh);
    window.addEventListener('blur',refresh);
    document.addEventListener('DOMContentLoaded',()=>{
      display=document.createElement('output');
      display.style.cssText='position:fixed;z-index:2147483647;left:6px;right:6px;bottom:8px;padding:6px;background:white;color:black;border:1px solid black;pointer-events:none;font:14px/1.45 system-ui';
      document.body.append(display);
      paint();
    },{once:true});
    window.connectMapMouseInput=callback=>{receiver=callback;refresh();};
  }
  if (!diagnostic) window.connectMapMouseInput = callback => { receiver = callback; };
  for (const type of ['pointerrawupdate','pointermove','pointerover','mousemove','mouseover']) {
    window.addEventListener(type, event => { observe?.(event); receiver?.(event); }, {capture:true, passive:true});
  }
})();

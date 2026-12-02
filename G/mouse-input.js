// Register before Leaflet and the workspace install their gesture listeners.
(() => {
  let receiver;
  window.connectMapMouseInput = callback => { receiver = callback; };
  for (const type of ['pointerrawupdate','pointermove','pointerover','mousemove','mouseover']) {
    window.addEventListener(type, event => receiver?.(event), {capture:true, passive:true});
  }
})();

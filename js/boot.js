(()=>{
const types=['resize','orientationchange','blur','focus','visibilitychange','pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','mousedown','mousemove','mouseup','click','wheel','keydown','keyup'];
let resized=false;
function hold(e){
if(e.type==='resize'||e.type==='orientationchange')resized=true;
e.stopImmediatePropagation();
}
for(const t of types)window.addEventListener(t,hold,true);
document.addEventListener('DOMContentLoaded',()=>{
for(const t of types)window.removeEventListener(t,hold,true);
if(resized)window.dispatchEvent(new Event('resize'));
});
})();

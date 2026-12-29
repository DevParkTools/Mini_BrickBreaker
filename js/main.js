'use strict';
function queueResize() {
    needResize = true;
  }

window.addEventListener('resize', queueResize);
window.addEventListener('orientationchange', function () {
    queueResize();
    setTimeout(queueResize, 250);
    setTimeout(queueResize, 700);
  });
document.addEventListener('fullscreenchange', queueResize);
if (window.visualViewport) window.visualViewport.addEventListener('resize', queueResize);
if (oriOk && window.screen.orientation.addEventListener) {
    window.screen.orientation.addEventListener('change', function () {
      queueResize();
      setTimeout(queueResize, 250);
    });
  }

resize();
loadArt();
initTitleBalls();
padX = FW / 2;
loadLevel();
serve();
state = 'title';
last = performance.now();
requestAnimationFrame(frame);

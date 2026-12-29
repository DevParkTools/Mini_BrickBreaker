'use strict';
function togglePause() {
    if (VS) {
      vsQuit();
      return;
    }
    if (state === 'play' || state === 'ready') {
      pausedFrom = state;
      state = 'paused';
    } else if (state === 'paused') {
      state = pausedFrom;
    }
  }

function action() {
    initAudio();
    if (state === 'over' && overT < 0.5) return;
    if (state === 'title' || state === 'over') newGame();
    else if (state === 'ready') launch();
    else if (state === 'play' && magHold) releaseMagnet();
    else if (state === 'paused') state = pausedFrom;
  }

function mapPointer(e) {
    px = (e.clientX - offX) / scale;
    py = (e.clientY - offY) / scale;
  }

function hitCircle(cx, cy, r) {
    const dx = px - cx;
    const dy = py - cy;
    return dx * dx + dy * dy <= r * r;
  }

canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    initAudio();
    mapPointer(e);
    if (state === 'pick') {
      if (pickT > 0.4) {
        for (let i = 0; i < 3; i++) {
          const r = pickRect(i);
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
            choosePerk(i);
            break;
          }
        }
      }
      return;
    }
    if (state !== 'clear') {
      const hudY = FRAME + 20;
      if (hitCircle(hudX(-1), hudY, HUD_HIT)) {
        openSettings();
        return;
      }
      if (hitCircle(hudX(0), hudY, HUD_HIT)) {
        soundOn = !soundOn;
        saveSettings();
        return;
      }
      if (hitCircle(hudX(1), hudY, HUD_HIT)) {
        togglePause();
        return;
      }
    }
    if (state === 'title') {
      const sy = titleBaseY() + 100;
      for (let i = 0; i < 3; i++) {
        const m = modeChipRect(i);
        if (px >= m.x && px <= m.x + m.w && py >= m.y - 6 && py <= m.y + m.h + 6) {
          if (i !== mode) {
            mode = i - 1;
            changeMode(1);
            beep(500, 0.05, 'square', 0.04);
          }
          return;
        }
      }
      if (mode === 0 && unlocked > 1 && hitCircle(FW / 2 - 130, sy, 34)) {
        changeStage(-1);
        return;
      }
      if (mode === 0 && unlocked > 1 && hitCircle(FW / 2 + 130, sy, 34)) {
        changeStage(1);
        return;
      }
      const sb = startBtnRect();
      if (px >= sb.x && px <= sb.x + sb.w && py >= sb.y && py <= sb.y + sb.h) newGame();
      return;
    }
    if (state === 'over') {
      if (overT > 0.5) {
        const ob = overButtonAt(px, py);
        if (ob === 1) newGame();
        else if (ob === 2) toTitle();
      }
      return;
    }
    if (state === 'paused') {
      state = pausedFrom;
      return;
    }
    if (skillG >= 100 && state === 'play' && hitCircle(62, magBtnY(), 42)) {
      useSkill();
      return;
    }
    if (magT > 0 && state === 'play' && hitCircle(FW - 62, magBtnY(), 42)) {
      pressMagnet();
      return;
    }
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (err) {
      return;
    }
    let kind = 0;
    if (showButtons) {
      if (hitCircle(62, FH - 46, 48)) kind = 1;
      else if (hitCircle(FW - 62, FH - 46, 48)) kind = 2;
    }
    if (kind === 1) btnL++;
    else if (kind === 2) btnR++;
    ptrs.set(e.pointerId, { kind: kind, lx: px, sx: px, sy: py, t: performance.now() });
    if (kind === 0) {
      dragging = moveIdx === 1 && e.pointerType !== 'mouse';
      targetX = dragging ? padX : px;
    }
  });

canvas.addEventListener('pointermove', function (e) {
    mapPointer(e);
    const p = ptrs.get(e.pointerId);
    if (p) {
      if (p.kind === 0) {
        if (dragging) {
          targetX = clamp((targetX === null ? padX : targetX) + (px - p.lx) * DRAG_GAIN[sensIdx], FRAME + padW / 2, FW - FRAME - padW / 2);
          p.lx = px;
        } else {
          targetX = px;
        }
      }
    } else if (e.pointerType === 'mouse') {
      targetX = px;
    }
  });

function endPointer(e) {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    ptrs.delete(e.pointerId);
    if (p.kind === 1) {
      btnL--;
    } else if (p.kind === 2) {
      btnR--;
    } else {
      mapPointer(e);
      if (e.type === 'pointerup' && state === 'ready' && (e.pointerType !== 'mouse' ||
          Math.abs(px - p.sx) + Math.abs(py - p.sy) < 14 && performance.now() - p.t < 350)) {
        launch();
      }
    }
  }

canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

window.addEventListener('keydown', function (e) {
    if (state === 'pick') {
      if (pickT > 0.4 && e.code >= 'Digit1' && e.code <= 'Digit3') choosePerk(e.code.charCodeAt(5) - 49);
      return;
    }
    if (state === 'title' && (e.code === 'ArrowUp' || e.code === 'ArrowDown')) {
      e.preventDefault();
      changeMode(e.code === 'ArrowUp' ? -1 : 1);
      return;
    }
    if (state === 'title' && mode === 0 && unlocked > 1 && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
      changeStage(e.code === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keyL = true;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keyR = true;
    } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') {
      e.preventDefault();
      if (!e.repeat) action();
    } else if (e.code === 'KeyQ' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (!e.repeat) useSkill();
    } else if (e.code === 'KeyM' || e.code === 'KeyE') {
      if (!e.repeat) pressMagnet();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state === 'over' && e.code === 'Escape') toTitle();
      else togglePause();
    } else if (e.code === 'KeyO') {
      openSettings();
    } else if (e.code === 'KeyF') {
      toggleFullscreen();
    }
  });

window.addEventListener('keyup', function (e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keyL = false;
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') keyR = false;
  });

window.addEventListener('blur', function () {
    keyL = false;
    keyR = false;
  });

document.addEventListener('visibilitychange', function () {
    if (document.hidden && !VS && (state === 'play' || state === 'ready')) {
      pausedFrom = state;
      state = 'paused';
    }
  });

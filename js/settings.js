'use strict';
function clamp(v, a, b) {
    return v < a ? a : (v > b ? b : v);
  }

function readInsets() {
    insT = 0;
    insR = 0;
    insB = 0;
    insL = 0;
    if (!insetProbe) return;
    try {
      const cs = window.getComputedStyle(insetProbe);
      insT = parseFloat(cs.paddingTop) || 0;
      insR = parseFloat(cs.paddingRight) || 0;
      insB = parseFloat(cs.paddingBottom) || 0;
      insL = parseFloat(cs.paddingLeft) || 0;
    } catch (err) {
      return;
    }
  }

function applyButtons() {
    showButtons = btnIdx === 1 ? true : (btnIdx === 2 ? false : coarseQuery.matches);
  }

function pick(v, max, def) {
    return (typeof v === 'number' && v >= 0 && v <= max) ? Math.floor(v) : def;
  }
function saveSettings() {
    try {
      localStorage.setItem('brickrush_settings', JSON.stringify({
        snd: soundOn ? 1 : 0,
        vol: volIdx,
        sens: sensIdx,
        btn: btnIdx,
        vib: vibOn ? 1 : 0,
        shk: shakeOn ? 1 : 0,
        bgm: bgmOn ? 1 : 0,
        diff: diffIdx
      }));
    } catch (err) {
      return;
    }
  }

function vib(ms) {
    if (vibOn && typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(ms);
  }

function toggleFullscreen() {
    if (!document.fullscreenEnabled) return;
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        const p = document.documentElement.requestFullscreen();
        if (p && p.catch) p.catch(function () {});
      }
    } catch (err) {
      return;
    }
  }

function applyOrientation() {
    const so = window.screen.orientation;
    try {
      if (oriIdx === 0) {
        so.unlock();
        return;
      }
      const mode = oriIdx === 1 ? 'landscape' : 'portrait';
      const doLock = function () {
        try {
          const p = so.lock(mode);
          if (p && p.catch) p.catch(function () {});
        } catch (err) {
          return;
        }
      };
      if (!document.fullscreenElement && document.fullscreenEnabled) {
        const fp = document.documentElement.requestFullscreen();
        if (fp && fp.then) fp.then(doLock, function () {});
        else doLock();
      } else {
        doLock();
      }
    } catch (err) {
      return;
    }
  }

function resetData() {
    scores = [];
    rankLines.length = 0;
    best = 0;
    lastRank = -1;
    unlocked = 1;
    startLevel = 1;
    refreshRank();
    refreshStage();
    try {
      localStorage.removeItem('brickrush_scores');
      localStorage.removeItem('brickrush_stage');
    } catch (err) {
      return;
    }
  }

function openSettings() {
    if (VS) return;
    if (state === 'settings' || state === 'clear' || state === 'pick') return;
    if (state === 'play' || state === 'ready') {
      pausedFrom = state;
      settingsFrom = 'paused';
    } else {
      settingsFrom = state;
    }
    setSel = 0;
    resetArmed = false;
    state = 'settings';
  }

function closeSettings() {
    resetArmed = false;
    state = settingsFrom;
  }

function settingValue(i) {
    switch (i) {
      case 0: return OPT_ONOFF[soundOn ? 1 : 0];
      case 1: return OPT_VOL[volIdx];
      case 2: return OPT_SENS[sensIdx];
      case 3: return OPT_BTN[btnIdx];
      case 4: return OPT_ONOFF[vibOn ? 1 : 0];
      case 5: return OPT_ONOFF[shakeOn ? 1 : 0];
      case 6: return OPT_DIFF[diffIdx];
      case 7: return oriOk ? OPT_ORI[oriIdx] : OPT_FS[2];
      case 8: return document.fullscreenEnabled ? OPT_FS[document.fullscreenElement ? 1 : 0] : OPT_FS[2];
      case 9: return resetArmed ? '한 번 더 누르세요' : '지우기';
      case 10: return OPT_ONOFF[bgmOn ? 1 : 0];
      default: return '';
    }
  }

function activateSetting(i, dir) {
    if (i !== 9) resetArmed = false;
    if (i === 0) {
      soundOn = !soundOn;
    } else if (i === 1) {
      volIdx = (volIdx + dir + 4) % 4;
      beep(660, 0.1, 'triangle', 0.07);
    } else if (i === 2) {
      sensIdx = (sensIdx + dir + 3) % 3;
    } else if (i === 3) {
      btnIdx = (btnIdx + dir + 3) % 3;
      applyButtons();
    } else if (i === 4) {
      vibOn = !vibOn;
      vib(40);
    } else if (i === 5) {
      shakeOn = !shakeOn;
    } else if (i === 6) {
      diffIdx = (diffIdx + dir + 3) % 3;
    } else if (i === 7) {
      if (!oriOk) return;
      oriIdx = (oriIdx + dir + 3) % 3;
      applyOrientation();
      return;
    } else if (i === 8) {
      toggleFullscreen();
      return;
    } else if (i === 9) {
      if (resetArmed) {
        resetData();
        resetArmed = false;
      } else {
        resetArmed = true;
      }
      return;
    } else if (i === 10) {
      bgmOn = !bgmOn;
    } else {
      closeSettings();
      return;
    }
    saveSettings();
  }

function settingIndexAt(x, y) {
    if (x < sX0 || x > sX0 + sPW || y < sY1) return -1;
    const i = Math.floor((y - sY1) / sRowH);
    return i < SET_COUNT ? i : -1;
  }

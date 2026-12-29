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
    showButtons = btnIdx === 1 ? true : (btnIdx === 2 ? false : coarseQuery.matches && moveIdx === 0);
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
        diff: diffIdx,
        mv: moveIdx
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
    if (!VS && (state === 'play' || state === 'ready')) togglePause();
    DPSettings.open();
  }

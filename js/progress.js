'use strict';
function saveStage() {
    try {
      localStorage.setItem('brickrush_stage', String(unlocked));
    } catch (err) {
      return;
    }
  }

function changeMode(d) {
    mode = (mode + d + 3) % 3;
    try {
      localStorage.setItem('brickrush_mode', String(mode));
    } catch (err) {
      return;
    }
  }

function genDef(w) {
    const n = Math.min(4 + (w >> 1), 8);
    const sF = Math.min(0.04 * w, 0.25);
    const tF = w >= 3 ? Math.min(0.02 * w, 0.12) : 0;
    const out = [];
    for (let r = 0; r < n; r++) {
      let s = '';
      for (let c = 0; c < COLS; c++) {
        const p = Math.random();
        if (p < 0.06) s += '.';
        else if (p < 0.1) s += 'B';
        else if (p < 0.14) s += 'Q';
        else if (p < 0.14 + sF) s += 'S';
        else if (p < 0.14 + sF + tF) s += 'T';
        else s += String(r % 6);
      }
      out.push(s);
    }
    out[0] = out[0].replace(/\./g, '0');
    return out;
  }

function changeStage(d) {
    startLevel += d;
    if (startLevel < 1) startLevel = unlocked;
    else if (startLevel > unlocked) startLevel = 1;
    refreshStage();
    beep(420 + Math.min(startLevel, 20) * 20, 0.05, 'square', 0.04);
  }
function recordScore() {
    lastRank = -1;
    if (score <= 0) return;
    const now = new Date();
    const entry = { s: score, l: level, d: (now.getMonth() + 1) + '/' + now.getDate() };
    let pos = scores.length;
    for (let i = 0; i < scores.length; i++) {
      if (score > scores[i].s) {
        pos = i;
        break;
      }
    }
    scores.splice(pos, 0, entry);
    if (scores.length > 5) scores.length = 5;
    lastRank = pos < 5 ? pos : -1;
    best = scores[0].s;
    refreshRank();
    try {
      localStorage.setItem('brickrush_scores', JSON.stringify(scores));
    } catch (err) {
      return;
    }
  }

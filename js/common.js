'use strict';
function loadSettings() {
    try {
      const s = JSON.parse(localStorage.getItem('brickrush_settings'));
      if (s && typeof s === 'object') {
        soundOn = s.snd !== 0;
        volIdx = pick(s.vol, 3, 1);
        sensIdx = pick(s.sens, 2, 1);
        btnIdx = pick(s.btn, 2, 0);
        vibOn = s.vib !== 0;
        shakeOn = s.shk !== 0;
        bgmOn = s.bgm !== 0;
        diffIdx = pick(s.diff, 2, 1);
        moveIdx = pick(s.mv, 1, 1);
      }
    } catch (err) {
      return;
    }
  }
function refreshStage() {
    stageText = startLevel + '일차 / ' + unlocked + '일치';
  }

function loadStage() {
    try {
      unlocked = Math.max(1, parseInt(localStorage.getItem('brickrush_stage'), 10) || 1);
    } catch (err) {
      unlocked = 1;
    }
    startLevel = 1;
    try {
      mode = Math.max(0, Math.min(2, parseInt(localStorage.getItem('brickrush_mode'), 10) || 0));
    } catch (err) {
      mode = 0;
    }
    refreshStage();
  }
function refreshRank() {
    for (let i = 0; i < scores.length; i++) {
      rankLines[i] = (i + 1) + '.  ' + scores[i].s + '점   ' + scores[i].l + '레벨   ' + scores[i].d;
    }
    rankLines.length = scores.length;
    bestText = '최고 ' + best;
  }

function loadScores() {
    try {
      const raw = JSON.parse(localStorage.getItem('brickrush_scores'));
      if (Array.isArray(raw)) {
        scores = raw.filter(function (e) {
          return e && typeof e.s === 'number';
        }).slice(0, 5);
      }
    } catch (err) {
      scores = [];
    }
    best = scores.length ? scores[0].s : 0;
    refreshRank();
  }

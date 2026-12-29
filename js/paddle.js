'use strict';
function refreshPad() {
    padBase = Math.round(padRaw * (1 + 0.12 * perkLv[0]));
    padWideW = Math.round(padBase * 1.6);
  }

function effSpeed() {
    const s = baseSpeed * DIFF_SPEED[diffIdx] * (1 + ramp) * Math.pow(0.94, perkLv[3]);
    return slowT > 0 ? s * 0.72 : s;
  }

function addScore(n) {
    score += Math.round(n * (1 + 0.2 * perkLv[4]));
    scoreText = String(score);
    if (score > best) best = score;
  }

function setLives(n) {
    lives = n;
    livesText = String(n);
  }

function layoutBricks() {
    bw = Math.floor((FW - FRAME * 2 - 16) / COLS);
    bh = landscape ? 24 : 28;
    gx0 = Math.round((FW - bw * COLS) / 2);
    gyBase = FRAME + (landscape ? 56 : 64);
    gy0 = gyBase + drop;
  }

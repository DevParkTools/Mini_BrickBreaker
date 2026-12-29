'use strict';
function spawnParts(x, y, c) {
    let n = 0;
    for (let i = 0; i < MAX_PARTS && n < 10; i++) {
      const p = parts[i];
      if (p.a) continue;
      const a = Math.random() * TWO_PI;
      const s = 50 + Math.random() * 190;
      p.a = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * s;
      p.vy = Math.sin(a) * s - 60;
      p.life = 0.6;
      p.c = c;
      n++;
    }
  }

function spawnItem(x, y) {
    for (let i = 0; i < MAX_ITEMS; i++) {
      const it = items[i];
      if (it.a) continue;
      const r = Math.random();
      it.a = true;
      it.x = x;
      it.y = y;
      it.t = boss.a && Math.random() < 0.4 ? 6 : Math.random() < 0.12 ? 7 : r < 0.24 ? 0 : (r < 0.46 ? 1 : (r < 0.56 ? 2 : (r < 0.7 ? 3 : (r < 0.84 ? 4 : 5))));
      return;
    }
  }

function spawnMulti() {
    let src = null;
    for (let i = 0; i < MAX_BALLS; i++) {
      if (balls[i].a) {
        src = balls[i];
        break;
      }
    }
    if (!src) return;
    for (let k = 0; k < 2; k++) {
      let nb = null;
      for (let i = 0; i < MAX_BALLS; i++) {
        if (!balls[i].a) {
          nb = balls[i];
          break;
        }
      }
      if (!nb) return;
      const a = k === 0 ? 0.38 : -0.38;
      const c = Math.cos(a);
      const s = Math.sin(a);
      nb.a = true;
      nb.x = src.x;
      nb.y = src.y;
      nb.vx = src.vx * c - src.vy * s;
      nb.vy = src.vx * s + src.vy * c;
      activeBalls++;
    }
  }

function applyItem(t) {
    addScore(25);
    if (t === 0) {
      wideT = 12;
    } else if (t === 1) {
      spawnMulti();
    } else if (t === 2) {
      setLives(Math.min(lives + 1, 9));
    } else if (t === 3) {
      slowT = 9;
    } else if (t === 4) {
      barrierT = Math.min(barrierT + 10, 20);
    } else if (t === 7) {
      magT = 12;
    } else if (t === 6) {
      aiT = 12;
      aiX = padX;
    } else {
      fireT = 6;
    }
    vib(20);
    toastText = ITEM_NAME[t];
    toastT = 1.4;
    beep(660, 0.18, 'triangle', 0.07, 990);
  }

function destroyBrick(i) {
    const c = i % COLS;
    const r = (i - c) / COLS;
    const t = bType[i];
    const x = gx0 + c * bw + bw / 2;
    const y = gy0 + r * bh + bh / 2;
    bHp[i] = 0;
    remaining--;
    bricksBroken++;
    const base = (t === 9 ? 50 : (t === 6 ? 30 : 10)) * combo * (feverT > 0 ? 2 : 1);
    addScore(base);
    spawnPop(x, y, '+' + Math.round(base * (1 + 0.2 * perkLv[4])), combo);
    skillG = Math.min(100, skillG + 3 + combo);
    spawnParts(x, y, t);
    if (t === 10 || Math.random() < 0.13 + 0.05 * perkLv[5]) spawnItem(x, y);
    if (t !== 8 && bricksBroken % 8 !== 0) return;
    spawnRing(x, y);
    shake = shakeOn ? 0.25 : 0;
    vib(40);
    beep(110, 0.3, 'sawtooth', 0.09, 40);
    for (let dr = -1; dr <= 1; dr++) {
      const nr = r + dr;
      if (nr < 0 || nr >= rows) continue;
      for (let dc = -1; dc <= 1; dc++) {
        const nc = c + dc;
        if (nc < 0 || nc >= COLS) continue;
        const ni = nr * COLS + nc;
        if (ni !== i && bHp[ni] !== 0 && bHp[ni] !== 255) destroyBrick(ni);
      }
    }
  }

function checkClear() {
    if (remaining > 0 || boss.a || state !== 'play') return;
    state = 'clear';
    clearT = 1.7;
    stopT = Math.max(stopT, 0.1);
    slowmoT = Math.max(slowmoT, 0.5);
    for (let k = 0; k < MAX_ITEMS; k++) items[k].a = false;
    for (let k = 0; k < BULLET_MAX; k++) bullets[k].a = false;
    beamT = 0;
    beep(440, 0.5, 'triangle', 0.08, 1320);
  }

function hitBrick(i) {
    if (bHp[i] === 255) {
      bFlash[i] = 5;
      beep(170, 0.06, 'square', 0.04);
      return;
    }
    hits++;
    const nc = Math.min(1 + (hits >> 2), 5);
    if (nc !== combo) {
      combo = nc;
      comboText = '콤보 x' + combo;
      if (combo > maxCombo) maxCombo = combo;
      if (combo === 5 && feverT <= 0) {
        feverT = 6;
        toastText = '집중력 폭발! 점수 x2';
        toastT = 1.4;
        beep(880, 0.25, 'triangle', 0.08, 1760);
      }
    }
    bHp[i]--;
    if (bHp[i] > 0) {
      bFlash[i] = 5;
      beep(360, 0.06, 'square', 0.05);
      return;
    }
    const t = bType[i];
    destroyBrick(i);
    beep(500 + t * 60, 0.07, 'square', 0.05);
    checkClear();
  }

function brickCollide(b) {
    const gx = b.x - gx0;
    const gy = b.y - gy0;
    let c0 = Math.floor((gx - BALL_R) / bw);
    let c1 = Math.floor((gx + BALL_R) / bw);
    let r0 = Math.floor((gy - BALL_R) / bh);
    let r1 = Math.floor((gy + BALL_R) / bh);
    if (c0 < 0) c0 = 0;
    if (c1 >= COLS) c1 = COLS - 1;
    if (r0 < 0) r0 = 0;
    if (r1 >= rows) r1 = rows - 1;
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const i = r * COLS + c;
        if (bHp[i] === 0) continue;
        const bl = gx0 + c * bw;
        const bt = gy0 + r * bh;
        const cx = clamp(b.x, bl, bl + bw);
        const cy = clamp(b.y, bt, bt + bh);
        const dx = b.x - cx;
        const dy = b.y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 >= BALL_R * BALL_R) continue;
        if (fireT > 0 && bHp[i] !== 255) {
          hitBrick(i);
          continue;
        }
        if (d2 > 0.0001) {
          const d = Math.sqrt(d2);
          const nx = dx / d;
          const ny = dy / d;
          b.x += nx * (BALL_R - d);
          b.y += ny * (BALL_R - d);
          const dot = b.vx * nx + b.vy * ny;
          if (dot < 0) {
            b.vx -= 2 * dot * nx;
            b.vy -= 2 * dot * ny;
          }
        } else {
          const ox = Math.min(b.x - bl, bl + bw - b.x);
          const oy = Math.min(b.y - bt, bt + bh - b.y);
          if (ox < oy) b.vx = -b.vx;
          else b.vy = -b.vy;
        }
        hitBrick(i);
        return;
      }
    }
  }

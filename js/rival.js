'use strict';
function updateAI(dt) {
    if (aiT <= 0) return;
    aiT -= dt;
    let ty = padX;
    let best = -1e9;
    for (let i = 0; i < MAX_BALLS; i++) {
      const b = balls[i];
      if (b.a && b.vy > 0 && b.y > best) {
        best = b.y;
        ty = b.x;
      }
    }
    const d = ty - aiX;
    const m = 420 * dt;
    aiX += d > m ? m : (d < -m ? -m : d);
    aiX = clamp(aiX, FRAME + AI_W / 2, FW - FRAME - AI_W / 2);
  }

function updateItems(dt) {
    for (let i = 0; i < MAX_ITEMS; i++) {
      const it = items[i];
      if (!it.a) continue;
      it.y += 150 * dt;
      if (it.y > FH + 20) {
        it.a = false;
      } else if (it.y + 10 >= padY && it.y - 10 <= padY + PADDLE_H &&
                 it.x >= padX - padW / 2 - 17 && it.x <= padX + padW / 2 + 17) {
        it.a = false;
        applyItem(it.t);
      }
    }
  }

function updateWall(dt) {
    if (mode === 2) {
      stepCd -= dt;
      if (stepCd <= 0) {
        stepMax = Math.max(5, 11 - 0.4 * level) / DIFF_WALL[diffIdx];
        stepCd = stepMax;
        dropTarget += bh;
        toastText = '숙제가 한 줄 더 있었다!';
        toastT = 1.2;
        shake = shakeOn ? 0.15 : 0;
        beep(90, 0.25, 'sawtooth', 0.07, 50);
      }
      drop += (dropTarget - drop) * Math.min(1, 5 * dt);
    } else {
      drop += (2.2 + (level - 1) * 0.35) * DIFF_WALL[diffIdx] * dt;
    }
    gy0 = gyBase + drop;
    let low = -1;
    for (let r = rows - 1; r >= 0 && low < 0; r--) {
      for (let c = 0; c < COLS; c++) {
        if (bHp[r * COLS + c] !== 0) {
          low = r;
          break;
        }
      }
    }
    brickBottom = low < 0 ? 0 : gy0 + (low + 1) * bh;
    brickDanger = brickBottom > padY - 90;
    if (brickBottom > padY - 30) {
      drop = 0;
      dropTarget = 0;
      gy0 = gyBase;
      brickDanger = false;
      loseLife();
    }
  }

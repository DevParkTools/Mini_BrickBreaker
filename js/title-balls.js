'use strict';
function initTitleBalls() {
    for (let i = 0; i < 3; i++) {
      const b = tb[i];
      b.x = FW * (0.25 + 0.25 * i);
      b.y = FH * (0.45 + 0.1 * i);
      b.vx = (i % 2 === 0 ? 1 : -1) * (120 + i * 45);
      b.vy = 170 + i * 35;
    }
  }

function updateTitle(dt) {
    titleT += dt;
    if (introT < 3) introT += dt;
    for (let i = 0; i < 3; i++) {
      const b = tb[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < FRAME + 8) {
        b.x = FRAME + 8;
        b.vx = Math.abs(b.vx);
      } else if (b.x > FW - FRAME - 8) {
        b.x = FW - FRAME - 8;
        b.vx = -Math.abs(b.vx);
      }
      if (b.y < FRAME + 8) {
        b.y = FRAME + 8;
        b.vy = Math.abs(b.vy);
      } else if (b.y > FH - 8) {
        b.y = FH - 8;
        b.vy = -Math.abs(b.vy);
      }
    }
  }

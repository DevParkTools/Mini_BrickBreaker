'use strict';
function updateBalls(dt) {
    const sp = effSpeed();
    const minVy = sp * 0.2;
    const left = FRAME + BALL_R;
    const right = FW - FRAME - BALL_R;
    const top = FRAME + BALL_R;
    for (let n = 0; n < MAX_BALLS; n++) {
      const b = balls[n];
      if (!b.a) continue;
      if (magHold) {
        if (b.st === 1) {
          b.x = clamp(padX + b.off, FRAME + BALL_R, FW - FRAME - BALL_R);
          b.y = padY - BALL_R - 1;
          continue;
        }
        const tx = padX + b.off;
        const ty = padY - BALL_R - 1;
        const mdx = tx - b.x;
        const mdy = ty - b.y;
        const md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 14) {
          b.st = 1;
          b.vx = 0;
          b.vy = 0;
        } else {
          const mv = Math.min(md, 1100 * dt);
          b.x += mdx / md * mv;
          b.y += mdy / md * mv;
        }
        continue;
      }
      if (windT > 0) b.vx += windDir * 140 * dt;
      let s = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
      if (s < 1) {
        b.vx = 0;
        b.vy = -sp;
        s = sp;
      }
      const f = sp / s;
      b.vx *= f;
      b.vy *= f;
      if (Math.abs(b.vy) < minVy) {
        b.vy = b.vy < 0 ? -minVy : minVy;
        b.vx = (b.vx < 0 ? -1 : 1) * Math.sqrt(sp * sp - minVy * minVy);
      }
      const steps = Math.ceil(sp * dt / 5);
      const sdt = dt / steps;
      for (let k = 0; k < steps; k++) {
        b.x += b.vx * sdt;
        b.y += b.vy * sdt;
        if (b.x < left) {
          b.x = left;
          b.vx = Math.abs(b.vx);
          beep(240, 0.04, 'square', 0.03);
        } else if (b.x > right) {
          b.x = right;
          b.vx = -Math.abs(b.vx);
          beep(240, 0.04, 'square', 0.03);
        }
        if (b.y < top) {
          b.y = top;
          b.vy = Math.abs(b.vy);
          beep(240, 0.04, 'square', 0.03);
        }
        if (b.vy > 0 && b.y + BALL_R >= padY && b.y <= padY + PADDLE_H * 0.6 &&
            b.x >= padX - padW / 2 - BALL_R * 0.6 && b.x <= padX + padW / 2 + BALL_R * 0.6) {
          const t = clamp((b.x - padX) / (padW / 2), -1, 1);
          const ang = t * 1.05;
          if (Math.abs(t) < 0.12) {
            fireT = Math.max(fireT, 3);
            toastText = '만점! 벼락치기 발동';
            toastT = 1;
            spawnRing(b.x, padY);
          }
          b.vx = Math.sin(ang) * sp;
          b.vy = -Math.cos(ang) * sp;
          b.y = padY - BALL_R;
          hits = 0;
          combo = 1;
          if (ramp < 0.25) ramp += 0.02;
          padFlash = 0.2;
          beep(300, 0.06, 'triangle', 0.06);
        }
        if (barrierT > 0 && b.vy > 0 && b.y + BALL_R >= padY + 36) {
          b.y = padY + 36 - BALL_R;
          b.vy = -Math.abs(b.vy);
          beep(420, 0.1, 'triangle', 0.07, 840);
        }
        if (aiT > 0 && b.vy > 0 && b.y + BALL_R >= padY + 24 && b.y <= padY + 24 + PADDLE_H &&
            Math.abs(b.x - aiX) <= AI_W / 2 + BALL_R * 0.6) {
          const t2 = clamp((b.x - aiX) / (AI_W / 2), -1, 1);
          b.vx = Math.sin(t2 * 0.9) * sp;
          b.vy = -Math.cos(t2 * 0.9) * sp;
          b.y = padY + 24 - BALL_R;
          beep(360, 0.06, 'triangle', 0.05);
        }
        brickCollide(b);
        bossCollide(b);
        if (state !== 'play') break;
        if (b.y > FH + 20) {
          b.a = false;
          activeBalls--;
          break;
        }
      }
    }
    if (state === 'play' && activeBalls <= 0) loseLife();
  }

function pressMagnet() {
    if (magT <= 0 || state !== 'play') return;
    if (magHold) {
      releaseMagnet();
      return;
    }
    let cnt = 0;
    for (let i = 0; i < MAX_BALLS; i++) if (balls[i].a) cnt++;
    if (cnt === 0) return;
    let k = 0;
    for (let i = 0; i < MAX_BALLS; i++) {
      const b = balls[i];
      if (!b.a) continue;
      b.st = 0;
      b.off = clamp((k - (cnt - 1) / 2) * 16, -padW / 2 + 8, padW / 2 - 8);
      k++;
    }
    magHold = true;
    beep(300, 0.2, 'sine', 0.07, 700);
  }

function releaseMagnet() {
    const sp = effSpeed();
    for (let i = 0; i < MAX_BALLS; i++) {
      const b = balls[i];
      if (!b.a) continue;
      const ang = clamp(b.off / (padW / 2), -1, 1) * 0.7 + (Math.random() - 0.5) * 0.12;
      b.vx = Math.sin(ang) * sp;
      b.vy = -Math.cos(ang) * sp;
      b.st = 0;
    }
    magHold = false;
    beep(520, 0.1, 'square', 0.05, 900);
  }

function updateMagnet(dt) {
    if (magT <= 0) return;
    magT -= dt;
    if (magT <= 0) {
      magT = 0;
      if (magHold) releaseMagnet();
    }
  }

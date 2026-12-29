'use strict';
function updateParts(dt) {
    if (skillT > 0) skillT -= dt;
    for (let i = 0; i < MAX_POPS; i++) {
      const p = pops[i];
      if (!p.a) continue;
      p.t += dt;
      p.y -= 46 * dt;
      if (p.t >= 0.7) p.a = false;
    }
    for (let i = 0; i < 4; i++) {
      const r = rings[i];
      if (!r.a) continue;
      r.t += dt * 2.8;
      if (r.t >= 1) r.a = false;
    }
    for (let i = 0; i < MAX_PARTS; i++) {
      const p = parts[i];
      if (!p.a) continue;
      p.vy += 500 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) p.a = false;
    }
  }

function updatePaddle(dt) {
    if (VS) vsTick(dt);
    if (padFlash > 0) padFlash -= dt;
    const tw = wideT > 0 ? padWideW : padBase;
    padW += (tw - padW) * Math.min(1, 10 * dt);
    if (stunT > 0) {
      stunT -= dt;
      return;
    }
    const dir = ((keyR || btnR > 0) ? 1 : 0) - ((keyL || btnL > 0) ? 1 : 0);
    if (dir !== 0) {
      padX += dir * KEY_SPEED[sensIdx] * dt;
      targetX = null;
      chaseT = 0;
    } else if (targetX !== null && dragging) {
      padX += (targetX - padX) * Math.min(1, 40 * dt);
      chaseT = 0.35;
    } else if (targetX !== null) {
      chaseT += dt;
      const mv = (targetX - padX) * Math.min(1, SENS_K[sensIdx] * dt);
      const cap = KEY_SPEED[sensIdx] * 1.2 * dt * (0.1 + 0.9 * Math.min(1, chaseT / 0.35));
      padX += mv > cap ? cap : (mv < -cap ? -cap : mv);
    }
    if (targetX === null) chaseT = 0;
    const half = padW / 2;
    padX = clamp(padX, FRAME + half, FW - FRAME - half);
  }

function update(dt) {
    if (state === 'title') {
      updateTitle(dt);
      return;
    }
    if (state === 'paused') return;
    if (stopT > 0) {
      stopT -= dt;
      return;
    }
    if (slowmoT > 0) {
      slowmoT -= dt;
      dt *= 0.4;
    }
    if (introT < 3) introT += dt;
    if (shake > 0) shake -= dt;
    updatePaddle(dt);
    updateParts(dt);
    if (state === 'ready') {
      const b = balls[0];
      b.x = padX;
      b.y = padY - BALL_R - 1;
    } else if (state === 'play') {
      if (slowT > 0) slowT -= dt;
      playTime += dt;
      if (feverT > 0) feverT -= dt;
      if (toastT > 0) toastT -= dt;
      if (fireT > 0) fireT -= dt;
      if (windT > 0) {
        windT -= dt;
      } else if (level >= 3) {
        windCd -= dt;
        if (windCd <= 0) {
          windT = 5;
          windDir = Math.random() < 0.5 ? -1 : 1;
          windCd = 20 + Math.random() * 10;
          toastText = windDir < 0 ? '선풍기 바람, 왼쪽!' : '선풍기 바람, 오른쪽!';
          toastT = 1.4;
          beep(140, 0.5, 'sawtooth', 0.04, 220);
        }
      }
      if (wideT > 0) wideT -= dt;
      updateBalls(dt);
      if (state === 'play') {
        updateItems(dt);
        updateAI(dt);
        updateMagnet(dt);
        if (barrierT > 0) barrierT -= dt;
        updateWall(dt);
        updateBoss(dt);
        updateTurrets(dt);
        updateBullets(dt);
      }
    } else if (state === 'clear') {
      clearT -= dt;
      if (clearT <= 0) {
        let n = 0;
        while (n < 3) {
          const c = Math.floor(Math.random() * 6);
          let dup = false;
          for (let k = 0; k < n; k++) if (pickIdx[k] === c) dup = true;
          if (!dup) pickIdx[n++] = c;
        }
        pickT = 0;
        if (VS) {
          vsNextWave();
          return;
        }
        state = 'pick';
      }
    } else if (state === 'pick') {
      pickT += dt;
    } else if (state === 'over') {
      overT += dt;
      const v = Math.floor(score * Math.min(1, overT / 1.2));
      if (v !== shownScore) {
        shownScore = v;
        shownText = String(v);
      }
    }
  }

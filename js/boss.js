'use strict';
function spawnPop(x, y, s, c) {
    for (let i = 0; i < MAX_POPS; i++) {
      const p = pops[i];
      if (p.a) continue;
      p.a = true;
      p.x = x;
      p.y = y;
      p.t = 0;
      p.s = s;
      p.c = c;
      return;
    }
  }

function spawnRing(x, y) {
    for (let i = 0; i < 4; i++) {
      const r = rings[i];
      if (r.a) continue;
      r.a = true;
      r.x = x;
      r.y = y;
      r.t = 0;
      return;
    }
  }

function updateTurrets(dt) {
    if (mode !== 2 || boss.a) return;
    turretCd -= dt;
    if (turretCd > 0) return;
    turretCd = Math.max(1.1, 3.2 - 0.15 * level);
    for (let n = 0; n < 12; n++) {
      const c = Math.floor(Math.random() * COLS);
      let low = -1;
      for (let r = rows - 1; r >= 0; r--) {
        if (bHp[r * COLS + c] !== 0) {
          low = r;
          break;
        }
      }
      if (low < 0) continue;
      for (let i = 0; i < BULLET_MAX; i++) {
        const b = bullets[i];
        if (b.a) continue;
        b.a = true;
        b.x = gx0 + c * bw + bw / 2;
        b.y = gy0 + (low + 1) * bh;
        b.vx = 0;
        b.vy = 230;
        beep(200, 0.12, 'sawtooth', 0.04, 100);
        return;
      }
      return;
    }
  }

function fireBullet(x, y, vx, vy) {
    for (let i = 0; i < BULLET_MAX; i++) {
      const b = bullets[i];
      if (b.a) continue;
      b.a = true;
      b.x = x;
      b.y = y;
      b.vx = vx;
      b.vy = vy;
      return;
    }
  }

function bossAttack() {
    const rage = 1 - boss.hp / boss.max;
    let n = 2;
    if (rage > 0.25 || (mode === 1 && level >= 2)) n = 3;
    if (rage > 0.45 || (mode === 1 && level >= 3)) n = 4;
    if (rage > 0.65 || (mode === 1 && level >= 4)) n = 5;
    if (bossKind > 0 && n < 3) n = 3;
    let k = Math.floor(Math.random() * n);
    const sg = BOSS_SIG[bossKind];
    if (sg >= 0 && sg < n && Math.random() < 0.45) k = sg;
    const by = boss.y + boss.h;
    if (k === 0) {
      fireBullet(boss.x, by, clamp((padX - boss.x) * 0.35, -70, 70), 240);
      if (rage > 0.5) {
        fireBullet(boss.x - 40, by, clamp((padX - boss.x) * 0.35, -70, 70) - 40, 240);
        fireBullet(boss.x + 40, by, clamp((padX - boss.x) * 0.35, -70, 70) + 40, 240);
      }
      beep(180, 0.15, 'sawtooth', 0.05, 90);
    } else if (k === 1) {
      const cnt = rage > 0.5 ? 5 : 3;
      for (let i = 0; i < cnt; i++) {
        const a = (i - (cnt - 1) / 2) * 0.3;
        fireBullet(boss.x, by, Math.sin(a) * 250, Math.cos(a) * 250);
      }
      beep(150, 0.2, 'sawtooth', 0.05, 80);
    } else if (k === 2) {
      for (let i = 0; i < 6; i++) {
        fireBullet(FRAME + 20 + Math.random() * (FW - FRAME * 2 - 40), FRAME + 12 - i * 34, 0, 270);
      }
      beep(220, 0.2, 'square', 0.04, 120);
    } else if (k === 3) {
      beamT = 1.35;
      beamX = padX;
      beamHit = false;
      boss.cd += 0.9;
      beep(500, 0.4, 'sawtooth', 0.05, 200);
    } else {
      for (let i = 0; i < 11; i++) {
        const a = (i - 5) * 0.24;
        fireBullet(boss.x, by, Math.sin(a) * 210, Math.cos(a) * 210);
      }
      boss.cd += 0.5;
      beep(120, 0.3, 'sawtooth', 0.06, 60);
    }
    if (Math.random() < 0.5) spawnItem(FRAME + 30 + Math.random() * (FW - FRAME * 2 - 60), by);
  }

function updateBullets(dt) {
    for (let i = 0; i < BULLET_MAX; i++) {
      const b = bullets[i];
      if (!b.a) continue;
      b.y += b.vy * dt;
      b.x += b.vx * dt;
      if (b.y > FH + 10) {
        b.a = false;
      } else if (b.y + 8 >= padY && b.y - 8 <= padY + PADDLE_H && Math.abs(b.x - padX) <= padW / 2 + 6) {
        b.a = false;
        stunT = 0.9;
        vib(60);
        beep(120, 0.25, 'sawtooth', 0.08, 50);
      }
    }
  }

function updateBoss(dt) {
    if (!boss.a) return;
    const sp = (80 + 90 * (1 - boss.hp / boss.max)) * BOSS_SPD[bossKind];
    boss.vx = (boss.vx < 0 ? -sp : sp);
    boss.x += boss.vx * dt;
    const lo = FRAME + 8 + boss.w / 2;
    const hi = FW - FRAME - 8 - boss.w / 2;
    if (boss.x < lo) {
      boss.x = lo;
      boss.vx = Math.abs(boss.vx);
    } else if (boss.x > hi) {
      boss.x = hi;
      boss.vx = -Math.abs(boss.vx);
    }
    boss.y = gy0 + bh * 2 + 5;
    if (boss.inv > 0) boss.inv -= dt;
    if (boss.flash > 0) boss.flash -= dt;
    boss.cd -= dt;
    if (boss.cd <= 0) {
      boss.cd = (1.4 + 1.6 * boss.hp / boss.max) * (mode === 1 ? Math.max(0.45, 1 - 0.08 * (level - 1)) : 1);
      bossAttack();
    }
    if (beamT > 0) {
      beamT -= dt;
      if (beamT > 0.6) beamX = padX;
      if (beamT <= 0.35 && beamT > 0 && !beamHit && stunT <= 0 && Math.abs(padX - beamX) < padW / 2 + 16) {
        beamHit = true;
        stunT = 0.9;
        vib(60);
        beep(120, 0.25, 'sawtooth', 0.08, 50);
      }
      if (beamT < 0) beamT = 0;
    }
  }

function bossCollide(b) {
    if (!boss.a) return;
    const bl = boss.x - boss.w / 2;
    const cx = clamp(b.x, bl, bl + boss.w);
    const cy = clamp(b.y, boss.y, boss.y + boss.h);
    const dx = b.x - cx;
    const dy = b.y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 >= BALL_R * BALL_R) return;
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
      b.vy = -b.vy;
    }
    if (boss.inv > 0) return;
    boss.inv = 0.1;
    boss.flash = 0.12;
    damageBoss(fireT > 0 ? 2 : 1);
  }

function damageBoss(n) {
    boss.hp -= n;
    skillG = Math.min(100, skillG + 1.5);
    if (Math.random() < 0.06) spawnItem(boss.x, boss.y + boss.h);
    addScore(20 * combo);
    beep(260, 0.08, 'square', 0.06);
    if (boss.hp > 0) return;
    boss.a = false;
    stopT = 0.22;
    slowmoT = 0.9;
    addScore(1000);
    shake = shakeOn ? 0.5 : 0;
    vib(120);
    spawnRing(boss.x, boss.y + boss.h / 2);
    for (let k = 0; k < 4; k++) spawnParts(boss.x + (k - 1.5) * 40, boss.y + boss.h / 2, k);
    for (let k = 0; k < BULLET_MAX; k++) bullets[k].a = false;
    beamT = 0;
    for (let i = 0; i < MAX_BRICKS; i++) {
      if (bHp[i] === 0) continue;
      if (i % 3 === 0) spawnParts(gx0 + (i % COLS) * bw + bw / 2, gy0 + Math.floor(i / COLS) * bh + bh / 2, bType[i]);
      bHp[i] = 0;
    }
    remaining = 0;
    beep(80, 0.6, 'sawtooth', 0.1, 30);
    checkClear();
  }

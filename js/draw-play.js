'use strict';
function drawBricks() {
    const intro = introT < 1.6;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        const hp = bHp[i];
        if (hp === 0) continue;
        const x = gx0 + c * bw;
        let y = gy0 + r * bh;
        if (intro) {
          const t = clamp((introT - (r * 0.06 + c * 0.015)) / 0.3, 0, 1);
          if (t <= 0) continue;
          const e = 1 - (1 - t) * (1 - t);
          ctx.globalAlpha = e;
          y -= (1 - e) * 36;
        }
        const type = bType[i];
        const st = type === 6 ? (hp === 2 ? 0 : 1) : (type === 9 ? 3 - hp : 0);
        ctx.drawImage(brickSpr[type * 3 + st], x, y, bw, bh);
        if (!intro) {
          const dd = (c + r * 0.6) / 14 - (((gt * 0.5) % 2.4) - 0.5);
          if (dd > -0.08 && dd < 0.08) {
            ctx.globalAlpha = 0.3 * (1 - Math.abs(dd) / 0.08);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(x + 1, y + 1, bw - 2, bh - 3);
            ctx.globalAlpha = 1;
          }
        }
        if (bFlash[i] > 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.fillRect(x + 1, y + 1, bw - 2, bh - 3);
          bFlash[i]--;
        }
        if (intro) ctx.globalAlpha = 1;
      }
    }
  }

function drawPaddle() {
    const x = padX - padW / 2;
    const blink = stunT > 0 && (((stunT * 14) | 0) & 1) === 1;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = blink ? 0.1 : 0.4;
    ctx.drawImage(wideT > 0 ? glowGreen : glowCyan, padX - padW * 0.75, padY - 10, padW * 1.5, 38);
    if (padFlash > 0) {
      ctx.globalAlpha = Math.min(1, padFlash * 4.5);
      ctx.drawImage(glowWhite, padX - padW * 0.6, padY - 14, padW * 1.2, 46);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = blink ? 0.35 : 1;
    ctx.drawImage(capL, x, padY, 18, PADDLE_H);
    ctx.drawImage(padMid, x + 18, padY, padW - 36, PADDLE_H);
    ctx.drawImage(capR, x + padW - 18, padY, 18, PADDLE_H);
    ctx.globalAlpha = 1;
    if (aiT > 0 && (aiT > 2 || ((aiT * 8) | 0) % 2 === 0)) {
      if (aiSpr) {
        ctx.drawImage(aiSpr, aiX - AI_W / 2, padY + 20, AI_W, 18);
        return;
      }
      rr(ctx, aiX - AI_W / 2, padY + 24, AI_W, 10, 5);
      ctx.fillStyle = '#00c88a';
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(aiX - AI_W / 2 + 6, padY + 26, AI_W - 12, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(aiX - 12, padY + 28, 4, 4);
      ctx.fillRect(aiX + 8, padY + 28, 4, 4);
    }
  }

function drawBalls() {
    const gl = fireT > 0 ? glowOrange : glowCyan;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < MAX_BALLS; i++) {
      const b = balls[i];
      if (!b.a) continue;
      for (let k = 4; k >= 1; k--) {
        ctx.globalAlpha = 0.04 * (5 - k);
        ctx.drawImage(gl, b.x - b.vx * 0.011 * k - 9, b.y - b.vy * 0.011 * k - 9, 18, 18);
      }
      ctx.globalAlpha = 0.28;
      ctx.drawImage(gl, b.x - 13, b.y - 13, 26, 26);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    for (let i = 0; i < MAX_BALLS; i++) {
      const b = balls[i];
      if (!b.a) continue;
      ctx.drawImage(fireT > 0 ? ballFireSpr : ballSpr, b.x - ballSw / 2, b.y - ballSw / 2, ballSw, ballSw);
    }
  }

function drawItems() {
    for (let i = 0; i < MAX_ITEMS; i++) {
      const it = items[i];
      if (!it.a) continue;
      const bob = Math.sin(gt * 8 + i) * 1.5;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.35;
      ctx.drawImage(glowWhite, it.x - 30, it.y - 24 + bob, 60, 48);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(itemSpr[it.t], it.x - 19, it.y - 11 + bob, 38, 22);
    }
  }

function drawParts() {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < MAX_PARTS; i++) {
      const p = parts[i];
      if (!p.a) continue;
      const a = p.life / 0.6;
      ctx.globalAlpha = a;
      ctx.fillStyle = PAL[p.c][i & 1];
      const ps = 2 + (i & 3) * a;
      ctx.fillRect(p.x - ps, p.y - ps, ps * 2, ps * 2);
      ctx.globalAlpha = a * 0.4;
      ctx.drawImage(glowWhite, p.x - 9, p.y - 9, 18, 18);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = F_POP;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < MAX_POPS; i++) {
      const p = pops[i];
      if (!p.a) continue;
      ctx.globalAlpha = 1 - p.t / 0.7;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillText(p.s, p.x + 1, p.y + 1);
      ctx.fillStyle = p.c >= 3 ? '#ffd84a' : '#ffffff';
      ctx.fillText(p.s, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

function drawRings() {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ffb050';
    for (let i = 0; i < 4; i++) {
      const r = rings[i];
      if (!r.a) continue;
      ctx.globalAlpha = 1 - r.t;
      ctx.lineWidth = 6 * (1 - r.t) + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 12 + r.t * 80, 0, TWO_PI);
      ctx.stroke();
      ctx.globalAlpha = (1 - r.t) * 0.6;
      ctx.drawImage(glowOrange, r.x - 40, r.y - 40, 80, 80);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

function drawBoss() {
    if (!boss.a) return;
    const x = boss.x - boss.w / 2;
    ctx.drawImage(bossSprs[bossKind], x, boss.y, boss.w, boss.h);
    if (boss.flash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.6;
      ctx.drawImage(bossSprs[bossKind], x, boss.y, boss.w, boss.h);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    const wid = 220;
    const bx = FW / 2 - wid / 2;
    const by = FRAME + 44;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(bx - 2, by - 2, wid + 4, 10);
    ctx.fillStyle = boss.hp / boss.max > 0.3 ? '#ff5a5a' : '#ffd84a';
    ctx.fillRect(bx, by, wid * Math.max(0, boss.hp) / boss.max, 6);
  }

function drawBullets() {
    if (beamT > 0) {
      const y0 = boss.y + boss.h;
      ctx.globalCompositeOperation = 'lighter';
      if (beamT > 0.35) {
        ctx.globalAlpha = 0.18 + 0.2 * Math.abs(Math.sin(gt * 28));
        ctx.fillStyle = '#ff2a4a';
        ctx.fillRect(beamX - 10, y0, 20, FH - y0);
      } else {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = '#ff2a4a';
        ctx.fillRect(beamX - 22, y0, 44, FH - y0);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(beamX - 8, y0, 16, FH - y0);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    for (let i = 0; i < BULLET_MAX; i++) {
      const b = bullets[i];
      if (!b.a) continue;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.55 + 0.3 * Math.sin(gt * 18 + i);
      ctx.drawImage(glowRed, b.x - 20, b.y - 20, 40, 40);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(gt * 6 + i);
      ctx.drawImage(bulletSpr, -13, -13, 26, 26);
      ctx.restore();
    }
  }

const fxCanvas = document.createElement('canvas');
const fxCtx = fxCanvas.getContext('2d');
let fxTick = 0;
let fxTheme = '';
function paintBgGlow(w, th) {
    const g = fxCtx;
    const h = FH - FRAME;
    fxTheme = th;
    fxCanvas.width = Math.round(w / 4);
    fxCanvas.height = Math.round(h / 4);
    g.setTransform(fxCanvas.width / w, 0, 0, fxCanvas.height / h, 0, 0);
    g.globalCompositeOperation = 'lighter';
    const tg = g.createLinearGradient(0, 0, 0, h);
    tg.addColorStop(0, th);
    tg.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.17;
    g.fillStyle = tg;
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.12;
    for (let i = 0; i < 3; i++) {
      const cx = FW * (0.2 + 0.3 * i) + Math.sin(gt * 0.2 + i * 2) * 60 - FRAME;
      const cy = FH * (0.3 + 0.2 * ((i + 1) % 3)) + Math.cos(gt * 0.17 + i) * 40 - FRAME;
      const rg = g.createRadialGradient(cx, cy, 0, cx, cy, 190);
      rg.addColorStop(0, th);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg;
      g.fillRect(cx - 190, cy - 190, 380, 380);
    }
  }

function drawBgFx() {
    ctx.globalCompositeOperation = 'lighter';
    const w = FW - FRAME * 2;
    const th = THEME[mode === 1 ? 2 : (level - 1) % 6];
    if (++fxTick % 4 === 0 || fxTheme !== th || fxCanvas.width !== Math.round(w / 4) || fxCanvas.height !== Math.round((FH - FRAME) / 4)) paintBgGlow(w, th);
    ctx.drawImage(fxCanvas, FRAME, FRAME, w, FH - FRAME);
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const y = ((s.fy * FH - gt * s.sp) % FH + FH) % FH;
      if (y < FRAME + 6) continue;
      const x = FRAME + s.fx * w + Math.sin(gt * 0.6 + s.ph) * 10;
      ctx.globalAlpha = 0.1 + 0.1 * Math.sin(gt * 2 + s.ph);
      ctx.drawImage(glowWhite, x - s.sz, y - s.sz, s.sz * 2, s.sz * 2);
    }
    if (mode === 2 && state === 'play') {
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = stepCd < 2 ? '#ff5a3a' : '#ffb020';
      ctx.fillRect(FRAME, FRAME, (FW - FRAME * 2) * Math.max(0, 1 - stepCd / stepMax), 3);
    }
    if (feverT > 0 && state === 'play') {
      ctx.globalAlpha = 0.07 + 0.04 * Math.sin(gt * 10);
      ctx.fillStyle = '#ffb020';
      ctx.fillRect(FRAME, FRAME, w, FH - FRAME);
    }
    if (windT > 0 && state === 'play') {
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = '#dfeaff';
      for (let i = 0; i < 14; i++) {
        const s = stars[i];
        const sx = ((s.fx * FW + gt * 340 * windDir) % FW + FW) % FW;
        const sy = FRAME + 60 + s.fy * (FH - FRAME - 140);
        if (sx > FRAME && sx < FW - FRAME - 40) ctx.fillRect(sx, sy, 40, 2);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

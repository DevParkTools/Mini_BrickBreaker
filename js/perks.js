'use strict';
function pickRect(i) {
    if (landscape) {
      const w = 220;
      const h = 250;
      return { x: FW / 2 - w * 1.5 - 24 + i * (w + 24), y: FH / 2 - h / 2 + 20, w: w, h: h };
    }
    const w = FW - FRAME * 2 - 48;
    const h = 150;
    return { x: FW / 2 - w / 2, y: FH / 2 - 250 + i * (h + 18), w: w, h: h };
  }

function choosePerk(slot) {
    const k = pickIdx[slot];
    perkLv[k]++;
    if (k === 0) refreshPad();
    else if (k === 1) setLives(Math.min(lives + 1, 9));
    beep(660, 0.18, 'triangle', 0.07, 990);
    level++;
    loadLevel();
    serve();
  }

function drawPick() {
    const a = Math.min(1, pickT / 0.3);
    ctx.globalAlpha = a * 0.78;
    ctx.fillStyle = '#020628';
    ctx.fillRect(FRAME, FRAME, FW - FRAME * 2, FH - FRAME);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = F_OVER_T;
    ctx.fillStyle = '#ffd84a';
    ctx.fillText('보상 선택', FW / 2, landscape ? 70 : FH / 2 - 300);
    for (let i = 0; i < 3; i++) {
      const r = pickRect(i);
      const k = pickIdx[i];
      const e = Math.min(1, Math.max(0, (pickT - 0.1 * i) / 0.3));
      ctx.globalAlpha = e;
      const yy = r.y + (1 - e) * 30;
      rr(ctx, r.x, yy, r.w, r.h, 16);
      ctx.fillStyle = '#0b1850';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = PERK_COLOR[k];
      ctx.stroke();
      ctx.fillStyle = PERK_COLOR[k];
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, yy + (landscape ? 62 : 48), landscape ? 30 : 24, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = F_OVER_B;
      ctx.fillText(String(i + 1), r.x + r.w / 2, yy + (landscape ? 63 : 49));
      ctx.font = F_OVER_M;
      ctx.fillText(PERK_NAME[k] + (perkLv[k] > 0 ? '  Lv.' + (perkLv[k] + 1) : ''), r.x + r.w / 2, yy + (landscape ? 125 : 92));
      ctx.font = F_OVER_L;
      ctx.fillStyle = '#c8d6ff';
      ctx.fillText(PERK_DESC[k], r.x + r.w / 2, yy + (landscape ? 165 : 122));
    }
    ctx.globalAlpha = 1;
  }

'use strict';
function toTitle() {
    if (VS) return;
    level = mode === 0 ? startLevel : 1;
    loadLevel();
    score = 0;
    scoreText = '0';
    setLives(DIFF_LIVES[diffIdx]);
    padX = FW / 2;
    targetX = null;
    serve();
    state = 'title';
  }

function overButtonAt(x, y) {
    if (y < oBtnY || y > oBtnY + 52) return 0;
    if (x >= oBtn1X && x <= oBtn1X + oBtnW) return 1;
    if (x >= oBtn2X && x <= oBtn2X + oBtnW) return 2;
    return 0;
  }

function drawOverBtn(x, y, w, h, label, primary) {
    rr(ctx, x, y + 3, w, h, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fill();
    rr(ctx, x, y, w, h, 12);
    ctx.fillStyle = primary ? '#22b04a' : '#3b5bd0';
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    rr(ctx, x + 3, y + 3, w - 6, h * 0.42, 9);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = F_OVER_B;
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  }

function drawGameOver() {
    const a = Math.min(1, overT / 0.35);
    const e = 1 - (1 - a) * (1 - a);
    const two = landscape;
    const xL = two ? oX + oW * 0.27 : FW / 2;
    const xR = two ? oX + oW * 0.73 : FW / 2;
    const colW = two ? 320 : Math.min(360, oW - 48);
    ctx.globalAlpha = a * 0.8;
    ctx.fillStyle = '#020628';
    ctx.fillRect(FRAME, FRAME, FW - FRAME * 2, FH - FRAME);
    ctx.save();
    ctx.translate(0, (1 - e) * 26);
    ctx.globalAlpha = e;
    rr(ctx, oX, oY, oW, oH, 18);
    ctx.fillStyle = '#0b1850';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#5a78d0';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    rr(ctx, oX + 4, oY + 4, oW - 8, oH * 0.28, 14);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = F_OVER_T;
    ctx.globalAlpha = e * (0.85 + 0.15 * Math.sin(overT * 5));
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillText('해 떴다', FW / 2 + 2, oY + 47);
    ctx.fillStyle = '#ff6a6a';
    ctx.fillText('해 떴다', FW / 2, oY + 44);
    ctx.globalAlpha = e;

    if (two) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(FW / 2 - 1, oY + 84, 2, 290);
    }

    ctx.font = F_OVER_M;
    ctx.fillStyle = '#bfe8c8';
    ctx.fillText('점수', xL, oY + 100);
    ctx.font = F_OVER_S;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillText(shownText, xL + 2, oY + 153);
    ctx.fillStyle = lastRank === 0 ? '#ffd84a' : '#ffffff';
    ctx.fillText(shownText, xL, oY + 150);

    if (overBadge && overT > 1) {
      const gold = lastRank === 0;
      ctx.globalAlpha = e * (gold ? 0.8 + 0.2 * Math.sin(overT * 8) : 1);
      ctx.fillStyle = gold ? '#ffcc33' : '#3b5bd0';
      rr(ctx, xL - 75, oY + 183, 150, 34, 17);
      ctx.fill();
      ctx.fillStyle = gold ? '#5a3a00' : '#ffffff';
      ctx.font = F_OVER_L;
      ctx.fillText(overBadge, xL, oY + 201);
      ctx.globalAlpha = e;
    }

    ctx.font = F_OVER_L;
    const sStep = two ? 34 : 32;
    for (let i = 0; i < 4; i++) {
      const y = oY + 250 + i * sStep;
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(xL - colW / 2, y - 14, colW, 28);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#c8d6ff';
      ctx.fillText(OVER_LABELS[i], xL - colW / 2 + 12, y + 1);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(overVals[i], xL + colW / 2 - 12, y + 1);
    }

    ctx.textAlign = 'center';
    ctx.font = F_OVER_M;
    ctx.fillStyle = '#bfe8c8';
    ctx.fillText('- 랭킹 -', xR, two ? oY + 100 : oY + 392);
    ctx.font = F_OVER_L;
    const rY = two ? oY + 142 : oY + 426;
    const rStep = two ? 40 : 28;
    if (rankLines.length === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText('기록 없음', xR, rY);
    }
    for (let i = 0; i < rankLines.length; i++) {
      const y = rY + i * rStep;
      const mine = i === lastRank;
      ctx.fillStyle = mine ? 'rgba(255,216,74,0.25)' : 'rgba(255,255,255,0.07)';
      ctx.fillRect(xR - colW / 2, y - rStep * 0.42, colW, rStep * 0.84);
      ctx.fillStyle = mine ? '#ffd84a' : '#ffffff';
      ctx.fillText(rankLines[i], xR, y + 1);
    }

    ctx.globalAlpha = e * Math.min(1, Math.max(0, (overT - 0.3) / 0.3));
    drawOverBtn(oBtn1X, oBtnY, oBtnW, 52, '다시 하기', true);
    drawOverBtn(oBtn2X, oBtnY, oBtnW, 52, '타이틀로', false);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

function drawHeart(cx, cy, s) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.9);
    ctx.bezierCurveTo(cx - s * 1.6, cy - s * 0.2, cx - s * 0.7, cy - s * 1.2, cx, cy - s * 0.4);
    ctx.bezierCurveTo(cx + s * 0.7, cy - s * 1.2, cx + s * 1.6, cy - s * 0.2, cx, cy + s * 0.9);
    ctx.fill();
  }

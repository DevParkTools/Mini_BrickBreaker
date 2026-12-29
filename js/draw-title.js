'use strict';
function drawTitle() {
    const vg = ctx.createRadialGradient(FW / 2, FH * 0.4, FH * 0.1, FW / 2, FH * 0.4, FH * 0.95);
    vg.addColorStop(0, 'rgba(16,50,36,0.35)');
    vg.addColorStop(1, 'rgba(4,20,14,0.7)');
    ctx.fillStyle = vg;
    ctx.fillRect(FRAME, FRAME, FW - FRAME * 2, FH - FRAME);
    for (let i = 0; i < 3; i++) {
      const b = tb[i];
      ctx.fillStyle = '#18b8e8';
      for (let k = 4; k >= 1; k--) {
        ctx.globalAlpha = 0.1 * (5 - k);
        ctx.beginPath();
        ctx.arc(b.x - b.vx * 0.02 * k, b.y - b.vy * 0.02 * k, BALL_R - k + 1, 0, TWO_PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, BALL_R, 0, TWO_PI);
      ctx.fill();
    }

    const ty = titleBaseY();
    ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(FW / 2, ty, 0, FW / 2, ty, 280);
    lg.addColorStop(0, 'rgba(90,150,255,0.35)');
    lg.addColorStop(1, 'rgba(90,150,255,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(FW / 2 - 280, ty - 280, 560, 560);
    for (let i = 0; i < 14; i++) {
      const a = titleT * (0.25 + (i % 5) * 0.06) + i * 1.7;
      const sx = FW / 2 + Math.cos(a) * (170 + (i % 4) * 46);
      const sy2 = ty + 20 + Math.sin(a * 1.3) * (46 + (i % 3) * 20);
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(titleT * 3 + i);
      ctx.drawImage(glowWhite, sx - 7, sy2 - 7, 14, 14);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lw = landscape ? 312 : 420;
    const lh = lw * 0.42;
    const en = Math.min(1, titleT / 0.5);
    const ez = en - 1;
    const ease = 1 + 2.70158 * ez * ez * ez + 1.70158 * ez * ez;
    if (IMG.logo) ctx.drawImage(IMG.logo, FW / 2 - lw / 2, ty + 42 - lh - (1 - ease) * 150, lw, lh);
    if (IMG.hero) {
      const hw = landscape ? 270 : 330;
      const hh = hw * 520 / 640;
      const wob = Math.sin(titleT * 9) * 2;
      if (landscape) ctx.drawImage(IMG.hero, FRAME + 8, FH - hh - 20 + wob, hw, hh);
      else if (FH - ty - 340 > hh + 150) ctx.drawImage(IMG.hero, FW / 2 - hw / 2, ty + 350 + wob, hw, hh);
    }

    ctx.font = 'bold 16px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillText(SUB_TEXT, FW / 2 + 1, ty + 55);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(SUB_TEXT, FW / 2, ty + 54);

    const pw = Math.min(FW - FRAME * 2 - 24, 420);
    const pTop = ty + 78;
    rr(ctx, FW / 2 - pw / 2, pTop, pw, 214 + Math.max(1, rankLines.length) * 22, 18);
    ctx.fillStyle = 'rgba(10,36,26,0.78)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.stroke();
    const sy = ty + 100;
    ctx.fillStyle = '#ffd84a';
    if (mode === 0) {
      ctx.font = 'bold 22px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      ctx.fillText(stageText, FW / 2, sy);
    } else {
      ctx.font = 'bold 18px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      ctx.fillText(MODE_DESC[mode], FW / 2, sy);
    }
    if (mode === 0 && unlocked > 1) {
      ctx.beginPath();
      ctx.moveTo(FW / 2 - 146, sy);
      ctx.lineTo(FW / 2 - 118, sy - 16);
      ctx.lineTo(FW / 2 - 118, sy + 16);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(FW / 2 + 146, sy);
      ctx.lineTo(FW / 2 + 118, sy - 16);
      ctx.lineTo(FW / 2 + 118, sy + 16);
      ctx.closePath();
      ctx.fill();
    }

    const sb = startBtnRect();
    const pulse = 1 + 0.03 * Math.sin(titleT * 5);
    ctx.save();
    ctx.translate(sb.x + sb.w / 2, sb.y + sb.h / 2);
    ctx.scale(pulse, pulse);
    rr(ctx, -sb.w / 2, -sb.h / 2 + 4, sb.w, sb.h, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
    rr(ctx, -sb.w / 2, -sb.h / 2, sb.w, sb.h, 14);
    ctx.fillStyle = '#22b04a';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#bff5cb';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, -sb.w / 2 + 4, -sb.h / 2 + 4, sb.w - 8, sb.h * 0.4, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.fillText('숙제 시작', 0, 2);
    const shp = (titleT * 0.8) % 2.2;
    if (shp < 0.6) {
      ctx.save();
      rr(ctx, -sb.w / 2, -sb.h / 2, sb.w, sb.h, 14);
      ctx.clip();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-sb.w / 2 + (shp / 0.6) * (sb.w + 60) - 30, -sb.h / 2, 26, sb.h);
      ctx.restore();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.font = 'bold 15px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    for (let i = 0; i < 3; i++) {
      const m = modeChipRect(i);
      rr(ctx, m.x, m.y, m.w, m.h, 17);
      ctx.fillStyle = i === mode ? '#ffd84a' : 'rgba(255,255,255,0.12)';
      ctx.fill();
      ctx.fillStyle = i === mode ? '#3a2a00' : '#c8d6ff';
      ctx.fillText(MODE_NAME[i], m.x + m.w / 2, m.y + m.h / 2 + 1);
    }
    if (!coarseQuery.matches) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = 'bold 14px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      ctx.fillText(HINT_TEXT, FW / 2, FH - 24);
    }

    ctx.fillStyle = '#bfe8c8';
    ctx.font = 'bold 17px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.fillText('- 랭킹 -', FW / 2, ty + 262);
    if (rankLines.length === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText('기록 없음', FW / 2, ty + 286);
      return;
    }
    for (let i = 0; i < rankLines.length; i++) {
      ctx.fillStyle = i === 0 ? '#ffd84a' : (i === 1 ? '#dfe6f5' : (i === 2 ? '#e8a878' : '#ffffff'));
      ctx.fillText(rankLines[i], FW / 2, ty + 286 + i * 22);
    }
  }

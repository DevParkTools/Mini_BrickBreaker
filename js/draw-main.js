'use strict';
function drawOverlay(title, line1, line2, showRank) {
    const y0 = FH * 0.34;
    ctx.fillStyle = 'rgba(6,28,20,0.78)';
    ctx.fillRect(FRAME, FRAME, FW - FRAME * 2, FH - FRAME);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd84a';
    ctx.font = 'bold 54px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.fillText(title, FW / 2, y0);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.fillText(line1, FW / 2, y0 + 62);
    if (line2) {
      ctx.fillStyle = '#6fe8ff';
      ctx.font = 'bold 20px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      ctx.fillText(line2, FW / 2, y0 + 96);
    }
    if (!showRank) return;
    ctx.fillStyle = '#bfe8c8';
    ctx.font = 'bold 18px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.fillText('- 랭킹 -', FW / 2, y0 + 134);
    if (rankLines.length === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText('기록 없음', FW / 2, y0 + 162);
      return;
    }
    for (let i = 0; i < rankLines.length; i++) {
      ctx.fillStyle = (i === lastRank && state === 'over') ? '#ffd84a' : '#ffffff';
      ctx.fillText(rankLines[i], FW / 2, y0 + 162 + i * 24);
    }
  }

function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (offX > 0 || offY > 0 || shake > 0) {
      ctx.fillStyle = '#5b3517';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    const k = dpr * scale;
    const sk = shake > 0 ? (Math.random() - 0.5) * 3.5 * dpr : 0;
    ctx.setTransform(k, 0, 0, k, offX * dpr + sk, offY * dpr + sk);
    ctx.drawImage(bgCanvas, 0, 0, FW, FH);
    drawBgFx();
    Look.back();
    drawBricks();
    drawBoss();
    drawBullets();
    drawItems();
    drawRings();
    drawParts();
    Look.trails();
    drawBalls();
    drawPaddle();
    drawMagBtn();
    drawSkill();
    if (barrierT > 0 && (barrierT > 2 || ((barrierT * 8) | 0) % 2 === 0)) {
      ctx.fillStyle = 'rgba(24,200,216,0.25)';
      ctx.fillRect(FRAME, padY + 38, FW - FRAME * 2, 6);
      ctx.fillStyle = 'rgba(24,200,216,0.9)';
      ctx.fillRect(FRAME, padY + 34, FW - FRAME * 2, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(FRAME, padY + 30, (FW - FRAME * 2) * Math.min(1, barrierT / 10), 3);
    }
    if (brickDanger) {
      ctx.fillStyle = 'rgba(255,70,70,0.55)';
      ctx.fillRect(FRAME, padY - 30, FW - FRAME * 2, 2);
    }
    Look.post();
    drawHud();
    drawButtons();
    if (toastT > 0 && state === 'play') {
      ctx.globalAlpha = Math.min(1, toastT * 2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      ctx.fillText(toastText, FW / 2, padY - 120);
      ctx.globalAlpha = 1;
    }

    if (state === 'title') {
      drawTitle();
    } else if (state === 'over') {
      drawGameOver();
    } else if (state === 'paused') {
      drawOverlay('일시정지', '화면을 눌러 계속', null);
    } else if (state === 'pick') {
      drawPick();
    } else if (state === 'clear') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffd84a';
      ctx.font = 'bold 42px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      ctx.fillText('하루치 끝!', FW / 2, padY - 110);
    } else if (state === 'ready') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffe85a';
      ctx.font = 'bold 28px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      ctx.fillText(levelText, FW / 2, padY - 90);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = 'bold 18px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      ctx.fillText(coarseQuery.matches ? '연필을 옮기고 손을 떼면 시작' : '클릭 또는 스페이스로 시작', FW / 2, padY - 58);
      if (coarseQuery.matches) {
        ctx.font = 'bold 15px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
        ctx.fillText(moveIdx ? '아무 데나 밀면 연필이 따라 움직임' : '누른 곳으로 연필이 이동', FW / 2, padY - 34);
      }
    }
  }

function frame(ts) {
    if (needResize) {
      needResize = false;
      resize();
    }
    const dt = Math.min((ts - last) / 1000, 0.033);
    last = ts;
    gt += dt;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

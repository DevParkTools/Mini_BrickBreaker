'use strict';
function hudX(i) {
    if (VS) return i === 1 ? FRAME + 30 : -99;
    return FW / 2 + i * HUD_GAP;
  }

function drawHud() {
    const hy = FRAME + 20;
    ctx.font = 'bold 22px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6fe8ff';
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    if (!VS) ctx.fillText(scoreText, FRAME + 15, hy + 1);
    ctx.fillStyle = '#6fe8ff';
    if (!VS) ctx.fillText(scoreText, FRAME + 14, hy);
    ctx.textAlign = 'right';
    ctx.fillText(livesText, FW - FRAME - 40, hy);
    ctx.fillStyle = '#ff4b6e';
    drawHeart(FW - FRAME - 22, hy, 8);

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let i = -1; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(hudX(i), hy + 4, 23, 0, TWO_PI);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(hudX(1) - 8, hy - 6, 5, 20);
    ctx.fillRect(hudX(1) + 3, hy - 6, 5, 20);
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = soundOn ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.25)';
    ctx.fillText('♪', hudX(0), hy + 4);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(hudX(-1), hy + 4, 6.4, 0, TWO_PI);
    ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      ctx.fillRect(hudX(-1) + Math.cos(a) * 11 - 2.4, hy + 4 + Math.sin(a) * 11 - 2.4, 4.8, 4.8);
    }
    if (combo >= 2 && state === 'play') {
      ctx.fillStyle = '#ffd84a';
      ctx.font = 'bold 16px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(comboText, FRAME + 14, hy + (VS ? 40 : 24));
      if (feverT > 0) {
        ctx.fillStyle = '#ff9a2a';
        ctx.fillText('집중 x2', FRAME + 14, hy + (VS ? 60 : 44));
      }
    }
  }

function drawButtons() {
    if (!showButtons) return;
    const by = FH - 46;
    ctx.fillStyle = btnL > 0 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.26)';
    ctx.beginPath();
    ctx.moveTo(34, by);
    ctx.lineTo(80, by - 28);
    ctx.lineTo(80, by + 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = btnR > 0 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.26)';
    ctx.beginPath();
    ctx.moveTo(FW - 34, by);
    ctx.lineTo(FW - 80, by - 28);
    ctx.lineTo(FW - 80, by + 28);
    ctx.closePath();
    ctx.fill();
  }


function startBtnRect() {
    return { x: FW / 2 - 130, y: titleBaseY() + 172, w: 260, h: 56 };
  }

function modeChipRect(i) {
    const w = 118;
    const g = 8;
    return { x: FW / 2 - (w * 3 + g * 2) / 2 + i * (w + g), y: titleBaseY() + 124, w: w, h: 34 };
  }

function titleBaseY() {
    return landscape ? 96 : FH * 0.2;
  }

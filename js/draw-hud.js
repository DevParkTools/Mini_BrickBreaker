'use strict';
function drawHud() {
    const hy = FRAME + 20;
    ctx.font = 'bold 22px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6fe8ff';
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillText(scoreText, FRAME + 15, hy + 1);
    ctx.fillStyle = '#6fe8ff';
    ctx.fillText(scoreText, FRAME + 14, hy);
    ctx.textAlign = 'right';
    ctx.fillText(livesText, FW - FRAME - 40, hy);
    ctx.fillStyle = '#ff4b6e';
    drawHeart(FW - FRAME - 22, hy, 8);

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(FW / 2 + 49, hy - 8, 4, 16);
    ctx.fillRect(FW / 2 + 57, hy - 8, 4, 16);
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = soundOn ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.25)';
    ctx.fillText('♪', FW / 2, hy);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(FW / 2 - 56, hy, 5, 0, TWO_PI);
    ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      ctx.fillRect(FW / 2 - 56 + Math.cos(a) * 9 - 2, hy + Math.sin(a) * 9 - 2, 4, 4);
    }
    if (combo >= 2 && state === 'play') {
      ctx.fillStyle = '#ffd84a';
      ctx.font = 'bold 16px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(comboText, FRAME + 14, hy + 24);
      if (feverT > 0) {
        ctx.fillStyle = '#ff9a2a';
        ctx.fillText('집중 x2', FRAME + 14, hy + 44);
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

function drawSettings() {
    ctx.fillStyle = 'rgba(6,28,20,0.92)';
    ctx.fillRect(FRAME, FRAME, FW - FRAME * 2, FH - FRAME);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd84a';
    ctx.font = 'bold 28px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.fillText('설정', FW / 2, FRAME + 30);
    ctx.font = landscape ? 'bold 17px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif' : 'bold 20px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    for (let i = 0; i < SET_COUNT; i++) {
      const y = sY1 + i * sRowH;
      ctx.fillStyle = i === setSel ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.07)';
      ctx.fillRect(sX0, y + 2, sPW, sRowH - 4);
      ctx.fillStyle = '#ffffff';
      if (i === SET_COUNT - 1) {
        ctx.textAlign = 'center';
        ctx.fillText(SET_LABELS[i], FW / 2, y + sRowH / 2);
      } else {
        ctx.textAlign = 'left';
        ctx.fillText(SET_LABELS[i], sX0 + 14, y + sRowH / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffd84a';
        ctx.fillText(settingValue(i), sX0 + sPW - 14, y + sRowH / 2);
      }
    }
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

'use strict';
function useSkill() {
    if (skillG < 100 || state !== 'play') return;
    skillG = 0;
    skillT = 0.45;
    skillX = padX;
    shake = shakeOn ? 0.3 : 0;
    vib(50);
    beep(300, 0.4, 'sawtooth', 0.07, 1200);
    for (let k = -1; k <= 1; k++) {
      const lx = clamp(skillX + k * 64, FRAME + 8, FW - FRAME - 8);
      const c = Math.floor((lx - gx0) / bw);
      if (c >= 0 && c < COLS) {
        for (let r = 0; r < rows; r++) {
          const i = r * COLS + c;
          const h = bHp[i];
          if (h === 0 || h === 255) continue;
          if (h > 1) {
            bHp[i] = h - 1;
            bFlash[i] = 5;
          } else {
            destroyBrick(i);
          }
        }
      }
      if (boss.a && Math.abs(lx - boss.x) < boss.w / 2 + 6) damageBoss(2);
    }
    checkClear();
  }

function drawSkill() {
    if (skillT > 0) {
      ctx.globalCompositeOperation = 'lighter';
      for (let k = -1; k <= 1; k++) {
        const lx = clamp(skillX + k * 64, FRAME + 8, FW - FRAME - 8);
        ctx.globalAlpha = Math.min(1, skillT / 0.3) * 0.6;
        ctx.fillStyle = '#4a9aff';
        ctx.fillRect(lx - 14, FRAME, 28, padY - FRAME);
        ctx.globalAlpha = Math.min(1, skillT / 0.3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(lx - 4, FRAME, 8, padY - FRAME);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    if (state !== 'play' && state !== 'ready') return;
    const bx = 62;
    const by = magBtnY();
    const full = skillG >= 100;
    ctx.globalAlpha = full ? 0.95 : 0.7;
    ctx.fillStyle = full ? (((gt * 6) | 0) % 2 === 0 ? '#ffb020' : '#ff8a20') : '#2b4ab8';
    ctx.beginPath();
    ctx.arc(bx, by, 34, 0, TWO_PI);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bx, by, 34, -1.5708, -1.5708 + TWO_PI * Math.min(1, skillG / 100));
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 11, by - 22, 4, 16);
    ctx.fillRect(bx - 2, by - 22, 4, 16);
    ctx.fillRect(bx + 7, by - 22, 4, 16);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = F_POP;
    ctx.fillText(full ? '레이저' : Math.floor(skillG) + '%', bx, by + 14);
    if (pcMode) {
      ctx.fillStyle = full ? '#ffe27a' : '#9fb4ff';
      ctx.fillText('Q / Shift', bx, by + 52);
    }
  }

function magBtnY() {
    return padY - 52;
  }

function drawMagBtn() {
    if (magT <= 0 || state !== 'play') return;
    const bx = FW - 62;
    const by = magBtnY();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = magHold ? '#22b04a' : '#d8344e';
    ctx.beginPath();
    ctx.arc(bx, by, 34, 0, TWO_PI);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bx, by, 34, -1.5708, -1.5708 + TWO_PI * Math.min(1, magT / 12));
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.drawImage(itemSpr[7], bx - 19, by - 26, 38, 22);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = F_POP;
    ctx.fillText(magHold ? '발사' : '모으기', bx, by + 14);
    if (pcMode) {
      ctx.fillStyle = '#ffe27a';
      ctx.fillText('M / E', bx, by + 52);
    }
  }

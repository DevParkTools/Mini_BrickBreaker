'use strict';
function resize() {
    const oldW = FW;
    const oldH = FH;
    vw = Math.max(1, window.innerWidth);
    vh = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    readInsets();
    const aw = Math.max(1, vw - insL - insR);
    const ah = Math.max(1, vh - insT - insB);
    landscape = aw >= ah && !pcMode;
    if (landscape) {
      FH = 540;
      FW = clamp(Math.round(540 * aw / ah), 780, 1100);
    } else {
      FW = 540;
      FH = clamp(Math.round(540 * ah / aw), 780, 1100);
    }
    scale = Math.min(aw / FW, ah / FH);
    offX = insL + (aw - FW * scale) / 2;
    offY = insT + (ah - FH * scale) / 2;
    applyButtons();
    sRowH = landscape ? 34 : 44;
    sY1 = FRAME + 58;
    sPW = Math.min(FW - FRAME * 2 - 24, 460);
    sX0 = (FW - sPW) / 2;
    if (landscape) {
      oW = 760;
      oH = 470;
      oY = 44;
    } else {
      oW = FW - FRAME * 2 - 32;
      oH = 640;
      oY = Math.max(FRAME + 14, Math.round((FH - oH) / 2));
    }
    oX = Math.round((FW - oW) / 2);
    oBtnW = Math.min(200, (oW - 60) / 2);
    oBtn1X = FW / 2 - oBtnW - 8;
    oBtn2X = FW / 2 + 8;
    oBtnY = oY + oH - 70;

    padRaw = landscape ? 120 : 104;
    refreshPad();
    padY = FH - (landscape ? 96 : 120);
    padW = wideT > 0 ? padWideW : padBase;

    const sx = FW / oldW;
    const sy = FH / oldH;
    padX *= sx;
    if (targetX !== null) targetX *= sx;
    for (let i = 0; i < MAX_BALLS; i++) {
      balls[i].x *= sx;
      balls[i].y *= sy;
    }
    for (let i = 0; i < MAX_ITEMS; i++) {
      items[i].x *= sx;
      items[i].y *= sy;
    }
    boss.x *= sx;
    for (let i = 0; i < BULLET_MAX; i++) {
      bullets[i].x *= sx;
      bullets[i].y *= sy;
    }
    for (let i = 0; i < MAX_PARTS; i++) parts[i].a = false;
    padX = clamp(padX, FRAME + padW / 2, FW - FRAME - padW / 2);

    layoutBricks();
    boss.w = landscape ? 150 : 132;
    boss.h = bh * 3 - 10;
    boss.y = gy0 + bh * 2 + 5;
    buildBackground();
    buildSprites();
  }

'use strict';
function buildBackground() {
    const pw = Math.max(1, Math.round(FW * scale * dpr));
    const ph = Math.max(1, Math.round(FH * scale * dpr));
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = pw;
    bgCanvas.height = ph;
    const g = bgCanvas.getContext('2d');
    const k = pw / FW;
    g.setTransform(k, 0, 0, k, 0, 0);

    if (IMG.tile) {
      paintArtBackground(g);
      return;
    }

    const grad = g.createLinearGradient(0, 0, 0, FH);
    grad.addColorStop(0, '#1240c4');
    grad.addColorStop(1, '#061a6e');
    g.fillStyle = grad;
    g.fillRect(0, 0, FW, FH);

    const T = 28;
    g.lineWidth = 1.5;
    g.strokeStyle = 'rgba(120,170,255,0.26)';
    for (let y = -T, ry = 0; y < FH + T; y += T, ry++) {
      for (let x = -T, rx = 0; x < FW + T; x += T, rx++) {
        g.beginPath();
        g.moveTo(x + T / 2, y);
        g.lineTo(x + T, y + T / 2);
        g.lineTo(x + T / 2, y + T);
        g.lineTo(x, y + T / 2);
        g.closePath();
        if (((rx + ry) & 1) === 0) {
          g.fillStyle = 'rgba(255,255,255,0.045)';
          g.fill();
        }
        g.stroke();
      }
    }

    const vgn = g.createRadialGradient(FW / 2, FH * 0.45, Math.min(FW, FH) * 0.25, FW / 2, FH * 0.5, Math.max(FW, FH) * 0.75);
    vgn.addColorStop(0, 'rgba(0,20,10,0)');
    vgn.addColorStop(1, 'rgba(0,0,30,0.6)');
    g.fillStyle = vgn;
    g.fillRect(0, 0, FW, FH);

    const vg = g.createLinearGradient(0, 0, FRAME, 0);
    vg.addColorStop(0, '#59636f');
    vg.addColorStop(0.35, '#dce3ea');
    vg.addColorStop(0.7, '#8d97a3');
    vg.addColorStop(1, '#3a424c');
    g.fillStyle = vg;
    g.fillRect(0, 0, FRAME, FH);

    const vg2 = g.createLinearGradient(FW - FRAME, 0, FW, 0);
    vg2.addColorStop(0, '#3a424c');
    vg2.addColorStop(0.3, '#8d97a3');
    vg2.addColorStop(0.65, '#dce3ea');
    vg2.addColorStop(1, '#59636f');
    g.fillStyle = vg2;
    g.fillRect(FW - FRAME, 0, FRAME, FH);

    const hg = g.createLinearGradient(0, 0, 0, FRAME);
    hg.addColorStop(0, '#59636f');
    hg.addColorStop(0.35, '#dce3ea');
    hg.addColorStop(0.7, '#8d97a3');
    hg.addColorStop(1, '#3a424c');
    g.fillStyle = hg;
    g.fillRect(0, 0, FW, FRAME);

    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(FRAME, FRAME, FW - FRAME * 2, 4);
    g.fillRect(FRAME, FRAME, 4, FH - FRAME);
    g.fillRect(FW - FRAME - 4, FRAME, 4, FH - FRAME);

    for (let y = 60; y < FH; y += 130) {
      g.fillStyle = '#2b3139';
      g.fillRect(0, y, FRAME + 3, 14);
      g.fillRect(FW - FRAME - 3, y, FRAME + 3, 14);
      g.fillStyle = '#aab3bd';
      g.fillRect(0, y + 2, FRAME + 3, 2);
      g.fillRect(FW - FRAME - 3, y + 2, FRAME + 3, 2);
    }
    for (let x = 80; x < FW - 40; x += 170) {
      g.fillStyle = '#2b3139';
      g.fillRect(x, 0, 14, FRAME + 3);
      g.fillStyle = '#aab3bd';
      g.fillRect(x + 2, 0, 2, FRAME + 3);
    }
    g.fillStyle = '#2b3139';
    g.fillRect(0, 0, FRAME + 3, FRAME + 3);
    g.fillRect(FW - FRAME - 3, 0, FRAME + 3, FRAME + 3);
  }

function paintArtBackground(g) {
    g.save();
    g.scale(0.25, 0.25);
    g.fillStyle = g.createPattern(IMG.tile, 'repeat');
    g.fillRect(0, 0, FW * 4, FH * 4);
    g.restore();

    g.globalCompositeOperation = 'lighter';
    const glow = g.createLinearGradient(0, 0, 0, FH);
    glow.addColorStop(0, 'rgba(120,170,90,0.28)');
    glow.addColorStop(1, 'rgba(10,40,20,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, FW, FH);
    g.globalCompositeOperation = 'source-over';

    const vgn = g.createRadialGradient(FW / 2, FH * 0.45, Math.min(FW, FH) * 0.25, FW / 2, FH * 0.5, Math.max(FW, FH) * 0.75);
    vgn.addColorStop(0, 'rgba(0,20,10,0)');
    vgn.addColorStop(1, 'rgba(0,20,10,0.5)');
    g.fillStyle = vgn;
    g.fillRect(0, 0, FW, FH);

    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(FRAME, FRAME, FW - FRAME * 2, 5);
    g.fillRect(FRAME, FRAME, 5, FH - FRAME);
    g.fillRect(FW - FRAME - 5, FRAME, 5, FH - FRAME);

    for (let y = -128; y < FH; y += 130) {
      g.drawImage(IMG.pipev, 0, y, FRAME, 130);
      g.drawImage(IMG.pipev, FW - FRAME, y, FRAME, 130);
    }
    for (let x = -43; x < FW; x += 130) g.drawImage(IMG.pipeh, x, 0, 130, FRAME);
    g.drawImage(IMG.joint, 0, 0, FRAME + 3, FRAME + 3);
    g.drawImage(IMG.joint, FW - FRAME - 3, 0, FRAME + 3, FRAME + 3);
  }

function loadArt() {
    const keys = Object.keys(ART);
    let left = keys.length;
    const done = function () {
      if (--left > 0) return;
      buildBackground();
      buildSprites();
    };
    keys.forEach(function (key) {
      const im = new Image();
      im.onload = function () {
        IMG[key] = im;
        done();
      };
      im.onerror = done;
      im.src = 'data:image/webp;base64,' + ART[key];
    });
  }

function artSprite(key, w, h, paint) {
    return makeSprite(w, h, IMG[key] ? function (g) {
      g.drawImage(IMG[key], 0, 0, w, h);
    } : paint);
  }

function paintArtBrick(g, w, h, im) {
    const k = Math.min(h / 26, w / 44);
    const cap = 12 * k;
    const mid = 20 * k;
    const side = (w - cap * 2 - mid) / 2;
    const xs = [0, cap, cap + side, cap + side + mid, w - cap, w];
    const sx = [0, 48, 104, 184, 240, 288];
    for (let i = 0; i < 5; i++) {
      g.drawImage(im, sx[i], 0, sx[i + 1] - sx[i], im.height, xs[i], 0, xs[i + 1] - xs[i] + (i < 4 ? 0.4 : 0), h);
    }
  }

'use strict';
function makeSprite(w, h, paint) {
    const k = scale * dpr;
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w * k));
    c.height = Math.max(1, Math.ceil(h * k));
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
    paint(g, w, h);
    return c;
  }

function makeGlow(rgb) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + rgb + ',1)');
    gr.addColorStop(0.35, 'rgba(' + rgb + ',0.45)');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

function paintRivets(g, w, h) {
    const xs = [6, w - 6];
    for (let i = 0; i < 2; i++) {
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.beginPath();
      g.arc(xs[i], h / 2, 1.9, 0, TWO_PI);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.beginPath();
      g.arc(xs[i] - 0.5, h / 2 - 0.6, 0.8, 0, TWO_PI);
      g.fill();
    }
  }

function paintCracks(g, w, h, more) {
    g.strokeStyle = 'rgba(0,0,0,0.6)';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(w * 0.32, 3);
    g.lineTo(w * 0.38, h * 0.4);
    g.lineTo(w * 0.3, h * 0.65);
    g.lineTo(w * 0.36, h - 5);
    g.stroke();
    if (more) {
      g.beginPath();
      g.moveTo(w * 0.38, h * 0.4);
      g.lineTo(w * 0.6, h * 0.5);
      g.lineTo(w * 0.7, h * 0.3);
      g.stroke();
      g.beginPath();
      g.moveTo(w * 0.66, h - 5);
      g.lineTo(w * 0.62, h * 0.6);
      g.stroke();
    }
  }

function paintBrick(g, w, h, type, st) {
    const p = PAL[type];
    const bw2 = w - 2;
    const bh2 = h - 3;
    g.fillStyle = 'rgba(0,0,0,0.4)';
    rr(g, 1, 2, bw2, bh2, 3);
    g.fill();
    const gr = g.createLinearGradient(0, 1, 0, 1 + bh2);
    gr.addColorStop(0, p[1]);
    gr.addColorStop(0.5, p[0]);
    gr.addColorStop(1, p[2]);
    g.fillStyle = gr;
    rr(g, 1, 1, bw2, bh2, 3);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.4)';
    g.lineWidth = 1;
    rr(g, 1.5, 1.5, bw2 - 1, bh2 - 1, 2.5);
    g.stroke();
    const gl = g.createLinearGradient(0, 1, 0, 1 + bh2 * 0.6);
    gl.addColorStop(0, 'rgba(255,255,255,0.5)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl;
    rr(g, 3, 2.5, bw2 - 4, bh2 * 0.5, 2);
    g.fill();
    if (type === 6) {
      g.fillStyle = 'rgba(255,255,255,0.18)';
      for (let y = 5; y < h - 4; y += 3) g.fillRect(10, y, w - 20, 1);
      paintRivets(g, w, h);
    } else if (type === 7) {
      g.fillStyle = 'rgba(255,255,255,0.4)';
      g.beginPath();
      g.moveTo(w * 0.25, 2);
      g.lineTo(w * 0.38, 2);
      g.lineTo(w * 0.28, h - 3);
      g.lineTo(w * 0.15, h - 3);
      g.closePath();
      g.fill();
      paintRivets(g, w, h);
    } else if (type === 8) {
      const cx = w / 2;
      const cy = h / 2 - 0.5;
      const r = Math.min(h * 0.32, 8);
      const cg = g.createRadialGradient(cx, cy, 0, cx, cy, r * 1.7);
      cg.addColorStop(0, '#fff2a0');
      cg.addColorStop(0.4, '#ff8a2a');
      cg.addColorStop(1, 'rgba(255,80,20,0)');
      g.fillStyle = cg;
      g.beginPath();
      g.arc(cx, cy, r * 1.7, 0, TWO_PI);
      g.fill();
    } else if (type === 9) {
      paintRivets(g, w, h);
    } else if (type === 10) {
      g.font = 'bold ' + Math.round(h * 0.72) + 'px ' + FONT_K;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.fillText('?', w / 2 + 1, h / 2 + 1.5);
      g.fillStyle = '#ffffff';
      g.fillText('?', w / 2, h / 2 + 0.5);
    }
    if ((type === 6 && st >= 1) || (type === 9 && st >= 1)) paintCracks(g, w, h, type === 6 || st >= 2);
  }

function paintCap(g, w, h, right) {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#ff9a7a');
    gr.addColorStop(0.5, '#e02a1e');
    gr.addColorStop(1, '#7a120d');
    g.fillStyle = gr;
    if (right) rr(g, -10, 0, w + 10, h, 6);
    else rr(g, 0, 0, w + 10, h, 6);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.fillRect(right ? 0 : 5, 2, w - 5, 2);
    g.fillStyle = 'rgba(0,0,0,0.3)';
    g.fillRect(right ? 0 : 5, h - 3, w - 5, 2);
  }

function paintMid(g, w, h) {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#f4f8fc');
    gr.addColorStop(0.5, '#aab4c0');
    gr.addColorStop(1, '#566170');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(24,200,255,0.7)';
    g.fillRect(0, h / 2 - 1, w, 2);
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(0, h - 2, w, 2);
  }

function paintIcon(g, i, cx, cy, col) {
    g.fillStyle = col;
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.beginPath();
    if (i === 0) {
      g.rect(cx - 5, cy - 1.5, 10, 3);
      g.moveTo(cx - 6.5, cy - 5);
      g.lineTo(cx - 12, cy);
      g.lineTo(cx - 6.5, cy + 5);
      g.closePath();
      g.moveTo(cx + 6.5, cy - 5);
      g.lineTo(cx + 12, cy);
      g.lineTo(cx + 6.5, cy + 5);
      g.closePath();
      g.fill();
    } else if (i === 1) {
      g.arc(cx - 7, cy + 2.5, 2.9, 0, TWO_PI);
      g.moveTo(cx + 2.9, cy - 3);
      g.arc(cx, cy - 3, 2.9, 0, TWO_PI);
      g.moveTo(cx + 9.9, cy + 2.5);
      g.arc(cx + 7, cy + 2.5, 2.9, 0, TWO_PI);
      g.fill();
    } else if (i === 2) {
      const s = 5.5;
      g.moveTo(cx, cy + s * 0.9);
      g.bezierCurveTo(cx - s * 1.6, cy - s * 0.2, cx - s * 0.7, cy - s * 1.2, cx, cy - s * 0.4);
      g.bezierCurveTo(cx + s * 0.7, cy - s * 1.2, cx + s * 1.6, cy - s * 0.2, cx, cy + s * 0.9);
      g.fill();
    } else if (i === 3) {
      g.arc(cx, cy, 6.2, 0, TWO_PI);
      g.stroke();
      g.beginPath();
      g.moveTo(cx, cy - 4);
      g.lineTo(cx, cy);
      g.lineTo(cx + 3, cy + 1.5);
      g.stroke();
    } else if (i === 4) {
      g.moveTo(cx, cy - 7);
      g.lineTo(cx + 6.5, cy - 4.5);
      g.lineTo(cx + 5.5, cy + 2);
      g.quadraticCurveTo(cx + 4.5, cy + 5.5, cx, cy + 7.5);
      g.quadraticCurveTo(cx - 4.5, cy + 5.5, cx - 5.5, cy + 2);
      g.lineTo(cx - 6.5, cy - 4.5);
      g.closePath();
      g.fill();
    } else if (i === 6) {
      g.rect(cx - 6.5, cy - 3, 13, 10);
      g.rect(cx - 4, cy, 2.6, 2.6);
      g.rect(cx + 1.4, cy, 2.6, 2.6);
      g.rect(cx - 0.8, cy - 7.5, 1.6, 4.5);
      g.fill('evenodd');
    } else if (i === 7) {
      g.lineWidth = 4.5;
      g.arc(cx, cy + 1, 5.5, Math.PI, 0);
      g.moveTo(cx - 5.5, cy + 1);
      g.lineTo(cx - 5.5, cy + 7.5);
      g.moveTo(cx + 5.5, cy + 1);
      g.lineTo(cx + 5.5, cy + 7.5);
      g.stroke();
    } else {
      g.moveTo(cx, cy - 8);
      g.bezierCurveTo(cx + 2, cy - 4, cx + 6.5, cy - 2, cx + 5.5, cy + 3);
      g.bezierCurveTo(cx + 4.5, cy + 7.5, cx - 4.5, cy + 7.5, cx - 5.5, cy + 3);
      g.bezierCurveTo(cx - 6.5, cy - 1, cx - 2, cy - 3, cx, cy - 8);
      g.fill();
    }
  }

function paintBall(g, w, fire) {
    const c = w / 2;
    const gr = g.createRadialGradient(c - 2.6, c - 3, 0.5, c, c, BALL_R);
    if (fire) {
      gr.addColorStop(0, '#fff6d8');
      gr.addColorStop(0.45, '#ffa648');
      gr.addColorStop(1, '#b83808');
    } else {
      gr.addColorStop(0, '#f6feff');
      gr.addColorStop(0.45, '#38c8f2');
      gr.addColorStop(1, '#0a5c9c');
    }
    g.fillStyle = gr;
    g.beginPath();
    g.arc(c, c, BALL_R, 0, TWO_PI);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.4)';
    g.lineWidth = 1;
    g.stroke();
  }

function paintItem(g, w, h, i) {
    g.fillStyle = 'rgba(0,0,0,0.5)';
    rr(g, 1, 2, w - 2, h - 2, 10);
    g.fill();
    g.fillStyle = ITEM_COLOR[i];
    rr(g, 1, 1, w - 2, h - 3, 10);
    g.fill();
    const gl = g.createLinearGradient(0, 1, 0, h - 2);
    gl.addColorStop(0, 'rgba(255,255,255,0.65)');
    gl.addColorStop(0.5, 'rgba(255,255,255,0)');
    gl.addColorStop(1, 'rgba(0,0,0,0.3)');
    g.fillStyle = gl;
    rr(g, 1, 1, w - 2, h - 3, 10);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.lineWidth = 1;
    rr(g, 1.5, 1.5, w - 3, h - 4, 9);
    g.stroke();
    paintIcon(g, i, w / 2 + 1, h / 2 + 0.5, 'rgba(0,0,0,0.45)');
    paintIcon(g, i, w / 2, h / 2 - 0.5, '#ffffff');
  }

function paintBoss(g, w, h, kind) {
    const pal = BOSS_PAL[kind];
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, pal[0]);
    bg.addColorStop(0.5, pal[1]);
    bg.addColorStop(1, pal[2]);
    g.fillStyle = bg;
    rr(g, 1, 1, w - 2, h - 2, 10);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.45)';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)';
    if (kind === 1) {
      g.beginPath();
      g.moveTo(w * 0.1, 4);
      g.lineTo(w * 0.18, -2);
      g.lineTo(w * 0.26, 14);
      g.closePath();
      g.moveTo(w * 0.9, 4);
      g.lineTo(w * 0.82, -2);
      g.lineTo(w * 0.74, 14);
      g.closePath();
      g.fill();
    } else if (kind === 3) {
      for (let i = 0; i < 5; i++) {
        const cx = w * (0.2 + i * 0.15);
        g.beginPath();
        g.moveTo(cx - 8, 12);
        g.lineTo(cx, 1);
        g.lineTo(cx + 8, 12);
        g.closePath();
        g.fill();
      }
    } else if (kind === 4) {
      g.fillStyle = '#fff2a8';
      g.beginPath();
      g.moveTo(w * 0.3, 14);
      g.lineTo(w * 0.3, 3);
      g.lineTo(w * 0.4, 10);
      g.lineTo(w * 0.5, 2);
      g.lineTo(w * 0.6, 10);
      g.lineTo(w * 0.7, 3);
      g.lineTo(w * 0.7, 14);
      g.closePath();
      g.fill();
    } else {
      g.strokeStyle = 'rgba(0,0,0,0.35)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(w * 0.5, 5);
      g.lineTo(w * 0.5, h * 0.3);
      g.stroke();
    }
    const exs = kind === 2 ? [0.25, 0.5, 0.75] : (kind === 3 ? [0.5] : [0.3, 0.7]);
    const er = kind === 3 ? h * 0.3 : h * 0.24;
    for (let k = 0; k < exs.length; k++) {
      const ex = w * exs[k];
      const ey = h * 0.36;
      const eg = g.createRadialGradient(ex, ey, 1, ex, ey, er);
      eg.addColorStop(0, BOSS_EYE[kind][0]);
      eg.addColorStop(0.35, BOSS_EYE[kind][1]);
      eg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = eg;
      g.beginPath();
      g.arc(ex, ey, er, 0, TWO_PI);
      g.fill();
      if (kind === 5) {
        g.fillStyle = '#300008';
        g.fillRect(ex - 1.5, ey - er * 0.5, 3, er);
      }
    }
    if (kind === 0 || kind === 1 || kind === 5) {
      g.fillStyle = '#10082a';
      rr(g, w * 0.16, h * 0.62, w * 0.68, h * 0.3, 4);
      g.fill();
      g.fillStyle = '#ece8ff';
      const n = 8;
      const tw = w * 0.68 / n;
      for (let i = 0; i < n; i++) {
        const tx = w * 0.16 + i * tw;
        g.beginPath();
        g.moveTo(tx + 1, h * 0.62);
        g.lineTo(tx + tw - 1, h * 0.62);
        g.lineTo(tx + tw / 2, h * 0.82);
        g.closePath();
        g.fill();
      }
    } else if (kind === 2) {
      g.strokeStyle = '#0a2a0a';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(w * 0.2, h * 0.78);
      for (let i = 1; i <= 8; i++) g.lineTo(w * (0.2 + i * 0.075), h * (i % 2 ? 0.7 : 0.86));
      g.stroke();
    } else {
      g.strokeStyle = 'rgba(0,0,0,0.6)';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(w * 0.5, h * 0.66, w * 0.14, 0.2, Math.PI - 0.2);
      g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,0.5)';
    const bx = [8, w - 8, 8, w - 8];
    const by = [8, 8, h - 8, h - 8];
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(bx[i], by[i], 2.4, 0, TWO_PI);
      g.fill();
    }
  }

function buildSprites() {
    for (let t = 0; t < PAL.length; t++) {
      const n = t === 6 ? 2 : (t === 9 ? 3 : 1);
      for (let s = 0; s < 3; s++) {
        brickSpr[t * 3 + s] = s < n ? makeSprite(bw, bh, function (g, w, h) {
          const im = IMG['brick_' + t + '_' + s];
          if (im) paintArtBrick(g, w, h, im);
          else paintBrick(g, w, h, t, s);
        }) : null;
      }
    }
    capL = artSprite('capl', 18, PADDLE_H, function (g, w, h) {
      paintCap(g, w, h, false);
    });
    capR = artSprite('capr', 18, PADDLE_H, function (g, w, h) {
      paintCap(g, w, h, true);
    });
    padMid = artSprite('mid', 16, PADDLE_H, paintMid);
    aiSpr = IMG.ai ? artSprite('ai', AI_W, 18, null) : null;
    for (let i = 0; i < 4; i++) cubeSpr[i] = IMG['cube_' + i] ? artSprite('cube_' + i, 76, 80, null) : null;
    for (let i = 0; i < ITEM_COLOR.length; i++) {
      itemSpr[i] = artSprite('item_' + i, 38, 22, function (g, w, h) {
        paintItem(g, w, h, i);
      });
    }
    for (let k = 0; k < 6; k++) {
      bossSprs[k] = artSprite('boss_' + k, boss.w, boss.h, function (g, w, h) {
        paintBoss(g, w, h, k);
      });
    }
    bulletSpr = artSprite('bullet', 26, 26, function (g) {
      g.translate(13, 13);
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const r = i % 2 === 0 ? 12 : 5.5;
        const a = i * Math.PI / 8;
        if (i === 0) g.moveTo(r, 0);
        else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
      g.fillStyle = '#2a0008';
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = '#ff2a4a';
      g.stroke();
      g.fillStyle = '#ff5a6a';
      g.beginPath();
      g.arc(0, 0, 4.6, 0, TWO_PI);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(-0.8, -0.8, 2, 0, TWO_PI);
      g.fill();
    });
    ballSw = Math.ceil(BALL_R * 2 + 4);
    ballSpr = artSprite('ball', ballSw, ballSw, function (g, w) {
      paintBall(g, w, false);
    });
    ballFireSpr = artSprite('fire', ballSw, ballSw, function (g, w) {
      paintBall(g, w, true);
    });
    if (!glowCyan) {
      glowCyan = makeGlow('24,200,255');
      glowOrange = makeGlow('255,140,40');
      glowRed = makeGlow('255,30,60');
      glowWhite = makeGlow('255,255,255');
      glowGreen = makeGlow('80,255,140');
    }
  }

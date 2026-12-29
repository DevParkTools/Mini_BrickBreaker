'use strict';
const GFX = (() => {
  let on = localStorage.getItem('dp-gfx') !== '0';
  const level = () => {
    if (!on) return 3;
    const q = DPQuality.ratio / Math.min(window.devicePixelRatio || 1, 2);
    return q > 0.8 ? 0 : q > 0.55 ? 1 : 2;
  };
  const NOISE = `float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.55+ns(p*2.1+7.1)*.3+ns(p*4.3+3.7)*.15;}`;
  function layer(frag, names) {
    const gc = document.createElement('canvas'), out = document.createElement('canvas'), o2 = out.getContext('2d');
    const gl = gc.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const loc = {};
    const init = () => {
      const pr = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, 'precision highp float;varying vec2 u;uniform float uT,uA;' + names.map((n) => 'uniform vec3 ' + n + ';').join('') + NOISE + frag]]) {
        const sh = gl.createShader(t);
        gl.shaderSource(sh, s);
        gl.compileShader(sh);
        gl.attachShader(pr, sh);
      }
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(pr, 'p');
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      for (const n of ['uT', 'uA', ...names]) loc[n] = gl.getUniformLocation(pr, n);
      return true;
    };
    let ok = init();
    gc.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ok = false; });
    gc.addEventListener('webglcontextrestored', () => { ok = init(); });
    return {
      canvas: out,
      set(n, r, g, b) { if (ok) gl.uniform3f(loc[n], r, g, b); },
      render(w, h, t) {
        if (!ok) return;
        if (gc.width !== w || gc.height !== h) {
          gc.width = out.width = w;
          gc.height = out.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.uniform1f(loc.uT, t);
        gl.uniform1f(loc.uA, w / h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        o2.clearRect(0, 0, w, h);
        o2.drawImage(gc, 0, 0);
      }
    };
  }
  function ribbon(g, xs, ys, n, width, color, alpha) {
    g.fillStyle = color;
    let ax = 0, ay = 0, bx = 0, by = 0;
    for (let i = 0; i < n; i++) {
      const p = i ? i - 1 : 0, q = i < n - 1 ? i + 1 : i;
      let dx = xs[p] - xs[q], dy = ys[p] - ys[q];
      const l = Math.hypot(dx, dy) || 1, w = width * (1 - i / n);
      dx *= w / l;
      dy *= w / l;
      const x0 = xs[i] - dy, y0 = ys[i] + dx, x1 = xs[i] + dy, y1 = ys[i] - dx;
      if (i) {
        const f = 1 - i / n;
        g.globalAlpha = alpha * f * f;
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(x0, y0);
        g.lineTo(x1, y1);
        g.lineTo(bx, by);
        g.fill();
      }
      ax = x0;
      ay = y0;
      bx = x1;
      by = y1;
    }
    g.globalAlpha = 1;
  }
  const spr = [];
  const sprite = (paint) => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    paint(c.getContext('2d'));
    spr.push(c);
  };
  sprite((g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.12, 'rgba(255,240,200,.8)');
    r.addColorStop(0.4, 'rgba(255,190,110,.22)');
    r.addColorStop(1, 'rgba(255,150,80,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      g.setTransform(Math.cos(i * 1.047), Math.sin(i * 1.047), -Math.sin(i * 1.047), Math.cos(i * 1.047), 64, 64);
      g.fillStyle = 'rgba(255,235,190,.35)';
      g.beginPath();
      g.moveTo(0, -2.5);
      g.lineTo(62, 0);
      g.lineTo(0, 2.5);
      g.fill();
    }
  });
  sprite((g) => {
    const r = g.createRadialGradient(64, 64, 34, 64, 64, 62);
    r.addColorStop(0, 'rgba(120,220,255,0)');
    r.addColorStop(0.55, 'rgba(120,255,190,.3)');
    r.addColorStop(0.8, 'rgba(255,200,120,.35)');
    r.addColorStop(1, 'rgba(255,110,140,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  sprite((g) => {
    g.fillStyle = 'rgba(150,230,255,.3)';
    g.beginPath();
    g.arc(64, 64, 60, 0, 7);
    g.fill();
  });
  const GHOST = [[0.45, 0.16, 2], [0.8, 0.3, 1], [1.25, 0.1, 2], [1.7, 0.42, 1]];
  function flare(g, x, y, cx, cy, size, k) {
    if (k < 0.03 || level() > 1) return;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = Math.min(1, k);
    g.drawImage(spr[0], x - size, y - size, size * 2, size * 2);
    for (const [d, s, i] of GHOST) {
      const px = x + (cx - x) * d * 2, py = y + (cy - y) * d * 2, r = size * s;
      g.drawImage(spr[i], px - r, py - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  const bc = document.createElement('canvas'), b2 = bc.getContext('2d');
  function radial(g, cv, k, x, y) {
    if (k < 0.05 || level() > 1) return;
    const q = 480 / Math.max(cv.width, cv.height), w = Math.round(cv.width * q), h = Math.round(cv.height * q);
    if (bc.width !== w || bc.height !== h) {
      bc.width = w;
      bc.height = h;
      b2.imageSmoothingQuality = 'low';
    }
    x *= q;
    y *= q;
    for (let i = 0; i < 5; i++) {
      const s = 1 + 0.024 * k * i;
      b2.globalAlpha = 1 / (i + 1);
      b2.drawImage(cv, x - x * s, y - y * s, w * s, h * s);
    }
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = Math.min(0.8, k);
    g.drawImage(bc, 0, 0, cv.width, cv.height);
    g.restore();
  }
  return {
    level, layer, ribbon, flare, radial,
    get on() { return on; },
    set on(v) { on = v; localStorage.setItem('dp-gfx', v ? '1' : '0'); }
  };
})();

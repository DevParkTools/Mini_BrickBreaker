'use strict';
const Look = (function () {
  const dust = GFX.layer(`void main(){vec2 q=vec2(u.x*uA,u.y);
float h=fbm(q*vec2(5.,16.)),hx=fbm(q*vec2(5.,16.)+vec2(.35,0.)),hy=fbm(q*vec2(5.,16.)+vec2(0.,.35));float re=((h-hx)*.8+(hy-h)*.6);
float al=0.,li=0.;for(int i=0;i<8;i++){float z=float(i)/8.;vec2 p=q*(2.+z*1.6)+vec2(uT*(.05+z*.05),-uT*.03+z*4.);float d=smoothstep(.5,.85,fbm(p))*.24;float s=smoothstep(.5,.85,fbm(p+vec2(-.16,.22)));li+=(1.-al)*d*(1.-.6*s);al+=(1.-al)*d;}
float ray=smoothstep(.16,.0,abs(q.x*.8+u.y*.55-.75*uA-.06*sin(uT*.2)))*u.y*.12;
vec3 c=vec3(.86,.95,.88)*li*.36+vec3(.75,.88,1.)*ray+vec3(.8,.95,.85)*max(re,0.)*.22;gl_FragColor=vec4(c,max(al*.2,max(-re,0.)*.22));}`, []);
  const N = 12;
  const hx = [], hy = [], cnt = new Uint8Array(MAX_BALLS);
  for (let i = 0; i < MAX_BALLS; i++) {
    hx.push(new Float32Array(N));
    hy.push(new Float32Array(N));
  }
  let tick = 0, k = 0, f = 0, fx = 0, fy = 0, skillPrev = 0, bossPrev = false;
  return {
    back: function () {
      const lv = GFX.level();
      if (!dust || lv > 2) return;
      if (tick++ % (lv === 0 ? 3 : 5) === 0) dust.render(landscape ? 300 : 160, landscape ? 160 : 300, gt);
      ctx.drawImage(dust.canvas, FRAME, FRAME, FW - FRAME * 2, FH - FRAME);
    },
    trails: function () {
      if (GFX.level() > 2) return;
      ctx.globalCompositeOperation = 'lighter';
      const col = fireT > 0 ? '#ff9a3a' : '#a8f0ff';
      for (let i = 0; i < MAX_BALLS; i++) {
        const b = balls[i];
        if (!b.a) {
          cnt[i] = 0;
          continue;
        }
        const x = hx[i], y = hy[i];
        if (cnt[i] && Math.abs(x[0] - b.x) + Math.abs(y[0] - b.y) > 90) cnt[i] = 0;
        if (state !== 'paused' && state !== 'pick') {
          x.copyWithin(1, 0, N - 1);
          y.copyWithin(1, 0, N - 1);
          x[0] = b.x;
          y[0] = b.y;
          if (cnt[i] < N) cnt[i]++;
        }
        if (cnt[i] > 2) GFX.ribbon(ctx, x, y, cnt[i], fireT > 0 ? 8 : 5.5, col, fireT > 0 ? 0.85 : 0.6);
      }
      ctx.globalCompositeOperation = 'source-over';
    },
    post: function () {
      if (skillT > skillPrev) {
        k = 0.8;
        f = 1;
        fx = skillX;
        fy = padY - 10;
      }
      skillPrev = skillT;
      if (bossPrev && !boss.a && state !== 'title') {
        k = 1;
        f = 1;
        fx = boss.x;
        fy = boss.y;
      }
      bossPrev = boss.a;
      if (state !== 'paused') {
        k *= 0.92;
        f *= 0.95;
      }
      if (shakeOn) GFX.radial(ctx, canvas, k, (offX + fx * scale) * dpr, (offY + fy * scale) * dpr);
      GFX.flare(ctx, fx, fy, FW / 2, FH / 2, 190, f);
    }
  };
})();

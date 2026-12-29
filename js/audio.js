'use strict';
function initAudio() {
    if (!actx && AudioCtxClass) {
      actx = new AudioCtxClass();
      bgmTimer = setInterval(bgmTick, 90);
    }
    if (actx && actx.state === 'suspended') actx.resume();
    requestWake();
  }

function requestWake() {
    if (wakeLock || !navigator.wakeLock) return;
    navigator.wakeLock.request('screen').then(function (l) {
      wakeLock = l;
      l.addEventListener('release', function () {
        wakeLock = null;
      });
    }).catch(function () {});
  }

document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') requestWake();
  });

function beep(f, d, type, v, f2) {
    if (!soundOn || !actx) return;
    const t = actx.currentTime;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v * VOL_MUL[volIdx], t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(actx.destination);
    o.start(t);
    o.stop(t + d);
  }

function bgmNote(f, t, d, type, v) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v * VOL_MUL[volIdx], t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(actx.destination);
    o.start(t);
    o.stop(t + d + 0.02);
  }

function bgmTick() {
    if (!actx || !bgmOn || !soundOn) return;
    const now = actx.currentTime;
    if (state !== 'play' && state !== 'ready' && state !== 'clear' && state !== 'pick') {
      bgmNext = now + 0.1;
      return;
    }
    if (bgmNext < now) bgmNext = now + 0.05;
    while (bgmNext < now + 0.35) {
      const s = bgmStep & 31;
      const bar = s >> 3;
      const root = BGM_ROOTS[bar];
      const q = bar === 0 ? BGM_MINOR : BGM_MAJOR;
      if ((s & 1) === 0) bgmNote(root, bgmNext, 0.34, 'triangle', 0.1);
      bgmNote(root * 4 * Math.pow(2, q[s & 3] / 12), bgmNext, 0.16, 'square', 0.022);
      const l = BGM_LEAD[s];
      if (l !== null) bgmNote(440 * Math.pow(2, l / 12), bgmNext, 0.3, 'square', 0.035);
      bgmNext += 0.2;
      bgmStep++;
    }
  }

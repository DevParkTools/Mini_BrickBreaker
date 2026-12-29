'use strict';
const VS_TIME = 120;
let VS = null;
let vsMode = 0;
let vsDiff = 1;
let vsWaitT = 0;
function vsMiss() {
    serve();
    vsWaitT = 0.8;
  }
function vsNextWave() {
    choosePerk((Math.random() * 3) | 0);
    vsWaitT = 0.4;
  }
function vsTick(dt) {
    if (!VS.live || state !== 'ready') return;
    vsWaitT -= dt;
    if (vsWaitT <= 0) launch();
  }

function vsQuit(){DPSettings.open('game');}

const mp = DPMulti.setup({
    game: 'Mini_BrickBreaker', version: 1, title: '밀린 숙제 떠넘기기', desc: '2분 동안 숙제를 더 많이 지우면 승리. 2,000점마다 상대 숙제가 한 줄씩 늘어납니다.',
    rule: 'score', time: VS_TIME, aiScore: [900, 2200, 5000], aiStep: 10, attackEvery: 2000, attackText: '상대가 숙제를 떠넘겼다!', hudTop: 44,
    theme: { accent: '#ffd84a', accentInk: '#3a2a00', bg: '#1f4a38', ink: '#ffffff', line: '#5b3517', font: '"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif' },
    launcher: { text: '숙제 떠넘기기 대결', css: 'right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px)', when: function () { return state === 'title' && !DPSettings.isOpen; } },
    onPrepare: function (m) {
      if (!VS) {
        vsMode = mode;
        vsDiff = diffIdx;
      }
      VS = m;
      mode = 2;
      diffIdx = 1;
      DPMulti.withSeed(m.seed, newGame);
      vsWaitT = 0.5;
    },
    getScore: function () { return score; },
    onAttack: function (n) {
      dropTarget += bh * Math.min(n, 2);
      shake = shakeOn ? 0.3 : 0;
      vib(60);
    },
    onEnd: function () { state = 'paused'; },
    onExit: function () {
      VS = null;
      mode = vsMode;
      diffIdx = vsDiff;
      toTitle();
    }
  });
DPRotate.button({ css: 'left:12px;bottom:12px', when: function () { return state === 'title' && !mp.busy && !DPSettings.isOpen; } });

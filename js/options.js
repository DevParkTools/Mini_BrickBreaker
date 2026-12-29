'use strict';
DPQuality.onChange(queueResize);
DPSettings.setup({
    theme: { bg: '#1f4a38', text: '#ffffff', accent: '#ffd84a', accentText: '#3a2a00', line: '#5b3517', off: '#48695a' },
    onChange: saveSettings,
    rows: [
      { tab: 'sound', type: 'toggle', label: '배경음', get: function () { return bgmOn; }, set: function (v) { bgmOn = v; } },
      { tab: 'sound', type: 'choice', label: '음량', options: [[0, '작게'], [1, '보통'], [2, '크게'], [3, '최대']], get: function () { return volIdx; }, set: function (v) { volIdx = v; beep(660, 0.1, 'triangle', 0.07); } },
      { tab: 'sound', type: 'toggle', label: '소리 끄기', get: function () { return !soundOn; }, set: function (v) { soundOn = !v; } },
      { tab: 'screen', type: 'toggle', label: '특수 효과', hint: '끄면 화면이 단순해지고 배터리를 아낍니다', get: () => GFX.on, set: v => { GFX.on = v; } },
      { tab: 'screen', type: 'toggle', label: '화면 흔들림', get: function () { return shakeOn; }, set: function (v) { shakeOn = v; } },
      { tab: 'control', type: 'choice', label: '이동 방식', hint: '밀어서는 연필을 가리지 않고 움직입니다', options: [[1, '밀어서'], [0, '누른 곳으로']], get: function () { return moveIdx; }, set: function (v) { moveIdx = v; dragging = false; applyButtons(); } },
      { tab: 'control', type: 'choice', label: '조작 감도', options: [[0, '느림'], [1, '보통'], [2, '빠름']], get: function () { return sensIdx; }, set: function (v) { sensIdx = v; } },
      { tab: 'control', type: 'choice', label: '터치 버튼', options: [[0, '자동'], [1, '항상 표시'], [2, '숨김']], get: function () { return btnIdx; }, set: function (v) { btnIdx = v; applyButtons(); } },
      { tab: 'control', type: 'toggle', label: '진동', get: function () { return vibOn; }, set: function (v) { vibOn = v; vib(40); } },
      { tab: 'game', type: 'choice', label: '난이도', options: [[0, '쉬움'], [1, '보통'], [2, '어려움']], when: function () { return !VS; }, get: function () { return diffIdx; }, set: function (v) { diffIdx = v; if (state === 'title') toTitle(); } },
      { tab: 'game', type: 'button', label: '기록 초기화', text: '지우기', danger: true, when: function () { return !VS; }, run: resetData },
      {tab:'game',type:'button',label:'대전 그만두기',text:'나가기',danger:true,close:true,when:()=>!!VS,run:()=>mp.leave()}
    ]
  });

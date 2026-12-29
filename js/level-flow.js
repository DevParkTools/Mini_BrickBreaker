'use strict';
function loadLevel() {
    let def = LEVELS[(level - 1) % LEVELS.length];
    let isBoss = def === BOSS_BAND;
    bossKind = Math.max(0, Math.floor(level / 6) - 1) % 6;
    if (mode === 1) {
      def = BOSS_BAND;
      isBoss = true;
      bossKind = (level - 1) % 6;
    } else if (mode === 2) {
      isBoss = level % 5 === 0;
      def = isBoss ? BOSS_BAND : genDef(level);
      bossKind = Math.max(0, level / 5 - 1) % 6;
    }
    turretCd = 3;
    rows = def.length;
    remaining = 0;
    bHp.fill(0);
    bFlash.fill(0);
    introT = 0;
    for (let r = 0; r < rows; r++) {
      const line = def[r];
      for (let c = 0; c < COLS; c++) {
        const ch = line.charCodeAt(c);
        const i = r * COLS + c;
        if (ch === 46) continue;
        if (ch === 83) {
          bType[i] = 6;
          bHp[i] = 2;
          remaining++;
        } else if (ch === 71) {
          bType[i] = 9;
          bHp[i] = 3;
          remaining++;
        } else if (ch === 66) {
          bType[i] = 8;
          bHp[i] = 1;
          remaining++;
        } else if (ch === 84) {
          bType[i] = 9;
          bHp[i] = 3;
          remaining++;
        } else if (ch === 81) {
          bType[i] = 10;
          bHp[i] = 1;
          remaining++;
        } else {
          bType[i] = ch - 48;
          bHp[i] = 1;
          remaining++;
        }
      }
    }
    baseSpeed = Math.min(460 + (level - 1) * 22, 700);
    drop = 0;
    dropTarget = 0;
    stepMax = Math.max(5, 11 - 0.4 * level) / DIFF_WALL[diffIdx];
    stepCd = stepMax;
    gy0 = gyBase;
    brickDanger = false;
    boss.a = isBoss;
    windCd = 18;
    gift = true;
    boss.max = Math.round((mode === 1 ? 18 + 6 * (level - 1) : (mode === 2 ? 24 + 6 * (level / 5 - 1) : 20 + 5 * Math.floor(level / 6))) * BOSS_HPM[bossKind]);
    boss.hp = boss.max;
    boss.x = FW / 2;
    boss.y = gy0 + bh * 2 + 5;
    boss.vx = 90;
    boss.inv = 0;
    boss.cd = 2.5;
    boss.flash = 0;
    stunT = 0;
    for (let i = 0; i < BULLET_MAX; i++) bullets[i].a = false;
    beamT = 0;
    levelText = mode === 1 ? '보스 ' + level + ' · ' + BOSS_NAME[bossKind] : (mode === 2 ? '웨이브 ' + level + (isBoss ? ' · ' + BOSS_NAME[bossKind] : '') : level + '일차' + (isBoss ? ' · ' + BOSS_NAME[bossKind] : ''));
    if (mode === 0 && level > unlocked) {
      unlocked = level;
      saveStage();
      refreshStage();
    }
  }

function serve() {
    for (let i = 0; i < MAX_BALLS; i++) balls[i].a = false;
    for (let i = 0; i < MAX_ITEMS; i++) items[i].a = false;
    const b = balls[0];
    b.a = true;
    b.x = padX;
    b.y = padY - BALL_R - 1;
    b.vx = 0;
    b.vy = 0;
    activeBalls = 1;
    slowT = 0;
    ramp = 0;
    aiT = 0;
    magT = 0;
    magHold = false;
    for (let i = 0; i < MAX_BALLS; i++) balls[i].st = 0;
    wideT = 0;
    hits = 0;
    combo = 1;
    barrierT = 0;
    fireT = 0;
    feverT = 0;
    windT = 0;
    state = 'ready';
  }

function launch() {
    if (VS && !VS.live) return;
    const b = balls[0];
    const ang = (Math.random() * 50 - 25) * Math.PI / 180;
    const s = effSpeed();
    b.vx = Math.sin(ang) * s;
    b.vy = -Math.cos(ang) * s;
    state = 'play';
    if (gift) {
      gift = false;
      spawnMulti();
      if (perkLv[2] > 0) fireT = Math.max(fireT, 4 * perkLv[2]);
      toastText = (boss.a ? BOSS_NAME[bossKind] + ' 등장! ' : '') + '새 지우개 세 개!';
      toastT = 1.6;
    }
    beep(520, 0.08, 'square', 0.05);
  }

function newGame() {
    score = 0;
    scoreText = '0';
    bricksBroken = 0;
    maxCombo = 1;
    playTime = 0;
    for (let i = 0; i < 6; i++) perkLv[i] = 0;
    skillG = 0;
    for (let i = 0; i < MAX_POPS; i++) pops[i].a = false;
    refreshPad();
    setLives(DIFF_LIVES[diffIdx]);
    level = mode === 0 ? startLevel : 1;
    loadLevel();
    padW = padBase;
    padX = FW / 2;
    targetX = null;
    serve();
  }

function loseLife() {
    vib(90);
    beep(220, 0.35, 'sawtooth', 0.07, 70);
    if (VS) {
      vsMiss();
      return;
    }
    setLives(lives - 1);
    if (lives <= 0) {
      state = 'over';
      recordScore();
      overText = (lastRank === 0 ? '신기록 ' : '점수 ') + score;
      overVals[0] = String(level);
      overVals[1] = bricksBroken + '개';
      overVals[2] = 'x' + maxCombo;
      const sec = Math.floor(playTime);
      overVals[3] = Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60);
      overBadge = lastRank === 0 ? '신기록!' : (lastRank > 0 ? '랭킹 ' + (lastRank + 1) + '위' : '');
      overT = 0;
      shownScore = -1;
      shownText = '0';
    } else {
      serve();
    }
  }

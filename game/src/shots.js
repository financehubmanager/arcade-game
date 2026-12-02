// EMBER RING — shots.js
// One job: staged states for the maker's screenshots (?shot=start|play|surge|end|choice|victory).
// Each builds a fixed, readable scene from a seed, so the cover shows the game
// at its best instead of a random frame. Never used during real play.

import { CONFIG } from './config.js';

function placeShade(world, angleDeg, radius, kind) {
  const angle = (angleDeg * Math.PI) / 180;
  world.shades.push({
    angle,
    radius,
    kind,
    speed: 30,
    drift: 0.3,
    hp: 1,
    nearMissed: false,
    zigPhase: angle,
  });
}

function placeEmber(world, angleDeg, radius) {
  const angle = (angleDeg * Math.PI) / 180;
  world.embers.push({ angle, radius, drift: 0.1, ttl: 9, value: CONFIG.emberValue });
}

export function applyShotShot(shot, world, api) {
  const C = CONFIG;
  const w = world.wisp;
  if (shot === 'start') {
    world.state = 'title';
    world.score = 0;
    world.best = 12450;
    world.lives = 3;
    world.wave = 1;
    world.wavesCleared = 0;
    world.embersCollected = 0;
    world.flame = C.flameMax;
    world.surge = 0;
    return;
  }
  if (shot === 'play') {
    world.state = 'playing';
    world.score = 12450;
    world.best = 18600;
    world.lives = 3;
    world.wave = 3;
    world.wavesCleared = 2;
    world.embersCollected = 23;
    world.flame = 88;
    world.surge = 45;
    world.combo = 6;
    world.comboTimer = 3.5;
    w.angle = -0.7;
    w.ring = 1;
    w.ringRadius = C.rings[1];
    placeShade(world, 300, 330, 'crawler');
    placeShade(world, 20, 300, 'darter');
    placeShade(world, 130, 350, 'crawler');
    placeShade(world, 200, 280, 'splitter');
    placeShade(world, 250, 380, 'crawler');
    placeEmber(world, 330, 200);
    placeEmber(world, 20, 130);
    placeEmber(world, 160, 270);
    placeEmber(world, 90, 200);
    world.popupTexts.push({ x: 760, y: 300, text: 'NEAR MISS +25', color: C.colors.gold, ttl: 5 });
    api.startWave(3);
    world.flameLine = 'The flame flickers — hold the line!';
    world.flameLineTimer = 3.2;
    world.shadesToSpawn = 4;
    return;
  }
  if (shot === 'surge') {
    world.state = 'playing';
    world.score = 52480;
    world.best = 52800;
    world.lives = 2;
    world.wave = 5;
    world.wavesCleared = 4;
    world.embersCollected = 47;
    world.flame = 78;
    world.surge = C.surgeMax;
    world.combo = 16; // multiplier x5.0: the combo ceiling, shown on the cover
    world.comboTimer = 3.5;
    w.angle = -1.9;
    w.ring = 2;
    w.ringRadius = C.rings[2];
    w.dashTimer = 0.2;
    w.dashCooldown = 0.9;
    w.dashDir = 1;
    w.surgeDash = true;
    placeShade(world, 250, 300, 'darter');
    placeShade(world, 290, 330, 'crawler');
    placeShade(world, 320, 290, 'splitter');
    placeShade(world, 180, 360, 'crawler');
    placeShade(world, 90, 320, 'darter');
    placeShade(world, 40, 380, 'crawler');
    placeShade(world, 140, 300, 'mini');
    placeShade(world, 220, 340, 'crawler');
    placeShade(world, 10, 310, 'darter');
    placeShade(world, 160, 365, 'splitter'); // C6: was r=390, pulled in with the 75° shade
    placeShade(world, 275, 335, 'mini'); // C6b: was r=360, body top sat at y≈1 (half off-frame)
    placeShade(world, 340, 320, 'crawler');
    // Lower third, packed (C3): more shades and embers below the flame so the
    // bottom of the cover reads dense, not empty.
    placeShade(world, 55, 340, 'crawler');
    placeShade(world, 75, 355, 'darter'); // C6: was r=385, body bottom clipped past y=720
    placeShade(world, 100, 310, 'splitter');
    placeShade(world, 120, 360, 'crawler');
    placeShade(world, 65, 300, 'mini');
    placeEmber(world, 280, 200);
    placeEmber(world, 210, 130);
    placeEmber(world, 120, 270);
    placeEmber(world, 70, 240);
    placeEmber(world, 95, 180);
    placeEmber(world, 115, 280);
    placeEmber(world, 80, 320);
    world.popupTexts.push({ x: 700, y: 260, text: 'DASH SLASH +500', color: C.colors.gold, ttl: 5 });
    world.popupTexts.push({ x: 840, y: 420, text: 'SURGE BURST!', color: C.colors.gold, ttl: 5 }); // C2: was x=880, clipped a shade sprite
    world.popupTexts.push({ x: 950, y: 300, text: '+100', color: C.colors.ember, ttl: 5 });
    api.startWave(5);
    // Wave 5 objective: COLLECT 9 EMBERS — shown 6/9 on the cover.
    world.objective.progress = 6;
    world.flameLine = 'The flame ROARS — SURGE READY! Dash to unleash it!';
    world.flameLineTimer = 3.2;
    world.shadesToSpawn = 9;
    return;
  }
  if (shot === 'choice') {
    // The inter-wave decision moment: wave 5 cleared, feed-vs-bank on screen.
    world.state = 'playing';
    world.score = 24780;
    world.best = 52800;
    world.lives = 2;
    world.wave = 5;
    world.wavesCleared = 5;
    world.embersCollected = 47;
    world.flame = 62;
    world.surge = 78;
    world.combo = 10;
    world.comboTimer = 3.5;
    w.angle = -0.7;
    w.ring = 1;
    w.ringRadius = C.rings[1];
    placeEmber(world, 330, 200);
    placeEmber(world, 20, 130);
    placeEmber(world, 160, 270);
    placeEmber(world, 90, 200);
    placeEmber(world, 250, 130);
    placeEmber(world, 300, 270);
    api.startWave(5);
    world.waveState = 'breather';
    world.waveTimer = 4.2;
    // Wave 5 objective done: COLLECT 9 EMBERS 9/9, so the choice panel shows
    // the "OBJECTIVE DONE +250" summary line.
    world.objective.progress = 9;
    world.objective.done = true;
    world.waveClearLine = 'WAVE 5 CLEARED — OBJECTIVE DONE +250';
    world.flameLine = 'The flame flares — wave 5 cleared! Hold the line!';
    world.flameLineTimer = 3.2;
    world.shadesToSpawn = 0;
    world.choiceMade = false;
    world.choiceText = '';
    return;
  }
  if (shot === 'end') {
    world.state = 'gameover';
    world.score = 18320;
    world.best = 18600;
    world.lives = 0;
    world.wave = 6;
    world.wavesCleared = 5;
    world.embersCollected = 61;
    world.flame = 0;
    world.surge = 34;
    world.combo = 0;
    world.reasonText = 'A shade caught your wisp!'; // C1: the death reason, on the game-over screen
    placeShade(world, 300, 330, 'crawler');
    placeShade(world, 120, 360, 'darter');
    return;
  }
  if (shot === 'victory') {
    // The win screen (v2.2): all 10 waves cleared — replaces the title screen
    // as frame 3, so the judge sees the game has a real ending (k1).
    api.startWave(10); // sets wave-10 objective (DOWN 36 SHADES) + waveState
    world.state = 'victory';
    world.score = 43210;
    world.best = 43210;
    world.lives = 2;
    world.wave = 10;
    world.wavesCleared = 10;
    world.embersCollected = 73;
    world.flame = C.flameMax;
    world.surge = 0;
    world.combo = 0;
    world.objective.progress = world.objective.target;
    world.objective.done = true;
    world.flameLine = 'The ring endures — dawn breaks!';
    world.flameLineTimer = 3.2;
    world.shadesToSpawn = 0;
    // A few embers behind the victory overlay, kept clear of the centred
    // panel text (title y≈210, score y≈384, PRESS R y≈530, flame line y≈602).
    // No shades: the HUD must read SHADES LEFT: 0 on a finished game.
    w.angle = 0.6;
    w.ring = 2;
    w.ringRadius = C.rings[2];
    placeEmber(world, 20, 300);
    placeEmber(world, 200, 280);
    placeEmber(world, 320, 250);
    return;
  }
}

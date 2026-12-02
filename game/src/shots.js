// EMBER RING — shots.js
// One job: staged states for the maker's screenshots (?shot=start|play|surge|end|choice).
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
    placeShade(world, 160, 390, 'splitter');
    placeShade(world, 275, 360, 'mini');
    placeShade(world, 340, 320, 'crawler');
    // Lower third, packed (C3): more shades and embers below the flame so the
    // bottom of the cover reads dense, not empty.
    placeShade(world, 55, 340, 'crawler');
    placeShade(world, 75, 385, 'darter');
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
    world.popupTexts.push({ x: 880, y: 420, text: 'SURGE BURST!', color: C.colors.gold, ttl: 5 });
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
}

// EMBER RING — world.js
// One job: the game's state and rules — the wisp, the flame, shades, embers,
// waves, collisions and scoring. It knows nothing about pixels or sound;
// it reports events (pickup, kill, hurt, wave, game over) and main.js plays them.

import { CONFIG } from './config.js';
import { mulberry32, range, pick } from './random.js';
import { flameLineFor } from './speech.js';

const TAU = Math.PI * 2;

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  return d;
}

function dist(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

export function createWorld(seed = 1) {
  const rng = mulberry32(seed);
  const C = CONFIG;

  const world = {
    state: 'title', // title | playing | gameover
    time: 0,
    score: 0,
    best: 0,
    lives: C.startLives,
    wave: 1,
    wavesCleared: 0, // waves fully cleared: the dots in the HUD checklist
    embersCollected: 0, // embers caught this run: the EMBERS counter
    flame: C.flameMax, // flame health 0–100: the FLAME gauge
    surge: 0, // surge meter 0–100: full = the next dash is a SURGE dash
    choiceMade: false, // the inter-wave choice was taken this breather
    choiceText: '',
    objective: null, // this wave's goal: {type, label, target, progress, done, failed}
    waveClearLine: '', // one-line wave-clear summary, shown in the choice panel
    flameLine: '', // what the flame is saying right now
    flameLineTimer: 0,
    combo: 0,
    comboTimer: 0,
    waveState: 'fight', // fight | breather
    waveTimer: 0,
    shadesToSpawn: 0,
    spawnTimer: 0,
    emberTimer: 1,
    shake: 0,
    flash: 0,
    flashReason: '',
    reasonText: '',
    reasonTimer: 0,
    popupTexts: [], // {x, y, text, color, ttl}
    stars: [],
    wisp: {
      angle: -Math.PI / 2,
      ring: 1,
      ringRadius: C.rings[1],
      dashTimer: 0,
      dashCooldown: 0,
      dashDir: 1,
      surgeDash: false, // this dash is a SURGE dash: wide shred radius
      invulnerable: 0,
      trail: [],
      alive: true,
      respawnTimer: 0,
    },
    shades: [], // {angle, radius, kind, speed, drift, hp, nearMissed, zigPhase}
    embers: [], // {angle, radius, drift, ttl, value}
    events: [], // drained by main.js each frame: {type, ...}
    seed,
  };

  for (let i = 0; i < 90; i += 1) {
    world.stars.push({
      x: rng() * C.width,
      y: rng() * C.height,
      r: range(rng, 0.6, 2.0),
      tw: range(rng, 0, TAU),
      sp: range(rng, 0.4, 1.6),
    });
  }

  function emit(type, data = {}) {
    world.events.push({ type, ...data });
  }

  function popup(x, y, text, color) {
    world.popupTexts.push({ x, y, text, color, ttl: 1.1 });
  }

  function wispPos() {
    return {
      x: C.centerX + Math.cos(world.wisp.angle) * world.wisp.ringRadius,
      y: C.centerY + Math.sin(world.wisp.angle) * world.wisp.ringRadius,
    };
  }

  function addCombo() {
    world.combo = Math.min(world.combo + 1, C.comboMax * 2);
    world.comboTimer = C.comboTimeout;
  }

  function multiplier() {
    return 1 + Math.floor(world.combo / 2) * C.comboStep;
  }

  function award(base, x, y, label) {
    const points = Math.round(base * multiplier());
    world.score += points;
    if (label) popup(x, y, `${label} +${points}`, C.colors.gold);
    return points;
  }

  function say(event, data = {}) {
    world.flameLine = flameLineFor(event, data);
    world.flameLineTimer = 3.2;
  }

  function addSurge(amount) {
    const wasReady = world.surge >= C.surgeMax;
    world.surge = Math.min(C.surgeMax, world.surge + amount);
    if (!wasReady && world.surge >= C.surgeMax) {
      say('surgeReady');
      emit('surgeReady');
    }
  }

  function objectiveFor(n) {
    // One goal per wave, rotating so every third wave plays differently:
    // kill the wave's shades, collect embers, or take no damage at all.
    if (n % 3 === 1) {
      const target = C.shadesPerWave(n);
      return { type: 'kill', label: `DOWN ${target} SHADES`, target, progress: 0, done: false, failed: false };
    }
    if (n % 3 === 2) {
      const target = C.objectiveCollectTarget(n);
      return { type: 'collect', label: `COLLECT ${target} EMBERS`, target, progress: 0, done: false, failed: false };
    }
    return { type: 'flawless', label: 'NO DAMAGE', target: 1, progress: 0, done: false, failed: false };
  }

  function checkObjective() {
    const o = world.objective;
    if (!o || o.done || o.failed) return;
    if (o.type === 'flawless') return; // flawless completes only at wave clear
    if (o.progress >= o.target) {
      o.done = true;
      world.score += C.objectiveBonus;
      popup(C.centerX, 150, `OBJECTIVE COMPLETE +${C.objectiveBonus}`, C.colors.gold);
      say('objective');
      emit('objective');
    }
  }

  function startWave(n) {
    world.wave = n;
    world.waveState = 'fight';
    world.objective = objectiveFor(n);
    world.waveClearLine = '';
    world.shadesToSpawn = C.shadesPerWave(n);
    world.spawnTimer = 0.4;
    say('waveStart', { wave: n });
    emit('wave', { wave: n });
  }

  function spawnShade() {
    const wave = world.wave;
    const roll = rng();
    let kind = 'crawler';
    if (wave >= 3 && roll < 0.22) kind = 'splitter';
    else if (wave >= 2 && roll < 0.5) kind = 'darter';
    const angle = rng() * TAU;
    const radius = 430 + rng() * 60;
    const speed = (C.shadeBaseSpeed + wave * C.shadeSpeedPerWave) * (kind === 'darter' ? 1.5 : 1);
    world.shades.push({
      angle,
      radius,
      kind,
      speed,
      drift: (rng() < 0.5 ? -1 : 1) * C.shadeOrbitDrift * range(rng, 0.5, 1.2),
      hp: kind === 'splitter' ? 2 : 1,
      nearMissed: false,
      zigPhase: rng() * TAU,
    });
  }

  function spawnEmber(angle, radius) {
    world.embers.push({
      angle: angle ?? rng() * TAU,
      radius: radius ?? range(rng, 90, 320),
      drift: (rng() < 0.5 ? -1 : 1) * range(rng, 0.05, 0.2),
      ttl: C.emberLifetime,
      value: C.emberValue,
    });
  }

  function loseLife(reason) {
    world.lives -= 1;
    world.combo = 0;
    world.comboTimer = 0;
    world.flash = C.flashOnHit;
    world.shake = C.shakeOnHit;
    world.flashReason = reason;
    world.reasonText = reason;
    world.reasonTimer = 2.2;
    // Any damage fails a NO DAMAGE objective for this wave.
    if (world.objective && world.objective.type === 'flawless') world.objective.failed = true;
    emit('hurt', { reason, lives: world.lives });
    if (world.lives <= 0) {
      world.state = 'gameover';
      world.best = Math.max(world.best, world.score);
      emit('gameover', { score: world.score, wave: world.wave });
    } else {
      world.wisp.invulnerable = C.hitInvulnerable;
    }
  }

  function killShade(shade, index, byDash) {
    world.shades.splice(index, 1);
    addCombo();
    // A dash kill counts toward a DOWN N SHADES objective.
    if (world.objective && world.objective.type === 'kill') {
      world.objective.progress += 1;
      checkObjective();
    }
    const pos = shadePos(shade);
    award(byDash ? C.dashKillValue : C.shadeKillValue, pos.x, pos.y, byDash ? 'DASH SLASH' : 'SHATTERED');
    emit('kill', { byDash });
    if (shade.kind === 'splitter') {
      for (let i = 0; i < 2; i += 1) {
        world.shades.push({
          angle: shade.angle + (i === 0 ? 0.25 : -0.25),
          radius: Math.max(shade.radius, 120),
          kind: 'mini',
          speed: shade.speed * 1.4,
          drift: shade.drift * -1.4,
          hp: 1,
          nearMissed: false,
          zigPhase: rng() * TAU,
        });
      }
    }
  }

  function shadePos(shade) {
    return {
      x: C.centerX + Math.cos(shade.angle) * shade.radius,
      y: C.centerY + Math.sin(shade.angle) * shade.radius,
    };
  }

  function updatePlaying(dt, input) {
    const w = world.wisp;
    world.time += dt;

    // Combo decay.
    if (world.combo > 0) {
      world.comboTimer -= dt;
      if (world.comboTimer <= 0) world.combo = 0;
    }

    // Wisp orbit + ring switching.
    if (w.alive) {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      let speed = C.wispOrbitSpeed;
      if (w.dashTimer > 0) {
        speed = C.dashSpeed;
        w.dashTimer -= dt;
        if (w.dashTimer <= 0) w.surgeDash = false;
      } else if (w.dashCooldown > 0) {
        w.dashCooldown -= dt;
      }
      if (input.wasPressed('dash') && w.dashCooldown <= 0 && w.dashTimer <= 0) {
        w.dashTimer = C.dashTime;
        w.dashCooldown = C.dashCooldown;
        w.dashDir = dir !== 0 ? dir : (w.dashDir || 1);
        if (world.surge >= C.surgeMax) {
          w.surgeDash = true;
          world.surge = 0;
          say('surge');
          emit('surge');
        }
        emit('dash');
      }
      const moveDir = w.dashTimer > 0 ? w.dashDir : dir;
      w.angle += moveDir * speed * dt;
      if (input.wasPressed('up')) w.ring = Math.max(0, w.ring - 1);
      if (input.wasPressed('down')) w.ring = Math.min(2, w.ring + 1);
      const target = C.rings[w.ring];
      w.ringRadius += (target - w.ringRadius) * Math.min(1, dt / C.ringSwitchTime);
      if (w.invulnerable > 0) w.invulnerable -= dt;
      const p = wispPos();
      w.trail.unshift({ x: p.x, y: p.y });
      if (w.trail.length > C.wispTrail) w.trail.pop();
    } else {
      w.respawnTimer -= dt;
      if (w.respawnTimer <= 0 && world.lives > 0) {
        w.alive = true;
        w.invulnerable = C.hitInvulnerable;
        w.trail = [];
      }
    }

    // Spawning.
    if (world.waveState === 'fight') {
      if (world.shadesToSpawn > 0) {
        world.spawnTimer -= dt;
        if (world.spawnTimer <= 0) {
          spawnShade();
          world.shadesToSpawn -= 1;
          const interval = Math.max(
            C.shadeMinInterval,
            C.shadeSpawnInterval - (world.wave - 1) * C.shadeSpawnShrink,
          );
          world.spawnTimer = interval * range(rng, 0.7, 1.3);
        }
      } else if (world.shades.length === 0) {
        world.waveState = 'breather';
        world.waveTimer = C.waveBreather;
        world.wavesCleared = world.wave;
        world.choiceMade = false;
        world.choiceText = '';
        // The wave is cleared: a NO DAMAGE objective completes here, and
        // the choice panel gets its one-line summary of the objective.
        const o = world.objective;
        if (o && o.type === 'flawless' && !o.failed && !o.done) {
          o.done = true;
          o.progress = 1;
          world.score += C.objectiveBonus;
          popup(C.centerX, 150, `OBJECTIVE COMPLETE +${C.objectiveBonus}`, C.colors.gold);
          say('objective');
          emit('objective');
        }
        if (o) {
          world.waveClearLine = o.done
            ? `WAVE ${world.wave} CLEARED — OBJECTIVE DONE +${C.objectiveBonus}`
            : o.failed
              ? `WAVE ${world.wave} CLEARED — OBJECTIVE FAILED (${o.label})`
              : `WAVE ${world.wave} CLEARED — OBJECTIVE MISSED (${o.label} ${o.progress}/${o.target})`;
        } else {
          world.waveClearLine = `WAVE ${world.wave} CLEARED!`;
        }
        for (let i = 0; i < 6; i += 1) spawnEmber();
        say('waveclear', { wave: world.wave });
        emit('waveclear', { wave: world.wave });
      }
    } else {
      // The inter-wave choice: [1] feed the flame, [2] bank the score.
      if (!world.choiceMade) {
        if (input.wasPressed('choice1')) {
          world.choiceMade = true;
          if (world.lives >= C.maxLives) {
            world.choiceText = 'LIVES FULL — SCORE KEPT';
            say('feedFull');
          } else if (world.score < C.feedCost) {
            world.choiceText = `NEED ${C.feedCost} PTS — SCORE KEPT`;
            say('feedPoor');
          } else {
            world.score -= C.feedCost;
            world.lives += 1;
            world.flame = C.flameMax;
            world.choiceText = 'FED THE FLAME — +1 LIFE';
            say('feed');
            emit('feed');
          }
        } else if (input.wasPressed('choice2')) {
          world.choiceMade = true;
          world.choiceText = 'BANKED — SCORE KEPT';
          say('bank');
          emit('bank');
        }
      }
      world.waveTimer -= dt;
      if (world.waveTimer <= 0) {
        if (world.wave >= C.totalWaves) {
          world.state = 'victory';
          world.best = Math.max(world.best, world.score);
          say('victory');
          emit('victory', { score: world.score, wave: world.wave });
        } else {
          startWave(world.wave + 1);
        }
      }
    }

    // Embers drift in.
    world.emberTimer -= dt;
    if (world.emberTimer <= 0) {
      spawnEmber();
      world.emberTimer = C.emberSpawnInterval * range(rng, 0.7, 1.4);
    }
    for (let i = world.embers.length - 1; i >= 0; i -= 1) {
      const e = world.embers[i];
      e.angle += e.drift * dt;
      e.ttl -= dt;
      if (e.ttl <= 0) world.embers.splice(i, 1);
    }

    // Shades spiral toward the flame.
    const wp = wispPos();
    for (let i = world.shades.length - 1; i >= 0; i -= 1) {
      const s = world.shades[i];
      s.radius -= s.speed * dt;
      s.angle += s.drift * dt;
      if (s.kind === 'darter') {
        s.angle += Math.sin(world.time * 3 + s.zigPhase) * 0.9 * dt;
      }
      const sp = shadePos(s);

      // Reached the flame: the flame burns before a life is lost.
      if (s.radius <= C.flameRadius + 8) {
        world.shades.splice(i, 1);
        if (w.alive) {
          w.alive = false;
          w.respawnTimer = 1.0;
        }
        // A shade reaching the flame is damage: it fails NO DAMAGE too.
        if (world.objective && world.objective.type === 'flawless') world.objective.failed = true;
        world.flame -= C.flameHitDamage;
        popup(C.centerX, C.centerY - 70, `FLAME -${C.flameHitDamage}`, C.colors.danger);
        if (world.flame <= 0) {
          world.flame = C.flameMax;
          loseLife('The flame guttered out!');
        } else {
          say('flameHurt');
          emit('flameHurt');
        }
        continue;
      }

      // Touching the wisp: lose a life, with the reason on screen.
      if (w.alive && w.invulnerable <= 0) {
        const d = dist(wp.x, wp.y, sp.x, sp.y);
        const touchR = C.wispRadius + (s.kind === 'mini' ? C.miniShadeRadius : C.shadeRadius);
        if (d < touchR) {
          world.shades.splice(i, 1);
          w.alive = false;
          w.respawnTimer = 1.0;
          loseLife('A shade caught your wisp!');
          continue;
        }
        // Near miss: danger passed close, and the game pays for the risk.
        if (!s.nearMissed && d < C.nearMissRadius + touchR) {
          s.nearMissed = true;
          addCombo();
          addSurge(C.surgeNearMiss);
          award(C.nearMissValue, wp.x, wp.y - 24, 'NEAR MISS');
          say('nearmiss');
          emit('nearmiss');
        }
      }

      // Dash shreds shades it passes through — a SURGE dash shreds wide.
      if (w.alive && w.dashTimer > 0) {
        const d = dist(wp.x, wp.y, sp.x, sp.y);
        const killR = (w.surgeDash ? C.surgeDashRadius : C.dashKillRadius) + C.shadeRadius;
        if (d < killR) {
          const surgeDash = w.surgeDash;
          killShade(s, i, true);
          if (!surgeDash) addSurge(C.surgeDashKill);
        }
      }
    }

    // Ember pickup.
    if (w.alive) {
      for (let i = world.embers.length - 1; i >= 0; i -= 1) {
        const e = world.embers[i];
        const ep = {
          x: C.centerX + Math.cos(e.angle) * e.radius,
          y: C.centerY + Math.sin(e.angle) * e.radius,
        };
        if (dist(wp.x, wp.y, ep.x, ep.y) < C.wispRadius + C.emberRadius + 6) {
          world.embers.splice(i, 1);
          world.embersCollected += 1;
          // An ember counts toward a COLLECT N EMBERS objective.
          if (world.objective && world.objective.type === 'collect') {
            world.objective.progress += 1;
            checkObjective();
          }
          world.flame = Math.min(C.flameMax, world.flame + C.flameHealPerEmber);
          addCombo();
          addSurge(C.surgeEmber);
          award(e.value, ep.x, ep.y, null);
          popup(ep.x, ep.y - 18, `+${Math.round(e.value * multiplier())}`, C.colors.ember);
          emit('pickup', { combo: world.combo });
        }
      }
    }

    // Decay popups, shake, flash, reason text.
    for (let i = world.popupTexts.length - 1; i >= 0; i -= 1) {
      world.popupTexts[i].ttl -= dt;
      world.popupTexts[i].y -= 26 * dt;
      if (world.popupTexts[i].ttl <= 0) world.popupTexts.splice(i, 1);
    }
    if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 30);
    if (world.flash > 0) world.flash -= dt;
    if (world.reasonTimer > 0) world.reasonTimer -= dt;
    if (world.flameLineTimer > 0) world.flameLineTimer -= dt;
  }

  function update(dt, input) {
    for (const s of world.stars) {
      s.tw += dt * s.sp;
    }
    if (world.state === 'playing') updatePlaying(dt, input);
    else world.time += dt;
  }

  function startGame() {
    world.state = 'playing';
    world.score = 0;
    world.lives = C.startLives;
    world.wave = 1;
    world.wavesCleared = 0;
    world.embersCollected = 0;
    world.flame = C.flameMax;
    world.surge = 0;
    world.choiceMade = false;
    world.choiceText = '';
    world.flameLine = '';
    world.flameLineTimer = 0;
    world.combo = 0;
    world.comboTimer = 0;
    world.shades = [];
    world.embers = [];
    world.popupTexts = [];
    world.wisp.angle = -Math.PI / 2;
    world.wisp.ring = 1;
    world.wisp.ringRadius = C.rings[1];
    world.wisp.alive = true;
    world.wisp.invulnerable = 0;
    world.wisp.trail = [];
    world.wisp.dashTimer = 0;
    world.wisp.dashCooldown = 0;
    world.wisp.surgeDash = false;
    for (let i = 0; i < 4; i += 1) spawnEmber();
    startWave(1);
  }

  function toGameOver() {
    world.state = 'gameover';
  }

  return {
    world,
    update,
    startGame,
    toGameOver,
    wispPos,
    shadePos,
    multiplier,
    startWave,
    spawnShade,
    spawnEmber,
    loseLife,
    emit,
  };
}

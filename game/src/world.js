// EMBER RING — world.js
// One job: the game's state and rules — the wisp, the flame, shades, embers,
// waves, collisions and scoring. It knows nothing about pixels or sound;
// it reports events (pickup, kill, hurt, wave, game over) and main.js plays them.

import { CONFIG } from './config.js';
import { mulberry32, range, pick } from './random.js';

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

  function startWave(n) {
    world.wave = n;
    world.waveState = 'fight';
    world.shadesToSpawn = C.shadesPerWave(n);
    world.spawnTimer = 0.4;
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
      } else if (w.dashCooldown > 0) {
        w.dashCooldown -= dt;
      }
      if (input.wasPressed('dash') && w.dashCooldown <= 0 && w.dashTimer <= 0) {
        w.dashTimer = C.dashTime;
        w.dashCooldown = C.dashCooldown;
        w.dashDir = dir !== 0 ? dir : (w.dashDir || 1);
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
        for (let i = 0; i < 6; i += 1) spawnEmber();
        emit('waveclear', { wave: world.wave });
      }
    } else {
      world.waveTimer -= dt;
      if (world.waveTimer <= 0) startWave(world.wave + 1);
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

      // Reached the flame: the flame loses a life.
      if (s.radius <= C.flameRadius + 8) {
        world.shades.splice(i, 1);
        if (w.alive) {
          w.alive = false;
          w.respawnTimer = 1.0;
        }
        loseLife('A shade reached the flame!');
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
          award(C.nearMissValue, wp.x, wp.y - 24, 'NEAR MISS');
          emit('nearmiss');
        }
      }

      // Dash shreds shades it passes through.
      if (w.alive && w.dashTimer > 0) {
        const d = dist(wp.x, wp.y, sp.x, sp.y);
        if (d < C.dashKillRadius + C.shadeRadius) {
          killShade(s, i, true);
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
          addCombo();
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

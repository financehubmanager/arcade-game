// EMBER RING — main.js
// One job: the game loop and the state machine (title -> playing -> gameover).
// It wires input, audio, world and render together and nothing else.

import { CONFIG } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld } from './world.js';
import { render } from './render.js';
import { applyShotShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1');
const shot = params.get('shot');

const input = createInput();
const audio = createAudio();
const { world, update, startGame, wispPos, multiplier, startWave } = createWorld(seed);

try {
  world.best = Number(window.localStorage.getItem('ember-ring-best') || '0');
} catch {
  world.best = 0;
}

if (shot) {
  applyShotShot(shot, world, { startWave });
  // Staged shots freeze the scene for the screenshot: no live update.
  render(ctx, world);
} else {
  let last = performance.now();

  function drainEvents() {
    for (const event of world.events) {
      if (event.type === 'pickup') audio.pickup(event.combo || 0);
      else if (event.type === 'dash') audio.dash();
      else if (event.type === 'kill') audio.kill();
      else if (event.type === 'nearmiss') audio.nearMiss();
      else if (event.type === 'hurt') audio.hurt();
      else if (event.type === 'wave') audio.wave();
      else if (event.type === 'feed' || event.type === 'bank') audio.feed();
      else if (event.type === 'objective') audio.feed(); // warm chord for the +250 bonus
      else if (event.type === 'surgeReady' || event.type === 'surge') audio.surge();
      else if (event.type === 'gameover' || event.type === 'victory') {
        audio.gameOver();
        try {
          window.localStorage.setItem('ember-ring-best', String(world.best));
        } catch {
          // Storage unavailable: the best score just lives for this session.
        }
      }
    }
    world.events.length = 0;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (input.wasPressed('mute')) {
      const muted = audio.toggleMute();
      document.getElementById('mute-note').textContent = muted ? 'MUTED — press M to unmute' : '';
    }
    if (world.state === 'title' && input.wasPressed('confirm')) {
      audio.unlock();
      startGame();
    } else if (world.state === 'gameover' && input.wasPressed('restart')) {
      audio.unlock();
      startGame();
    } else if (world.state === 'victory' && input.wasPressed('restart')) {
      audio.unlock();
      startGame();
    } else if (world.state === 'playing' && input.wasPressed('confirm')) {
      audio.unlock();
    }

    update(dt, input);
    drainEvents();
    render(ctx, world);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

// Exposed for the maker's playtests: window.__ember.world and .startGame.
window.__ember = { world, startGame, startWave, wispPos, multiplier };

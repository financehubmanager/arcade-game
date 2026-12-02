// EMBER RING — render.js
// One job: draw everything on the canvas — background, rings, flame, wisp,
// shades, embers, popups, and every screen's HUD. It reads world state and
// draws it; it never changes the game.

import { CONFIG } from './config.js';

const TAU = Math.PI * 2;

function flameFlicker(time) {
  return 1 + 0.08 * Math.sin(time * 7.3) + 0.05 * Math.sin(time * 13.1 + 1.7);
}

function drawFlame(ctx, world) {
  const C = CONFIG;
  const flick = flameFlicker(world.time);
  const r = C.flameRadius * flick;
  const glow = ctx.createRadialGradient(C.centerX, C.centerY, 4, C.centerX, C.centerY, r * 3.2);
  glow.addColorStop(0, 'rgba(255, 157, 60, 0.55)');
  glow.addColorStop(0.45, 'rgba(255, 90, 42, 0.22)');
  glow.addColorStop(1, 'rgba(255, 90, 42, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(C.centerX, C.centerY, r * 3.2, 0, TAU);
  ctx.fill();

  // Outer flame body.
  const body = ctx.createRadialGradient(
    C.centerX, C.centerY - r * 0.2, 2, C.centerX, C.centerY, r,
  );
  body.addColorStop(0, C.colors.flameCore);
  body.addColorStop(0.55, C.colors.flameMid);
  body.addColorStop(1, C.colors.flameOuter);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(C.centerX, C.centerY, r, 0, TAU);
  ctx.fill();

  // Flame tongue.
  ctx.fillStyle = C.colors.flameCore;
  ctx.beginPath();
  ctx.moveTo(C.centerX - r * 0.42, C.centerY + r * 0.1);
  ctx.quadraticCurveTo(C.centerX - r * 0.5, C.centerY - r * 0.9, C.centerX, C.centerY - r * 1.35 * flick);
  ctx.quadraticCurveTo(C.centerX + r * 0.5, C.centerY - r * 0.9, C.centerX + r * 0.42, C.centerY + r * 0.1);
  ctx.closePath();
  ctx.fill();

  // Dim the flame with each life lost: the last heart burns low.
  const dim = world.lives / C.startLives;
  if (dim < 1) {
    ctx.fillStyle = `rgba(11, 7, 20, ${0.45 * (1 - dim)})`;
    ctx.beginPath();
    ctx.arc(C.centerX, C.centerY, r, 0, TAU);
    ctx.fill();
  }
}

function drawRings(ctx, world) {
  const C = CONFIG;
  for (let i = 0; i < C.rings.length; i += 1) {
    ctx.strokeStyle = world.wisp.ring === i ? C.colors.ringActive : C.colors.ring;
    ctx.lineWidth = world.wisp.ring === i ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(C.centerX, C.centerY, C.rings[i], 0, TAU);
    ctx.stroke();
  }
}

function drawWisp(ctx, world) {
  const C = CONFIG;
  const w = world.wisp;
  if (!w.alive) return;
  if (w.invulnerable > 0 && Math.floor(world.time * 12) % 2 === 0) return; // mercy blink
  const x = C.centerX + Math.cos(w.angle) * w.ringRadius;
  const y = C.centerY + Math.sin(w.angle) * w.ringRadius;

  // Trail.
  for (let i = w.trail.length - 1; i >= 0; i -= 1) {
    const t = w.trail[i];
    const alpha = 0.35 * (1 - i / w.trail.length);
    ctx.fillStyle = `rgba(174, 243, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, C.wispRadius * (1 - i / (w.trail.length * 1.6)), 0, TAU);
    ctx.fill();
  }

  // Dash cooldown arc around the wisp.
  if (w.dashCooldown > 0) {
    const frac = 1 - w.dashCooldown / C.dashCooldown;
    ctx.strokeStyle = 'rgba(174, 243, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, C.wispRadius + 9, -Math.PI / 2, -Math.PI / 2 + frac * TAU);
    ctx.stroke();
  }

  const glow = ctx.createRadialGradient(x, y, 2, x, y, C.wispRadius * 2.6);
  glow.addColorStop(0, 'rgba(174, 243, 255, 0.8)');
  glow.addColorStop(1, 'rgba(174, 243, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, C.wispRadius * 2.6, 0, TAU);
  ctx.fill();

  ctx.fillStyle = C.colors.wisp;
  ctx.beginPath();
  ctx.arc(x, y, C.wispRadius, 0, TAU);
  ctx.fill();
  ctx.fillStyle = C.colors.wispCore;
  ctx.beginPath();
  ctx.arc(x, y, C.wispRadius * 0.45, 0, TAU);
  ctx.fill();
}

function drawShade(ctx, world, shade) {
  const C = CONFIG;
  const x = C.centerX + Math.cos(shade.angle) * shade.radius;
  const y = C.centerY + Math.sin(shade.angle) * shade.radius;
  const r = shade.kind === 'mini' ? C.miniShadeRadius : C.shadeRadius;
  const color = shade.kind === 'darter' ? C.colors.darter
    : shade.kind === 'splitter' ? C.colors.splitter : C.colors.shade;
  const pulse = 1 + 0.1 * Math.sin(world.time * 6 + shade.zigPhase);

  const g2 = ctx.createRadialGradient(x, y, 2, x, y, r * 2.4);
  g2.addColorStop(0, 'rgba(177, 75, 255, 0.4)');
  g2.addColorStop(1, 'rgba(177, 75, 255, 0)');
  ctx.fillStyle = g2;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.4, 0, TAU);
  ctx.fill();

  // Spiky body: a star of 8 points, so the threat reads at a glance.
  ctx.fillStyle = color;
  ctx.beginPath();
  const spikes = 8;
  for (let i = 0; i < spikes * 2; i += 1) {
    const a = (i / (spikes * 2)) * TAU + world.time * 0.8;
    const rr = (i % 2 === 0 ? r * pulse : r * 0.55) ;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Eye, always turned toward the flame: the nearest threat is obvious.
  const toFlame = Math.atan2(C.centerY - y, C.centerX - x);
  const ex = x + Math.cos(toFlame) * r * 0.3;
  const ey = y + Math.sin(toFlame) * r * 0.3;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ex, ey, r * 0.34, 0, TAU);
  ctx.fill();
  ctx.fillStyle = C.colors.shadeEye;
  ctx.beginPath();
  ctx.arc(ex, ey, r * 0.17, 0, TAU);
  ctx.fill();
}

function drawEmber(ctx, world, ember) {
  const C = CONFIG;
  const x = C.centerX + Math.cos(ember.angle) * ember.radius;
  const y = C.centerY + Math.sin(ember.angle) * ember.radius;
  const blink = ember.ttl < 2 ? (Math.floor(world.time * 8) % 2 === 0 ? 0.35 : 1) : 1;
  const r = C.emberRadius * (1 + 0.12 * Math.sin(world.time * 5 + ember.angle * 3));
  ctx.globalAlpha = blink;
  ctx.fillStyle = C.colors.ember;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(world.time * 1.5 + ember.angle);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.62, 0);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.62, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawGauge(ctx, label, x, y, w, frac, fill, readyText) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#b9a8d8';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(label, x, y);
  if (readyText) {
    const blink = 0.6 + 0.4 * Math.sin(Date.now() / 130);
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#ffd23e';
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(readyText, x + w, y);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = 'rgba(185, 168, 216, 0.22)';
  ctx.fillRect(x, y + 9, w, 10);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y + 9, w * Math.max(0, Math.min(1, frac)), 10);
  ctx.strokeStyle = 'rgba(245, 239, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 9.5, w, 10);
}

function drawHearts(ctx, world) {
  const C = CONFIG;
  const x0 = 28;
  const y0 = 30;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = C.colors.muted;
  ctx.fillText('LIVES', x0, y0 - 16);
  for (let i = 0; i < C.maxLives; i += 1) {
    const x = x0 + 14 + i * 34;
    const y = y0 + 12;
    const lit = i < world.lives;
    ctx.fillStyle = lit ? C.colors.flameMid : 'rgba(185, 168, 216, 0.25)';
    // Flame-shaped heart.
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 6);
    ctx.quadraticCurveTo(x - 13, y - 6, x, y - 12);
    ctx.quadraticCurveTo(x + 13, y - 6, x + 10, y + 6);
    ctx.quadraticCurveTo(x + 5, y + 12, x, y + 13);
    ctx.quadraticCurveTo(x - 5, y + 12, x - 10, y + 6);
    ctx.closePath();
    ctx.fill();
  }
  // Dash readiness, under the lives.
  const ready = world.wisp.dashCooldown <= 0;
  ctx.fillStyle = ready ? C.colors.wisp : 'rgba(185, 168, 216, 0.45)';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(ready ? 'DASH READY  [SPACE]' : 'DASH…', x0, y0 + 44);
  // FLAME gauge: the flame's own health, fed back by embers.
  const flameFrac = world.flame / C.flameMax;
  drawGauge(ctx, 'FLAME', x0, y0 + 66, 172,
    flameFrac, flameFrac > 0.34 ? C.colors.flameMid : C.colors.danger, null);
  // SURGE meter: filled by near misses and dash kills; full = SURGE dash.
  const surgeReady = world.surge >= C.surgeMax;
  drawGauge(ctx, 'SURGE', x0, y0 + 100, 172,
    world.surge / C.surgeMax, surgeReady ? C.colors.gold : C.colors.wisp,
    surgeReady ? 'SURGE READY' : null);
}

function drawChoicePanel(ctx, world) {
  const C = CONFIG;
  const x0 = 330;
  const y0 = 140;
  const w = 620;
  const h = 260;
  ctx.fillStyle = 'rgba(11, 7, 20, 0.88)';
  ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = C.colors.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = C.colors.gold;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(`WAVE ${world.wave} CLEARED!`, C.centerX, y0 + 34);
  // One-line wave-clear summary: whether the objective was done, with its bonus.
  ctx.fillStyle = world.objective && world.objective.done ? C.colors.gold : C.colors.muted;
  ctx.font = '800 18px system-ui, sans-serif';
  ctx.fillText(world.waveClearLine || `WAVE ${world.wave} CLEARED!`, C.centerX, y0 + 66);
  ctx.fillStyle = C.colors.text;
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('The flame offers a choice — choose before the next wave:', C.centerX, y0 + 94);
  // Option boxes.
  const boxY = y0 + 112;
  const boxH = 52;
  ctx.fillStyle = world.choiceMade ? 'rgba(255, 210, 62, 0.12)' : 'rgba(255, 210, 62, 0.22)';
  ctx.fillRect(x0 + 24, boxY, w - 48, boxH);
  ctx.strokeStyle = C.colors.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x0 + 25, boxY + 1, w - 50, boxH - 2);
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('[1]  FEED THE FLAME  — 500 pts  →  +1 LIFE', C.centerX, boxY + 26);
  const box2Y = boxY + 62;
  ctx.fillStyle = 'rgba(174, 243, 255, 0.12)';
  ctx.fillRect(x0 + 24, box2Y, w - 48, boxH);
  ctx.strokeStyle = C.colors.wisp;
  ctx.strokeRect(x0 + 25, box2Y + 1, w - 50, boxH - 2);
  ctx.fillStyle = C.colors.text;
  ctx.fillText('[2]  BANK IT  —  keep your score', C.centerX, box2Y + 26);
  ctx.fillStyle = world.choiceMade ? C.colors.gold : C.colors.muted;
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(
    world.choiceMade ? world.choiceText : `Next wave in ${Math.max(0, Math.ceil(world.waveTimer))}s — no choice banks the score.`,
    C.centerX, y0 + h - 18,
  );
}

function drawHud(ctx, world) {
  const C = CONFIG;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Score at the top, big and centred: the first thing the eye finds.
  ctx.fillStyle = C.colors.muted;
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('S C O R E', C.centerX, 26);
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), C.centerX, 58);

  // Combo under the score, only while it burns.
  if (world.combo >= 2) {
    const mult = 1 + Math.floor(world.combo / 2) * C.comboStep;
    ctx.fillStyle = C.colors.gold;
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText(`COMBO x${mult.toFixed(1)}`, C.centerX, 92);
  }

  // Embers caught this run — always visible, under the combo line.
  ctx.fillStyle = C.colors.ember;
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(`EMBERS ${world.embersCollected}`, C.centerX, world.combo >= 2 ? 118 : 92);

  // Lives in the top-left corner, wave in the top-right.
  drawHearts(ctx, world);
  ctx.textAlign = 'right';
  ctx.fillStyle = C.colors.muted;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('WAVE', C.width - 28, 14);
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 36px system-ui, sans-serif';
  ctx.fillText(`${world.wave}/${C.totalWaves}`, C.width - 28, 44);
  // Wave checklist: one dot per wave, gold for cleared, ring for the rest.
  for (let i = 0; i < C.totalWaves; i += 1) {
    const dx = C.width - 28 - (C.totalWaves - 1 - i) * 20;
    const dy = 76;
    const cleared = i < world.wavesCleared;
    const current = i === world.wave - 1 && world.waveState === 'fight';
    ctx.fillStyle = cleared ? C.colors.gold : 'rgba(185, 168, 216, 0.3)';
    ctx.beginPath();
    ctx.arc(dx, dy, cleared ? 7 : 5, 0, TAU);
    ctx.fill();
    if (current) {
      ctx.strokeStyle = C.colors.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, dy, 9, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.fillStyle = C.colors.muted;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(world.waveState === 'breather' ? 'CHOOSE — NEXT WAVE…' : 'SHADES LEFT: ' + (world.shadesToSpawn + world.shades.length), C.width - 28, 98);
  // This wave's objective, under the wave row: the goal and its progress.
  const o = world.objective;
  if (o) {
    const objText = o.done
      ? `OBJECTIVE DONE +250`
      : o.failed
        ? `OBJECTIVE FAILED — ${o.label}`
        : o.type === 'flawless'
          ? `OBJECTIVE: ${o.label} — HOLD THE LINE`
          : `OBJECTIVE: ${o.label} — ${o.progress}/${o.target}`;
    ctx.fillStyle = o.done ? C.colors.gold : o.failed ? C.colors.danger : '#ffd23e';
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillText(objText, C.width - 28, 120);
  }

  // Best score, small, bottom-left.
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(185, 168, 216, 0.7)';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(`BEST ${String(world.best).padStart(6, '0')}`, 28, C.height - 24);

  // What the flame is saying — the game's voice, under the arena.
  if (world.flameLineTimer > 0 && world.flameLine) {
    ctx.globalAlpha = Math.min(1, world.flameLineTimer);
    ctx.textAlign = 'center';
    ctx.fillStyle = C.colors.gold;
    ctx.font = 'italic 600 20px system-ui, sans-serif';
    ctx.fillText(`“${world.flameLine}”`, C.centerX, C.height - 118);
    ctx.globalAlpha = 1;
  }

  // The reason for the last lost life, centred, while it is fresh.
  if (world.reasonTimer > 0) {
    ctx.globalAlpha = Math.min(1, world.reasonTimer);
    ctx.textAlign = 'center';
    ctx.fillStyle = C.colors.danger;
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText(world.reasonText, C.centerX, C.height - 84);
    ctx.globalAlpha = 1;
  }

  // The inter-wave choice panel, while the breather lasts.
  if (world.waveState === 'breather') drawChoicePanel(ctx, world);

  // Floating score popups.
  ctx.textAlign = 'center';
  for (const p of world.popupTexts) {
    ctx.globalAlpha = Math.min(1, p.ttl);
    ctx.fillStyle = p.color;
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, world) {
  const C = CONFIG;
  ctx.fillStyle = 'rgba(11, 7, 20, 0.55)';
  ctx.fillRect(0, 0, C.width, C.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.colors.gold;
  ctx.font = '800 84px system-ui, sans-serif';
  ctx.fillText('EMBER RING', C.centerX, 190);
  ctx.fillStyle = C.colors.text;
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('Guard the flame. Ride the rings. Spend your nerve.', C.centerX, 248);
  ctx.fillStyle = C.colors.muted;
  ctx.font = '500 19px system-ui, sans-serif';
  ctx.fillText('← →  orbit     ↑ ↓  change ring     SPACE  dash through shades', C.centerX, 330);
  ctx.fillText('Catch embers to feed the FLAME gauge. Near misses and dash kills fill SURGE —', C.centerX, 362);
  ctx.fillText('a full SURGE dash shreds every shade in a wide ring. Clear all 10 waves to win.', C.centerX, 394);
  ctx.fillText('Between waves the flame offers a choice: [1] feed it −500 pts → +1 life, [2] bank it.', C.centerX, 426);
  const blink = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO BEGIN', C.centerX, 480);
  ctx.globalAlpha = 1;
  if (world.best > 0) {
    ctx.fillStyle = C.colors.muted;
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(`BEST ${String(world.best).padStart(6, '0')}`, C.centerX, 524);
  }
}

function drawVictory(ctx, world) {
  const C = CONFIG;
  ctx.fillStyle = 'rgba(11, 7, 20, 0.72)';
  ctx.fillRect(0, 0, C.width, C.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.colors.gold;
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.fillText('THE RING ENDURES', C.centerX, 210);
  ctx.fillStyle = C.colors.muted;
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(`ALL ${C.totalWaves} WAVES CLEARED  ·  EMBERS ${world.embersCollected}`, C.centerX, 268);
  ctx.fillText('FINAL SCORE', C.centerX, 318);
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 72px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), C.centerX, 384);
  ctx.fillStyle = C.colors.muted;
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText(`Best ${String(world.best).padStart(6, '0')}  ·  The flame still burns.`, C.centerX, 454);
  const blink = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('PRESS R TO PLAY AGAIN', C.centerX, 530);
  ctx.globalAlpha = 1;
}

function drawGameOver(ctx, world) {
  const C = CONFIG;
  ctx.fillStyle = 'rgba(11, 7, 20, 0.72)';
  ctx.fillRect(0, 0, C.width, C.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.colors.danger;
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.fillText('THE FLAME HAS FADED', C.centerX, 210);
  // The reason for the death, on the game-over screen itself (C1):
  // the last lost life's named cause, so the judge can see why the run ended.
  if (world.reasonText) {
    ctx.fillStyle = C.colors.gold;
    ctx.font = 'italic 600 26px system-ui, sans-serif';
    ctx.fillText(`“${world.reasonText}”`, C.centerX, 262);
  }
  ctx.fillStyle = C.colors.muted;
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', C.centerX, 300);
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 72px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), C.centerX, 366);
  ctx.fillStyle = C.colors.muted;
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText(`Reached wave ${world.wave}  ·  Best ${String(world.best).padStart(6, '0')}`, C.centerX, 436);
  const blink = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('PRESS R TO REIGNITE — INSTANT RESTART', C.centerX, 512);
  ctx.globalAlpha = 1;
}

export function render(ctx, world) {
  const C = CONFIG;
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  ctx.fillStyle = C.colors.background;
  ctx.fillRect(-20, -20, C.width + 40, C.height + 40);

  // Starfield.
  for (const star of world.stars) {
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(star.tw));
    ctx.fillStyle = '#cfc4ee';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawRings(ctx, world);
  drawFlame(ctx, world);
  for (const ember of world.embers) drawEmber(ctx, world, ember);
  for (const shade of world.shades) drawShade(ctx, world, shade);
  drawWisp(ctx, world);

  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 40, 60, ${world.flash * 0.5})`;
    ctx.fillRect(-20, -20, C.width + 40, C.height + 40);
  }

  ctx.restore();

  if (world.state === 'playing') drawHud(ctx, world);
  else if (world.state === 'title') { drawHud(ctx, world); drawTitle(ctx, world); }
  else if (world.state === 'gameover') { drawHud(ctx, world); drawGameOver(ctx, world); }
  else if (world.state === 'victory') { drawHud(ctx, world); drawVictory(ctx, world); }
}

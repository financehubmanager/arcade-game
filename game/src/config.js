// EMBER RING — config.js
// One job: every tunable number of the game in one place, so balance lives here
// and nowhere else. No other module hard-codes a tuning value.

export const CONFIG = {
  width: 1280,
  height: 720,
  centerX: 640,
  centerY: 360,

  // The three orbit rings the wisp can ride, in pixels from the flame.
  rings: [130, 200, 270],
  ringSwitchTime: 0.16, // seconds to glide between rings

  // The wisp.
  wispRadius: 13,
  wispOrbitSpeed: 2.6, // radians per second along a ring
  wispTrail: 14, // trail points kept

  // Dash: a burst along the orbit that kills shades it passes through.
  dashSpeed: 9.0, // radians per second while dashing
  dashTime: 0.22, // seconds of dash
  dashCooldown: 1.1, // seconds before the next dash
  dashKillRadius: 34,

  // The flame at the centre. Its hearts ARE the lives.
  flameRadius: 46,
  startLives: 3,
  maxLives: 4, // a fed flame can hold one extra heart
  totalWaves: 10, // clear wave 10 and the ring endures: you win

  // The flame's own health (0–100). A shade that reaches it burns the flame
  // before it costs a life; embers feed it back. Visible as the FLAME gauge.
  flameMax: 100,
  flameHitDamage: 34,
  flameHealPerEmber: 2,

  // The inter-wave choice: feed the flame or bank the score.
  feedCost: 500,

  // One objective per wave: a visible goal that pays +250 when done.
  // Wave % 3 == 1: down N shades (N = the wave's whole shade count).
  // Wave % 3 == 2: collect N embers (N = 4 + wave).
  // Wave % 3 == 0: no damage at all for the whole wave.
  objectiveBonus: 250,
  objectiveCollectTarget: (wave) => 4 + wave,

  // SURGE: a meter filled by playing close to danger. Full = the next dash
  // is a SURGE dash that shreds every shade in a wide ring.
  surgeMax: 100,
  surgeNearMiss: 12,
  surgeDashKill: 20,
  surgeEmber: 2,
  surgeDashRadius: 140,

  // Shades spiral in from the edge toward the flame.
  shadeSpawnInterval: 1.15, // seconds at wave 1; shrinks per wave
  shadeSpawnShrink: 0.07, // per wave
  shadeMinInterval: 0.38,
  shadeBaseSpeed: 34, // px per second inward at wave 1
  shadeSpeedPerWave: 4.5,
  shadeOrbitDrift: 0.55, // radians per second of spiral drift
  shadeRadius: 16,
  miniShadeRadius: 10,

  // Embers drift across the arena for the wisp to catch.
  emberValue: 50,
  emberSpawnInterval: 1.6,
  emberLifetime: 9, // seconds before an ember fades
  emberRadius: 9,

  // Scoring and risk: the combo pays for playing close to danger.
  nearMissRadius: 46, // shade passes this close without touching: near miss
  nearMissValue: 25,
  dashKillValue: 100,
  shadeKillValue: 75,
  comboStep: 0.5, // multiplier grows this much per combo step
  comboMax: 8,
  comboTimeout: 4, // seconds without a pickup/kill before the combo resets

  // Waves.
  shadesPerWave: (wave) => 6 + wave * 3,
  waveBreather: 6.0, // seconds between waves: long enough to make the choice

  // Feel.
  hitInvulnerable: 1.4, // seconds of mercy after losing a life
  shakeOnHit: 9, // px of screen shake
  flashOnHit: 0.35, // seconds of red flash

  // Look.
  colors: {
    background: '#0b0714',
    ring: 'rgba(150, 110, 255, 0.16)',
    ringActive: 'rgba(190, 140, 255, 0.55)',
    flameCore: '#ffd76a',
    flameMid: '#ff9d3c',
    flameOuter: '#ff5a2a',
    wisp: '#aef3ff',
    wispCore: '#ffffff',
    ember: '#ffd23e',
    shade: '#b14bff',
    shadeEye: '#ff5d8f',
    darter: '#ff5d8f',
    splitter: '#7ee0ff',
    text: '#f5efff',
    muted: '#b9a8d8',
    danger: '#ff4d5e',
    gold: '#ffd23e',
  },
};

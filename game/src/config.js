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
  waveBreather: 3.0, // seconds of ember shower between waves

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

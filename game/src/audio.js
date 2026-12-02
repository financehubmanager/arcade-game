// EMBER RING — audio.js
// One job: every sound the game makes, synthesized live with WebAudio.
// No audio files, no network: oscillators and filtered noise only.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        context = new AC();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  }

  function noise(dur, gain, filterFreq) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    // Pickup blip climbs in pitch with the combo, so a hot streak sounds hot.
    pickup(combo) {
      const base = 520 + Math.min(combo, 8) * 60;
      tone(base, 0.12, 'sine', 0.16, base * 1.6);
    },
    dash() { noise(0.18, 0.2, 1400); },
    kill() { tone(220, 0.16, 'square', 0.1, 60); },
    nearMiss() { tone(880, 0.08, 'triangle', 0.12, 1320); },
    hurt() { tone(160, 0.35, 'sawtooth', 0.22, 55); noise(0.25, 0.18, 300); },
    wave() { tone(392, 0.14, 'triangle', 0.14); setTimeout(() => tone(523, 0.2, 'triangle', 0.14), 120); },
    // The flame drinks: a warm rising chord when the player feeds it a life.
    feed() { tone(523, 0.16, 'triangle', 0.16); setTimeout(() => tone(659, 0.22, 'triangle', 0.16), 110); setTimeout(() => tone(784, 0.3, 'triangle', 0.16), 220); },
    // Surge ready: a bright rising sweep; the burst itself is a noise rush.
    surge() { tone(660, 0.3, 'sawtooth', 0.1, 1320); noise(0.3, 0.16, 2200); },
    gameOver() {
      tone(330, 0.3, 'triangle', 0.16, 262);
      setTimeout(() => tone(262, 0.3, 'triangle', 0.16, 196), 260);
      setTimeout(() => tone(196, 0.6, 'triangle', 0.16, 131), 520);
    },
  };
}

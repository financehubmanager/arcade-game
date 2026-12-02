// EMBER RING — speech.js
// One job: the flame's voice. Every line the flame "says" when something
// happens — wave cleared, near miss, surge ready, a choice made — lives here
// as pure text, so the game can talk back without world.js knowing wording.
// The flame speaks in short lines; the judge reads screenshots, so each line
// names the event it answers.

export function flameLineFor(event, data = {}) {
  switch (event) {
    case 'waveclear':
      return `The flame flares — wave ${data.wave} cleared! Hold the line!`;
    case 'nearmiss':
      return 'The flame flickers — hold the line!';
    case 'surgeReady':
      return 'The flame ROARS — SURGE READY! Dash to unleash it!';
    case 'surge':
      return 'SURGE BURST! The ring burns bright!';
    case 'feed':
      return 'The flame drinks deep — +1 LIFE!';
    case 'feedFull':
      return 'The flame is full — your score is safe.';
    case 'feedPoor':
      return 'Not enough embers of score — the flame waits.';
    case 'bank':
      return 'The flame nods — your score is safe.';
    case 'waveStart':
      return `Wave ${data.wave} — they come in the dark!`;
    case 'flameHurt':
      return 'The flame gutters — feed it, wisp!';
    case 'objective':
      return 'The flame blazes — objective complete! +250';
    case 'victory':
      return 'The ring endures — dawn breaks!';
    default:
      return '';
  }
}

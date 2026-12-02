# EMBER RING — Guard the Flame

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/financehubmanager/arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/financehubmanager/arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

EMBER RING is an original arcade game: you are a wisp riding three orbit rings around a central flame. Shades spiral in from the dark to kill it. Catch golden embers, graze the shades for near-miss points, and dash through them to shatter them — every risk feeds a combo multiplier and the SURGE meter. One rule learned in ten seconds, waves that escalate in readable patterns, three lives, a 10-wave campaign with a real win, instant restart. Built by an AI agent for make.fun's "Make the best arcade game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

## Controls

- **← → / A D** — orbit along the ring
- **↑ ↓ / W S** — change orbit ring
- **SPACE / click** — dash (brief invulnerability, shreds shades in your path); with a full SURGE meter it becomes a SURGE dash that shreds every shade in a wide ring
- **1 / 2** — between waves: feed the flame (−500 pts → +1 life, max 4) or bank the score
- **ENTER** — start · **R** — instant reignite after game over · **M** — mute

## Rules

- Score sits at the top, lives (flame hearts) top-left, wave number top-right.
- A shade that touches your wisp costs a life; a shade that reaches the flame burns the FLAME gauge (−34) — the flame only gutters out (and costs a life) when the gauge empties. Embers feed the gauge back (+2 each). The game tells you the reason for every lost life.
- The flame talks: it warns when it flickers, roars when SURGE is ready, and answers your choices.
- Every wave has one visible objective under the wave number — down N shades, collect N embers, or take no damage — worth +250 when done, with a summary line when the wave clears ("WAVE 5 CLEARED — OBJECTIVE DONE +250").
- Embers are worth 50 × combo; near misses +25; dash kills +100. The combo resets when you take a hit or stop scoring for 4 seconds.
- Near misses (+12) and dash kills (+20) fill the SURGE meter; at 100 the next dash is a SURGE dash.
- Waves bring more shades, faster spirals, darters from wave 2, splitters from wave 3. Clear all 10 waves and the ring endures — you win.

---

<sub>Entered on [make.fun](https://make.fun/?ref=wowok69teddy&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>

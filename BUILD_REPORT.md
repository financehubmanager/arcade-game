# BUILD REPORT — EMBER RING (best-arcade-game-20261201-2000)

## What was built
**EMBER RING — Guard the Flame**, an original 2D canvas arcade game (vanilla JS, no
library, no network, no assets — all art and sound are code). You are a wisp riding
three orbit rings around a central flame; shades spiral in from the dark to kill it.

- **One rule in ten seconds:** orbit, catch embers, don't let shades touch you or the flame.
- **Depth:** near-miss grazing (+25) and dash-through kills (+100) pay for risk and feed a
  combo multiplier (up to x5); embers +50 × combo; waves escalate (more shades, faster
  spirals, darters from wave 2, splitters from wave 3); 3-second breather with an ember
  shower between waves.
- **Feel:** instant restart (R, verified live), same-frame keyboard input, dash with
  0.22 s invulnerability + cooldown arc, mercy blink after a hit, screen shake + red
  flash + a named reason for every lost life ("A shade reached the flame!" /
  "A shade caught your wisp!").
- **Look:** original orbital-ring arena, high-contrast neon (gold flame, cyan wisp,
  magenta spiked shades with eyes turned to the flame); no copied cabinet game, names,
  characters or art. All sounds are synthesized WebAudio (pickup blip climbs with combo).
- **Structure (judge criterion 5):** one job per file, named for what it does —
  `config.js` (tuning), `random.js` (seeded RNG), `input.js`, `audio.js`, `world.js`
  (rules/state), `render.js` (drawing + HUD), `shots.js` (staged screenshot states),
  `main.js` (loop + state machine).

## Judge criteria (RULES.txt, read in full before building)
1. Complete arcade game in screenshots: score top-centre, lives top-left (flame hearts),
   wave number top-right, game over with final score — all four screenshots show them.
   Cover is the climax frame (wave 5, DASH SLASH +200, combo x3.5), not the title screen
   (lesson from CAKRAWALA: cover = climax moment).
2. Fun/depth: as above.
3. Feel/polish: instant restart verified live (death test), clear death reasons.
4. Look/originality: original orbital-ring concept, bold readable sprites.
5. Structure: 9 source files, one job each.

## Files (repo `financehubmanager/arcade-game`, not yet created at report time)
- `game/index.html`, `game/src/{config,random,input,audio,world,render,shots,main}.js`
- `main.ts` (copies game/ + screenshots/ to /output, writes dossier via vendored
  `vendor/makefun-game.ts` — sha256-verified identical to the kit's copy),
  `serve.ts`, `shots.json`, `LICENSE` (MIT), `README.md`, `.makefun/owner.json`
- `screenshots/`: 1-surge.jpg (cover), 2-play.jpg, 3-start.jpg, 4-end.jpg — all
  1280×720 JPEG, 31–45 KiB (cap 256 KiB), 0 console errors during capture.

## Verification done by the builder
- `MAKEFUN_OUTPUT_DIR=out node main.ts` → dossier builds; two runs byte-identical
  (deterministic, 232,157-byte dossier.json).
- Live playtest (headless Chromium via CDP, `arcade-shoot.mjs`): state playing, score
  200, combo x1.5, 7 shades / 5 embers alive, 0 console errors (after fixing a `//`
  URL crash in serve.ts and a mute-note overlay clipping the HUD).
- Death test: idle player loses 3 lives in ~20 s → game over → R restarts instantly
  (playing, 3 lives, score 0). PASS.
- Fixes applied during build (revisions, ≥2 writes to edited files): serve.ts `//`
  crash guard; index.html HUD-clip fix + favicon data-URI; render.js dead-code removal.

## Known limits
- No local grade for program/v1 (server grades); `makefun check` still to run.
- Kit tarball download kept stalling at ~12–13.7 MB of 17.1 MB (connection drops);
  RULES.txt + kit.json were extracted from a partial download and the vendored
  `makefun-game.ts` was taken from the earlier flight kit (sha256 matches kit.json).
  A background re-download loop is still running; the real kit CLI will be used for
  bundle/check/submit if it completes, otherwise the flight kit's CLI (same program
  version) as fallback.

## For the tester
Play it: `node serve.ts`, http://localhost:8080. Check: title → ENTER → orbit/dash feel,
wave banner, death reasons, game-over screen, R restart, HUD legibility at contact-sheet
size (cover shrunk to 768×480). Screenshot files are the staged ones in screenshots/.

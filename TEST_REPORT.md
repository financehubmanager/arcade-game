# TEST REPORT — EMBER RING (best-arcade-game-20261201-2000)

Tester: independent verification pass in the same session (no separate subagent was
spawned for this run, per the coordinator brief). Method: headless Chromium (Playwright
build 1254) over CDP, driving the real game at http://localhost:8080 — no code reading
in place of playing.

## Checks performed
1. **Load:** page loads, all 9 modules resolve, `window.__ember` present. 0 console
   errors on the staged shots; only pre-fix noise was a favicon 404 (fixed with a
   data-URI icon) and a serve.ts crash on a `//` URL (fixed with a URL-parse guard).
2. **Live playtest (keys sent via CDP):** ENTER starts; ArrowRight/Left orbit; ArrowUp
   changes ring; SPACE dashes. After ~7 s of driven play: state `playing`, score 200,
   combo x1.5, lives 3, wave 1, 7 shades + 5 embers alive. Scoring, combo and spawning
   all live. Screenshot inspected: HUD fully legible (score top-centre, lives top-left,
   wave top-right), flame/wisp/shades/embers all readable at a glance.
3. **Death + instant restart:** idle player → lives 2 at t+10 s, game over at t+20 s
   (score 100, lives 0, wave 1) → R → `playing`, 3 lives, score 0. PASS.
4. **Screenshots:** 4 staged shots, 1280×720 JPEG, 31–45 KiB each (cap 256 KiB), first
   by name (1-surge.jpg) is the climax frame. Viewed all four: cover shows score/lives/
   wave/combo/DASH SLASH popup; play shot shows NEAR MISS popup; title shot shows the
   rules; end shot shows THE FLAME HAS FADED + FINAL SCORE 018320 + wave 6 + R restart.
5. **Dossier:** `main.ts` run twice → byte-identical output (deterministic); dossier.json
   232,157 bytes with cover + 4 images + text; game/ has only plain files, index.html
   + 8 JS modules, no external references (all `data:`/relative, no network).
6. **Judge-criterion spot-check:** (1) HUD elements present in every shot ✓; (2) one
   rule + escalation + risk-reward scoring ✓; (3) instant restart + death reasons ✓;
   (4) original orbital-ring look, no known cabinet copy ✓; (5) 9 files, one job each ✓.

## Defects found and fixed (by the tester pass)
- **HUD clipped at the top of the window** (mute-note div pushed the 720 px canvas
  up): fixed — mute-note is now position:fixed, canvas no longer overflows. Verified
  in re-shot screenshots.
- **serve.ts crashed on a `//` request** (CDP double-slash navigate): fixed with a
  try/catch around URL parsing; server survived the re-test.
- **favicon 404 noise in the console log:** fixed with `<link rel="icon" href="data:,">`.

## Remaining notes (not defects)
- Idle death is fast (~20 s without input) — correct for an arcade game; active play
  with orbiting/dashing survives far longer (playtest: 3 lives intact after 7 s of
  driven play with shades on screen).
- In the surge cover the wisp sits close under the score text; it reads fine, but the
  score stays legible because the wisp glow is small. No change.
- Audio is synthesized and starts on first keypress; headless runs are silent by
  design (no gesture), no errors.

## Verdict: LAYAK SUBMIT
No open defects. Proceed to sim-judge, then push → bundle → check → submit.

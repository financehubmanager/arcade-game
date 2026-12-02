# SIM-JUDGE REPORT — best-arcade-game-20261201-2000

- Model proxy: deepseek/deepseek-v4.1-flash:free (deepseek; BUKAN juri asli z-ai/glm-5.3-flash — sinyal RELATIF, bukan prediksi rank)
- NEW: /home/hatch/workspace/makefun/arcade-game
- OLD: /tmp/ember-v1-full
- REF: REF-SQUALL-LINE-#1 — known result: Flight game FINAL #1 (kiencx, SQUALL LINE), judge win rate 91.05% (42W-0L), $100 prize — top rank published 28 Nov 2026
- Panggilan deepseek: 4 (max 8/run) | token total: 14770
- Panel win rate NEW: 0.50 (1.0/2 duel)

## Verdict: WORTH SUBMIT (weak)

new beats old, but loses most reference duels: the revision is a real improvement yet still below published top entries; submit if the cutoff is near, otherwise iterate on the reference-duel reasons

## Duel

### NEW vs OLD

- call order NEW-first: winner NEW margin +3, deciding criterion #2; reason: A is the more complete and polished version of the same core game, with visibly deeper scoring and wave feedback; B is a leaner earlier build.
  - k1: tie — Both show a complete arcade loop with score, lives, wave number, and a game-over final score.
  - k2: A — A shows more visible depth: embers, surge readiness, higher combo, wave-clear rewards, and extra-life feedback.
  - k3: A — Both advertise instant restart, but A gives clearer in-game feedback and death/wave-clear context.
  - k4: A — A has a richer, more readable HUD and stronger visual feedback while keeping the same original flame-and-shades look.
  - k5: A — A's source is slightly more modular, with an extra speech module and clearer separation of game systems.
- call order OLD-first: winner NEW margin +3, deciding criterion #2; reason: Both are complete playable arcade games, but B shows more visible depth and polish through embers, surge, wave-clear upgrades, and a richer HUD.
  - k1: tie — Both show a complete arcade loop with score, lives, wave, and game over final score.
  - k2: B — B visibly adds embers, surge, wave-clear upgrades, and a higher combo ceiling, giving more depth.
  - k3: B — B's HUD and tutorial communicate mechanics and restart state more clearly.
  - k4: B — Both share an original ember-ring look, but B's extra effects and UI feel more polished.
  - k5: B — B keeps the same clear file split and adds a dedicated speech module.
- **hasil duel: NEW (avg margin +3.0)**

### NEW vs REF-SQUALL-LINE-#1

- call order NEW-first: winner REF-SQUALL-LINE-#1 margin +4, deciding criterion #2; reason: B's far greater depth, feedback, and visual density outweigh A's clearer arcade checklist and source structure.
  - k1: A — A shows explicit lives, wave number, score, and a final-score game over; B is complete but uses airframe/fuel rather than lives.
  - k2: B — B shows many interlocking systems and escalating mission goals, while A is a simpler arena loop.
  - k3: B — B's cockpit feedback and mission flow read as much more polished; A is clean but simpler.
  - k4: B — B has a distinctive dense flight-cockpit look; A is readable but more generic neon arena styling.
  - k5: A — A's outline splits the game into clear source modules; B has no source outline.
- call order REF-SQUALL-LINE-#1-first: winner REF-SQUALL-LINE-#1 margin +4, deciding criterion #1; reason: A is a complete, dense, polished arcade flight game with visible score, stage, and end state, while B is a clean gardening game that is not arcade and has less depth and polish.
  - k1: A — A shows a complete arcade flight run with score, sortie/stage, HUD, and end-of-run screens; B is a gardening management game without arcade score/lives/wave/game-over structure.
  - k2: A — A's objectives, refits, feats, and risk-scored flight systems suggest much more depth than B's readable but simpler plant-and-harvest loop.
  - k3: A — A's dense HUD and mission feedback make actions and failures legible; B is clean but less immediate and less feedback-rich.
  - k4: A — A has a distinctive storm-flight look with strong threat focus; B is pleasant but a more generic garden UI.
  - k5: B — B's outline shows source split into clear modules by job; A's source is withheld.
- **hasil duel: REF-SQUALL-LINE-#1 (avg margin -4.0)**

## Framing yang direplikasi (RULES.txt kit, dossier-view/v1)

- Contact sheet: cover di atas muat 768x480, sisanya sebaris di bawah di sel kecil (140px), tidak pernah diperbesar; satu JPEG per entry.
- Outline: outline.txt bila ada, else teks dossier.json dipotong ~3.500 karakter, else daftar file + deklarasi pertama.
- Duel: tanpa seri, margin 1-5, 2 panggilan (dua urutan), skor = rata-rata; kriteria pertama yang berbeda memutuskan kecuali kriteria berikut berbeda jauh lebih besar.

## Batasan jujur

- Model proxy (deepseek) seleranya BERBEDA dari juri asli (GLM-5.3-flash). Sim mengukur 'apakah revisi mengalahkan versi lama / referensi DI MATA MODEL INI', bukan rank asli.
- 4 anchor house tidak diketahui (screenshot/dossier mereka tidak tersedia), jadi tidak ada kalibrasi win rate absolut.
- Dinamika playoff/Swiss (Thankful: 3 game Swiss tidak cukup masuk playoff) tidak bisa disimulasikan dari duel.
- 1-2 duel per pasangan = sampel kecil; ulangi panel bila hasilnya split/imbang sebelum mengambil keputusan submit.
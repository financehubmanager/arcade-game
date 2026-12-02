# SIM-JUDGE REPORT — best-arcade-game-20261201-2000

- Model proxy: deepseek/deepseek-v4.1-flash:free (deepseek; BUKAN juri asli z-ai/glm-5.3-flash — sinyal RELATIF, bukan prediksi rank)
- NEW: /home/hatch/workspace/makefun/arcade-game
- OLD: /tmp/ember-v1-full
- REF: REF-SQUALL-LINE-#1 — known result: Flight game FINAL #1 (kiencx, SQUALL LINE), judge win rate 91.05% (42W-0L), $100 prize — top rank published 28 Nov 2026
- Panggilan deepseek: 4 (max 8/run) | token total: 15619
- Panel win rate NEW: 0.50 (1.0/2 duel)

## Verdict: WORTH SUBMIT (weak)

new beats old, but loses most reference duels: the revision is a real improvement yet still below published top entries; submit if the cutoff is near, otherwise iterate on the reference-duel reasons

## Duel

### NEW vs OLD

- call order NEW-first: winner NEW margin +3, deciding criterion #2; reason: A wins on visible depth: its screenshots show extra scoring systems, objectives, and clearer wave/surge feedback that B lacks, while both remain complete playable games.
  - k1: tie — Both show a playable arcade loop with score, lives, wave, and a game-over final score.
  - k2: A — A visibly adds ember objectives, surge meter, combo multiplier, and wave-clear feedback, giving more risk/reward depth.
  - k3: A — A's HUD and overlays communicate surge readiness, objectives, and instant restart more clearly.
  - k4: A — Both share an original ember-and-shades look, but A's denser threat markers and HUD read more boldly.
  - k5: A — A's outline shows more modular separation, including speech and larger dedicated world/render/shots files.
- call order OLD-first: winner NEW margin +3, deciding criterion #2; reason: B wins on visible depth: it keeps the complete arcade structure but adds ember objectives, surge mechanics, and richer scoring feedback, while A remains a simpler complete game.
  - k1: tie — Both show a complete arcade loop with score, lives, wave, and game over final score.
  - k2: B — B visibly adds ember collection, surge meter, richer combo scoring, and a clearer objective, giving more depth.
  - k3: B — B's game over adds reached wave and best score, and its tutorial/restart presentation is clearer.
  - k4: tie — Both share the same original flame-and-ring look with readable high-contrast threats.
  - k5: B — B's source is more cleanly split, including a separate speech module and judge report.
- **hasil duel: NEW (avg margin +3.0)**

### NEW vs REF-SQUALL-LINE-#1

- call order NEW-first: winner REF-SQUALL-LINE-#1 margin +4, deciding criterion #2; reason: B is the much denser, more polished and original game, with layered flight-rescue systems and readable mission feedback. A only takes the basic arcade-completeness and source-structure criteria, but B wins depth, feel, and look by a wide margin.
  - k1: A — A shows the exact arcade checklist: score, lives, wave 5/10, and a game-over final score.
  - k2: B — B layers sorties, stages, storm fronts, refits, objectives, and risk/reward flight management far beyond A's simple collect-and-survive loop.
  - k3: B — B's dense HUD, damage/fuel feedback, and mission-state screens show more polished moment-to-moment systems, though A advertises instant restart.
  - k4: B — B has a distinctive, detailed rescue-flight presentation; A's neon arena is clean but much simpler.
  - k5: A — A's outline shows source split into clear named modules; B's source is withheld.
- call order REF-SQUALL-LINE-#1-first: winner REF-SQUALL-LINE-#1 margin +4, deciding criterion #2; reason: A wins on the first substantive difference: its visible depth, polish, and original flight-rescue presentation far exceed B's simpler arena game, while B only clearly wins on source structure.
  - k1: tie — Both show a complete arcade loop with score, wave/stage, and a final-score screen.
  - k2: A — A shows far more depth: flight systems, goals, refits, storm stages, and risk scoring versus B's simpler collect-and-dash arena.
  - k3: A — A's dense HUD, instrument feedback, and polished screens communicate state and death causes more clearly.
  - k4: A — A has a distinctive painterly rescue-flight look; B is clean but a more generic neon arena.
  - k5: B — B's outline shows source split into clear, purpose-named files; A's source is withheld.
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
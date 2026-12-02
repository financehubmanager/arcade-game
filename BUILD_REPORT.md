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

---

# ADDENDUM v2.2 — EMBER RING (fixer round 3, for R3 / final)

Revisi 2 Des 2026 malam, sebelum R3 cutoff 21:00 WIB (final 3 Des 03:00 WIB).
Hanya 4 perbaikan dari brief — tanpa scope-creep, tanpa perubahan mekanik.

## Perubahan (file per file)

- `game/src/shots.js` — (1) shot BARU `victory`: `state='victory'`, wave 10,
  `wavesCleared` 10, skor 043210 (= best), lives 2, EMBERS 73, flame 100,
  objektif wave 10 DONE 36/36, `flameLine` "The ring endures — dawn breaks!";
  wisp dipindah ke sudut kanan-bawah (angle 0.6, ring 2) agar tidak menabrak
  teks panel; 3 ember dekoratif di belakang overlay, TANPA shade — supaya HUD
  membaca SHADES LEFT: 0 di game yang sudah tamat. (2) C2: popup
  "SURGE BURST!" di shot `surge` x 880 → 840. (3) C6: shade baris bawah
  75° r 385 → 355 dan 160° r 390 → 365; plus C6b (temuan baru dari cek
  geometri otomatis): shade 275° r 360 → 335 — badannya setengah terpotong
  tepi ATAS (pusat y≈1), cacat yang lolos dari v2.1.
- `shots.json` — frame 3 kini `3-victory.jpg` (`?shot=victory&seed=1`);
  `screenshots/3-start.jpg` DIHAPUS (dossier menolak >4 screenshot).
- `main.ts` — komentar header diperbarui ke v2.2.
- `screenshots/` — 4 file di-shoot ulang: 1-surge 63.832 B, 2-choice 73.132 B
  (byte-identik dengan v2.1 — tidak disentuh), 3-victory 53.381 B (baru),
  4-end 53.107 B (byte-identik dengan v2.1). Semua 1280×720, ≤256 KiB,
  0 console error saat capture.
- Yang sengaja TIDAK diubah: semua mekanik (FLAME/SURGE/FEED-vs-BANK/
  objektif wave), restart instan, alasan kematian, `vendor/makefun-game.ts`,
  struktur 10 file satu-tugas. C5 (baris kontrol start menyinggung glow)
  hilang bersama frame start yang diganti — diverifikasi tidak ada lagi
  singgungan kontrol/glow di frame victory maupun frame lain yang tersisa.

## 1. Workflow bounty ini

- **Bounty:** `best-arcade-game-20261201-2000`, "Make the best arcade game",
  $100, 50 tempat berbayar (1st $20 … 15–50 $1). Entry FREE, repo
  `financehubmanager/arcade-game` dibuat setelah bounty dibuka, lisensi MIT,
  `main.ts` di root menyalin `game/` + `screenshots/` ke `/output` dan menulis
  `dossier.json` via `vendor/makefun-game.ts` (tidak disentuh). Game = file
  statis di `game/`, tanpa build step, tanpa network request; semua yang
  dimuat harus file di bawah `game/` atau `data:` URI. Program jalan 2× dan
  kedua run harus menulis byte yang sama (determinisme dossier).
- **Penilaian:** juri AI z-ai/glm-5.3-flash (superbot, high), HANYA melihat
  contact sheet screenshot (cover besar di atas, sisanya kecil di bawah,
  tidak pernah diperbesar) + outline dossier (1.536 token). Juri tidak
  menjalankan game dan tidak pernah melihat judul entry. Teks ke juri di
  screenshot/source DIIZINKAN. 4 house game (lemah s.d. kuat) dinilai bersama
  entry di tiap heat; final heat hanya 200 teratas dev board → 3 ronde Swiss
  → playoff top 40 (tempat 1–40); 41–50 dari rate final heat.
- **Ronde (blind):** R1 cutoff 2 Des 09:00 WIB (v1: #1.301/4.301, 55,5%),
  R2 15:00 (#172/5.768, 67,2%), R3 21:00, final 3 Des 03:00 WIB. Satu entry
  dihitung: yang terbaru. Bila R3 tidak terkejar, v2.2 tetap berguna untuk
  final — revisi ini dikerjakan sampai selesai tanpa menunggu R3.
- **Konsekuensi yang menentukan desain:** perbaikan yang tidak terlihat di
  frame = tidak ada bagi juri. Keempat perbaikan v2.2 dirancang agar TERLIHAT
  (layar kemenangan sebagai frame 3; popup dan shade yang bersih di cover).
- **Kit:** `/home/hatch/workspace/makefun/best-arcade-game-20261201-2000-kit/`
  (RULES.txt + competition.yaml dibaca penuh sebelum mengubah apa pun).

## 2. Kriteria juri §40 (judge-briefs.md) — berurutan, dan desain v2.2 melawan masing-masing

1. **"A complete arcade game, shown in screenshots of the game itself: one
   screen with the score at the top, lives or credits counted in a corner, a
   round or wave number, and a game over that shows the final score. An entry
   that is not a playable game loses to one that is."**
   → v2.2 MENUTUP CELAH TERBESAR v2/v2.1: game over sudah menunjukkan skor
   akhir sejak v1, tapi TIDAK ADA bukti visual bahwa game bisa TAMAT. Kini
   frame 3 adalah layar kemenangan "THE RING ENDURES" + FINAL SCORE 043210
   + "ALL 10 WAVES CLEARED · EMBERS 73" + WAVE 10/10 dengan 10 dot emas —
   game kini terbukti lengkap (awal–tengah–akhir) dari screenshot saja.
2. **"Fun and depth: one rule learned in ten seconds and spent a hundred
   rounds mastering, patterns that escalate in a readable way, and a scoring
   system that pays for risk."**
   → Tidak diubah v2.2 (sudah ada: aturan 1 baris, FLAME/SURGE/FEED-vs-BANK,
   objektif per wave +250, kampanye 10 wave). Layar kemenangan justru memberi
   skor arah: 043210 adalah skor akhir kampanye, bukan angka endless.
3. **"Feel and polish: restarts that are instant, controls that answer in the
   same frame, and a clear reason for every death."**
   → Tidak dirusak: R restart instan dari victory TERUKUR (≤600 ms, V3c);
   alasan kematian bernama tetap di 4-end ("A shade caught your wisp!").
   C2/C6 membersihkan dua gangguan baca di cover (k4, tapi juga k3: frame
   yang bersih = polish yang terlihat).
4. **"Look and originality: bold readable sprites, high-contrast colour that
   keeps the eye on the nearest threat, and a signature look that is not a
   copy of a known cabinet game."**
   → C2 (popup tidak lagi menabrak sprite), C6 + C6b (tidak satu pun sprite
   terpotong tepi frame — dicek geometri 17/17 shade di dalam frame), C5
   hilang bersama frame start. Konsep orbital-ring asli dipertahankan.
5. **"Structure: the outline shows the game's own source split into files
   with one clear job each, named for what they do."**
   → Tidak ada file baru, tidak ada file yang merangkap job: shot `victory`
   tinggal di `shots.js` (satu job: staged states), 10 file satu-tugas
   dipertahankan; dossier text menyebut victory + "THE RING ENDURES".

## 3. Top leaderboard (blind — referensi v2)

Board blind; referensi = REF-SQUALL-LINE-#1
(`~/workspace/makefun/sim-judge/references/`, final #1 flight game,
91,05%, 42W-0L, $100): cover SATU frame padat sistem di tengah permainan
yang sudah berjalan jauh — skor sudah besar, checklist/stakes aktif,
angka kampanye (9 sorties, 18 stages, 3 storm fronts, 18 refits, 20 feats),
satu momen keputusan di tengah frame, dialog/umpan balik manusia.
Pola yang sama di top 10 CAKRAWALA (skor 826.533–910.536) dan Fighting
(83,37–92,59%): minimum-viable di semua kriteria = KALAH; top 10 melampaui
minimum 4–12x di tiap sumbu terhitung. Di mana EMBER RING v2.2 berbeda:
kita masih kalah jauh di k2/k3 (arena loop sederhana vs "many interlocking
systems and escalating mission goals" + "cockpit feedback and mission flow"
— sim-judge v2.1: kalah −4,0 vs SQUALL LINE di kedua urutan), TAPI v2.2
menutup satu gap k1 yang nyata (bukti tamat) dan tiga cacat k4 — perbaikan
terukur di kriteria terlemah yang terlihat di frame, bukan sekadar variasi.
Referensi hanya dibaca, TIDAK PERNAH disalin kodenya/gambarnya.

## 4. Referensi GitHub (konsep saja — dicari via pencarian web, TIDAK di-clone/disalin)

Tiga referensi v2 MASIH RELEVAN dan tidak berubah: **Mahdi-Hazrati/
Orbital-Pong-Multiverse** (kampanye orbit berangka + progres terlihat),
**Anuj52/event-horizon-runner** (target koleksi terhitung sebagai kondisi
menang), **Orbit Panic** (graze → multiplier, jeda antar wave sebagai ruang
keputusan). BARU untuk v2.2 — **bborbe/space-invaders**
(github.com/bborbe/space-invaders): Space Invaders vanilla JS + HTML5
Canvas, "Victory Detection: Beat all 10 waves to win", victory setelah wave
10, restart dengan R, 3 lives. Dipelajari: layar kemenangan sebagai STATUS
akhir yang eksplisit (bukan sekadar skor besar) — pola yang sama dipakai
v2.2 (10 wave → "THE RING ENDURES" + skor akhir + PRESS R). Tidak ada satu
baris kode pun dari repo di atas yang disalin.

## 5. Hasil verifikasi v2.2 (skrip `/tmp/ember-v22-test.mjs`, CDP Chromium headless, 11/11 PASS, 0 console error)

- V1 staged victory: `state=victory score=43210 best=43210 wave=10
  wavesCleared=10 lives=2 flame=100 embers=73`, objektif DONE 36/36,
  `flameLine="The ring endures — dawn breaks!"`, SHADES LEFT: 0.
- V2 staged R restart: N/A by design — shot staged membeku (render sekali,
  tanpa loop/input); restart dari victory diuji live di V3.
- V3 live victory setelah wave 10 (loop game nyata): `state=victory`,
  `wavesCleared=10`, flame line benar; R → `playing, score=0, lives=3,
  wave=1` dalam ≤600 ms.
- V4a popup SURGE BURST! di (840, 420) — terverifikasi visual: celah jelas
  antara "!" dan shade (crop zoom). V4b cek geometri: 0/17 shade terpotong
  tepi frame (sebelum C6b: 1/17 — shade 275° terpotong tepi atas).
- V5 live play: ENTER → playing, ember tertangkap, skor 50, 0 console error
  sepanjang run penuh (V6).
- Dossier deterministik: `MAKEFUN_OUTPUT_DIR=out node main.ts` 2× → sha256
  IDENTIK `c9d066bd4d52b67e08788a17ddc8081e33e0fe036aeccf61c668ad39cbc4bec4`
  (dossier.json 387.928 byte, 4 gambar, cover index 0, text menyebut
  victory + "THE RING ENDURES", `diff -r` kedua output kosong).
- Keterbacaan victory 768×432 (ukuran contact sheet): "THE RING ENDURES",
  FINAL SCORE 043210, WAVE 10/10 + dot emas, OBJECTIVE DONE +250 — semuanya
  terbaca tanpa memperbesar.
- Yang BELUM diverifikasi di sini: `makefun check` / bundle / submit dan
  sim-judge vs top rank (tugas koordinator + tester independen); keseimbangan
  permainan panjang 10 wave (sama seperti v2/v2.1).

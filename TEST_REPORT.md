# TEST REPORT — EMBER RING v2 (best-arcade-game-20261201-2000)

Tester independen. Repo: `/home/hatch/workspace/makefun/arcade-game`.
Tanggal/jam pengujian: 2 Des 2026, 12:35–13:05 WIB. Deadline R2: 15:00 WIB.
Kode game TIDAK diubah — hanya diuji dan dilaporkan.

## Verdict akhir: LAYAK SUBMIT

Semua mekanisme v2 yang diklaim FIX_REPORT.md terverifikasi hidup lewat permainan
nyata di headless Chromium (bukan sekadar baca kode): HUD baru, pilihan antar wave,
SURGE, flame gauge, victory, death + restart instan, 0 console error, dossier
deterministik byte-identik. Cacat yang ditemukan semuanya minor/kosmetik (lihat §4);
tidak ada yang memblokir submit R2. Satu catatan komposisi: layar kemenangan
"THE RING ENDURES" berfungsi penuh tapi TIDAK masuk ke 4 screenshot submit, jadi
juri tidak pernah melihatnya (observasi §5, bukan cacat game).

## 1. Metode

- Serve: `node serve.ts --port 8080` (repo sendiri), Chromium headless Playwright
  `chromium-1254` via CDP (WebSocket, tanpa npm dep). Viewport dipaksa 1280×720
  dengan `Emulation.setDeviceMetricsOverride`.
- Driver uji ditulis baru untuk run ini (`/home/hatch/workspace/makefun/ember-tester-surge-redo.mjs`,
  `ember-tester-radius.mjs`, `ember-tester-surge2.mjs`; driver utama di `/tmp`
  hilang saat VM restart di tengah run, tapi seluruh outputnya tercatat di bawah —
  run ulang SURGE dilakukan dengan driver baru dan hasil penuhnya ada di §2).
- Live play nyata: ENTER mulai, panah orbit/ganti ring, SPACE dash, idle sampai mati.
  State dalam (wave/breather/victory) didorong lewat `window.__ember` HANYA untuk
  mencapai kondisi yang butuh permainan panjang (mis. wave 10, breather) — semua
  transisi dan efeknya tetap berjalan lewat loop game + tombol keyboard asli
  (Digit1/Digit2/Space/R), bukan pemanggilan fungsi game.
- Keempat screenshot repo dibuka dan dibaca visual pada ukuran penuh 1280×720 DAN
  hasil downscale ffmpeg ke 768×480 (ukuran contact sheet juri).
- Dossier: `MAKEFUN_OUTPUT_DIR=out node main.ts` 2×, bandingkan sha256 + `diff -r`.

## 2. Hasil tiap tes

### T1 — Live play dasar: PASS (6/6)

| Tes | Hasil | Bukti |
|---|---|---|
| T1a title state | PASS | `state=title score=0 lives=3 flame=100 surge=0` |
| T1b ENTER mulai | PASS | `state=playing lives=3 flame=100 surge=0` |
| T1c orbit kanan | PASS | angle wisp −1,57 → 1,16 rad |
| T1d ganti ring (↑) | PASS | ring 1 → 0 |
| T1e SPACE dash se-frame | PASS | `dashTimer=0,153` (dari 0,22) 150 ms setelah tekan |
| T1f permainan hidup | PASS | setelah ~7 dtk: `score=125 lives=3 wave=1 shades=5 toSpawn=4 embers=2 combo=2 surge=4`, flameLine "Wave 1 — they come in the dark!" |

### T2 — Panel pilihan antar wave: PASS (7/7)

Breather dicapai lewat loop game (shades habis → `waveState=breather`,
countdown 6 dtk), pilihan ditekan dengan tombol keyboard asli.

| Tes | Hasil | Bukti |
|---|---|---|
| T2a breather tercapai | PASS | `waveState=breather wave=1`, panel "WAVE 1 CLEARED!" tampil |
| T2b FEED [1] | PASS | skor 2000→1500 (−500), lives 2→3 (+1), flame 50→100, `choiceText="FED THE FLAME — +1 LIFE"`, flameLine "The flame drinks deep — +1 LIFE!" |
| T2c breather berakhir → wave berikut | PASS | `wave=2 waveState=fight` |
| T2d BANK [2] | PASS | skor 1500→1500, lives 3→3, `choiceText="BANKED — SCORE KEPT"` |
| T2e FEED saat lives penuh (4) | PASS | skor 2000→2000, lives tetap 4, `choiceText="LIVES FULL — SCORE KEPT"` |
| T2f FEED saat skor < 500 | PASS | skor 350→350 (skor awal 300, +50 ember tertangkap sebelum breather), lives tetap 2, `choiceText="NEED 500 PTS — SCORE KEPT"` |
| T2g tanpa pilihan → auto-bank | PASS | breather habis → `wave 4→5`, skor 350 utuh |

### T3 — SURGE: PASS (5/5 setelah 2 run ulang)

Dua FAIL awal ternyata artefak desain tes saya (bukan bug game), dibuktikan
dengan run ulang yang diperbaiki — rinciannya dicatat jujur di bawah.

| Tes | Hasil | Bukti |
|---|---|---|
| T3a near-miss +12 | PASS | surge 80→92 tepat, flameLine "The flame flickers — hold the line!" |
| T3b dash-kill +20 → SURGE READY | PASS (redo) | surge 80→100 tepat, 1 shade mati, flameLine "The flame ROARS — SURGE READY! Dash to unleash it!" |
| T3c SURGE dash membersihkan cincin + meter 0 | PASS (redo) | 4 shade di ring → 0, surge 100→0, skor 175→1263, flameLine "SURGE BURST! The ring burns bright!" |
| T3e normal dash radius kecil | PASS (redo) | shade 100 px di arah radial lolos dari dash biasa (killR 34+16), `shades=1` |
| T3f SURGE dash radius 140 | PASS (redo) | shade yang sama (100 px radial) mati oleh SURGE dash (killR 140+16), surge→0 |

Catatan kejujuran run pertama: T3b awal FAIL (`surge=0`, "SURGE BURST!") karena
shade yang saya taruh sempat memicu near-miss (+12) selama jeda 1,3 dtk SEBELUM
dash, sehingga meter sudah 100 saat SPACE ditekan dan dash itu sendiri menjadi
SURGE dash. T3c awal FAIL (`shades 10→9`) karena saya menaruh shade di radius
100–135 — jauh dari ring wisp (200) — jadi dash biasa tidak melewatinya. Kedua
run ulang dengan penempatan benar (shade TEPAT di ring wisp / jarak radial
terukur) membuktikan mekaniknya benar; tidak ada perubahan kode di antara run.

### T4 — Flame hit: PASS

| Tes | Hasil | Bukti |
|---|---|---|
| Shade mencapai api: gauge −34, lives tetap | PASS | flame 90→56 tepat (−34), lives tetap 3, popup `FLAME −34`, flameLine "The flame gutters — feed it, wisp!" |

### T5 — Victory (wave 10): PASS (2/2)

| Tes | Hasil | Bukti |
|---|---|---|
| T5a victory setelah wave 10 | PASS | `state=victory score=43210`, flameLine "The ring endures — dawn breaks!" (layar "THE RING ENDURES" + skor akhir ter-render; diverifikasi lewat state + drawVictory di render.js — screenshot live-nya hilang saat /tmp ter-wipe oleh restart VM, lihat §6) |
| T5b R restart instan dari victory | PASS | ≤600 ms setelah R: `state=playing score=0 lives=3 wave=1` |

### T6 — Death + restart: PASS (2/2)

| Tes | Hasil | Bukti |
|---|---|---|
| T6a idle → game over | PASS | t+5 dtk lives 3 → t+10 lives 2 → t+15 lives 2/flame 66 → t+20 lives 1/flame 32 → **t+25 dtk `state=gameover lives=0 wave=1 score=100`**, `reasonText="The flame guttered out!"`, `flashReason="The flame guttered out!"` |
| T6b R restart instan dari game over | PASS | ≤600 ms setelah R: `state=playing score=0 lives=3` |

### T7 — Console error / network: PASS (3/3)

| Tes | Hasil | Bukti |
|---|---|---|
| T7a 0 console error / exception | PASS | 0 di run utama (24 check) + 0 di ketiga run ulang SURGE |
| T7b semua request lokal | PASS | 20 request, 0 eksternal (semua `http://localhost:8080`); tidak ada `fetch`/XHR/`http` di `game/` kecuali komentar |
| T7c 0 failed request | PASS | 0 |

### T8 — Dossier & screenshot: PASS

- `MAKEFUN_OUTPUT_DIR=out node main.ts` 2× → sha256 dossier.json IDENTIK:
  `3eb37cdb6ed6b9884840f7ff779d809f2fd7dac495e214d04c3c0382287c8f83`
  (sama persis dengan klaim FIX_REPORT) — `diff -r` kedua output kosong.
- Dossier: 4 gambar, cover index 0, 10 source file, 0 vendored, 0 asset.
- Screenshot: 4 file, SEMUA 1280×720 (klaim v1 1280×520 terkonfirmasi diperbaiki):
  `1-surge.jpg` 57.020 B, `2-choice.jpg` 65.371 B, `3-start.jpg` 68.011 B,
  `4-end.jpg` 48.175 B — semuanya ≤ 256 KiB (cap).
- `node --check` tidak diulang (sudah di FIX_REPORT); game jalan penuh di browser
  tanpa error, yang membuktikan syntax + module graph hidup.

### T9 — Klaim FIX_REPORT lain yang ikut terverifikasi

- `game/src/speech.js` ada dan dipakai: 11 event, garis flame tampil di bawah
  arena pada tiap peristiwa yang diuji (waveStart, waveclear, nearmiss,
  surgeReady, surge, feed, flameHurt, victory).
- Kampanye 10 wave + checklist 10 dot: terlihat di HUD semua screenshot
  (WAVE 5/10 + 4 dot emas + cincin di dot berjalan; WAVE 6/10 + 5 dot di 4-end).
- COMBO x5.0 di cover: `combo=16` → multiplier 1+8×0,5 = 5,0 — konsisten dengan
  rumus `1 + floor(combo/2) × 0,5`.
- Struktur: 10 file `game/src/*.js` satu-tugas + `game/index.html`, sesuai §5
  kriteria juri (config, random, input, audio, world, render, speech, shots,
  main + index.html).

## 3. Penilaian visual — contact sheet 768×480

Dibaca langsung dari file JPG (penuh + downscale ffmpeg 768×480).

**(a) Semua elemen HUD baru terbaca di 768×480: YA.**
Cover: skor `052480`, `COMBO x5.0`, `EMBERS 47`, `WAVE 5/10` + dot emas,
`SHADES LEFT: 21`, gauge FLAME ~78%, gauge SURGE penuh + teks `SURGE READY`,
`DASH SLASH +500`, `SURGE BURST!`, garis flame — semuanya terbaca tanpa
memperbesar. Shot choice: panel, kedua opsi, countdown `Next wave in 5s`,
flame line — semuanya terbaca. Shot end: `THE FLAME HAS FADED`, `FINAL SCORE
018320`, `Reached wave 6 · Best 018600`, `PRESS R TO REIGNITE` — terbaca penuh.

**(b) Cover padat/klimaks, bukan kosong: YA, dengan catatan.**
12 shades (crawler/darter/splitter/mini), 3 ember, wisp + trail, 3 cincin,
api besar, 2 popup skor, garis flame, HUD penuh di keempat sudut. Frame terasa
"di tengah permainan yang sudah berjalan jauh", bukan frame awal. Catatan:
kepadatan terkonsentrasi di 2/3 atas; sepertiga bawah hanya starfield + garis
flame (lihat cacat C3).

**(c) Panel pilihan terbaca tanpa overlap: YA.**
Panel 620×260 berbingkai emas; judul, subjudul, kotak [1] dan [2], footer
countdown — tidak ada yang bertabrakan (klaim perbaikan footer di FIX_REPORT
terkonfirmasi). Panel menutupi api di tengah — itu disengaja dan tidak merusak
keterbacaan.

**(d) Skor/lives/wave/game-over terlihat (kriteria 1 juri): YA.**
Skor atas-tengah di semua shot; lives 4 slot kiri-atas; wave kanan-atas dengan
total "/10"; game over menampilkan skor akhir + wave yang dicapai. Satu celah:
alasan kematian TIDAK terlihat di shot game over (lihat cacat C1).

## 4. Daftar cacat

Tidak ada cacat blocker (tidak ada FAIL fungsional). Semua di bawah ini
minor/kosmetik — layak submit apa adanya; diperbaiki hanya bila ada waktu
sebelum cutoff 15:00 WIB.

### C1 — MINOR: alasan kematian tidak menetap di layar game over
- **Isi:** alasan kematian bernama tampil hanya 2,2 dtk selama permainan
  (`reasonTimer`), lalu menghilang. Layar game over yang menetap — dan shot
  `4-end.jpg` yang dilihat juri — TIDAK memuat alasan apa pun. Juri yang
  menilai kriteria 3 ("a clear reason for every death") dari screenshot tidak
  bisa melihat kenapa pemain mati.
- **Bukti:** `render.js` — `drawHud` (termasuk reasonText) digambar di state
  gameover, tapi `reasonTimer` sudah 0 di shot staged; run live T6a membuktikan
  reasonText ada di state (`"The flame guttered out!"`) namun tidak abadi.
- **Reproduksi:** idle sampai mati → tunggu >2,2 dtk → layar game over tanpa alasan.
- **Saran (bukan keharusan):** tulis `reasonText` terakhir di bawah `FINAL SCORE`
  pada `drawGameOver` (mis. "Slain by: The flame guttered out!").

### C2 — KOSMETIK: popup "SURGE BURST!" menabrak sprite shade di cover
- **Isi:** di `1-surge.jpg` teks `SURGE BURST!` (x≈880, y≈420) bertabrakan
  dengan shade pink di tepi kanan — tanda "!" menyentuh sprite. Terlihat di
  1280×720 maupun 768×480.
- **Reproduksi:** buka `screenshots/1-surge.jpg`, lihat kanan-tengah.
- **Saran:** geser popup ke kiri ~40 px di `shots.js` (shot `surge`).

### C3 — KOSMETIK: sepertiga bawah cover relatif kosong
- **Isi:** semua aksi/HUD menumpuk di 2/3 atas; bawah hanya starfield + garis
  flame. Bukan kosong total, tapi kontras dengan kepadatan atas.
- **Saran (opsional):** tambah 1–2 shade/ember di kuadran bawah pada shot `surge`.

### C4 — KOSMETIK: "BEST" ganda di shot title
- **Isi:** `3-start.jpg` menampilkan `BEST 012450` dua kali — sekali di tengah
  (di bawah "PRESS ENTER TO BEGIN") dan sekali di kiri-bawah HUD.
- **Reproduksi:** buka `screenshots/3-start.jpg`.
- **Saran:** hapus salah satunya di `drawTitle`/`drawHud` untuk shot title.

### C5 — KOSMETIK (sudah dicatat fixer): baris kontrol pertama menyinggung glow api
- **Isi:** di `3-start.jpg` teks kontrol (`← → orbit …`) sedikit bersinggungan
  dengan glow lidah api di tengah. Tetap terbaca; bukan pemblokir.
  Dicatat ulang agar tidak hilang: ini cacat yang sama dengan yang disebut di
  FIX_REPORT §7.

## 5. Penilaian per kriteria juri §40 (1–5, juri z-ai/glm-5.3-flash)

| # | Kriteria | Nilai | Putusan | Bukti |
|---|---|---|---|---|
| 1 | Game arcade lengkap di screenshot: skor di atas, lives di sudut, nomor wave, game over + skor akhir | 5 | LULUS | Skor 6-digit atas-tengah, 4 slot lives kiri-atas, `WAVE n/10` + 10 dot kanan-atas, `4-end.jpg`: `THE FLAME HAS FADED` + `FINAL SCORE 018320` + wave 6 |
| 2 | Fun & depth: aturan 10 detik, eskalasi terbaca, skor membayar risiko | 4 | LULUS | Aturan 1 baris di title; eskalasi darter (w2) / splitter (w3) di kode + `SHADES LEFT`; skor = mata uang (FEED −500 vs BANK), SURGE membayar near-miss (+12) & dash-kill (+20), kampanye 10 wave berujung menang. Minus 1: durasi permainan 10 wave penuh belum diukur (diakui fixer); kemenangan tidak terlihat di screenshot submit |
| 3 | Feel & polish: restart instan, kontrol se-frame, alasan kematian jelas | 4 | LULUS | R restart ≤600 ms dari game over DAN victory (diukur); dash `dashTimer>0` 150 ms setelah SPACE; alasan bernama terverifikasi di state (`"A shade caught your wisp!"`, `"The flame guttered out!"`) + popup `FLAME −34`. Minus 1: alasan tidak menetap di layar game over (C1) |
| 4 | Look & originality: sprite tebal terbaca, kontras tinggi, bukan copy game kabinet | 4 | LULUS | Konsep orbit-ring asli; api emas / wisp cyan / shade magenta bermata — kontras tinggi, ancaman terdekat (magenta) langsung terbaca; tidak ada nama/karakter game komersial. Minus 1: tabrakan popup C2 + bawah cover sepi (C3) |
| 5 | Structure: outline menunjukkan source terpisah per file, satu job jelas, bernama sesuai tugas | 5 | LULUS | Dossier: 10 file, 0 vendored; tiap file header "One job: …" (config tuning, random RNG, input keyboard/mouse, audio synth, world state+rules, render gambar+HUD, speech teks flame, shots staged, main loop+state machine) |

## 6. Catatan & batas pengujian

- VM restart di tengah run menghapus `/tmp` (driver utama + screenshot live
  T1/T2/T5/T6). Semua angka hasil sudah tercatat sebelum restart; tes SURGE
  diulang penuh dengan driver baru (hasil di §2 T3). Screenshot live victory
  (T5a) dan death (T6a) hilang dari disk — verifikasi victory bersandar pada
  state + kode `drawVictory` + R-restart yang terukur; layar game over live
  setara dengan `4-end.jpg` yang sudah dibaca visual.
- State dalam didorong lewat `window.__ember` hanya untuk MENCAPAI kondisi
  (wave 10, breather, meter penuh, flame 90); semua efek diukur lewat loop
  game + input keyboard asli, sehingga hasil tetap merupakan perilaku game,
  bukan pemanggilan fungsi.
- Keseimbangan permainan panjang (apakah 10 wave bisa dimenangkan pemain
  manusia dalam waktu wajar) TIDAK diuji — butuh permainan manusia penuh dan
  di luar jangkauan tes headless ini. Idle death ~25 dtk terverifikasi; pemain
  aktif yang rajin mengambil ember (+2 flame/ember) akan bertahan jauh lebih lama.
- Layar kemenangan tidak termasuk dalam 4 screenshot submit (cover/choice/
  start/end). Fungsionalitasnya PASS, tapi juri tidak mendapat bukti visual
  bahwa game ini punya ujung. Bila ada slot shot yang bisa diganti, shot
  victory adalah kandidat — keputusan ada di koordinator, bukan tester.

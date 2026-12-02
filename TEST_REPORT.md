# ADDENDUM v2.2 — EMBER RING (best-arcade-game-20261201-2000)

Tester independen (putaran cepat, FOKUS v2.2 saja). Repo:
`/home/hatch/workspace/makefun/arcade-game`, commit `249e1c5`
"EMBER RING v2.2 — victory screen as frame 3, clean cover (C2/C6/C6b)".
Tugas diterima 2 Des 2026 19:40 WIB; laporan selesai 19:45 WIB, sebelum
R3 cutoff 21:00 WIB. Kode game TIDAK diubah — hanya diuji dan dilaporkan.
Driver uji ditulis baru untuk run ini (`/tmp/ember-v22-indep.mjs`,
`/tmp/ember-v22-f1b.mjs`, `/tmp/ember-v22-vicpersist.mjs`); skrip fixer
`/tmp/ember-v22-test.mjs` TIDAK dipakai — semua angka di bawah diukur
sendiri. Laporan v2.1 di bawah ini TIDAK diubah; addendum ini hanya
menambah verifikasi v2.2.

## Verdict akhir v2.2: LAYAK SUBMIT

Keempat perubahan fixer putaran 3 terverifikasi hidup: layar kemenangan
kini frame 3 (`3-victory.jpg`, "THE RING ENDURES" + FINAL SCORE 043210 +
WAVE 10/10 terbaca penuh DAN downscale 768×432), popup "SURGE BURST!"
tidak lagi menyentuh shade, tidak ada shade terpotong tepi frame, dan
frame start (sumber C5) sudah dihapus. Victory terbukti lewat permainan
nyata di headless Chromium (state=victory setelah wave 10, R restart
terukur 51 ms ke playing/score 0/lives 3/wave 1), dossier deterministik
byte-identik (sha256 sama persis dengan klaim FIX_REPORT §9.3), dan
`2-choice.jpg` + `4-end.jpg` byte-identik dengan v2.1 (tanpa regresi).
**14/14 cek PASS** (satu cek sempat FAIL di run perantara karena artefak
metodologi tes — lihat "Kejujuran metodologi" — lalu PASS pada run ulang
yang diperbaiki).

SATU cacat baru ditemukan (C8, live-only): layar kemenangan LIVE
menampilkan panel pilihan antar wave sebagai "hantu" di belakang overlay
victory — panel tidak pernah hilang karena `waveState` tetap `'breather'`.
Ini cacat nyata dan persisten di permainan nyata, TAPI bukan blocker:
judul + skor akhir + "PRESS R" tetap terbaca penuh di layar live, dan
yang dilihat juri — `3-victory.jpg` (staged, tanpa panel) — bersih.
Perbaikan sebaris (`waveState` direset saat victory / panel tidak digambar
saat `state==='victory'`) akan mengubah `render.js` → dossier ikut berubah
→ perlu bundle + verifikasi ulang; keputusan ada di koordinator, bukan
tester. Submit v2.2 apa adanya aman karena artefak yang dinilai juri
bersih.

## 1. Metode (khusus v2.2)

- Serve: `node serve.ts --port 8091` (repo sendiri), Chromium headless
  Playwright `chromium-1254` via CDP, viewport 1280×720
  (`Emulation.setDeviceMetricsOverride`). Driver baru untuk run ini:
  `/tmp/ember-v22-indep.mjs` (run penuh 14 cek),
  `/tmp/ember-v22-f1b.mjs` (redo orbit dengan tombol ditahan),
  `/tmp/ember-v22-vicpersist.mjs` (persistensi C8, +3 dtk).
  Screenshot live di `/tmp/ember-v22-shots/` (`live-victory.jpg`,
  `live-victory-plus3s.jpg`, `live-staged-victory.jpg`).
- Mekanik didorong lewat permainan nyata: ENTER mulai, panah orbit/ganti
  ring, SPACE dash, R restart — semua lewat tombol keyboard asli.
  `startWave(10)` + pengosongan shade dipakai HANYA untuk mencapai wave 10
  — transisi wave-clear → breather → victory tetap berjalan lewat loop
  game (bukan pemanggilan fungsi transisi).
- Screenshot repo dibaca visual pada 1280×720 penuh DAN hasil downscale
  PIL ke 768×432 (ukuran contact sheet juri).

## 2. Hasil tiap tes v2.2

### V1 — Victory (staged + live): PASS (7/7)

| Tes | Hasil | Bukti |
|---|---|---|
| V1a staged victory state | PASS | `state=victory score=43210 best=43210 wave=10 wavesCleared=10 lives=2 flame=100 embers=73` |
| V1b objektif 36/36 | PASS | `objective.done=true progress=36/36` |
| V1c flame line | PASS | `"The ring endures — dawn breaks!"` |
| V1d shades left 0 | PASS | `shadesLeft=0` (shadesToSpawn + shades) |
| V1e live victory wave 10 | PASS | loop game nyata: `state=victory wavesCleared=10`, flame line benar |
| V1f R restart dari victory | PASS | **51 ms** terukur (poll 40 ms) → `state=playing score=0 lives=3 wave=1` |
| V1g layar victory live ter-render | PASS | shot `live-victory.jpg`: "THE RING ENDURES" + FINAL SCORE + WAVE 10/10 terlihat (dengan catatan C8) |

### V2 — C2 popup "SURGE BURST!": PASS (2/2)

| Tes | Hasil | Bukti |
|---|---|---|
| V2a posisi popup | PASS | `popupTexts` live: `{x: 840, y: 420}` (was 880) |
| V2b celah ke shade | PASS | visual penuh + downscale: "!" berakhir ≈x 900 (teks center-aligned, font 800 17px, setengah-lebar ≈60 px); badan shade terdekat (10° r310, tepi kiri 927,7) berjarak ≈28 px — celah jelas, tidak ada sentuhan |

### V3 — C6 + C6b geometri shade vs tepi: PASS (dengan catatan sub-piksel)

Dihitung dari `shots.js` (17 shade, pusat arena 640,360;
`shadeRadius 16`, `miniShadeRadius 10`, denyut spike maks 1,1×):

| Tes | Hasil | Bukti |
|---|---|---|
| V3a 17/17 di dalam frame (radius nominal) | PASS | live `clippedNominal=0 of 17`; hitung manual: semua kotak badan di dalam 1280×720 |
| V3b C6b tepi atas | PASS | shade 275° r335 (mini): pusat (669,2; 26,3), tepi atas 15,3 — utuh |
| V3c C6 tepi bawah | PASS | shade 75° r355 (darter): pusat (731,9; 702,9), tepi bawah 718,9 pada denyut 1,0× — utuh di frame yang di-ship; shade 90° r320 tepi bawah 697,6; 120° r360 tepi bawah 689,4 |

Catatan jujur (BUKAN cacat): pada denyut spike MAKSIMUM 1,1×, shade 75°
menyentuh y=720,5 — lebih 0,5 px dari tepi bawah. Di frame JPG yang
di-ship, sprite itu tampak utuh (denyut saat capture < maks, dan 0,5 px
tidak terlihat). Klaim fixer "badan berakhir y≈719" benar pada denyut
1,0× (702,9+16=718,9). Tidak ada tindakan yang dibutuhkan.

### V4 — C5 baris kontrol vs glow api: PASS

Tidak ada baris kontrol di frame mana pun yang tersisa: `3-start.jpg`
sudah dihapus dari disk (git: deleted) dan `shots.json` kini menunjuk
`3-victory.jpg`; frame victory/choice/end/surge tidak memuat baris
kontrol — diverifikasi visual keempat screenshot penuh.

### V5 — Dossier: PASS (5/5)

| Tes | Hasil | Bukti |
|---|---|---|
| V5a regenerasi 2× identik | PASS | sha256 `c9d066bd4d52b67e08788a17ddc8081e33e0fe036aeccf61c668ad39cbc4bec4` — **sama persis dengan klaim FIX_REPORT §9.3** (387.928 byte) |
| V5b diff output kosong | PASS | `diff -r` out1 vs out2 kosong; `diff -r` out1/screenshots vs disk kosong |
| V5c 4 gambar, cover index 0 | PASS | `cover: 0`, images: 1-surge b454b309…, 2-choice f54e88f4…, 3-victory 16fe14ad…, 4-end 91d6324b… — keempat sha cocok dengan file di disk |
| V5d teks menyebut victory | PASS | "victory" 13× di dossier text; "THE RING ENDURES" 1× harfiah (+3× sebagai `RING ENDURES` di outline lain) |
| V5e screenshot 1280×720 | PASS | keempat file 1280×720 (PIL + `file`): 1-surge 63.832 B, 2-choice 73.132 B, 3-victory 53.381 B, 4-end 53.107 B — semua ≤256 KiB |

### V6 — Regresi (FEED-vs-BANK, death reason, HUD): PASS (4/4)

| Tes | Hasil | Bukti |
|---|---|---|
| V6a 2-choice byte-identik v2.1 | PASS | sha256 `f54e88f4015815f4852dc2c5679bbaf39011fd242dfa1b9f75e3dd6d9b0715fc` = blob `69d20c9` (git diff: tidak ada perubahan) |
| V6b 4-end byte-identik v2.1 | PASS | sha256 `91d6324b5e5ebc19e434c8375bf5299ab64b428796d1cdc7a5f5444b38373a10` = blob `69d20c9` |
| V6c panel FEED-vs-BANK + death reason | PASS | visual: 2-choice menampilkan [1] FEED THE FLAME −500 pts → +1 LIFE vs [2] BANK IT + countdown; 4-end menampilkan `"A shade caught your wisp!"` emas-miring + FINAL SCORE 018320 |
| V6d HUD terbaca di semua screenshot | PASS | skor atas-tengah, lives kiri-atas, WAVE n/10 + dot kanan-atas di keempat frame (penuh + 768×432); staged end live: `state=gameover reason="A shade caught your wisp!" score=18320 wave=6` |

### V7 — Live play + console: PASS (4/4 setelah 1 redo)

| Tes | Hasil | Bukti |
|---|---|---|
| V7a ENTER → playing | PASS | `state=playing wave=1 lives=3` |
| V7b orbit merespons | PASS (redo) | tombol ditahan 800 ms: angle −1,57 → +0,51, pos (640,160) → (814,6; 457,5) |
| V7c ganti ring | PASS | ring 1 → 0 (ArrowUp) |
| V7d dash se-frame + 0 console error | PASS | `dashTimer=0,02` 200 ms setelah SPACE; 0 `Log.entryAdded error` + 0 `Runtime.exceptionThrown` + 0 `consoleAPI error` sepanjang run penuh |

## 3. Penilaian visual — contact sheet 768×432

**(a) `3-victory.jpg` — judul + skor akhir + wave terbaca: YA.**
"THE RING ENDURES", "ALL 10 WAVES CLEARED · EMBERS 73", "FINAL SCORE
043210", "WAVE 10/10" + 10 dot emas, "SHADES LEFT: 0", "OBJECTIVE DONE
+250", "PRESS R TO PLAY AGAIN", garis flame — semuanya terbaca tanpa
memperbesar. Gap k1 terbesar v2/v2.1 (tidak ada bukti visual game bisa
tamat) kini TERTUTUP.

**(b) `1-surge.jpg` — cover bersih: YA (C2, C6, C6b TERTUTUP).**
"SURGE BURST!" tidak menyentuh shade di kanan; tidak satu pun shade
terpotong tepi (bawah-tengah utuh, atas utuh). Skor 052480, COMBO x5.0,
EMBERS 47, WAVE 5/10 + dot, SHADES LEFT: 26, OBJECTIVE 6/9, SURGE READY,
DASH SLASH +500, garis flame — semuanya terbaca pada 768×432.

**(c) `2-choice.jpg` + `4-end.jpg` — tanpa perubahan: YA.**
Byte-identik v2.1; panel pilihan dan alasan kematian tetap terbaca penuh
pada 768×432 (verifikasi visual ulang run ini).

## 4. Daftar cacat v2.2

### C8 — MINOR (baru, live-only): panel pilihan "hantu" di belakang layar kemenangan live
- **Isi:** setelah wave 10 lolos, game masuk `breather` 6 detik (panel
  pilihan tampil), lalu `state='victory'` saat timer habis — TAPI
  `waveState` tetap `'breather'` (tidak pernah direset). `drawHud` menggambar
  panel pilihan setiap kali `waveState==='breather'`, dan `render()` untuk
  `state==='victory'` memanggil `drawHud` DULU baru `drawVictory` — jadi
  panel tampil di bawah overlay victory (alpha 0,72) dan teksnya
  bertabrakan: "THE RING ENDURES" menimpa judul panel "WAVE 10 CLEARED!",
  "ALL 10 WAVES CLEARED · EMBERS …" menimpa "The flame offers a choice…",
  "FINAL SCORE" menimpa kotak [2], skor akhir menimpa footer "Next wave
  in 5s…". HUD kanan-atas juga tetap menampilkan "CHOOSE — NEXT WAVE…"
  yang sudah basi.
- **Bukti:** `live-victory.jpg` + `live-victory-plus3s.jpg` (3 detik
  kemudian, masih sama — PERSISTEN, bukan satu frame transisi);
  state 3 detik setelah victory: `{state:'victory', waveState:'breather',
  waveTimer:-0.016}`. Akar di kode: `world.js:322` set breather,
  `world.js:380-383` set victory tanpa menyentuh `waveState`;
  `render.js:395` gambar panel bila breather, `render.js:532` victory =
  `drawHud` + `drawVictory`.
- **Reproduksi:** main sampai wave 10 lolos (atau `startWave(10)` +
  kosongkan shade) → tunggu breather 6 detik habis → layar victory
  menampilkan panel hantu di belakangnya, selamanya sampai R ditekan.
- **Dampak:** layar kemenangan LIVE tetap terbaca (judul 64 px emas,
  skor akhir 72 px, "PRESS R" semua legibel di atas panel hantu), dan
  screenshot submit `3-victory.jpg` TIDAK terkena (staged shot tidak
  melewati breather, `waveState='fight'`). Bukan pemblokir submit.
- **Saran:** satu baris — reset `waveState='fight'` saat victory
  (`world.js:380`), atau lewati panel bila `state==='victory'`
  (`render.js:395`). Perlu bundle + verifikasi ulang karena `render.js`/
  `world.js` masuk dossier.

### C4 (bawaan v2, pindah frame) — KOSMETIK: "BEST" ganda di frame victory
- **Isi:** `3-victory.jpg` menampilkan `BEST 043210` dua kali — sekali di
  tengah ("Best 043210 · The flame still burns.") dan sekali di
  kiri-bawah HUD. Cacat yang sama dengan C4 v2 (dulu di `3-start.jpg`,
  kini di frame penggantinya).
- **Reproduksi:** buka `screenshots/3-victory.jpg`, lihat tengah vs
  kiri-bawah.
- **Saran:** hapus salah satunya; kosmetik, bukan pemblokir.

### Bukan cacat (dicatat agar tidak disalahartikan)
- Teks HUD "DASH…" (bukan "DASH READY [SPACE]") di `1-surge.jpg` adalah
  indikator cooldown yang disengaja (`render.js:236`: `ready ?
  'DASH READY  [SPACE]' : 'DASH…'` — staged surge memakai
  `dashCooldown 0.9`).
- "OBJECTIVE: DOWN 36 SHADES — 0/36" dan skor 000000/000050 di screenshot
  live saya adalah artefak penahanan wave oleh driver tes (tidak ada kill
  sebelum wave dikosongkan), bukan nilai game. Di permainan nyata angkanya
  normal (cover: 6/9; staged victory: 36/36).
- Catatan sub-piksel V3c (shade 75° +0,5 px di denyut maks) — tidak
  terlihat di frame yang di-ship; bukan cacat.
- C2, C6, C6b, C5 v2/v2.1 TERTUTUP (lihat V2–V4). C7 (redundansi judul
  panel) masih ada apa adanya di `2-choice.jpg` yang tidak disentuh.

## 5. Penilaian per kriteria juri §40 (1–5, dari screenshot + dossier SAJA — seperti juri asli; game TIDAK dijalankan untuk k1/k2/k4)

| # | Kriteria | Nilai | Putusan | Bukti |
|---|---|---|---|---|
| 1 | Game arcade lengkap di screenshot: skor di atas, lives di sudut, nomor wave, game over + skor akhir | 5 | LULUS | Skor 6-digit atas-tengah, lives kiri-atas, `WAVE n/10` + 10 dot kanan-atas di keempat frame; `4-end.jpg`: `THE FLAME HAS FADED` + `FINAL SCORE 018320` + wave 6; **baru: `3-victory.jpg` membuktikan game bisa tamat** — `THE RING ENDURES` + `FINAL SCORE 043210` + `WAVE 10/10` |
| 2 | Fun & depth: aturan 10 detik, eskalasi terbaca, skor membayar risiko | 4 | LULUS | Eskalasi terbaca (WAVE 5/10, objektif COLLECT 9, SURGE penuh, COMBO x5.0); skor = mata uang (FEED −500 vs BANK, objektif +250); kampanye 10 wave berujung menang (skor akhir 043210 memberi arah). Minus 1: baris aturan 10 detik TIDAK lagi terlihat di frame mana pun — dulu ada di title screen yang kini diganti victory; dan kedalaman sistem tetap di bawah referensi top (arena loop vs "many interlocking systems") |
| 3 | Feel & polish: restart instan, kontrol se-frame, alasan kematian jelas | 4 | LULUS | "PRESS R TO REIGNITE — INSTANT RESTART" di game over + "PRESS R TO PLAY AGAIN" di victory; alasan kematian bernama terlihat di `4-end.jpg`; DASH READY [SPACE] di HUD. Minus 1: kontrol orbit tidak lagi terlihat di frame (baris kontrol ikut terhapus bersama title); C8 tidak dihitung di sini karena tidak terlihat juri (hanya live) |
| 4 | Look & originality: sprite tebal terbaca, kontras tinggi, bukan copy game kabinet | 4 | LULUS | C2/C6/C6b hilang — cover bersih; frame victory memberi variasi keempat (sebelumnya title monoton); konsep orbit-ring asli, api emas / wisp cyan / shade magenta bermata, kontras tinggi. Minus 1: tetap arena neon generik dibanding "distinctive dense look" referensi top; BEST ganda (C4) di frame victory |
| 5 | Structure: outline menunjukkan source terpisah per file, satu job jelas, bernama sesuai tugas | 5 | LULUS | Dossier: 10 file source, 0 vendored, 0 asset; tiap file header "One job: …"; shot `victory` tinggal di `shots.js` (satu job: staged states), tidak ada file baru/merangkap |

## 6. Kejujuran metodologi (dua artefak tes, BUKAN bug game)

1. **Run 1 — port 8081 sudah dipakai telbot.** Driver pertama
   men-spawn `serve.ts --port 8081` tanpa cek kesiapan; port itu dipakai
   proses lain (`telbot`, pid 2563), server gagal `EADDRINUSE` diam-diam
   (stdio ignore), halaman 404, `window.__ember` undefined. Obat: pindah
   ke port 8091/8092/8093/8094 + driver mengasumsikan tidak ada server
   yang sudah jalan. Tidak ada hubungannya dengan game.
2. **F1 run 1 — tap ArrowRight tidak menggerakkan wisp.** Orbit membaca
   tombol HELD (`input.js:67-68`, `held.has('right')`), bukan edge; tap
   down+up seketika = nol frame tombol tertahan, jadi sudut tidak bergerak
   — sementara ganti ring (edge, `wasPressed`) bekerja pada tap yang sama.
   Obat: tahan tombol 800 ms (`ember-v22-f1b.mjs`) → angle −1,57 → +0,51.
   Ini artefak driver, bukan bug game; pola yang sama sudah dicatat di
   v2.1 §5 (jam headless, cooldown dash).

## 7. Catatan & batas pengujian v2.2

- Yang TIDAK diuji ulang (sudah PASS di v2/v2.1, tidak disentuh v2.2):
  sistem objektif per wave (+250), FEED-vs-BANK live, SURGE dash,
  flame hit, keseimbangan permainan panjang 10 wave manusia.
  Verdict v2.1 untuk semua itu tetap berlaku.
- C8 ditemukan karena run ini memotret layar victory LIVE — v2/v2.1
  hanya memeriksa state + R restart tanpa screenshot live victory.
  Screenshot live victory v2.2 tersimpan (`live-victory.jpg`,
  `live-victory-plus3s.jpg`) sebagai bukti.
- `makefun check` / bundle / submit dan sim-judge vs top rank bukan tugas
  tester (koordinator).

---

# ADDENDUM v2.1 — EMBER RING (best-arcade-game-20261201-2000)

Tester independen (putaran cepat, FOKUS v2.1 saja). Repo:
`/home/hatch/workspace/makefun/arcade-game`, commit `69d20c9`
"EMBER RING v2.1 — wave objectives (+250), death reason on game over, denser
cover (fixer round 2 for R2)". Tugas diterima 2 Des 2026 12:53 WIB; laporan
selesai sebelum batas 13:20 WIB. Kode game TIDAK diubah — hanya diuji dan
dilaporkan. Laporan v2 di bawah ini TIDAK diubah; addendum ini hanya menambah
verifikasi v2.1.

## Verdict akhir v2.1: LAYAK SUBMIT

Ketiga perubahan fixer putaran 2 terverifikasi hidup lewat permainan nyata di
headless Chromium (bukan sekadar baca kode): sistem objektif per wave
(DOWN / COLLECT / NO DAMAGE) dengan bonus +250 yang terukur senilai tepat,
alasan kematian yang kini menetap di layar game over (live + `4-end.jpg`),
dan cover yang lebih padat di sepertiga bawah dengan baris objektif terbaca
pada 768×480. **21/21 cek PASS** (satu cek sempat FAIL di run perantara
karena artefak metodologi tes — lihat "Kejujuran metodologi" — lalu PASS pada
run ulang yang diperbaiki). Dossier deterministik byte-identik (sha256 sama
persis dengan klaim FIX_REPORT §8). Tidak ada cacat baru di atas minor/
kosmetik; tidak ada yang memblokir submit R2 (cutoff 15:00 WIB).

## 1. Metode (khusus v2.1)

- Serve: `node serve.ts --port 8080` (repo sendiri), Chromium headless
  Playwright `chromium-1254` via CDP, viewport 1280×720
  (`Emulation.setDeviceMetricsOverride`). Driver baru untuk run ini:
  `/home/hatch/workspace/makefun/ember-v21-tester.mjs` (run penuh),
  `ember-v21-probe.mjs` + `ember-v21-debug.mjs` (diagnosis artefak),
  `ember-v21-t1popup.mjs` (konfirmasi popup T1c). Screenshot live di
  `/home/hatch/workspace/makefun/ember-v21-shots/`.
- Mekanik didorong lewat permainan nyata: dash dengan tombol SPACE asli,
  ember/shade ditempatkan lewat `window.__ember` HANYA sebagai umpan
  (posisi/kecepatan 0), semua kill/pickup/damage/clear tetap berjalan lewat
  loop game + input keyboard asli. `startWave(n)` dipakai untuk mencapai
  wave yang dituju — sama seperti eksposur `startGame` yang sudah ada.
- Screenshot repo dibaca visual pada 1280×720 penuh DAN hasil downscale
  PIL ke 768×480 (ukuran contact sheet juri).

## 2. Hasil tiap tes v2.1

### T0 — Start: PASS

| Tes | Hasil | Bukti |
|---|---|---|
| T0 start | PASS | `state=playing wave=1 lives=3`, objektif `kill "DOWN 9 SHADES" target=9 progress=0` |

### T1 — Objektif DOWN (wave 1, target 9): PASS (6/6 setelah 1 run ulang)

Dash kill nyata (shade di offset radial +40 px dari ring wisp: di dalam
killR 50, di luar touchR 29 — lihat "Kejujuran metodologi" soal kenapa
offset 0 dan +40 bermasalah di run perantara).

| Tes | Hasil | Bukti |
|---|---|---|
| T1a objektif wave 1 | PASS | `type=kill label="DOWN 9 SHADES" target=9` |
| T1b progres 8/9 | PASS | setelah 8 dash kill: `progress=8 done=false combo=16` (cap) |
| T1c DOWN tercapai | PASS | kill ke-9: `done=true progress=9`, popup **`OBJECTIVE COMPLETE +250`** tertangkap live (run ulang popup, TTL popup hanya 1,1 dtk), `flameLine="The flame blazes — objective complete! +250"` |
| T1d delta skor 875 | PASS | delta kill ke-9 TEPAT **875 = 125 near-miss (25×5,0) + 500 kill (100×5,0) + 250 bonus** — bonus terisolasi dari komponen lain karena combo sudah cap 16 |
| T1e baris ringkasan DONE | PASS | `clearLine="WAVE 1 CLEARED — OBJECTIVE DONE +250"`; panel pilihan live menampilkannya (shot `v21-choice-done.jpg`) + HUD kanan `OBJECTIVE DONE +250` |
| T1f HUD progres | PASS | shot live `v21-hud-wave1.jpg`: `OBJECTIVE: DOWN 9 SHADES — 0/9` di bawah baris wave |

### T2 — Objektif COLLECT (wave 2, target 6): PASS (3/3)

Ember ditempatkan di posisi wisp, diambil lewat loop game (bukan panggil
fungsi).

| Tes | Hasil | Bukti |
|---|---|---|
| T2a objektif wave 2 | PASS | `type=collect label="COLLECT 6 EMBERS" target=6` (= 4+wave ✓) |
| T2b progres 5/6 | PASS | setelah 5 ember: `progress=5 done=false`; shot live `v21-hud-collect.jpg`: `OBJECTIVE: COLLECT 6 EMBERS — 5/6` |
| T2c COLLECT tercapai | PASS | ember ke-6: `done=true progress=6`, popup `OBJECTIVE COMPLETE +250`, delta skor TEPAT **375 = 125 ember (50×2,5) + 250 bonus** |

### T3 — Objektif NO DAMAGE (wave 3 & 6): PASS (4/4)

| Tes | Hasil | Bukti |
|---|---|---|
| T3a objektif wave 3 | PASS | `type=flawless label="NO DAMAGE" target=1` |
| T3b gagal saat shade capai api | PASS | shade radius 50 (≤54) → `failed=true done=false`, flame 100→66 (tepat −34), lives tetap 3 |
| T3c baris ringkasan FAILED | PASS | `clearLine="WAVE 3 CLEARED — OBJECTIVE FAILED (NO DAMAGE)"` |
| T3d berhasil → +250 TEPAT | PASS | wave 6 dibersihkan tanpa damage: `done=true`, delta skor TEPAT **250** (tidak ada kill/ember di antaranya; `embersCollected` 6→6 — bonus murni), `clearLine="WAVE 6 CLEARED — OBJECTIVE DONE +250"` |

### T4 — Baris ringkasan MISSED: PASS (2/2)

| Tes | Hasil | Bukti |
|---|---|---|
| T4a flame hit ≠ progres kill | PASS | 2 shade mencapai api: `progress=0 shades=0 flame=32` (100−2×34) — shade yang membakar api tidak menambah progres DOWN |
| T4b MISSED 7/9 | PASS | 7 dash kill lalu wave clear: `clearLine="WAVE 1 CLEARED — OBJECTIVE MISSED (DOWN 9 SHADES 7/9)"` |

### T5 — Game over + alasan kematian + R restart: PASS (5/5)

| Tes | Hasil | Bukti |
|---|---|---|
| T5a game over (shade) | PASS | lives 1 + shade menyentuh wisp → `state=gameover reason="A shade caught your wisp!"` |
| T5b alasan MENETAP | PASS | setelah 2,6 dtk (> timer alasan lama 2,2 dtk): `reason` tetap sama; shot live `v21-gameover-shade.jpg` menampilkan `"A shade caught your wisp!"` emas-miring di bawah judul — C1 v2 RESMI TERTUTUP |
| T5c R restart + reset objektif | PASS | ≤600 ms setelah R: `state=playing lives=3 score=0 wave=1`, objektif wave 1 ter-reset (`kill, progress=0`) |
| T5d game over (api padam) | PASS | lives 1 + flame 20 + shade capai api → `state=gameover reason="The flame guttered out!"` (shot `v21-gameover-flame.jpg`) |
| T5e R restart ke-2 | PASS | `state=playing lives=3 score=0` |

### T6 — Console error: PASS

| Tes | Hasil | Bukti |
|---|---|---|
| T6 0 console error | PASS | 0 `Log.entryAdded error` + 0 `Runtime.exceptionThrown` + 0 `consoleAPI error` sepanjang run penuh (juga 0 di semua run ulang/probe) |

### T7 — Dossier & screenshot v2.1: PASS

- `MAKEFUN_OUTPUT_DIR=out node main.ts` 2× → sha256 dossier.json IDENTIK:
  `f455e5841a2c3b40922c59032ce39b351c0a2ffe998c04245071a73f7f8c9750`
  — **sama persis dengan klaim FIX_REPORT §8** (dossier 405.074 byte,
  4 gambar, `diff -r` kedua output kosong).
- Screenshot: 4 file, SEMUA 1280×720 JPEG, ≤ 256 KiB:
  `1-surge.jpg` 63.085 B, `2-choice.jpg` 73.132 B, `3-start.jpg` 68.011 B
  (tidak berubah di v2.1), `4-end.jpg` 53.107 B — sesuai klaim §8
  (53.107–73.132 B). `3-start.jpg` tidak diubah commit v2.1, jadi tidak
  diuji ulang.

## 3. Penilaian visual — contact sheet 768×480

**(a) Cover `1-surge.jpg` — sepertiga bawah kini padat: YA (C3 v2 TERTUTUP).**
Dibanding v2 (bawah hanya starfield + garis flame), kini ada ±6 shade +
3 ember di sepertiga bawah (baris bawah y≈620–700) di samping garis flame.
Semua elemen terbaca pada 768×480 tanpa memperbesar: skor `052480`,
`COMBO x5.0`, `EMBERS 47`, `WAVE 5/10` + dot emas, `SHADES LEFT: 26`,
**`OBJECTIVE: COLLECT 9 EMBERS — 6/9`** (baris baru v2.1, terbaca jelas),
`DASH SLASH +500`, `SURGE BURST!`, `SURGE READY`, garis flame, LIVES 2 hati,
`BEST 052800`. Komposisi tetap klimaks (17 shades + 7 embers di frame).

**(b) `2-choice.jpg` — baris ringkasan terbaca: YA.**
Panel menampilkan judul `WAVE 5 CLEARED!` + baris emas
`WAVE 5 CLEARED — OBJECTIVE DONE +250` + HUD kanan `OBJECTIVE DONE +250`,
kedua opsi [1]/[2] + countdown `Next wave in 5s` — semuanya terbaca pada
768×480, tanpa overlap. Redundansi judul vs baris ringkasan (mengulang frasa
"WAVE 5 CLEARED") masih terlihat — sudah dicatat fixer sebagai wording
persis brief; kosmetik, bukan cacat (lihat C7).

**(c) `4-end.jpg` — alasan kematian terlihat: YA (C1 v2 TERTUTUP).**
`"A shade caught your wisp!"` emas-miring di bawah `THE FLAME HAS FADED`,
terbaca penuh pada 768×480 maupun live (T5b). Kriteria 3 juri ("a clear
reason for every death") kini terpenuhi dari screenshot.

## 4. Daftar cacat v2.1 (tidak ada blocker)

Tidak ada cacat baru di atas minor/kosmetik. Dua cacat v2 yang dibawa
(v2 C2, C5) masih ada apa adanya; C1 dan C3 v2 TERTUTUP oleh v2.1.

### C2 — KOSMETIK (bawaan v2, TIDAK diperbaiki di v2.1): popup "SURGE BURST!" masih menabrak sprite shade di cover
- **Isi:** di `1-surge.jpg` teks `SURGE BURST!` (x≈880, y≈420) masih
  bersentuhan dengan shade pink di tepi kanan — tanda "!" menyentuh sprite.
  Terlihat di 1280×720 maupun 768×480. Posisi popup tidak berubah di
  `shots.js` v2.1.
- **Reproduksi:** buka `screenshots/1-surge.jpg`, lihat kanan-tengah.
- **Saran:** geser popup ke kiri ~40 px (saran yang sama seperti v2).

### C6 — KOSMETIK (baru, minor): satu shade baris bawah cover terpotong tepi frame
- **Isi:** shade pink di tengah-bawah cover (y≈700) terpotong setengah oleh
  tepi bawah frame. Hanya satu sprite, di area yang sudah padat.
- **Reproduksi:** buka `screenshots/1-surge.jpg`, lihat bawah-tengah.
- **Saran:** geser shade itu naik ~15 px di shot `surge` bila ada putaran
  berikut; bukan pemblokir.

### C7 — KOSMETIK (sudah dicatat fixer): judul panel mengulang baris ringkasan
- **Isi:** di `2-choice.jpg` judul `WAVE 5 CLEARED!` + baris ringkasan
  `WAVE 5 CLEARED — OBJECTIVE DONE +250` mengulang frasa yang sama.
  Disengaja (wording persis brief fixer). Terbaca baik; hanya redundan.
- **Saran:** tidak perlu diubah sebelum R2; bila ada putaran berikut,
  baris ringkasan bisa dipersingkat menjadi `OBJECTIVE DONE +250` saja.

### C5 — KOSMETIK (bawaan v2, TIDAK berubah): baris kontrol pertama `3-start.jpg` menyinggung glow api
- Tetap terbaca; dicatat ulang agar tidak hilang. Shot tidak disentuh v2.1.

### Bukan cacat (dicatat agar tidak disalahartikan)
- `SHADES LEFT: 999` pada screenshot live saya (`v21-hud-*.jpg`) adalah
  artefak penahanan wave oleh driver tes (`shadesToSpawn=999`), bukan nilai
  game. Di permainan nyata angkanya normal (cover: 26).
- Teks merah pudar `"A shade caught your wisp!"` di bawah layar game over
  live (`v21-gameover-shade.jpg`) adalah sisa tampilan alasan transient
  lama yang sedang memudar; alasan emas-miring di bawah judul adalah yang
  menetap (C1). Keduanya tidak bertabrakan.

## 5. Kejujuran metodologi (dua artefak tes, BUKAN bug game — keduanya didiagnosis dan diperbaiki sebelum verdict)

1. **Run 1 — shade tepat di posisi wisp membunuh wisp, bukan ter-dash.**
   Shade yang ditempatkan TEPAT di wisp memicu touch-check SEBELUM
   shred-check dalam frame yang sama, jadi wisp kehilangan nyawa beruntun
   sampai game over dan semua tes sesudahnya berjalan di state gameover.
   Ini perilaku game yang benar (dash ke arah shade yang menempel itu
   berisiko), bukan bug. Obat: tempatkan shade di offset radial dari ring
   wisp, seperti pemain sungguhan.
2. **Run 2 — `freeze()` mematikan `shadesToSpawn=0` sehingga wave langsung
   clear begitu shade terakhir mati.** Wave berikut mulai sendiri dan
   objektif tertukar di tengah tes (progres terbaca 0). Obat: tahan
   `shadesToSpawn=999` selama menguji objektif, baru nol-kan saat sengaja
   mau wave clear (`clearWave()`).
3. **Run 3 — jam game headless ~0,7× wall-clock.** Sleep 1300 ms (wall)
   < cooldown dash 1,1 dtk (game-time), jadi sebagian tekanan SPACE jatuh
   di masa cooldown dan diabaikan game dengan benar — pola bunuh/meleset/
   bunuh-2 yang tampak sistematis. Diagnosis dibuktikan instrumentasi
   (`ember-v21-debug.mjs`): pada probe yang gagal, `dashCooldown` masih
   0,17 saat SPACE ditekan dan dash tidak pernah jalan (`dashTimer` tetap
   −0,01, sudut wisp tidak bergerak). Obat: poll `dashCooldown<=0` sebelum
   tiap dash (`waitCooldown`), bukan sleep tetap. Run penuh terakhir dengan
   obat ini memberi 9/9 kill bersih pada offset yang sama (+40 px) —
   hipotesis awal "offset +40 tepat di batas killR" DITARIK karena tidak
   terbukti dan tidak diperlukan lagi untuk menjelaskan data.
4. **T1c run penuh — popup tidak tertangkap karena TTL 1,1 dtk.**
   Snapshot ~1,3 dtk (wall) setelah kill sudah melewati TTL popup
   (`world.js:92`, `ttl: 1.1`); bonusnya sendiri terbukti lewat
   `done=true`, progres 9, delta TEPAT 875, dan flameLine. Run ulang
   `ember-v21-t1popup.mjs` dengan polling cepat menangkap popup
   `OBJECTIVE COMPLETE +250` live pada kill ke-9 — T1c PASS penuh.

## 6. Catatan & batas pengujian v2.1

- Yang TIDAK diuji ulang (sudah PASS di v2, tidak disentuh v2.1):
  playtest dasar, panel FEED-vs-BANK, SURGE, flame hit, victory,
  keseimbangan permainan panjang 10 wave. Verdict v2 untuk semua itu tetap
  berlaku.
- Layar kemenangan "THE RING ENDURES" masih TIDAK masuk ke 4 screenshot
  submit (gap v2 §6, sengaja ditunda fixer ke R3). Fungsionalitasnya PASS
  di v2; juri tetap tidak mendapat bukti visualnya.
- Rotasi objektif wave % 3 diverifikasi untuk wave 1 (DOWN), 2 (COLLECT),
  3 (NO DAMAGE gagal), 6 (NO DAMAGE berhasil); wave 4/5/7+ memakai rumus
  yang sama (`objectiveFor`, `objectiveCollectTarget = 4 + wave`) dan
  rotasinya terbaca dari kode + cover wave 5 (COLLECT 9 = 4+5 ✓).
- Semua angka skor di atas dihitung dari rumus game
  (`multiplier = 1 + floor(combo/2) × 0,5`, cap combo 16) dan cocok dengan
  popup yang tampil live (deret `NEAR MISS +25…+125`,
  `DASH SLASH +150…+500` pada run popup).

---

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

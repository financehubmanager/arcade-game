# SIM-JUDGE REPORT — EMBER RING (best-arcade-game-20261201-2000)

## Setup
- **Proxy:** DeepSeek `deepseek/deepseek-v4.1-flash:free` via Sandbase (NOT Gemini:
  Gemini `gemini-3.5-flash` returned HTTP 429 twice, 90 s apart, retries exhausted).
  Caveat per skill: kalibrasi DeepSeek TIDAK mentransfer 1:1 dari Gemini (2/2 awal),
  jadi verdict ini opini kedua yang kuat, bukan verdict Gemini — tapi panel ini
  berisi 3 referensi eksternal kuat (bukan verdict tanpa referensi), dan ketiga duel
  dimenangkan dengan margin 3–5 di kriteria yang sama (k1), pola yang konsisten
  di dua urutan slot.
- **Input (sama seperti juri asli):** contact sheet (cover 1-surge.jpg besar di atas,
  3 shot kecil di bawah) + outline dossier ≤1.536 token; kriteria §40 judge-briefs.md
  (kutipan berurut dari RULES.txt).
- **Referensi (hasil final terpublikasi, hanya dibaca untuk dinilai, tidak disalin):**
  - REF-Fighting — Two-player fighting game v2, FINAL #1481/7242, 64,8% win rate.
  - REF-Turkey — Turkey Run v4, FINAL #872/2015, 51,2%.
  - REF-Physics — Physics sandbox v4, FINAL #3050/6517, 51,7%.

## Hasil duel (2 panggilan tiap duel, dua urutan slot)
| Duel | Call 1 | Call 2 | Rata-rata | Kriteria penentu |
|---|---|---|---|---|
| EMBER RING vs Fighting | A +3 (k1) | A +4 (k1) | **+3,5** | k1 |
| EMBER RING vs Turkey | A +3 (k1) | A +3 (k1) | **+3,0** | k1 |
| EMBER RING vs Physics | A +4 (k1) | A +5 (k1) | **+4,5** | k1 |

**Panel win rate: 3/3 = 1,00.**

Alasan juri (diringkas dari JSON duel): EMBER RING menunjukkan checklist k1 lengkap —
skor di atas, lives di sudut, nomor wave, dan game over dengan skor akhir — sementara
ketiga referensi kekurangan sebagian elemen itu di screenshot mereka; combo multiplier,
bonus dash-slash, dan wave yang meningkat juga memberi k2 (risk-reward scoring) yang
lebih terbaca. K3–k5 seri di sebagian besar duel (restart instan, tampilan orisinal,
struktur file).

## Verdict: WORTH SUBMIT
Panel win rate 1,00 > 0,5; tidak ada duel yang kalah; tidak ada putaran fixer yang
dibutuhkan. Lanjut ke langkah repo (push → bundle → check → submit). R1 cutoff
09:00 WIB (<12 jam) juga memenuhi syarat lanjut untuk verdict weak — tidak relevan,
verdict di sini penuh.

## Catatan jujur
- Provider DeepSeek, bukan Gemini — bila Gemini pulih, duel ulang bisa jadi
  cross-check, tapi tidak ada waktu/kuota yang mengharuskan: margin 3–5 di k1
  (checklist objektif yang memang terpenuhi di screenshot) bukan sinyal tipis.
- Referensi adalah entry kita sendiri dari bounty lain dengan hasil final
  terpublikasi — pembanding yang sah untuk sim-judge (bukan untuk ditiru kodenya).

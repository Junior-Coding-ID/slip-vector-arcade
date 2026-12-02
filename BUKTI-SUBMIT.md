# BUKTI-SUBMIT — SLIP VECTOR: TIDEWARD SKIMMER

Build dir: `~/workspace/bounty-02des-arcade/slip-vector-build/`
Commit: `8bf305f` (on top of `makefun init` anchor `d7d5954a09adab63c947667107c4bc3681a03f46` round 34461186)
Session: f89da84d-e442-4cd6-b34e-17c843fd0cd0 (subagent; parent attaches usage rows)

| # | Kriteria | Lokasi bukti | Cara uji | Hasil aktual |
|---|---|---|---|---|
| 1 | Offline penuh, tanpa CDN | `game/index.html`, `game/js/*.js` | grep http/https/src eksternal; headless load + Network.loadingFailed | Tidak ada referensi eksternal; 0 network failure saat load di headless Chrome |
| 2 | Struktur sesuai kontrak main.ts/vendor/ | `main.ts`, `vendor/makefun-game.ts` | `cmp` kit vs copy; `makefun check` | vendor byte-identik dengan kit; check: entrypoint PASS, license_osi PASS, snapshot PASS |
| 3 | 4 screenshot valid format/ukuran/rasio | `screenshots/shot1..4.png` | PIL: ukuran + dimensi + byte | 1280x800 semua; 55.146 / 75.216 / 65.523 / 58.517 byte — semua < 256 KiB; tiap scene dirender 2x dengan hash PNG identik (seeded RNG) |
| 4 | Tanpa PAUSED/FPS/debug | `game/js/*.js` | grep | Tidak ada teks PAUSED/FPS/debug di game |
| 5 | Uji thumbnail 253x158 + grayscale lolos | `/tmp/thumb-shot1..4.png` | PIL downscale + grayscale, dilihat | Lolos: skor, streak x4/x8 MAX, cincin graze, peluru, bar BANK + SPACE tetap terbaca di keempatnya |
| 6 | Tanpa error console saat main 3+ menit | soak headless 180 dtk | CDP Runtime console + exception listener, mouse mengembara, SPACE berkala, hop wave 3-11 | PASS — 0 console errors/exceptions dalam 180 dtk; 7/7 jenis musuh terlihat, 36 kills, 4 graze; run berakhir gameover (bot buta mati 3x — lives bekerja) |
| 7 | Restart R/klik 5x berturut-turut tanpa loop/listener ganda | play-test CDP | Mati 3x lalu R, 5 ronde | PASS — 5/5 kembali playing, lives 3 |
| 8 | Lives 3 bekerja, game over muncul, hi-score ter-update | play-test CDP | 3 hit paksa | PASS — lives 3->0, mode gameover, NEW BEST + hi-score tersimpan |
| 9 | Graze hasilkan tier G1/G2/G3 sesuai jarak | play-test CDP | Peluru 12px dari kapal (gap 1 = G3) | PASS — bank +300 = 100x3x1; streak +1 |
| 10 | Cash-out ubah bank jadi skor + bersihkan peluru; kena hit bakar bank | play-test CDP | bank 6000 + SPACE; lalu hit paksa | PASS — skor +6000 (700->6741 incl. kill), bank 0, streak x1; hit: lives -1, bank 500->0 |
| 11 | Decay berjalan setelah 2,0 dtk tanpa graze | play-test CDP | lastGrazeAt di-age 5 dtk | PASS — bank 300->224 dalam 3,5 dtk (8%/dtk), flag decaying=true |
| 12 | Wave 1-12 bisa dicapai, wave clear terpicu, Endless masuk setelah wave 12 | play-test CDP | Fast-forward clear wave 2->3; lompat wave 12 clear | PASS — wave +1 per clear; wave 12 clear -> endless=true, wave 13 |
| 13 | Tanpa crash saat >300 peluru | play-test CDP | 320 peluru sekaligus | PASS — state.time maju 1,50 dtk dalam 1,5 dtk wall-clock |
| 14 | Aturan menggantikan/menambah SURGE diperiksa | RULES.txt | Dibaca: satu entri per entrant, terbaru yang dihitung | Diketahui: submit baru MENGGANTIKAN SURGE v1 — keputusan submit di tangan koordinator |
| 15 | Pesan layar judul + petunjuk 10 detik terbaca | title.png | Headless screenshot title | PASS — "SLIP VECTOR / TIDEWARD SKIMMER", "Selip dekat peluru = GRAZE · SPACE = cash out", "klik / tekan tombol apa pun" |

## main.ts run-twice (determinisme)

- `MAKEFUN_OUTPUT_DIR=/tmp/outC node main.ts` -> OK; `/tmp/outD` -> OK
- `diff -r /tmp/outC /tmp/outD`: identik; semua sha256 per-file identik (dossier.json 92aea67942ce…)
- dossier.json 400.775 byte (< 1,5 MiB); total /output 713.044 byte (< 64 MiB)

## Grader-sim

- Salinan repo ke /tmp/gradersim (chmod a-w, read-only), dijalankan dari cwd `/` dengan MAKEFUN_OUTPUT_DIR=/tmp/gradersim-out: exit 0, output identik dengan /tmp/out1.

## Kit CLI check

- `node cli/makefun.mjs check --kit . --repo <build>`: 5 passed, 1 failed, 16 skipped
- Yang gagal hanya `transcripts_present` — bundle transkrip dibuat parent saat submit (bukan bagian build ini).
- Catatan: kit lokal level 79 vs site level 92 — CLI menyarankan download kit baru; tidak dilakukan (di luar tugas build; parent yang memutuskan).

## Screenshot

- Diambil headless Chromium (Playwright chromium-1255 via ~/workspace/impeccable-chrome.sh) dari `?shot=1..4`, dirender pipeline game asli, state preset deterministik di `game/js/scenes.js`.
- Cover (pertama by name): `shot1.png` — Wave 3 BLOOM, graze +600.

## Yang dipotong (P2, sesuai cut list Claude)

- Audio (tidak ada file suara; game senyap) — cut #1.
- SHIFT fokus: TETAP ADA (murah, 3 baris di player.js).
- Parallax latar: hanya 2 band statis + motes (bukan parallax berlapis).
- Hi-score persisten: TETAP ADA via localStorage try/catch.
- Variasi Endless: komposisi acak pool wave 4-11 + budget, tanpa varian musuh baru.
- Aegis fase 2: tidak ada.
- Getar layar (screen shake): tidak ada.

## Risiko / catatan jujur

- Graze G3 butuh peluru lewat dalam gap <=8 px dari hitbox r=6 — di permainan nyata graze G1/G2 jauh lebih umum; bank tetap mengalir.
- Sprinter telegraph (garis putus-putus karang) memanjang melewati area skor di shot 2 — disengaja (telegraph harus terlihat), tapi agak ramai di thumbnail.
- Musuh Aegis: celah perisai 120° berputar; pemain baru mungkin bingung kenapa tembakan mental — ada spark + tick krem di tepi celah sebagai petunjuk.
- Tidak ada audio sama sekali; juri kriteria 3 (feel) tidak dapat poin dari suara.
- Game belum diuji di Chrome desktop sungguhan oleh manusia — hanya headless CDP (klik, tombol, mouse). Parent/koordinator sebaiknya main 1 menit di browser sebelum submit.

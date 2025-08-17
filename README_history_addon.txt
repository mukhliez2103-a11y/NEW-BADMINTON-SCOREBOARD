
MATCH HISTORY ADDON (non-destructive)
====================================
File ini menambahkan 2 fitur:
1) Save Match (menyimpan: durasi, pemain, skor) ke localStorage
2) History Match (popup bergaya memakai MATCH HISTORY.png)

Cara pasang (TANPA merusak file lama):
--------------------------------------
1) Salin 2 file berikut ke folder yang sama dengan index.html anda:
   - history_addon.css
   - history_addon.js
   - (pastikan asset MATCH HISTORY.png ada di folder yang sama)

2) Tambahkan baris berikut ke index.html (SEBELUM </body>):
   <link rel="stylesheet" href="history_addon.css">
   <script src="history_addon.js" defer></script>

Kustomisasi tampilan:
---------------------
Ubah variabel CSS di :root pada history_addon.css, misalnya:
  --mh-content-pad-top, --mh-actions-gap, --mh-btn-pad, dst.

Catatan durasi:
---------------
- Addon memulai stopwatch internal saat skor pertama kali berubah dari 0–0.
- Jika stopwatch belum berjalan, addon akan mencoba membaca teks timer
  yang ada di halaman (selector di history_addon.js bagian SEL.timerDisplay)
  lalu dinormalisasi ke format HH:MM:SS.

Semua logika & style berdiri sendiri, tidak menimpa style.js/style.css lama.

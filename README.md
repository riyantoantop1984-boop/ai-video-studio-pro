# AI Video Studio Pro

Aplikasi web pribadi untuk menyiapkan prompt video AI dari gambar referensi.

## Status
Versi awal berisi antarmuka responsif untuk Android: unggah gambar, pratinjau, prompt, durasi, rasio, dan gaya visual.

**Penting:** tombol saat ini hanya memeriksa input. Pembuatan video belum aktif karena belum ada backend/API video yang terhubung. Jangan pernah menaruh API key di `index.html`, JavaScript browser, atau repository publik.

## Menjalankan
Buka `index.html` melalui GitHub Pages atau hosting statis.

## Tahap integrasi video
Tambahkan backend (misalnya Cloud Run atau server pribadi) yang:
1. Menyimpan API key sebagai environment secret.
2. Menerima gambar dan prompt dari aplikasi.
3. Memanggil API video Google yang tersedia untuk akun/proyek.
4. Memeriksa status job sampai selesai.
5. Mengembalikan URL hasil video yang aman untuk diunduh.

Periksa ketersediaan model, wilayah, harga, batas durasi, dan syarat API terbaru sebelum mengaktifkan integrasi.

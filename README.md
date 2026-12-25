# factqyu-assets

Aset gambar publik untuk artikel Factqyu App dan UnrealMind. Setiap gambar raster yang masuk ke branch `main` otomatis dibuatkan versi AVIF beserta beberapa ukuran responsif oleh GitHub Actions.

## Folder aset

- `mengenal-roblox/` — lima gambar JPG untuk artikel *Apa Itu Game Roblox? Sejarah, Cara Main, dan Ekosistemnya*.
- `unrealmind/apa-itu-roblox/` — empat gambar PNG untuk artikel UnrealMind *Apa Itu Roblox? Pengertian, Cara Kerja, dan Roblox Studio*.
- `unrealmind/belajar-lua-roblox/` — gambar untuk artikel *Belajar Dasar Pemrograman Lua di Roblox Studio (Luau)*.
- `unrealmind/tools-game-dev/` — lima gambar WebP untuk artikel *Tools Game Dev Terbaik untuk Membuat Game dari Nol*.

## URL CDN UnrealMind

Setelah GitHub Pages dan domain khusus diaktifkan, gunakan:

- https://cdn.unrealmind.dev/unrealmind/apa-itu-roblox/apa-itu-roblox-thumbnail.png
- https://cdn.unrealmind.dev/unrealmind/apa-itu-roblox/ekosistem-roblox-client-studio.png
- https://cdn.unrealmind.dev/unrealmind/apa-itu-roblox/roblox-studio-luau.png
- https://cdn.unrealmind.dev/unrealmind/apa-itu-roblox/keamanan-akun-roblox.png

## Mengaktifkan domain khusus

1. Buka **Settings → Pages** pada repo ini.
2. Pilih **Deploy from a branch**, lalu pilih branch `main` dan folder `/(root)`.
3. Simpan domain khusus `cdn.unrealmind.dev` di bagian **Custom domain**.
4. Di Cloudflare DNS, buat record `CNAME`: nama `cdn`, target `dqsyafrullah.github.io`, mode **DNS only**.
5. Setelah pemeriksaan DNS berhasil dan sertifikat siap, aktifkan **Enforce HTTPS**.

Tambahkan domain di GitHub Pages sebelum membuat record DNS. Gunakan nama file baru saat mengganti gambar agar cache lama tidak menampilkan versi sebelumnya.

## AVIF dan ukuran responsif

Setelah gambar raster (`.png`, `.jpg`, `.jpeg`, `.webp`, `.tif`, atau `.tiff`) di-push ke `main`, workflow membuat file AVIF berdampingan. Untuk sumber `thumbnail.png`, workflow juga membuat varian seperti `thumbnail-480w.avif` dan `thumbnail-960w.avif` sesuai ukuran sumber. File asli tetap dipertahankan supaya URL lama tidak rusak.

Manifest hasil konversi tersedia di `/asset-manifest.json`. Gunakan URL AVIF untuk halaman web agar browser mengunduh ukuran yang sesuai layar, misalnya `thumbnail-480w.avif` pada kartu ponsel dan `thumbnail-960w.avif` pada tampilan lebar.

## URL jsDelivr lama

Aset Factqyu yang sudah ada tetap tersedia melalui:

`https://cdn.jsdelivr.net/gh/DqSyafrullah/factqyu-assets@main/<folder>/<file>`

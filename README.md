# factqyu-assets

Aset gambar publik untuk artikel Factqyu App dan UnrealMind.

## Folder aset

- `mengenal-roblox/` — lima gambar JPG untuk artikel *Apa Itu Game Roblox? Sejarah, Cara Main, dan Ekosistemnya*.
- `unrealmind/apa-itu-roblox/` — empat gambar PNG untuk artikel UnrealMind *Apa Itu Roblox? Pengertian, Cara Kerja, dan Roblox Studio*.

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

## URL jsDelivr lama

Aset Factqyu yang sudah ada tetap tersedia melalui:

`https://cdn.jsdelivr.net/gh/DqSyafrullah/factqyu-assets@main/<folder>/<file>`

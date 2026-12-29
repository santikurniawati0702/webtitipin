# Titipin — aplikasi jastip Laravel

Aplikasi Laravel 12 untuk katalog produk, pesanan pelanggan, pengelolaan produk oleh admin, dan notifikasi pesanan yang diperbarui otomatis di browser.

## Persyaratan

- PHP 8.2 atau lebih baru dengan ekstensi PDO SQLite
- Composer 2

## Menjalankan secara lokal

Di terminal, dari folder proyek:

```powershell
Copy-Item .env.example .env
New-Item -ItemType File -Force database\database.sqlite
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Buka alamat yang ditampilkan oleh `php artisan serve`.

## Akun demo

- Admin: username `admin` / password `admin` (email: `admin@titipin.test`)
- Pelanggan: username `pelanggan` / password `pelanggan` (email: `pelanggan@titipin.test`)

Akun demo dibuat oleh `php artisan db:seed`; ganti konfigurasi demo sebelum aplikasi dipublikasikan.

## Fitur utama

- Registrasi pelanggan, login, dan pembatasan akses admin.
- Halaman login dapat masuk ke akun admin dan pelanggan sekaligus; tampilan dapat dipilih dari sidebar tanpa logout. Kata sandi admin diminta saat kembali ke tampilan admin.
- Nama pelanggan otomatis menjadi nama pengguna awal (dapat diubah jika sudah dipakai). Pelanggan membuat kata sandinya sendiri saat daftar dan masuk memakai username/email serta kata sandi tersebut. Pesanan dan daftar admin selalu memakai akun pelanggan yang sedang login.
- Katalog terpisah per toko (Gacoan, Amanda, Kopi Kenangan, dan Lolipop), dengan filter, pencarian, serta ringkasan total yang interaktif.
- Checkout meminta nomor WhatsApp aktif, memvalidasi formatnya, dan menyediakan tautan WhatsApp langsung untuk admin.
- Pelanggan dapat membatalkan pesanan atau mengganti metode pembayaran saat status masih “Masih dipesankan”.
- Pelanggan dapat mengunggah bukti transfer JPG, PNG, atau PDF (maksimal 5 MB) melalui penyimpanan privat. Admin dapat membuka bukti, mengonfirmasi pembayaran, atau menolak dengan catatan.
- Admin dapat melihat bukti transfer dan mengunduh salinannya.
- Notifikasi pelanggan menjelaskan pembayaran yang disetujui atau alasan pembayaran belum masuk; setelah lunas, notifikasi memberi tahu bahwa nota pembayaran tersedia untuk diunduh. Bukti yang ditolak dapat dikirim ulang.
- Admin dapat membuka pratinjau katalog pelanggan tanpa keluar dari akun admin; pemesanan dinonaktifkan pada pratinjau.
- Notifikasi dapat diklik untuk membuka pesanan terkait dan otomatis ditandai dibaca.
- Laporan admin bertingkat per tahun, bulan, dan hari, dengan unduhan PDF dan Excel 2003 XML (`.xls`).
- Admin dapat memperbarui tahap pesanan menjadi “Masih dipesankan”, “Dalam perjalanan”, “Sampai tujuan”, atau “Dibatalkan”.
- Admin dapat menambah, mengedit, mengaktifkan/nonaktifkan, dan menghapus produk.
- Admin dapat mengunggah foto produk JPG, PNG, atau WebP saat menambah atau mengedit produk.
- Daftar produk admin dapat difilter menurut toko, lengkap dengan jumlah produk pada tiap toko.
- Notifikasi tersimpan di database untuk pesanan baru, pembatalan, pergantian pembayaran, dan perubahan status; halaman mengecek notifikasi baru setiap 8 detik.

## Pengujian

```powershell
php artisan test
```

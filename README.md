# Perpustakaan Carpen — prototipe website (HTML5 + CSS3 + Vanilla JS)

## Cara menjalankan
1. Ekstrak ZIP, lalu buka `index.html` di peramban (Chrome/Edge/Firefox/Safari).
2. Opsional (disarankan): jalankan server lokal, mis. `python -m http.server 8000`, lalu buka http://localhost:8000.
3. Admin: buka `admin/login.html` — akun awal **admin / Admin#2026** (ganti di Admin > Pengaturan).

Semua data tersimpan di `localStorage` peramban (kunci `carpen_db_v1`). Data tidak tersinkron antarperangkat.
Untuk reset: Admin > Pengaturan > Reset Semua Data Prototipe.

## Alur uji cepat
1. Daftar akun (register.html) -> Katalog -> Detail buku -> Ajukan Peminjaman (centang syarat).
2. Admin: Pengajuan Peminjaman -> Setujui.
3. Pengguna: Peminjaman -> Pilih Jadwal Pengambilan (antrean P-xxx).
4. Admin: Antrean -> Panggil/Layani; Pengajuan Peminjaman -> Serahkan Buku (stok berkurang).
5. Admin: Pengembalian -> Konfirmasi (stok bertambah bila layak); Denda -> Catat Pembayaran.

## Catatan penting
- Ini prototipe lokal. Login, hash password (SHA-256 di sisi klien), pembatasan percobaan login, dan hak akses admin/pengguna HANYA di sisi peramban dan tidak aman untuk produksi. Produksi wajib memakai server, hash password kuat (bcrypt/argon2), HTTPS, dan basis data.
- Notifikasi hanya tampil di website. Tombol WhatsApp hanya membuka chat dengan pesan terisi ke +62 831-1978-5148; tidak ada pengiriman otomatis.
- Data 20 buku adalah data contoh fiktif; sampul dibuat sebagai SVG oleh JavaScript.
- Logo: `assets/images/logo.jpg` (ganti sesuai kebutuhan).
- Waktu memakai WITA (UTC+8). Denda Rp1.000/hari; jatuh tempo yang bertepatan hari tutup bergeser ke hari buka berikutnya.
- Pembatasan usia: buku 13+/18+ memerlukan tanggal lahir di profil; pengguna <18 tahun wajib persetujuan wali saat meminjam.

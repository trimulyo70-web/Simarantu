# Panduan Deployment, Keamanan, dan Operasional SIMARANTU

Dokumen ini merupakan panduan lengkap bagi operator sekolah dan tim pengembang **SMA Ma'arif NU 1 Ajibarang** untuk mengoperasikan, mengamankan, membackup, dan men-deploy aplikasi **SIMARANTU**.

---

## 1. Arsitektur & Target Hosting Gratis

Aplikasi dibangun menggunakan **React 19 + TypeScript + Vite + Tailwind CSS v4** dengan autentikasi **Google OAuth (Firebase Auth)** dan basis data **Cloud Firestore Enterprise** (serta disertakan skema PostgreSQL lengkap pada `/supabase/migrations/` apabila sekolah ingin bermigrasi ke Supabase).

### Pilihan Hosting Gratis yang Kompatibel
1. **Cloudflare Pages** (Direkomendasikan untuk frontend SPA Vite):
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Node.js version: `20` atau `22`
   - *Catatan Batasan*: Cloudflare Pages hanya menayangkan aset statis dan Worker ringan. Apabila memakai rute backend Node.js/Express (`server.ts`), gunakan **Google Cloud Run** atau **Vercel / Render**.
2. **Firebase Hosting** (Terintegrasi langsung dengan proyek Firebase aplikasi ini).

---

## 2. Konfigurasi Google OAuth

1. Buka **Firebase Console** -> **Authentication** -> **Sign-in method** -> pastikan provider **Google** berstatus *Enabled*.
2. Tambahkan domain produksi (misalnya `simarantu.smamaarif1ajibarang.sch.id` atau `*.pages.dev`) pada daftar **Authorized domains** di Firebase Auth.
3. Jangan pernah membagikan atau menaruh `service_role` key atau kredensial privat di kode frontend.

---

## 3. Panduan Membuat Akun Super Admin

1. Akun Super Admin awal telah di-bootstrap pada aturan keamanan untuk email:
   `trimulyo70@guru.sma.belajar.id` (wajib email Google terverifikasi).
2. Saat akun tersebut melakukan login Google pertama kali, sistem otomatis membuat dokumen profil pada `/users/{uid}` dengan `role: 'super_admin'` dan `status: 'active'`, serta penanda `/admins/{uid}`.
3. Untuk menambahkan Super Admin cadangan (misalnya Kepala TU), login sebagai Super Admin -> buka menu **Laporan & Pengaturan** -> tab **Pengguna & Role** -> ubah role akun tujuan menjadi `Super Admin` dan status `Aktif`.
4. Untuk mengganti email bootstrap pada kode sumber jika berpindah pengelola IT, perbarui konstanta `SUPER_ADMIN_EMAIL` pada `src/context/SimarantuContext.tsx` dan fungsi `isBootstrappedAdmin()` pada `firestore.rules`, lalu jalankan `DeployRules`.

---

## 4. Panduan Mengganti Data Dummy dengan Data Sekolah Asli

1. Masuk sebagai **Super Admin** dan klik **Inisialisasi Data Awal Sekolah** jika ingin melihat struktur awal.
2. Buka **Laporan & Pengaturan -> Profil & Format Surat**: ubah NPSN, NSS, alamat, nama Kepala Sekolah, NIP, dan format nomor surat sesuai SK sekolah.
3. Buka **Master Data -> Impor CSV**: unggah data siswa asli dari ekspor Dapodik menggunakan format kolom `NIS,NISN,Nama Lengkap,Jenis Kelamin,Kelas,Wali,Telepon`.
4. Buka **Master Data -> Guru & Tendik**, **Kelas & Rombel**, dan **Tahun Pelajaran**: sesuaikan dengan SK pembagian tugas mengajar semester berjalan.
5. Hapus/arsipkan data simulasi siswa contoh melalui tombol aksi **Arsipkan** pada tabel siswa.

---

## 5. Setup Proyek Lokal

```bash
npm install
npm run lint
npm test
npm run dev
```

Buka `http://localhost:3000` pada peramban.

---

## 6. Panduan Backup & Pemulihan Data

### A. Backup Rutin (Harian / Mingguan)
1. **Ekspor Aplikasi**: Gunakan tombol **Ekspor CSV** pada setiap tabel modul (Siswa, Guru, Nilai, Presensi, Inventaris, Surat) atau **Ekspor Excel (.xls)** pada menu **Laporan & Pengaturan**.
2. **Backup Database Terjadwal**:
   - Pada Firestore: aktifkan *Managed Export/Import* ke Google Cloud Storage melalui `gcloud firestore export gs://[BUCKET_BACKUP]/simarantu-$(date +%F)`.
   - Pada Supabase PostgreSQL: aktifkan *Scheduled Backups* di dashboard Supabase atau jalankan `pg_dump --format=custom --file=simarantu_backup.dump`.

### B. Pemulihan Data (Recovery)
1. Jika terjadi kesalahan penghapusan data siswa, buka **Master Data -> Tab Arsip** lalu klik **Pulihkan** (Soft Delete Recovery).
2. Untuk pemulihan database penuh, impor snapshot terakhir via `gcloud firestore import` atau `pg_restore` sebelum mengaktifkan kembali akses tulis operator.

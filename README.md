# SIMARANTU — Sistem Informasi Manajemen SMA Ma’arif NU 1 Ajibarang

SIMARANTU adalah sistem informasi manajemen administrasi sekolah terpadu untuk **SMA Ma’arif NU 1 Ajibarang** yang mencakup pengelolaan bidang **Kurikulum, Kesiswaan, Sarana & Prasarana, Kehumasan, Tata Usaha**, serta portal layanan terpisah untuk **Guru, Siswa, Orang Tua, dan Alumni**.

---

## Ringkasan Arsitektur & Teknologi

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Autentikasi & Hak Akses**: Google OAuth (Firebase Authentication) dengan kontrol 12 role RBAC dan verifikasi aktivasi akun oleh Admin
- **Database Operasional**: Cloud Firestore Enterprise dengan aturan keamanan ketat (`firestore.rules`) & validasi skema (`firebase-blueprint.json`)
- **Skema PostgreSQL/Supabase**: Tersedia lengkap pada `/supabase/migrations/` (`001_simarantu_schema.sql`, `002_rls_policies.sql`, `003_seed_data.sql`)
- **Target Hosting**: Cloudflare Pages (`npm run build` -> `dist`) atau Firebase Hosting

---

## Daftar Fitur Selesai & Belum Selesai

### Fitur yang Telah Selesai
1. **Portal Publik & Login Google OAuth**: Halaman beranda sekolah, publikasi Humas terverifikasi, login Google, serta status *Menunggu Aktivasi Admin* bagi pengguna baru.
2. **Sistem RBAC 12 Role**: Super Admin, Kepala Sekolah, Wakasek Kurikulum, Wakasek Kesiswaan, Koordinator Sarpras, Koordinator Humas, Kepala TU, Operator Bidang, Guru, Siswa, Orang Tua, dan Alumni (mencegah perubahan role diri sendiri).
3. **Dashboard Utama**: Statistik siswa/guru/kehadiran/layanan, grafik distribusi rombel kelas, pintasan bidang, agenda terdekat, notifikasi sistem, dan rekam jejak aktivitas terbaru.
4. **Master Data**: CRUD Siswa, Guru/Tendik, Kelas & Rombel, Tahun Pelajaran & Semester, Impor massal CSV, Ekspor CSV, Pencarian, Filter, Sorting, Pagination, serta Soft Delete & Pemulihan Arsip Siswa.
5. **Modul Kurikulum**: Mata pelajaran, jadwal pelajaran, jurnal mengajar & presensi guru, asesmen & rekap nilai dengan kalkulasi ketuntasan KKM, serta kalender akademik.
6. **Modul Kesiswaan & BK Rahasia**: Presensi harian siswa, catatan prestasi/ekstrakurikuler/pelanggaran/mutasi, cetak rekap, dan **Bimbingan & Konseling (BK)** dengan pembatasan akses ketat.
7. **Modul Sarana & Prasarana**: Inventaris barang per ruang, kondisi aset, peminjaman/pengembalian, pengadaan, pemeliharaan, laporan kerusakan, dan cetak laporan aset.
8. **Modul Kehumasan**: Berita, pengumuman, galeri, prestasi sekolah, mitra kerja sama, serta alur persetujuan publikasi (`draft` -> `review` -> `published`).
9. **Modul Tata Usaha**: Surat masuk, surat keluar dengan generator **Nomor Surat Otomatis** (bulan Romawi & prefix terkonfigurasi), disposisi surat, layanan permohonan surat siswa/pegawai, serta **Cetak Surat Kop Resmi ke PDF**.
10. **Portal Khusus**: Portal Guru, Portal Siswa, Portal Orang Tua, dan Portal Alumni (direktori terverifikasi).
11. **Laporan, Pengaturan & Audit Log**: Laporan lintas bidang ekspor Excel (`.xls`) & PDF/Print, manajemen pengguna/role, pengaturan format surat, audit log aktivitas, serta skema SQL & panduan operasional lengkap.

### Pengembangan Lanjutan (Opsional)
- Integrasi unggahan berkas biner PDF/foto lampiran ke bucket Cloud Storage eksternal khusus sekolah.
- Sinkronisasi otomatis satu-arah dengan database lokal Dapodik Kemendikbudristek.

---

## Struktur Direktori Utama

- `/src/types/simarantu.ts` — Definisi tipe TypeScript seluruh modul & role
- `/src/utils/rbac.ts` — Matriks hak akses 12 role & pembatasan BK/Humas
- `/src/utils/formatters.ts` — Generator nomor surat Romawi, CSV parser/exporter, filter/sort/pagination, validasi form
- `/src/context/SimarantuContext.tsx` — State manajemen terpadu (Firebase Auth + Firestore CRUD + Mode Simulasi Lokal)
- `/src/components/PublicPortal.tsx` — Portal publik sekolah & autentikasi Google
- `/src/components/AppShell.tsx` — Tata letak sidebar dapat diciutkan, topbar, notifikasi & menu profil
- `/src/components/modules/*` — Seluruh modul bidang dan portal pengguna
- `/firestore.rules` & `/firebase-blueprint.json` — Aturan keamanan & cetak biru database
- `/supabase/migrations/*` — Skema PostgreSQL relasional, RLS policies, trigger, dan seed data
- `/docs/PANDUAN_DEPLOY_DAN_OPERASIONAL.md` — Panduan setup OAuth, Super Admin, migrasi data asli, deploy, dan backup/recovery

---

## Menjalankan Uji Unit & Aplikasi Lokal

```bash
npm install
npx --yes tsx --test src/utils/simarantu.test.ts
npm run lint
npm run build
npm run dev
```

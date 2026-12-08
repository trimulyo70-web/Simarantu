-- SIMARANTU: Data Awal (Seed Data) SMA Ma'arif NU 1 Ajibarang

INSERT INTO roles (code, label, description) VALUES
  ('super_admin', 'Super Admin', 'Akses penuh konfigurasi sistem, pengguna, dan seluruh bidang.'),
  ('kepala_sekolah', 'Kepala Sekolah', 'Pengawasan pimpinan, persetujuan akhir, dan laporan lintas bidang.'),
  ('wakasek_kurikulum', 'Wakasek Kurikulum', 'Pengelola kurikulum, jadwal pelajaran, jurnal, dan asesmen.'),
  ('wakasek_kesiswaan', 'Wakasek Kesiswaan', 'Pengelola kesiswaan, presensi, prestasi, pelanggaran, dan BK.'),
  ('koordinator_sarpras', 'Koordinator Sarpras', 'Pengelola inventaris, peminjaman, pengadaan, dan pemeliharaan aset.'),
  ('koordinator_humas', 'Koordinator Humas', 'Pengelola berita, pengumuman, mitra, alumni, dan persetujuan publikasi.'),
  ('kepala_tu', 'Kepala Tata Usaha', 'Pengelola persuratan, disposisi, arsip, dan layanan administrasi.'),
  ('operator_bidang', 'Operator Bidang', 'Operator input dan pemeliharaan data operasional bidang.'),
  ('guru', 'Guru', 'Akses Portal Guru, jadwal mengajar, jurnal, presensi, dan nilai.'),
  ('siswa', 'Siswa', 'Akses Portal Siswa, jadwal kelas, presensi, nilai, dan layanan surat.'),
  ('orang_tua', 'Orang Tua', 'Akses Portal Orang Tua untuk memantau kehadiran dan nilai anak.'),
  ('alumni', 'Alumni', 'Akses Portal Alumni dan pembaruan informasi tracer study.');

INSERT INTO school_profiles (
  name, npsn, nss, accreditation, address, phone, email, website,
  headmaster_name, headmaster_nip, letter_prefix, letter_code
) VALUES (
  'SMA Ma''arif NU 1 Ajibarang',
  '20302165',
  '302030214019',
  'A (Unggul)',
  'Jl. Raya Ajibarang KM 1, Pancasan, Kec. Ajibarang, Kab. Banyumas, Jawa Tengah 53163',
  '(0281) 571234',
  'tu@smamaarif1ajibarang.sch.id',
  'https://smamaarif1ajibarang.sch.id',
  'Drs. H. Ahmad Muzaki, M.Pd.',
  '196805121994031008',
  '421.3',
  'SMA-MA'
);

INSERT INTO academic_years (code, name, is_active, start_date, end_date) VALUES
  ('2026-2027', '2026/2027', TRUE, '2026-07-13', '2027-06-20');

INSERT INTO semesters (academic_year_id, name, is_active)
SELECT id, 'Ganjil', TRUE FROM academic_years WHERE code = '2026-2027';

INSERT INTO asset_categories (name) VALUES
  ('Perangkat TIK'),
  ('Multimedia Kelas'),
  ('Alat Laboratorium IPA'),
  ('Mebelair Kelas');

INSERT INTO rooms (code, name, building) VALUES
  ('R-LAB-1', 'Lab Komputer 1', 'Gedung Timur'),
  ('R-BIO', 'Lab Biologi', 'Gedung Selatan'),
  ('R-SARPRAS', 'Ruang Sarpras / Gudang Media', 'Gedung Utama');

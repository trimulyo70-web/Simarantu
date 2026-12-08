# Security Specification & Hardened Rules Audit — SIMARANTU

## 1. Data Invariants
1. Akun baru hasil login Google selalu berstatus `pending` dan tidak dapat mengakses data sekolah sebelum diaktifkan oleh Admin (kecuali email bootstrap Super Admin `trimulyo70@guru.sma.belajar.id` dengan `email_verified == true`).
2. Pengguna tidak boleh mengubah `role`, `status`, atau `uid` pada dokumen `/users/{userId}` miliknya sendiri.
3. Catatan Bimbingan & Konseling (`/student_guidance`) bersifat rahasia dan hanya boleh dibaca/dikelola oleh `super_admin`, `kepala_sekolah`, `wakasek_kesiswaan`, atau konselor pemilik (`counselorUid`). Siswa, Orang Tua, dan Alumni ditolak mutlak.
4. Konten Humas (`/humas_contents`) hanya dapat dibaca secara publik jika `approvalStatus == 'published'`. Konten `draft` dan `review` hanya terlihat oleh staf Humas dan pimpinan.
5. Permohonan layanan TU (`/service_requests`) oleh Siswa/Guru/Orang Tua hanya boleh dibuat atas nama `request.auth.uid` sendiri dengan status awal `'Diajukan'`.
6. Semua operasi tulis pada dokumen ber-timestamp wajib menggunakan `request.time`.
7. Semua ID dokumen divalidasi dengan `^[a-zA-Z0-9_\-]+$` dan panjang maksimal 128 karakter.

## 2. "Dirty Dozen" Adversarial Payloads
1. **Self-Privilege Escalation (Create)**: User baru mengirim `role: "super_admin", status: "active"` saat registrasi `/users/{uid}` -> **REJECTED** (`PERMISSION_DENIED`).
2. **Self-Privilege Escalation (Update)**: User `guru` mengubah field `role` miliknya menjadi `kepala_sekolah` -> **REJECTED**.
3. **Shadow Field Injection**: Mengirim field liar `isVerified: true` pada `students` atau `letters` -> **REJECTED** (`hasOnly` check).
4. **Email Spoofing**: Token dengan `email: "trimulyo70@guru.sma.belajar.id"` tetapi `email_verified: false` -> **REJECTED**.
5. **PII Scraping (`list /users`)**: User `siswa` mencoba `getDocs(collection(db, 'users'))` -> **REJECTED**.
6. **BK Confidentiality Breach**: User `orang_tua` atau `siswa` membaca `/student_guidance/{id}` -> **REJECTED**.
7. **Resource Poisoning (1MB ID/String)**: Membuat dokumen dengan `fullName` 50.000 karakter atau document ID 500 karakter -> **REJECTED**.
8. **Impersonated Service Request**: User `siswa` A membuat `/service_requests` dengan `requesterUid: "siswa_B"` -> **REJECTED**.
9. **Bypass Approval Workflow**: User `guru` membuat `/humas_contents` langsung dengan `approvalStatus: "published"` -> **REJECTED**.
10. **Immutable Audit Log Tampering**: User mencoba `update` atau `delete` pada `/audit_logs/{id}` -> **REJECTED**.
11. **Backdated Timestamp**: Mengirim `createdAt` palsu yang tidak sama dengan `request.time` -> **REJECTED**.
12. **Terminal Status Bypass**: Pemohon layanan mengubah `status` permohonannya sendiri menjadi `"Selesai"` -> **REJECTED**.

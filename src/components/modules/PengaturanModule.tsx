import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useSimarantu } from '../../context/SimarantuContext';
import type { AccountStatus, SchoolProfile, UserAccount, UserRole } from '../../types/simarantu';
import { toCsvString } from '../../utils/formatters';
import { ALL_ROLES, canChangeUserRole, ROLE_LABELS } from '../../utils/rbac';
import { DataTable, type TableColumn } from '../ui/DataTable';

type PengaturanTab = 'laporan' | 'pengguna' | 'profil' | 'audit' | 'panduan';

export function PengaturanModule() {
  const {
    currentUser,
    data,
    updateSchoolProfile,
    updateUserRoleAndStatus,
    pushToast,
  } = useSimarantu();
  const [tab, setTab] = useState<PengaturanTab>('laporan');
  const [selectedYear, setSelectedYear] = useState(data.schoolProfile.activeAcademicYear);
  const [selectedSemester, setSelectedSemester] = useState<'Ganjil' | 'Genap'>(
    data.schoolProfile.activeSemester
  );
  const [profileForm, setProfileForm] = useState<SchoolProfile>(data.schoolProfile);

  if (!currentUser) return null;
  const isSuperAdmin = currentUser.role === 'super_admin';

  const handleExportExcelSummary = () => {
    const headers = ['Bidang', 'Indikator', 'Jumlah', 'Tahun Pelajaran', 'Semester'];
    const rows: Array<Array<string | number>> = [
      ['Master Data', 'Siswa Aktif', data.students.filter((s) => !s.isDeleted).length, selectedYear, selectedSemester],
      ['Master Data', 'Guru & Tenaga Kependidikan', data.teachers.length, selectedYear, selectedSemester],
      ['Kurikulum', 'Mata Pelajaran Aktif', data.subjects.length, selectedYear, selectedSemester],
      ['Kurikulum', 'Jurnal Mengajar Tercatat', data.journals.length, selectedYear, selectedSemester],
      ['Kesiswaan', 'Catatan Prestasi/Ekskul/Pembinaan', data.kesiswaan.length, selectedYear, selectedSemester],
      ['Sarpras', 'Kelompok Inventaris Barang', data.assets.length, selectedYear, selectedSemester],
      ['Kehumasan', 'Konten Publikasi Terbit', data.humas.filter((h) => h.approvalStatus === 'published').length, selectedYear, selectedSemester],
      ['Tata Usaha', 'Agenda Surat Masuk & Keluar', data.letters.length, selectedYear, selectedSemester],
    ];
    const csv = toCsvString(headers, rows);
    const blob = new Blob([csv], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-terpadu-simarantu-${selectedYear.replace('/', '-')}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast('success', 'Laporan terpadu berhasil diekspor.');
  };

  const userCols: TableColumn<UserAccount>[] = [
    {
      key: 'displayName',
      label: 'Pengguna',
      render: (u) => (
        <div>
          <p className="font-semibold text-slate-900">{u.displayName}</p>
          <p className="text-xs text-slate-500">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'nipNisn',
      label: 'NIP / NISN',
      render: (u) => <span className="font-mono text-xs">{u.nipNisn || '-'}</span>,
    },
    {
      key: 'role',
      label: 'Role Aktif',
      render: (u) => (
        <select
          aria-label={`Ubah role untuk ${u.displayName}`}
          disabled={!canChangeUserRole(currentUser.role, currentUser.uid, u.uid)}
          value={u.role}
          onChange={(e) =>
            updateUserRoleAndStatus(u, e.target.value as UserRole, u.status)
          }
          className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-md bg-white disabled:bg-slate-100 disabled:text-slate-500"
        >
          {ALL_ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'status',
      label: 'Status Akun',
      render: (u) => (
        <select
          aria-label={`Ubah status untuk ${u.displayName}`}
          disabled={!canChangeUserRole(currentUser.role, currentUser.uid, u.uid)}
          value={u.status}
          onChange={(e) =>
            updateUserRoleAndStatus(u, u.role, e.target.value as AccountStatus)
          }
          className={`px-2.5 py-1.5 text-xs font-semibold border rounded-md bg-white disabled:bg-slate-100 ${
            u.status === 'active'
              ? 'border-emerald-200 text-emerald-700'
              : u.status === 'pending'
                ? 'border-amber-200 text-amber-700'
                : 'border-red-200 text-red-700'
          }`}
        >
          <option value="pending">Pending</option>
          <option value="active">Aktif</option>
          <option value="suspended">Ditangguhkan</option>
        </select>
      ),
    },
  ];

  const auditCols: TableColumn<typeof data.auditLogs[number]>[] = [
    { key: 'timestampText', label: 'Waktu', render: (r) => <span className="font-mono text-xs tabular-nums">{r.timestampText || '-'}</span> },
    { key: 'actorName', label: 'Pengguna' },
    { key: 'actorRole', label: 'Role' },
    { key: 'module', label: 'Modul' },
    { key: 'action', label: 'Aksi' },
    { key: 'targetSummary', label: 'Ringkasan Target' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              ['laporan', 'Laporan Bidang'],
              ['pengguna', 'Pengguna & Role'],
              ['profil', 'Profil & Format Surat'],
              ['audit', 'Audit Log'],
              ['panduan', 'SQL & Panduan Admin'],
            ] as Array<[PengaturanTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'laporan' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4 no-print">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Tahun Pelajaran
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  <option value="2026/2027">2026/2027</option>
                  <option value="2025/2026">2025/2026</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Semester
                </label>
                <select
                  value={selectedSemester}
                  onChange={(e) =>
                    setSelectedSemester(e.target.value as 'Ganjil' | 'Genap')
                  }
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportExcelSummary}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-200 bg-white rounded-lg hover:bg-slate-50"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#065F46]" />
                Ekspor Excel (.xls)
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
              >
                <Printer className="w-4 h-4" />
                Cetak Laporan PDF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                bidang: 'Bidang Kurikulum',
                metric: `${data.subjects.length} Mapel · ${data.schedules.length} Jadwal`,
                detail: `${data.journals.length} jurnal mengajar dan ${data.assessments.length} data asesmen nilai tersimpan.`,
              },
              {
                bidang: 'Bidang Kesiswaan',
                metric: `${data.students.filter((s) => !s.isDeleted).length} Siswa Aktif`,
                detail: `${data.kesiswaan.length} catatan prestasi/ekskul/pembinaan dan ${data.attendance.length} log presensi.`,
              },
              {
                bidang: 'Bidang Sarana Prasarana',
                metric: `${data.assets.length} Kelompok Inventaris`,
                detail: `${data.assetActivities.length} transaksi peminjaman, pengadaan, dan pemeliharaan barang.`,
              },
              {
                bidang: 'Bidang Kehumasan',
                metric: `${data.humas.filter((h) => h.approvalStatus === 'published').length} Konten Terbit`,
                detail: `${data.humas.filter((h) => h.approvalStatus !== 'published').length} draf menunggu tinjauan publikasi.`,
              },
              {
                bidang: 'Bidang Tata Usaha',
                metric: `${data.letters.length} Surat · ${data.serviceRequests.length} Layanan`,
                detail: `Format nomor surat aktif: ${data.schoolProfile.letterPrefix}/NNN/${data.schoolProfile.letterCode}/BLN/THN.`,
              },
              {
                bidang: 'Portal Alumni',
                metric: `${data.alumni.length} Alumni Terdata`,
                detail: `${data.alumni.filter((a) => a.approvalStatus === 'approved').length} alumni terverifikasi pada direktori angkatan.`,
              },
            ].map((card) => (
              <div key={card.bidang} className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-semibold text-[#065F46]">{card.bidang}</p>
                <p className="text-lg font-bold text-slate-900 mt-1 tabular-nums">
                  {card.metric}
                </p>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {card.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'pengguna' && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#065F46] shrink-0" />
            <span>
              <strong>Kontrol Hak Akses Ketat:</strong> Pengguna baru hasil login Google berstatus <em>Pending</em> hingga diaktifkan oleh Super Admin. Pengguna tidak dapat mengubah role atau status miliknya sendiri.
            </span>
          </div>
          <DataTable
            data={data.users}
            columns={userCols}
            searchKeys={['displayName', 'email', 'nipNisn', 'role']}
            searchPlaceholder="Cari nama pengguna, email, atau NIP/NISN..."
            filterKey="status"
            filterLabel="Status"
            filterOptions={[
              { label: 'Aktif', value: 'active' },
              { label: 'Pending', value: 'pending' },
              { label: 'Ditangguhkan', value: 'suspended' },
            ]}
          />
        </div>
      )}

      {tab === 'profil' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!isSuperAdmin) {
              pushToast('error', 'Hanya Super Admin yang dapat mengubah profil sekolah.');
              return;
            }
            await updateSchoolProfile(profileForm);
          }}
          className="bg-white border border-slate-200 rounded-xl p-6 max-w-3xl space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900">
            Pengaturan Identitas Sekolah & Format Nomor Surat
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Sekolah
              </label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                NPSN
              </label>
              <input
                type="text"
                value={profileForm.npsn}
                onChange={(e) => setProfileForm({ ...profileForm, npsn: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kepala Sekolah
              </label>
              <input
                type="text"
                value={profileForm.headmasterName}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, headmasterName: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                NIP Kepala Sekolah
              </label>
              <input
                type="text"
                value={profileForm.headmasterNip}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, headmasterNip: e.target.value })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kode Klasifikasi Surat (Prefix)
              </label>
              <input
                type="text"
                value={profileForm.letterPrefix}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, letterPrefix: e.target.value })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kode Instansi Surat
              </label>
              <input
                type="text"
                value={profileForm.letterCode}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, letterCode: e.target.value })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Alamat Lengkap Sekolah
            </label>
            <input
              type="text"
              value={profileForm.address}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          {isSuperAdmin && (
            <div className="pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
              >
                Simpan Pengaturan Sekolah
              </button>
            </div>
          )}
        </form>
      )}

      {tab === 'audit' && (
        <DataTable
          data={data.auditLogs}
          columns={auditCols}
          searchKeys={['actorName', 'module', 'action', 'targetSummary']}
          searchPlaceholder="Cari aktor, modul, atau tindakan..."
          exportFileName="simarantu-audit-log"
        />
      )}

      {tab === 'panduan' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Skema SQL PostgreSQL & Dokumentasi Proyek
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Seluruh skema relasional PostgreSQL (tabel ternormalisasi dengan foreign key, index pencarian, trigger audit, RLS policies, serta seed data SMA Ma’arif NU 1 Ajibarang) telah disediakan pada folder repositori proyek:
            </p>
            <ul className="text-xs font-mono space-y-1.5 text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-4">
              <li>/supabase/migrations/001_simarantu_schema.sql</li>
              <li>/supabase/migrations/002_rls_policies.sql</li>
              <li>/supabase/migrations/003_seed_data.sql</li>
              <li>/docs/PANDUAN_DEPLOY_DAN_OPERASIONAL.md</li>
              <li>/README.md</li>
            </ul>
            <p className="text-xs text-slate-600">
              Lingkungan aktif saat ini terhubung ke Firebase Authentication (Google OAuth) dan Cloud Firestore Enterprise dengan aturan keamanan RBAC (`firestore.rules`) untuk operasional langsung tanpa ketergantungan proyek berbayar.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Daftar Fitur Selesai & Pengembangan Lanjutan
            </h3>
            <ul className="space-y-2 text-xs text-slate-700">
              {[
                'Autentikasi Google OAuth & Persetujuan Aktivasi Akun oleh Admin',
                '12 Role RBAC dengan Validasi Server-Side (Firestore Rules) & Anti-Self-Escalation',
                'Dashboard Statistik, Grafik Distribusi Rombel, Notifikasi & Agenda Sekolah',
                'Master Data Siswa, Guru/Tendik, Kelas, Tahun Pelajaran, Impor CSV & Soft Delete',
                'Kurikulum (Mapel, Jadwal, Jurnal Mengajar, Nilai & KKM), Kesiswaan & BK Rahasia',
                'Sarpras (Inventaris, Peminjaman, Pemeliharaan), Kehumasan & Persetujuan Publikasi',
                'Tata Usaha (Nomor Surat Otomatis, Disposisi, Layanan Surat, Cetak Kop Surat PDF)',
                'Portal Guru, Portal Siswa, Portal Orang Tua, dan Portal Alumni',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-200 text-xs text-slate-600">
              <strong>Opsional Lanjutan:</strong> Unggahan lampiran biner ke Cloud Storage bucket khusus dan sinkronisasi API Dapodik Kemendikbudristek.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

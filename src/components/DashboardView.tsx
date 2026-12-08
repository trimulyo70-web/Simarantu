import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  Clock,
  Database,
  FileText,
  GraduationCap,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useSimarantu } from '../context/SimarantuContext';
import type { ModuleId } from '../types/simarantu';
import { canAccessModule, ROLE_LABELS } from '../utils/rbac';

export function DashboardView() {
  const {
    currentUser,
    data,
    setActiveModule,
    seedInitialFirestoreData,
    isSimulationMode,
    isLoadingData,
  } = useSimarantu();

  if (!currentUser) return null;

  const activeStudents = data.students.filter((s) => !s.isDeleted && s.status === 'Aktif');
  const presentCount = data.attendance.filter((a) => a.status === 'Hadir').length;
  const attendancePct =
    data.attendance.length > 0
      ? Math.round((presentCount / data.attendance.length) * 100)
      : 100;

  const classDistribution = data.classes.map((cls) => ({
    label: cls.name,
    count: cls.studentCount,
    capacity: cls.capacity,
  }));

  const maxClassCount = Math.max(1, ...classDistribution.map((c) => c.count));

  const rawShortcuts: Array<{
    moduleId: ModuleId;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      moduleId: 'kurikulum',
      title: 'Kurikulum & Nilai',
      subtitle: `${data.subjects.length} mapel · ${data.journals.length} jurnal`,
      icon: BookOpen,
    },
    {
      moduleId: 'kesiswaan',
      title: 'Kesiswaan & Presensi',
      subtitle: `${data.kesiswaan.length} catatan pembinaan`,
      icon: UserCheck,
    },
    {
      moduleId: 'sarpras',
      title: 'Sarana Prasarana',
      subtitle: `${data.assets.length} kelompok aset`,
      icon: Building2,
    },
    {
      moduleId: 'tata_usaha',
      title: 'Tata Usaha & Surat',
      subtitle: `${data.letters.length} arsip · ${data.serviceRequests.length} layanan`,
      icon: FileText,
    },
  ];

  const shortcuts = rawShortcuts.filter((s) => canAccessModule(currentUser.role, s.moduleId));

  const isEmptyLiveDb =
    !isSimulationMode &&
    currentUser.role === 'super_admin' &&
    data.students.length === 0 &&
    data.classes.length === 0;

  return (
    <div className="space-y-6">
      {/* Header Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#065F46]">
            {data.schoolProfile.name} · Tahun Pelajaran {data.schoolProfile.activeAcademicYear} ({data.schoolProfile.activeSemester})
          </p>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">
            Selamat Datang, {currentUser.displayName}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Masuk sebagai {ROLE_LABELS[currentUser.role]}. Ringkasan operasional sekolah terintegrasi tampil di bawah ini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentUser.role === 'super_admin' && (
            <button
              type="button"
              disabled={isLoadingData}
              onClick={seedInitialFirestoreData}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46] transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5" />
              {isSimulationMode
                ? 'Reset Data Simulasi'
                : 'Inisialisasi Data Awal Sekolah'}
            </button>
          )}
        </div>
      </div>

      {isEmptyLiveDb && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#065F46] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-emerald-950">
                Database Firestore Aktif Masih Kosong
              </p>
              <p className="text-xs text-emerald-900 mt-0.5">
                Klik tombol &ldquo;Inisialisasi Data Awal Sekolah&rdquo; untuk mengisi contoh master data SMA Ma’arif NU 1 Ajibarang ke Firestore, atau tambahkan data secara bertahap di setiap modul.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={seedInitialFirestoreData}
            className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
          >
            Isi Data Awal Sekarang
          </button>
        </div>
      )}

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Siswa Aktif</span>
            <GraduationCap className="w-4 h-4 text-[#065F46]" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {activeStudents.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Dari {data.classes.length} kelas aktif
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Guru & Tendik</span>
            <Users className="w-4 h-4 text-[#065F46]" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {data.teachers.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {data.teachers.filter((t) => t.staffType === 'Guru').length} Guru ·{' '}
            {data.teachers.filter((t) => t.staffType === 'Tenaga Kependidikan').length} Staf TU
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Tingkat Kehadiran Tercatat</span>
            <UserCheck className="w-4 h-4 text-[#065F46]" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {attendancePct}%
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {data.journals.length} jurnal KBM terekam
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Layanan & Persuratan</span>
            <FileText className="w-4 h-4 text-[#B48A28]" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {data.letters.length + data.serviceRequests.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {data.serviceRequests.filter((r) => r.status === 'Diajukan').length} permohonan menunggu
          </p>
        </div>
      </div>

      {/* Charts + Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Distribusi Peserta Didik per Rombel
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbandingan jumlah siswa terhadap kapasitas ruang kelas
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {data.schoolProfile.activeAcademicYear}
            </span>
          </div>

          {classDistribution.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              Belum ada data rombel kelas.
            </p>
          ) : (
            <div className="space-y-4">
              {classDistribution.map((item) => {
                const widthPct = Math.min(100, Math.round((item.count / Math.max(item.capacity, maxClassCount)) * 100));
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">{item.label}</span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {item.count} / {item.capacity} siswa
                      </span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-md overflow-hidden">
                      <div
                        className="h-full bg-[#064E3B] rounded-md transition-all duration-300"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Ringkasan Kondisi Aset Sarpras */}
          <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs text-slate-500">Aset Kondisi Baik</p>
              <p className="text-lg font-bold text-[#065F46] tabular-nums mt-0.5">
                {data.assets.filter((a) => a.condition === 'Baik').length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Perlu Perbaikan</p>
              <p className="text-lg font-bold text-[#B48A28] tabular-nums mt-0.5">
                {data.assets.filter((a) => a.condition !== 'Baik').length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Prestasi Terdata</p>
              <p className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                {data.kesiswaan.filter((k) => k.recordType === 'Prestasi').length}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Pintasan Bidang & Layanan
            </h3>
            <div className="space-y-2.5">
              {shortcuts.map((sc) => {
                const Icon = sc.icon;
                return (
                  <button
                    key={sc.moduleId}
                    type="button"
                    onClick={() => setActiveModule(sc.moduleId)}
                    className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-[#065F46] hover:bg-emerald-50/40 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#064E3B] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {sc.title}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{sc.subtitle}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Agenda & Pengumuman Terdekat
            </h3>
            <div className="divide-y divide-slate-100">
              {data.humas.slice(0, 3).map((item) => (
                <div key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-[#B48A28]" />
                    <span className="tabular-nums">{item.eventDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.contentType}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 mt-1 line-clamp-1">
                    {item.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Aktivitas Terbaru */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900">
            Aktivitas Terbaru Sistem
          </h3>
          {canAccessModule(currentUser.role, 'pengaturan') && (
            <button
              type="button"
              onClick={() => setActiveModule('pengaturan')}
              className="text-xs font-semibold text-[#065F46] hover:underline"
            >
              Lihat Audit Log Lengkap
            </button>
          )}
        </div>
        {data.auditLogs.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada aktivitas tercatat.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.auditLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Award className="w-4 h-4 text-[#065F46] shrink-0" />
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-900">{log.actorName}</span>
                    <span className="text-slate-500 mx-1.5">·</span>
                    <span className="text-slate-700">{log.action}:</span>
                    <span className="text-slate-600 ml-1">{log.targetSummary}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{log.timestampText || 'Baru saja'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

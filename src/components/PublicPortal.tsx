import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useSimarantu } from '../context/SimarantuContext';
import { SCHOOL_ASSETS } from '../data/seedData';
import type { UserRole } from '../types/simarantu';
import { ALL_ROLES, ROLE_LABELS } from '../utils/rbac';

export function PublicPortal() {
  const {
    data,
    signInWithGoogle,
    enterSimulationMode,
    currentUser,
    signOutUser,
    updatePendingRequest,
  } = useSimarantu();

  const [selectedSimRole, setSelectedSimRole] = useState<UserRole>('super_admin');
  const [reqRole, setReqRole] = useState(currentUser?.requestedRole || 'guru');
  const [nipNisn, setNipNisn] = useState(currentUser?.nipNisn || '');
  const [submittingPending, setSubmittingPending] = useState(false);

  const publishedContent = data.humas.filter((h) => h.approvalStatus === 'published');
  const newsItems = publishedContent.filter((h) => h.contentType !== 'Pengumuman');
  const announcements = publishedContent.filter((h) => h.contentType === 'Pengumuman');

  // If authenticated via Google but account status is still pending/suspended
  if (currentUser && currentUser.status !== 'active') {
    return (
      <div className="min-h-screen bg-[#F7F9F8] flex flex-col items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <img
              src={SCHOOL_ASSETS.emblemLogo}
              alt="Logo SMA Ma'arif NU 1 Ajibarang"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-lg object-contain border border-slate-200 bg-white p-1"
            />
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Menunggu Aktivasi Admin
              </h1>
              <p className="text-xs text-slate-500">
                {currentUser.email}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-sm mb-6">
            <p className="font-semibold">
              Status Akun: {currentUser.status === 'suspended' ? 'Ditangguhkan' : 'Menunggu Persetujuan'}
            </p>
            <p className="text-xs text-amber-900 mt-1">
              Sesuai kebijakan keamanan SIMARANTU, registrasi akun Google tidak otomatis memberikan akses internal. Super Admin atau Kepala TU akan memverifikasi identitas dan menetapkan role Anda.
            </p>
          </div>

          {currentUser.status === 'pending' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSubmittingPending(true);
                try {
                  await updatePendingRequest(reqRole, nipNisn);
                } finally {
                  setSubmittingPending(false);
                }
              }}
              className="space-y-4 mb-6"
            >
              <div>
                <label
                  htmlFor="pending-role"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Role yang Diajukan
                </label>
                <select
                  id="pending-role"
                  value={reqRole}
                  onChange={(e) => setReqRole(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {ALL_ROLES.filter((r) => r !== 'super_admin').map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="pending-nip"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  NIP / NUPTK / NISN (untuk Verifikasi Operator)
                </label>
                <input
                  id="pending-nip"
                  type="text"
                  value={nipNisn}
                  onChange={(e) => setNipNisn(e.target.value)}
                  placeholder="Masukkan nomor identitas sekolah"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <button
                type="submit"
                disabled={submittingPending}
                className="w-full py-2.5 px-4 bg-[#064E3B] text-white text-sm font-medium rounded-lg hover:bg-[#065F46] transition-colors disabled:opacity-60"
              >
                {submittingPending ? 'Menyimpan...' : 'Kirim Permohonan Verifikasi'}
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => enterSimulationMode('super_admin')}
              className="text-xs font-medium text-[#065F46] hover:underline"
            >
              Buka Mode Simulasi Lokal
            </button>
            <button
              type="button"
              onClick={signOutUser}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Keluar Akun Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#beranda"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#064E3B] whitespace-nowrap shrink-0"
          >
            <img
              src={SCHOOL_ASSETS.emblemLogo}
              alt="Logo SMA Ma'arif NU 1 Ajibarang"
              className="w-8 h-8 object-contain shrink-0"
            />
            <span>SIMARANTU</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#profil" className="hover:text-[#064E3B] transition-colors whitespace-nowrap shrink-0">
              Profil Sekolah
            </a>
            <a href="#berita" className="hover:text-[#064E3B] transition-colors whitespace-nowrap shrink-0">
              Berita & Mitra
            </a>
            <a href="#pengumuman" className="hover:text-[#064E3B] transition-colors whitespace-nowrap shrink-0">
              Pengumuman
            </a>
            <a href="#akses" className="hover:text-[#064E3B] transition-colors whitespace-nowrap shrink-0">
              Portal Akses
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#064E3B] rounded-lg hover:bg-[#065F46] transition-colors whitespace-nowrap shrink-0"
            >
              Masuk Google
            </button>
          </div>
        </div>
      </header>

      {/* Hero Split */}
      <section id="beranda" className="max-w-7xl mx-auto px-6 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <img
                  src={SCHOOL_ASSETS.emblemLogo}
                  alt="Logo SMA Ma'arif NU 1 Ajibarang"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 object-contain shrink-0"
                />
                <div className="text-xs text-slate-500">
                  <span className="font-semibold text-[#064E3B]">SMA Ma’arif NU 1 Ajibarang</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>NPSN {data.schoolProfile.npsn}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>Akreditasi {data.schoolProfile.accreditation}</span>
                </div>
              </div>

              <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight text-balance">
                Sistem Informasi Manajemen Sekolah Terintegrasi
              </h1>
              <p className="text-base text-slate-600 mt-4 leading-relaxed max-w-xl">
                Platform administrasi terpadu untuk pengelolaan bidang Kurikulum, Kesiswaan, Sarana Prasarana, Kehumasan, Tata Usaha, serta portal layanan bagi Guru, Siswa, Orang Tua, dan Alumni.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 space-y-4" id="akses">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#064E3B] text-white text-sm font-semibold rounded-lg hover:bg-[#065F46] transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4" />
                  Masuk dengan Akun Google
                </button>
                <button
                  type="button"
                  onClick={() => enterSimulationMode(selectedSimRole)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#064E3B] border border-[#064E3B]/30 text-sm font-semibold rounded-lg hover:bg-emerald-50/60 transition-colors whitespace-nowrap shrink-0"
                >
                  Buka Simulasi Sistem
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <label htmlFor="sim-role-select" className="font-medium">
                  Pilih Peran Simulasi:
                </label>
                <select
                  id="sim-role-select"
                  value={selectedSimRole}
                  onChange={(e) => setSelectedSimRole(e.target.value as UserRole)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-800"
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 bg-emerald-950 relative min-h-[340px]">
            <img
              src={SCHOOL_ASSETS.heroCampus}
              alt="Gedung Kampus SMA Ma'arif NU 1 Ajibarang"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center lg:h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 text-white">
              <div className="text-xs text-amber-300 font-medium mb-1">
                Tahun Pelajaran {data.schoolProfile.activeAcademicYear} · Semester {data.schoolProfile.activeSemester}
              </div>
              <p className="text-lg font-semibold leading-snug">
                Berilmu Amaliah, Beramal Ilmiah, Berakhlakul Karimah Ahlussunnah Wal Jama’ah
              </p>
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Institutional Summary Strip */}
        <div id="profil" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Peserta Didik Terdaftar</span>
              <GraduationCap className="w-4 h-4 text-[#065F46]" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
              {data.students.filter((s) => !s.isDeleted).length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Tersebar pada {data.classes.length} rombongan belajar
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Pendidik & Tenaga Kependidikan</span>
              <BookOpen className="w-4 h-4 text-[#065F46]" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
              {data.teachers.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Guru pengampu & staf Tata Usaha aktif
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Publikasi & Prestasi Terbit</span>
              <Award className="w-4 h-4 text-[#B48A28]" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
              {publishedContent.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Terverifikasi Koordinator Kehumasan
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Keamanan Akses RBAC</span>
              <ShieldCheck className="w-4 h-4 text-[#065F46]" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
              12 Role
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Validasi server & isolasi data sensitif
            </p>
          </div>
        </div>
      </section>

      {/* Berita, Mitra & Pengumuman Terpublikasi */}
      <section id="berita" className="max-w-7xl mx-auto px-6 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Berita Kegiatan & Kerja Sama Mitra
              </h2>
              <span className="text-xs text-slate-500">Konten terpublikasi resmi</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {newsItems.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-emerald-950/10 overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-900 to-emerald-700 text-white p-6">
                        <Building2 className="w-10 h-10 opacity-80" />
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                        <span className="font-semibold text-[#065F46]">{item.contentType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{item.eventDate}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-3">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside id="pengumuman" className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                Pengumuman Sekolah
              </h2>
              <div className="divide-y divide-slate-100">
                {announcements.map((ann) => (
                  <div key={ann.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CalendarDays className="w-3.5 h-3.5 text-[#B48A28]" />
                      <span className="tabular-nums">{ann.eventDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ann.category}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 mt-1">
                      {ann.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {ann.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#064E3B] text-white rounded-xl p-6">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold mb-2">
                <Lock className="w-3.5 h-3.5" />
                <span>Akses Terkontrol</span>
              </div>
              <h3 className="text-base font-bold">
                Portal Guru, Siswa, Wali & Alumni
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-emerald-50/90">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  <span>Registrasi Google diverifikasi terlebih dahulu oleh Admin</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  <span>Pengajuan surat aktif, legalisir, dan keterangan sekolah daring</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  <span>Pemantauan presensi dan rekap nilai sesuai hak akses</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div>
            <p className="font-semibold text-slate-900">{data.schoolProfile.name}</p>
            <p className="mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{data.schoolProfile.address}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              {data.schoolProfile.phone}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              {data.schoolProfile.email}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

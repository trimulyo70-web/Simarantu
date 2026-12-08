import React, { useState } from 'react';
import { Lock, Plus, Printer } from 'lucide-react';
import { useSimarantu } from '../../context/SimarantuContext';
import type {
  KesiswaanRecord,
  StudentAttendanceRecord,
  StudentGuidanceRecord,
} from '../../types/simarantu';
import { validateRequiredFields } from '../../utils/formatters';
import { canAccessBK, canManageModule } from '../../utils/rbac';
import { DataTable, type TableColumn } from '../ui/DataTable';

type KesiswaanTab = 'presensi' | 'catatan' | 'bk';

export function KesiswaanModule() {
  const { currentUser, data, saveRecord } = useSimarantu();
  const [tab, setTab] = useState<KesiswaanTab>('presensi');
  const [modalOpen, setModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const [attForm, setAttForm] = useState<Partial<StudentAttendanceRecord>>({});
  const [recForm, setRecForm] = useState<Partial<KesiswaanRecord>>({});
  const [bkForm, setBkForm] = useState<Partial<StudentGuidanceRecord>>({});

  if (!currentUser) return null;
  const canWrite = canManageModule(currentUser.role, 'kesiswaan') || currentUser.role === 'guru';
  const bkAllowed = canAccessBK(currentUser.role);

  const attendanceCols: TableColumn<StudentAttendanceRecord>[] = [
    { key: 'date', label: 'Tanggal', render: (r) => <span className="font-mono text-xs tabular-nums">{r.date}</span> },
    { key: 'studentName', label: 'Nama Siswa' },
    { key: 'className', label: 'Kelas' },
    {
      key: 'status',
      label: 'Status Kehadiran',
      render: (r) => (
        <span
          className={`text-xs font-semibold ${
            r.status === 'Hadir'
              ? 'text-emerald-700'
              : r.status === 'Alpa'
                ? 'text-red-700'
                : 'text-amber-700'
          }`}
        >
          {r.status}
        </span>
      ),
    },
    { key: 'notes', label: 'Keterangan' },
  ];

  const kesiswaanCols: TableColumn<KesiswaanRecord>[] = [
    { key: 'date', label: 'Tanggal', render: (r) => <span className="font-mono text-xs tabular-nums">{r.date}</span> },
    { key: 'recordType', label: 'Jenis' },
    { key: 'studentName', label: 'Siswa' },
    { key: 'className', label: 'Kelas' },
    { key: 'title', label: 'Uraian Kegiatan / Catatan' },
    { key: 'points', label: 'Poin', align: 'right' },
    { key: 'status', label: 'Status' },
  ];

  const bkCols: TableColumn<StudentGuidanceRecord>[] = [
    { key: 'sessionDate', label: 'Tanggal Sesi', render: (r) => <span className="font-mono text-xs tabular-nums">{r.sessionDate}</span> },
    { key: 'studentName', label: 'Nama Siswa' },
    { key: 'className', label: 'Kelas' },
    { key: 'topicCategory', label: 'Bidang Layanan' },
    { key: 'confidentialityLevel', label: 'Tingkat Kerahasiaan' },
    { key: 'summary', label: 'Ringkasan Konseling' },
  ];

  const openModal = () => {
    setFormErrors([]);
    const firstStd = data.students.find((s) => !s.isDeleted);
    const today = new Date().toISOString().slice(0, 10);
    if (tab === 'presensi') {
      setAttForm({
        date: today,
        studentName: firstStd?.fullName || '',
        className: firstStd?.className || 'X-1',
        status: 'Hadir',
        notes: '',
      });
    } else if (tab === 'catatan') {
      setRecForm({
        recordType: 'Prestasi',
        date: today,
        studentName: firstStd?.fullName || '',
        className: firstStd?.className || 'X-1',
        points: 20,
        status: 'Terverifikasi',
      });
    } else {
      setBkForm({
        sessionDate: today,
        studentName: firstStd?.fullName || '',
        className: firstStd?.className || 'X-1',
        topicCategory: 'Akademik',
        confidentialityLevel: 'Terbatas',
      });
    }
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('presensi')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'presensi' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Presensi Siswa
          </button>
          <button
            type="button"
            onClick={() => setTab('catatan')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'catatan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Prestasi, Ekskul, Pelanggaran & Mutasi
          </button>
          <button
            type="button"
            onClick={() => setTab('bk')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors inline-flex items-center gap-1.5 ${
              tab === 'bk' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Bimbingan & Konseling (Rahasia)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 bg-white rounded-lg hover:bg-slate-50"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak Rekap
          </button>
          {canWrite && (tab !== 'bk' || bkAllowed) && (
            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
            >
              <Plus className="w-3.5 h-3.5" />
              Catat Baru
            </button>
          )}
        </div>
      </div>

      {tab === 'presensi' && (
        <DataTable
          data={data.attendance}
          columns={attendanceCols}
          searchKeys={['studentName', 'className', 'notes']}
          searchPlaceholder="Cari nama siswa atau kelas..."
          filterKey="status"
          filterLabel="Kehadiran"
          filterOptions={['Hadir', 'Sakit', 'Izin', 'Alpa'].map((s) => ({ label: s, value: s }))}
          exportFileName="simarantu-presensi-siswa"
        />
      )}

      {tab === 'catatan' && (
        <DataTable
          data={data.kesiswaan}
          columns={kesiswaanCols}
          searchKeys={['studentName', 'className', 'title']}
          searchPlaceholder="Cari prestasi, pelanggaran, ekskul, atau mutasi..."
          filterKey="recordType"
          filterLabel="Kategori"
          filterOptions={['Prestasi', 'Ekstrakurikuler', 'Pelanggaran', 'Mutasi'].map((t) => ({
            label: t,
            value: t,
          }))}
          exportFileName="simarantu-catatan-kesiswaan"
        />
      )}

      {tab === 'bk' && (
        bkAllowed ? (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#B48A28] shrink-0" />
              <span>
                <strong>Akses Terbatas:</strong> Catatan Bimbingan & Konseling ini hanya dapat diakses oleh Super Admin, Kepala Sekolah, dan Wakasek Kesiswaan.
              </span>
            </div>
            <DataTable
              data={data.guidance}
              columns={bkCols}
              searchKeys={['studentName', 'className', 'summary']}
              searchPlaceholder="Cari sesi konseling..."
              filterKey="topicCategory"
              filterLabel="Bidang"
              filterOptions={['Akademik', 'Pribadi', 'Sosial', 'Karier'].map((c) => ({
                label: c,
                value: c,
              }))}
            />
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-700 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Akses Bimbingan & Konseling Dibatasi
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Sesuai kode etik kerahasiaan konseling sekolah, modul ini hanya terbuka untuk Kepala Sekolah, Wakasek Kesiswaan, Guru BK berwenang, dan Super Admin.
            </p>
          </div>
        )
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (tab === 'presensi') {
                const errs = validateRequiredFields(attForm, {
                  date: 'Tanggal',
                  studentName: 'Nama Siswa',
                });
                if (errs.length > 0) {
                  setFormErrors(errs);
                  return;
                }
                const std = data.students.find((s) => s.fullName === attForm.studentName);
                await saveRecord(
                  'attendance',
                  {
                    id: `att-${Date.now()}`,
                    academicYear: data.schoolProfile.activeAcademicYear,
                    date: String(attForm.date),
                    studentId: std?.id || 'std-001',
                    studentName: String(attForm.studentName),
                    className: std?.className || String(attForm.className || 'X-1'),
                    status: (attForm.status as StudentAttendanceRecord['status']) || 'Hadir',
                    notes: String(attForm.notes || ''),
                    recordedByUid: currentUser.uid,
                    studentUid: std?.studentUid,
                    guardianUid: std?.guardianUid,
                  } as StudentAttendanceRecord,
                  true,
                  'Kesiswaan',
                  'Catat Presensi Siswa',
                  `${attForm.studentName} · ${attForm.status}`
                );
              } else if (tab === 'catatan') {
                const errs = validateRequiredFields(recForm, {
                  studentName: 'Nama Siswa',
                  title: 'Judul Catatan',
                });
                if (errs.length > 0) {
                  setFormErrors(errs);
                  return;
                }
                const std = data.students.find((s) => s.fullName === recForm.studentName);
                await saveRecord(
                  'kesiswaan',
                  {
                    id: `kes-${Date.now()}`,
                    recordType: (recForm.recordType as KesiswaanRecord['recordType']) || 'Prestasi',
                    academicYear: data.schoolProfile.activeAcademicYear,
                    studentId: std?.id,
                    studentName: String(recForm.studentName),
                    className: std?.className || String(recForm.className || 'X-1'),
                    title: String(recForm.title),
                    category: String(recForm.category || 'Umum'),
                    points: Number(recForm.points || 0),
                    date: String(recForm.date || new Date().toISOString().slice(0, 10)),
                    description: String(recForm.description || ''),
                    status: String(recForm.status || 'Terverifikasi'),
                    recordedByUid: currentUser.uid,
                  } as KesiswaanRecord,
                  true,
                  'Kesiswaan',
                  `Catat ${recForm.recordType}`,
                  `${recForm.studentName} · ${recForm.title}`
                );
              } else if (tab === 'bk' && bkAllowed) {
                const errs = validateRequiredFields(bkForm, {
                  studentName: 'Nama Siswa',
                  summary: 'Ringkasan Konseling',
                });
                if (errs.length > 0) {
                  setFormErrors(errs);
                  return;
                }
                const std = data.students.find((s) => s.fullName === bkForm.studentName);
                await saveRecord(
                  'guidance',
                  {
                    id: `bk-${Date.now()}`,
                    academicYear: data.schoolProfile.activeAcademicYear,
                    studentId: std?.id,
                    studentName: String(bkForm.studentName),
                    className: std?.className || 'X-1',
                    counselorUid: currentUser.uid,
                    counselorName: currentUser.displayName,
                    sessionDate: String(bkForm.sessionDate || new Date().toISOString().slice(0, 10)),
                    topicCategory: (bkForm.topicCategory as StudentGuidanceRecord['topicCategory']) || 'Akademik',
                    summary: String(bkForm.summary),
                    followUp: String(bkForm.followUp || ''),
                    confidentialityLevel: (bkForm.confidentialityLevel as StudentGuidanceRecord['confidentialityLevel']) || 'Terbatas',
                  } as StudentGuidanceRecord,
                  true,
                  'Kesiswaan BK',
                  'Catat Sesi BK',
                  `Konseling ${bkForm.topicCategory} (${bkForm.confidentialityLevel})`
                );
              }
              setModalOpen(false);
            }}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">
              {tab === 'presensi'
                ? 'Catat Presensi Siswa'
                : tab === 'catatan'
                  ? 'Tambah Catatan Kesiswaan'
                  : 'Catat Sesi Konseling BK'}
            </h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formErrors.map((er) => <p key={er}>{er}</p>)}
              </div>
            )}

            {tab === 'presensi' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                    <input type="date" value={attForm.date || ''} onChange={(e) => setAttForm({ ...attForm, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                    <select value={attForm.status || 'Hadir'} onChange={(e) => setAttForm({ ...attForm, status: e.target.value as StudentAttendanceRecord['status'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                      {['Hadir', 'Sakit', 'Izin', 'Alpa'].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Siswa</label>
                  <select value={attForm.studentName || ''} onChange={(e) => setAttForm({ ...attForm, studentName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                    {data.students.filter((s) => !s.isDeleted).map((s) => (
                      <option key={s.id} value={s.fullName}>{s.fullName} ({s.className})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan</label>
                  <input type="text" value={attForm.notes || ''} onChange={(e) => setAttForm({ ...attForm, notes: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
              </>
            )}

            {tab === 'catatan' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis</label>
                    <select value={recForm.recordType || 'Prestasi'} onChange={(e) => setRecForm({ ...recForm, recordType: e.target.value as KesiswaanRecord['recordType'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                      {['Prestasi', 'Ekstrakurikuler', 'Pelanggaran', 'Mutasi'].map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                    <input type="date" value={recForm.date || ''} onChange={(e) => setRecForm({ ...recForm, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Siswa</label>
                  <select value={recForm.studentName || ''} onChange={(e) => setRecForm({ ...recForm, studentName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                    {data.students.filter((s) => !s.isDeleted).map((s) => (
                      <option key={s.id} value={s.fullName}>{s.fullName} ({s.className})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Uraian Prestasi / Kegiatan / Pembinaan</label>
                  <input type="text" value={recForm.title || ''} onChange={(e) => setRecForm({ ...recForm, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Poin</label>
                    <input type="number" min={0} max={500} value={recForm.points ?? 10} onChange={(e) => setRecForm({ ...recForm, points: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                    <input type="text" value={recForm.status || ''} onChange={(e) => setRecForm({ ...recForm, status: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                  </div>
                </div>
              </>
            )}

            {tab === 'bk' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Bidang Layanan</label>
                    <select value={bkForm.topicCategory || 'Akademik'} onChange={(e) => setBkForm({ ...bkForm, topicCategory: e.target.value as StudentGuidanceRecord['topicCategory'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                      {['Akademik', 'Pribadi', 'Sosial', 'Karier'].map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kerahasiaan</label>
                    <select value={bkForm.confidentialityLevel || 'Terbatas'} onChange={(e) => setBkForm({ ...bkForm, confidentialityLevel: e.target.value as StudentGuidanceRecord['confidentialityLevel'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                      <option value="Terbatas">Terbatas</option>
                      <option value="Sangat Rahasia">Sangat Rahasia</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Siswa</label>
                  <select value={bkForm.studentName || ''} onChange={(e) => setBkForm({ ...bkForm, studentName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                    {data.students.filter((s) => !s.isDeleted).map((s) => (
                      <option key={s.id} value={s.fullName}>{s.fullName} ({s.className})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ringkasan Konseling</label>
                  <textarea rows={3} value={bkForm.summary || ''} onChange={(e) => setBkForm({ ...bkForm, summary: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg">Simpan</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

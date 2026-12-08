import React, { useState } from 'react';
import { CalendarDays, Plus, Trash2 } from 'lucide-react';
import { useSimarantu } from '../../context/SimarantuContext';
import type {
  AssessmentRecord,
  ScheduleRecord,
  SubjectRecord,
  TeachingJournalRecord,
} from '../../types/simarantu';
import { validateRequiredFields } from '../../utils/formatters';
import { canManageModule } from '../../utils/rbac';
import { DataTable, type TableColumn } from '../ui/DataTable';

type KurikulumTab = 'mapel' | 'jadwal' | 'jurnal' | 'nilai' | 'kalender';

export function KurikulumModule() {
  const { currentUser, data, saveRecord, removeRecord } = useSimarantu();
  const [tab, setTab] = useState<KurikulumTab>('mapel');
  const [modalType, setModalType] = useState<KurikulumTab | null>(null);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const [subjectForm, setSubjectForm] = useState<Partial<SubjectRecord>>({});
  const [scheduleForm, setScheduleForm] = useState<Partial<ScheduleRecord>>({});
  const [journalForm, setJournalForm] = useState<Partial<TeachingJournalRecord>>({});
  const [gradeForm, setGradeForm] = useState<Partial<AssessmentRecord>>({});

  if (!currentUser) return null;
  const canWriteKurikulum = canManageModule(currentUser.role, 'kurikulum');
  const canWriteJournalOrGrade = canWriteKurikulum || currentUser.role === 'guru';

  const subjectCols: TableColumn<SubjectRecord>[] = [
    {
      key: 'code',
      label: 'Kode',
      render: (r) => <span className="font-mono text-xs font-semibold">{r.code}</span>,
    },
    { key: 'name', label: 'Mata Pelajaran' },
    { key: 'group', label: 'Kelompok' },
    { key: 'gradeLevel', label: 'Tingkat' },
    { key: 'weeklyHours', label: 'JP / Minggu', align: 'right' },
    { key: 'teacherName', label: 'Koordinator Pengampu' },
  ];

  const scheduleCols: TableColumn<ScheduleRecord>[] = [
    { key: 'dayOfWeek', label: 'Hari' },
    {
      key: 'timeSlot',
      label: 'Jam',
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.timeSlot}</span>,
    },
    { key: 'className', label: 'Kelas' },
    { key: 'subjectName', label: 'Mata Pelajaran' },
    { key: 'teacherName', label: 'Guru Pengampu' },
    { key: 'roomName', label: 'Ruang' },
  ];

  const journalCols: TableColumn<TeachingJournalRecord>[] = [
    {
      key: 'date',
      label: 'Tanggal',
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.date}</span>,
    },
    { key: 'className', label: 'Kelas' },
    { key: 'subjectName', label: 'Mapel' },
    { key: 'teacherName', label: 'Guru' },
    { key: 'topic', label: 'Materi / Modul Ajar' },
    { key: 'teacherAttendance', label: 'Kehadiran Guru' },
    { key: 'presentStudents', label: 'Siswa Hadir', align: 'right' },
  ];

  const gradeCols: TableColumn<AssessmentRecord>[] = [
    { key: 'studentName', label: 'Nama Siswa' },
    { key: 'className', label: 'Kelas' },
    { key: 'subjectName', label: 'Mata Pelajaran' },
    { key: 'assessmentType', label: 'Jenis Asesmen' },
    { key: 'score', label: 'Nilai', align: 'right' },
    {
      key: 'kkm',
      label: 'Ketuntasan (KKM)',
      render: (r) => (
        <span
          className={`text-xs font-semibold ${
            r.score >= r.kkm ? 'text-emerald-700' : 'text-red-700'
          }`}
        >
          {r.score >= r.kkm ? `Tuntas (≥${r.kkm})` : `Remedial (<${r.kkm})`}
        </span>
      ),
    },
  ];

  const handleOpenAdd = () => {
    setFormErrors([]);
    if (tab === 'mapel') {
      setSubjectForm({ weeklyHours: 2, curriculumType: 'Kurikulum Merdeka', gradeLevel: 'X, XI, XII' });
    } else if (tab === 'jadwal') {
      setScheduleForm({
        dayOfWeek: 'Senin',
        className: data.classes[0]?.name || 'X-1',
        subjectName: data.subjects[0]?.name || 'Matematika',
        teacherName: data.teachers[0]?.fullName || '',
        timeSlot: '07:15 - 08:45',
      });
    } else if (tab === 'jurnal') {
      setJournalForm({
        date: new Date().toISOString().slice(0, 10),
        className: data.classes[0]?.name || 'X-1',
        subjectName: data.subjects[0]?.name || 'Matematika',
        teacherAttendance: 'Hadir',
        presentStudents: 32,
      });
    } else if (tab === 'nilai') {
      setGradeForm({
        studentName: data.students[0]?.fullName || '',
        className: data.students[0]?.className || 'X-1',
        subjectName: data.subjects[0]?.name || 'Matematika',
        assessmentType: 'Formatif',
        score: 85,
        kkm: 75,
      });
    }
    setModalType(tab);
  };

  const academicCalendar = [
    { date: '2026-07-13', event: 'Hari Pertama Masuk Sekolah & MPLS Tahun Pelajaran 2026/2027', type: 'Kesiswaan' },
    { date: '2026-09-21', event: 'Penilaian Sumatif Tengah Semester (STS) Ganjil', type: 'Asesmen' },
    { date: '2026-12-07', event: 'Penilaian Sumatif Akhir Semester (SAS) Ganjil', type: 'Ujian' },
    { date: '2026-12-19', event: 'Penerimaan Rapor Semester Ganjil kepada Orang Tua/Wali', type: 'Akademik' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              ['mapel', 'Mata Pelajaran'],
              ['jadwal', 'Jadwal Pelajaran'],
              ['jurnal', 'Jurnal & Presensi Guru'],
              ['nilai', 'Asesmen & Nilai'],
              ['kalender', 'Kalender & Dokumen'],
            ] as Array<[KurikulumTab, string]>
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

        {tab !== 'kalender' &&
          ((tab === 'mapel' || tab === 'jadwal') ? canWriteKurikulum : canWriteJournalOrGrade) && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46] whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah {tab === 'mapel' ? 'Mapel' : tab === 'jadwal' ? 'Jadwal' : tab === 'jurnal' ? 'Jurnal' : 'Nilai'}
            </button>
          )}
      </div>

      {tab === 'mapel' && (
        <DataTable
          data={data.subjects}
          columns={subjectCols}
          searchKeys={['code', 'name', 'teacherName', 'group']}
          searchPlaceholder="Cari kode, nama mapel, atau guru pengampu..."
          exportFileName="simarantu-kurikulum-mapel"
          renderRowActions={
            canWriteKurikulum
              ? (r) => (
                  <button
                    type="button"
                    onClick={() =>
                      removeRecord('subjects', r.id, 'Kurikulum', 'Hapus Mapel', r.name)
                    }
                    aria-label={`Hapus mapel ${r.name}`}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )
              : undefined
          }
        />
      )}

      {tab === 'jadwal' && (
        <DataTable
          data={data.schedules}
          columns={scheduleCols}
          searchKeys={['className', 'subjectName', 'teacherName', 'roomName']}
          searchPlaceholder="Cari kelas, mapel, atau guru..."
          filterKey="dayOfWeek"
          filterLabel="Hari"
          filterOptions={['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((d) => ({
            label: d,
            value: d,
          }))}
          exportFileName="simarantu-jadwal-pelajaran"
          renderRowActions={
            canWriteKurikulum
              ? (r) => (
                  <button
                    type="button"
                    onClick={() =>
                      removeRecord(
                        'schedules',
                        r.id,
                        'Kurikulum',
                        'Hapus Jadwal',
                        `${r.className} - ${r.subjectName}`
                      )
                    }
                    aria-label={`Hapus jadwal ${r.subjectName}`}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )
              : undefined
          }
        />
      )}

      {tab === 'jurnal' && (
        <DataTable
          data={data.journals}
          columns={journalCols}
          searchKeys={['teacherName', 'className', 'subjectName', 'topic']}
          searchPlaceholder="Cari guru, kelas, atau topik materi..."
          exportFileName="simarantu-jurnal-mengajar"
        />
      )}

      {tab === 'nilai' && (
        <DataTable
          data={data.assessments}
          columns={gradeCols}
          searchKeys={['studentName', 'className', 'subjectName']}
          searchPlaceholder="Cari siswa atau mata pelajaran..."
          filterKey="assessmentType"
          filterLabel="Asesmen"
          filterOptions={['Formatif', 'STS/UTS', 'SAS/UAS', 'Praktik'].map((a) => ({
            label: a,
            value: a,
          }))}
          exportFileName="simarantu-rekap-nilai"
        />
      )}

      {tab === 'kalender' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Kalender Akademik & Jadwal Ujian ({data.schoolProfile.activeAcademicYear})
            </h3>
            <div className="divide-y divide-slate-100">
              {academicCalendar.map((item) => (
                <div key={item.date} className="py-3 flex items-start gap-3">
                  <CalendarDays className="w-4 h-4 text-[#065F46] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-mono text-slate-500 tabular-nums">
                      {item.date} · {item.type}
                    </div>
                    <p className="text-sm font-medium text-slate-900 mt-0.5">{item.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Perangkat & Dokumen Kurikulum Merdeka
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              Ringkasan capaian pembelajaran (CP), alur tujuan pembelajaran (ATP), dan jadwal supervisi akademik guru pengampu.
            </p>
            <div className="space-y-3 text-sm">
              <div className="p-3.5 border border-slate-200 rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Kurikulum Operasional Satuan Pendidikan (KOSP)</p>
                  <p className="text-xs text-slate-500">Tahun Pelajaran 2026/2027 · Disahkan LP Ma’arif NU</p>
                </div>
                <span className="text-xs font-semibold text-emerald-700">Berlaku</span>
              </div>
              <div className="p-3.5 border border-slate-200 rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Modul Projek Penguatan Profil Pelajar Pancasila (P5)</p>
                  <p className="text-xs text-slate-500">Tema Kearifan Lokal Banyumas & Kewirausahaan</p>
                </div>
                <span className="text-xs font-semibold text-emerald-700">Aktif</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {modalType === 'mapel' && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const errs = validateRequiredFields(subjectForm, {
                code: 'Kode Mapel',
                name: 'Nama Mata Pelajaran',
                teacherName: 'Guru Pengampu',
              });
              if (errs.length > 0) {
                setFormErrors(errs);
                return;
              }
              await saveRecord(
                'subjects',
                {
                  id: `sub-${Date.now()}`,
                  code: String(subjectForm.code),
                  name: String(subjectForm.name),
                  group: String(subjectForm.group || 'Kelompok Umum'),
                  gradeLevel: String(subjectForm.gradeLevel || 'X, XI, XII'),
                  weeklyHours: Number(subjectForm.weeklyHours || 2),
                  teacherName: String(subjectForm.teacherName),
                  curriculumType: String(subjectForm.curriculumType || 'Kurikulum Merdeka'),
                } as SubjectRecord,
                true,
                'Kurikulum',
                'Tambah Mata Pelajaran',
                String(subjectForm.name)
              );
              setModalType(null);
            }}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Tambah Mata Pelajaran</h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formErrors.map((er) => <p key={er}>{er}</p>)}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kode</label>
                <input type="text" placeholder="FIS-01" value={subjectForm.code || ''} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">JP / Minggu</label>
                <input type="number" min={1} max={12} value={subjectForm.weeklyHours || 2} onChange={(e) => setSubjectForm({ ...subjectForm, weeklyHours: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Mata Pelajaran</label>
              <input type="text" value={subjectForm.name || ''} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Guru Pengampu</label>
              <input type="text" value={subjectForm.teacherName || ''} onChange={(e) => setSubjectForm({ ...subjectForm, teacherName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg">Simpan</button>
            </div>
          </form>
        </div>
      )}

      {modalType === 'jadwal' && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const errs = validateRequiredFields(scheduleForm, {
                className: 'Kelas',
                subjectName: 'Mata Pelajaran',
                teacherName: 'Guru Pengampu',
                roomName: 'Ruang',
              });
              if (errs.length > 0) {
                setFormErrors(errs);
                return;
              }
              await saveRecord(
                'schedules',
                {
                  id: `sch-${Date.now()}`,
                  academicYear: data.schoolProfile.activeAcademicYear,
                  className: String(scheduleForm.className),
                  subjectName: String(scheduleForm.subjectName),
                  teacherName: String(scheduleForm.teacherName),
                  dayOfWeek: (scheduleForm.dayOfWeek as ScheduleRecord['dayOfWeek']) || 'Senin',
                  timeSlot: String(scheduleForm.timeSlot || '07:15 - 08:45'),
                  roomName: String(scheduleForm.roomName),
                } as ScheduleRecord,
                true,
                'Kurikulum',
                'Tambah Jadwal Pelajaran',
                `${scheduleForm.className} · ${scheduleForm.subjectName}`
              );
              setModalType(null);
            }}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Tambah Jadwal Pelajaran</h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formErrors.map((er) => <p key={er}>{er}</p>)}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hari</label>
                <select value={scheduleForm.dayOfWeek || 'Senin'} onChange={(e) => setScheduleForm({ ...scheduleForm, dayOfWeek: e.target.value as ScheduleRecord['dayOfWeek'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                  {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jam</label>
                <input type="text" value={scheduleForm.timeSlot || ''} onChange={(e) => setScheduleForm({ ...scheduleForm, timeSlot: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas</label>
                <select value={scheduleForm.className || ''} onChange={(e) => setScheduleForm({ ...scheduleForm, className: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                  {data.classes.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ruang</label>
                <input type="text" placeholder="Ruang X-1" value={scheduleForm.roomName || ''} onChange={(e) => setScheduleForm({ ...scheduleForm, roomName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mata Pelajaran</label>
              <input type="text" value={scheduleForm.subjectName || ''} onChange={(e) => setScheduleForm({ ...scheduleForm, subjectName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Guru Pengampu</label>
              <input type="text" value={scheduleForm.teacherName || ''} onChange={(e) => setScheduleForm({ ...scheduleForm, teacherName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg">Simpan</button>
            </div>
          </form>
        </div>
      )}

      {modalType === 'jurnal' && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const errs = validateRequiredFields(journalForm, {
                date: 'Tanggal',
                className: 'Kelas',
                subjectName: 'Mata Pelajaran',
                topic: 'Materi Pembelajaran',
              });
              if (errs.length > 0) {
                setFormErrors(errs);
                return;
              }
              await saveRecord(
                'journals',
                {
                  id: `jrn-${Date.now()}`,
                  academicYear: data.schoolProfile.activeAcademicYear,
                  date: String(journalForm.date),
                  teacherName: currentUser.displayName,
                  teacherUid: currentUser.uid,
                  className: String(journalForm.className),
                  subjectName: String(journalForm.subjectName),
                  topic: String(journalForm.topic),
                  teacherAttendance: (journalForm.teacherAttendance as TeachingJournalRecord['teacherAttendance']) || 'Hadir',
                  presentStudents: Number(journalForm.presentStudents || 30),
                  notes: String(journalForm.notes || ''),
                } as TeachingJournalRecord,
                true,
                'Kurikulum',
                'Catat Jurnal Mengajar',
                `${journalForm.className} · ${journalForm.subjectName}`
              );
              setModalType(null);
            }}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Catat Jurnal Mengajar</h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formErrors.map((er) => <p key={er}>{er}</p>)}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                <input type="date" value={journalForm.date || ''} onChange={(e) => setJournalForm({ ...journalForm, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas</label>
                <select value={journalForm.className || 'X-1'} onChange={(e) => setJournalForm({ ...journalForm, className: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                  {data.classes.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mata Pelajaran</label>
              <input type="text" value={journalForm.subjectName || ''} onChange={(e) => setJournalForm({ ...journalForm, subjectName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Topik / Materi Pembelajaran</label>
              <input type="text" value={journalForm.topic || ''} onChange={(e) => setJournalForm({ ...journalForm, topic: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Presensi Guru</label>
                <select value={journalForm.teacherAttendance || 'Hadir'} onChange={(e) => setJournalForm({ ...journalForm, teacherAttendance: e.target.value as TeachingJournalRecord['teacherAttendance'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                  <option value="Hadir">Hadir</option>
                  <option value="Izin">Izin</option>
                  <option value="Tugas Dinas">Tugas Dinas</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Siswa Hadir</label>
                <input type="number" min={0} max={50} value={journalForm.presentStudents ?? 32} onChange={(e) => setJournalForm({ ...journalForm, presentStudents: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg">Simpan Jurnal</button>
            </div>
          </form>
        </div>
      )}

      {modalType === 'nilai' && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const errs = validateRequiredFields(gradeForm, {
                studentName: 'Nama Siswa',
                subjectName: 'Mata Pelajaran',
              });
              if (errs.length > 0) {
                setFormErrors(errs);
                return;
              }
              const matchedStd = data.students.find((s) => s.fullName === gradeForm.studentName);
              await saveRecord(
                'assessments',
                {
                  id: `asm-${Date.now()}`,
                  academicYear: data.schoolProfile.activeAcademicYear,
                  semester: data.schoolProfile.activeSemester,
                  studentId: matchedStd?.id || 'std-001',
                  studentName: String(gradeForm.studentName),
                  className: matchedStd?.className || String(gradeForm.className || 'X-1'),
                  subjectName: String(gradeForm.subjectName),
                  assessmentType: (gradeForm.assessmentType as AssessmentRecord['assessmentType']) || 'Formatif',
                  score: Number(gradeForm.score ?? 80),
                  kkm: Number(gradeForm.kkm ?? 75),
                  teacherUid: currentUser.uid,
                  studentUid: matchedStd?.studentUid,
                  guardianUid: matchedStd?.guardianUid,
                } as AssessmentRecord,
                true,
                'Kurikulum',
                'Input Nilai Asesmen',
                `${gradeForm.studentName} · ${gradeForm.subjectName}: ${gradeForm.score}`
              );
              setModalType(null);
            }}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Input Nilai Asesmen</h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formErrors.map((er) => <p key={er}>{er}</p>)}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Siswa</label>
              <select value={gradeForm.studentName || ''} onChange={(e) => setGradeForm({ ...gradeForm, studentName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                {data.students.filter((s) => !s.isDeleted).map((s) => (
                  <option key={s.id} value={s.fullName}>{s.fullName} ({s.className})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mata Pelajaran</label>
                <input type="text" value={gradeForm.subjectName || ''} onChange={(e) => setGradeForm({ ...gradeForm, subjectName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis</label>
                <select value={gradeForm.assessmentType || 'Formatif'} onChange={(e) => setGradeForm({ ...gradeForm, assessmentType: e.target.value as AssessmentRecord['assessmentType'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                  <option value="Formatif">Formatif</option>
                  <option value="STS/UTS">STS/UTS</option>
                  <option value="SAS/UAS">SAS/UAS</option>
                  <option value="Praktik">Praktik</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nilai (0-100)</label>
                <input type="number" min={0} max={100} value={gradeForm.score ?? 85} onChange={(e) => setGradeForm({ ...gradeForm, score: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">KKM</label>
                <input type="number" min={0} max={100} value={gradeForm.kkm ?? 75} onChange={(e) => setGradeForm({ ...gradeForm, kkm: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg">Simpan Nilai</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

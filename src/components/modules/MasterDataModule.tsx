import React, { useState } from 'react';
import {
  CheckCircle,
  Edit3,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useSimarantu } from '../../context/SimarantuContext';
import type {
  AcademicYear,
  SchoolClassRecord,
  StudentRecord,
  TeacherStaffRecord,
} from '../../types/simarantu';
import { parseCsvText, validateRequiredFields } from '../../utils/formatters';
import { canManageModule } from '../../utils/rbac';
import { ConfirmModal } from '../ui/ConfirmModal';
import { DataTable, type TableColumn } from '../ui/DataTable';

type MasterTab = 'siswa' | 'guru' | 'kelas' | 'tahun' | 'impor' | 'arsip';

export function MasterDataModule() {
  const { currentUser, data, saveRecord, removeRecord, pushToast } = useSimarantu();
  const [tab, setTab] = useState<MasterTab>('siswa');

  const canWrite = currentUser ? canManageModule(currentUser.role, 'master_data') : false;

  // Student Modal State
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [studentForm, setStudentForm] = useState<Partial<StudentRecord>>({});
  const [formErrors, setFormErrors] = useState<string[]>([]);

  // Teacher Modal State
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherStaffRecord | null>(null);
  const [teacherForm, setTeacherForm] = useState<Partial<TeacherStaffRecord>>({});

  // Class Modal State
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [classForm, setClassForm] = useState<Partial<SchoolClassRecord>>({});

  // Academic Year Modal State
  const [yearModalOpen, setYearModalOpen] = useState(false);
  const [yearForm, setYearForm] = useState<Partial<AcademicYear>>({});

  // Confirm Delete Modal
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  }>({ open: false, title: '', description: '', onConfirm: () => {} });

  const activeStudents = data.students.filter((s) => !s.isDeleted);
  const deletedStudents = data.students.filter((s) => s.isDeleted);

  const openNewStudent = () => {
    setEditingStudent(null);
    setStudentForm({
      nis: '',
      nisn: '',
      fullName: '',
      gender: 'L',
      classId: data.classes[0]?.id || 'cls-x1',
      className: data.classes[0]?.name || 'X-1',
      guardianName: '',
      guardianPhone: '',
      status: 'Aktif',
      entryYear: '2026',
    });
    setFormErrors([]);
    setStudentModalOpen(true);
  };

  const openEditStudent = (s: StudentRecord) => {
    setEditingStudent(s);
    setStudentForm({ ...s });
    setFormErrors([]);
    setStudentModalOpen(true);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateRequiredFields(studentForm, {
      nis: 'NIS',
      nisn: 'NISN',
      fullName: 'Nama Lengkap Siswa',
      className: 'Kelas',
    });
    if (errs.length > 0) {
      setFormErrors(errs);
      return;
    }
    const matchedClass = data.classes.find((c) => c.name === studentForm.className);
    const payload: StudentRecord = {
      id: editingStudent?.id || `std-${Date.now()}`,
      nis: String(studentForm.nis).trim(),
      nisn: String(studentForm.nisn).trim(),
      fullName: String(studentForm.fullName).trim(),
      gender: (studentForm.gender as 'L' | 'P') || 'L',
      classId: matchedClass?.id || studentForm.classId || 'cls-x1',
      className: String(studentForm.className).trim(),
      guardianName: String(studentForm.guardianName || '').trim(),
      guardianPhone: String(studentForm.guardianPhone || '').trim(),
      status: (studentForm.status as StudentRecord['status']) || 'Aktif',
      entryYear: String(studentForm.entryYear || '2026').trim(),
      isDeleted: false,
    };
    await saveRecord(
      'students',
      payload,
      !editingStudent,
      'Master Data',
      editingStudent ? 'Perbarui Data Siswa' : 'Tambah Siswa Baru',
      `${payload.fullName} (${payload.nis}) · Kelas ${payload.className}`
    );
    setStudentModalOpen(false);
  };

  const handleSoftDeleteStudent = (s: StudentRecord) => {
    setConfirmState({
      open: true,
      title: `Arsipkan Data Siswa ${s.fullName}?`,
      description:
        'Data akan dipindahkan ke tab Arsip Terhapus (soft delete) dan dapat dipulihkan kembali oleh admin.',
      onConfirm: async () => {
        await saveRecord(
          'students',
          { ...s, isDeleted: true },
          false,
          'Master Data',
          'Arsipkan Siswa',
          `${s.fullName} (${s.nis})`
        );
        setConfirmState((prev) => ({ ...prev, open: false }));
      },
    });
  };

  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateRequiredFields(teacherForm, {
      nip: 'NIP / NUPTK',
      fullName: 'Nama Lengkap',
      specialty: 'Bidang / Mata Pelajaran',
    });
    if (errs.length > 0) {
      setFormErrors(errs);
      return;
    }
    const payload: TeacherStaffRecord = {
      id: editingTeacher?.id || `tch-${Date.now()}`,
      nip: String(teacherForm.nip).trim(),
      fullName: String(teacherForm.fullName).trim(),
      staffType: (teacherForm.staffType as TeacherStaffRecord['staffType']) || 'Guru',
      specialty: String(teacherForm.specialty).trim(),
      employmentStatus:
        (teacherForm.employmentStatus as TeacherStaffRecord['employmentStatus']) || 'GTY',
      email: String(teacherForm.email || '').trim(),
      phone: String(teacherForm.phone || '').trim(),
      status: (teacherForm.status as TeacherStaffRecord['status']) || 'Aktif',
    };
    await saveRecord(
      'teachers',
      payload,
      !editingTeacher,
      'Master Data',
      editingTeacher ? 'Perbarui Data Pegawai' : 'Tambah Guru/Tendik',
      `${payload.fullName} (${payload.staffType})`
    );
    setTeacherModalOpen(false);
  };

  const handleSaveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateRequiredFields(classForm, {
      name: 'Nama Kelas',
      major: 'Peminatan/Jurusan',
      homeroomTeacherName: 'Wali Kelas',
    });
    if (errs.length > 0) {
      setFormErrors(errs);
      return;
    }
    const payload: SchoolClassRecord = {
      id: `cls-${Date.now()}`,
      name: String(classForm.name).trim(),
      gradeLevel: (classForm.gradeLevel as SchoolClassRecord['gradeLevel']) || 'X',
      major: String(classForm.major).trim(),
      academicYear: data.schoolProfile.activeAcademicYear,
      homeroomTeacherName: String(classForm.homeroomTeacherName).trim(),
      capacity: Number(classForm.capacity || 36),
      studentCount: Number(classForm.studentCount || 0),
    };
    await saveRecord(
      'classes',
      payload,
      true,
      'Master Data',
      'Tambah Rombel Kelas',
      `${payload.name} · Wali ${payload.homeroomTeacherName}`
    );
    setClassModalOpen(false);
  };

  const handleSaveYear = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateRequiredFields(yearForm, {
      code: 'Kode TA',
      name: 'Tahun Pelajaran',
    });
    if (errs.length > 0) {
      setFormErrors(errs);
      return;
    }
    const payload: AcademicYear = {
      id: `ta-${Date.now()}`,
      code: String(yearForm.code).trim(),
      name: String(yearForm.name).trim(),
      semester: (yearForm.semester as 'Ganjil' | 'Genap') || 'Ganjil',
      isActive: Boolean(yearForm.isActive),
      startDate: String(yearForm.startDate || '2026-07-13'),
      endDate: String(yearForm.endDate || '2026-12-19'),
    };
    await saveRecord(
      'academicYears',
      payload,
      true,
      'Master Data',
      'Tambah Tahun Pelajaran',
      `${payload.name} (${payload.semester})`
    );
    setYearModalOpen(false);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      pushToast('error', 'Format file harus berupa .csv.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      pushToast('error', 'Ukuran file maksimal 2 MB.');
      return;
    }
    const text = await file.text();
    const rows = parseCsvText(text);
    if (rows.length === 0) {
      pushToast('error', 'File CSV kosong atau format header tidak sesuai.');
      return;
    }
    let imported = 0;
    for (const row of rows.slice(0, 25)) {
      const nis = row['NIS'] || row['nis'];
      const nisn = row['NISN'] || row['nisn'];
      const fullName = row['Nama Lengkap'] || row['nama'];
      const className = row['Kelas'] || row['kelas'] || 'X-1';
      if (!nis || !fullName) continue;
      await saveRecord(
        'students',
        {
          id: `std-imp-${Date.now()}-${imported}`,
          nis,
          nisn: nisn || nis,
          fullName,
          gender: row['Jenis Kelamin'] === 'P' ? 'P' : 'L',
          classId: 'cls-x1',
          className,
          guardianName: row['Wali'] || '-',
          guardianPhone: row['Telepon'] || '-',
          status: 'Aktif',
          entryYear: '2026',
          isDeleted: false,
        } as StudentRecord,
        true,
        'Master Data',
        'Impor CSV Siswa',
        `${fullName} (${nis})`
      );
      imported += 1;
    }
    pushToast('success', `${imported} data siswa berhasil diimpor dari CSV.`);
    e.target.value = '';
  };

  const studentColumns: TableColumn<StudentRecord>[] = [
    {
      key: 'nis',
      label: 'NIS / NISN',
      render: (s) => (
        <div className="font-mono text-xs tabular-nums">
          <div className="font-semibold text-slate-900">{s.nis}</div>
          <div className="text-slate-500">{s.nisn}</div>
        </div>
      ),
    },
    {
      key: 'fullName',
      label: 'Nama Peserta Didik',
      render: (s) => (
        <div>
          <div className="font-semibold text-slate-900">{s.fullName}</div>
          <div className="text-xs text-slate-500">
            {s.gender === 'L' ? 'Laki-laki' : 'Perempuan'} · Wali: {s.guardianName || '-'}
          </div>
        </div>
      ),
    },
    { key: 'className', label: 'Kelas' },
    {
      key: 'status',
      label: 'Status',
      render: (s) => (
        <span
          className={`text-xs font-semibold ${
            s.status === 'Aktif'
              ? 'text-emerald-700'
              : s.status === 'Mutasi'
                ? 'text-amber-700'
                : 'text-slate-600'
          }`}
        >
          {s.status}
        </span>
      ),
    },
  ];

  const teacherColumns: TableColumn<TeacherStaffRecord>[] = [
    {
      key: 'nip',
      label: 'NIP / NUPTK',
      render: (t) => <span className="font-mono text-xs tabular-nums">{t.nip}</span>,
    },
    {
      key: 'fullName',
      label: 'Nama Lengkap',
      render: (t) => (
        <div>
          <div className="font-semibold text-slate-900">{t.fullName}</div>
          <div className="text-xs text-slate-500">{t.email || '-'}</div>
        </div>
      ),
    },
    { key: 'staffType', label: 'Kategori' },
    { key: 'specialty', label: 'Bidang / Mapel' },
    { key: 'employmentStatus', label: 'Kepegawaian' },
    { key: 'status', label: 'Status' },
  ];

  const classColumns: TableColumn<SchoolClassRecord>[] = [
    { key: 'name', label: 'Nama Rombel' },
    { key: 'gradeLevel', label: 'Tingkat' },
    { key: 'major', label: 'Peminatan' },
    { key: 'homeroomTeacherName', label: 'Wali Kelas' },
    {
      key: 'studentCount',
      label: 'Terisi / Kapasitas',
      align: 'right',
      render: (c) => (
        <span className="font-mono text-xs tabular-nums">
          {c.studentCount} / {c.capacity}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              ['siswa', 'Data Siswa'],
              ['guru', 'Guru & Tendik'],
              ['kelas', 'Kelas & Rombel'],
              ['tahun', 'Tahun Pelajaran'],
              ['impor', 'Impor CSV'],
              ['arsip', `Arsip (${deletedStudents.length})`],
            ] as Array<[MasterTab, string]>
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

        {canWrite && (
          <div className="flex items-center gap-2">
            {tab === 'siswa' && (
              <button
                type="button"
                onClick={openNewStudent}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46] whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Siswa
              </button>
            )}
            {tab === 'guru' && (
              <button
                type="button"
                onClick={() => {
                  setEditingTeacher(null);
                  setTeacherForm({
                    staffType: 'Guru',
                    employmentStatus: 'GTY',
                    status: 'Aktif',
                  });
                  setFormErrors([]);
                  setTeacherModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46] whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Guru / Tendik
              </button>
            )}
            {tab === 'kelas' && (
              <button
                type="button"
                onClick={() => {
                  setClassForm({ gradeLevel: 'X', capacity: 36, studentCount: 0 });
                  setFormErrors([]);
                  setClassModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46] whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Kelas
              </button>
            )}
            {tab === 'tahun' && (
              <button
                type="button"
                onClick={() => {
                  setYearForm({ semester: 'Ganjil', isActive: false });
                  setFormErrors([]);
                  setYearModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46] whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Tahun Pelajaran
              </button>
            )}
          </div>
        )}
      </div>

      {tab === 'siswa' && (
        <DataTable
          data={activeStudents}
          columns={studentColumns}
          searchKeys={['nis', 'nisn', 'fullName', 'className', 'guardianName']}
          searchPlaceholder="Cari NIS, NISN, nama siswa, atau wali..."
          filterKey="className"
          filterLabel="Kelas"
          filterOptions={data.classes.map((c) => ({ label: c.name, value: c.name }))}
          exportFileName="simarantu-data-siswa"
          renderRowActions={
            canWrite
              ? (s) => (
                  <>
                    <button
                      type="button"
                      onClick={() => openEditStudent(s)}
                      aria-label={`Edit siswa ${s.fullName}`}
                      className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSoftDeleteStudent(s)}
                      aria-label={`Arsipkan siswa ${s.fullName}`}
                      className="p-1.5 rounded-md text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )
              : undefined
          }
        />
      )}

      {tab === 'guru' && (
        <DataTable
          data={data.teachers}
          columns={teacherColumns}
          searchKeys={['nip', 'fullName', 'specialty', 'email']}
          searchPlaceholder="Cari NIP, nama guru, atau bidang..."
          filterKey="staffType"
          filterLabel="Kategori"
          filterOptions={[
            { label: 'Guru', value: 'Guru' },
            { label: 'Tenaga Kependidikan', value: 'Tenaga Kependidikan' },
          ]}
          exportFileName="simarantu-guru-tendik"
          renderRowActions={
            canWrite
              ? (t) => (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTeacher(t);
                      setTeacherForm({ ...t });
                      setFormErrors([]);
                      setTeacherModalOpen(true);
                    }}
                    aria-label={`Edit pegawai ${t.fullName}`}
                    className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )
              : undefined
          }
        />
      )}

      {tab === 'kelas' && (
        <DataTable
          data={data.classes}
          columns={classColumns}
          searchKeys={['name', 'major', 'homeroomTeacherName']}
          searchPlaceholder="Cari kelas atau wali kelas..."
          filterKey="gradeLevel"
          filterLabel="Tingkat"
          filterOptions={[
            { label: 'Kelas X', value: 'X' },
            { label: 'Kelas XI', value: 'XI' },
            { label: 'Kelas XII', value: 'XII' },
          ]}
          exportFileName="simarantu-kelas-rombel"
        />
      )}

      {tab === 'tahun' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.academicYears.map((yr) => (
            <div
              key={yr.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono">{yr.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>Semester {yr.semester}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  Tahun Pelajaran {yr.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                  {yr.startDate} s.d. {yr.endDate}
                </p>
              </div>
              {yr.isActive ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle className="w-4 h-4" />
                  Aktif
                </span>
              ) : (
                canWrite && (
                  <button
                    type="button"
                    onClick={async () => {
                      await saveRecord(
                        'academicYears',
                        { ...yr, isActive: true },
                        false,
                        'Master Data',
                        'Aktifkan Tahun Pelajaran',
                        `${yr.name} ${yr.semester}`
                      );
                    }}
                    className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    Aktifkan
                  </button>
                )
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'impor' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-2xl">
          <h3 className="text-base font-bold text-slate-900">
            Impor Data Siswa Massal (CSV)
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Unggah berkas <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.csv</code> dengan kolom header: <code className="font-mono text-xs">NIS,NISN,Nama Lengkap,Jenis Kelamin,Kelas,Wali,Telepon</code>. Maksimal ukuran berkas 2 MB.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#064E3B] text-white text-xs font-semibold rounded-lg hover:bg-[#065F46] cursor-pointer">
              <Upload className="w-4 h-4" />
              Pilih Berkas CSV
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>
      )}

      {tab === 'arsip' && (
        <DataTable
          data={deletedStudents}
          columns={studentColumns}
          searchKeys={['nis', 'fullName']}
          searchPlaceholder="Cari siswa terarsip..."
          emptyTitle="Arsip siswa kosong"
          emptyDescription="Tidak ada data siswa yang dihapus sementara."
          renderRowActions={
            canWrite
              ? (s) => (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        saveRecord(
                          'students',
                          { ...s, isDeleted: false },
                          false,
                          'Master Data',
                          'Pulihkan Siswa',
                          `${s.fullName} (${s.nis})`
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#065F46] border border-emerald-200 rounded-md hover:bg-emerald-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Pulihkan
                    </button>
                    {currentUser?.role === 'super_admin' && (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            open: true,
                            title: `Hapus Permanen ${s.fullName}?`,
                            description: 'Tindakan ini tidak dapat dibatalkan.',
                            onConfirm: async () => {
                              await removeRecord(
                                'students',
                                s.id,
                                'Master Data',
                                'Hapus Permanen Siswa',
                                `${s.fullName} (${s.nis})`
                              );
                              setConfirmState((prev) => ({ ...prev, open: false }));
                            },
                          })
                        }
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                        aria-label={`Hapus permanen ${s.fullName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )
              : undefined
          }
        />
      )}

      {/* Modal Form Siswa */}
      {studentModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveStudent}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-base font-bold text-slate-900">
              {editingStudent ? 'Edit Data Siswa' : 'Tambah Peserta Didik Baru'}
            </h3>

            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 space-y-1">
                {formErrors.map((err) => (
                  <p key={err}>{err}</p>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  NIS
                </label>
                <input
                  type="text"
                  value={studentForm.nis || ''}
                  onChange={(e) => setStudentForm({ ...studentForm, nis: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  NISN
                </label>
                <input
                  type="text"
                  value={studentForm.nisn || ''}
                  onChange={(e) => setStudentForm({ ...studentForm, nisn: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap Siswa
              </label>
              <input
                type="text"
                value={studentForm.fullName || ''}
                onChange={(e) =>
                  setStudentForm({ ...studentForm, fullName: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Gender
                </label>
                <select
                  value={studentForm.gender || 'L'}
                  onChange={(e) =>
                    setStudentForm({
                      ...studentForm,
                      gender: e.target.value as 'L' | 'P',
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kelas
                </label>
                <select
                  value={studentForm.className || 'X-1'}
                  onChange={(e) =>
                    setStudentForm({ ...studentForm, className: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {data.classes.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={studentForm.status || 'Aktif'}
                  onChange={(e) =>
                    setStudentForm({
                      ...studentForm,
                      status: e.target.value as StudentRecord['status'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Mutasi">Mutasi</option>
                  <option value="Lulus">Lulus</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Orang Tua/Wali
                </label>
                <input
                  type="text"
                  value={studentForm.guardianName || ''}
                  onChange={(e) =>
                    setStudentForm({ ...studentForm, guardianName: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Telepon Wali
                </label>
                <input
                  type="text"
                  value={studentForm.guardianPhone || ''}
                  onChange={(e) =>
                    setStudentForm({ ...studentForm, guardianPhone: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setStudentModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
              >
                Simpan Data Siswa
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Form Guru/Tendik */}
      {teacherModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveTeacher}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">
              {editingTeacher ? 'Edit Data Pegawai' : 'Tambah Guru / Tenaga Kependidikan'}
            </h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 space-y-1">
                {formErrors.map((err) => (
                  <p key={err}>{err}</p>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  NIP / NUPTK
                </label>
                <input
                  type="text"
                  value={teacherForm.nip || ''}
                  onChange={(e) => setTeacherForm({ ...teacherForm, nip: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kategori
                </label>
                <select
                  value={teacherForm.staffType || 'Guru'}
                  onChange={(e) =>
                    setTeacherForm({
                      ...teacherForm,
                      staffType: e.target.value as TeacherStaffRecord['staffType'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Guru">Guru</option>
                  <option value="Tenaga Kependidikan">Tenaga Kependidikan</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap & Gelar
              </label>
              <input
                type="text"
                value={teacherForm.fullName || ''}
                onChange={(e) =>
                  setTeacherForm({ ...teacherForm, fullName: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bidang / Mapel Ampuan
                </label>
                <input
                  type="text"
                  value={teacherForm.specialty || ''}
                  onChange={(e) =>
                    setTeacherForm({ ...teacherForm, specialty: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Status Kepegawaian
                </label>
                <select
                  value={teacherForm.employmentStatus || 'GTY'}
                  onChange={(e) =>
                    setTeacherForm({
                      ...teacherForm,
                      employmentStatus: e.target.value as TeacherStaffRecord['employmentStatus'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="GTY">GTY</option>
                  <option value="GTT">GTT</option>
                  <option value="PTY">PTY</option>
                  <option value="PTT">PTT</option>
                  <option value="PNS/DPK">PNS/DPK</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={teacherForm.email || ''}
                  onChange={(e) =>
                    setTeacherForm({ ...teacherForm, email: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Telepon
                </label>
                <input
                  type="text"
                  value={teacherForm.phone || ''}
                  onChange={(e) =>
                    setTeacherForm({ ...teacherForm, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setTeacherModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
              >
                Simpan Pegawai
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Form Kelas */}
      {classModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveClass}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Tambah Rombel Kelas</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Kelas
                </label>
                <input
                  type="text"
                  placeholder="cth: X-3"
                  value={classForm.name || ''}
                  onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tingkat
                </label>
                <select
                  value={classForm.gradeLevel || 'X'}
                  onChange={(e) =>
                    setClassForm({
                      ...classForm,
                      gradeLevel: e.target.value as 'X' | 'XI' | 'XII',
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="X">X</option>
                  <option value="XI">XI</option>
                  <option value="XII">XII</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Peminatan / Kurikulum
              </label>
              <input
                type="text"
                value={classForm.major || ''}
                onChange={(e) => setClassForm({ ...classForm, major: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Wali Kelas
              </label>
              <input
                type="text"
                value={classForm.homeroomTeacherName || ''}
                onChange={(e) =>
                  setClassForm({ ...classForm, homeroomTeacherName: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setClassModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg"
              >
                Simpan Kelas
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Form Tahun Pelajaran */}
      {yearModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveYear}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Tambah Tahun Pelajaran</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kode
                </label>
                <input
                  type="text"
                  placeholder="2027-1"
                  value={yearForm.code || ''}
                  onChange={(e) => setYearForm({ ...yearForm, code: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tahun Pelajaran
                </label>
                <input
                  type="text"
                  placeholder="2027/2028"
                  value={yearForm.name || ''}
                  onChange={(e) => setYearForm({ ...yearForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Semester
              </label>
              <select
                value={yearForm.semester || 'Ganjil'}
                onChange={(e) =>
                  setYearForm({
                    ...yearForm,
                    semester: e.target.value as 'Ganjil' | 'Genap',
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setYearModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}

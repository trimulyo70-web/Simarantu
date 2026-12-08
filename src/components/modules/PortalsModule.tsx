import React, { useState } from 'react';
import { Award, BookOpen, Calendar, CheckCircle2, FileText, GraduationCap, Plus, Users } from 'lucide-react';
import { useSimarantu } from '../../context/SimarantuContext';
import type { AlumniRecord, ServiceRequestRecord } from '../../types/simarantu';
import { validateRequiredFields } from '../../utils/formatters';
import { DataTable, type TableColumn } from '../ui/DataTable';

export function PortalsModule({
  portalType,
}: {
  portalType: 'portal_guru' | 'portal_siswa' | 'portal_ortu' | 'portal_alumni';
}) {
  const { currentUser, data, saveRecord } = useSimarantu();
  const [requestModal, setRequestModal] = useState(false);
  const [reqForm, setReqForm] = useState<Partial<ServiceRequestRecord>>({});
  const [alumniModal, setAlumniModal] = useState(false);
  const [alumniForm, setAlumniForm] = useState<Partial<AlumniRecord>>({});
  const [formErrors, setFormErrors] = useState<string[]>([]);

  if (!currentUser) return null;

  const publishedAnnouncements = data.humas.filter(
    (h) => h.approvalStatus === 'published'
  );

  // Common Service Request Modal for Guru, Siswa, Orang Tua
  const myRequests = data.serviceRequests.filter(
    (r) =>
      r.requesterUid === currentUser.uid ||
      currentUser.role === 'super_admin' ||
      currentUser.role === 'kepala_sekolah'
  );

  const openServiceModal = () => {
    setFormErrors([]);
    setReqForm({
      requestType:
        portalType === 'portal_guru' ? 'Layanan Kepegawaian' : 'Surat Aktif Sekolah',
      purpose: '',
    });
    setRequestModal(true);
  };

  if (portalType === 'portal_guru') {
    const teacherProfile =
      data.teachers.find((t) => t.userId === currentUser.uid) || data.teachers[0];
    const mySchedules = data.schedules.filter(
      (s) =>
        s.teacherUid === currentUser.uid ||
        s.teacherName === teacherProfile?.fullName ||
        currentUser.role === 'super_admin'
    );

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#065F46]">Portal Pendidik</p>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              {teacherProfile?.fullName || currentUser.displayName}
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-mono">
              NIP {teacherProfile?.nip || '-'} · {teacherProfile?.specialty || 'Guru Mapel'} · {teacherProfile?.employmentStatus || 'GTY'}
            </p>
          </div>
          <button
            type="button"
            onClick={openServiceModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
          >
            <Plus className="w-3.5 h-3.5" />
            Ajukan Layanan TU
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#065F46]" />
              Jadwal Mengajar Saya
            </h3>
            {mySchedules.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada jadwal mengajar terdaftar.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {mySchedules.map((sc) => (
                  <div key={sc.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {sc.subjectName} · Kelas {sc.className}
                      </p>
                      <p className="text-xs text-slate-500">{sc.roomName}</p>
                    </div>
                    <div className="text-right text-xs font-mono tabular-nums text-slate-700">
                      <p className="font-semibold">{sc.dayOfWeek}</p>
                      <p>{sc.timeSlot}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#B48A28]" />
              Pengumuman & Riwayat Layanan
            </h3>
            <div className="space-y-3">
              {publishedAnnouncements.slice(0, 2).map((a) => (
                <div key={a.id} className="p-3 border border-slate-200 rounded-lg">
                  <p className="text-xs text-slate-500 font-mono">{a.eventDate}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{a.title}</p>
                </div>
              ))}
              {myRequests.map((rq) => (
                <div key={rq.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                  <div className="flex justify-between font-semibold text-slate-900">
                    <span>{rq.requestType}</span>
                    <span className="text-[#065F46]">{rq.status}</span>
                  </div>
                  <p className="text-slate-600 mt-1">{rq.purpose}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (portalType === 'portal_siswa' || portalType === 'portal_ortu') {
    const isParent = portalType === 'portal_ortu';
    const student =
      data.students.find((s) =>
        isParent ? s.guardianUid === currentUser.uid : s.studentUid === currentUser.uid
      ) || data.students[0];

    const studentSchedules = data.schedules.filter(
      (sc) => sc.className === student?.className
    );
    const studentGrades = data.assessments.filter(
      (a) => a.studentId === student?.id || a.studentName === student?.fullName
    );
    const studentAttendance = data.attendance.filter(
      (a) => a.studentId === student?.id || a.studentName === student?.fullName
    );
    const studentAchievements = data.kesiswaan.filter(
      (k) =>
        k.recordType === 'Prestasi' &&
        (k.studentId === student?.id || k.studentName === student?.fullName)
    );

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#064E3B] flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#065F46]">
                {isParent ? 'Portal Orang Tua / Wali Murid' : 'Portal Peserta Didik'}
              </p>
              <h2 className="text-xl font-bold text-slate-900">
                {student?.fullName || currentUser.displayName}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 font-mono">
                NIS {student?.nis || '-'} · Kelas {student?.className || '-'} · Wali: {student?.guardianName || '-'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={openServiceModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
          >
            <Plus className="w-3.5 h-3.5" />
            Ajukan Permohonan Surat
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#065F46]" />
              Rekap Nilai Akademik
            </h3>
            {studentGrades.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada nilai dipublikasikan.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {studentGrades.map((g) => (
                  <div key={g.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">{g.subjectName}</p>
                      <p className="text-xs text-slate-500">
                        {g.assessmentType} · KKM {g.kkm}
                      </p>
                    </div>
                    <span className="text-base font-bold font-mono tabular-nums text-[#064E3B]">
                      {g.score}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#065F46]" />
              Jadwal Pelajaran & Presensi Terakhir
            </h3>
            <div className="divide-y divide-slate-100 mb-4">
              {studentSchedules.map((sc) => (
                <div key={sc.id} className="py-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">{sc.subjectName}</span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {sc.dayOfWeek} · {sc.timeSlot}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-slate-200">
              <p className="text-xs font-semibold text-slate-700 mb-2">Presensi Terbaru</p>
              {studentAttendance.map((att) => (
                <div key={att.id} className="flex items-center justify-between text-xs py-1">
                  <span className="font-mono tabular-nums text-slate-600">{att.date}</span>
                  <span className="font-semibold text-emerald-700">{att.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#B48A28]" />
              Catatan Prestasi
            </h3>
            {studentAchievements.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada prestasi tercatat.</p>
            ) : (
              studentAchievements.map((p) => (
                <div key={p.id} className="p-3 border border-slate-200 rounded-lg text-sm">
                  <p className="font-semibold text-slate-900">{p.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {p.date} · {p.category} · +{p.points} Poin
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Riwayat Permohonan Layanan TU
            </h3>
            {myRequests.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada permohonan surat.</p>
            ) : (
              <div className="space-y-2.5">
                {myRequests.map((r) => (
                  <div key={r.id} className="p-3 border border-slate-200 rounded-lg text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{r.requestType}</span>
                      <span className="font-semibold text-[#065F46]">{r.status}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{r.purpose}</p>
                    {r.processedLetterNo && (
                      <p className="font-mono text-slate-800 mt-1">
                        No. Surat: {r.processedLetterNo}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Portal Alumni
  const alumniCols: TableColumn<AlumniRecord>[] = [
    { key: 'fullName', label: 'Nama Alumni' },
    { key: 'graduationYear', label: 'Angkatan' },
    { key: 'occupation', label: 'Pekerjaan / Studi Lanjut' },
    { key: 'institution', label: 'Instansi / Kampus' },
    { key: 'city', label: 'Domisili' },
    {
      key: 'approvalStatus',
      label: 'Verifikasi',
      render: (r) => (
        <span
          className={`text-xs font-semibold ${
            r.approvalStatus === 'approved' ? 'text-emerald-700' : 'text-amber-700'
          }`}
        >
          {r.approvalStatus === 'approved' ? 'Terverifikasi' : 'Menunggu Persetujuan'}
        </span>
      ),
    },
  ];

  const canApproveAlumni =
    currentUser.role === 'super_admin' ||
    currentUser.role === 'koordinator_humas' ||
    currentUser.role === 'kepala_sekolah';

  const visibleAlumni = canApproveAlumni
    ? data.alumni
    : data.alumni.filter(
        (a) => a.approvalStatus === 'approved' || a.userId === currentUser.uid
      );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#064E3B] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Portal & Direktori Ikatan Alumni SMA Ma’arif NU 1 Ajibarang
            </h2>
            <p className="text-xs text-slate-500">
              Pembaruan profil karier dan studi alumni diverifikasi oleh Koordinator Humas sebelum tampil di direktori.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormErrors([]);
            setAlumniForm({
              fullName: currentUser.displayName,
              graduationYear: '2024',
            });
            setAlumniModal(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
        >
          <Plus className="w-3.5 h-3.5" />
          Perbarui / Daftarkan Profil Alumni
        </button>
      </div>

      <DataTable
        data={visibleAlumni}
        columns={alumniCols}
        searchKeys={['fullName', 'graduationYear', 'occupation', 'institution', 'city']}
        searchPlaceholder="Cari nama alumni, angkatan, atau kampus..."
        exportFileName="simarantu-direktori-alumni"
        renderRowActions={
          canApproveAlumni
            ? (a) =>
                a.approvalStatus !== 'approved' ? (
                  <button
                    type="button"
                    onClick={() =>
                      saveRecord(
                        'alumni',
                        { ...a, approvalStatus: 'approved' },
                        false,
                        'Portal Alumni',
                        'Setujui Profil Alumni',
                        `${a.fullName} (Angkatan ${a.graduationYear})`
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200 rounded-md hover:bg-emerald-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Setujui
                  </button>
                ) : null
            : undefined
        }
      />

      {alumniModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const errs = validateRequiredFields(alumniForm, {
                fullName: 'Nama Lengkap',
                graduationYear: 'Tahun Lulus',
                occupation: 'Pekerjaan / Program Studi',
                institution: 'Instansi / Kampus',
              });
              if (errs.length > 0) {
                setFormErrors(errs);
                return;
              }
              await saveRecord(
                'alumni',
                {
                  id: `alm-${Date.now()}`,
                  fullName: String(alumniForm.fullName),
                  graduationYear: String(alumniForm.graduationYear),
                  occupation: String(alumniForm.occupation),
                  institution: String(alumniForm.institution),
                  city: String(alumniForm.city || 'Ajibarang'),
                  approvalStatus: canApproveAlumni ? 'approved' : 'pending',
                  userId: currentUser.uid,
                } as AlumniRecord,
                true,
                'Portal Alumni',
                'Ajukan Pembaruan Alumni',
                `${alumniForm.fullName} (${alumniForm.graduationYear})`
              );
              setAlumniModal(false);
            }}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Pembaruan Profil Alumni</h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formErrors.map((er) => <p key={er}>{er}</p>)}
              </div>
            )}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input type="text" value={alumniForm.fullName || ''} onChange={(e) => setAlumniForm({ ...alumniForm, fullName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun Lulus</label>
                <input type="text" value={alumniForm.graduationYear || ''} onChange={(e) => setAlumniForm({ ...alumniForm, graduationYear: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Pekerjaan / Studi Lanjut</label>
              <input type="text" value={alumniForm.occupation || ''} onChange={(e) => setAlumniForm({ ...alumniForm, occupation: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Instansi / Perguruan Tinggi</label>
              <input type="text" value={alumniForm.institution || ''} onChange={(e) => setAlumniForm({ ...alumniForm, institution: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kota Domisili</label>
              <input type="text" value={alumniForm.city || ''} onChange={(e) => setAlumniForm({ ...alumniForm, city: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setAlumniModal(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg">Simpan</button>
            </div>
          </form>
        </div>
      )}

      {requestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const errs = validateRequiredFields(reqForm, {
                purpose: 'Keperluan Pengajuan',
              });
              if (errs.length > 0) {
                setFormErrors(errs);
                return;
              }
              await saveRecord(
                'serviceRequests',
                {
                  id: `srv-${Date.now()}`,
                  requestType:
                    (reqForm.requestType as ServiceRequestRecord['requestType']) ||
                    'Surat Aktif Sekolah',
                  requesterUid: currentUser.uid,
                  requesterName: currentUser.displayName,
                  requesterRole: currentUser.role,
                  purpose: String(reqForm.purpose),
                  status: 'Diajukan',
                } as ServiceRequestRecord,
                true,
                'Layanan TU',
                'Ajukan Permohonan Surat',
                `${reqForm.requestType} oleh ${currentUser.displayName}`
              );
              setRequestModal(false);
            }}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">
              Ajukan Permohonan Layanan Administrasi TU
            </h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formErrors.map((er) => <p key={er}>{er}</p>)}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jenis Layanan
              </label>
              <select
                value={reqForm.requestType || 'Surat Aktif Sekolah'}
                onChange={(e) =>
                  setReqForm({
                    ...reqForm,
                    requestType: e.target.value as ServiceRequestRecord['requestType'],
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Surat Aktif Sekolah">Surat Aktif Sekolah</option>
                <option value="Surat Keterangan">Surat Keterangan</option>
                <option value="Surat Pindah">Surat Pindah</option>
                <option value="Legalisir Ijazah/Rapor">Legalisir Ijazah / Rapor</option>
                <option value="Layanan Kepegawaian">Layanan Kepegawaian</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Keterangan / Keperluan
              </label>
              <textarea
                rows={3}
                placeholder="Tuliskan keperluan surat secara jelas..."
                value={reqForm.purpose || ''}
                onChange={(e) => setReqForm({ ...reqForm, purpose: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setRequestModal(false)}
                className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg"
              >
                Kirim Permohonan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

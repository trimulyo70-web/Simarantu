export type UserRole =
  | 'super_admin'
  | 'kepala_sekolah'
  | 'wakasek_kurikulum'
  | 'wakasek_kesiswaan'
  | 'koordinator_sarpras'
  | 'koordinator_humas'
  | 'kepala_tu'
  | 'operator_bidang'
  | 'guru'
  | 'siswa'
  | 'orang_tua'
  | 'alumni';

export type AccountStatus = 'pending' | 'active' | 'suspended';

export type ModuleId =
  | 'dashboard'
  | 'master_data'
  | 'kurikulum'
  | 'kesiswaan'
  | 'sarpras'
  | 'humas'
  | 'tata_usaha'
  | 'portal_guru'
  | 'portal_siswa'
  | 'portal_ortu'
  | 'portal_alumni'
  | 'pengaturan';

export interface UserAccount {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  requestedRole?: string;
  status: AccountStatus;
  linkedEntityId?: string;
  nipNisn?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SchoolProfile {
  id: string;
  name: string;
  npsn: string;
  nss: string;
  accreditation: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  headmasterName: string;
  headmasterNip: string;
  letterPrefix: string;
  letterCode: string;
  activeAcademicYear: string;
  activeSemester: 'Ganjil' | 'Genap';
}

export interface AcademicYear {
  id: string;
  code: string;
  name: string;
  semester: 'Ganjil' | 'Genap';
  isActive: boolean;
  startDate: string;
  endDate: string;
}

export interface StudentRecord {
  id: string;
  nis: string;
  nisn: string;
  fullName: string;
  gender: 'L' | 'P';
  classId: string;
  className: string;
  guardianUid?: string;
  guardianName: string;
  guardianPhone: string;
  status: 'Aktif' | 'Mutasi' | 'Lulus' | 'Nonaktif';
  entryYear: string;
  studentUid?: string;
  isDeleted: boolean;
}

export interface TeacherStaffRecord {
  id: string;
  nip: string;
  fullName: string;
  staffType: 'Guru' | 'Tenaga Kependidikan';
  specialty: string;
  employmentStatus: 'GTY' | 'GTT' | 'PTY' | 'PTT' | 'PNS/DPK';
  email: string;
  phone: string;
  status: 'Aktif' | 'Cuti' | 'Nonaktif';
  userId?: string;
}

export interface SchoolClassRecord {
  id: string;
  name: string;
  gradeLevel: 'X' | 'XI' | 'XII';
  major: string;
  academicYear: string;
  homeroomTeacherName: string;
  capacity: number;
  studentCount: number;
}

export interface SubjectRecord {
  id: string;
  code: string;
  name: string;
  group: string;
  gradeLevel: string;
  weeklyHours: number;
  teacherName: string;
  curriculumType: string;
}

export interface ScheduleRecord {
  id: string;
  academicYear: string;
  className: string;
  subjectName: string;
  teacherName: string;
  teacherUid?: string;
  dayOfWeek: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';
  timeSlot: string;
  roomName: string;
}

export interface TeachingJournalRecord {
  id: string;
  academicYear: string;
  date: string;
  teacherName: string;
  teacherUid: string;
  className: string;
  subjectName: string;
  topic: string;
  teacherAttendance: 'Hadir' | 'Izin' | 'Tugas Dinas';
  presentStudents: number;
  notes?: string;
}

export interface AssessmentRecord {
  id: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  studentId: string;
  studentName: string;
  className: string;
  subjectName: string;
  assessmentType: 'Formatif' | 'STS/UTS' | 'SAS/UAS' | 'Praktik';
  score: number;
  kkm: number;
  teacherUid: string;
  guardianUid?: string;
  studentUid?: string;
}

export interface StudentAttendanceRecord {
  id: string;
  academicYear: string;
  date: string;
  studentId: string;
  studentName: string;
  className: string;
  status: 'Hadir' | 'Sakit' | 'Izin' | 'Alpa';
  notes?: string;
  recordedByUid: string;
  guardianUid?: string;
  studentUid?: string;
}

export interface KesiswaanRecord {
  id: string;
  recordType: 'Pelanggaran' | 'Prestasi' | 'Ekstrakurikuler' | 'Mutasi';
  academicYear: string;
  studentId?: string;
  studentName: string;
  className: string;
  title: string;
  category: string;
  points: number;
  date: string;
  description: string;
  status: string;
  recordedByUid: string;
}

export interface StudentGuidanceRecord {
  id: string;
  academicYear: string;
  studentId?: string;
  studentName: string;
  className: string;
  counselorUid: string;
  counselorName: string;
  sessionDate: string;
  topicCategory: 'Akademik' | 'Pribadi' | 'Sosial' | 'Karier';
  summary: string;
  followUp: string;
  confidentialityLevel: 'Terbatas' | 'Sangat Rahasia';
}

export interface SchoolAssetRecord {
  id: string;
  code: string;
  name: string;
  category: string;
  roomName: string;
  quantity: number;
  condition: 'Baik' | 'Rusak Ringan' | 'Rusak Berat';
  acquisitionYear: string;
  status: 'Tersedia' | 'Dipinjam' | 'Dalam Pemeliharaan';
}

export interface AssetActivityRecord {
  id: string;
  activityType: 'Pengadaan' | 'Peminjaman' | 'Pemeliharaan' | 'Laporan Kerusakan';
  assetId?: string;
  assetName: string;
  actorName: string;
  quantity: number;
  date: string;
  status: 'Diajukan' | 'Disetujui' | 'Selesai' | 'Dipinjam' | 'Dikembalikan';
  notes: string;
  createdByUid: string;
}

export interface HumasContentRecord {
  id: string;
  contentType: 'Berita' | 'Pengumuman' | 'Galeri' | 'Prestasi Sekolah' | 'Mitra';
  title: string;
  summary: string;
  body: string;
  category: string;
  eventDate: string;
  imageUrl?: string;
  approvalStatus: 'draft' | 'review' | 'published';
  authorUid: string;
}

export interface LetterRecord {
  id: string;
  direction: 'Masuk' | 'Keluar' | 'Arsip';
  letterNumber: string;
  subject: string;
  partyName: string;
  letterDate: string;
  category: string;
  dispositionTo?: string;
  dispositionNote?: string;
  status: 'Diterima' | 'Didisposisi' | 'Selesai' | 'Terkirim' | 'Diarsipkan';
  createdByUid: string;
}

export interface ServiceRequestRecord {
  id: string;
  requestType:
    | 'Surat Aktif Sekolah'
    | 'Surat Keterangan'
    | 'Surat Pindah'
    | 'Legalisir Ijazah/Rapor'
    | 'Layanan Kepegawaian';
  requesterUid: string;
  requesterName: string;
  requesterRole: string;
  purpose: string;
  status: 'Diajukan' | 'Diproses' | 'Selesai' | 'Ditolak';
  processedLetterNo?: string;
  adminNote?: string;
}

export interface AlumniRecord {
  id: string;
  fullName: string;
  graduationYear: string;
  occupation: string;
  institution: string;
  city: string;
  approvalStatus: 'pending' | 'approved';
  userId: string;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorName: string;
  actorRole: string;
  module: string;
  action: string;
  targetSummary: string;
  timestampText?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  module: ModuleId;
  timeLabel: string;
  unread: boolean;
}

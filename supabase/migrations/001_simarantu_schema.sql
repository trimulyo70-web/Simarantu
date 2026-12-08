-- SIMARANTU: Skema Database PostgreSQL Relasional Terintegrasi
-- SMA Ma'arif NU 1 Ajibarang
-- Target: Supabase PostgreSQL / PostgreSQL 15+

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profil Sekolah & Pengaturan
CREATE TABLE school_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(160) NOT NULL,
  npsn VARCHAR(32) NOT NULL UNIQUE,
  nss VARCHAR(40),
  accreditation VARCHAR(20),
  address TEXT,
  phone VARCHAR(40),
  email VARCHAR(120),
  website VARCHAR(160),
  headmaster_name VARCHAR(120),
  headmaster_nip VARCHAR(40),
  letter_prefix VARCHAR(40) NOT NULL DEFAULT '421.3',
  letter_code VARCHAR(40) NOT NULL DEFAULT 'SMA-MA',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE app_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key VARCHAR(80) NOT NULL UNIQUE,
  setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tahun Pelajaran & Semester
CREATE TABLE academic_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(80) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE semesters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  name VARCHAR(20) NOT NULL CHECK (name IN ('Ganjil', 'Genap')),
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (academic_year_id, name)
);

-- 3. Pengguna, Role, Permission & RBAC
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(40) NOT NULL UNIQUE,
  label VARCHAR(80) NOT NULL,
  description TEXT
);

CREATE TABLE permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(80) NOT NULL UNIQUE,
  module VARCHAR(60) NOT NULL,
  description TEXT
);

CREATE TABLE role_permissions (
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE users (
  id UUID PRIMARY KEY, -- Terhubung dengan auth.users.id
  email VARCHAR(200) NOT NULL UNIQUE,
  display_name VARCHAR(120) NOT NULL,
  photo_url TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended')),
  requested_role VARCHAR(40),
  nip_nisn VARCHAR(40),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  assigned_by UUID REFERENCES users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

-- 4. Master Data: Guru, Staff, Kelas, Orang Tua, Siswa, Alumni
CREATE TABLE teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  nip VARCHAR(40) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  specialty VARCHAR(120) NOT NULL,
  employment_status VARCHAR(20) NOT NULL CHECK (employment_status IN ('GTY', 'GTT', 'PNS/DPK')),
  email VARCHAR(160),
  phone VARCHAR(30),
  status VARCHAR(20) NOT NULL DEFAULT 'Aktif',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  nip VARCHAR(40) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  unit VARCHAR(80) NOT NULL,
  employment_status VARCHAR(20) NOT NULL CHECK (employment_status IN ('PTY', 'PTT', 'PNS/DPK')),
  email VARCHAR(160),
  phone VARCHAR(30),
  status VARCHAR(20) NOT NULL DEFAULT 'Aktif',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT,
  name VARCHAR(40) NOT NULL,
  grade_level VARCHAR(10) NOT NULL CHECK (grade_level IN ('X', 'XI', 'XII')),
  major VARCHAR(40) NOT NULL,
  homeroom_teacher_id UUID REFERENCES teachers(id) ON DELETE SET NULL,
  capacity INT NOT NULL DEFAULT 36,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (academic_year_id, name)
);

CREATE TABLE parents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30),
  occupation VARCHAR(80),
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  parent_id UUID REFERENCES parents(id) ON DELETE SET NULL,
  current_class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  nis VARCHAR(30) NOT NULL UNIQUE,
  nisn VARCHAR(30) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  gender CHAR(1) NOT NULL CHECK (gender IN ('L', 'P')),
  entry_year VARCHAR(10),
  status VARCHAR(20) NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Mutasi', 'Lulus', 'Nonaktif')),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE student_class_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, academic_year_id)
);

CREATE TABLE alumni (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  student_id UUID REFERENCES students(id) ON DELETE SET NULL,
  full_name VARCHAR(120) NOT NULL,
  graduation_year VARCHAR(10) NOT NULL,
  occupation VARCHAR(120),
  institution VARCHAR(160),
  city VARCHAR(80),
  approval_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Kurikulum: Mata Pelajaran, Jadwal, RPP, Jurnal, Asesmen & Nilai
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(24) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  subject_group VARCHAR(60) NOT NULL,
  weekly_hours INT NOT NULL DEFAULT 2,
  curriculum_type VARCHAR(60) NOT NULL DEFAULT 'Kurikulum Merdeka',
  coordinator_teacher_id UUID REFERENCES teachers(id) ON DELETE SET NULL
);

CREATE TABLE schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
  day_of_week VARCHAR(15) NOT NULL CHECK (day_of_week IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')),
  time_slot VARCHAR(30) NOT NULL,
  room_name VARCHAR(60) NOT NULL
);

CREATE TABLE learning_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  file_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE teaching_journals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id UUID REFERENCES schedules(id) ON DELETE SET NULL,
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE RESTRICT,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  teaching_date DATE NOT NULL,
  topic VARCHAR(240) NOT NULL,
  present_students INT NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE teacher_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('Hadir', 'Izin', 'Sakit', 'Tugas Dinas')),
  notes TEXT,
  UNIQUE (teacher_id, attendance_date)
);

CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  semester_id UUID NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE RESTRICT,
  assessment_type VARCHAR(30) NOT NULL CHECK (assessment_type IN ('Formatif', 'STS/UTS', 'SAS/UAS', 'Praktik')),
  kkm NUMERIC(5,2) NOT NULL DEFAULT 75,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  score NUMERIC(5,2) NOT NULL CHECK (score >= 0 AND score <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (assessment_id, student_id)
);

-- 6. Kesiswaan & Bimbingan Konseling (Rahasia)
CREATE TABLE student_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  status VARCHAR(15) NOT NULL CHECK (status IN ('Hadir', 'Sakit', 'Izin', 'Alpa')),
  notes TEXT,
  recorded_by UUID REFERENCES users(id),
  UNIQUE (student_id, attendance_date)
);

CREATE TABLE violations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  title VARCHAR(160) NOT NULL,
  points INT NOT NULL DEFAULT 0,
  incident_date DATE NOT NULL,
  resolution_status VARCHAR(40) NOT NULL,
  recorded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  level_category VARCHAR(60) NOT NULL,
  points INT NOT NULL DEFAULT 0,
  achieved_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE extracurriculars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  coach_teacher_id UUID REFERENCES teachers(id) ON DELETE SET NULL,
  schedule_note VARCHAR(120)
);

CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  event_date DATE NOT NULL,
  organizer_unit VARCHAR(80),
  description TEXT
);

CREATE TABLE student_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  transfer_type VARCHAR(20) NOT NULL CHECK (transfer_type IN ('Masuk', 'Keluar', 'Lulus')),
  destination_school VARCHAR(160),
  effective_date DATE NOT NULL,
  reason TEXT
);

CREATE TABLE student_guidance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  counselor_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  topic_category VARCHAR(30) NOT NULL CHECK (topic_category IN ('Akademik', 'Pribadi', 'Sosial', 'Karier')),
  summary TEXT NOT NULL,
  follow_up TEXT,
  confidentiality_level VARCHAR(30) NOT NULL CHECK (confidentiality_level IN ('Terbatas', 'Sangat Rahasia')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Sarana & Prasarana
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  building VARCHAR(80)
);

CREATE TABLE asset_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  category_id UUID NOT NULL REFERENCES asset_categories(id) ON DELETE RESTRICT,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
  quantity INT NOT NULL DEFAULT 1,
  condition VARCHAR(30) NOT NULL CHECK (condition IN ('Baik', 'Rusak Ringan', 'Rusak Berat')),
  acquisition_year VARCHAR(10),
  status VARCHAR(30) NOT NULL DEFAULT 'Tersedia',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE procurement (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_name VARCHAR(160) NOT NULL,
  category_id UUID REFERENCES asset_categories(id),
  quantity INT NOT NULL DEFAULT 1,
  vendor_name VARCHAR(120),
  requested_date DATE NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Diajukan',
  created_by UUID REFERENCES users(id)
);

CREATE TABLE loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE RESTRICT,
  borrower_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  quantity INT NOT NULL DEFAULT 1,
  loan_date DATE NOT NULL,
  due_date DATE,
  return_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Dipinjam'
);

CREATE TABLE maintenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  reported_by UUID REFERENCES users(id),
  issue_description TEXT NOT NULL,
  reported_date DATE NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Diajukan'
);

-- 8. Kehumasan
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(180) NOT NULL,
  summary TEXT NOT NULL,
  publish_date DATE NOT NULL,
  approval_status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (approval_status IN ('draft', 'review', 'published')),
  author_id UUID REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(200) UNIQUE,
  summary TEXT NOT NULL,
  body TEXT NOT NULL,
  event_date DATE NOT NULL,
  approval_status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (approval_status IN ('draft', 'review', 'published')),
  author_id UUID REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(160) NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type VARCHAR(60) NOT NULL,
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(160) NOT NULL,
  sector VARCHAR(80),
  contact_person VARCHAR(120)
);

CREATE TABLE partnerships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Aktif'
);

-- 9. Tata Usaha & Layanan Administrasi
CREATE TABLE letter_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  body_template TEXT NOT NULL
);

CREATE TABLE incoming_letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  letter_number VARCHAR(80) NOT NULL,
  sender VARCHAR(160) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  letter_date DATE NOT NULL,
  received_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Diterima',
  created_by UUID REFERENCES users(id)
);

CREATE TABLE outgoing_letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  letter_number VARCHAR(80) NOT NULL UNIQUE,
  recipient VARCHAR(160) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  letter_date DATE NOT NULL,
  template_id UUID REFERENCES letter_templates(id),
  status VARCHAR(30) NOT NULL DEFAULT 'Terkirim',
  created_by UUID REFERENCES users(id)
);

CREATE TABLE dispositions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incoming_letter_id UUID NOT NULL REFERENCES incoming_letters(id) ON DELETE CASCADE,
  assigned_to VARCHAR(120) NOT NULL,
  instruction TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE archives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  archive_code VARCHAR(60) NOT NULL UNIQUE,
  title VARCHAR(180) NOT NULL,
  unit VARCHAR(80) NOT NULL,
  storage_path TEXT,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE service_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  request_type VARCHAR(80) NOT NULL,
  purpose TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Diajukan' CHECK (status IN ('Diajukan', 'Diproses', 'Selesai', 'Ditolak')),
  processed_letter_id UUID REFERENCES outgoing_letters(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE service_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_request_id UUID NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES users(id),
  status_after VARCHAR(20) NOT NULL,
  note TEXT,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Notifikasi & Audit Log
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(160) NOT NULL,
  body TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_uid UUID,
  actor_role VARCHAR(40),
  module VARCHAR(60) NOT NULL,
  action VARCHAR(80) NOT NULL,
  target_summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes untuk performa pencarian & filter
CREATE INDEX idx_students_fullname ON students (full_name);
CREATE INDEX idx_students_class ON students (current_class_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_schedules_class ON schedules (academic_year_id, class_id);
CREATE INDEX idx_student_attendance_date ON student_attendance (attendance_date, student_id);
CREATE INDEX idx_letters_number ON outgoing_letters (letter_number);
CREATE INDEX idx_service_requests_user ON service_requests (requester_user_id, status);
CREATE INDEX idx_audit_logs_created ON audit_logs (created_at DESC);

-- Trigger otomatis pembaruan updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_students_updated BEFORE UPDATE ON students FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_teachers_updated BEFORE UPDATE ON teachers FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_service_requests_updated BEFORE UPDATE ON service_requests FOR EACH ROW EXECUTE FUNCTION set_updated_at();

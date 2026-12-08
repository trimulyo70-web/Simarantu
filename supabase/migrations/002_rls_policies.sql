-- SIMARANTU: Kebijakan Row Level Security (RLS) PostgreSQL / Supabase
-- Memastikan hak akses divalidasi di tingkat database, bukan hanya UI.

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_guidance ENABLE ROW LEVEL SECURITY;
ALTER TABLE incoming_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE outgoing_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper fungsi cek status aktif dan role dari tabel users + user_roles
CREATE OR REPLACE FUNCTION public.has_active_role(allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    JOIN user_roles ur ON ur.user_id = u.id
    JOIN roles r ON r.id = ur.role_id
    WHERE u.id = auth.uid()
      AND u.status = 'active'
      AND r.code = ANY(allowed_roles)
  );
$$;

-- 1. Tabel users: hanya pemilik (read) atau Super Admin/Kepala Sekolah
CREATE POLICY users_select_self_or_admin ON users
  FOR SELECT USING (
    id = auth.uid() OR public.has_active_role(ARRAY['super_admin', 'kepala_sekolah', 'kepala_tu'])
  );

-- Pengguna tidak boleh mengubah role atau status akunnya sendiri
CREATE POLICY users_update_self_safe ON users
  FOR UPDATE USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND status = (SELECT status FROM users WHERE id = auth.uid())
  );

CREATE POLICY users_admin_manage ON users
  FOR ALL USING (public.has_active_role(ARRAY['super_admin']));

-- 2. Tabel user_roles: hanya Super Admin yang boleh mengubah penetapan role
CREATE POLICY user_roles_read ON user_roles
  FOR SELECT USING (user_id = auth.uid() OR public.has_active_role(ARRAY['super_admin']));

CREATE POLICY user_roles_admin_write ON user_roles
  FOR ALL USING (public.has_active_role(ARRAY['super_admin']));

-- 3. Tabel students: staf internal/guru atau siswa/wali pemilik relasi
CREATE POLICY students_read ON students
  FOR SELECT USING (
    public.has_active_role(ARRAY['super_admin', 'kepala_sekolah', 'wakasek_kurikulum', 'wakasek_kesiswaan', 'kepala_tu', 'operator_bidang', 'guru'])
    OR user_id = auth.uid()
    OR parent_id IN (SELECT id FROM parents WHERE user_id = auth.uid())
  );

CREATE POLICY students_write ON students
  FOR ALL USING (
    public.has_active_role(ARRAY['super_admin', 'kepala_sekolah', 'kepala_tu', 'wakasek_kesiswaan', 'operator_bidang'])
  );

-- 4. Bimbingan & Konseling (student_guidance): SANGAT TERBATAS
CREATE POLICY bk_strict_select ON student_guidance
  FOR SELECT USING (
    public.has_active_role(ARRAY['super_admin', 'kepala_sekolah', 'wakasek_kesiswaan'])
    OR counselor_user_id = auth.uid()
  );

CREATE POLICY bk_strict_write ON student_guidance
  FOR INSERT WITH CHECK (
    counselor_user_id = auth.uid()
    AND public.has_active_role(ARRAY['super_admin', 'kepala_sekolah', 'wakasek_kesiswaan', 'guru'])
  );

-- 5. Kehumasan: publik hanya bisa baca yang status 'published'
CREATE POLICY news_public_published ON news
  FOR SELECT USING (
    approval_status = 'published'
    OR public.has_active_role(ARRAY['super_admin', 'kepala_sekolah', 'koordinator_humas', 'operator_bidang'])
  );

CREATE POLICY announcements_public_published ON announcements
  FOR SELECT USING (
    approval_status = 'published'
    OR public.has_active_role(ARRAY['super_admin', 'kepala_sekolah', 'koordinator_humas', 'operator_bidang'])
  );

-- 6. Tata Usaha (Surat Masuk/Keluar)
CREATE POLICY letters_tu_only ON incoming_letters
  FOR ALL USING (public.has_active_role(ARRAY['super_admin', 'kepala_sekolah', 'kepala_tu', 'operator_bidang']));

CREATE POLICY outgoing_tu_only ON outgoing_letters
  FOR ALL USING (public.has_active_role(ARRAY['super_admin', 'kepala_sekolah', 'kepala_tu', 'operator_bidang']));

-- 7. Layanan Permohonan Surat
CREATE POLICY service_requests_read ON service_requests
  FOR SELECT USING (
    requester_user_id = auth.uid()
    OR public.has_active_role(ARRAY['super_admin', 'kepala_sekolah', 'kepala_tu', 'operator_bidang'])
  );

CREATE POLICY service_requests_insert_self ON service_requests
  FOR INSERT WITH CHECK (
    requester_user_id = auth.uid() AND status = 'Diajukan'
  );

-- 8. Audit Logs: hanya baca oleh Super Admin & Kepala Sekolah, tidak boleh dihapus/diubah
CREATE POLICY audit_logs_read ON audit_logs
  FOR SELECT USING (public.has_active_role(ARRAY['super_admin', 'kepala_sekolah']));

CREATE POLICY audit_logs_insert ON audit_logs
  FOR INSERT WITH CHECK (actor_uid = auth.uid());

import type { ModuleId, UserRole } from '../types/simarantu';

export const ALL_ROLES: UserRole[] = [
  'super_admin',
  'kepala_sekolah',
  'wakasek_kurikulum',
  'wakasek_kesiswaan',
  'koordinator_sarpras',
  'koordinator_humas',
  'kepala_tu',
  'operator_bidang',
  'guru',
  'siswa',
  'orang_tua',
  'alumni',
];

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  kepala_sekolah: 'Kepala Sekolah',
  wakasek_kurikulum: 'Wakasek Kurikulum',
  wakasek_kesiswaan: 'Wakasek Kesiswaan',
  koordinator_sarpras: 'Koordinator Sarpras',
  koordinator_humas: 'Koordinator Humas',
  kepala_tu: 'Kepala Tata Usaha',
  operator_bidang: 'Operator Bidang',
  guru: 'Guru',
  siswa: 'Siswa',
  orang_tua: 'Orang Tua',
  alumni: 'Alumni',
};

export interface ModuleDefinition {
  id: ModuleId;
  label: string;
  shortLabel: string;
  group: 'Utama' | 'Manajemen Sekolah' | 'Portal Pengguna' | 'Sistem';
  allowedRoles: UserRole[];
  writeRoles: UserRole[];
}

export const MODULE_DEFINITIONS: ModuleDefinition[] = [
  {
    id: 'dashboard',
    label: 'Dashboard Utama',
    shortLabel: 'Dashboard',
    group: 'Utama',
    allowedRoles: ALL_ROLES,
    writeRoles: ALL_ROLES,
  },
  {
    id: 'master_data',
    label: 'Master Data',
    shortLabel: 'Master Data',
    group: 'Manajemen Sekolah',
    allowedRoles: [
      'super_admin',
      'kepala_sekolah',
      'wakasek_kurikulum',
      'wakasek_kesiswaan',
      'kepala_tu',
      'operator_bidang',
    ],
    writeRoles: [
      'super_admin',
      'kepala_sekolah',
      'wakasek_kurikulum',
      'wakasek_kesiswaan',
      'kepala_tu',
      'operator_bidang',
    ],
  },
  {
    id: 'kurikulum',
    label: 'Bidang Kurikulum',
    shortLabel: 'Kurikulum',
    group: 'Manajemen Sekolah',
    allowedRoles: ['super_admin', 'kepala_sekolah', 'wakasek_kurikulum', 'operator_bidang', 'guru'],
    writeRoles: ['super_admin', 'kepala_sekolah', 'wakasek_kurikulum', 'operator_bidang'],
  },
  {
    id: 'kesiswaan',
    label: 'Bidang Kesiswaan',
    shortLabel: 'Kesiswaan',
    group: 'Manajemen Sekolah',
    allowedRoles: ['super_admin', 'kepala_sekolah', 'wakasek_kesiswaan', 'operator_bidang', 'guru'],
    writeRoles: ['super_admin', 'kepala_sekolah', 'wakasek_kesiswaan', 'operator_bidang'],
  },
  {
    id: 'sarpras',
    label: 'Sarana & Prasarana',
    shortLabel: 'Sarpras',
    group: 'Manajemen Sekolah',
    allowedRoles: [
      'super_admin',
      'kepala_sekolah',
      'koordinator_sarpras',
      'kepala_tu',
      'operator_bidang',
      'guru',
    ],
    writeRoles: ['super_admin', 'kepala_sekolah', 'koordinator_sarpras', 'kepala_tu', 'operator_bidang'],
  },
  {
    id: 'humas',
    label: 'Bidang Kehumasan',
    shortLabel: 'Kehumasan',
    group: 'Manajemen Sekolah',
    allowedRoles: ['super_admin', 'kepala_sekolah', 'koordinator_humas', 'operator_bidang', 'guru'],
    writeRoles: ['super_admin', 'kepala_sekolah', 'koordinator_humas', 'operator_bidang'],
  },
  {
    id: 'tata_usaha',
    label: 'Bidang Tata Usaha',
    shortLabel: 'Tata Usaha',
    group: 'Manajemen Sekolah',
    allowedRoles: ['super_admin', 'kepala_sekolah', 'kepala_tu', 'operator_bidang'],
    writeRoles: ['super_admin', 'kepala_sekolah', 'kepala_tu', 'operator_bidang'],
  },
  {
    id: 'portal_guru',
    label: 'Portal Guru',
    shortLabel: 'Portal Guru',
    group: 'Portal Pengguna',
    allowedRoles: ['super_admin', 'kepala_sekolah', 'wakasek_kurikulum', 'guru'],
    writeRoles: ['super_admin', 'guru', 'wakasek_kurikulum'],
  },
  {
    id: 'portal_siswa',
    label: 'Portal Siswa',
    shortLabel: 'Portal Siswa',
    group: 'Portal Pengguna',
    allowedRoles: ['super_admin', 'kepala_sekolah', 'wakasek_kesiswaan', 'siswa'],
    writeRoles: ['super_admin', 'siswa'],
  },
  {
    id: 'portal_ortu',
    label: 'Portal Orang Tua',
    shortLabel: 'Portal Wali',
    group: 'Portal Pengguna',
    allowedRoles: ['super_admin', 'kepala_sekolah', 'wakasek_kesiswaan', 'orang_tua'],
    writeRoles: ['super_admin', 'orang_tua'],
  },
  {
    id: 'portal_alumni',
    label: 'Portal Alumni',
    shortLabel: 'Portal Alumni',
    group: 'Portal Pengguna',
    allowedRoles: ['super_admin', 'kepala_sekolah', 'koordinator_humas', 'alumni'],
    writeRoles: ['super_admin', 'koordinator_humas', 'alumni'],
  },
  {
    id: 'pengaturan',
    label: 'Laporan & Pengaturan',
    shortLabel: 'Laporan & Sistem',
    group: 'Sistem',
    allowedRoles: [
      'super_admin',
      'kepala_sekolah',
      'wakasek_kurikulum',
      'wakasek_kesiswaan',
      'koordinator_sarpras',
      'koordinator_humas',
      'kepala_tu',
    ],
    writeRoles: ['super_admin'],
  },
];

export function canAccessModule(role: UserRole, moduleId: ModuleId): boolean {
  const def = MODULE_DEFINITIONS.find((m) => m.id === moduleId);
  if (!def) return false;
  return def.allowedRoles.includes(role);
}

export function canManageModule(role: UserRole, moduleId: ModuleId): boolean {
  const def = MODULE_DEFINITIONS.find((m) => m.id === moduleId);
  if (!def) return false;
  return def.writeRoles.includes(role);
}

export function canAccessBK(role: UserRole): boolean {
  return role === 'super_admin' || role === 'kepala_sekolah' || role === 'wakasek_kesiswaan';
}

export function canApproveHumas(role: UserRole): boolean {
  return role === 'super_admin' || role === 'kepala_sekolah' || role === 'koordinator_humas';
}

export function canChangeUserRole(
  actorRole: UserRole,
  actorUid: string,
  targetUid: string
): boolean {
  if (actorRole !== 'super_admin') return false;
  if (actorUid === targetUid) return false;
  return true;
}

export function getDefaultModuleForRole(role: UserRole): ModuleId {
  if (role === 'siswa') return 'portal_siswa';
  if (role === 'orang_tua') return 'portal_ortu';
  if (role === 'alumni') return 'portal_alumni';
  return 'dashboard';
}

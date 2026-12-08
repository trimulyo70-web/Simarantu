import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAccessBK,
  canAccessModule,
  canApproveHumas,
  canChangeUserRole,
  canManageModule,
  getDefaultModuleForRole,
} from './rbac';
import {
  filterSortPaginate,
  generateLetterNumber,
  parseCsvText,
  toCsvString,
  validateRequiredFields,
} from './formatters';

test('RBAC isolates confidential BK records strictly to authorized roles', () => {
  assert.equal(canAccessBK('super_admin'), true);
  assert.equal(canAccessBK('kepala_sekolah'), true);
  assert.equal(canAccessBK('wakasek_kesiswaan'), true);
  assert.equal(canAccessBK('guru'), false);
  assert.equal(canAccessBK('siswa'), false);
  assert.equal(canAccessBK('orang_tua'), false);
  assert.equal(canAccessBK('alumni'), false);
});

test('RBAC prevents users from changing their own role and limits role assignment to super_admin', () => {
  assert.equal(canChangeUserRole('super_admin', 'uid-admin', 'uid-guru'), true);
  assert.equal(canChangeUserRole('super_admin', 'uid-admin', 'uid-admin'), false);
  assert.equal(canChangeUserRole('kepala_tu', 'uid-tu', 'uid-guru'), false);
  assert.equal(canChangeUserRole('guru', 'uid-guru', 'uid-siswa'), false);
});

test('RBAC separates module read vs write permissions by role', () => {
  assert.equal(canAccessModule('guru', 'kurikulum'), true);
  assert.equal(canManageModule('guru', 'kurikulum'), false);
  assert.equal(canManageModule('wakasek_kurikulum', 'kurikulum'), true);
  assert.equal(canAccessModule('siswa', 'tata_usaha'), false);
  assert.equal(canApproveHumas('koordinator_humas'), true);
  assert.equal(canApproveHumas('guru'), false);
  assert.equal(getDefaultModuleForRole('orang_tua'), 'portal_ortu');
});

test('generateLetterNumber formats official Indonesian school letter code with Roman month', () => {
  const num = generateLetterNumber({
    prefix: '421.3',
    schoolCode: 'SMA-MA',
    sequence: 14,
    dateStr: '2026-12-08',
  });
  assert.equal(num, '421.3/014/SMA-MA/XII/2026');
});

test('CSV export and import round-trip handles commas and quotes cleanly', () => {
  const csv = toCsvString(
    ['NIS', 'Nama Lengkap', 'Kelas'],
    [
      ['26001', 'Ahmad, Fauzi', 'X-1'],
      ['26002', 'Siti "Zahra" Aminah', 'XI-IPA-1'],
    ]
  );
  const parsed = parseCsvText(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0]['Nama Lengkap'], 'Ahmad, Fauzi');
  assert.equal(parsed[1]['Nama Lengkap'], 'Siti "Zahra" Aminah');
});

test('filterSortPaginate performs deterministic search, filtering, sorting, and pagination', () => {
  const rows = [
    { id: '1', name: 'Budi', kelas: 'X-1', score: 82 },
    { id: '2', name: 'Ani', kelas: 'X-1', score: 94 },
    { id: '3', name: 'Candra', kelas: 'XI-1', score: 88 },
  ];
  const result = filterSortPaginate(rows, {
    filterKey: 'kelas',
    filterValue: 'X-1',
    sortBy: 'score',
    sortDir: 'desc',
    page: 1,
    pageSize: 1,
  });
  assert.equal(result.totalItems, 2);
  assert.equal(result.totalPages, 2);
  assert.equal(result.items[0].name, 'Ani');
});

test('validateRequiredFields catches empty inputs in Indonesian', () => {
  const errs = validateRequiredFields(
    { nis: '', fullName: '  ' },
    { nis: 'NIS', fullName: 'Nama Lengkap' }
  );
  assert.deepEqual(errs, ['NIS wajib diisi.', 'Nama Lengkap wajib diisi.']);
});

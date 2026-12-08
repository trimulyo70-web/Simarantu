const ROMAN_MONTHS = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
];

export interface LetterNumberParams {
  prefix: string;
  schoolCode: string;
  sequence: number;
  dateStr: string;
}

export function generateLetterNumber(params: LetterNumberParams): string {
  const { prefix, schoolCode, sequence, dateStr } = params;
  const parsed = new Date(dateStr);
  const validDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const monthIdx = validDate.getUTCMonth();
  const romanMonth = ROMAN_MONTHS[monthIdx] ?? 'I';
  const year = validDate.getUTCFullYear();
  const paddedSeq = String(Math.max(1, Math.floor(sequence))).padStart(3, '0');
  const cleanPrefix = prefix.trim() || '421.3';
  const cleanCode = schoolCode.trim() || 'SMA-MA';
  return `${cleanPrefix}/${paddedSeq}/${cleanCode}/${romanMonth}/${year}`;
}

export function toCsvString(headers: string[], rows: Array<Array<string | number | boolean>>): string {
  const escapeCell = (value: string | number | boolean): string => {
    const str = String(value ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const headerLine = headers.map(escapeCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCell).join(','));
  return '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
}

export function parseCsvText(csvText: string): Array<Record<string, string>> {
  const clean = csvText.replace(/^\uFEFF/, '').trim();
  if (!clean) return [];
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const splitRow = (line: string): string[] => {
    const out: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    out.push(current.trim());
    return out;
  };

  const headers = splitRow(lines[0]);
  return lines.slice(1).map((line) => {
    const values = splitRow(line);
    const record: Record<string, string> = {};
    headers.forEach((header, idx) => {
      record[header] = values[idx] ?? '';
    });
    return record;
  });
}

export interface TableQueryOptions<T> {
  query?: string;
  searchKeys?: Array<keyof T>;
  filterKey?: keyof T;
  filterValue?: string;
  sortBy?: keyof T;
  sortDir?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface TableQueryResult<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export function filterSortPaginate<T extends object>(
  data: T[],
  options: TableQueryOptions<T>
): TableQueryResult<T> {
  const {
    query = '',
    searchKeys = [],
    filterKey,
    filterValue = 'ALL',
    sortBy,
    sortDir = 'asc',
    page = 1,
    pageSize = 8,
  } = options;

  const q = query.trim().toLowerCase();

  let filtered = data.filter((row) => {
    const rec = row as Record<string, unknown>;
    if (filterKey && filterValue && filterValue !== 'ALL') {
      if (String(rec[String(filterKey)] ?? '') !== filterValue) return false;
    }
    if (!q) return true;
    const keys =
      searchKeys.length > 0
        ? searchKeys.map((k) => String(k))
        : Object.keys(rec);
    return keys.some((k) => String(rec[k] ?? '').toLowerCase().includes(q));
  });

  if (sortBy) {
    const sortKey = String(sortBy);
    filtered = [...filtered].sort((a, b) => {
      const av = (a as Record<string, unknown>)[sortKey];
      const bv = (b as Record<string, unknown>)[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      const as = String(av ?? '').toLowerCase();
      const bs = String(bv ?? '').toLowerCase();
      const cmp = as.localeCompare(bs, 'id');
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return {
    items,
    totalItems,
    totalPages,
    currentPage: safePage,
  };
}

export function validateRequiredFields(
  values: Record<string, unknown>,
  requiredLabels: Record<string, string>
): string[] {
  const errors: string[] = [];
  for (const [key, label] of Object.entries(requiredLabels)) {
    const val = values[key];
    if (val === undefined || val === null || String(val).trim() === '') {
      errors.push(`${label} wajib diisi.`);
    }
  }
  return errors;
}

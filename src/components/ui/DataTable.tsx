import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Inbox,
  Search,
} from 'lucide-react';
import { filterSortPaginate, toCsvString } from '../../utils/formatters';

export interface TableColumn<T> {
  key: keyof T;
  label: string;
  align?: 'left' | 'right';
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
  exportValue?: (row: T) => string | number;
}

interface DataTableProps<T extends object> {
  data: T[];
  columns: TableColumn<T>[];
  searchKeys: Array<keyof T>;
  searchPlaceholder?: string;
  filterKey?: keyof T;
  filterLabel?: string;
  filterOptions?: Array<{ label: string; value: string }>;
  exportFileName?: string;
  pageSize?: number;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  renderRowActions?: (row: T) => React.ReactNode;
  extraToolbarActions?: React.ReactNode;
}

export function DataTable<T extends object>({
  data,
  columns,
  searchKeys,
  searchPlaceholder = 'Cari data...',
  filterKey,
  filterLabel = 'Semua',
  filterOptions = [],
  exportFileName,
  pageSize = 8,
  loading = false,
  emptyTitle = 'Belum ada data',
  emptyDescription = 'Tambahkan data baru atau ubah kata kunci pencarian Anda.',
  emptyAction,
  renderRowActions,
  extraToolbarActions,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [filterValue, setFilterValue] = useState('ALL');
  const [sortBy, setSortBy] = useState<keyof T | undefined>(columns[0]?.key);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const result = useMemo(
    () =>
      filterSortPaginate(data, {
        query,
        searchKeys,
        filterKey,
        filterValue,
        sortBy,
        sortDir,
        page,
        pageSize,
      }),
    [data, query, searchKeys, filterKey, filterValue, sortBy, sortDir, page, pageSize]
  );

  const handleSort = (key: keyof T) => {
    if (sortBy === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const handleExportCsv = () => {
    if (!exportFileName) return;
    const headers = columns.map((c) => c.label);
    const rows = data.map((row) =>
      columns.map((col) =>
        col.exportValue ? col.exportValue(row) : String(row[col.key] ?? '')
      )
    );
    const csv = toCsvString(headers, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exportFileName}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#065F46]/25 focus:border-[#065F46] focus:bg-white transition-colors"
            />
          </div>

          {filterKey && filterOptions.length > 0 && (
            <select
              value={filterValue}
              onChange={(e) => {
                setFilterValue(e.target.value);
                setPage(1);
              }}
              aria-label={`Filter ${filterLabel}`}
              className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#065F46]/25 focus:border-[#065F46]"
            >
              <option value="ALL">Semua {filterLabel}</option>
              {filterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {extraToolbarActions}
          {exportFileName && data.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Ekspor CSV
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="p-6 space-y-3" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-10 bg-slate-100 rounded animate-pulse" />
          ))}
        </div>
      ) : result.items.length === 0 ? (
        <div className="py-12 px-6 text-center">
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
            <Inbox className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-900">{emptyTitle}</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {emptyDescription}
          </p>
          {emptyAction && <div className="mt-4">{emptyAction}</div>}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200">
                {columns.map((col) => {
                  const isSorted = sortBy === col.key;
                  return (
                    <th
                      key={String(col.key)}
                      className={`px-4 py-3 text-xs font-semibold text-slate-600 whitespace-nowrap ${
                        col.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {col.sortable !== false ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col.key)}
                          className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors"
                        >
                          <span>{col.label}</span>
                          {isSorted ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="w-3.5 h-3.5 text-[#065F46]" />
                            ) : (
                              <ArrowDown className="w-3.5 h-3.5 text-[#065F46]" />
                            )
                          ) : (
                            <ArrowUpDown className="w-3 h-3 text-slate-400" />
                          )}
                        </button>
                      ) : (
                        col.label
                      )}
                    </th>
                  );
                })}
                {renderRowActions && (
                  <th className="px-4 py-3 text-xs font-semibold text-slate-600 text-right whitespace-nowrap">
                    Aksi
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.items.map((row, idx) => (
                <tr
                  key={String((row as { id?: unknown }).id ?? idx)}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  {columns.map((col) => (
                    <td
                      key={String(col.key)}
                      className={`px-4 py-3 text-sm text-slate-700 ${
                        col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                      }`}
                    >
                      {col.render ? col.render(row) : String(row[col.key] ?? '-')}
                    </td>
                  ))}
                  {renderRowActions && (
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {renderRowActions(row)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && result.totalItems > 0 && (
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="tabular-nums">
            Menampilkan {result.items.length} dari {result.totalItems} data · Halaman{' '}
            {result.currentPage} dari {result.totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={result.currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Halaman sebelumnya"
              className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={result.currentPage >= result.totalPages}
              onClick={() => setPage((p) => Math.min(result.totalPages, p + 1))}
              aria-label="Halaman berikutnya"
              className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useSimarantu } from '../../context/SimarantuContext';
import type { HumasContentRecord } from '../../types/simarantu';
import { validateRequiredFields } from '../../utils/formatters';
import { canApproveHumas, canManageModule } from '../../utils/rbac';
import { DataTable, type TableColumn } from '../ui/DataTable';

export function HumasModule() {
  const { currentUser, data, saveRecord, removeRecord } = useSimarantu();
  const [modalOpen, setModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [form, setForm] = useState<Partial<HumasContentRecord>>({});

  if (!currentUser) return null;
  const canWrite = canManageModule(currentUser.role, 'humas') || currentUser.role === 'guru';
  const canApprove = canApproveHumas(currentUser.role);

  const cols: TableColumn<HumasContentRecord>[] = [
    { key: 'eventDate', label: 'Tanggal', render: (r) => <span className="font-mono text-xs tabular-nums">{r.eventDate}</span> },
    { key: 'contentType', label: 'Jenis Konten' },
    {
      key: 'title',
      label: 'Judul Publikasi',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.title}</p>
          <p className="text-xs text-slate-500 line-clamp-1">{r.summary}</p>
        </div>
      ),
    },
    { key: 'category', label: 'Kategori' },
    {
      key: 'approvalStatus',
      label: 'Status Publikasi',
      render: (r) => (
        <span
          className={`text-xs font-semibold ${
            r.approvalStatus === 'published'
              ? 'text-emerald-700'
              : r.approvalStatus === 'review'
                ? 'text-amber-700'
                : 'text-slate-600'
          }`}
        >
          {r.approvalStatus === 'published'
            ? 'Terbit di Portal'
            : r.approvalStatus === 'review'
              ? 'Menunggu Persetujuan'
              : 'Draf'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Manajemen Berita, Pengumuman, Galeri & Mitra Sekolah
          </h2>
          <p className="text-xs text-slate-500">
            Konten berstatus &ldquo;Terbit di Portal&rdquo; tampil otomatis pada Portal Publik SIMARANTU.
          </p>
        </div>

        {canWrite && (
          <button
            type="button"
            onClick={() => {
              setFormErrors([]);
              setForm({
                contentType: 'Berita',
                category: 'Kegiatan Sekolah',
                eventDate: new Date().toISOString().slice(0, 10),
                approvalStatus: canApprove ? 'published' : 'review',
              });
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
          >
            <Plus className="w-3.5 h-3.5" />
            Buat Konten Humas
          </button>
        )}
      </div>

      <DataTable
        data={data.humas}
        columns={cols}
        searchKeys={['title', 'summary', 'category']}
        searchPlaceholder="Cari berita, pengumuman, atau mitra..."
        filterKey="contentType"
        filterLabel="Jenis"
        filterOptions={['Berita', 'Pengumuman', 'Galeri', 'Prestasi Sekolah', 'Mitra'].map((t) => ({
          label: t,
          value: t,
        }))}
        exportFileName="simarantu-kehumasan"
        renderRowActions={(r) => (
          <>
            {canApprove && r.approvalStatus !== 'published' && (
              <button
                type="button"
                onClick={() =>
                  saveRecord(
                    'humas',
                    { ...r, approvalStatus: 'published' },
                    false,
                    'Kehumasan',
                    'Setujui Publikasi',
                    r.title
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200 rounded-md hover:bg-emerald-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Terbitkan
              </button>
            )}
            {canApprove && (
              <button
                type="button"
                onClick={() =>
                  removeRecord('humas', r.id, 'Kehumasan', 'Hapus Konten', r.title)
                }
                aria-label={`Hapus konten ${r.title}`}
                className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </>
        )}
      />

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const errs = validateRequiredFields(form, {
                title: 'Judul Konten',
                summary: 'Ringkasan',
              });
              if (errs.length > 0) {
                setFormErrors(errs);
                return;
              }
              await saveRecord(
                'humas',
                {
                  id: `hum-${Date.now()}`,
                  contentType: (form.contentType as HumasContentRecord['contentType']) || 'Berita',
                  title: String(form.title),
                  summary: String(form.summary),
                  body: String(form.body || form.summary),
                  category: String(form.category || 'Umum'),
                  eventDate: String(form.eventDate || new Date().toISOString().slice(0, 10)),
                  approvalStatus: canApprove
                    ? ((form.approvalStatus as HumasContentRecord['approvalStatus']) || 'published')
                    : 'review',
                  authorUid: currentUser.uid,
                } as HumasContentRecord,
                true,
                'Kehumasan',
                'Buat Konten Humas',
                String(form.title)
              );
              setModalOpen(false);
            }}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Buat Publikasi Kehumasan</h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formErrors.map((er) => <p key={er}>{er}</p>)}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Konten</label>
                <select value={form.contentType || 'Berita'} onChange={(e) => setForm({ ...form, contentType: e.target.value as HumasContentRecord['contentType'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                  {['Berita', 'Pengumuman', 'Galeri', 'Prestasi Sekolah', 'Mitra'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                <input type="date" value={form.eventDate || ''} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Judul</label>
              <input type="text" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ringkasan Singkat</label>
              <textarea rows={2} value={form.summary || ''} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            {canApprove && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status Publikasi</label>
                <select value={form.approvalStatus || 'published'} onChange={(e) => setForm({ ...form, approvalStatus: e.target.value as HumasContentRecord['approvalStatus'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                  <option value="draft">Draf</option>
                  <option value="review">Menunggu Persetujuan</option>
                  <option value="published">Terbitkan ke Portal Publik</option>
                </select>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg">Simpan Konten</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

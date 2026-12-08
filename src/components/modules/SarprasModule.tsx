import React, { useState } from 'react';
import { Check, Plus, Printer } from 'lucide-react';
import { useSimarantu } from '../../context/SimarantuContext';
import type { AssetActivityRecord, SchoolAssetRecord } from '../../types/simarantu';
import { validateRequiredFields } from '../../utils/formatters';
import { canManageModule } from '../../utils/rbac';
import { DataTable, type TableColumn } from '../ui/DataTable';

type SarprasTab = 'inventaris' | 'aktivitas';

export function SarprasModule() {
  const { currentUser, data, saveRecord } = useSimarantu();
  const [tab, setTab] = useState<SarprasTab>('inventaris');
  const [modalOpen, setModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const [assetForm, setAssetForm] = useState<Partial<SchoolAssetRecord>>({});
  const [actForm, setActForm] = useState<Partial<AssetActivityRecord>>({});

  if (!currentUser) return null;
  const canWrite = canManageModule(currentUser.role, 'sarpras');

  const assetCols: TableColumn<SchoolAssetRecord>[] = [
    { key: 'code', label: 'Kode Aset', render: (r) => <span className="font-mono text-xs font-semibold">{r.code}</span> },
    { key: 'name', label: 'Nama Barang / Fasilitas' },
    { key: 'category', label: 'Kategori' },
    { key: 'roomName', label: 'Ruang / Lokasi' },
    { key: 'quantity', label: 'Jumlah', align: 'right' },
    {
      key: 'condition',
      label: 'Kondisi',
      render: (r) => (
        <span
          className={`text-xs font-semibold ${
            r.condition === 'Baik'
              ? 'text-emerald-700'
              : r.condition === 'Rusak Ringan'
                ? 'text-amber-700'
                : 'text-red-700'
          }`}
        >
          {r.condition}
        </span>
      ),
    },
    { key: 'status', label: 'Status' },
  ];

  const activityCols: TableColumn<AssetActivityRecord>[] = [
    { key: 'date', label: 'Tanggal', render: (r) => <span className="font-mono text-xs tabular-nums">{r.date}</span> },
    { key: 'activityType', label: 'Jenis Aktivitas' },
    { key: 'assetName', label: 'Nama Aset' },
    { key: 'actorName', label: 'Pemohon / Teknisi' },
    { key: 'quantity', label: 'Unit', align: 'right' },
    { key: 'status', label: 'Status' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('inventaris')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'inventaris' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Inventaris & Ruang
          </button>
          <button
            type="button"
            onClick={() => setTab('aktivitas')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'aktivitas' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Peminjaman, Pengadaan & Kerusakan
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 bg-white rounded-lg hover:bg-slate-50"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak Laporan Aset
          </button>
          {(tab === 'aktivitas' || canWrite) && (
            <button
              type="button"
              onClick={() => {
                setFormErrors([]);
                if (tab === 'inventaris') {
                  setAssetForm({ condition: 'Baik', status: 'Tersedia', quantity: 1, acquisitionYear: '2026' });
                } else {
                  setActForm({
                    activityType: 'Peminjaman',
                    assetName: data.assets[0]?.name || '',
                    actorName: currentUser.displayName,
                    quantity: 1,
                    date: new Date().toISOString().slice(0, 10),
                    status: canWrite ? 'Disetujui' : 'Diajukan',
                  });
                }
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
            >
              <Plus className="w-3.5 h-3.5" />
              {tab === 'inventaris' ? 'Tambah Barang' : 'Ajukan Aktivitas'}
            </button>
          )}
        </div>
      </div>

      {tab === 'inventaris' && (
        <DataTable
          data={data.assets}
          columns={assetCols}
          searchKeys={['code', 'name', 'category', 'roomName']}
          searchPlaceholder="Cari kode aset, nama barang, atau ruangan..."
          filterKey="condition"
          filterLabel="Kondisi"
          filterOptions={['Baik', 'Rusak Ringan', 'Rusak Berat'].map((c) => ({ label: c, value: c }))}
          exportFileName="simarantu-inventaris-sarpras"
        />
      )}

      {tab === 'aktivitas' && (
        <DataTable
          data={data.assetActivities}
          columns={activityCols}
          searchKeys={['assetName', 'actorName', 'notes']}
          searchPlaceholder="Cari barang atau peminjam..."
          filterKey="activityType"
          filterLabel="Jenis"
          filterOptions={['Pengadaan', 'Peminjaman', 'Pemeliharaan', 'Laporan Kerusakan'].map((t) => ({
            label: t,
            value: t,
          }))}
          exportFileName="simarantu-aktivitas-sarpras"
          renderRowActions={
            canWrite
              ? (r) =>
                  r.status !== 'Selesai' && r.status !== 'Dikembalikan' ? (
                    <button
                      type="button"
                      onClick={() =>
                        saveRecord(
                          'assetActivities',
                          {
                            ...r,
                            status: r.activityType === 'Peminjaman' ? 'Dikembalikan' : 'Selesai',
                          },
                          false,
                          'Sarpras',
                          'Selesaikan Aktivitas Aset',
                          `${r.activityType}: ${r.assetName}`
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#065F46] border border-emerald-200 rounded-md hover:bg-emerald-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {r.activityType === 'Peminjaman' ? 'Tandai Kembali' : 'Selesaikan'}
                    </button>
                  ) : null
              : undefined
          }
        />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (tab === 'inventaris') {
                const errs = validateRequiredFields(assetForm, {
                  code: 'Kode Aset',
                  name: 'Nama Barang',
                  roomName: 'Ruangan',
                });
                if (errs.length > 0) {
                  setFormErrors(errs);
                  return;
                }
                await saveRecord(
                  'assets',
                  {
                    id: `ast-${Date.now()}`,
                    code: String(assetForm.code),
                    name: String(assetForm.name),
                    category: String(assetForm.category || 'Perlengkapan'),
                    roomName: String(assetForm.roomName),
                    quantity: Number(assetForm.quantity || 1),
                    condition: (assetForm.condition as SchoolAssetRecord['condition']) || 'Baik',
                    acquisitionYear: String(assetForm.acquisitionYear || '2026'),
                    status: (assetForm.status as SchoolAssetRecord['status']) || 'Tersedia',
                  } as SchoolAssetRecord,
                  true,
                  'Sarpras',
                  'Tambah Aset Inventaris',
                  `${assetForm.code} - ${assetForm.name}`
                );
              } else {
                const errs = validateRequiredFields(actForm, {
                  assetName: 'Nama Barang',
                  actorName: 'Pemohon / Pelapor',
                });
                if (errs.length > 0) {
                  setFormErrors(errs);
                  return;
                }
                await saveRecord(
                  'assetActivities',
                  {
                    id: `act-${Date.now()}`,
                    activityType: (actForm.activityType as AssetActivityRecord['activityType']) || 'Peminjaman',
                    assetName: String(actForm.assetName),
                    actorName: String(actForm.actorName),
                    quantity: Number(actForm.quantity || 1),
                    date: String(actForm.date || new Date().toISOString().slice(0, 10)),
                    status: (actForm.status as AssetActivityRecord['status']) || 'Diajukan',
                    notes: String(actForm.notes || ''),
                    createdByUid: currentUser.uid,
                  } as AssetActivityRecord,
                  true,
                  'Sarpras',
                  `Ajukan ${actForm.activityType}`,
                  `${actForm.assetName} (${actForm.quantity} unit)`
                );
              }
              setModalOpen(false);
            }}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">
              {tab === 'inventaris' ? 'Tambah Barang Inventaris' : 'Catat Aktivitas Sarpras'}
            </h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formErrors.map((er) => <p key={er}>{er}</p>)}
              </div>
            )}

            {tab === 'inventaris' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kode Aset</label>
                    <input type="text" placeholder="INV-009" value={assetForm.code || ''} onChange={(e) => setAssetForm({ ...assetForm, code: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah</label>
                    <input type="number" min={1} value={assetForm.quantity ?? 1} onChange={(e) => setAssetForm({ ...assetForm, quantity: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Barang</label>
                  <input type="text" value={assetForm.name || ''} onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Ruang / Lokasi</label>
                    <input type="text" value={assetForm.roomName || ''} onChange={(e) => setAssetForm({ ...assetForm, roomName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kondisi</label>
                    <select value={assetForm.condition || 'Baik'} onChange={(e) => setAssetForm({ ...assetForm, condition: e.target.value as SchoolAssetRecord['condition'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                      <option value="Baik">Baik</option>
                      <option value="Rusak Ringan">Rusak Ringan</option>
                      <option value="Rusak Berat">Rusak Berat</option>
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis</label>
                    <select value={actForm.activityType || 'Peminjaman'} onChange={(e) => setActForm({ ...actForm, activityType: e.target.value as AssetActivityRecord['activityType'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                      {['Peminjaman', 'Pengadaan', 'Pemeliharaan', 'Laporan Kerusakan'].map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Unit</label>
                    <input type="number" min={1} value={actForm.quantity ?? 1} onChange={(e) => setActForm({ ...actForm, quantity: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Barang</label>
                  <input type="text" value={actForm.assetName || ''} onChange={(e) => setActForm({ ...actForm, assetName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan</label>
                  <textarea rows={2} value={actForm.notes || ''} onChange={(e) => setActForm({ ...actForm, notes: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg">Simpan</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { Check, FileText, Plus, Printer } from 'lucide-react';
import { useSimarantu } from '../../context/SimarantuContext';
import { SCHOOL_ASSETS } from '../../data/seedData';
import type { LetterRecord, ServiceRequestRecord } from '../../types/simarantu';
import { generateLetterNumber, validateRequiredFields } from '../../utils/formatters';
import { canManageModule } from '../../utils/rbac';
import { DataTable, type TableColumn } from '../ui/DataTable';

type TuTab = 'surat' | 'layanan' | 'cetak';

export function TataUsahaModule() {
  const { currentUser, data, saveRecord } = useSimarantu();
  const [tab, setTab] = useState<TuTab>('surat');
  const [modalOpen, setModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [letterForm, setLetterForm] = useState<Partial<LetterRecord>>({});
  const [selectedPrintLetter, setSelectedPrintLetter] = useState<LetterRecord | null>(
    data.letters[1] || data.letters[0] || null
  );

  if (!currentUser) return null;
  const canWrite = canManageModule(currentUser.role, 'tata_usaha');

  const letterCols: TableColumn<LetterRecord>[] = [
    { key: 'letterDate', label: 'Tanggal', render: (r) => <span className="font-mono text-xs tabular-nums whitespace-nowrap">{r.letterDate}</span> },
    { key: 'direction', label: 'Jenis' },
    { key: 'letterNumber', label: 'Nomor Surat', render: (r) => <span className="font-mono text-xs font-semibold whitespace-nowrap">{r.letterNumber}</span> },
    { key: 'subject', label: 'Perihal' },
    { key: 'partyName', label: 'Asal / Tujuan' },
    { key: 'status', label: 'Status' },
  ];

  const reqCols: TableColumn<ServiceRequestRecord>[] = [
    { key: 'requestType', label: 'Jenis Layanan' },
    { key: 'requesterName', label: 'Pemohon' },
    { key: 'purpose', label: 'Keperluan' },
    { key: 'processedLetterNo', label: 'Nomor Surat Terbit', render: (r) => <span className="font-mono text-xs">{r.processedLetterNo || '-'}</span> },
    { key: 'status', label: 'Status' },
  ];

  const openNewLetter = () => {
    const today = new Date().toISOString().slice(0, 10);
    const nextSeq = data.letters.filter((l) => l.direction === 'Keluar').length + 15;
    const autoNo = generateLetterNumber({
      prefix: data.schoolProfile.letterPrefix,
      schoolCode: data.schoolProfile.letterCode,
      sequence: nextSeq,
      dateStr: today,
    });
    setFormErrors([]);
    setLetterForm({
      direction: 'Keluar',
      letterDate: today,
      letterNumber: autoNo,
      category: 'Surat Keterangan',
      status: 'Terkirim',
    });
    setModalOpen(true);
  };

  const handleApproveServiceRequest = async (req: ServiceRequestRecord) => {
    const today = new Date().toISOString().slice(0, 10);
    const nextSeq = data.letters.filter((l) => l.direction === 'Keluar').length + 16;
    const autoNo = generateLetterNumber({
      prefix: data.schoolProfile.letterPrefix,
      schoolCode: data.schoolProfile.letterCode,
      sequence: nextSeq,
      dateStr: today,
    });
    await saveRecord(
      'serviceRequests',
      {
        ...req,
        status: 'Selesai',
        processedLetterNo: autoNo,
        adminNote: 'Telah diproses Tata Usaha dan nomor surat diterbitkan.',
      },
      false,
      'Tata Usaha',
      'Terbitkan Layanan Surat',
      `${req.requestType} untuk ${req.requesterName} (${autoNo})`
    );
    await saveRecord(
      'letters',
      {
        id: `ltr-${Date.now()}`,
        direction: 'Keluar',
        letterNumber: autoNo,
        subject: `${req.requestType} a.n. ${req.requesterName}`,
        partyName: req.requesterName,
        letterDate: today,
        category: req.requestType,
        status: 'Terkirim',
        createdByUid: currentUser.uid,
      } as LetterRecord,
      true,
      'Tata Usaha',
      'Arsip Otomatis Surat Keluar',
      autoNo
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('surat')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'surat' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Surat Masuk, Keluar & Disposisi
          </button>
          <button
            type="button"
            onClick={() => setTab('layanan')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'layanan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Permohonan Layanan ({data.serviceRequests.filter((r) => r.status === 'Diajukan').length})
          </button>
          <button
            type="button"
            onClick={() => setTab('cetak')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'cetak' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Cetak Surat Resmi (PDF)
          </button>
        </div>

        {canWrite && tab === 'surat' && (
          <button
            type="button"
            onClick={openNewLetter}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
          >
            <Plus className="w-3.5 h-3.5" />
            Catat / Buat Surat
          </button>
        )}
      </div>

      {tab === 'surat' && (
        <DataTable
          data={data.letters}
          columns={letterCols}
          searchKeys={['letterNumber', 'subject', 'partyName', 'category']}
          searchPlaceholder="Cari nomor surat, perihal, atau instansi..."
          filterKey="direction"
          filterLabel="Jenis Surat"
          filterOptions={[
            { label: 'Surat Masuk', value: 'Masuk' },
            { label: 'Surat Keluar', value: 'Keluar' },
            { label: 'Arsip', value: 'Arsip' },
          ]}
          exportFileName="simarantu-agenda-surat"
          renderRowActions={(r) => (
            <button
              type="button"
              onClick={() => {
                setSelectedPrintLetter(r);
                setTab('cetak');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50"
            >
              <FileText className="w-3.5 h-3.5" />
              Pratinjau Cetak
            </button>
          )}
        />
      )}

      {tab === 'layanan' && (
        <DataTable
          data={data.serviceRequests}
          columns={reqCols}
          searchKeys={['requesterName', 'requestType', 'purpose']}
          searchPlaceholder="Cari nama pemohon atau jenis surat..."
          filterKey="status"
          filterLabel="Status"
          filterOptions={['Diajukan', 'Diproses', 'Selesai', 'Ditolak'].map((s) => ({
            label: s,
            value: s,
          }))}
          exportFileName="simarantu-layanan-tu"
          renderRowActions={
            canWrite
              ? (r) =>
                  r.status !== 'Selesai' ? (
                    <button
                      type="button"
                      onClick={() => handleApproveServiceRequest(r)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200 rounded-md hover:bg-emerald-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Terbitkan Nomor Surat
                    </button>
                  ) : null
              : undefined
          }
        />
      )}

      {tab === 'cetak' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-2">
              <label htmlFor="select-print-letter" className="text-xs font-semibold text-slate-700">
                Pilih Dokumen Surat:
              </label>
              <select
                id="select-print-letter"
                value={selectedPrintLetter?.id || ''}
                onChange={(e) =>
                  setSelectedPrintLetter(
                    data.letters.find((l) => l.id === e.target.value) || null
                  )
                }
                className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
              >
                {data.letters.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.letterNumber} — {l.subject}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
            >
              <Printer className="w-4 h-4" />
              Cetak / Simpan PDF
            </button>
          </div>

          {selectedPrintLetter && (
            <div className="bg-white border border-slate-200 rounded-xl p-10 max-w-3xl mx-auto text-slate-900">
              {/* Kop Surat Resmi */}
              <div className="flex items-center gap-5 pb-4 border-b-2 border-slate-900">
                <img
                  src={SCHOOL_ASSETS.emblemLogo}
                  alt="Logo Sekolah"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 object-contain"
                />
                <div className="text-center flex-1">
                  <p className="text-xs font-semibold tracking-wide">
                    LEMBAGA PENDIDIKAN MA’ARIF NU KABUPATEN BANYUMAS
                  </p>
                  <h2 className="text-xl font-bold tracking-tight mt-0.5">
                    {data.schoolProfile.name.toUpperCase()}
                  </h2>
                  <p className="text-xs text-slate-700 mt-0.5">
                    NPSN: {data.schoolProfile.npsn} · Terakreditasi {data.schoolProfile.accreditation}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {data.schoolProfile.address} · Telp. {data.schoolProfile.phone}
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-4 text-sm leading-relaxed">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p>
                      <span className="inline-block w-20">Nomor</span>: <strong className="font-mono">{selectedPrintLetter.letterNumber}</strong>
                    </p>
                    <p>
                      <span className="inline-block w-20">Kategori</span>: {selectedPrintLetter.category}
                    </p>
                    <p>
                      <span className="inline-block w-20">Perihal</span>: <strong>{selectedPrintLetter.subject}</strong>
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs tabular-nums">
                    Ajibarang, {selectedPrintLetter.letterDate}
                  </div>
                </div>

                <div className="pt-4">
                  <p>Kepada Yth.</p>
                  <p className="font-semibold">{selectedPrintLetter.partyName}</p>
                  <p>di Tempat</p>
                </div>

                <p className="pt-2">
                  <em>Assalamu’alaikum Warahmatullahi Wabarakatuh.</em>
                </p>
                <p>
                  Dengan hormat, melalui surat ini Kepala {data.schoolProfile.name} menyampaikan dokumen resmi perihal <strong>{selectedPrintLetter.subject}</strong> untuk dapat dipergunakan sebagaimana mestinya sesuai ketentuan administrasi sekolah.
                </p>
                {selectedPrintLetter.dispositionNote && (
                  <p className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                    Catatan Disposisi ({selectedPrintLetter.dispositionTo}): {selectedPrintLetter.dispositionNote}
                  </p>
                )}
                <p>
                  Demikian surat ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.
                </p>
                <p>
                  <em>Wassalamu’alaikum Warahmatullahi Wabarakatuh.</em>
                </p>

                <div className="pt-10 flex justify-end">
                  <div className="w-64 text-left">
                    <p>Kepala Sekolah,</p>
                    <div className="h-16" />
                    <p className="font-bold underline">{data.schoolProfile.headmasterName}</p>
                    <p className="text-xs font-mono">NIP. {data.schoolProfile.headmasterNip}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const errs = validateRequiredFields(letterForm, {
                letterNumber: 'Nomor Surat',
                subject: 'Perihal Surat',
                partyName: 'Asal / Tujuan Surat',
              });
              if (errs.length > 0) {
                setFormErrors(errs);
                return;
              }
              await saveRecord(
                'letters',
                {
                  id: `ltr-${Date.now()}`,
                  direction: (letterForm.direction as LetterRecord['direction']) || 'Keluar',
                  letterNumber: String(letterForm.letterNumber),
                  subject: String(letterForm.subject),
                  partyName: String(letterForm.partyName),
                  letterDate: String(letterForm.letterDate || new Date().toISOString().slice(0, 10)),
                  category: String(letterForm.category || 'Umum'),
                  dispositionTo: String(letterForm.dispositionTo || ''),
                  dispositionNote: String(letterForm.dispositionNote || ''),
                  status: (letterForm.status as LetterRecord['status']) || 'Terkirim',
                  createdByUid: currentUser.uid,
                } as LetterRecord,
                true,
                'Tata Usaha',
                `Simpan Surat ${letterForm.direction}`,
                `${letterForm.letterNumber} · ${letterForm.subject}`
              );
              setModalOpen(false);
            }}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Catat / Buat Surat Tata Usaha</h3>
            {formErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formErrors.map((er) => <p key={er}>{er}</p>)}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Arah Surat</label>
                <select value={letterForm.direction || 'Keluar'} onChange={(e) => setLetterForm({ ...letterForm, direction: e.target.value as LetterRecord['direction'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                  <option value="Keluar">Surat Keluar</option>
                  <option value="Masuk">Surat Masuk</option>
                  <option value="Arsip">Arsip Dokumen</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Surat</label>
                <input type="date" value={letterForm.letterDate || ''} onChange={(e) => setLetterForm({ ...letterForm, letterDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Surat (Otomatis / Dapat Diedit)</label>
              <input type="text" value={letterForm.letterNumber || ''} onChange={(e) => setLetterForm({ ...letterForm, letterNumber: e.target.value })} className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Perihal</label>
              <input type="text" value={letterForm.subject || ''} onChange={(e) => setLetterForm({ ...letterForm, subject: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Asal / Tujuan Instansi atau Pemohon</label>
              <input type="text" value={letterForm.partyName || ''} onChange={(e) => setLetterForm({ ...letterForm, partyName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Disposisi Kepada</label>
                <input type="text" placeholder="Wakasek Kurikulum" value={letterForm.dispositionTo || ''} onChange={(e) => setLetterForm({ ...letterForm, dispositionTo: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select value={letterForm.status || 'Terkirim'} onChange={(e) => setLetterForm({ ...letterForm, status: e.target.value as LetterRecord['status'] })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                  {['Diterima', 'Didisposisi', 'Terkirim', 'Selesai', 'Diarsipkan'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg">Simpan Surat</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

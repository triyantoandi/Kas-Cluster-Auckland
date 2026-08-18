import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Printer,
  Search,
  CheckCircle,
  Eye,
  Trash2,
  Stamp,
  UserCheck,
  Download
} from 'lucide-react';
import { Surat, JenisSurat, Warga } from '../types';
import { fmtDate, fmtDateLong } from '../data/storage';

interface SuratViewProps {
  suratList: Surat[];
  wargaList: Warga[];
  onAddSurat: (s: Omit<Surat, 'id' | 'nomorSurat'>) => Surat;
  onDeleteSurat: (id: string) => void;
}

export const SuratView: React.FC<SuratViewProps> = ({
  suratList,
  wargaList,
  onAddSurat,
  onDeleteSurat
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewSurat, setPreviewSurat] = useState<Surat | null>(null);

  const initialForm = {
    jenisSurat: 'Surat Pengantar Umum' as JenisSurat,
    nikPemohon: '',
    namaPemohon: '',
    alamatPemohon: '',
    tanggal: new Date().toISOString().split('T')[0],
    keperluan: '',
    catatan: '',
    status: 'Disetujui' as const,
    penandatangan: 'Bpk. Budi Santoso',
    jabatanPenandatangan: 'Ketua RT 01 / RW 05'
  };

  const [formData, setFormData] = useState(initialForm);

  const handleSelectWarga = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedWarga = wargaList.find((w) => w.nik === e.target.value);
    if (selectedWarga) {
      setFormData({
        ...formData,
        nikPemohon: selectedWarga.nik,
        namaPemohon: selectedWarga.nama,
        alamatPemohon: `${selectedWarga.alamat} (RT ${selectedWarga.rt}/RW ${selectedWarga.rw})`
      });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaPemohon || !formData.keperluan) {
      alert('Nama pemohon dan keperluan surat wajib diisi.');
      return;
    }

    const created = onAddSurat(formData);
    setIsModalOpen(false);
    // Open preview for instant print
    setPreviewSurat(created);
  };

  const filteredList = suratList.filter((s) => {
    return (
      s.nomorSurat.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.namaPemohon.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.nikPemohon.includes(searchTerm) ||
      s.jenisSurat.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const triggerPrint = (s: Surat) => {
    setPreviewSurat(s);
    setTimeout(() => {
      window.print();
    }, 200);
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Layanan Surat Menyurat RT
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pembuatan Surat Pengantar, Domisili, SKTM, & SKU Resmi RT 01
            </p>
          </div>
        </div>

        <button
          id="btn-buat-surat"
          onClick={() => {
            setFormData(initialForm);
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Surat Pengantar</span>
        </button>
      </div>

      {/* Search Filter */}
      <div className="bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari Nomor Surat, Nama Pemohon, NIK, atau Jenis Surat..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Nomor Surat</th>
                <th className="px-4 py-3.5">Jenis Surat</th>
                <th className="px-4 py-3.5">Pemohon</th>
                <th className="px-4 py-3.5">Keperluan</th>
                <th className="px-4 py-3.5">Tanggal</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Belum ada riwayat surat pengantar.
                  </td>
                </tr>
              ) : (
                filteredList.map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                      {s.nomorSurat}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {s.jenisSurat}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {s.namaPemohon}
                      </p>
                      <p className="text-[11px] text-slate-400">NIK: {s.nikPemohon || '-'}</p>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate text-slate-600 dark:text-slate-300">
                      {s.keperluan}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {fmtDate(s.tanggal)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setPreviewSurat(s)}
                          title="Lihat Preview Surat"
                          className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => triggerPrint(s)}
                          title="Cetak Surat Resmi"
                          className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Hapus riwayat surat ${s.nomorSurat}?`)) {
                              onDeleteSurat(s.id);
                            }
                          }}
                          title="Hapus Surat"
                          className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form Buat Surat */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-xl shadow-2xl">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" /> Buat Surat Pengantar RT
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Jenis Surat Pengantar *
                </label>
                <select
                  value={formData.jenisSurat}
                  onChange={(e) => setFormData({ ...formData, jenisSurat: e.target.value as JenisSurat })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
                >
                  <option value="Surat Pengantar Umum">Surat Pengantar Umum</option>
                  <option value="Surat Keterangan Domisili">Surat Keterangan Domisili</option>
                  <option value="Surat Keterangan Tidak Mampu">Surat Keterangan Tidak Mampu (SKTM)</option>
                  <option value="Surat Pengantar Nikah">Surat Pengantar Nikah (N1-N4)</option>
                  <option value="Surat Keterangan Usaha">Surat Keterangan Usaha (SKU)</option>
                  <option value="Surat Pengantar SKCK">Surat Pengantar SKCK Kepolisian</option>
                  <option value="Surat Keterangan Kematian">Surat Keterangan Kematian</option>
                </select>
              </div>

              {/* Quick Select Warga from DB */}
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Pilih Pemohon dari Data Warga (Opsional)
                </label>
                <select
                  onChange={handleSelectWarga}
                  className="w-full px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                >
                  <option value="">-- Pilih Nama Warga Terdaftar --</option>
                  {wargaList.map((w) => (
                    <option key={w.id} value={w.nik}>
                      {w.nama} (NIK: {w.nik}) - {w.alamat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    NIK Pemohon *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nikPemohon}
                    onChange={(e) => setFormData({ ...formData, nikPemohon: e.target.value })}
                    placeholder="NIK 16 digit"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Pemohon *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.namaPemohon}
                    onChange={(e) => setFormData({ ...formData, namaPemohon: e.target.value })}
                    placeholder="Nama Lengkap"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Alamat Domisili Pemohon
                </label>
                <input
                  type="text"
                  value={formData.alamatPemohon}
                  onChange={(e) => setFormData({ ...formData, alamatPemohon: e.target.value })}
                  placeholder="Contoh: Cluster Auckland Blok A1 No. 12"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tanggal Surat
                </label>
                <input
                  type="date"
                  value={formData.tanggal}
                  onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Keperluan Surat *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.keperluan}
                  onChange={(e) => setFormData({ ...formData, keperluan: e.target.value })}
                  placeholder="Contoh: Persyaratan Pembuatan Paspor / KTP Baru / Pembukaan Rekening"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={formData.catatan}
                  onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                  placeholder="Contoh: Warga tetap yang berkelakuan baik"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Buat & Preview Cetak</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Print Preview Modal */}
      {previewSurat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal header (not printed) */}
            <div className="no-print p-4 bg-slate-900 text-white flex items-center justify-between">
              <span className="font-bold text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" /> Preview Cetak Surat Pengantar RT
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-4 h-4" /> Cetak Sekarang (PDF)
                </button>
                <button
                  onClick={() => setPreviewSurat(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Document Body (Formatted according to standard Indonesian RT letter) */}
            <div
              id="print-area"
              className="p-8 sm:p-12 overflow-y-auto bg-white text-slate-950 font-serif leading-relaxed"
              style={{ minHeight: '600px' }}
            >
              {/* Kop Surat Resmi */}
              <div className="text-center border-b-4 border-double border-black pb-4 mb-6">
                <h3 className="text-base font-extrabold uppercase tracking-wider text-black m-0">
                  Pemerintah Kabupaten / Kota Mandiri
                </h3>
                <h4 className="text-base font-extrabold uppercase tracking-wider text-black m-0">
                  Kecamatan Sejahtera • Kelurahan Sukamakmur
                </h4>
                <h2 className="text-lg font-black uppercase tracking-widest text-black mt-1">
                  RUKUN TETANGGA (RT) 01 / RW 05 CLUSTER AUCKLAND
                </h2>
                <p className="text-xs italic text-slate-700 font-sans mt-0.5">
                  Sekretariat: Balai Pertemuan Warga Cluster Auckland Blok A1 • Telepon: 0812-3456-7890
                </p>
              </div>

              {/* Judul & Nomor Surat */}
              <div className="text-center mb-6">
                <h3 className="text-base font-bold uppercase underline tracking-wider m-0">
                  {previewSurat.jenisSurat}
                </h3>
                <p className="text-xs font-sans mt-1">
                  Nomor: <span className="font-semibold">{previewSurat.nomorSurat}</span>
                </p>
              </div>

              {/* Isi Surat */}
              <div className="text-xs sm:text-sm text-justify space-y-4 mb-6" style={{ lineHeight: '1.8' }}>
                <p>
                  Yang bertanda tangan di bawah ini Pengurus Rukun Tetangga (RT) 01 / Rukun Warga (RW) 05
                  Kelurahan Sukamakmur, Kecamatan Sejahtera, dengan ini menerangkan dengan sesungguhnya
                  bahwa:
                </p>

                <div className="pl-4 sm:pl-8">
                  <table className="w-full text-xs sm:text-sm font-sans border-collapse">
                    <tbody>
                      <tr>
                        <td className="py-1.5 w-40 font-semibold text-slate-800">Nama Lengkap</td>
                        <td className="py-1.5 w-4">:</td>
                        <td className="py-1.5 font-bold uppercase">{previewSurat.namaPemohon}</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 font-semibold text-slate-800">NIK (KTP)</td>
                        <td className="py-1.5">:</td>
                        <td className="py-1.5 font-mono">{previewSurat.nikPemohon || '-'}</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 font-semibold text-slate-800">Alamat Domisili</td>
                        <td className="py-1.5">:</td>
                        <td className="py-1.5">{previewSurat.alamatPemohon || 'Cluster Auckland RT 01 / RW 05'}</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 font-semibold text-slate-800">Maksud / Keperluan</td>
                        <td className="py-1.5">:</td>
                        <td className="py-1.5 font-semibold">{previewSurat.keperluan}</td>
                      </tr>
                      {previewSurat.catatan && (
                        <tr>
                          <td className="py-1.5 font-semibold text-slate-800">Keterangan Lain</td>
                          <td className="py-1.5">:</td>
                          <td className="py-1.5">{previewSurat.catatan}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <p>
                  Berdasarkan catatan kependudukan kami, yang bersangkutan benar merupakan warga domisili di lingkungan
                  RT 01 / RW 05 Cluster Auckland Kelurahan Sukamakmur dan berkelakuan baik.
                </p>

                <p>
                  Demikian surat keterangan / pengantar ini dibuat dengan sebenarnya agar dapat dipergunakan
                  sebagaimana mestinya oleh pihak yang berkepentingan.
                </p>
              </div>

              {/* Tanda Tangan & Stempel */}
              <div className="flex justify-end mt-12 text-xs sm:text-sm">
                <div className="text-center w-64 space-y-1">
                  <p>Sukamakmur, {fmtDateLong(previewSurat.tanggal)}</p>
                  <p className="font-semibold">{previewSurat.jabatanPenandatangan}</p>

                  <div className="py-8 relative flex items-center justify-center">
                    {/* Placeholder Stempel RT */}
                    <div className="w-20 h-20 rounded-full border-2 border-dashed border-emerald-800/40 flex items-center justify-center opacity-40">
                      <span className="text-[9px] uppercase font-bold text-emerald-900 text-center">
                        STEMPEL RT 01/RW 05
                      </span>
                    </div>
                  </div>

                  <p className="font-bold underline text-base uppercase">
                    {previewSurat.penandatangan}
                  </p>
                  <p className="text-[11px] text-slate-600">NIP/Reg: RT-01/SKM/2026</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

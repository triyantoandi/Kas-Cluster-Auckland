import React, { useState } from 'react';
import {
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  FileSpreadsheet,
  Printer,
  Trash2,
  Filter,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Tag
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { KasTransaksi, JenisKas, KategoriKas, AppConfig } from '../types';
import { fmtRp, fmtDate } from '../data/storage';

interface KasViewProps {
  kasList: KasTransaksi[];
  onAddKas: (k: Omit<KasTransaksi, 'id' | 'saldo'>) => void;
  onDeleteKas: (id: string) => void;
  config?: AppConfig;
  onAddCustomKasKategori?: (kategori: string, jenis: JenisKas) => void;
}

export const KasView: React.FC<KasViewProps> = ({
  kasList,
  onAddKas,
  onDeleteKas,
  config,
  onAddCustomKasKategori
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterJenis, setFilterJenis] = useState<string>('all');
  const [filterKategori, setFilterKategori] = useState<string>('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCustomKategori, setIsCustomKategori] = useState(false);
  const [customKategoriName, setCustomKategoriName] = useState('');

  const defaultPemasukan = config?.kategoriKasMasuk || [
    'Iuran Warga (IPL)',
    'Iuran Sampah & Kebersihan',
    'Iuran Keamanan & Satpam',
    'Iuran Kegiatan 17 Agustus',
    'Donasi / Sumbangan Swadaya',
    'Sewa Tenda & Aset RT',
    'Bantuan Pemerintah / Kelurahan',
    'Kas Masuk Lainnya'
  ];

  const defaultPengeluaran = config?.kategoriKasKeluar || [
    'Operasional & Honor Keamanan (Satpam)',
    'Honor & Transport Petugas Sampah',
    'Listrik Fasum & Lampu Jalan (PJU)',
    'Pemeliharaan Taman & Saluran Air',
    'Kegiatan Sosial & Santunan Warga',
    'Perbaikan & Pengadaan Inventaris',
    'Konsumsi Rapat / Pertemuan Warga',
    'Pengeluaran Lainnya'
  ];

  const initialForm = {
    tanggal: new Date().toISOString().split('T')[0],
    jenis: 'Masuk' as JenisKas,
    kategori: defaultPemasukan[0] || 'Iuran Warga',
    nominal: 150000,
    pihakTerkait: '',
    keterangan: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const activeKategoriList = formData.jenis === 'Masuk' ? defaultPemasukan : defaultPengeluaran;

  const handleJenisChange = (newJenis: JenisKas) => {
    const targetList = newJenis === 'Masuk' ? defaultPemasukan : defaultPengeluaran;
    setIsCustomKategori(false);
    setCustomKategoriName('');
    setFormData({
      ...formData,
      jenis: newJenis,
      kategori: targetList[0] || (newJenis === 'Masuk' ? 'Iuran Warga' : 'Operasional RT')
    });
  };

  const handleKategoriSelect = (val: string) => {
    if (val === '__custom__') {
      setIsCustomKategori(true);
      setFormData({
        ...formData,
        kategori: customKategoriName || 'Kategori Kustom'
      });
    } else {
      setIsCustomKategori(false);
      setFormData({
        ...formData,
        kategori: val
      });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nominal || formData.nominal <= 0 || !formData.keterangan) {
      alert('Nominal transaksi dan keterangan wajib diisi dengan benar.');
      return;
    }

    const finalKategori = isCustomKategori ? (customKategoriName.trim() || 'Kategori Kustom') : formData.kategori;

    if (isCustomKategori && customKategoriName.trim() && onAddCustomKasKategori) {
      onAddCustomKasKategori(customKategoriName.trim(), formData.jenis);
    }

    onAddKas({
      ...formData,
      kategori: finalKategori,
      nominal: Number(formData.nominal)
    });

    setIsModalOpen(false);
    setIsCustomKategori(false);
    setCustomKategoriName('');
  };

  // Aggregates
  const totalMasuk = kasList.filter(k => k.jenis === 'Masuk').reduce((s, k) => s + k.nominal, 0);
  const totalKeluar = kasList.filter(k => k.jenis === 'Keluar').reduce((s, k) => s + k.nominal, 0);
  const saldoAkhir = kasList.length > 0 ? kasList[kasList.length - 1].saldo : 0;

  // Filtered List
  const filteredList = kasList.filter((k) => {
    const matchSearch =
      k.keterangan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (k.pihakTerkait && k.pihakTerkait.toLowerCase().includes(searchTerm.toLowerCase())) ||
      k.kategori.toLowerCase().includes(searchTerm.toLowerCase());

    const matchJenis = filterJenis === 'all' || k.jenis === filterJenis;
    const matchKategori = filterKategori === 'all' || k.kategori === filterKategori;

    return matchSearch && matchJenis && matchKategori;
  });

  const uniqueAllCategories = Array.from(
    new Set([
      ...defaultPemasukan,
      ...defaultPengeluaran,
      ...kasList.map((k) => k.kategori)
    ])
  ).sort();

  const exportToExcel = () => {
    const exportData = filteredList.map((k, index) => ({
      No: index + 1,
      Tanggal: k.tanggal,
      Jenis: k.jenis,
      Kategori: k.kategori,
      'Pihak Terkait': k.pihakTerkait || '-',
      Keterangan: k.keterangan,
      Nominal: k.nominal,
      'Saldo Berjalan': k.saldo
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Buku_Kas');
    XLSX.writeFile(wb, `Laporan_Kas_${config?.namaCluster || 'Auckland'}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Buku Kas & Keuangan {config?.namaCluster || 'Cluster Auckland'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pencatatan Transparansi Arus Kas Masuk dan Pengeluaran Lingkungan RT
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportToExcel}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-semibold border border-emerald-200 dark:border-emerald-800 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Laporan</span>
          </button>

          <button
            id="btn-tambah-kas"
            onClick={() => {
              setIsCustomKategori(false);
              setCustomKategoriName('');
              setFormData({
                ...initialForm,
                kategori: defaultPemasukan[0] || 'Iuran Warga'
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Transaksi</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Saldo Akhir */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-emerald-100 uppercase tracking-wider">
              Saldo Kas Tersedia
            </p>
            <h3 className="text-2xl font-black mt-1 font-mono tracking-tight">
              {fmtRp(saldoAkhir)}
            </h3>
            <p className="text-[11px] text-emerald-100/80 mt-1">
              Kas Aktif {config?.namaCluster || 'Cluster Auckland'}
            </p>
          </div>
          <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-xs">
            <DollarSign className="w-7 h-7 text-white" />
          </div>
        </div>

        {/* Total Masuk */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Pemasukan
            </p>
            <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
              {fmtRp(totalMasuk)}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              {kasList.filter(k => k.jenis === 'Masuk').length} Transaksi Masuk
            </p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 rounded-2xl text-emerald-600 dark:text-emerald-400">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </div>

        {/* Total Keluar */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Pengeluaran
            </p>
            <h3 className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1 font-mono">
              {fmtRp(totalKeluar)}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
              {kasList.filter(k => k.jenis === 'Keluar').length} Transaksi Keluar
            </p>
          </div>
          <div className="p-3 bg-rose-50 dark:bg-rose-950/60 rounded-2xl text-rose-600 dark:text-rose-400">
            <ArrowDownRight className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari keterangan, pihak terkait, kategori..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <select
            value={filterJenis}
            onChange={(e) => setFilterJenis(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
          >
            <option value="all">Semua Jenis (Masuk & Keluar)</option>
            <option value="Masuk">Hanya Pemasukan (+)</option>
            <option value="Keluar">Hanya Pengeluaran (-)</option>
          </select>
        </div>

        <div>
          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Semua Kategori Kas</option>
            {uniqueAllCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Tanggal</th>
                <th className="px-4 py-3.5">Jenis</th>
                <th className="px-4 py-3.5">Kategori</th>
                <th className="px-4 py-3.5">Pihak Terkait</th>
                <th className="px-4 py-3.5">Keterangan</th>
                <th className="px-4 py-3.5 text-right">Nominal</th>
                <th className="px-4 py-3.5 text-right">Saldo Kas</th>
                <th className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                    Tidak ada transaksi kas yang sesuai kriteria.
                  </td>
                </tr>
              ) : (
                filteredList.map((k) => {
                  const isMasuk = k.jenis === 'Masuk';
                  return (
                    <tr
                      key={k.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {fmtDate(k.tanggal)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                            isMasuk
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                              : 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {isMasuk ? (
                            <ArrowUpRight className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                          )}
                          {k.jenis}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[11px]">
                          {k.kategori}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-200">
                        {k.pihakTerkait || '-'}
                      </td>
                      <td className="px-4 py-3 font-normal max-w-xs truncate text-slate-600 dark:text-slate-300">
                        {k.keterangan}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-bold font-mono whitespace-nowrap ${
                          isMasuk
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isMasuk ? '+' : '-'} {fmtRp(k.nominal)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold font-mono text-slate-900 dark:text-white whitespace-nowrap">
                        {fmtRp(k.saldo)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => {
                            if (window.confirm(`Hapus catatan transaksi ${k.keterangan}?`)) {
                              onDeleteKas(k.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                          title="Hapus Transaksi"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Transaksi Kas */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg shadow-2xl">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-600" /> Catat Transaksi Kas RT
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Transaksi *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jenis Transaksi *
                  </label>
                  <select
                    value={formData.jenis}
                    onChange={(e) => handleJenisChange(e.target.value as JenisKas)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    <option value="Masuk">Pemasukan (Masuk +)</option>
                    <option value="Keluar">Pengeluaran (Keluar -)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Kategori Kas ({formData.jenis}) *
                </label>
                <div className="space-y-2">
                  <select
                    value={isCustomKategori ? '__custom__' : formData.kategori}
                    onChange={(e) => handleKategoriSelect(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium"
                  >
                    {activeKategoriList.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                    <option value="__custom__">✨ + Tambah Kategori Kustom Baru...</option>
                  </select>

                  {isCustomKategori && (
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800 space-y-1 animate-in fade-in duration-150">
                      <label className="block font-semibold text-amber-900 dark:text-amber-200">
                        Ketik Nama Kategori Kustom:
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Perbaikan CCTV, Bazar UMKM..."
                        value={customKategoriName}
                        onChange={(e) => setCustomKategoriName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 text-slate-900 dark:text-slate-100"
                      />
                      <p className="text-[10px] text-amber-700 dark:text-amber-400">
                        Kategori ini akan otomatis tersimpan dalam daftar master kategori aplikasi.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nominal (Rupiah) *
                </label>
                <input
                  type="number"
                  required
                  min={1000}
                  step={1000}
                  value={formData.nominal}
                  onChange={(e) => setFormData({ ...formData, nominal: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Pihak Terkait (Penyetor / Penerima / Toko)
                </label>
                <input
                  type="text"
                  value={formData.pihakTerkait}
                  onChange={(e) => setFormData({ ...formData, pihakTerkait: e.target.value })}
                  placeholder="Contoh: Bpk. Joko, Toko Bangunan Berkah, Tim Satpam"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Keterangan Transaksi *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.keterangan}
                  onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                  placeholder="Rincian peruntukan transaksi kas"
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
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs"
                >
                  Simpan Transaksi Kas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

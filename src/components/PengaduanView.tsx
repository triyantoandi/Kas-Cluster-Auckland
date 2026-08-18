import React, { useState } from 'react';
import { LaporPengaduan, KategoriAduan, PrioritasAduan, StatusAduan, Warga } from '../types';
import { fmtDate } from '../data/storage';
import {
  AlertTriangle,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MessageSquare,
  AlertCircle,
  FileSpreadsheet,
  Printer,
  ChevronRight,
  ShieldCheck,
  Send,
  X,
  Trash2,
  ExternalLink
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface PengaduanViewProps {
  pengaduanList: LaporPengaduan[];
  wargaList: Warga[];
  onAddPengaduan: (aduan: Omit<LaporPengaduan, 'id' | 'tanggal' | 'status'>) => void;
  onUpdatePengaduan: (aduan: LaporPengaduan) => void;
  onDeletePengaduan: (id: string) => void;
}

export const PengaduanView: React.FC<PengaduanViewProps> = ({
  pengaduanList,
  wargaList,
  onAddPengaduan,
  onUpdatePengaduan,
  onDeletePengaduan
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterKategori, setFilterKategori] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAduan, setSelectedAduan] = useState<LaporPengaduan | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    namaPelapor: string;
    nomorRumah: string;
    noHp: string;
    kategori: KategoriAduan;
    prioritas: PrioritasAduan;
    lokasi: string;
    deskripsi: string;
  }>({
    namaPelapor: '',
    nomorRumah: '',
    noHp: '',
    kategori: 'Lampu Jalan / PJU',
    prioritas: 'Sedang',
    lokasi: '',
    deskripsi: ''
  });

  // Response Form State for Admin / RT
  const [tanggapanText, setTanggapanText] = useState('');
  const [statusUpdate, setStatusUpdate] = useState<StatusAduan>('Menunggu Respon');

  const filteredList = pengaduanList.filter((a) => {
    const matchSearch =
      a.namaPelapor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.lokasi.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.deskripsi.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.nomorRumah.toLowerCase().includes(searchTerm.toLowerCase());

    const matchKat = filterKategori === 'all' || a.kategori === filterKategori;
    const matchStat = filterStatus === 'all' || a.status === filterStatus;

    return matchSearch && matchKat && matchStat;
  });

  const handleOpenAdd = () => {
    setFormData({
      namaPelapor: '',
      nomorRumah: '',
      noHp: '',
      kategori: 'Lampu Jalan / PJU',
      prioritas: 'Sedang',
      lokasi: '',
      deskripsi: ''
    });
    setIsModalOpen(true);
  };

  const handleWargaSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = wargaList.find((w) => w.id === e.target.value);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        namaPelapor: selected.nama,
        nomorRumah: selected.nomorRumah || '',
        noHp: selected.noHp || ''
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaPelapor || !formData.lokasi || !formData.deskripsi) {
      alert('Nama pelapor, lokasi, dan deskripsi laporan wajib diisi.');
      return;
    }

    onAddPengaduan(formData);
    setIsModalOpen(false);
  };

  const handleOpenDetail = (aduan: LaporPengaduan) => {
    setSelectedAduan(aduan);
    setTanggapanText(aduan.tanggapanRT || '');
    setStatusUpdate(aduan.status);
  };

  const handleSaveResponse = () => {
    if (!selectedAduan) return;
    onUpdatePengaduan({
      ...selectedAduan,
      tanggapanRT: tanggapanText,
      status: statusUpdate,
      tanggalSelesai: statusUpdate === 'Selesai' ? new Date().toISOString().split('T')[0] : selectedAduan.tanggalSelesai
    });
    setSelectedAduan(null);
  };

  const exportToExcel = () => {
    const exportData = filteredList.map((a, index) => ({
      No: index + 1,
      Tanggal: a.tanggal,
      'Nama Pelapor': a.namaPelapor,
      'No. Rumah': a.nomorRumah,
      'No. WhatsApp': a.noHp,
      Kategori: a.kategori,
      Prioritas: a.prioritas,
      'Lokasi Masalah': a.lokasi,
      'Deskripsi Pengaduan': a.deskripsi,
      'Status Tindak Lanjut': a.status,
      'Tanggapan Pengurus RT': a.tanggapanRT || '-'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Pengaduan Warga');
    XLSX.writeFile(wb, `Laporan_Pengaduan_Auckland_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Lapor RT & Layanan Pengaduan Lingkungan
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pusat Pelaporan Kerusakan Fasum, Kebersihan, Keamanan & Aspirasi Warga Cluster Auckland
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportToExcel}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 text-xs font-semibold border border-emerald-200 dark:border-emerald-800 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Rekap</span>
          </button>

          <button
            id="btn-lapor-pengaduan"
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Kirim Laporan Baru</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500">Total Pengaduan</span>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
            {pengaduanList.length} <span className="text-xs font-normal text-slate-400">laporan</span>
          </p>
        </div>
        <div className="bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">Menunggu Respon</span>
          <p className="text-xl font-bold text-amber-700 dark:text-amber-300 mt-1">
            {pengaduanList.filter((a) => a.status === 'Menunggu Respon').length}{' '}
            <span className="text-xs font-normal text-slate-400">antrean</span>
          </p>
        </div>
        <div className="bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
          <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">Sedang Ditindak</span>
          <p className="text-xl font-bold text-blue-700 dark:text-blue-300 mt-1">
            {pengaduanList.filter((a) => a.status === 'Sedang Ditindaklanjuti').length}{' '}
            <span className="text-xs font-normal text-slate-400">proses</span>
          </p>
        </div>
        <div className="bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Selesai Ditangani</span>
          <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
            {pengaduanList.filter((a) => a.status === 'Selesai').length}{' '}
            <span className="text-xs font-normal text-slate-400">tuntas</span>
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari pelapor, lokasi, isi keluhan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div>
          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Semua Kategori Aduan</option>
            <option value="Lampu Jalan / PJU">Lampu Jalan / PJU</option>
            <option value="Kebersihan & Sampah">Kebersihan & Sampah</option>
            <option value="Saluran Air & Drainase">Saluran Air & Drainase</option>
            <option value="Keamanan & Ketertiban">Keamanan & Ketertiban</option>
            <option value="Fasilitas Umum & Taman">Fasilitas Umum & Taman</option>
            <option value="Kebisingan Lingkungan">Kebisingan Lingkungan</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        <div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Semua Status Tindak Lanjut</option>
            <option value="Menunggu Respon">Menunggu Respon</option>
            <option value="Sedang Ditindaklanjuti">Sedang Ditindaklanjuti</option>
            <option value="Selesai">Selesai</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredList.length === 0 ? (
          <div className="col-span-2 p-12 text-center bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 text-slate-400">
            Belum ada aduan atau laporan warga yang sesuai filter.
          </div>
        ) : (
          filteredList.map((a) => (
            <div
              key={a.id}
              className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div>
                {/* Meta Header */}
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {a.kategori}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        a.prioritas === 'Darurat'
                          ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 animate-pulse'
                          : a.prioritas === 'Tinggi'
                          ? 'bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
                      }`}
                    >
                      Prioritas: {a.prioritas}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      a.status === 'Selesai'
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                        : a.status === 'Sedang Ditindaklanjuti'
                        ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                        : a.status === 'Ditolak'
                        ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                        : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {a.status === 'Selesai' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    {a.status}
                  </span>
                </div>

                {/* Pelapor Info */}
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>
                    Oleh: <strong className="text-slate-800 dark:text-slate-200">{a.namaPelapor}</strong> (Rumah {a.nomorRumah})
                  </span>
                  <span>{fmtDate(a.tanggal)}</span>
                </div>

                {/* Lokasi */}
                <div className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1.5 flex items-center gap-1">
                  <span>📍 Lokasi: {a.lokasi}</span>
                </div>

                {/* Deskripsi */}
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  {a.deskripsi}
                </p>

                {/* Tanggapan Pengurus RT */}
                {a.tanggapanRT && (
                  <div className="mt-3 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/80 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300 mb-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Tanggapan Pengurus RT:</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {a.tanggapanRT}
                    </p>
                  </div>
                )}
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <a
                  href={`https://wa.me/${a.noHp.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Hubungi Pelapor ({a.noHp})</span>
                </a>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenDetail(a)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition-opacity flex items-center gap-1"
                  >
                    <span>Tindak Lanjut</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm('Hapus laporan aduan ini?')) {
                        onDeletePengaduan(a.id);
                      }
                    }}
                    className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                    title="Hapus Laporan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Buat Laporan Baru */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-[#161C24] rounded-2xl max-w-lg w-full border border-slate-200/90 dark:border-slate-800/90 shadow-2xl p-6 my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Formulir Pengaduan / Aspirasi Warga
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Pilih Data Warga Terdaftar (Opsional Cepat):
                </label>
                <select
                  onChange={handleWargaSelect}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                >
                  <option value="">-- Pilih dari Daftar Warga Auckland --</option>
                  {wargaList.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.nama} (Blok {w.nomorRumah || '-'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Pelapor *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.namaPelapor}
                    onChange={(e) => setFormData({ ...formData, namaPelapor: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    placeholder="Contoh: Bpk. Agus Wijaya"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Blok & No. Rumah *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nomorRumah}
                    onChange={(e) => setFormData({ ...formData, nomorRumah: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    placeholder="Contoh: B2/05"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    No. WhatsApp Aktif
                  </label>
                  <input
                    type="text"
                    value={formData.noHp}
                    onChange={(e) => setFormData({ ...formData, noHp: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    placeholder="08123456789"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tingkat Prioritas
                  </label>
                  <select
                    value={formData.prioritas}
                    onChange={(e) => setFormData({ ...formData, prioritas: e.target.value as PrioritasAduan })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Rendah">Rendah (Saran / Masukan)</option>
                    <option value="Sedang">Sedang (Perlu Perbaikan Biasa)</option>
                    <option value="Tinggi">Tinggi (Mendesak / Gangguan)</option>
                    <option value="Darurat">Darurat (Bahaya Keamanan / Bencana)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Kategori Masalah
                  </label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value as KategoriAduan })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Lampu Jalan / PJU">Lampu Jalan / PJU</option>
                    <option value="Kebersihan & Sampah">Kebersihan & Sampah</option>
                    <option value="Saluran Air & Drainase">Saluran Air & Drainase</option>
                    <option value="Keamanan & Ketertiban">Keamanan & Ketertiban</option>
                    <option value="Fasilitas Umum & Taman">Fasilitas Umum & Taman</option>
                    <option value="Kebisingan Lingkungan">Kebisingan Lingkungan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Lokasi Detail Titik Masalah *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lokasi}
                    onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    placeholder="Misal: Depan Pos Satpam / Blok C"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Uraian Detail Keluhan & Kebutuhan *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  placeholder="Jelaskan kondisi kerusakan atau masukan Anda secara jelas..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-200"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Laporan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tindak Lanjut Pengurus RT */}
      {selectedAduan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-[#161C24] rounded-2xl max-w-lg w-full border border-slate-200/90 dark:border-slate-800/90 shadow-2xl p-6 my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Tindak Lanjut & Tanggapan Pengurus RT
                </h3>
              </div>
              <button
                onClick={() => setSelectedAduan(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                <p>
                  <strong>Pelapor:</strong> {selectedAduan.namaPelapor} (Rumah {selectedAduan.nomorRumah})
                </p>
                <p>
                  <strong>Lokasi:</strong> {selectedAduan.lokasi}
                </p>
                <p>
                  <strong>Isi Laporan:</strong> {selectedAduan.deskripsi}
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Update Status Penanganan:
                </label>
                <select
                  value={statusUpdate}
                  onChange={(e) => setStatusUpdate(e.target.value as StatusAduan)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
                >
                  <option value="Menunggu Respon">Menunggu Respon</option>
                  <option value="Sedang Ditindaklanjuti">Sedang Ditindaklanjuti (Proses Pengerjaan)</option>
                  <option value="Selesai">Selesai (Sudah Tuntas Dikerjakan)</option>
                  <option value="Ditolak">Ditolak / Di luar Kewenangan RT</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Tanggapan Resmi / Catatan Tindak Lanjut:
                </label>
                <textarea
                  rows={4}
                  value={tanggapanText}
                  onChange={(e) => setTanggapanText(e.target.value)}
                  placeholder="Contoh: Petugas kebersihan telah dikerahkan / Lampu telah diganti baru oleh teknisi PLN..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => setSelectedAduan(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveResponse}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs transition-colors"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

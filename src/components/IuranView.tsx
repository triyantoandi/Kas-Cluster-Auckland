import React, { useState } from 'react';
import {
  Banknote,
  Plus,
  CheckCircle,
  Clock,
  MessageCircle,
  FileSpreadsheet,
  Printer,
  Trash2,
  Search,
  CheckCheck,
  Send,
  Sparkles,
  Receipt,
  Home,
  AlertCircle,
  Share2,
  Calendar,
  Tag,
  PlusCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import * as XLSX from 'xlsx';
import { IuranWarga, MetodeBayar, StatusIuran, Warga, AppConfig } from '../types';
import { fmtRp, fmtDate } from '../data/storage';
import { KwitansiModal } from './KwitansiModal';

interface IuranViewProps {
  iuranList: IuranWarga[];
  wargaList: Warga[];
  onAddIuran: (i: Omit<IuranWarga, 'id'>) => void;
  onMarkLunas: (id: string, tanggal: string) => void;
  onDeleteIuran: (id: string) => void;
  config?: AppConfig;
  onAddCustomJenisIuran?: (nama: string, nominal: number) => void;
}

export const IuranView: React.FC<IuranViewProps> = ({
  iuranList,
  wargaList,
  onAddIuran,
  onMarkLunas,
  onDeleteIuran,
  config,
  onAddCustomJenisIuran
}) => {
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterRumah, setFilterRumah] = useState<string>('all');
  const [filterJenisIuran, setFilterJenisIuran] = useState<string>('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedKwitansi, setSelectedKwitansi] = useState<IuranWarga | null>(null);

  // Multi-month duration state in form
  const [durasiBulan, setDurasiBulan] = useState<number>(1);

  // Custom Iuran option toggle
  const [isCustomJenis, setIsCustomJenis] = useState(false);
  const [customJenisName, setCustomJenisName] = useState('');

  const defaultJenisList = config?.jenisIuranList || [
    { id: 'ji-1', nama: 'IPL Bulanan (Kebersihan & Keamanan)', nominalDefault: 150000 },
    { id: 'ji-2', nama: 'Iuran Sampah & Kebersihan', nominalDefault: 50000 },
    { id: 'ji-3', nama: 'Iuran Keamanan / Satpam', nominalDefault: 75000 },
    { id: 'ji-4', nama: 'Iuran HUT RI / Agustusan', nominalDefault: 100000 },
    { id: 'ji-5', nama: 'Iuran Sosial & Kematian', nominalDefault: 25000 }
  ];

  const initialForm = {
    nama: '',
    nomorRumah: '',
    noHp: '',
    bulan: currentMonth,
    tahun: currentYear,
    jenisIuran: defaultJenisList[0]?.nama || 'IPL Bulanan (Kebersihan & Keamanan)',
    nominal: defaultJenisList[0]?.nominalDefault || 150000,
    metodeBayar: 'QRIS' as MetodeBayar,
    status: 'Lunas' as StatusIuran,
    tanggalBayar: new Date().toISOString().split('T')[0],
    catatan: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const handleSelectJenisIuran = (val: string) => {
    if (val === '__custom__') {
      setIsCustomJenis(true);
      setFormData({
        ...formData,
        jenisIuran: customJenisName || 'Iuran Kegiatan Khusus'
      });
    } else {
      setIsCustomJenis(false);
      const matched = defaultJenisList.find((j) => j.nama === val);
      const baseNominal = matched ? matched.nominalDefault : 150000;
      setFormData({
        ...formData,
        jenisIuran: val,
        nominal: baseNominal * durasiBulan
      });
    }
  };

  const handleSelectWarga = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const w = wargaList.find((item) => item.nama === e.target.value);
    if (w) {
      setFormData({
        ...formData,
        nama: w.nama,
        nomorRumah: w.nomorRumah || w.alamat,
        noHp: w.noHp
      });
    }
  };

  const handleDurasiChange = (months: number) => {
    setDurasiBulan(months);
    const matched = defaultJenisList.find((j) => j.nama === formData.jenisIuran);
    const unitPrice = matched ? matched.nominalDefault : Math.round(formData.nominal / (durasiBulan || 1));
    setFormData((prev) => ({
      ...prev,
      nominal: unitPrice * months
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama || !formData.nominal) {
      alert('Nama warga dan nominal iuran wajib diisi.');
      return;
    }

    const finalJenis = isCustomJenis ? (customJenisName.trim() || 'Iuran Kegiatan Khusus') : formData.jenisIuran;

    // If new custom iuran was entered, register it to config
    if (isCustomJenis && customJenisName.trim() && onAddCustomJenisIuran) {
      onAddCustomJenisIuran(customJenisName.trim(), Math.round(formData.nominal / durasiBulan));
    }

    const unitNominal = Math.round(formData.nominal / durasiBulan);

    if (durasiBulan > 1) {
      // Create multi-month records
      for (let i = 0; i < durasiBulan; i++) {
        let b = formData.bulan + i;
        let y = formData.tahun;
        if (b > 12) {
          b = b - 12;
          y = y + 1;
        }
        onAddIuran({
          nama: formData.nama,
          nomorRumah: formData.nomorRumah,
          noHp: formData.noHp,
          bulan: b,
          tahun: y,
          jenisIuran: finalJenis,
          nominal: unitNominal,
          metodeBayar: formData.metodeBayar,
          status: formData.status,
          tanggalBayar: formData.tanggalBayar,
          catatan: `Paket ${durasiBulan} Bulan - ${finalJenis} (${formData.catatan || 'Lunas'})`
        });
      }
    } else {
      onAddIuran({
        ...formData,
        jenisIuran: finalJenis
      });
    }

    setIsModalOpen(false);
    setIsCustomJenis(false);
    setCustomJenisName('');

    if (formData.status === 'Lunas') {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
    }
  };

  const handleLunasAction = (id: string, nama: string) => {
    const today = new Date().toISOString().split('T')[0];
    onMarkLunas(id, today);
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // Month names
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  // Filtering
  const filteredList = iuranList.filter((i) => {
    const matchMonth = selectedMonth === 0 || i.bulan === selectedMonth;
    const matchYear = selectedYear === 0 || i.tahun === selectedYear;
    const matchStatus = filterStatus === 'all' || i.status === filterStatus;
    const matchRumah = filterRumah === 'all' || i.nomorRumah === filterRumah;
    const matchJenis = filterJenisIuran === 'all' || (i.jenisIuran || 'IPL Bulanan (Kebersihan & Keamanan)') === filterJenisIuran;
    const matchSearch =
      i.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.nomorRumah && i.nomorRumah.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (i.jenisIuran && i.jenisIuran.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchMonth && matchYear && matchStatus && matchRumah && matchJenis && matchSearch;
  });

  // Calculate totals
  const totalNominal = filteredList.reduce((acc, curr) => acc + curr.nominal, 0);
  const lunasList = filteredList.filter((i) => i.status === 'Lunas');
  const totalLunasNominal = lunasList.reduce((acc, curr) => acc + curr.nominal, 0);
  const totalBelumNominal = totalNominal - totalLunasNominal;
  const lunasCount = lunasList.length;
  const belumCount = filteredList.length - lunasCount;

  // Extract unique house numbers & unique Jenis for filter dropdowns
  const uniqueHouses = Array.from(
    new Set(iuranList.map((i) => i.nomorRumah).filter(Boolean))
  ).sort();

  const uniqueJenisIuran = Array.from(
    new Set([
      ...defaultJenisList.map((j) => j.nama),
      ...iuranList.map((i) => i.jenisIuran || 'IPL Bulanan (Kebersihan & Keamanan)')
    ])
  );

  // WhatsApp Message Generator
  const getWaLink = (i: IuranWarga) => {
    if (!i.noHp) return '#';
    const cleanHp = i.noHp.replace(/\D/g, '');
    const phoneWithCountry = cleanHp.startsWith('0')
      ? '62' + cleanHp.slice(1)
      : cleanHp.startsWith('62')
      ? cleanHp
      : '62' + cleanHp;

    const clusterName = config?.namaCluster || 'Cluster Auckland';
    const rtRwText = config ? `RT ${config.nomorRT} / RW ${config.nomorRW}` : 'RT 01 / RW 05';
    const jName = i.jenisIuran || 'IPL Bulanan (Kebersihan & Keamanan)';

    const text =
      `Halo Bapak/Ibu ${i.nama} (${i.nomorRumah || clusterName}),\n\n` +
      `Informasi tagihan ${jName} periode ${monthNames[i.bulan - 1]} ${i.tahun} sebesar ${fmtRp(i.nominal)} status: *${i.status.toUpperCase()}*.\n` +
      `Pembayaran dapat dilakukan via Transfer / QRIS Pengurus ${rtRwText} ${clusterName}. Terima kasih banyak atas kerja sama dan partisipasinya 🙏`;

    return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(text)}`;
  };

  // Broadcast Unpaid
  const broadcastUnpaidWA = () => {
    const unpaid = filteredList.filter((i) => i.status === 'Belum Lunas');
    if (unpaid.length === 0) {
      alert('Semua iuran pada filter saat ini sudah lunas! Tidak ada tunggakan.');
      return;
    }
    const clusterName = config?.namaCluster || 'Cluster Auckland';
    const rtRwText = config ? `RT ${config.nomorRT} / RW ${config.nomorRW}` : 'RT 01 / RW 05';
    const names = unpaid.map((u) => `• ${u.nama} (${u.nomorRumah || '-'}) - ${u.jenisIuran || 'IPL'}: ${fmtRp(u.nominal)}`).join('\n');
    const text = `*PENGINGAT IURAN WARGA ${rtRwText.toUpperCase()} ${clusterName.toUpperCase()}*\n` +
      `Periode: ${monthNames[selectedMonth - 1] || 'Bulan Ini'} ${selectedYear}\n\n` +
      `Bagi warga yang belum melakukan pelunasan iuran, dimohon konfirmasi ke Bendahara:\n` +
      `${names}\n\n` +
      `Pembayaran via QRIS / Transfer Bank / Tunai. Terima kasih atas pengertian dan partisipasi aktif seluruh warga.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Export to Excel
  const handleExportExcel = () => {
    const dataToExport = filteredList.map((i, idx) => ({
      No: idx + 1,
      'Nama Warga': i.nama,
      'No. Rumah': i.nomorRumah || '-',
      'No. HP': i.noHp || '-',
      'Jenis Iuran': i.jenisIuran || 'IPL Bulanan',
      Bulan: monthNames[i.bulan - 1],
      Tahun: i.tahun,
      'Nominal (Rp)': i.nominal,
      'Metode Pembayaran': i.metodeBayar,
      Status: i.status,
      'Tanggal Bayar': i.tanggalBayar ? fmtDate(i.tanggalBayar) : '-',
      Catatan: i.catatan || '-'
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data_Iuran');
    XLSX.writeFile(wb, `Laporan_Iuran_${config?.namaCluster || 'Auckland'}_${selectedYear}_Bln_${selectedMonth}.xlsx`);
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
            <Banknote className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Pencatatan Iuran Warga & Tagihan
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pengelolaan IPL, Iuran Kegiatan, dan Tagihan Warga {config?.namaCluster || 'Cluster Auckland'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={broadcastUnpaidWA}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 text-xs font-semibold border border-amber-200 dark:border-amber-800 transition-colors"
            title="Kirim Pesan Pengingat ke Grup WA"
          >
            <Share2 className="w-4 h-4" />
            <span>Broadcast Tagihan WA</span>
          </button>

          <button
            onClick={handleExportExcel}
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
            <span>Cetak Data</span>
          </button>

          <button
            id="btn-catat-iuran"
            onClick={() => {
              setDurasiBulan(1);
              setIsCustomJenis(false);
              setCustomJenisName('');
              setFormData({
                ...initialForm,
                jenisIuran: defaultJenisList[0]?.nama || 'IPL Bulanan (Kebersihan & Keamanan)',
                nominal: defaultJenisList[0]?.nominalDefault || 150000
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Iuran</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Iuran Terkumpul
            </p>
            <h4 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {fmtRp(totalLunasNominal)}
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {lunasCount} Transaksi Sudah Bayar
            </p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl text-emerald-600 dark:text-emerald-400">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Tunggakan / Belum Lunas
            </p>
            <h4 className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-1">
              {fmtRp(totalBelumNominal)}
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {belumCount} Tagihan Belum Lunas
            </p>
          </div>
          <div className="p-3 bg-amber-50 dark:bg-amber-950/60 rounded-xl text-amber-600 dark:text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Tingkat Kepatuhan
            </p>
            <h4 className="text-xl font-bold text-purple-600 dark:text-purple-400 mt-1">
              {filteredList.length > 0 ? Math.round((lunasCount / filteredList.length) * 100) : 100}%
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Periode {selectedMonth === 0 ? 'Semua Bulan' : monthNames[selectedMonth - 1]} {selectedYear}
            </p>
          </div>
          <div className="p-3 bg-purple-50 dark:bg-purple-950/60 rounded-xl text-purple-600 dark:text-purple-400">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="relative sm:col-span-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama, rumah..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <select
            value={filterJenisIuran}
            onChange={(e) => setFilterJenisIuran(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
          >
            <option value="all">Semua Jenis Iuran</option>
            {uniqueJenisIuran.map((ji) => (
              <option key={ji} value={ji}>
                {ji}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
          >
            <option value={0}>Semua Bulan</option>
            {monthNames.map((m, idx) => (
              <option key={idx + 1} value={idx + 1}>
                Bulan: {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Semua Status (Lunas & Belum)</option>
            <option value="Lunas">Hanya Lunas</option>
            <option value="Belum Lunas">Hanya Belum Lunas</option>
          </select>
        </div>

        <div>
          <select
            value={filterRumah}
            onChange={(e) => setFilterRumah(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
          >
            <option value="all">Semua No. Rumah</option>
            {uniqueHouses.map((h) => (
              <option key={h} value={h}>
                Rumah: {h}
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
                <th className="px-4 py-3.5">Periode</th>
                <th className="px-4 py-3.5">Nama Warga</th>
                <th className="px-4 py-3.5">Jenis Iuran / Kegiatan</th>
                <th className="px-4 py-3.5">No Rumah / HP</th>
                <th className="px-4 py-3.5 text-right">Nominal</th>
                <th className="px-4 py-3.5">Metode Bayar</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Tanggal Bayar</th>
                <th className="px-4 py-3.5 text-center">Aksi & Kwitansi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                    Tidak ada data iuran yang sesuai kriteria.
                  </td>
                </tr>
              ) : (
                filteredList.map((i) => {
                  const isLunas = i.status === 'Lunas';
                  return (
                    <tr
                      key={i.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {monthNames[i.bulan - 1]} {i.tahun}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100">
                        {i.nama}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-medium text-[11px] border border-purple-200/50 dark:border-purple-800/50">
                          <Tag className="w-3 h-3" />
                          {i.jenisIuran || 'IPL Bulanan'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {i.nomorRumah || '-'}
                        </p>
                        {i.noHp && (
                          <p className="text-[11px] text-slate-400">{i.noHp}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-bold font-mono text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        {fmtRp(i.nominal)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[11px]">
                          {i.metodeBayar}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                            isLunas
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {isLunas ? <CheckCheck className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {i.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium whitespace-nowrap">
                        {i.tanggalBayar ? fmtDate(i.tanggalBayar) : '-'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {isLunas ? (
                            <button
                              onClick={() => setSelectedKwitansi(i)}
                              title="Lihat & Cetak Kwitansi Digital"
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold text-[11px] flex items-center gap-1 hover:bg-emerald-100 transition-colors"
                            >
                              <Receipt className="w-3.5 h-3.5" /> Kwitansi
                            </button>
                          ) : (
                            <button
                              onClick={() => handleLunasAction(i.id, i.nama)}
                              title="Tandai Lunas"
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs transition-colors"
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> Lunas
                            </button>
                          )}

                          {i.noHp && (
                            <a
                              href={getWaLink(i)}
                              target="_blank"
                              rel="noreferrer"
                              title="Kirim Pesan / Pengingat WhatsApp"
                              className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          )}

                          <button
                            onClick={() => {
                              if (window.confirm(`Hapus catatan iuran ${i.nama}?`)) {
                                onDeleteIuran(i.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                            title="Hapus Data"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Catat Iuran */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/90 dark:border-slate-800/90 w-full max-w-lg shadow-2xl p-6 my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Banknote className="w-5 h-5 text-emerald-600" /> Catat Pembayaran Iuran Warga
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {/* Jenis Iuran Selection & Custom Option */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Jenis Iuran / Tagihan Kegiatan *
                </label>
                <div className="space-y-2">
                  <select
                    value={isCustomJenis ? '__custom__' : formData.jenisIuran}
                    onChange={(e) => handleSelectJenisIuran(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200 font-semibold"
                  >
                    {defaultJenisList.map((ji) => (
                      <option key={ji.id} value={ji.nama}>
                        {ji.nama} (Default: {fmtRp(ji.nominalDefault)})
                      </option>
                    ))}
                    <option value="__custom__">✨ + Tambah Jenis Iuran Baru / Kustom...</option>
                  </select>

                  {isCustomJenis && (
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800 space-y-2 animate-in fade-in duration-150">
                      <label className="block font-semibold text-amber-900 dark:text-amber-200">
                        Ketik Nama Jenis Iuran Kustom Anda:
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Iuran Fogging Nyamuk, Iuran Pintu Gerbang..."
                        value={customJenisName}
                        onChange={(e) => setCustomJenisName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 text-slate-900 dark:text-slate-100 font-medium"
                      />
                      <p className="text-[11px] text-amber-700 dark:text-amber-400">
                        Jenis iuran kustom ini akan otomatis tersimpan dalam daftar pilihan aplikasi.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Multi-month package choice */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Pilihan Paket Periode Pembayaran:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { m: 1, label: '1 Bulan' },
                    { m: 3, label: '3 Bulan' },
                    { m: 6, label: '6 Bulan' },
                    { m: 12, label: '1 Tahun' }
                  ].map((pkg) => (
                    <button
                      key={pkg.m}
                      type="button"
                      onClick={() => handleDurasiChange(pkg.m)}
                      className={`p-2 rounded-xl text-center border transition-all ${
                        durasiBulan === pkg.m
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <p className="text-xs font-bold">{pkg.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Bulan Mulai Iuran *
                  </label>
                  <select
                    value={formData.bulan}
                    onChange={(e) => setFormData({ ...formData, bulan: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
                  >
                    {monthNames.map((m, idx) => (
                      <option key={idx + 1} value={idx + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tahun Iuran *
                  </label>
                  <input
                    type="number"
                    value={formData.tahun}
                    onChange={(e) => setFormData({ ...formData, tahun: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Pilih dari Warga Terdaftar (Otomatis Isi Data)
                </label>
                <select
                  onChange={handleSelectWarga}
                  className="w-full px-3 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200"
                >
                  <option value="">-- Pilih Warga {config?.namaCluster || 'Cluster Auckland'} --</option>
                  {wargaList.map((w) => (
                    <option key={w.id} value={w.nama}>
                      {w.nama} - {w.nomorRumah || w.alamat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Pembayar / Warga *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nomor Rumah / Blok
                  </label>
                  <input
                    type="text"
                    value={formData.nomorRumah}
                    onChange={(e) => setFormData({ ...formData, nomorRumah: e.target.value })}
                    placeholder="Contoh: A1/12"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nominal Total (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={1000}
                    value={formData.nominal}
                    onChange={(e) => setFormData({ ...formData, nominal: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Metode Pembayaran
                  </label>
                  <select
                    value={formData.metodeBayar}
                    onChange={(e) => setFormData({ ...formData, metodeBayar: e.target.value as MetodeBayar })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    <option value="QRIS">QRIS RT</option>
                    <option value="Transfer Bank">Transfer Bank (BCA / Mandiri)</option>
                    <option value="Tunai">Tunai / Cash</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status Pembayaran
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as StatusIuran })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    <option value="Lunas">Lunas (Selesai)</option>
                    <option value="Belum Lunas">Belum Lunas (Menunggu)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Bayar
                  </label>
                  <input
                    type="date"
                    value={formData.tanggalBayar}
                    onChange={(e) => setFormData({ ...formData, tanggalBayar: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>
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
                  Simpan Iuran Warga
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Kwitansi Modal Popup */}
      {selectedKwitansi && (
        <KwitansiModal
          iuran={selectedKwitansi}
          config={config}
          onClose={() => setSelectedKwitansi(null)}
        />
      )}
    </div>
  );
};

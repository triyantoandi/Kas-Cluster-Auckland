import React, { useState } from 'react';
import {
  Users,
  CreditCard,
  Wallet,
  Banknote,
  TrendingUp,
  Megaphone,
  Calendar,
  FilePlus,
  PlusCircle,
  Clock,
  MapPin,
  ChevronRight,
  ShieldAlert,
  AlertTriangle,
  Package,
  PhoneCall,
  Search,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Home
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import {
  Warga,
  KartuKeluarga,
  KasTransaksi,
  IuranWarga,
  Pengumuman,
  Agenda,
  LaporPengaduan,
  PeminjamanInventaris
} from '../types';
import { fmtRp, fmtDate } from '../data/storage';

interface DashboardViewProps {
  wargaList: Warga[];
  kkList: KartuKeluarga[];
  kasList: KasTransaksi[];
  iuranList: IuranWarga[];
  pengumumanList: Pengumuman[];
  agendaList: Agenda[];
  pengaduanList?: LaporPengaduan[];
  peminjamanList?: PeminjamanInventaris[];
  onNavigate: (page: string) => void;
  onOpenQuickModal: (type: 'warga' | 'surat' | 'kas' | 'iuran') => void;
  onOpenEmergencyModal?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  wargaList,
  kkList,
  kasList,
  iuranList,
  pengumumanList,
  agendaList,
  pengaduanList = [],
  peminjamanList = [],
  onNavigate,
  onOpenQuickModal,
  onOpenEmergencyModal
}) => {
  // Quick house unit search state
  const [searchRumah, setSearchRumah] = useState('');
  const [selectedHouseResult, setSelectedHouseResult] = useState<{
    warga: Warga[];
    iuran: IuranWarga[];
  } | null>(null);

  // Aggregate stats
  const totalWarga = wargaList.length;
  const wargaL = wargaList.filter((w) => w.jk === 'Laki-laki').length;
  const wargaP = wargaList.filter((w) => w.jk === 'Perempuan').length;
  const totalKK = kkList.length;

  const currentSaldo = kasList.length > 0 ? kasList[kasList.length - 1].saldo : 0;

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const iuranBulanIni = iuranList
    .filter((i) => i.bulan === currentMonth && i.tahun === currentYear && i.status === 'Lunas')
    .reduce((acc, curr) => acc + curr.nominal, 0);

  const iuranLunasCount = iuranList.filter(
    (i) => i.bulan === currentMonth && i.tahun === currentYear && i.status === 'Lunas'
  ).length;
  const iuranTotalCount = iuranList.filter(
    (i) => i.bulan === currentMonth && i.tahun === currentYear
  ).length;

  // Chart Data: Demografi Gender
  const genderData = [
    { name: 'Laki-laki', value: wargaL, color: '#0ea5e9' },
    { name: 'Perempuan', value: wargaP, color: '#ec4899' }
  ];

  // Chart Data: Kas Flow
  const totalKasMasuk = kasList.filter((k) => k.jenis === 'Masuk').reduce((s, k) => s + k.nominal, 0);
  const totalKasKeluar = kasList.filter((k) => k.jenis === 'Keluar').reduce((s, k) => s + k.nominal, 0);

  const cashFlowData = [
    { name: 'Total Masuk', nominal: totalKasMasuk, fill: '#10b981' },
    { name: 'Total Keluar', nominal: totalKasKeluar, fill: '#f43f5e' }
  ];

  const recentPengumuman = pengumumanList.slice(0, 3);
  const recentAgenda = agendaList.slice(0, 3);

  // Community Active Items
  const pendingAduan = pengaduanList.filter((a) => a.status !== 'Selesai');
  const activePinjam = peminjamanList.filter((p) => p.status === 'Dipinjam / Disetujui');

  const handleSearchRumah = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchRumah.trim()) {
      setSelectedHouseResult(null);
      return;
    }
    const query = searchRumah.trim().toLowerCase();
    const matchedWarga = wargaList.filter(
      (w) =>
        (w.nomorRumah && w.nomorRumah.toLowerCase().includes(query)) ||
        w.alamat.toLowerCase().includes(query) ||
        w.nama.toLowerCase().includes(query)
    );
    const matchedIuran = iuranList.filter(
      (i) =>
        (i.nomorRumah && i.nomorRumah.toLowerCase().includes(query)) ||
        i.nama.toLowerCase().includes(query)
    );

    setSelectedHouseResult({
      warga: matchedWarga,
      iuran: matchedIuran
    });
  };

  return (
    <div className="space-y-6">
      {/* Auckland Cluster Welcome & Emergency SOS Banner */}
      <div className="bg-linear-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-emerald-900/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Sistem Informasi Mandiri RT 01 / RW 05
          </div>
          <h2 className="text-2xl font-black tracking-tight">
            Cluster Auckland Digital Portal
          </h2>
          <p className="text-xs text-slate-300 max-w-xl mt-1 leading-relaxed">
            Transparansi Kas, Rekap Iuran Real-Time, Pengaduan Lingkungan, dan Peminjaman Inventaris Fasilitas Terintegrasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenEmergencyModal && (
            <button
              onClick={onOpenEmergencyModal}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-lg transition-all border border-rose-500/50 hover:scale-105"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>SOS & Pos Satpam 24 Jam</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('lapor')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 backdrop-blur-xs transition-colors"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Lapor Aduan RT</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        {/* Total Warga */}
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60">
                Kependudukan
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-2">
                Total Warga
              </p>
              <h3 id="stat-warga" className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {totalWarga} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">Jiwa</span>
              </h3>
            </div>
            <div className="p-3 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
            <span className="font-medium text-sky-600 dark:text-sky-400">👨 {wargaL} Laki-laki</span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="font-medium text-pink-600 dark:text-pink-400">👩 {wargaP} Perempuan</span>
          </div>
        </div>

        {/* Kepala Keluarga */}
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200/60 dark:border-cyan-800/60">
                Keluarga
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-2">
                Kepala Keluarga (KK)
              </p>
              <h3 id="stat-kk" className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {totalKK} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">Keluarga</span>
              </h3>
            </div>
            <div className="p-3 bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-2xl">
              <CreditCard className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
            <span>Rata-rata 3.2 jiwa/KK</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Cluster Auckland</span>
          </div>
        </div>

        {/* Saldo Kas RT */}
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60">
                Keuangan
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-2">
                Saldo Kas RT
              </p>
              <h3 id="stat-kas" className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtRp(currentSaldo)}
              </h3>
            </div>
            <div className="p-3 bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-2xl">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
              <TrendingUp className="w-3.5 h-3.5" /> Transparansi Kas
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Buku Kas Aktif</span>
          </div>
        </div>

        {/* Iuran Bulan Ini */}
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                Iuran (IPL)
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-2">
                Iuran Bulan Ini
              </p>
              <h3 id="stat-iuran" className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtRp(iuranBulanIni)}
              </h3>
            </div>
            <div className="p-3 bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <Banknote className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
            <span>
              {iuranLunasCount} dari {iuranTotalCount || totalKK} KK Lunas
            </span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {iuranTotalCount > 0 ? Math.round((iuranLunasCount / iuranTotalCount) * 100) : 100}%
            </span>
          </div>
        </div>
      </div>

      {/* Quick Portal Cek Tagihan & Profil Rumah Auckland */}
      <div className="p-5 bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Home className="w-4 h-4 text-emerald-600" />
              Pencarian Cepat Rumah & Status Tagihan Warga
            </h4>
            <p className="text-xs text-slate-500">
              Ketik Blok/Nomor Rumah (misal: B2/05, A1/12) atau Nama Warga untuk melihat status IPL
            </p>
          </div>
        </div>

        <form onSubmit={handleSearchRumah} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchRumah}
              onChange={(e) => setSearchRumah(e.target.value)}
              placeholder="Cari Blok / No. Rumah (misal: B2/05) atau Nama Warga..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
          >
            Cek Rumah
          </button>
        </form>

        {/* Search Results Drawer */}
        {selectedHouseResult && (
          <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Hasil Pencarian "{searchRumah}":
              </span>
              <button
                onClick={() => setSelectedHouseResult(null)}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                ✕ Tutup
              </button>
            </div>

            {selectedHouseResult.warga.length === 0 && selectedHouseResult.iuran.length === 0 ? (
              <p className="text-xs text-slate-500">Tidak ditemukan data warga dengan kata kunci tersebut.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Warga Info */}
                <div className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <h5 className="font-bold text-slate-800 dark:text-slate-200 mb-1">
                    👤 Penghuni Terdaftar ({selectedHouseResult.warga.length}):
                  </h5>
                  <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                    {selectedHouseResult.warga.map((w) => (
                      <li key={w.id}>
                        • <strong>{w.nama}</strong> ({w.shdk}) - Rumah {w.nomorRumah || w.alamat} ({w.statusTinggal})
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Iuran Info */}
                <div className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <h5 className="font-bold text-slate-800 dark:text-slate-200 mb-1">
                    💳 Rekap Tagihan IPL ({selectedHouseResult.iuran.length}):
                  </h5>
                  <div className="space-y-1">
                    {selectedHouseResult.iuran.slice(0, 3).map((i) => (
                      <div key={i.id} className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                        <span>Bulan {i.bulan}/{i.tahun}</span>
                        <span
                          className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                            i.status === 'Lunas'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {i.status} ({fmtRp(i.nominal)})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Action Buttons Bento Card */}
      <div className="p-5 bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Aksi Cepat Layanan RT
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">Shortcut Pengurus</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => onOpenQuickModal('kas')}
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 font-semibold text-xs transition-all border border-emerald-200/60 dark:border-emerald-800/60"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Catat Kas RT</span>
          </button>

          <button
            onClick={() => onOpenQuickModal('surat')}
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 font-semibold text-xs transition-all border border-blue-200/60 dark:border-blue-800/60"
          >
            <FilePlus className="w-4 h-4" />
            <span>Buat Surat Pengantar</span>
          </button>

          <button
            onClick={() => onOpenQuickModal('iuran')}
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 hover:bg-purple-100 font-semibold text-xs transition-all border border-purple-200/60 dark:border-purple-800/60"
          >
            <Banknote className="w-4 h-4" />
            <span>Catat Iuran IPL</span>
          </button>

          <button
            onClick={() => onOpenQuickModal('warga')}
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 font-semibold text-xs transition-all border border-amber-200/60 dark:border-amber-800/60"
          >
            <Users className="w-4 h-4" />
            <span>Tambah Warga</span>
          </button>
        </div>
      </div>

      {/* Community Status: Aduan Terkini & Peminjaman Fasilitas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Aduan Warga Aktif */}
        <div className="bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                  Aduan & Laporan Warga ({pendingAduan.length} Antrean)
                </h4>
              </div>
              <button
                onClick={() => onNavigate('lapor')}
                className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center"
              >
                Kelola Aduan <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {pendingAduan.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  ✨ Semua pengaduan warga telah tuntas ditindaklanjuti!
                </p>
              ) : (
                pendingAduan.slice(0, 3).map((a) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {a.namaPelapor} (Rumah {a.nomorRumah})
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        {a.status}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 line-clamp-1">
                      📍 {a.lokasi} - {a.deskripsi}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Peminjaman Fasilitas Aktif */}
        <div className="bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-teal-100 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400">
                  <Package className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                  Fasilitas & Sarana Dipinjam ({activePinjam.length} Aktif)
                </h4>
              </div>
              <button
                onClick={() => onNavigate('inventaris')}
                className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center"
              >
                Inventaris <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {activePinjam.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  Seluruh inventaris dan alat warga saat ini berada di gudang RT.
                </p>
              ) : (
                activePinjam.slice(0, 3).map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {p.namaBarang} ({p.jumlah} unit)
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                        Dipinjam s/d {fmtDate(p.tanggalKembali)}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">
                      Peminjam: {p.namaPeminjam} ({p.nomorRumah}) - Acara: {p.keperluan}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Charts & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Demografi Gender Chart */}
        <div className="lg:col-span-5 bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100">
                Demografi Penduduk
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Komposisi Gender Warga Cluster Auckland
              </p>
            </div>
            <button
              onClick={() => onNavigate('warga')}
              className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center"
            >
              Detail <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => [`${val} Jiwa`, 'Jumlah']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px'
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value, entry: any) => (
                    <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                      {value} ({entry.payload.value} Jiwa)
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cashflow Chart */}
        <div className="lg:col-span-7 bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100">
                Arus Kas RT
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Akumulasi Pemasukan vs Pengeluaran
              </p>
            </div>
            <button
              onClick={() => onNavigate('kas')}
              className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center"
            >
              Buku Kas <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashFlowData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis
                  tickFormatter={(val) => `Rp ${(val / 1000000).toFixed(1)}jt`}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(val: number) => [fmtRp(val), 'Nominal']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="nominal" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pengumuman & Agenda Terdekat */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pengumuman */}
        <div className="bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
                  <Megaphone className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100">
                  Pengumuman Terbaru
                </h4>
              </div>
              <button
                onClick={() => onNavigate('pengumuman')}
                className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
              >
                Semua
              </button>
            </div>

            <div className="space-y-3">
              {recentPengumuman.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">Belum ada pengumuman.</p>
              ) : (
                recentPengumuman.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                        {p.judul}
                      </h5>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                        {p.kategori || 'Info'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {p.isi}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1">
                      {fmtDate(p.tanggal)} • {p.penulis || 'Pengurus RT'}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Agenda Terdekat */}
        <div className="bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100">
                  Agenda & Kegiatan Terdekat
                </h4>
              </div>
              <button
                onClick={() => onNavigate('agenda')}
                className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
              >
                Semua
              </button>
            </div>

            <div className="space-y-3">
              {recentAgenda.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">Belum ada agenda terdekat.</p>
              ) : (
                recentAgenda.map((a) => (
                  <div
                    key={a.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                        {a.namaKegiatan}
                      </h5>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          a.status === 'Selesai'
                            ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            : 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        {a.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400 pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {fmtDate(a.tanggal)} • {a.jam}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {a.lokasi}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

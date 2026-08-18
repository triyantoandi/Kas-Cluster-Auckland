import React, { useState } from 'react';
import {
  Package,
  Plus,
  Search,
  FileSpreadsheet,
  Printer,
  Trash2,
  Edit2,
  CheckCircle,
  AlertTriangle,
  XCircle,
  MapPin,
  Tag,
  Clock,
  Calendar,
  CheckCheck,
  RotateCcw,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  X
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Inventaris, KondisiBarang, SumberDana, PeminjamanInventaris, StatusPeminjaman, Warga } from '../types';
import { fmtDate } from '../data/storage';

interface InventarisViewProps {
  inventarisList: Inventaris[];
  peminjamanList: PeminjamanInventaris[];
  wargaList: Warga[];
  onAddInventaris: (inv: Omit<Inventaris, 'id'>) => void;
  onUpdateInventaris: (inv: Inventaris) => void;
  onDeleteInventaris: (id: string) => void;
  onAddPeminjaman: (p: Omit<PeminjamanInventaris, 'id'>) => void;
  onUpdatePeminjaman: (p: PeminjamanInventaris) => void;
  onDeletePeminjaman: (id: string) => void;
}

export const InventarisView: React.FC<InventarisViewProps> = ({
  inventarisList,
  peminjamanList,
  wargaList,
  onAddInventaris,
  onUpdateInventaris,
  onDeleteInventaris,
  onAddPeminjaman,
  onUpdatePeminjaman,
  onDeletePeminjaman
}) => {
  const [activeTab, setActiveTab] = useState<'barang' | 'pinjam'>('barang');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterKondisi, setFilterKondisi] = useState('all');

  // Inventaris Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Inventaris | null>(null);

  // Peminjaman Modal
  const [isPinjamModalOpen, setIsPinjamModalOpen] = useState(false);
  const [pinjamForm, setPinjamForm] = useState<{
    inventarisId: string;
    namaBarang: string;
    namaPeminjam: string;
    nomorRumah: string;
    noHp: string;
    jumlah: number;
    tanggalPinjam: string;
    tanggalKembali: string;
    keperluan: string;
    status: StatusPeminjaman;
    catatan: string;
  }>({
    inventarisId: '',
    namaBarang: '',
    namaPeminjam: '',
    nomorRumah: '',
    noHp: '',
    jumlah: 1,
    tanggalPinjam: new Date().toISOString().split('T')[0],
    tanggalKembali: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    keperluan: '',
    status: 'Dipinjam / Disetujui',
    catatan: ''
  });

  const initialForm = {
    namaBarang: '',
    kodeBarang: '',
    jumlah: 1,
    tersedia: 1,
    kondisi: 'Baik' as KondisiBarang,
    tanggalPengadaan: new Date().toISOString().split('T')[0],
    sumberDana: 'Kas RT' as SumberDana,
    lokasi: 'Gudang Balai Warga',
    keterangan: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const openEditModal = (inv: Inventaris) => {
    setEditingItem(inv);
    setFormData({
      namaBarang: inv.namaBarang,
      kodeBarang: inv.kodeBarang || '',
      jumlah: inv.jumlah,
      tersedia: inv.tersedia,
      kondisi: inv.kondisi,
      tanggalPengadaan: inv.tanggalPengadaan,
      sumberDana: inv.sumberDana,
      lokasi: inv.lokasi,
      keterangan: inv.keterangan
    });
    setIsModalOpen(true);
  };

  const handleSaveInventaris = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaBarang || formData.jumlah < 1) {
      alert('Nama barang dan jumlah unit wajib diisi.');
      return;
    }

    if (editingItem) {
      onUpdateInventaris({
        ...editingItem,
        ...formData
      });
    } else {
      onAddInventaris(formData);
    }
    setIsModalOpen(false);
  };

  const openPinjamModal = (inv?: Inventaris) => {
    const selectedInv = inv || inventarisList[0];
    setPinjamForm({
      inventarisId: selectedInv ? selectedInv.id : '',
      namaBarang: selectedInv ? selectedInv.namaBarang : '',
      namaPeminjam: '',
      nomorRumah: '',
      noHp: '',
      jumlah: 1,
      tanggalPinjam: new Date().toISOString().split('T')[0],
      tanggalKembali: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      keperluan: '',
      status: 'Dipinjam / Disetujui',
      catatan: ''
    });
    setIsPinjamModalOpen(true);
  };

  const handlePinjamWargaSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = wargaList.find((w) => w.id === e.target.value);
    if (selected) {
      setPinjamForm((prev) => ({
        ...prev,
        namaPeminjam: selected.nama,
        nomorRumah: selected.nomorRumah || '',
        noHp: selected.noHp || ''
      }));
    }
  };

  const handlePinjamBarangSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = inventarisList.find((i) => i.id === e.target.value);
    if (selected) {
      setPinjamForm((prev) => ({
        ...prev,
        inventarisId: selected.id,
        namaBarang: selected.namaBarang
      }));
    }
  };

  const handleSavePinjam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinjamForm.namaPeminjam || !pinjamForm.keperluan || !pinjamForm.inventarisId) {
      alert('Nama peminjam, barang, dan keperluan wajib diisi.');
      return;
    }

    const targetInv = inventarisList.find((i) => i.id === pinjamForm.inventarisId);
    if (targetInv && targetInv.tersedia < pinjamForm.jumlah) {
      alert(`Stok unit tidak mencukupi! Hanya tersedia ${targetInv.tersedia} unit.`);
      return;
    }

    onAddPeminjaman(pinjamForm);
    setIsPinjamModalOpen(false);
  };

  const handleKembalikan = (p: PeminjamanInventaris) => {
    if (window.confirm(`Konfirmasi pengembalian ${p.namaBarang} oleh ${p.namaPeminjam}?`)) {
      onUpdatePeminjaman({
        ...p,
        status: 'Sudah Dikembalikan'
      });
    }
  };

  const filteredList = inventarisList.filter((inv) => {
    const matchSearch =
      inv.namaBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inv.kodeBarang && inv.kodeBarang.toLowerCase().includes(searchTerm.toLowerCase())) ||
      inv.lokasi.toLowerCase().includes(searchTerm.toLowerCase());

    const matchKondisi = filterKondisi === 'all' || inv.kondisi === filterKondisi;

    return matchSearch && matchKondisi;
  });

  const filteredPeminjaman = peminjamanList.filter((p) => {
    return (
      p.namaPeminjam.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.namaBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.nomorRumah.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.keperluan.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const exportToExcel = () => {
    if (activeTab === 'barang') {
      const exportData = filteredList.map((inv, index) => ({
        No: index + 1,
        'Kode Barang': inv.kodeBarang || '-',
        'Nama Barang': inv.namaBarang,
        Jumlah: inv.jumlah,
        'Unit Tersedia': inv.tersedia,
        Kondisi: inv.kondisi,
        'Tanggal Pengadaan': inv.tanggalPengadaan,
        'Sumber Dana': inv.sumberDana,
        'Lokasi Penyimpanan': inv.lokasi,
        Keterangan: inv.keterangan
      }));

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Inventaris RT01');
      XLSX.writeFile(wb, `Inventaris_RT01_${new Date().toISOString().split('T')[0]}.xlsx`);
    } else {
      const exportData = filteredPeminjaman.map((p, index) => ({
        No: index + 1,
        'Nama Barang': p.namaBarang,
        'Nama Peminjam': p.namaPeminjam,
        'No. Rumah': p.nomorRumah,
        'No. WhatsApp': p.noHp,
        'Jumlah Unit': p.jumlah,
        'Tanggal Pinjam': p.tanggalPinjam,
        'Tanggal Kembali': p.tanggalKembali,
        Keperluan: p.keperluan,
        Status: p.status
      }));

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Peminjaman Aset RT');
      XLSX.writeFile(wb, `Peminjaman_Aset_RT01_${new Date().toISOString().split('T')[0]}.xlsx`);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Inventaris Sarana & Peminjaman Fasilitas RT
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pengelolaan Aset Bersama & Peminjaman Tenda, Kursi, Sound System, dan Alat Lingkungan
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
            <span>Cetak Data</span>
          </button>

          <button
            onClick={() => openPinjamModal()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Clock className="w-4 h-4" />
            <span>Pinjam Fasilitas</span>
          </button>

          <button
            id="btn-tambah-inventaris"
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Barang</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveTab('barang')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'barang'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
          }`}
        >
          📦 Katalog Inventaris Aset RT ({inventarisList.length})
        </button>

        <button
          onClick={() => setActiveTab('pinjam')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'pinjam'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
          }`}
        >
          📋 Peminjaman Warga ({peminjamanList.filter((p) => p.status === 'Dipinjam / Disetujui').length} Aktif)
        </button>
      </div>

      {/* Filter and Search */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder={activeTab === 'barang' ? 'Cari nama barang, kode, lokasi...' : 'Cari nama peminjam, barang, rumah...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {activeTab === 'barang' ? (
          <div>
            <select
              value={filterKondisi}
              onChange={(e) => setFilterKondisi(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              <option value="all">Semua Kondisi Barang</option>
              <option value="Baik">Kondisi Baik</option>
              <option value="Rusak Ringan">Rusak Ringan</option>
              <option value="Rusak Berat">Rusak Berat</option>
            </select>
          </div>
        ) : (
          <div className="flex items-center justify-end">
            <span className="text-xs text-slate-500">
              Menampilkan {filteredPeminjaman.length} riwayat peminjaman
            </span>
          </div>
        )}
      </div>

      {/* TAB 1: CATALOG INVENTARIS */}
      {activeTab === 'barang' && (
        <div className="bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5">Nama Barang & Kode</th>
                  <th className="px-4 py-3.5">Stok & Tersedia</th>
                  <th className="px-4 py-3.5">Kondisi</th>
                  <th className="px-4 py-3.5">Lokasi Simpan</th>
                  <th className="px-4 py-3.5">Tgl Pengadaan</th>
                  <th className="px-4 py-3.5">Sumber Dana</th>
                  <th className="px-4 py-3.5">Keterangan</th>
                  <th className="px-4 py-3.5 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                      Tidak ada data barang inventaris.
                    </td>
                  </tr>
                ) : (
                  filteredList.map((inv) => (
                    <tr
                      key={inv.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900 dark:text-slate-100">{inv.namaBarang}</p>
                        {inv.kodeBarang && (
                          <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded font-mono text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {inv.kodeBarang}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {inv.tersedia}
                          </span>
                          <span className="text-slate-400">/ {inv.jumlah} unit</span>
                          {inv.tersedia > 0 ? (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                              Ready
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                              Habis Dipinjam
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                            inv.kondisi === 'Baik'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              : inv.kondisi === 'Rusak Ringan'
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                              : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {inv.kondisi === 'Baik' ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <AlertTriangle className="w-3 h-3" />
                          )}
                          {inv.kondisi}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                        {inv.lokasi}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {fmtDate(inv.tanggalPengadaan)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          {inv.sumberDana}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                        {inv.keterangan || '-'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {inv.tersedia > 0 && (
                            <button
                              onClick={() => openPinjamModal(inv)}
                              className="px-2 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-[11px] font-bold hover:bg-teal-100 transition-colors"
                              title="Pinjamkan Barang"
                            >
                              Pinjam
                            </button>
                          )}
                          <button
                            onClick={() => openEditModal(inv)}
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Edit Data"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Hapus barang ${inv.namaBarang}?`)) {
                                onDeleteInventaris(inv.id);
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PEMINJAMAN ASET FASILITAS */}
      {activeTab === 'pinjam' && (
        <div className="bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5">Barang Dipinjam</th>
                  <th className="px-4 py-3.5">Nama Peminjam</th>
                  <th className="px-4 py-3.5">Rumah & Kontak</th>
                  <th className="px-4 py-3.5">Jumlah</th>
                  <th className="px-4 py-3.5">Jadwal Pinjam s/d Kembali</th>
                  <th className="px-4 py-3.5">Keperluan Acara</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-center">Aksi Pengembalian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredPeminjaman.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                      Belum ada riwayat peminjaman fasilitas.
                    </td>
                  </tr>
                ) : (
                  filteredPeminjaman.map((p) => {
                    const isDipinjam = p.status === 'Dipinjam / Disetujui';
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100">
                          {p.namaBarang}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                          {p.namaPeminjam}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800 dark:text-slate-200">
                            {p.nomorRumah}
                          </p>
                          {p.noHp && (
                            <a
                              href={`https://wa.me/${p.noHp.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] text-emerald-600 hover:underline flex items-center gap-0.5"
                            >
                              <MessageSquare className="w-3 h-3" /> {p.noHp}
                            </a>
                          )}
                        </td>
                        <td className="px-4 py-3 font-bold text-emerald-600 dark:text-emerald-400">
                          {p.jumlah} unit
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          <div className="flex items-center gap-1 text-[11px]">
                            <span>{fmtDate(p.tanggalPinjam)}</span>
                            <span>→</span>
                            <span className="font-bold text-slate-800 dark:text-slate-100">
                              {fmtDate(p.tanggalKembali)}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                          {p.keperluan}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                              p.status === 'Sudah Dikembalikan'
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                : 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 animate-pulse'
                            }`}
                          >
                            {p.status === 'Sudah Dikembalikan' ? (
                              <CheckCheck className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            {p.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {isDipinjam ? (
                              <button
                                onClick={() => handleKembalikan(p)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 shadow-xs transition-colors"
                              >
                                <RotateCcw className="w-3 h-3" /> Terima Kembali
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                                <CheckCheck className="w-3.5 h-3.5 text-emerald-500" /> Selesai
                              </span>
                            )}

                            <button
                              onClick={() => {
                                if (window.confirm('Hapus riwayat peminjaman ini?')) {
                                  onDeletePeminjaman(p.id);
                                }
                              }}
                              className="p-1 rounded-lg text-rose-500 hover:bg-rose-50"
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
      )}

      {/* Modal Tambah/Edit Inventaris */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/90 dark:border-slate-800/90 w-full max-w-lg shadow-2xl p-6 my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-600" />
                {editingItem ? 'Edit Barang Inventaris RT' : 'Tambah Sarana & Barang Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveInventaris} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Barang *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.namaBarang}
                    onChange={(e) => setFormData({ ...formData, namaBarang: e.target.value })}
                    placeholder="Contoh: Kursi Lipat Chitose"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kode Barang (Opsional)
                  </label>
                  <input
                    type="text"
                    value={formData.kodeBarang}
                    onChange={(e) => setFormData({ ...formData, kodeBarang: e.target.value })}
                    placeholder="Contoh: INV-KRS-01"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Total Jumlah *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.jumlah}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setFormData({ ...formData, jumlah: val, tersedia: val });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Unit Tersedia
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.tersedia}
                    onChange={(e) => setFormData({ ...formData, tersedia: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kondisi Barang
                  </label>
                  <select
                    value={formData.kondisi}
                    onChange={(e) => setFormData({ ...formData, kondisi: e.target.value as KondisiBarang })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
                  >
                    <option value="Baik">Baik</option>
                    <option value="Rusak Ringan">Rusak Ringan</option>
                    <option value="Rusak Berat">Rusak Berat</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Lokasi Penyimpanan
                  </label>
                  <input
                    type="text"
                    value={formData.lokasi}
                    onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
                    placeholder="Contoh: Gudang Balai Warga"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Sumber Dana
                  </label>
                  <select
                    value={formData.sumberDana}
                    onChange={(e) => setFormData({ ...formData, sumberDana: e.target.value as SumberDana })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Kas RT">Kas RT</option>
                    <option value="Swadaya Masyarakat">Swadaya Masyarakat</option>
                    <option value="Bantuan Pemerintah">Bantuan Pemerintah</option>
                    <option value="Hibah">Hibah / Donasi Warga</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Keterangan / Catatan Tambahan
                </label>
                <textarea
                  rows={2}
                  value={formData.keterangan}
                  onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                  placeholder="Kelengkapan, kondisi khusus, dll."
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
                  Simpan Barang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Form Peminjaman Fasilitas */}
      {isPinjamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/90 dark:border-slate-800/90 w-full max-w-lg shadow-2xl p-6 my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-teal-600" />
                Formulir Peminjaman Fasilitas Warga
              </h3>
              <button
                onClick={() => setIsPinjamModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePinjam} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Pilih Barang / Sarana RT *
                </label>
                <select
                  value={pinjamForm.inventarisId}
                  onChange={handlePinjamBarangSelect}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200 font-bold"
                >
                  <option value="">-- Pilih Barang --</option>
                  {inventarisList.map((i) => (
                    <option key={i.id} value={i.id} disabled={i.tersedia <= 0}>
                      {i.namaBarang} (Tersedia: {i.tersedia}/{i.jumlah})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Pilih Data Warga Peminjam:
                </label>
                <select
                  onChange={handlePinjamWargaSelect}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                >
                  <option value="">-- Pilih Warga Cluster Auckland --</option>
                  {wargaList.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.nama} (Blok {w.nomorRumah || '-'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Peminjam *
                  </label>
                  <input
                    type="text"
                    required
                    value={pinjamForm.namaPeminjam}
                    onChange={(e) => setPinjamForm({ ...pinjamForm, namaPeminjam: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Blok & Nomor Rumah *
                  </label>
                  <input
                    type="text"
                    required
                    value={pinjamForm.nomorRumah}
                    onChange={(e) => setPinjamForm({ ...pinjamForm, nomorRumah: e.target.value })}
                    placeholder="Contoh: B2/05"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jumlah Unit Dipinjam *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={pinjamForm.jumlah}
                    onChange={(e) => setPinjamForm({ ...pinjamForm, jumlah: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    No. WhatsApp Aktif
                  </label>
                  <input
                    type="text"
                    value={pinjamForm.noHp}
                    onChange={(e) => setPinjamForm({ ...pinjamForm, noHp: e.target.value })}
                    placeholder="08123456789"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Mulai Pinjam *
                  </label>
                  <input
                    type="date"
                    required
                    value={pinjamForm.tanggalPinjam}
                    onChange={(e) => setPinjamForm({ ...pinjamForm, tanggalPinjam: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Rencana Kembali *
                  </label>
                  <input
                    type="date"
                    required
                    value={pinjamForm.tanggalKembali}
                    onChange={(e) => setPinjamForm({ ...pinjamForm, tanggalKembali: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Keperluan / Acara *
                </label>
                <input
                  type="text"
                  required
                  value={pinjamForm.keperluan}
                  onChange={(e) => setPinjamForm({ ...pinjamForm, keperluan: e.target.value })}
                  placeholder="Misal: Syukuran Aqiqah di Rumah / Kerja Bakti"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPinjamModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold shadow-xs"
                >
                  Simpan Peminjaman
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

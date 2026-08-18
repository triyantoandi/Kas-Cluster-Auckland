import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  FileSpreadsheet,
  Printer,
  Trash2,
  Edit2,
  CheckCircle,
  AlertCircle,
  Phone,
  Home,
  UserCheck,
  Filter
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Warga, JenisKelamin, GolonganDarah, Agama, StatusKawin, StatusTinggal, StatusWarga, AppConfig } from '../types';
import { fmtDate } from '../data/storage';

interface WargaViewProps {
  wargaList: Warga[];
  onAddWarga: (w: Omit<Warga, 'id'>) => void;
  onUpdateWarga: (w: Warga) => void;
  onDeleteWarga: (id: string) => void;
  config?: AppConfig;
}

export const WargaView: React.FC<WargaViewProps> = ({
  wargaList,
  onAddWarga,
  onUpdateWarga,
  onDeleteWarga,
  config
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterJK, setFilterJK] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterTinggal, setFilterTinggal] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarga, setEditingWarga] = useState<Warga | null>(null);

  const defaultAgama = config?.opsiAgama || ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Lainnya'];
  const defaultStatusTinggal = config?.opsiStatusTinggal || ['Tetap', 'Kontrak', 'Kos', 'Singgah / Sementara'];
  const defaultStatusWarga = ['Aktif', 'Pindah', 'Meninggal', 'Non-Aktif'];
  const defaultGolDarah = ['-', 'A', 'B', 'AB', 'O'];

  // Form State
  const initialForm = {
    nik: '',
    noKK: '',
    nama: '',
    tempatLahir: '',
    tanggalLahir: '1990-01-01',
    jk: 'Laki-laki' as JenisKelamin,
    golDarah: defaultGolDarah[0] as GolonganDarah,
    agama: defaultAgama[0] as Agama,
    pendidikan: 'SMA / SMK',
    pekerjaan: 'Karyawan Swasta',
    statusKawin: 'Kawin' as StatusKawin,
    noHp: '',
    alamat: `${config?.namaCluster || 'Cluster Auckland'} RT ${config?.nomorRT || '01'} / RW ${config?.nomorRW || '05'}`,
    rt: config?.nomorRT || '01',
    rw: config?.nomorRW || '05',
    statusTinggal: defaultStatusTinggal[0] as StatusTinggal,
    statusWarga: defaultStatusWarga[0] as StatusWarga,
    nomorRumah: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const openAddModal = () => {
    setEditingWarga(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const openEditModal = (w: Warga) => {
    setEditingWarga(w);
    setFormData({
      nik: w.nik,
      noKK: w.noKK,
      nama: w.nama,
      tempatLahir: w.tempatLahir,
      tanggalLahir: w.tanggalLahir,
      jk: w.jk,
      golDarah: w.golDarah,
      agama: w.agama,
      pendidikan: w.pendidikan,
      pekerjaan: w.pekerjaan,
      statusKawin: w.statusKawin,
      noHp: w.noHp,
      alamat: w.alamat,
      rt: w.rt,
      rw: w.rw,
      statusTinggal: w.statusTinggal,
      statusWarga: w.statusWarga,
      nomorRumah: w.nomorRumah || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nik || !formData.nama) {
      alert('NIK dan Nama Warga wajib diisi.');
      return;
    }

    if (editingWarga) {
      onUpdateWarga({
        ...editingWarga,
        ...formData
      });
    } else {
      onAddWarga(formData);
    }
    setIsModalOpen(false);
  };

  // Filtered List
  const filteredList = wargaList.filter((w) => {
    const matchSearch =
      w.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.nik.includes(searchTerm) ||
      w.noKK.includes(searchTerm) ||
      w.alamat.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.noHp.includes(searchTerm);

    const matchJK = filterJK === 'all' || w.jk === filterJK;
    const matchStatus = filterStatus === 'all' || w.statusWarga === filterStatus;
    const matchTinggal = filterTinggal === 'all' || w.statusTinggal === filterTinggal;

    return matchSearch && matchJK && matchStatus && matchTinggal;
  });

  // Export to Excel
  const exportToExcel = () => {
    const exportData = filteredList.map((w, index) => ({
      No: index + 1,
      NIK: w.nik,
      'No KK': w.noKK,
      'Nama Lengkap': w.nama,
      'Jenis Kelamin': w.jk,
      'Golongan Darah': w.golDarah,
      'Tempat Lahir': w.tempatLahir,
      'Tanggal Lahir': w.tanggalLahir,
      Agama: w.agama,
      Pendidikan: w.pendidikan,
      Pekerjaan: w.pekerjaan,
      'Status Kawin': w.statusKawin,
      'No HP': w.noHp,
      Alamat: w.alamat,
      'No Rumah': w.nomorRumah || '-',
      RT: w.rt,
      RW: w.rw,
      'Status Tinggal': w.statusTinggal,
      'Status Warga': w.statusWarga
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data Warga RT01');
    XLSX.writeFile(wb, `Data_Warga_Auckland_RT01_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Data Penduduk (Warga)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Total {filteredList.length} dari {wargaList.length} jiwa terdata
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
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Data</span>
          </button>

          <button
            id="btn-tambah-warga"
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Warga</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari NIK, Nama, HP, Alamat..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <select
            value={filterJK}
            onChange={(e) => setFilterJK(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Semua Jenis Kelamin</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>

        <div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Semua Status Warga</option>
            <option value="Aktif">Aktif</option>
            <option value="Pindah">Pindah</option>
            <option value="Meninggal">Meninggal</option>
          </select>
        </div>

        <div>
          <select
            value={filterTinggal}
            onChange={(e) => setFilterTinggal(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Semua Status Tinggal</option>
            <option value="Tetap">Tetap</option>
            <option value="Kontrak">Kontrak</option>
            <option value="Kos">Kos</option>
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">NIK & KK</th>
                <th className="px-4 py-3.5">Nama Lengkap</th>
                <th className="px-4 py-3.5">L/P</th>
                <th className="px-4 py-3.5">Gol. Darah</th>
                <th className="px-4 py-3.5">Kontak / HP</th>
                <th className="px-4 py-3.5">Alamat & Rumah</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                    Tidak ada data warga yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredList.map((w) => (
                  <tr
                    key={w.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {w.nik}
                      </span>
                      <br />
                      <span className="text-[11px] text-slate-400">KK: {w.noKK || '-'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900 dark:text-slate-100">
                        {w.nama}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {w.pekerjaan || 'Wiraswasta'} • {w.statusKawin}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md font-semibold text-[11px] ${
                          w.jk === 'Laki-laki'
                            ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                            : 'bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300'
                        }`}
                      >
                        {w.jk === 'Laki-laki' ? 'L' : 'P'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                      {w.golDarah || '-'}
                    </td>
                    <td className="px-4 py-3">
                      {w.noHp ? (
                        <a
                          href={`https://wa.me/${w.noHp.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-medium"
                        >
                          <Phone className="w-3 h-3" /> {w.noHp}
                        </a>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {w.alamat}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Tinggal: <span className="font-semibold text-slate-600 dark:text-slate-300">{w.statusTinggal}</span>
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          w.statusWarga === 'Aktif'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : w.statusWarga === 'Pindah'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {w.statusWarga}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openEditModal(w)}
                          title="Edit Data Warga"
                          className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Hapus data warga ${w.nama}?`)) {
                              onDeleteWarga(w.id);
                            }
                          }}
                          title="Hapus Data Warga"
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

      {/* Modal Add / Edit Warga */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {editingWarga ? 'Edit Data Warga' : 'Tambah Data Penduduk Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    NIK (Nomor Induk Kependudukan) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={16}
                    value={formData.nik}
                    onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                    placeholder="Contoh: 3201281203850001"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nomor Kartu Keluarga (KK)
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    value={formData.noKK}
                    onChange={(e) => setFormData({ ...formData, noKK: e.target.value })}
                    placeholder="Contoh: 3201281005080001"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    placeholder="Nama lengkap sesuai KTP"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tempat Lahir
                  </label>
                  <input
                    type="text"
                    value={formData.tempatLahir}
                    onChange={(e) => setFormData({ ...formData, tempatLahir: e.target.value })}
                    placeholder="Kota Lahir"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    value={formData.tanggalLahir}
                    onChange={(e) => setFormData({ ...formData, tanggalLahir: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={formData.jk}
                    onChange={(e) => setFormData({ ...formData, jk: e.target.value as JenisKelamin })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Golongan Darah
                  </label>
                  <select
                    value={formData.golDarah}
                    onChange={(e) => setFormData({ ...formData, golDarah: e.target.value as GolonganDarah })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    {defaultGolDarah.map((gd) => (
                      <option key={gd} value={gd}>
                        {gd === '-' ? '- (Belum Tahu)' : gd}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Agama
                  </label>
                  <select
                    value={formData.agama}
                    onChange={(e) => setFormData({ ...formData, agama: e.target.value as Agama })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    {defaultAgama.map((ag) => (
                      <option key={ag} value={ag}>
                        {ag}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status Perkawinan
                  </label>
                  <select
                    value={formData.statusKawin}
                    onChange={(e) => setFormData({ ...formData, statusKawin: e.target.value as StatusKawin })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Belum Kawin">Belum Kawin</option>
                    <option value="Kawin">Kawin</option>
                    <option value="Cerai Hidup">Cerai Hidup</option>
                    <option value="Cerai Mati">Cerai Mati</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Pendidikan Terakhir
                  </label>
                  <input
                    type="text"
                    value={formData.pendidikan}
                    onChange={(e) => setFormData({ ...formData, pendidikan: e.target.value })}
                    placeholder="Contoh: S1 Teknik, SMA"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Pekerjaan
                  </label>
                  <input
                    type="text"
                    value={formData.pekerjaan}
                    onChange={(e) => setFormData({ ...formData, pekerjaan: e.target.value })}
                    placeholder="Contoh: Software Engineer, PNS, Guru"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nomor WhatsApp / HP
                  </label>
                  <input
                    type="text"
                    value={formData.noHp}
                    onChange={(e) => setFormData({ ...formData, noHp: e.target.value })}
                    placeholder="Contoh: 081234567890"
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
                    placeholder="Contoh: Blok A1 No. 12"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Alamat Lengkap
                  </label>
                  <textarea
                    rows={2}
                    value={formData.alamat}
                    onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                    placeholder="Alamat domisili"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status Tinggal
                  </label>
                  <select
                    value={formData.statusTinggal}
                    onChange={(e) => setFormData({ ...formData, statusTinggal: e.target.value as StatusTinggal })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    {defaultStatusTinggal.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status Keberadaan Warga
                  </label>
                  <select
                    value={formData.statusWarga}
                    onChange={(e) => setFormData({ ...formData, statusWarga: e.target.value as StatusWarga })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    {defaultStatusWarga.map((sw) => (
                      <option key={sw} value={sw}>
                        {sw}
                      </option>
                    ))}
                  </select>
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
                  Simpan Data Warga
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

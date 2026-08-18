import React, { useState } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  FileSpreadsheet,
  Printer,
  Trash2,
  Edit2,
  Users,
  Home,
  CheckCircle
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { KartuKeluarga, StatusEkonomi, Warga } from '../types';

interface KKViewProps {
  kkList: KartuKeluarga[];
  wargaList: Warga[];
  onAddKK: (k: Omit<KartuKeluarga, 'id'>) => void;
  onUpdateKK: (k: KartuKeluarga) => void;
  onDeleteKK: (id: string) => void;
}

export const KKView: React.FC<KKViewProps> = ({
  kkList,
  wargaList,
  onAddKK,
  onUpdateKK,
  onDeleteKK
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEkonomi, setFilterEkonomi] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKK, setEditingKK] = useState<KartuKeluarga | null>(null);

  const initialForm = {
    noKK: '',
    kepalaKeluarga: '',
    nikKepala: '',
    alamat: 'Cluster Auckland RT 01 / RW 05',
    rt: '01',
    rw: '05',
    statusEkonomi: 'Mampu' as StatusEkonomi,
    jumlahAnggota: 4,
    nomorRumah: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const openAddModal = () => {
    setEditingKK(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const openEditModal = (kk: KartuKeluarga) => {
    setEditingKK(kk);
    setFormData({
      noKK: kk.noKK,
      kepalaKeluarga: kk.kepalaKeluarga,
      nikKepala: kk.nikKepala || '',
      alamat: kk.alamat,
      rt: kk.rt,
      rw: kk.rw,
      statusEkonomi: kk.statusEkonomi,
      jumlahAnggota: kk.jumlahAnggota,
      nomorRumah: kk.nomorRumah || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.noKK || !formData.kepalaKeluarga) {
      alert('Nomor KK dan Nama Kepala Keluarga wajib diisi.');
      return;
    }

    if (editingKK) {
      onUpdateKK({
        ...editingKK,
        ...formData
      });
    } else {
      onAddKK(formData);
    }
    setIsModalOpen(false);
  };

  const filteredList = kkList.filter((k) => {
    const matchSearch =
      k.noKK.includes(searchTerm) ||
      k.kepalaKeluarga.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.alamat.toLowerCase().includes(searchTerm.toLowerCase());

    const matchEkonomi = filterEkonomi === 'all' || k.statusEkonomi === filterEkonomi;

    return matchSearch && matchEkonomi;
  });

  const exportToExcel = () => {
    const exportData = filteredList.map((k, index) => ({
      No: index + 1,
      'No KK': k.noKK,
      'Kepala Keluarga': k.kepalaKeluarga,
      'Status Ekonomi': k.statusEkonomi,
      'Jumlah Anggota': k.jumlahAnggota,
      Alamat: k.alamat,
      'No Rumah': k.nomorRumah || '-',
      RT: k.rt,
      RW: k.rw
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data KK RT01');
    XLSX.writeFile(wb, `Data_KK_Auckland_RT01_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Data Kartu Keluarga (KK)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Total {filteredList.length} Kepala Keluarga terdaftar di RT 01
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
            <span>Cetak Data</span>
          </button>

          <button
            id="btn-tambah-kk"
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah KK</span>
          </button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari Nomor KK, Nama Kepala Keluarga, Alamat..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <select
            value={filterEkonomi}
            onChange={(e) => setFilterEkonomi(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Semua Status Ekonomi</option>
            <option value="Mampu">Mampu</option>
            <option value="Menengah">Menengah</option>
            <option value="Rentan Miskin">Rentan Miskin</option>
            <option value="Tidak Mampu">Tidak Mampu</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#161C24] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Nomor Kartu Keluarga</th>
                <th className="px-4 py-3.5">Kepala Keluarga</th>
                <th className="px-4 py-3.5">Alamat Domisili</th>
                <th className="px-4 py-3.5">Status Ekonomi</th>
                <th className="px-4 py-3.5">Jml Anggota</th>
                <th className="px-4 py-3.5">Anggota Terdaftar</th>
                <th className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Tidak ada data Kartu Keluarga yang cocok.
                  </td>
                </tr>
              ) : (
                filteredList.map((k) => {
                  const members = wargaList.filter((w) => w.noKK === k.noKK);
                  return (
                    <tr
                      key={k.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                        {k.noKK}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                        {k.kepalaKeluarga}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{k.alamat}</p>
                        <p className="text-[11px] text-slate-400">RT {k.rt} / RW {k.rw}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            k.statusEkonomi === 'Mampu'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              : k.statusEkonomi === 'Menengah'
                              ? 'bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300'
                              : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {k.statusEkonomi}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                        {k.jumlahAnggota} Jiwa
                      </td>
                      <td className="px-4 py-3">
                        {members.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {members.map((m) => (
                              <span
                                key={m.id}
                                className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-medium text-slate-600 dark:text-slate-300"
                              >
                                {m.nama}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Belum diinput di Warga</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEditModal(k)}
                            className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                            title="Edit KK"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Hapus data Kartu Keluarga No ${k.noKK}?`)) {
                                onDeleteKK(k.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                            title="Hapus KK"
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

      {/* Modal Add / Edit KK */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg shadow-2xl">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {editingKK ? 'Edit Kartu Keluarga' : 'Tambah Kartu Keluarga (KK)'}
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
                  Nomor Kartu Keluarga (16 digit) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={16}
                  value={formData.noKK}
                  onChange={(e) => setFormData({ ...formData, noKK: e.target.value })}
                  placeholder="Contoh: 3201281005080001"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Kepala Keluarga *
                </label>
                <input
                  type="text"
                  required
                  value={formData.kepalaKeluarga}
                  onChange={(e) => setFormData({ ...formData, kepalaKeluarga: e.target.value })}
                  placeholder="Nama Kepala Keluarga sesuai KK"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status Ekonomi Keluarga
                </label>
                <select
                  value={formData.statusEkonomi}
                  onChange={(e) => setFormData({ ...formData, statusEkonomi: e.target.value as StatusEkonomi })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                >
                  <option value="Mampu">Mampu</option>
                  <option value="Menengah">Menengah</option>
                  <option value="Rentan Miskin">Rentan Miskin</option>
                  <option value="Tidak Mampu">Tidak Mampu</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Alamat Lengkap Rumah
                </label>
                <textarea
                  rows={2}
                  value={formData.alamat}
                  onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Jumlah Anggota Keluarga (Jiwa)
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={formData.jumlahAnggota}
                  onChange={(e) => setFormData({ ...formData, jumlahAnggota: Number(e.target.value) })}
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
                  Simpan Kartu Keluarga
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

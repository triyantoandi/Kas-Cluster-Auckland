import React, { useState } from 'react';
import {
  Settings,
  Building2,
  Banknote,
  Wallet,
  AlertTriangle,
  FileText,
  Users,
  Package,
  Plus,
  Trash2,
  CheckCircle2,
  RotateCcw,
  Save,
  Tag,
  ShieldCheck,
  Phone,
  Home,
  Info,
  Calendar,
  Sparkles,
  KeyRound,
  UserCheck
} from 'lucide-react';
import { AppConfig, JenisIuranMaster, User } from '../types';
import { fmtRp } from '../data/storage';
import { UserAccessManager } from './UserAccessManager';

interface PengaturanViewProps {
  config: AppConfig;
  onUpdateConfig: (newConfig: AppConfig) => void;
  onResetAllData: () => void;
  users?: User[];
  currentUser?: User | null;
  onAddUser?: (user: Omit<User, 'id'>) => void;
  onUpdateUser?: (user: User) => void;
  onDeleteUser?: (id: string) => void;
  onResetPassword?: (userId: string, newPass: string) => void;
  onChangeMyPassword?: (oldPass: string, newPass: string) => { success: boolean; message: string };
  onSwitchUser?: (user: User) => void;
}

export const PengaturanView: React.FC<PengaturanViewProps> = ({
  config,
  onUpdateConfig,
  onResetAllData,
  users = [],
  currentUser = null,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onResetPassword,
  onChangeMyPassword,
  onSwitchUser
}) => {
  const [activeSection, setActiveSection] = useState<
    'akses' | 'profil' | 'iuran' | 'kas' | 'aduan' | 'surat' | 'warga' | 'inventaris'
  >('akses');

  const [formData, setFormData] = useState<AppConfig>({ ...config });
  const [saveToast, setSaveToast] = useState(false);

  // New item inputs
  const [newJenisIuran, setNewJenisIuran] = useState({
    nama: '',
    nominalDefault: 50000,
    deskripsi: ''
  });
  const [newKasMasuk, setNewKasMasuk] = useState('');
  const [newKasKeluar, setNewKasKeluar] = useState('');
  const [newAduan, setNewAduan] = useState('');
  const [newSurat, setNewSurat] = useState('');
  const [newAgama, setNewAgama] = useState('');
  const [newStatusTinggal, setNewStatusTinggal] = useState('');
  const [newPekerjaan, setNewPekerjaan] = useState('');
  const [newSumberDana, setNewSumberDana] = useState('');

  const handleSaveAll = (updated?: AppConfig) => {
    const dataToSave = updated || formData;
    onUpdateConfig(dataToSave);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  // Iuran Handlers
  const handleAddJenisIuran = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJenisIuran.nama.trim()) return;
    const newItem: JenisIuranMaster = {
      id: `ji-${Date.now()}`,
      nama: newJenisIuran.nama.trim(),
      nominalDefault: Number(newJenisIuran.nominalDefault) || 0,
      deskripsi: newJenisIuran.deskripsi.trim()
    };
    const updated = {
      ...formData,
      jenisIuranList: [...formData.jenisIuranList, newItem]
    };
    setFormData(updated);
    handleSaveAll(updated);
    setNewJenisIuran({ nama: '', nominalDefault: 50000, deskripsi: '' });
  };

  const handleDeleteJenisIuran = (id: string) => {
    if (formData.jenisIuranList.length <= 1) {
      alert('Minimal harus ada 1 jenis iuran.');
      return;
    }
    const updated = {
      ...formData,
      jenisIuranList: formData.jenisIuranList.filter((i) => i.id !== id)
    };
    setFormData(updated);
    handleSaveAll(updated);
  };

  // Helper for generic list additions/deletions
  const handleAddToList = (
    key: keyof AppConfig,
    val: string,
    clearFn: () => void
  ) => {
    if (!val.trim()) return;
    const currentList = (formData[key] as string[]) || [];
    if (currentList.includes(val.trim())) {
      alert('Kategori ini sudah ada dalam daftar.');
      return;
    }
    const updated = {
      ...formData,
      [key]: [...currentList, val.trim()]
    };
    setFormData(updated);
    handleSaveAll(updated);
    clearFn();
  };

  const handleDeleteFromList = (key: keyof AppConfig, itemVal: string) => {
    const currentList = (formData[key] as string[]) || [];
    if (currentList.length <= 1) {
      alert('Minimal harus ada 1 pilihan.');
      return;
    }
    const updated = {
      ...formData,
      [key]: currentList.filter((i) => i !== itemVal)
    };
    setFormData(updated);
    handleSaveAll(updated);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-2xl shadow-xl animate-in fade-in slide-in-from-bottom-5 duration-300">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-xs font-bold">
            Pengaturan & Master Data Berhasil Disimpan!
          </span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              Pengaturan Sistem & Master Kategori Kustom
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                Fleksibel
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sesuaikan identitas RT, buat jenis iuran kustom, kategori kas masuk/keluar, opsi surat, dan master data warga.
            </p>
          </div>
        </div>

        <button
          id="btn-simpan-pengaturan"
          onClick={() => handleSaveAll()}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Semua Perubahan</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveSection('akses')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSection === 'akses'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Pengguna & Hak Akses ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveSection('iuran')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSection === 'iuran'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
          }`}
        >
          <Banknote className="w-3.5 h-3.5" />
          <span>Master Jenis Iuran ({formData.jenisIuranList.length})</span>
        </button>

        <button
          onClick={() => setActiveSection('profil')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSection === 'profil'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Profil & Pejabat RT</span>
        </button>

        <button
          onClick={() => setActiveSection('kas')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSection === 'kas'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>Kategori Kas RT</span>
        </button>

        <button
          onClick={() => setActiveSection('aduan')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSection === 'aduan'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Kategori Aduan & Lapor</span>
        </button>

        <button
          onClick={() => setActiveSection('surat')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSection === 'surat'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Jenis Surat Pengantar</span>
        </button>

        <button
          onClick={() => setActiveSection('warga')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSection === 'warga'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Master Data Warga</span>
        </button>

        <button
          onClick={() => setActiveSection('inventaris')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSection === 'inventaris'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Inventaris & Aset</span>
        </button>
      </div>

      {/* SECTION 0: USER & ACCESS MANAGEMENT */}
      {activeSection === 'akses' && (
        <UserAccessManager
          users={users}
          currentUser={currentUser}
          onAddUser={onAddUser || (() => {})}
          onUpdateUser={onUpdateUser || (() => {})}
          onDeleteUser={onDeleteUser || (() => {})}
          onResetPassword={onResetPassword || (() => {})}
          onChangeMyPassword={onChangeMyPassword || (() => ({ success: false, message: '' }))}
          onSwitchUser={onSwitchUser}
        />
      )}

      {/* SECTION 1: MASTER JENIS IURAN */}
      {activeSection === 'iuran' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-emerald-600" />
                  Katalog Jenis Iuran Warga (Bisa Ditambah & Dikustomisasi Sesuai Kebutuhan)
                </h4>
                <p className="text-xs text-slate-500">
                  Warga atau pengurus dapat menambahkan jenis iuran baru (contoh: Iuran Agustusan, Iuran Baksos, Iuran Paving Blok, dll.)
                </p>
              </div>
            </div>

            {/* Add New Jenis Iuran Form */}
            <form
              onSubmit={handleAddJenisIuran}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end mb-5 text-xs"
            >
              <div className="sm:col-span-4">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Jenis Iuran Baru *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Iuran HUT RI 17 Agustus"
                  value={newJenisIuran.nama}
                  onChange={(e) => setNewJenisIuran({ ...newJenisIuran, nama: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nominal Standar (Rp) *
                </label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  required
                  value={newJenisIuran.nominalDefault}
                  onChange={(e) => setNewJenisIuran({ ...newJenisIuran, nominalDefault: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Keterangan / Tujuan
                </label>
                <input
                  type="text"
                  placeholder="Penjelasan singkat..."
                  value={newJenisIuran.deskripsi}
                  onChange={(e) => setNewJenisIuran({ ...newJenisIuran, deskripsi: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah</span>
                </button>
              </div>
            </form>

            {/* List of Iuran */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {formData.jenisIuranList.map((item, idx) => (
                <div
                  key={item.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 p-2 rounded-xl transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <strong className="text-slate-900 dark:text-slate-100 font-bold text-sm">
                        {item.nama}
                      </strong>
                      <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60">
                        {fmtRp(item.nominalDefault)}
                      </span>
                    </div>
                    {item.deskripsi && (
                      <p className="text-slate-500 dark:text-slate-400 pl-7">{item.deskripsi}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pl-7 sm:pl-0">
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={item.nominalDefault}
                      onChange={(e) => {
                        const newNom = Number(e.target.value);
                        const updatedList = formData.jenisIuranList.map((j) =>
                          j.id === item.id ? { ...j, nominalDefault: newNom } : j
                        );
                        const updated = { ...formData, jenisIuranList: updatedList };
                        setFormData(updated);
                        onUpdateConfig(updated);
                      }}
                      className="w-28 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-right font-mono font-semibold"
                      title="Ubah nominal standar"
                    />

                    <button
                      onClick={() => handleDeleteJenisIuran(item.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                      title="Hapus Jenis Iuran"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: PROFIL RT & PEJABAT */}
      {activeSection === 'profil' && (
        <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-xs space-y-4 text-xs">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Building2 className="w-4 h-4 text-emerald-600" />
            Identitas Wilayah Lingkungan & Pejabat Penandatangan Surat
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Nama Cluster / Perumahan *
              </label>
              <input
                type="text"
                value={formData.namaCluster}
                onChange={(e) => setFormData({ ...formData, namaCluster: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Nomor RT *
              </label>
              <input
                type="text"
                value={formData.nomorRT}
                onChange={(e) => setFormData({ ...formData, nomorRT: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Nomor RW *
              </label>
              <input
                type="text"
                value={formData.nomorRW}
                onChange={(e) => setFormData({ ...formData, nomorRW: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Kelurahan / Desa
              </label>
              <input
                type="text"
                value={formData.kelurahan}
                onChange={(e) => setFormData({ ...formData, kelurahan: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Kecamatan
              </label>
              <input
                type="text"
                value={formData.kecamatan}
                onChange={(e) => setFormData({ ...formData, kecamatan: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Kabupaten / Kota
              </label>
              <input
                type="text"
                value={formData.kotaKab}
                onChange={(e) => setFormData({ ...formData, kotaKab: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Alamat Sekretariat / Balai Warga (Tampil di Kop Surat)
              </label>
              <input
                type="text"
                value={formData.alamatSekretariat}
                onChange={(e) => setFormData({ ...formData, alamatSekretariat: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Nama Ketua RT (Penandatangan)
              </label>
              <input
                type="text"
                value={formData.ketuaRT}
                onChange={(e) => setFormData({ ...formData, ketuaRT: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Jabatan Penandatangan Surat
              </label>
              <input
                type="text"
                value={formData.jabatanPenandatangan}
                onChange={(e) => setFormData({ ...formData, jabatanPenandatangan: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                No. Kontak Pengurus RT (WhatsApp)
              </label>
              <input
                type="text"
                value={formData.nomorKontakRT}
                onChange={(e) => setFormData({ ...formData, nomorKontakRT: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                No. Telepon Pos Satpam 24 Jam
              </label>
              <input
                type="text"
                value={formData.nomorPosSatpam}
                onChange={(e) => setFormData({ ...formData, nomorPosSatpam: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: KAS RT CATEGORIES */}
      {activeSection === 'kas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Kas Masuk */}
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs space-y-3">
            <h4 className="font-bold text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <Plus className="w-4 h-4" /> Kategori Pemasukan (Kas Masuk)
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Kategori pemasukan baru..."
                value={newKasMasuk}
                onChange={(e) => setNewKasMasuk(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <button
                onClick={() => handleAddToList('kategoriKasMasuk', newKasMasuk, () => setNewKasMasuk(''))}
                className="px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
              >
                Tambah
              </button>
            </div>

            <div className="space-y-1.5 max-h-80 overflow-y-auto">
              {formData.kategoriKasMasuk.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-200"
                >
                  <span className="font-medium">{item}</span>
                  <button
                    onClick={() => handleDeleteFromList('kategoriKasMasuk', item)}
                    className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 p-1 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Kas Keluar */}
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs space-y-3">
            <h4 className="font-bold text-sm text-rose-800 dark:text-rose-300 flex items-center gap-2">
              <Wallet className="w-4 h-4" /> Kategori Pengeluaran (Kas Keluar)
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Kategori pengeluaran baru..."
                value={newKasKeluar}
                onChange={(e) => setNewKasKeluar(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <button
                onClick={() => handleAddToList('kategoriKasKeluar', newKasKeluar, () => setNewKasKeluar(''))}
                className="px-3 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold"
              >
                Tambah
              </button>
            </div>

            <div className="space-y-1.5 max-h-80 overflow-y-auto">
              {formData.kategoriKasKeluar.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-200"
                >
                  <span className="font-medium">{item}</span>
                  <button
                    onClick={() => handleDeleteFromList('kategoriKasKeluar', item)}
                    className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 p-1 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: ADUAN & PENGUMUMAN */}
      {activeSection === 'aduan' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Aduan Categories */}
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs space-y-3">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Kategori Laporan & Aduan Warga
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Kategori aduan baru..."
                value={newAduan}
                onChange={(e) => setNewAduan(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <button
                onClick={() => handleAddToList('kategoriAduan', newAduan, () => setNewAduan(''))}
                className="px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
              >
                Tambah
              </button>
            </div>

            <div className="space-y-1.5 max-h-80 overflow-y-auto">
              {formData.kategoriAduan.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-200"
                >
                  <span className="font-medium">{item}</span>
                  <button
                    onClick={() => handleDeleteFromList('kategoriAduan', item)}
                    className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 p-1 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Pengumuman Categories */}
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs space-y-3">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-500" /> Kategori Pengumuman & Agenda
            </h4>
            <div className="space-y-1.5 max-h-80 overflow-y-auto">
              {formData.kategoriPengumuman.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-200"
                >
                  <span className="font-medium">{item}</span>
                  <button
                    onClick={() => handleDeleteFromList('kategoriPengumuman', item)}
                    className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 p-1 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: JENIS SURAT */}
      {activeSection === 'surat' && (
        <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs space-y-4">
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              Master Template Jenis Surat Pengantar RT
            </h4>
            <p className="text-xs text-slate-500">
              Jenis surat ini akan muncul pada dropdown pembuatan surat pengantar warga Auckland.
            </p>
          </div>

          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              placeholder="Nama jenis surat baru..."
              value={newSurat}
              onChange={(e) => setNewSurat(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
            <button
              onClick={() => handleAddToList('jenisSuratList', newSurat, () => setNewSurat(''))}
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
            >
              Tambah
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {formData.jenisSuratList.map((item) => (
              <div
                key={item}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200"
              >
                <span className="font-semibold">{item}</span>
                <button
                  onClick={() => handleDeleteFromList('jenisSuratList', item)}
                  className="text-rose-500 hover:bg-rose-50 p-1 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 6: MASTER DATA WARGA */}
      {activeSection === 'warga' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Status Tinggal */}
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs space-y-3">
            <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
              Status Tinggal
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Status tinggal baru..."
                value={newStatusTinggal}
                onChange={(e) => setNewStatusTinggal(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <button
                onClick={() => handleAddToList('opsiStatusTinggal', newStatusTinggal, () => setNewStatusTinggal(''))}
                className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
              >
                +
              </button>
            </div>
            <div className="space-y-1">
              {formData.opsiStatusTinggal.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <span>{item}</span>
                  <button
                    onClick={() => handleDeleteFromList('opsiStatusTinggal', item)}
                    className="text-rose-500 p-0.5"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Agama */}
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs space-y-3">
            <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
              Pilihan Agama
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Agama baru..."
                value={newAgama}
                onChange={(e) => setNewAgama(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <button
                onClick={() => handleAddToList('opsiAgama', newAgama, () => setNewAgama(''))}
                className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
              >
                +
              </button>
            </div>
            <div className="space-y-1">
              {formData.opsiAgama.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <span>{item}</span>
                  <button
                    onClick={() => handleDeleteFromList('opsiAgama', item)}
                    className="text-rose-500 p-0.5"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Opsi Pekerjaan Populer */}
          <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs space-y-3">
            <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
              Pekerjaan Sering Digunakan
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Pekerjaan baru..."
                value={newPekerjaan}
                onChange={(e) => setNewPekerjaan(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <button
                onClick={() => handleAddToList('opsiPekerjaan', newPekerjaan, () => setNewPekerjaan(''))}
                className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
              >
                +
              </button>
            </div>
            <div className="space-y-1 max-h-60 overflow-y-auto">
              {formData.opsiPekerjaan.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <span>{item}</span>
                  <button
                    onClick={() => handleDeleteFromList('opsiPekerjaan', item)}
                    className="text-rose-500 p-0.5"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 7: INVENTARIS */}
      {activeSection === 'inventaris' && (
        <div className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs space-y-4 text-xs">
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-teal-600" />
              Master Sumber Dana Pengadaan Inventaris
            </h4>
          </div>

          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              placeholder="Sumber dana baru..."
              value={newSumberDana}
              onChange={(e) => setNewSumberDana(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
            <button
              onClick={() => handleAddToList('sumberDanaInventaris', newSumberDana, () => setNewSumberDana(''))}
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
            >
              Tambah
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
            {formData.sumberDanaInventaris.map((item) => (
              <div
                key={item}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs"
              >
                <span className="font-semibold text-slate-800 dark:text-slate-200">{item}</span>
                <button
                  onClick={() => handleDeleteFromList('sumberDanaInventaris', item)}
                  className="text-rose-500 hover:bg-rose-50 p-1 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Danger Zone: Reset Data */}
      <div className="p-5 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div>
          <h4 className="font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5 text-sm">
            <RotateCcw className="w-4 h-4" /> Reset Master Data & Konfigurasi ke Default Auckland
          </h4>
          <p className="text-slate-600 dark:text-slate-400">
            Kembalikan semua daftar kategori, nama cluster, dan master isian ke setelan awal pabrik.
          </p>
        </div>
        <button
          onClick={() => {
            if (window.confirm('Apakah Anda yakin ingin mereset semua data dan master kategori ke default awal?')) {
              onResetAllData();
            }
          }}
          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition-colors whitespace-nowrap shadow-xs"
        >
          Reset ke Setelan Awal
        </button>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Megaphone,
  Plus,
  MessageCircle,
  Share2,
  Calendar,
  Trash2,
  User,
  CheckCircle2,
  AlertCircle,
  Tag
} from 'lucide-react';
import { Pengumuman, KategoriPengumuman, StatusPengumuman } from '../types';
import { fmtDate } from '../data/storage';

interface PengumumanViewProps {
  pengumumanList: Pengumuman[];
  onAddPengumuman: (p: Omit<Pengumuman, 'id'>) => void;
  onDeletePengumuman: (id: string) => void;
}

export const PengumumanView: React.FC<PengumumanViewProps> = ({
  pengumumanList,
  onAddPengumuman,
  onDeletePengumuman
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterKategori, setFilterKategori] = useState('all');

  const initialForm = {
    tanggal: new Date().toISOString().split('T')[0],
    judul: '',
    isi: '',
    kategori: 'Informasi' as KategoriPengumuman,
    status: 'Aktif / Tampilkan' as StatusPengumuman,
    penulis: 'Pengurus RT 01'
  };

  const [formData, setFormData] = useState(initialForm);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.judul || !formData.isi) {
      alert('Judul dan isi pengumuman wajib diisi.');
      return;
    }

    onAddPengumuman(formData);
    setIsModalOpen(false);
  };

  const filteredList = pengumumanList.filter((p) => {
    return filterKategori === 'all' || p.kategori === filterKategori;
  });

  const getBroadcastWaLink = (p: Pengumuman) => {
    const text = `📢 *PENGUMUMAN RT 01 / RW 05 CLUSTER AUCKLAND*\n\n📌 *${p.judul.toUpperCase()}*\n📅 Tanggal: ${fmtDate(p.tanggal)}\n🏷 Kategori: ${p.kategori || 'Info Lingkungan'}\n\n${p.isi}\n\n_Hormat kami,_\n*${p.penulis || 'Pengurus RT 01 Sukamakmur'}*`;
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Papan Pengumuman & Informasi RT
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Publikasi Siaran Berita, Edaran Kerja Bakti, & Keamanan Lingkungan
            </p>
          </div>
        </div>

        <button
          id="btn-buat-pengumuman"
          onClick={() => {
            setFormData(initialForm);
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Pengumuman</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {['all', 'Penting', 'Informasi', 'Kerja Bakti', 'Iuran', 'Keamanan'].map((kat) => (
          <button
            key={kat}
            onClick={() => setFilterKategori(kat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              filterKategori === kat
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white dark:bg-[#161C24] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50'
            }`}
          >
            {kat === 'all' ? 'Semua Pengumuman' : kat}
          </button>
        ))}
      </div>

      {/* Announcements Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredList.length === 0 ? (
          <div className="col-span-2 p-12 text-center bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 text-slate-400">
            Belum ada pengumuman untuk kategori ini.
          </div>
        ) : (
          filteredList.map((p) => (
            <div
              key={p.id}
              className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                      p.kategori === 'Penting'
                        ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                        : p.kategori === 'Kerja Bakti'
                        ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                        : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    <Tag className="w-3 h-3" /> {p.kategori || 'Info'}
                  </span>

                  <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {fmtDate(p.tanggal)}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {p.judul}
                </h4>

                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed whitespace-pre-line">
                  {p.isi}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <User className="w-3 h-3" /> {p.penulis || 'Pengurus RT'}
                </span>

                <div className="flex items-center gap-2">
                  <a
                    href={getBroadcastWaLink(p)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 text-xs font-semibold"
                    title="Broadcast ke WhatsApp Grup Warga"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Broadcast WA</span>
                  </a>

                  <button
                    onClick={() => {
                      if (window.confirm(`Hapus pengumuman "${p.judul}"?`)) {
                        onDeletePengumuman(p.id);
                      }
                    }}
                    className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    title="Hapus Pengumuman"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Buat Pengumuman */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg shadow-2xl">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-emerald-600" /> Buat Pengumuman RT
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
                    Tanggal Terbit *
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
                    Kategori Pengumuman
                  </label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value as KategoriPengumuman })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Informasi">Informasi Umum</option>
                    <option value="Penting">Penting / Urgent</option>
                    <option value="Kerja Bakti">Kerja Bakti & Lingkungan</option>
                    <option value="Iuran">Iuran & Kas</option>
                    <option value="Keamanan">Keamanan & Ronda</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Judul Pengumuman *
                </label>
                <input
                  type="text"
                  required
                  value={formData.judul}
                  onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                  placeholder="Contoh: Kerja Bakti Massal Menyambut HUT RI"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Isi Lengkap Pengumuman *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.isi}
                  onChange={(e) => setFormData({ ...formData, isi: e.target.value })}
                  placeholder="Tuliskan detail info, waktu, tempat, dan instruksi kepada warga..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Penulis / Pengirim
                  </label>
                  <input
                    type="text"
                    value={formData.penulis}
                    onChange={(e) => setFormData({ ...formData, penulis: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status Siaran
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as StatusPengumuman })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Aktif / Tampilkan">Aktif / Tampilkan</option>
                    <option value="Arsip / Selesai">Arsip / Selesai</option>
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
                  Publikasikan Pengumuman
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

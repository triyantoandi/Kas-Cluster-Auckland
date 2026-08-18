import React, { useState } from 'react';
import {
  Calendar,
  Plus,
  Clock,
  MapPin,
  UserCheck,
  CheckCircle,
  AlertCircle,
  Trash2,
  Edit2
} from 'lucide-react';
import { Agenda, StatusAgenda } from '../types';
import { fmtDate } from '../data/storage';

interface AgendaViewProps {
  agendaList: Agenda[];
  onAddAgenda: (a: Omit<Agenda, 'id'>) => void;
  onUpdateAgenda: (a: Agenda) => void;
  onDeleteAgenda: (id: string) => void;
}

export const AgendaView: React.FC<AgendaViewProps> = ({
  agendaList,
  onAddAgenda,
  onUpdateAgenda,
  onDeleteAgenda
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAgenda, setEditingAgenda] = useState<Agenda | null>(null);

  const initialForm = {
    namaKegiatan: '',
    tanggal: new Date().toISOString().split('T')[0],
    jam: '08:00 WIB',
    lokasi: 'Balai Warga Cluster Auckland',
    pj: 'Bpk. Budi Santoso',
    status: 'Terjadwal' as StatusAgenda,
    deskripsi: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const openAddModal = () => {
    setEditingAgenda(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const openEditModal = (a: Agenda) => {
    setEditingAgenda(a);
    setFormData({
      namaKegiatan: a.namaKegiatan,
      tanggal: a.tanggal,
      jam: a.jam,
      lokasi: a.lokasi,
      pj: a.pj,
      status: a.status,
      deskripsi: a.deskripsi || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaKegiatan || !formData.tanggal || !formData.lokasi) {
      alert('Nama kegiatan, tanggal, dan lokasi wajib diisi.');
      return;
    }

    if (editingAgenda) {
      onUpdateAgenda({
        ...editingAgenda,
        ...formData
      });
    } else {
      onAddAgenda(formData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#161C24] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Agenda & Kegiatan Warga RT 01
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Jadwal Rapat RT, Posyandu, Kerja Bakti, & Acara Perayaan Warga
            </p>
          </div>
        </div>

        <button
          id="btn-tambah-agenda"
          onClick={openAddModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Agenda</span>
        </button>
      </div>

      {/* Agenda Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {agendaList.length === 0 ? (
          <div className="col-span-3 p-12 text-center bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 text-slate-400">
            Belum ada jadwal kegiatan terdaftar.
          </div>
        ) : (
          agendaList.map((a) => (
            <div
              key={a.id}
              className="bg-white dark:bg-[#161C24] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                      a.status === 'Terjadwal'
                        ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                        : a.status === 'Sedang Berlangsung'
                        ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 animate-pulse'
                        : a.status === 'Selesai'
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {a.status}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(a)}
                      className="p-1 text-slate-400 hover:text-blue-600"
                      title="Edit Agenda"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Hapus agenda "${a.namaKegiatan}"?`)) {
                          onDeleteAgenda(a.id);
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600"
                      title="Hapus Agenda"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {a.namaKegiatan}
                </h4>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-semibold">{fmtDate(a.tanggal)} • {a.jam}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    <span>{a.lokasi}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-blue-500" />
                    <span>PJ: {a.pj}</span>
                  </div>
                </div>

                {a.deskripsi && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 line-clamp-3">
                    {a.deskripsi}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Form Agenda */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg shadow-2xl">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" /> {editingAgenda ? 'Edit Agenda Kegiatan' : 'Tambah Agenda Kegiatan RT'}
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
                  Nama Kegiatan / Acara *
                </label>
                <input
                  type="text"
                  required
                  value={formData.namaKegiatan}
                  onChange={(e) => setFormData({ ...formData, namaKegiatan: e.target.value })}
                  placeholder="Contoh: Rapat Bulanan Warga RT 01"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Pelaksanaan *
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
                    Waktu / Jam
                  </label>
                  <input
                    type="text"
                    value={formData.jam}
                    onChange={(e) => setFormData({ ...formData, jam: e.target.value })}
                    placeholder="Contoh: 19:30 WIB"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Lokasi Tempat Acara *
                </label>
                <input
                  type="text"
                  required
                  value={formData.lokasi}
                  onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
                  placeholder="Contoh: Balai Warga Cluster Auckland"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Penanggung Jawab (PJ)
                  </label>
                  <input
                    type="text"
                    value={formData.pj}
                    onChange={(e) => setFormData({ ...formData, pj: e.target.value })}
                    placeholder="Nama Pengurus / Sie"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status Kegiatan
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as StatusAgenda })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Terjadwal">Terjadwal</option>
                    <option value="Sedang Berlangsung">Sedang Berlangsung</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Dibatalkan">Dibatalkan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Deskripsi / Rundown Kegiatan
                </label>
                <textarea
                  rows={3}
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  placeholder="Rincian acara atau perlengkapan yang perlu dibawa warga..."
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
                  Simpan Agenda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

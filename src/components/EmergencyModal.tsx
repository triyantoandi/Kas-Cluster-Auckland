import React from 'react';
import { EmergencyContact } from '../types';
import { ShieldAlert, Phone, PhoneCall, X, Siren, Building2, Flame, HeartPulse, Zap } from 'lucide-react';

interface EmergencyModalProps {
  contacts: EmergencyContact[];
  onClose: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ contacts, onClose }) => {
  const getIcon = (kat: string) => {
    switch (kat) {
      case 'Keamanan':
        return <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400" />;
      case 'Kesehatan':
        return <HeartPulse className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
      case 'Bencana':
        return <Flame className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
      case 'Utilitas':
        return <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
      default:
        return <Building2 className="w-5 h-5 text-teal-600 dark:text-teal-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-[#161C24] rounded-2xl max-w-2xl w-full border border-slate-200/90 dark:border-slate-800/90 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-rose-50/50 dark:bg-rose-950/30">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300">
              <Siren className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Kontak Darurat & Pos Satpam 24 Jam
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direktori Cepat Bantuan Keamanan, Medis, Kebakaran, dan Utilitas RT 01 Cluster Auckland
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Grid */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-3">
          {contacts.map((c) => (
            <div
              key={c.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
                  {getIcon(c.kategori)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {c.nama}
                    </h4>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                      {c.kategori}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {c.keterangan}
                  </p>
                  <span className="inline-block text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-1">
                    ● {c.tersedia}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:self-center pl-11 sm:pl-0">
                <a
                  href={`tel:${c.nomor.replace(/[^0-9+]/g, '')}`}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors whitespace-nowrap"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{c.nomor}</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div className="px-6 py-3.5 bg-slate-100 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span>*Untuk kondisi darurat kritis segera hubungi Pos Satpam Utama.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-300 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { IuranWarga, AppConfig } from '../types';
import { fmtRp, fmtDate, fmtDateLong } from '../data/storage';
import { Printer, CheckCircle2, Download, X, QrCode, ShieldCheck, Share2 } from 'lucide-react';

interface KwitansiModalProps {
  iuran: IuranWarga;
  onClose: () => void;
  config?: AppConfig;
}

export const KwitansiModal: React.FC<KwitansiModalProps> = ({ iuran, onClose, config }) => {
  const kwitansiNo = `KW/${iuran.tahun}/${String(iuran.bulan).padStart(2, '0')}/${iuran.id.slice(-5).toUpperCase()}`;
  const bulanNames = [
    '',
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember'
  ];
  const periodeText = `${bulanNames[iuran.bulan] || iuran.bulan} ${iuran.tahun}`;
  const jenisIuranName = iuran.jenisIuran || 'IPL Bulanan (Kebersihan & Keamanan)';
  const clusterName = config?.namaCluster || 'Cluster Auckland';
  const rtRwText = config ? `RT ${config.nomorRT} / RW ${config.nomorRW}` : 'RT 01 / RW 05';

  const handlePrint = () => {
    window.print();
  };

  const handleShareWA = () => {
    const text = `*BUKTI PEMBAYARAN IURAN ${rtRwText.toUpperCase()} ${clusterName.toUpperCase()}*\n\n` +
      `No. Kwitansi: ${kwitansiNo}\n` +
      `Jenis Iuran: ${jenisIuranName}\n` +
      `Nama Warga: ${iuran.nama}\n` +
      `Blok / No. Rumah: ${iuran.nomorRumah}\n` +
      `Periode: ${periodeText}\n` +
      `Nominal: ${fmtRp(iuran.nominal)}\n` +
      `Metode: ${iuran.metodeBayar}\n` +
      `Status: LUNAS (${fmtDate(iuran.tanggalBayar)})\n\n` +
      `Terima kasih atas partisipasi aktif dalam menjaga keamanan & kenyamanan lingkungan ${clusterName}.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-[#161C24] rounded-2xl max-w-xl w-full border border-slate-200/90 dark:border-slate-800/90 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header Action Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 no-print">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Kwitansi Digital Iuran RT Resmi
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShareWA}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition-colors"
              title="Bagikan via WhatsApp"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share WA</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition-opacity"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Kwitansi</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Official Receipt Content */}
        <div className="p-8 text-slate-800 dark:text-slate-100 bg-white dark:bg-[#161C24] relative font-sans print:p-4 print:text-black">
          {/* Header Kop */}
          <div className="text-center pb-5 border-b-2 border-slate-800 dark:border-slate-200">
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <h2 className="text-base font-black tracking-wider uppercase">
                RUKUN TETANGGA {config?.nomorRT || '01'} / RUKUN WARGA {config?.nomorRW || '05'}
              </h2>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            </div>
            <h1 className="text-xl font-black text-emerald-700 dark:text-emerald-400 tracking-tight uppercase">
              {clusterName}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kelurahan {config?.kelurahan || 'Sukamakmur'}, Kecamatan {config?.kecamatan || 'Sejahtera'} • Kontak: {config?.nomorKontakRT || '0812-3456-7890'}
            </p>
          </div>

          {/* Receipt Title & Meta */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 my-5">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400 dark:text-slate-500">
                TANDA TERIMA PEMBAYARAN IURAN RESMI
              </span>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Kwitansi: {jenisIuranName}
              </h3>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                {kwitansiNo}
              </span>
              <p className="text-[11px] text-slate-400">
                Tgl: {fmtDate(iuran.tanggalBayar || new Date().toISOString())}
              </p>
            </div>
          </div>

          {/* Details Table / Grid */}
          <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200/80 dark:border-slate-700/80 mb-5 text-xs space-y-2.5">
            <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700/60">
              <span className="text-slate-500 dark:text-slate-400">Telah Diterima Dari:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{iuran.nama}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700/60">
              <span className="text-slate-500 dark:text-slate-400">Blok & Nomor Rumah:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{iuran.nomorRumah || '-'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700/60">
              <span className="text-slate-500 dark:text-slate-400">Jenis Iuran / Kegiatan:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{jenisIuranName}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700/60">
              <span className="text-slate-500 dark:text-slate-400">Periode Iuran:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{periodeText}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700/60">
              <span className="text-slate-500 dark:text-slate-400">Metode Pembayaran:</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">{iuran.metodeBayar}</span>
            </div>
            {iuran.catatan && (
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Keterangan / Catatan:</span>
                <span className="text-right text-slate-700 dark:text-slate-300 font-medium">
                  {iuran.catatan}
                </span>
              </div>
            )}
          </div>

          {/* Amount Box */}
          <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 mb-6">
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 tracking-wider">
                JUMLAH DIBAYAR
              </span>
              <p className="text-xl font-black text-emerald-800 dark:text-emerald-300">
                {fmtRp(iuran.nominal)}
              </p>
            </div>
            <div className="flex items-center gap-1 px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>LUNAS</span>
            </div>
          </div>

          {/* Footer Signature and QR */}
          <div className="flex items-end justify-between pt-2">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-1.5 flex flex-col items-center justify-center">
                <QrCode className="w-10 h-10 text-slate-800 dark:text-slate-200" />
                <span className="text-[8px] text-slate-400 mt-0.5">VERIFIED</span>
              </div>
              <div className="text-[10px] text-slate-400 max-w-[160px] leading-tight">
                Dokumen sah elektronik {rtRwText} {clusterName}.
              </div>
            </div>

            <div className="text-center text-xs">
              <p className="text-slate-500 dark:text-slate-400 mb-10">
                {clusterName}, {fmtDate(iuran.tanggalBayar || new Date().toISOString())}
                <br />
                <span className="font-semibold text-slate-700 dark:text-slate-300">Bendahara {rtRwText}</span>
              </p>
              <div className="border-t border-slate-400 dark:border-slate-600 pt-1 font-bold text-slate-800 dark:text-slate-200">
                Ibu Ratna Dewi
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

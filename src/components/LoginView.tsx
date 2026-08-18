import React, { useState } from 'react';
import {
  TreePine,
  Lock,
  User as UserIcon,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  MapPin,
  Building2,
  CheckCircle2
} from 'lucide-react';
import { User as UserType } from '../types';
import { StorageService } from '../data/storage';

interface LoginViewProps {
  onLoginSuccess: (user: UserType) => void;
  config?: any;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess, config }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const clusterAddress =
    config?.alamatSekretariat ||
    'Jl. Metland Transyogi, Cileungsi Kidul, Kec. Cileungsi, Kabupaten Bogor, Jawa Barat 16820';

  const rtRw = config ? `RT ${config.nomorRT} / RW ${config.nomorRW}` : 'RT 01 / RW 05';

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim()) {
      setErrorMsg('Silakan masukkan username Anda.');
      return;
    }
    if (!password) {
      setErrorMsg('Silakan masukkan password.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const authResult = StorageService.authenticate(username, password);

      if (authResult.success && authResult.user) {
        onLoginSuccess(authResult.user);
      } else {
        setErrorMsg(authResult.message || 'Username atau password yang Anda masukkan salah.');
      }
      setLoading(false);
    }, 250);
  };

  return (
    <div
      id="login-section"
      className="min-h-screen flex items-center justify-center bg-slate-100/80 dark:bg-[#070A0F] bento-dot-bg p-4 sm:p-6 lg:p-8"
    >
      <div className="w-full max-w-md">
        {/* Main Card Container */}
        <div className="bg-white dark:bg-[#121824] rounded-3xl p-7 sm:p-10 shadow-2xl border border-slate-200/90 dark:border-slate-800/90 space-y-7 relative overflow-hidden">
          {/* Subtle Top Ambient Gradient */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600" />

          {/* Brand Header */}
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 flex items-center justify-center text-white shadow-xl shadow-emerald-950/25 ring-4 ring-emerald-500/10">
              <TreePine className="w-9 h-9" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-300 text-[11px] font-extrabold tracking-wide uppercase mb-2">
                <Building2 className="w-3.5 h-3.5" />
                <span>Sistem Informasi RT • {rtRw}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                KAS Cluster Auckland
              </h1>
            </div>

            {/* Official Address Header */}
            <div className="flex items-start justify-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs px-2 leading-relaxed max-w-sm">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p className="font-medium text-[11px]">{clusterAddress}</p>
            </div>
          </div>

          {/* Error Alert */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in slide-in-from-top-1">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Clean Login Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Username Input */}
            <div className="space-y-1.5">
              <label
                htmlFor="username"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  id="username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-750 text-slate-900 dark:text-white text-xs font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  id="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full pl-10 pr-11 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-750 text-slate-900 dark:text-white text-xs font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me Option */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded-md border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <span>Ingat Sesi di Perangkat Ini</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              id="btn-login-submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-lg shadow-emerald-900/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              <span>{loading ? 'Memverifikasi Akses...' : 'Masuk ke Aplikasi'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Secure SSL & Privacy Badge Footer */}
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-center gap-2 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Sistem Terenkripsi & Hak Akses Terproteksi</span>
          </div>
        </div>

        {/* Outer Footer Note */}
        <div className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500 space-y-1">
          <p className="font-semibold text-slate-500 dark:text-slate-400">
            Pengurus RT 01 / RW 05 Cluster Auckland
          </p>
          <p className="text-[11px]">{clusterAddress}</p>
        </div>
      </div>
    </div>
  );
};

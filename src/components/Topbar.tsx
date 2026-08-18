import React from 'react';
import {
  Menu,
  Moon,
  Sun,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  User,
  ShieldAlert,
  LogOut,
  Sparkles
} from 'lucide-react';
import { User as UserType } from '../types';

interface TopbarProps {
  pageTitle: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  currentUser: UserType | null;
  onResetData: () => void;
  onSwitchUser?: (user: UserType) => void;
  onLogout?: () => void;
  allUsers: UserType[];
}

export const Topbar: React.FC<TopbarProps> = ({
  pageTitle,
  isDark,
  onToggleTheme,
  onOpenMobileMenu,
  currentUser,
  onResetData,
  onSwitchUser,
  onLogout,
  allUsers
}) => {
  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const getRoleColor = (role?: string) => {
    switch (role) {
      case 'admin':
      case 'ketua_rt':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'bendahara':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'sekretaris':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'keamanan':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <header className="sticky top-0 z-30 mb-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 md:px-6 shadow-xs flex flex-wrap items-center justify-between gap-4 transition-colors">
      <div className="flex items-center space-x-3">
        <button
          id="btn-mobile-menu"
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Open Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h2 id="topbar-title" className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {pageTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {currentDate} • Cluster Auckland
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2 md:space-x-3">
        {/* User Role Switcher Dropdown */}
        {allUsers.length > 1 && onSwitchUser && (
          <div className="relative group flex items-center gap-1.5">
            <span className="hidden xl:inline text-[11px] font-bold text-slate-400">
              <Sparkles className="w-3 h-3 text-amber-500 inline mr-1" />
              Ganti Akun Demo:
            </span>
            <select
              value={currentUser?.id || ''}
              onChange={(e) => {
                const selected = allUsers.find(u => u.id === e.target.value);
                if (selected) onSwitchUser(selected);
              }}
              className="text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 focus:outline-none cursor-pointer"
              title="Ganti Pengguna Demo"
            >
              {allUsers.map((u) => (
                <option key={u.id} value={u.id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                  {u.name} ({u.role.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Reset Data Button (Only for Admin/Ketua RT) */}
        {(currentUser?.role === 'admin' || currentUser?.role === 'ketua_rt') && (
          <button
            id="btn-reset-data"
            onClick={onResetData}
            title="Reset Data ke Default"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Reset Data</span>
          </button>
        )}

        {/* Dark Mode Toggle */}
        <button
          id="btn-toggle-theme"
          onClick={onToggleTheme}
          title={isDark ? 'Mode Terang' : 'Mode Gelap'}
          className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          aria-label="Toggle Theme"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </button>

        {/* User profile avatar badge */}
        <div className="flex items-center space-x-2 pl-2 border-l border-slate-200 dark:border-slate-800">
          <img
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
            alt={currentUser?.name || 'User'}
            className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shadow-xs"
          />
          <div className="text-left hidden sm:block">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
              {currentUser?.name?.split(' ')[0] || 'Pengguna'}
            </p>
            <span className={`inline-flex items-center text-[10px] px-1.5 py-0.5 rounded-md font-bold border ${getRoleColor(currentUser?.role)}`}>
              {currentUser?.role || 'Warga'}
            </span>
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              title="Keluar / Logout"
              className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors ml-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

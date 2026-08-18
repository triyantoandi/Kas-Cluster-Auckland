import React from 'react';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  FileText,
  Wallet,
  Banknote,
  Package,
  Megaphone,
  Calendar,
  LogOut,
  TreePine,
  AlertTriangle,
  Siren,
  Settings,
  X
} from 'lucide-react';
import { User, AppConfig } from '../types';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  currentUser: User | null;
  onLogout: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenEmergencyModal?: () => void;
  pendingAduanCount?: number;
  config?: AppConfig;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  currentUser,
  onLogout,
  isOpenMobile,
  onCloseMobile,
  onOpenEmergencyModal,
  pendingAduanCount = 0,
  config
}) => {
  const allMenuItems = [
    { id: 'dashboard', label: 'Dashboard RT', icon: LayoutDashboard, roles: ['admin', 'ketua_rt', 'bendahara', 'sekretaris', 'keamanan', 'warga'] },
    { id: 'warga', label: 'Data Warga', icon: Users, roles: ['admin', 'ketua_rt', 'bendahara', 'sekretaris', 'keamanan', 'warga'] },
    { id: 'kk', label: 'Data Kartu Keluarga', icon: CreditCard, roles: ['admin', 'ketua_rt', 'bendahara', 'sekretaris', 'keamanan'] },
    { id: 'surat', label: 'Surat Menyurat', icon: FileText, roles: ['admin', 'ketua_rt', 'bendahara', 'sekretaris', 'warga'] },
    { id: 'kas', label: 'Buku Kas RT', icon: Wallet, roles: ['admin', 'ketua_rt', 'bendahara', 'sekretaris', 'warga'] },
    { id: 'iuran', label: 'Iuran Warga & IPL', icon: Banknote, roles: ['admin', 'ketua_rt', 'bendahara', 'sekretaris', 'warga'] },
    { id: 'inventaris', label: 'Inventaris & Pinjam', icon: Package, roles: ['admin', 'ketua_rt', 'bendahara', 'sekretaris', 'keamanan', 'warga'] },
    { id: 'lapor', label: 'Lapor RT (Aduan)', icon: AlertTriangle, badge: pendingAduanCount, roles: ['admin', 'ketua_rt', 'bendahara', 'sekretaris', 'keamanan', 'warga'] },
    { id: 'pengumuman', label: 'Pengumuman', icon: Megaphone, roles: ['admin', 'ketua_rt', 'bendahara', 'sekretaris', 'keamanan', 'warga'] },
    { id: 'agenda', label: 'Agenda Kegiatan', icon: Calendar, roles: ['admin', 'ketua_rt', 'bendahara', 'sekretaris', 'keamanan', 'warga'] },
    { id: 'pengaturan', label: 'Master & Hak Akses', icon: Settings, roles: ['admin', 'ketua_rt'] },
  ];

  const currentRole = currentUser?.role || 'admin';
  const menuItems = allMenuItems.filter(item => item.roles.includes(currentRole));

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        id="sidebar"
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#105c38] text-white flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpenMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 flex items-center justify-between border-b border-emerald-800/60">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-950/30 text-white">
              <TreePine className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight tracking-tight text-white flex items-center gap-1.5">
                KAS Cluster
              </h1>
              <p className="text-xs text-emerald-200/90 font-medium">
                {config ? `${config.namaCluster} • RT ${config.nomorRT}/RW ${config.nomorRW}` : 'Auckland • RT 01/RW 05'}
              </p>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800/60"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                className={`relative group w-full flex items-center px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 overflow-hidden text-left ${
                  isActive
                    ? 'text-white bg-emerald-700/80 shadow-md shadow-emerald-950/30'
                    : 'text-emerald-100/80 hover:text-white hover:bg-emerald-800/50'
                }`}
              >
                {isActive && (
                  <div className="absolute inset-0 rounded-xl border border-emerald-400/50 pointer-events-none" />
                )}

                <Icon
                  className={`w-4 h-4 mr-3 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? 'text-emerald-300' : 'text-emerald-200/70'
                  }`}
                />
                <span className="truncate flex-1">{item.label}</span>

                {Boolean(item.badge && item.badge > 0) && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white animate-pulse">
                    {item.badge}
                  </span>
                )}

                {isActive && (
                  <div className="w-1.5 h-4 rounded-full bg-emerald-300 shadow-sm shadow-emerald-200 ml-2" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Emergency SOS Quick Button */}
        {onOpenEmergencyModal && (
          <div className="px-3 pb-2">
            <button
              onClick={onOpenEmergencyModal}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold shadow-md transition-all border border-rose-400/30"
            >
              <Siren className="w-4 h-4 animate-pulse" />
              <span>SOS & Pos Satpam 24 Jam</span>
            </button>
          </div>
        )}

        {/* User Card & Logout Footer */}
        <div className="p-3 border-t border-emerald-800/60 bg-emerald-950/30">
          <div className="flex items-center space-x-3 px-3 py-2 rounded-xl bg-emerald-900/40 mb-2">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center ring-2 ring-emerald-400/40">
              {currentUser?.name ? currentUser.name.charAt(0) : 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {currentUser?.name || 'Administrator'}
              </p>
              <p className="text-[10px] text-emerald-300 uppercase tracking-wider font-bold">
                {currentUser?.role || 'Admin'}
              </p>
            </div>
          </div>

          <button
            id="btn-logout"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-rose-200 hover:text-rose-100 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Aplikasi</span>
          </button>
        </div>
      </aside>
    </>
  );
};

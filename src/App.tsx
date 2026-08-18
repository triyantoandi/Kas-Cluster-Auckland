import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DashboardView } from './components/DashboardView';
import { WargaView } from './components/WargaView';
import { KKView } from './components/KKView';
import { SuratView } from './components/SuratView';
import { KasView } from './components/KasView';
import { IuranView } from './components/IuranView';
import { InventarisView } from './components/InventarisView';
import { PengaduanView } from './components/PengaduanView';
import { PengumumanView } from './components/PengumumanView';
import { AgendaView } from './components/AgendaView';
import { PengaturanView } from './components/PengaturanView';
import { LoginView } from './components/LoginView';
import { EmergencyModal } from './components/EmergencyModal';
import { StorageService } from './data/storage';
import {
  Warga,
  KartuKeluarga,
  Surat,
  KasTransaksi,
  IuranWarga,
  Inventaris,
  PeminjamanInventaris,
  LaporPengaduan,
  EmergencyContact,
  Pengumuman,
  Agenda,
  User,
  AppConfig,
  JenisKas
} from './types';

export default function App() {
  // User Management State
  const [users, setUsers] = useState<User[]>(() => {
    return StorageService.getUsers();
  });

  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    return StorageService.getAuthUser() || StorageService.getUsers()[0];
  });

  // App Configuration State (Flexible & Customizable)
  const [config, setConfig] = useState<AppConfig>(() => {
    return StorageService.getConfig();
  });

  // Navigation State
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [isOpenMobile, setIsOpenMobile] = useState<boolean>(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState<boolean>(false);

  // Theme State
  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem('kascluster_theme_mode') === 'dark';
  });

  // Database States
  const [wargaList, setWargaList] = useState<Warga[]>([]);
  const [kkList, setKkList] = useState<KartuKeluarga[]>([]);
  const [kasList, setKasList] = useState<KasTransaksi[]>([]);
  const [iuranList, setIuranList] = useState<IuranWarga[]>([]);
  const [suratList, setSuratList] = useState<Surat[]>([]);
  const [inventarisList, setInventarisList] = useState<Inventaris[]>([]);
  const [peminjamanList, setPeminjamanList] = useState<PeminjamanInventaris[]>([]);
  const [pengaduanList, setPengaduanList] = useState<LaporPengaduan[]>([]);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [agendaList, setAgendaList] = useState<Agenda[]>([]);

  // Load Initial Data
  const refreshAllData = () => {
    setUsers(StorageService.getUsers());
    setConfig(StorageService.getConfig());
    setWargaList(StorageService.getWarga());
    setKkList(StorageService.getKK());
    setKasList(StorageService.getKas());
    setIuranList(StorageService.getIuran());
    setSuratList(StorageService.getSurat());
    setInventarisList(StorageService.getInventaris());
    setPeminjamanList(StorageService.getPeminjaman());
    setPengaduanList(StorageService.getPengaduan());
    setEmergencyContacts(StorageService.getEmergencyContacts());
    setPengumumanList(StorageService.getPengumuman());
    setAgendaList(StorageService.getAgenda());
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  // Auth Handlers
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    StorageService.setAuthUser(user);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    StorageService.logout();
    setCurrentUser(null);
  };

  const handleSwitchUser = (user: User) => {
    setCurrentUser(user);
    StorageService.setAuthUser(user);
  };

  const handleAddUser = (newUserData: Omit<User, 'id'>) => {
    StorageService.addUser(newUserData);
    refreshAllData();
  };

  const handleUpdateUser = (updatedUser: User) => {
    StorageService.updateUser(updatedUser);
    if (currentUser?.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
    refreshAllData();
  };

  const handleDeleteUser = (id: string) => {
    StorageService.deleteUser(id);
    refreshAllData();
  };

  const handleResetPassword = (userId: string, newPass: string) => {
    StorageService.resetUserPassword(userId, newPass);
    refreshAllData();
  };

  const handleChangeMyPassword = (oldPass: string, newPass: string) => {
    if (!currentUser) return { success: false, message: 'Tidak ada sesi aktif.' };
    const result = StorageService.changePassword(currentUser.id, oldPass, newPass);
    if (result.success) {
      refreshAllData();
    }
    return result;
  };

  // Theme sync effect
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-bs-theme', 'dark');
      localStorage.setItem('kascluster_theme_mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-bs-theme', 'light');
      localStorage.setItem('kascluster_theme_mode', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  // Config Update Handler
  const handleUpdateConfig = (newConfig: AppConfig) => {
    setConfig(newConfig);
    StorageService.saveConfig(newConfig);
  };

  // Custom Iuran On-The-Fly Handler
  const handleAddCustomJenisIuran = (nama: string, nominal: number) => {
    if (!nama.trim()) return;
    const exists = config.jenisIuranList.some((j) => j.nama.toLowerCase() === nama.trim().toLowerCase());
    if (exists) return;

    const newConfig: AppConfig = {
      ...config,
      jenisIuranList: [
        ...config.jenisIuranList,
        {
          id: `ji-${Date.now()}`,
          nama: nama.trim(),
          nominalDefault: nominal || 50000,
          deskripsi: 'Ditambahkan langsung dari pencatatan iuran'
        }
      ]
    };
    handleUpdateConfig(newConfig);
  };

  // Custom Kas Category On-The-Fly Handler
  const handleAddCustomKasKategori = (kategori: string, jenis: JenisKas) => {
    if (!kategori.trim()) return;
    const listKey: 'kategoriKasMasuk' | 'kategoriKasKeluar' =
      jenis === 'Masuk' ? 'kategoriKasMasuk' : 'kategoriKasKeluar';
    const currentList = config[listKey] || [];
    if (currentList.includes(kategori.trim())) return;

    const newConfig: AppConfig = {
      ...config,
      [listKey]: [...currentList, kategori.trim()]
    };
    handleUpdateConfig(newConfig);
  };

  // Quick Modal from Dashboard
  const handleOpenQuickModal = (type: 'warga' | 'surat' | 'kas' | 'iuran') => {
    setCurrentPage(type);
    setTimeout(() => {
      const btn =
        document.getElementById(`btn-tambah-${type}`) ||
        document.getElementById(`btn-buat-${type}`) ||
        document.getElementById(`btn-catat-${type}`);
      if (btn) btn.click();
    }, 100);
  };

  const handleResetData = () => {
    if (window.confirm('Apakah Anda yakin ingin mereset seluruh data simulasi ke data awal?')) {
      StorageService.resetAll();
      refreshAllData();
      alert('Data berhasil direset ke pengaturan awal.');
    }
  };

  // Page titles mapping
  const pageTitles: Record<string, string> = {
    dashboard: 'Dashboard Utama RT',
    warga: 'Data Kependudukan (Warga)',
    kk: 'Data Kartu Keluarga (KK)',
    surat: 'Layanan Surat Pengantar RT',
    kas: 'Buku Kas & Transparansi Keuangan',
    iuran: 'Pencatatan Iuran Bulanan (IPL)',
    inventaris: 'Inventaris Sarana & Peminjaman',
    lapor: 'Lapor RT & Layanan Pengaduan',
    pengumuman: 'Papan Pengumuman Lingkungan',
    agenda: 'Jadwal Agenda Kegiatan RT',
    pengaturan: 'Master Data & Hak Akses Login'
  };

  const pendingAduanCount = pengaduanList.filter((a) => a.status === 'Menunggu Respon').length;

  // If not logged in, show Login Screen
  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLoginSuccess} config={config} />;
  }

  return (
    <div className="min-h-screen bg-[#F0F1F3] dark:bg-[#0B0F17] text-slate-800 dark:text-slate-100 flex flex-col md:flex-row transition-colors bento-dot-bg antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        currentUser={currentUser}
        onLogout={handleLogout}
        isOpenMobile={isOpenMobile}
        onCloseMobile={() => setIsOpenMobile(false)}
        onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
        pendingAduanCount={pendingAduanCount}
        config={config}
      />

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full flex-1">
          {/* Topbar */}
          <Topbar
            pageTitle={pageTitles[currentPage] || 'Dashboard'}
            isDark={isDark}
            onToggleTheme={toggleTheme}
            onOpenMobileMenu={() => setIsOpenMobile(true)}
            currentUser={currentUser}
            onResetData={handleResetData}
            onSwitchUser={handleSwitchUser}
            onLogout={handleLogout}
            allUsers={users}
          />

          {/* Page Routing Views */}
          <main className="transition-opacity duration-200">
            {currentPage === 'dashboard' && (
              <DashboardView
                wargaList={wargaList}
                kkList={kkList}
                kasList={kasList}
                iuranList={iuranList}
                pengumumanList={pengumumanList}
                agendaList={agendaList}
                pengaduanList={pengaduanList}
                peminjamanList={peminjamanList}
                onNavigate={setCurrentPage}
                onOpenQuickModal={handleOpenQuickModal}
                onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
              />
            )}

            {currentPage === 'warga' && (
              <WargaView
                wargaList={wargaList}
                onAddWarga={(w) => {
                  StorageService.addWarga(w);
                  refreshAllData();
                }}
                onUpdateWarga={(w) => {
                  StorageService.updateWarga(w);
                  refreshAllData();
                }}
                onDeleteWarga={(id) => {
                  StorageService.deleteWarga(id);
                  refreshAllData();
                }}
                config={config}
              />
            )}

            {currentPage === 'kk' && (
              <KKView
                kkList={kkList}
                wargaList={wargaList}
                onAddKK={(k) => {
                  StorageService.addKK(k);
                  refreshAllData();
                }}
                onUpdateKK={(k) => {
                  StorageService.updateKK(k);
                  refreshAllData();
                }}
                onDeleteKK={(id) => {
                  StorageService.deleteKK(id);
                  refreshAllData();
                }}
              />
            )}

            {currentPage === 'surat' && (
              <SuratView
                suratList={suratList}
                wargaList={wargaList}
                onAddSurat={(s) => {
                  const created = StorageService.addSurat(s);
                  refreshAllData();
                  return created;
                }}
                onDeleteSurat={(id) => {
                  StorageService.deleteSurat(id);
                  refreshAllData();
                }}
              />
            )}

            {currentPage === 'kas' && (
              <KasView
                kasList={kasList}
                onAddKas={(k) => {
                  StorageService.addKas(k);
                  refreshAllData();
                }}
                onDeleteKas={(id) => {
                  StorageService.deleteKas(id);
                  refreshAllData();
                }}
                config={config}
                onAddCustomKasKategori={handleAddCustomKasKategori}
              />
            )}

            {currentPage === 'iuran' && (
              <IuranView
                iuranList={iuranList}
                wargaList={wargaList}
                onAddIuran={(i) => {
                  StorageService.addIuran(i);
                  refreshAllData();
                }}
                onMarkLunas={(id, tgl) => {
                  StorageService.markIuranLunas(id, tgl);
                  refreshAllData();
                }}
                onDeleteIuran={(id) => {
                  StorageService.deleteIuran(id);
                  refreshAllData();
                }}
                config={config}
                onAddCustomJenisIuran={handleAddCustomJenisIuran}
              />
            )}

            {currentPage === 'inventaris' && (
              <InventarisView
                inventarisList={inventarisList}
                peminjamanList={peminjamanList}
                wargaList={wargaList}
                onAddInventaris={(inv) => {
                  StorageService.addInventaris(inv);
                  refreshAllData();
                }}
                onUpdateInventaris={(inv) => {
                  StorageService.updateInventaris(inv);
                  refreshAllData();
                }}
                onDeleteInventaris={(id) => {
                  StorageService.deleteInventaris(id);
                  refreshAllData();
                }}
                onAddPeminjaman={(p) => {
                  StorageService.addPeminjaman(p);
                  refreshAllData();
                }}
                onUpdatePeminjaman={(p) => {
                  StorageService.updatePeminjaman(p);
                  refreshAllData();
                }}
                onDeletePeminjaman={(id) => {
                  StorageService.deletePeminjaman(id);
                  refreshAllData();
                }}
              />
            )}

            {currentPage === 'lapor' && (
              <PengaduanView
                pengaduanList={pengaduanList}
                wargaList={wargaList}
                onAddPengaduan={(a) => {
                  StorageService.addPengaduan(a);
                  refreshAllData();
                }}
                onUpdatePengaduan={(a) => {
                  StorageService.updatePengaduan(a);
                  refreshAllData();
                }}
                onDeletePengaduan={(id) => {
                  StorageService.deletePengaduan(id);
                  refreshAllData();
                }}
              />
            )}

            {currentPage === 'pengumuman' && (
              <PengumumanView
                pengumumanList={pengumumanList}
                onAddPengumuman={(p) => {
                  StorageService.addPengumuman(p);
                  refreshAllData();
                }}
                onDeletePengumuman={(id) => {
                  StorageService.deletePengumuman(id);
                  refreshAllData();
                }}
              />
            )}

            {currentPage === 'agenda' && (
              <AgendaView
                agendaList={agendaList}
                onAddAgenda={(a) => {
                  StorageService.addAgenda(a);
                  refreshAllData();
                }}
                onUpdateAgenda={(a) => {
                  StorageService.updateAgenda(a);
                  refreshAllData();
                }}
                onDeleteAgenda={(id) => {
                  StorageService.deleteAgenda(id);
                  refreshAllData();
                }}
              />
            )}

            {currentPage === 'pengaturan' && (
              <PengaturanView
                config={config}
                onUpdateConfig={handleUpdateConfig}
                onResetAllData={handleResetData}
                users={users}
                currentUser={currentUser}
                onAddUser={handleAddUser}
                onUpdateUser={handleUpdateUser}
                onDeleteUser={handleDeleteUser}
                onResetPassword={handleResetPassword}
                onChangeMyPassword={handleChangeMyPassword}
                onSwitchUser={handleSwitchUser}
              />
            )}
          </main>

          {/* Footer */}
          <footer className="mt-12 py-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400 no-print space-y-1">
            <p>
              © 2026 <strong>KAS Cluster Auckland</strong> • RT {config.nomorRT} / RW {config.nomorRW} {config.kelurahan}, {config.kecamatan}.
            </p>
            <p className="text-[11px] text-slate-400/80">
              {config.alamatSekretariat || 'Jl. Metland Transyogi, Cileungsi Kidul, Kec. Cileungsi, Kabupaten Bogor, Jawa Barat 16820'}
            </p>
          </footer>
        </div>
      </div>

      {/* Emergency & Pos Satpam 24 Jam Modal */}
      {isEmergencyModalOpen && (
        <EmergencyModal
          contacts={emergencyContacts}
          onClose={() => setIsEmergencyModalOpen(false)}
        />
      )}
    </div>
  );
}

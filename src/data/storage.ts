import {
  Warga,
  KartuKeluarga,
  Surat,
  KasTransaksi,
  IuranWarga,
  Inventaris,
  Pengumuman,
  Agenda,
  User,
  PeminjamanInventaris,
  LaporPengaduan,
  EmergencyContact
} from '../types';
import {
  INITIAL_WARGA,
  INITIAL_KK,
  INITIAL_KAS,
  INITIAL_IURAN,
  INITIAL_SURAT,
  INITIAL_INVENTARIS,
  INITIAL_PENGUMUMAN,
  INITIAL_AGENDA,
  INITIAL_PEMINJAMAN,
  INITIAL_PENGADUAN,
  EMERGENCY_CONTACTS,
  DEFAULT_USERS,
  DEFAULT_CONFIG
} from './initialData';
import { AppConfig, JenisIuranMaster } from '../types';

const KEYS = {
  WARGA: 'kascluster_warga_v1',
  KK: 'kascluster_kk_v1',
  KAS: 'kascluster_kas_v1',
  IURAN: 'kascluster_iuran_v1',
  SURAT: 'kascluster_surat_v1',
  INVENTARIS: 'kascluster_inventaris_v1',
  PENGUMUMAN: 'kascluster_pengumuman_v1',
  AGENDA: 'kascluster_agenda_v1',
  PEMINJAMAN: 'kascluster_peminjaman_v1',
  PENGADUAN: 'kascluster_pengaduan_v1',
  EMERGENCY: 'kascluster_emergency_v1',
  AUTH: 'kascluster_auth_user_v1',
  USERS: 'kascluster_users_v1',
  THEME: 'kascluster_theme_mode',
  CONFIG: 'kascluster_app_config_v1',
};

function getStorage<T>(key: string, defaultVal: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) {
      localStorage.setItem(key, JSON.stringify(defaultVal));
      return defaultVal;
    }
    return JSON.parse(item);
  } catch {
    return defaultVal;
  }
}

function setStorage<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.error(`Error saving to storage (${key})`, err);
  }
}

export const StorageService = {
  // Warga
  getWarga(): Warga[] {
    return getStorage<Warga[]>(KEYS.WARGA, INITIAL_WARGA);
  },
  saveWarga(data: Warga[]): void {
    setStorage(KEYS.WARGA, data);
  },
  addWarga(item: Omit<Warga, 'id'>): Warga {
    const list = this.getWarga();
    const newItem: Warga = {
      ...item,
      id: `w-${Date.now()}`
    };
    list.unshift(newItem);
    this.saveWarga(list);
    return newItem;
  },
  updateWarga(item: Warga): void {
    const list = this.getWarga().map(w => w.id === item.id ? item : w);
    this.saveWarga(list);
  },
  deleteWarga(id: string): void {
    const list = this.getWarga().filter(w => w.id !== id);
    this.saveWarga(list);
  },

  // Kartu Keluarga
  getKK(): KartuKeluarga[] {
    return getStorage<KartuKeluarga[]>(KEYS.KK, INITIAL_KK);
  },
  saveKK(data: KartuKeluarga[]): void {
    setStorage(KEYS.KK, data);
  },
  addKK(item: Omit<KartuKeluarga, 'id'>): KartuKeluarga {
    const list = this.getKK();
    const newItem: KartuKeluarga = {
      ...item,
      id: `kk-${Date.now()}`
    };
    list.unshift(newItem);
    this.saveKK(list);
    return newItem;
  },
  updateKK(item: KartuKeluarga): void {
    const list = this.getKK().map(k => k.id === item.id ? item : k);
    this.saveKK(list);
  },
  deleteKK(id: string): void {
    const list = this.getKK().filter(k => k.id !== id && k.noKK !== id);
    this.saveKK(list);
  },

  // Kas RT
  getKas(): KasTransaksi[] {
    return getStorage<KasTransaksi[]>(KEYS.KAS, INITIAL_KAS);
  },
  saveKas(data: KasTransaksi[]): void {
    setStorage(KEYS.KAS, data);
  },
  addKas(item: Omit<KasTransaksi, 'id' | 'saldo'>): KasTransaksi {
    const list = this.getKas();
    const lastSaldo = list.length > 0 ? list[list.length - 1].saldo : 0;
    const nominal = Number(item.nominal);
    const newSaldo = item.jenis === 'Masuk' ? lastSaldo + nominal : lastSaldo - nominal;

    const newItem: KasTransaksi = {
      ...item,
      nominal,
      saldo: newSaldo,
      id: `kas-${Date.now()}`
    };
    list.push(newItem);
    this.saveKas(list);
    return newItem;
  },
  deleteKas(id: string): void {
    const list = this.getKas().filter(k => k.id !== id);
    // Recalculate running balance
    let curr = 0;
    const recomputed = list.map(t => {
      curr = t.jenis === 'Masuk' ? curr + t.nominal : curr - t.nominal;
      return { ...t, saldo: curr };
    });
    this.saveKas(recomputed);
  },

  // Iuran Warga
  getIuran(): IuranWarga[] {
    return getStorage<IuranWarga[]>(KEYS.IURAN, INITIAL_IURAN);
  },
  saveIuran(data: IuranWarga[]): void {
    setStorage(KEYS.IURAN, data);
  },
  addIuran(item: Omit<IuranWarga, 'id'>): IuranWarga {
    const list = this.getIuran();
    const newItem: IuranWarga = {
      ...item,
      id: `i-${Date.now()}`
    };
    list.unshift(newItem);
    this.saveIuran(list);

    // If marked as Lunas, optionally log to Kas as Iuran Warga
    if (item.status === 'Lunas') {
      this.addKas({
        tanggal: item.tanggalBayar || new Date().toISOString().split('T')[0],
        jenis: 'Masuk',
        kategori: 'Iuran Warga',
        nominal: item.nominal,
        pihakTerkait: `${item.nama} (${item.nomorRumah || 'Warga'})`,
        keterangan: `Iuran Bulanan Periode ${item.bulan}/${item.tahun} via ${item.metodeBayar}`
      });
    }

    return newItem;
  },
  updateIuran(item: IuranWarga): void {
    const list = this.getIuran().map(i => i.id === item.id ? item : i);
    this.saveIuran(list);
  },
  markIuranLunas(id: string, tanggalBayar: string): void {
    const list = this.getIuran();
    const target = list.find(i => i.id === id);
    if (target) {
      target.status = 'Lunas';
      target.tanggalBayar = tanggalBayar;
      this.saveIuran(list);

      // Auto create Kas entry
      this.addKas({
        tanggal: tanggalBayar,
        jenis: 'Masuk',
        kategori: 'Iuran Warga',
        nominal: target.nominal,
        pihakTerkait: `${target.nama} (${target.nomorRumah || 'Warga'})`,
        keterangan: `Pelunasan Iuran ${target.bulan}/${target.tahun} via ${target.metodeBayar}`
      });
    }
  },
  deleteIuran(id: string): void {
    const list = this.getIuran().filter(i => i.id !== id);
    this.saveIuran(list);
  },

  // Surat Menyurat
  getSurat(): Surat[] {
    return getStorage<Surat[]>(KEYS.SURAT, INITIAL_SURAT);
  },
  saveSurat(data: Surat[]): void {
    setStorage(KEYS.SURAT, data);
  },
  addSurat(item: Omit<Surat, 'id' | 'nomorSurat'>): Surat {
    const list = this.getSurat();
    const count = list.length + 1;
    const romanMonths = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
    const now = new Date();
    const roman = romanMonths[now.getMonth()];
    const year = now.getFullYear();
    const padded = String(count + 40).padStart(3, '0');
    const autoNo = `${padded}/SP-RT01/${roman}/${year}`;

    const newItem: Surat = {
      ...item,
      id: `srt-${Date.now()}`,
      nomorSurat: autoNo,
    };
    list.unshift(newItem);
    this.saveSurat(list);
    return newItem;
  },
  deleteSurat(id: string): void {
    const list = this.getSurat().filter(s => s.id !== id);
    this.saveSurat(list);
  },

  // Inventaris
  getInventaris(): Inventaris[] {
    return getStorage<Inventaris[]>(KEYS.INVENTARIS, INITIAL_INVENTARIS);
  },
  saveInventaris(data: Inventaris[]): void {
    setStorage(KEYS.INVENTARIS, data);
  },
  addInventaris(item: Omit<Inventaris, 'id'>): Inventaris {
    const list = this.getInventaris();
    const newItem: Inventaris = {
      ...item,
      id: `inv-${Date.now()}`
    };
    list.unshift(newItem);
    this.saveInventaris(list);
    return newItem;
  },
  updateInventaris(item: Inventaris): void {
    const list = this.getInventaris().map(inv => inv.id === item.id ? item : inv);
    this.saveInventaris(list);
  },
  deleteInventaris(id: string): void {
    const list = this.getInventaris().filter(inv => inv.id !== id);
    this.saveInventaris(list);
  },

  // Pengumuman
  getPengumuman(): Pengumuman[] {
    return getStorage<Pengumuman[]>(KEYS.PENGUMUMAN, INITIAL_PENGUMUMAN);
  },
  savePengumuman(data: Pengumuman[]): void {
    setStorage(KEYS.PENGUMUMAN, data);
  },
  addPengumuman(item: Omit<Pengumuman, 'id'>): Pengumuman {
    const list = this.getPengumuman();
    const newItem: Pengumuman = {
      ...item,
      id: `p-${Date.now()}`
    };
    list.unshift(newItem);
    this.savePengumuman(list);
    return newItem;
  },
  updatePengumuman(item: Pengumuman): void {
    const list = this.getPengumuman().map(p => p.id === item.id ? item : p);
    this.savePengumuman(list);
  },
  deletePengumuman(id: string): void {
    const list = this.getPengumuman().filter(p => p.id !== id);
    this.savePengumuman(list);
  },

  // Agenda
  getAgenda(): Agenda[] {
    return getStorage<Agenda[]>(KEYS.AGENDA, INITIAL_AGENDA);
  },
  saveAgenda(data: Agenda[]): void {
    setStorage(KEYS.AGENDA, data);
  },
  addAgenda(item: Omit<Agenda, 'id'>): Agenda {
    const list = this.getAgenda();
    const newItem: Agenda = {
      ...item,
      id: `a-${Date.now()}`
    };
    list.unshift(newItem);
    this.saveAgenda(list);
    return newItem;
  },
  updateAgenda(item: Agenda): void {
    const list = this.getAgenda().map(a => a.id === item.id ? item : a);
    this.saveAgenda(list);
  },
  deleteAgenda(id: string): void {
    const list = this.getAgenda().filter(a => a.id !== id);
    this.saveAgenda(list);
  },

  // Peminjaman Inventaris
  getPeminjaman(): PeminjamanInventaris[] {
    return getStorage<PeminjamanInventaris[]>(KEYS.PEMINJAMAN, INITIAL_PEMINJAMAN);
  },
  savePeminjaman(data: PeminjamanInventaris[]): void {
    setStorage(KEYS.PEMINJAMAN, data);
  },
  addPeminjaman(item: Omit<PeminjamanInventaris, 'id'>): PeminjamanInventaris {
    const list = this.getPeminjaman();
    const newItem: PeminjamanInventaris = {
      ...item,
      id: `pinjam-${Date.now()}`
    };
    list.unshift(newItem);
    this.savePeminjaman(list);

    // If approved or active, reduce available inventory
    if (item.status === 'Dipinjam / Disetujui') {
      const invList = this.getInventaris();
      const targetInv = invList.find(i => i.id === item.inventarisId);
      if (targetInv) {
        targetInv.tersedia = Math.max(0, targetInv.tersedia - item.jumlah);
        this.saveInventaris(invList);
      }
    }

    return newItem;
  },
  updatePeminjaman(item: PeminjamanInventaris): void {
    const prevList = this.getPeminjaman();
    const prevItem = prevList.find(p => p.id === item.id);
    const updated = prevList.map(p => p.id === item.id ? item : p);
    this.savePeminjaman(updated);

    // If status changed to returned, restore available inventory
    if (prevItem && prevItem.status !== 'Sudah Dikembalikan' && item.status === 'Sudah Dikembalikan') {
      const invList = this.getInventaris();
      const targetInv = invList.find(i => i.id === item.inventarisId);
      if (targetInv) {
        targetInv.tersedia = Math.min(targetInv.jumlah, targetInv.tersedia + item.jumlah);
        this.saveInventaris(invList);
      }
    }
  },
  deletePeminjaman(id: string): void {
    const list = this.getPeminjaman().filter(p => p.id !== id);
    this.savePeminjaman(list);
  },

  // Lapor RT / Pengaduan Lingkungan
  getPengaduan(): LaporPengaduan[] {
    return getStorage<LaporPengaduan[]>(KEYS.PENGADUAN, INITIAL_PENGADUAN);
  },
  savePengaduan(data: LaporPengaduan[]): void {
    setStorage(KEYS.PENGADUAN, data);
  },
  addPengaduan(item: Omit<LaporPengaduan, 'id' | 'tanggal' | 'status'>): LaporPengaduan {
    const list = this.getPengaduan();
    const newItem: LaporPengaduan = {
      ...item,
      id: `aduan-${Date.now()}`,
      tanggal: new Date().toISOString().split('T')[0],
      status: 'Menunggu Respon'
    };
    list.unshift(newItem);
    this.savePengaduan(list);
    return newItem;
  },
  updatePengaduan(item: LaporPengaduan): void {
    const list = this.getPengaduan().map(a => a.id === item.id ? item : a);
    this.savePengaduan(list);
  },
  deletePengaduan(id: string): void {
    const list = this.getPengaduan().filter(a => a.id !== id);
    this.savePengaduan(list);
  },

  // Emergency Directory
  getEmergencyContacts(): EmergencyContact[] {
    return getStorage<EmergencyContact[]>(KEYS.EMERGENCY, EMERGENCY_CONTACTS);
  },
  saveEmergencyContacts(data: EmergencyContact[]): void {
    setStorage(KEYS.EMERGENCY, data);
  },

  // App Configuration & Master Categories
  getAppConfig(): AppConfig {
    const loaded = getStorage<AppConfig>(KEYS.CONFIG, DEFAULT_CONFIG);
    // Ensure all arrays and properties exist in case of partial cached storage
    return {
      ...DEFAULT_CONFIG,
      ...loaded,
      jenisIuranList: loaded.jenisIuranList?.length ? loaded.jenisIuranList : DEFAULT_CONFIG.jenisIuranList,
      kategoriKasMasuk: loaded.kategoriKasMasuk?.length ? loaded.kategoriKasMasuk : DEFAULT_CONFIG.kategoriKasMasuk,
      kategoriKasKeluar: loaded.kategoriKasKeluar?.length ? loaded.kategoriKasKeluar : DEFAULT_CONFIG.kategoriKasKeluar,
      kategoriAduan: loaded.kategoriAduan?.length ? loaded.kategoriAduan : DEFAULT_CONFIG.kategoriAduan,
      kategoriPengumuman: loaded.kategoriPengumuman?.length ? loaded.kategoriPengumuman : DEFAULT_CONFIG.kategoriPengumuman,
      jenisSuratList: loaded.jenisSuratList?.length ? loaded.jenisSuratList : DEFAULT_CONFIG.jenisSuratList,
      sumberDanaInventaris: loaded.sumberDanaInventaris?.length ? loaded.sumberDanaInventaris : DEFAULT_CONFIG.sumberDanaInventaris,
      kondisiInventaris: loaded.kondisiInventaris?.length ? loaded.kondisiInventaris : DEFAULT_CONFIG.kondisiInventaris,
      opsiAgama: loaded.opsiAgama?.length ? loaded.opsiAgama : DEFAULT_CONFIG.opsiAgama,
      opsiStatusTinggal: loaded.opsiStatusTinggal?.length ? loaded.opsiStatusTinggal : DEFAULT_CONFIG.opsiStatusTinggal,
      opsiPekerjaan: loaded.opsiPekerjaan?.length ? loaded.opsiPekerjaan : DEFAULT_CONFIG.opsiPekerjaan,
      opsiStatusKawin: loaded.opsiStatusKawin?.length ? loaded.opsiStatusKawin : DEFAULT_CONFIG.opsiStatusKawin,
    };
  },
  getConfig(): AppConfig {
    return this.getAppConfig();
  },
  saveAppConfig(config: AppConfig): void {
    setStorage(KEYS.CONFIG, config);
  },
  saveConfig(config: AppConfig): void {
    this.saveAppConfig(config);
  },

  // User Management & Authentication
  getUsers(): User[] {
    return getStorage<User[]>(KEYS.USERS, DEFAULT_USERS);
  },
  saveUsers(users: User[]): void {
    setStorage(KEYS.USERS, users);
  },
  addUser(user: Omit<User, 'id'>): User {
    const users = this.getUsers();
    const newUser: User = {
      ...user,
      id: `u-${Date.now()}`,
      statusAkun: user.statusAkun || 'Aktif',
      createdAt: new Date().toISOString().split('T')[0],
      avatar: user.avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`
    };
    users.push(newUser);
    this.saveUsers(users);
    return newUser;
  },
  updateUser(user: User): void {
    const users = this.getUsers().map(u => u.id === user.id ? user : u);
    this.saveUsers(users);
    // If updating current active auth user, update session as well
    const current = this.getAuthUser();
    if (current && current.id === user.id) {
      this.setAuthUser(user);
    }
  },
  deleteUser(id: string): boolean {
    const users = this.getUsers();
    if (users.length <= 1) return false;
    const filtered = users.filter(u => u.id !== id);
    this.saveUsers(filtered);
    return true;
  },
  changePassword(userId: string, oldPass: string, newPass: string): { success: boolean; message: string } {
    const users = this.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return { success: false, message: 'Pengguna tidak ditemukan.' };
    }
    const targetUser = users[userIndex];
    if (targetUser.password && targetUser.password !== oldPass) {
      return { success: false, message: 'Password lama tidak sesuai!' };
    }
    targetUser.password = newPass;
    users[userIndex] = targetUser;
    this.saveUsers(users);
    this.setAuthUser(targetUser);
    return { success: true, message: 'Password berhasil diubah!' };
  },
  resetUserPassword(userId: string, newPass: string): boolean {
    const users = this.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return false;
    users[userIndex].password = newPass;
    this.saveUsers(users);
    return true;
  },
  getAuthUser(): User | null {
    try {
      const stored = localStorage.getItem(KEYS.AUTH);
      if (!stored) return null;
      return JSON.parse(stored);
    } catch {
      return null;
    }
  },
  setAuthUser(user: User | null): void {
    if (user) {
      localStorage.setItem(KEYS.AUTH, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.AUTH);
    }
  },
  logout(): void {
    localStorage.removeItem(KEYS.AUTH);
  },
  authenticate(username: string, pass: string): { success: boolean; user?: User; message?: string } {
    const users = this.getUsers();
    const cleanUsername = username.trim().toLowerCase();
    const matched = users.find(u => u.username.trim().toLowerCase() === cleanUsername);

    if (!matched) {
      return { success: false, message: `Username "${username}" tidak ditemukan di sistem.` };
    }

    if (matched.statusAkun === 'Non-Aktif') {
      return { success: false, message: 'Akun ini telah dinonaktifkan oleh Administrator. Hubungi pengurus RT.' };
    }

    // Check password
    if (matched.password && matched.password !== pass) {
      return { success: false, message: 'Password salah. Periksa kembali huruf besar/kecil.' };
    }

    // Update lastLogin timestamp
    matched.lastLogin = new Date().toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    this.updateUser(matched);
    this.setAuthUser(matched);

    return { success: true, user: matched };
  },

  // Reset to sample initial data
  resetAll(): void {
    localStorage.setItem(KEYS.WARGA, JSON.stringify(INITIAL_WARGA));
    localStorage.setItem(KEYS.KK, JSON.stringify(INITIAL_KK));
    localStorage.setItem(KEYS.KAS, JSON.stringify(INITIAL_KAS));
    localStorage.setItem(KEYS.IURAN, JSON.stringify(INITIAL_IURAN));
    localStorage.setItem(KEYS.SURAT, JSON.stringify(INITIAL_SURAT));
    localStorage.setItem(KEYS.INVENTARIS, JSON.stringify(INITIAL_INVENTARIS));
    localStorage.setItem(KEYS.PENGUMUMAN, JSON.stringify(INITIAL_PENGUMUMAN));
    localStorage.setItem(KEYS.AGENDA, JSON.stringify(INITIAL_AGENDA));
    localStorage.setItem(KEYS.PEMINJAMAN, JSON.stringify(INITIAL_PEMINJAMAN));
    localStorage.setItem(KEYS.PENGADUAN, JSON.stringify(INITIAL_PENGADUAN));
    localStorage.setItem(KEYS.EMERGENCY, JSON.stringify(EMERGENCY_CONTACTS));
    localStorage.setItem(KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    localStorage.setItem(KEYS.CONFIG, JSON.stringify(DEFAULT_CONFIG));
    this.setAuthUser(DEFAULT_USERS[0]);
  }
};

// Utilities
export const fmtRp = (angka: number | string): string => {
  const num = Number(angka) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
};

export const fmtDate = (d?: string): string => {
  if (!d) return '-';
  try {
    return new Date(d).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return d;
  }
};

export const fmtDateLong = (d?: string): string => {
  if (!d) return '-';
  try {
    return new Date(d).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return d;
  }
};

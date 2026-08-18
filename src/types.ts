export type UserRole = 'admin' | 'ketua_rt' | 'bendahara' | 'sekretaris' | 'keamanan' | 'warga';

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: UserRole;
  avatar?: string;
  email?: string;
  phone?: string;
  nomorRumah?: string;
  statusAkun?: 'Aktif' | 'Non-Aktif';
  lastLogin?: string;
  createdAt?: string;
}

export type PermissionLevel = 'full' | 'write' | 'read' | 'none';

export interface RolePermission {
  module: string;
  label: string;
  admin: PermissionLevel;
  ketua_rt: PermissionLevel;
  bendahara: PermissionLevel;
  sekretaris: PermissionLevel;
  keamanan: PermissionLevel;
  warga: PermissionLevel;
  deskripsi: string;
}

export type JenisKelamin = 'Laki-laki' | 'Perempuan' | string;
export type GolonganDarah = '-' | 'A' | 'B' | 'AB' | 'O' | string;
export type Agama = 'Islam' | 'Kristen' | 'Katolik' | 'Hindu' | 'Buddha' | 'Konghucu' | string;
export type StatusKawin = 'Belum Kawin' | 'Kawin' | 'Cerai Hidup' | 'Cerai Mati' | string;
export type StatusTinggal = 'Tetap' | 'Kontrak' | 'Kos' | string;
export type StatusWarga = 'Aktif' | 'Pindah' | 'Meninggal' | string;

export interface Warga {
  id: string;
  nik: string;
  noKK: string;
  nama: string;
  tempatLahir: string;
  tanggalLahir: string;
  jk: JenisKelamin;
  golDarah: GolonganDarah;
  agama: Agama;
  pendidikan: string;
  pekerjaan: string;
  statusKawin: StatusKawin;
  noHp: string;
  alamat: string;
  rt: string;
  rw: string;
  statusTinggal: StatusTinggal;
  statusWarga: StatusWarga;
  nomorRumah?: string;
}

export type StatusEkonomi = 'Mampu' | 'Menengah' | 'Rentan Miskin' | 'Tidak Mampu' | string;

export interface KartuKeluarga {
  id: string;
  noKK: string;
  kepalaKeluarga: string;
  nikKepala?: string;
  alamat: string;
  rt: string;
  rw: string;
  statusEkonomi: StatusEkonomi;
  jumlahAnggota: number;
  nomorRumah?: string;
}

export type JenisSurat =
  | 'Surat Pengantar Umum'
  | 'Surat Keterangan Domisili'
  | 'Surat Keterangan Tidak Mampu'
  | 'Surat Pengantar Nikah'
  | 'Surat Keterangan Usaha'
  | 'Surat Pengantar SKCK'
  | 'Surat Keterangan Kematian'
  | string;

export interface Surat {
  id: string;
  nomorSurat: string;
  jenisSurat: JenisSurat;
  nikPemohon: string;
  namaPemohon: string;
  alamatPemohon?: string;
  tanggal: string;
  keperluan: string;
  catatan?: string;
  status: 'Disetujui' | 'Diproses' | 'Arsip' | string;
  penandatangan: string;
  jabatanPenandatangan: string;
}

export type JenisKas = 'Masuk' | 'Keluar';
export type KategoriKas =
  | 'Iuran Warga'
  | 'Infrastruktur'
  | 'Kegiatan Sosial'
  | 'Operasional RT'
  | 'Keamanan & Kebersihan'
  | 'Donasi/Sumbangan'
  | 'Lainnya'
  | string;

export interface KasTransaksi {
  id: string;
  tanggal: string;
  jenis: JenisKas;
  kategori: KategoriKas;
  nominal: number;
  pihakTerkait: string;
  keterangan: string;
  saldo: number;
  metode?: string;
}

export type MetodeBayar = 'Tunai' | 'Transfer Bank' | 'QRIS' | string;
export type StatusIuran = 'Lunas' | 'Belum Lunas' | string;

export interface JenisIuranMaster {
  id: string;
  nama: string;
  nominalDefault: number;
  deskripsi?: string;
}

export interface IuranWarga {
  id: string;
  nama: string;
  nomorRumah: string;
  noHp: string;
  bulan: number;
  tahun: number;
  nominal: number;
  jenisIuran?: string;
  metodeBayar: MetodeBayar;
  status: StatusIuran;
  tanggalBayar?: string;
  catatan?: string;
}

export type KondisiBarang = 'Baik' | 'Rusak Ringan' | 'Rusak Berat' | string;
export type SumberDana = 'Kas RT' | 'Swadaya Masyarakat' | 'Bantuan Pemerintah' | 'Hibah' | string;

export interface Inventaris {
  id: string;
  kodeBarang?: string;
  namaBarang: string;
  jumlah: number;
  kondisi: KondisiBarang;
  tanggalPengadaan: string;
  sumberDana: SumberDana;
  lokasi: string;
  keterangan: string;
  tersedia: number;
}

export type StatusPengumuman = 'Aktif / Tampilkan' | 'Arsip / Selesai' | string;
export type KategoriPengumuman = 'Penting' | 'Informasi' | 'Kerja Bakti' | 'Iuran' | 'Keamanan' | string;

export interface Pengumuman {
  id: string;
  tanggal: string;
  judul: string;
  isi: string;
  kategori?: KategoriPengumuman;
  status: StatusPengumuman;
  penulis?: string;
}

export type StatusAgenda = 'Terjadwal' | 'Sedang Berlangsung' | 'Selesai' | 'Dibatalkan' | string;

export interface Agenda {
  id: string;
  namaKegiatan: string;
  tanggal: string;
  jam: string;
  lokasi: string;
  pj: string;
  status: StatusAgenda;
  deskripsi?: string;
}

// Peminjaman Inventaris Aset RT
export type StatusPeminjaman = 'Menunggu Konfirmasi' | 'Dipinjam / Disetujui' | 'Sudah Dikembalikan' | 'Ditolak' | string;

export interface PeminjamanInventaris {
  id: string;
  inventarisId: string;
  namaBarang: string;
  namaPeminjam: string;
  nomorRumah: string;
  noHp: string;
  jumlah: number;
  tanggalPinjam: string;
  tanggalKembali: string;
  keperluan: string;
  status: StatusPeminjaman;
  catatan?: string;
}

// Lapor RT & Pengaduan Lingkungan Warga
export type KategoriAduan =
  | 'Lampu Jalan / PJU'
  | 'Kebersihan & Sampah'
  | 'Saluran Air & Drainase'
  | 'Keamanan & Ketertiban'
  | 'Fasilitas Umum & Taman'
  | 'Kebisingan Lingkungan'
  | 'Lainnya'
  | string;

export type StatusAduan = 'Menunggu Respon' | 'Sedang Ditindaklanjuti' | 'Selesai' | 'Ditolak' | string;
export type PrioritasAduan = 'Rendah' | 'Sedang' | 'Tinggi' | 'Darurat' | string;

export interface LaporPengaduan {
  id: string;
  tanggal: string;
  namaPelapor: string;
  nomorRumah: string;
  noHp: string;
  kategori: KategoriAduan;
  prioritas: PrioritasAduan;
  lokasi: string;
  deskripsi: string;
  status: StatusAduan;
  tanggapanRT?: string;
  tanggalSelesai?: string;
}

// Master App Config / Settings
export interface AppConfig {
  namaCluster: string;
  nomorRT: string;
  nomorRW: string;
  kelurahan: string;
  kecamatan: string;
  kotaKab: string;
  provinsi: string;
  alamatSekretariat: string;
  ketuaRT: string;
  jabatanPenandatangan: string;
  nomorKontakRT: string;
  nomorPosSatpam: string;
  defaultNominalIPL: number;

  jenisIuranList: JenisIuranMaster[];
  kategoriKasMasuk: string[];
  kategoriKasKeluar: string[];
  kategoriAduan: string[];
  kategoriPengumuman: string[];
  jenisSuratList: string[];
  sumberDanaInventaris: string[];
  kondisiInventaris: string[];
  opsiAgama: string[];
  opsiStatusTinggal: string[];
  opsiPekerjaan: string[];
  opsiStatusKawin: string[];
}

// Kontak Darurat & Pos Keamanan
export interface EmergencyContact {
  id: string;
  nama: string;
  kategori: 'Keamanan' | 'Kesehatan' | 'Bencana' | 'Utilitas' | 'Pengurus RT';
  nomor: string;
  keterangan: string;
  tersedia: string;
}

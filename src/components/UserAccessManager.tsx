import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  UserPlus,
  KeyRound,
  Lock,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  AlertCircle,
  Search,
  Check,
  X,
  Phone,
  Mail,
  Home,
  UserCheck,
  ShieldAlert,
  Sparkles,
  Info
} from 'lucide-react';
import { User, UserRole, PermissionLevel } from '../types';
import { ROLE_PERMISSIONS_MATRIX } from '../data/initialData';

interface UserAccessManagerProps {
  users: User[];
  currentUser: User | null;
  onAddUser: (user: Omit<User, 'id'>) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
  onResetPassword: (userId: string, newPass: string) => void;
  onChangeMyPassword: (oldPass: string, newPass: string) => { success: boolean; message: string };
  onSwitchUser?: (user: User) => void;
}

export const UserAccessManager: React.FC<UserAccessManagerProps> = ({
  users,
  currentUser,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onResetPassword,
  onChangeMyPassword,
  onSwitchUser
}) => {
  const [activeTab, setActiveTab] = useState<'daftar' | 'matriks' | 'password'>('daftar');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // Modal States
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isResetPassModalOpen, setIsResetPassModalOpen] = useState(false);
  const [selectedUserForReset, setSelectedUserForReset] = useState<User | null>(null);
  const [resetNewPass, setResetNewPass] = useState('');
  const [showResetPass, setShowResetPass] = useState(false);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    role: 'warga' as UserRole,
    password: '',
    phone: '',
    email: '',
    nomorRumah: '',
    statusAkun: 'Aktif' as 'Aktif' | 'Non-Aktif'
  });
  const [showFormPassword, setShowFormPassword] = useState(false);
  const [formError, setFormError] = useState('');

  // Password Change for Current User
  const [myOldPass, setMyOldPass] = useState('');
  const [myNewPass, setMyNewPass] = useState('');
  const [myConfirmPass, setMyConfirmPass] = useState('');
  const [showMyPass, setShowMyPass] = useState(false);
  const [myPassMsg, setMyPassMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Success Notification
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.nomorRumah && u.nomorRumah.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (u.phone && u.phone.includes(searchTerm));
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData({
      username: '',
      name: '',
      role: 'warga',
      password: '',
      phone: '',
      email: '',
      nomorRumah: '',
      statusAkun: 'Aktif'
    });
    setFormError('');
    setIsAddEditModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      name: user.name,
      role: user.role,
      password: user.password || '',
      phone: user.phone || '',
      email: user.email || '',
      nomorRumah: user.nomorRumah || '',
      statusAkun: user.statusAkun || 'Aktif'
    });
    setFormError('');
    setIsAddEditModalOpen(true);
  };

  // Submit Add / Edit
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanUsername = formData.username.trim().toLowerCase();
    if (!cleanUsername) {
      setFormError('Username wajib diisi.');
      return;
    }
    if (!formData.name.trim()) {
      setFormError('Nama lengkap wajib diisi.');
      return;
    }

    // Check duplicate username
    if (!editingUser) {
      const exists = users.some((u) => u.username.toLowerCase() === cleanUsername);
      if (exists) {
        setFormError(`Username "${cleanUsername}" sudah digunakan oleh akun lain.`);
        return;
      }
      if (!formData.password || formData.password.length < 4) {
        setFormError('Password awal minimal 4 karakter.');
        return;
      }

      onAddUser({
        username: cleanUsername,
        name: formData.name.trim(),
        role: formData.role,
        password: formData.password,
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        nomorRumah: formData.nomorRumah.trim(),
        statusAkun: formData.statusAkun
      });
      triggerToast(`Akun ${formData.name} berhasil dibuat!`);
    } else {
      // Check duplicate username for edit
      const exists = users.some(
        (u) => u.id !== editingUser.id && u.username.toLowerCase() === cleanUsername
      );
      if (exists) {
        setFormError(`Username "${cleanUsername}" sudah digunakan oleh akun lain.`);
        return;
      }

      onUpdateUser({
        ...editingUser,
        username: cleanUsername,
        name: formData.name.trim(),
        role: formData.role,
        password: formData.password || editingUser.password,
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        nomorRumah: formData.nomorRumah.trim(),
        statusAkun: formData.statusAkun
      });
      triggerToast(`Data akun ${formData.name} berhasil diperbarui!`);
    }

    setIsAddEditModalOpen(false);
  };

  // Delete User Handler
  const handleDelete = (user: User) => {
    if (user.username === 'admin') {
      alert('Akun Super Admin utama tidak dapat dihapus demi keamanan sistem.');
      return;
    }
    if (currentUser && currentUser.id === user.id) {
      alert('Anda tidak dapat menghapus akun yang sedang aktif digunakan.');
      return;
    }
    if (confirm(`Apakah Anda yakin ingin menghapus akun "${user.name}" (@${user.username})?`)) {
      onDeleteUser(user.id);
      triggerToast(`Akun @${user.username} berhasil dihapus.`);
    }
  };

  // Open Reset Pass
  const handleOpenResetPass = (user: User) => {
    setSelectedUserForReset(user);
    setResetNewPass('auckland123');
    setShowResetPass(false);
    setIsResetPassModalOpen(true);
  };

  // Submit Reset Pass
  const handleSubmitResetPass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForReset) return;
    if (!resetNewPass || resetNewPass.length < 4) {
      alert('Password baru minimal 4 karakter.');
      return;
    }
    onResetPassword(selectedUserForReset.id, resetNewPass);
    triggerToast(`Password untuk akun @${selectedUserForReset.username} berhasil direset!`);
    setIsResetPassModalOpen(false);
  };

  // Submit My Password Change
  const handleSubmitMyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setMyPassMsg(null);

    if (!myOldPass) {
      setMyPassMsg({ type: 'error', text: 'Masukkan password lama Anda.' });
      return;
    }
    if (!myNewPass || myNewPass.length < 4) {
      setMyPassMsg({ type: 'error', text: 'Password baru minimal 4 karakter.' });
      return;
    }
    if (myNewPass !== myConfirmPass) {
      setMyPassMsg({ type: 'error', text: 'Konfirmasi password baru tidak cocok.' });
      return;
    }

    const result = onChangeMyPassword(myOldPass, myNewPass);
    if (result.success) {
      setMyPassMsg({ type: 'success', text: result.message });
      setMyOldPass('');
      setMyNewPass('');
      setMyConfirmPass('');
    } else {
      setMyPassMsg({ type: 'error', text: result.message });
    }
  };

  // Role Badge Helper
  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            <ShieldCheck className="w-3 h-3" /> Admin / Ketua RT
          </span>
        );
      case 'ketua_rt':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-800">
            <UserCheck className="w-3 h-3" /> Ketua RT
          </span>
        );
      case 'bendahara':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800">
            <ShieldCheck className="w-3 h-3" /> Bendahara Kas
          </span>
        );
      case 'sekretaris':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800">
            <ShieldCheck className="w-3 h-3" /> Sekretaris
          </span>
        );
      case 'keamanan':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
            <ShieldAlert className="w-3 h-3" /> Pos Satpam 24J
          </span>
        );
      case 'warga':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            <Users className="w-3 h-3" /> Warga Cluster
          </span>
        );
    }
  };

  // Permission Badge Helper
  const getPermissionBadge = (level: PermissionLevel) => {
    switch (level) {
      case 'full':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
            <Check className="w-3 h-3" /> Akses Penuh (CRUD)
          </span>
        );
      case 'write':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300">
            <Check className="w-3 h-3" /> Buat & Ajukan
          </span>
        );
      case 'read':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
            <Info className="w-3 h-3" /> Hanya Lihat
          </span>
        );
      case 'none':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-400">
            <X className="w-3 h-3" /> Tidak Ada Akses
          </span>
        );
    }
  };

  return (
    <div id="user-access-manager" className="space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 p-4 rounded-2xl bg-emerald-600 text-white shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-200" />
          <span className="text-sm font-bold">{toastMsg}</span>
        </div>
      )}

      {/* Top Section / Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
              Role-Based Access Control (RBAC)
            </span>
            <span className="text-xs text-slate-400 font-semibold">• Multi-User Ready</span>
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Pengaturan Akses Login & Manajemen Pengguna
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Kelola akun pengurus RT, bendahara, sekretaris, pos satpam 24 jam, dan warga Cluster Auckland.
            Atur kredensial login, hak akses per modul, serta pembaruan password aman.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          id="btn-add-user"
          className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-900/20 transition-all flex items-center gap-2 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah Akun Pengguna</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Akun</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">{users.length}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Pengurus RT</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">
              {users.filter((u) => ['admin', 'ketua_rt', 'bendahara', 'sekretaris'].includes(u.role)).length}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
            <Home className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Akun Warga</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">
              {users.filter((u) => u.role === 'warga').length}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Pos Satpam</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">
              {users.filter((u) => u.role === 'keamanan').length}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-2">
        <button
          onClick={() => setActiveTab('daftar')}
          className={`pb-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'daftar'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Daftar Akun Pengguna ({filteredUsers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('matriks')}
          className={`pb-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'matriks'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Matriks Hak Akses Peran (RBAC)</span>
        </button>

        <button
          onClick={() => setActiveTab('password')}
          className={`pb-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'password'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Ganti Password Saya</span>
        </button>
      </div>

      {/* Tab Content 1: Daftar Akun Pengguna */}
      {activeTab === 'daftar' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari berdasarkan nama, username, nomor rumah, atau no HP..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Filter Peran:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="all">Semua Peran</option>
                <option value="admin">Admin / Ketua RT</option>
                <option value="bendahara">Bendahara</option>
                <option value="sekretaris">Sekretaris</option>
                <option value="keamanan">Pos Satpam</option>
                <option value="warga">Warga Cluster</option>
              </select>
            </div>
          </div>

          {/* User Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Pengguna</th>
                    <th className="py-3.5 px-4">Peran / Role</th>
                    <th className="py-3.5 px-4">Kontak & Rumah</th>
                    <th className="py-3.5 px-4">Status Akun</th>
                    <th className="py-3.5 px-4">Login Terakhir</th>
                    <th className="py-3.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                        Tidak ada akun pengguna yang sesuai dengan kriteria pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const isCurrent = currentUser?.id === user.id;
                      return (
                        <tr
                          key={user.id}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          {/* Pengguna (Avatar, Nama, Username) */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center space-x-3">
                              <img
                                src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                                alt={user.name}
                                className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-slate-900 dark:text-white">
                                    {user.name}
                                  </span>
                                  {isCurrent && (
                                    <span className="px-1.5 py-0.5 rounded-sm bg-emerald-500 text-white text-[9px] font-black tracking-wider">
                                      ANDA
                                    </span>
                                  )}
                                </div>
                                <span className="text-slate-400 text-[11px] font-mono">
                                  @{user.username}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Peran / Role */}
                          <td className="py-3.5 px-4">{getRoleBadge(user.role)}</td>

                          {/* Kontak & Rumah */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5 text-slate-600 dark:text-slate-300">
                              {user.nomorRumah && (
                                <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                  <Home className="w-3 h-3" /> Blok {user.nomorRumah}
                                </p>
                              )}
                              {user.phone && (
                                <p className="flex items-center gap-1 text-[11px]">
                                  <Phone className="w-3 h-3 text-slate-400" /> {user.phone}
                                </p>
                              )}
                              {user.email && (
                                <p className="flex items-center gap-1 text-[11px] text-slate-400">
                                  <Mail className="w-3 h-3 text-slate-400" /> {user.email}
                                </p>
                              )}
                            </div>
                          </td>

                          {/* Status Akun */}
                          <td className="py-3.5 px-4">
                            <button
                              onClick={() => {
                                const nextStatus = user.statusAkun === 'Non-Aktif' ? 'Aktif' : 'Non-Aktif';
                                onUpdateUser({ ...user, statusAkun: nextStatus });
                                triggerToast(`Status akun @${user.username} diubah menjadi ${nextStatus}.`);
                              }}
                              title="Klik untuk mengubah status aktif/non-aktif"
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                                user.statusAkun === 'Non-Aktif'
                                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400'
                                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              }`}
                            >
                              {user.statusAkun === 'Non-Aktif' ? (
                                <>
                                  <XCircle className="w-3 h-3" /> Non-Aktif
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3 h-3" /> Aktif
                                </>
                              )}
                            </button>
                          </td>

                          {/* Login Terakhir */}
                          <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 text-[11px]">
                            {user.lastLogin || '- Belum pernah -'}
                          </td>

                          {/* Aksi */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-1">
                              {/* Quick Switch Button */}
                              {onSwitchUser && (
                                <button
                                  onClick={() => onSwitchUser(user)}
                                  title={`Beralih ke akun ${user.name}`}
                                  className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Reset Pass Button */}
                              <button
                                onClick={() => handleOpenResetPass(user)}
                                title="Reset Password Pengguna"
                                className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                              </button>

                              {/* Edit Button */}
                              <button
                                onClick={() => handleOpenEdit(user)}
                                title="Edit Akun"
                                className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete Button */}
                              {user.username !== 'admin' && (
                                <button
                                  onClick={() => handleDelete(user)}
                                  title="Hapus Akun"
                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 2: Matriks Hak Akses Peran */}
      {activeTab === 'matriks' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-3">
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Informasi Matriks Hak Akses (RBAC)</p>
              <p className="text-[11px] mt-0.5">
                Setiap peran memiliki wewenang khusus dalam sistem KasCluster demi menjaga keamanan data warga dan transparansi keuangan lingkungan RT.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4 min-w-[200px]">Modul & Fitur Aplikasi</th>
                    <th className="py-3.5 px-3 text-center">Admin / Ketua RT</th>
                    <th className="py-3.5 px-3 text-center">Bendahara</th>
                    <th className="py-3.5 px-3 text-center">Sekretaris</th>
                    <th className="py-3.5 px-3 text-center">Pos Satpam</th>
                    <th className="py-3.5 px-3 text-center">Warga</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {ROLE_PERMISSIONS_MATRIX.map((perm, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900 dark:text-white">{perm.label}</p>
                        <p className="text-[11px] text-slate-400">{perm.deskripsi}</p>
                      </td>
                      <td className="py-3.5 px-3 text-center">{getPermissionBadge(perm.admin as PermissionLevel)}</td>
                      <td className="py-3.5 px-3 text-center">{getPermissionBadge(perm.bendahara as PermissionLevel)}</td>
                      <td className="py-3.5 px-3 text-center">{getPermissionBadge(perm.sekretaris as PermissionLevel)}</td>
                      <td className="py-3.5 px-3 text-center">{getPermissionBadge(perm.keamanan as PermissionLevel)}</td>
                      <td className="py-3.5 px-3 text-center">{getPermissionBadge(perm.warga as PermissionLevel)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 3: Ganti Password Saya */}
      {activeTab === 'password' && (
        <div className="max-w-md bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h4 className="text-base font-black text-slate-900 dark:text-white">Ubah Password Akun Anda</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Akun aktif: <strong>{currentUser?.name}</strong> (@{currentUser?.username})
            </p>
          </div>

          {myPassMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                myPassMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {myPassMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{myPassMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmitMyPassword} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Password Lama
              </label>
              <div className="relative">
                <input
                  type={showMyPass ? 'text' : 'password'}
                  required
                  value={myOldPass}
                  onChange={(e) => setMyOldPass(e.target.value)}
                  placeholder="Masukkan password saat ini"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowMyPass(!showMyPass)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showMyPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Password Baru
              </label>
              <input
                type={showMyPass ? 'text' : 'password'}
                required
                value={myNewPass}
                onChange={(e) => setMyNewPass(e.target.value)}
                placeholder="Minimal 4 karakter"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Konfirmasi Password Baru
              </label>
              <input
                type={showMyPass ? 'text' : 'password'}
                required
                value={myConfirmPass}
                onChange={(e) => setMyConfirmPass(e.target.value)}
                placeholder="Ulangi password baru"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>Simpan Password Baru</span>
            </button>
          </form>
        </div>
      )}

      {/* Modal Tambah / Edit Pengguna */}
      {isAddEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center font-bold">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  {editingUser ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna Baru'}
                </h3>
              </div>
              <button
                onClick={() => setIsAddEditModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Username Login *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="contoh: budi_rt"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Peran / Role Akses *
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="admin">Admin / Ketua RT (Akses Penuh)</option>
                    <option value="ketua_rt">Ketua RT (Monitoring & Validasi)</option>
                    <option value="bendahara">Bendahara (Buku Kas & Iuran)</option>
                    <option value="sekretaris">Sekretaris (Surat & Data Warga)</option>
                    <option value="keamanan">Pos Satpam 24 Jam (Inventaris & Keamanan)</option>
                    <option value="warga">Warga Cluster Auckland</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="contoh: Bpk. Budi Santoso"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    No. Blok Rumah
                  </label>
                  <input
                    type="text"
                    value={formData.nomorRumah}
                    onChange={(e) => setFormData({ ...formData, nomorRumah: e.target.value })}
                    placeholder="contoh: A1/12"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    No. WhatsApp / HP
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="081234567890"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="nama@email.com"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {editingUser ? 'Password Baru (Kosongkan jika tidak ingin diubah)' : 'Password Awal *'}
                </label>
                <div className="relative">
                  <input
                    type={showFormPassword ? 'text' : 'password'}
                    required={!editingUser}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={editingUser ? 'Kosongkan jika tetap' : 'Minimal 4 karakter'}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowFormPassword(!showFormPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showFormPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Status Akun
                </label>
                <select
                  value={formData.statusAkun}
                  onChange={(e) =>
                    setFormData({ ...formData, statusAkun: e.target.value as 'Aktif' | 'Non-Aktif' })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="Aktif">Aktif (Dapat Login ke Sistem)</option>
                  <option value="Non-Aktif">Non-Aktif (Akses Dinonaktifkan)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md shadow-emerald-900/20"
                >
                  {editingUser ? 'Simpan Perubahan' : 'Buat Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Reset Password User */}
      {isResetPassModalOpen && selectedUserForReset && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center font-bold">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Reset Password Pengguna</h3>
                <p className="text-[11px] text-slate-400">@{selectedUserForReset.username}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              Masukkan password baru untuk akun <strong>{selectedUserForReset.name}</strong>.
            </p>

            <form onSubmit={handleSubmitResetPass} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Password Baru
                </label>
                <div className="relative">
                  <input
                    type={showResetPass ? 'text' : 'password'}
                    required
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    placeholder="Masukkan password baru"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPass(!showResetPass)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showResetPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsResetPassModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-md shadow-amber-900/20"
                >
                  Reset Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

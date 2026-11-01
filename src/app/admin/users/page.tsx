'use client';

import React, { useState, useEffect } from 'react';
import AdminHeader from '@/components/admin/AdminHeader';
import { useToast } from '@/components/ui/Toast';
import { dataService } from '@/lib/data-service';
import { Profile, UserRole } from '@/types';
import { 
  Users, 
  ShieldCheck, 
  UserX, 
  UserCheck, 
  Lock, 
  Unlock, 
  Search 
} from 'lucide-react';

export default function AdminUsersPage() {
  const { success, error } = useToast();

  const [users, setUsers] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const list = await dataService.getUsers();
      setUsers(list);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleBan = async (user: Profile) => {
    try {
      const updated = await dataService.toggleBanUser(user.id);
      if (updated) {
        setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_banned: updated.is_banned } : u));
        success(updated.is_banned ? `Đã khóa tài khoản ${user.full_name}` : `Đã mở khóa tài khoản ${user.full_name}`);
      }
    } catch {
      error('Có lỗi xảy ra khi đổi trạng thái khóa');
    }
  };

  const handleToggleRole = async (user: Profile) => {
    const newRole: UserRole = user.role === 'admin' ? 'user' : 'admin';
    if (!confirm(`Bạn có chắc chắn muốn đổi quyền của "${user.full_name}" sang "${newRole.toUpperCase()}"?`)) return;

    try {
      const updated = await dataService.updateUserRole(user.id, newRole);
      if (updated) {
        setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: updated.role } : u));
        success(`Đã cập nhật quyền của ${user.full_name} thành ${newRole.toUpperCase()}`);
      }
    } catch {
      error('Có lỗi xảy ra khi đổi quyền');
    }
  };

  const filteredUsers = users.filter(u => 
    u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <AdminHeader title="Quản Lý Người Dùng & Phân Quyền" />

      <main className="p-6 space-y-6 max-w-6xl w-full">
        {/* Search */}
        <div className="flex items-center justify-between bg-[#111726] border border-slate-800 p-4 rounded-2xl">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Tìm kiếm người dùng theo tên, email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <span className="text-xs text-slate-400 hidden sm:block">
            Tổng cộng: <strong className="text-sky-400">{users.length}</strong> tài khoản
          </span>
        </div>

        {/* Users Table */}
        <div className="bg-[#111726] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#0c101a] border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
              <tr>
                <th className="p-4">Người Dùng</th>
                <th className="p-4">Email</th>
                <th className="p-4 text-center">Vai Trò (Role)</th>
                <th className="p-4 text-center">Trạng Thái</th>
                <th className="p-4">Ngày Tạo</th>
                <th className="p-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredUsers.map(u => (
                <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={u.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                        alt={u.full_name}
                        className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-700"
                      />
                      <span className="font-bold text-white">{u.full_name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-slate-300 font-mono text-[11px]">{u.email}</td>
                  <td className="p-4 text-center">
                    {u.role === 'admin' ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
                        <ShieldCheck className="w-3 h-3" /> ADMIN
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        USER (Độc giả)
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-center">
                    {u.is_banned ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40">
                        Bị Khóa
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                        Hoạt Động
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-slate-400 text-[11px]">
                    {new Date(u.created_at).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {/* Toggle Role */}
                      <button
                        onClick={() => handleToggleRole(u)}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-slate-800 hover:bg-sky-500 text-slate-300 hover:text-white rounded-lg transition-colors"
                        title="Đổi quyền Admin / User"
                      >
                        Đổi sang {u.role === 'admin' ? 'User' : 'Admin'}
                      </button>

                      {/* Lock / Unlock button */}
                      <button
                        onClick={() => handleToggleBan(u)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          u.is_banned
                            ? 'text-emerald-400 hover:bg-emerald-500/20'
                            : 'text-rose-400 hover:bg-rose-500/20'
                        }`}
                        title={u.is_banned ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                      >
                        {u.is_banned ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}

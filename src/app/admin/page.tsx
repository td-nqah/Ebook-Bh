'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminHeader from '@/components/admin/AdminHeader';
import { dataService } from '@/lib/data-service';
import { Story, Profile } from '@/types';
import { 
  BookOpen, 
  Users, 
  FileText, 
  Eye, 
  PlusCircle, 
  MessageSquare, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  Zap
} from 'lucide-react';
import { formatViews } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalStories: 0,
    totalUsers: 0,
    totalChapters: 0,
    todayViews: 0,
  });
  const [recentStories, setRecentStories] = useState<Story[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dataService.getAdminStats(),
      dataService.getStories({ includeHidden: true, limit: 5 }),
      dataService.getUsers(),
    ]).then(([adminStats, storiesRes, userList]) => {
      setStats(adminStats);
      setRecentStories(storiesRes.stories);
      setUsers(userList);
      setIsLoading(false);
    });
  }, []);

  return (
    <>
      <AdminHeader title="Bảng Điều Khiển Tổng Quan (Dashboard)" />

      <main className="p-6 space-y-6 max-w-7xl w-full">
        
        {/* Top 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Total Stories */}
          <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Tổng Số Truyện</p>
                <h3 className="text-2xl font-black text-white mt-1">
                  {stats.totalStories}
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                <BookOpen className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Đang hoạt động ổn định</span>
            </div>
          </div>

          {/* Total Chapters */}
          <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Tổng Số Chapter</p>
                <h3 className="text-2xl font-black text-white mt-1">
                  {stats.totalChapters}
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <FileText className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-purple-400 font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Nội dung chữ đã kiểm duyệt</span>
            </div>
          </div>

          {/* Total Users */}
          <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Tổng Thành Viên</p>
                <h3 className="text-2xl font-black text-white mt-1">
                  {stats.totalUsers}
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
              <span>Bao gồm Admin & Độc giả</span>
            </div>
          </div>

          {/* Today Views */}
          <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Lượt Xem Hôm Nay</p>
                <h3 className="text-2xl font-black text-amber-400 mt-1">
                  {formatViews(stats.todayViews)}
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Eye className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-amber-400 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Tăng trưởng tích cực</span>
            </div>
          </div>

        </div>

        {/* Quick Action Buttons */}
        <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Thao Tác Nhanh Quản Trị
          </h3>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/truyen"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold shadow-md shadow-sky-500/20 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              Thêm Truyện Mới
            </Link>
            <Link
              href="/admin/the-loai"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
            >
              <BookOpen className="w-4 h-4 text-purple-400" />
              Quản Lý Thể Loại
            </Link>
            <Link
              href="/admin/users"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
            >
              <Users className="w-4 h-4 text-emerald-400" />
              Phân Quyền Người Dùng
            </Link>
            <Link
              href="/admin/binh-luan"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
            >
              <MessageSquare className="w-4 h-4 text-amber-400" />
              Duyệt Bình Luận
            </Link>
          </div>
        </div>

        {/* 2-Column Overview Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Recent Stories */}
          <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                <h3 className="font-bold text-sm text-white">Truyện Mới Cập Nhật Trong Kho</h3>
                <Link href="/admin/truyen" className="text-xs text-sky-400 hover:underline flex items-center">
                  Xem tất cả
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </div>

              <div className="space-y-3">
                {recentStories.map(s => (
                  <div key={s.id} className="flex items-center justify-between gap-3 p-2 bg-[#0c101a] rounded-xl border border-slate-800/80">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={s.cover_image} alt={s.title} className="w-10 h-14 object-cover rounded shadow shrink-0" />
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{s.title}</h4>
                        <p className="text-[11px] text-slate-400">{s.author}</p>
                        {s.is_exclusive && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded mt-0.5">
                            <Zap className="w-2.5 h-2.5" /> ĐỘC QUYỀN
                          </span>
                        )}
                      </div>
                    </div>
                    <Link
                      href={`/admin/truyen/${s.id}/chapters`}
                      className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-sky-500 text-slate-300 hover:text-white rounded-lg transition-colors shrink-0 font-medium"
                    >
                      Chapters
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* User List Preview */}
          <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                <h3 className="font-bold text-sm text-white">Danh Sách Tài Khoản Thành Viên</h3>
                <Link href="/admin/users" className="text-xs text-sky-400 hover:underline flex items-center">
                  Quản lý user
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </div>

              <div className="space-y-3">
                {users.slice(0, 5).map(u => (
                  <div key={u.id} className="flex items-center justify-between gap-3 p-2.5 bg-[#0c101a] rounded-xl border border-slate-800/80">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={u.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} alt={u.full_name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{u.full_name}</h4>
                        <p className="text-[11px] text-slate-400 truncate">{u.email}</p>
                      </div>
                    </div>
                    <div>
                      {u.role === 'admin' ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          ADMIN
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                          USER
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

      </main>
    </>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  BookOpen, 
  Tag, 
  Users, 
  MessageSquare, 
  ArrowLeft,
  ShieldAlert
} from 'lucide-react';

const ADMIN_LINKS = [
  { href: '/admin', label: 'Tổng Quan (Dashboard)', icon: LayoutDashboard },
  { href: '/admin/truyen', label: 'Quản Lý Truyện', icon: BookOpen },
  { href: '/admin/the-loai', label: 'Thể Loại & Tác Giả', icon: Tag },
  { href: '/admin/users', label: 'Quản Lý Người Dùng', icon: Users },
  { href: '/admin/binh-luan', label: 'Quản Lý Bình Luận', icon: MessageSquare },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#0a0e17] border-r border-slate-800 flex flex-col shrink-0 min-h-screen">
      {/* Brand */}
      <div className="p-5 border-b border-slate-800">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold text-white">E-BookByHeu</h1>
            <p className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Hệ Thống Quản Trị</p>
          </div>
        </Link>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 p-3 space-y-1">
        {ADMIN_LINKS.map(item => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Return to website */}
      <div className="p-4 border-t border-slate-800">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Về trang chủ website
        </Link>
      </div>
    </aside>
  );
}

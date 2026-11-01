'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { LogOut, Bell } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminHeader({ title }: { title: string }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <header className="h-16 bg-[#0f1420] border-b border-slate-800 px-6 flex items-center justify-between">
      <h2 className="text-base font-bold text-white tracking-tight">{title}</h2>

      <div className="flex items-center gap-4">
        <button className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors">
          <Bell className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 pl-3 border-l border-slate-800">
          <img
            src={user?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
            alt="Admin"
            className="w-8 h-8 rounded-full object-cover border border-amber-500/50"
          />
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-white">{user?.full_name || 'Admin'}</p>
            <p className="text-[10px] text-amber-400 font-semibold uppercase">Super Administrator</p>
          </div>

          <button
            onClick={() => {
              logout();
              router.push('/auth/login');
            }}
            title="Đăng xuất"
            className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

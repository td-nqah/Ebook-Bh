'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/components/ui/Toast';
import { BookOpen, ShieldCheck, User, LogIn, Lock, Mail, Sparkles } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams?.get('redirect') || '/';
  const errorParam = searchParams?.get('error');

  const { login } = useAuth();
  const { success, error } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      error('Vui lòng điền đầy đủ email và mật khẩu');
      return;
    }

    setIsLoading(true);
    const res = await login(email, password);
    setIsLoading(false);

    if (res.success) {
      success('Đăng nhập thành công!');
      router.push(redirect);
    } else {
      error(res.message || 'Đăng nhập thất bại');
    }
  };

  // Quick fill helper for review demo accounts
  const fillDemoAccount = (role: 'admin' | 'user') => {
    if (role === 'admin') {
      setEmail('admin@demo.com');
      setPassword('Admin@123');
    } else {
      setEmail('user@demo.com');
      setPassword('User@123');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-[#141b2c] border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl">
      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white mx-auto mb-3 shadow-lg shadow-sky-500/20">
          <BookOpen className="w-6 h-6" />
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-white">Đăng Nhập E-BookByHeu</h1>
        <p className="text-xs text-slate-400 mt-1">
          Đọc truyện không giới hạn, lưu tủ truyện và tham gia bình luận
        </p>
      </div>

      {errorParam === 'unauthorized_admin' && (
        <div className="mb-5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400" />
          Khu vực /admin chỉ dành riêng cho tài khoản Quản Trị Viên (Admin).
        </div>
      )}

      {/* QUICK 1-CLICK DEMO LOGIN BUTTONS */}
      <div className="mb-6 p-3.5 rounded-xl bg-[#0f1420] border border-sky-500/30 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-sky-400 mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          TÀI KHOẢN DÙNG THỬ CÓ SẴN (Bấm để điền nhanh)
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fillDemoAccount('admin')}
            className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[11px] font-bold text-amber-300 transition-all text-left"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            Admin Demo
          </button>
          <button
            type="button"
            onClick={() => fillDemoAccount('user')}
            className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-[11px] font-bold text-sky-300 transition-all text-left"
          >
            <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            User Demo
          </button>
        </div>
        <p className="text-[10px] text-slate-400 text-center">
          Admin: <code className="text-slate-300">admin@demo.com</code> / <code className="text-slate-300">Admin@123</code>
        </p>
      </div>

      <form onSubmit={handleLoginSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Địa chỉ Email
          </label>
          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="example@demo.com"
              required
              className="w-full pl-9 pr-4 py-2.5 text-xs sm:text-sm bg-[#0d131f] border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
            />
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Mật khẩu
          </label>
          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full pl-9 pr-4 py-2.5 text-xs sm:text-sm bg-[#0d131f] border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
            />
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-sky-500/20 disabled:opacity-50 transition-all mt-2"
        >
          <LogIn className="w-4 h-4" />
          {isLoading ? 'Đang xử lý...' : 'Đăng Nhập'}
        </button>
      </form>

      <div className="mt-6 text-center text-xs text-slate-400">
        Chưa có tài khoản?{' '}
        <Link href="/auth/register" className="font-bold text-sky-400 hover:underline">
          Đăng ký ngay
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="text-slate-400">Đang tải trang đăng nhập...</div>}>
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { BookX, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-3xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-6 shadow-xl">
          <BookX className="w-10 h-10" />
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight mb-2">
          404
        </h1>
        <h2 className="text-lg sm:text-xl font-bold text-slate-200 mb-3">
          Không Tìm Thấy Trang Yêu Cầu
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mb-8 leading-relaxed">
          Đường dẫn bạn truy cập có thể đã bị thay đổi, xóa bỏ hoặc tạm thời không khả dụng trên hệ thống E-BookByHeu.
        </p>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-sky-500/20 transition-all"
          >
            <Home className="w-4 h-4" />
            Về Trang Chủ
          </Link>
          <Link
            href="/tim-kiem"
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs sm:text-sm font-semibold border border-slate-700 transition-all"
          >
            <Search className="w-4 h-4 text-slate-400" />
            Tìm Kiếm Truyện
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}

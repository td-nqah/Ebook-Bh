import React from 'react';
import Link from 'next/link';
import { BookOpen, Shield, Heart, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-[#0a0e17] border-t border-[#1a2334] text-slate-400 text-xs py-10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800/80">
          
          {/* Brand info */}
          <div className="md:col-span-1 space-y-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center text-white">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-base tracking-tight text-white">
                E-Book<span className="text-amber-400">ByHeu</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              Trang web đọc truyện chữ trực tuyến cập nhật nhanh nhất, đầy đủ các thể loại Tiên Hiệp, Huyền Huyễn, Đô Thị, Khoa Huyễn với giao diện tối ưu trải nghiệm đọc tốt nhất.
            </p>
          </div>

          {/* Nav links */}
          <div>
            <h4 className="text-white font-semibold mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              Khám Phá
            </h4>
            <ul className="space-y-2">
              <li><Link href="/" className="hover:text-sky-400 transition-colors">Truyện mới cập nhật</Link></li>
              <li><Link href="/xep-hang?t=day" className="hover:text-sky-400 transition-colors">Bảng xếp hạng ngày</Link></li>
              <li><Link href="/xep-hang?t=month" className="hover:text-sky-400 transition-colors">Bảng xếp hạng tháng</Link></li>
              <li><Link href="/tim-kiem" className="hover:text-sky-400 transition-colors">Tìm kiếm nâng cao</Link></li>
            </ul>
          </div>

          {/* User links */}
          <div>
            <h4 className="text-white font-semibold mb-3 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              Tài Khoản & Tiện Ích
            </h4>
            <ul className="space-y-2">
              <li><Link href="/theo-doi" className="hover:text-sky-400 transition-colors">Tủ truyện theo dõi</Link></li>
              <li><Link href="/lich-su" className="hover:text-sky-400 transition-colors">Lịch sử đọc gần đây</Link></li>
              <li><Link href="/auth/login" className="hover:text-sky-400 transition-colors">Đăng nhập tài khoản</Link></li>
              <li><Link href="/auth/register" className="hover:text-sky-400 transition-colors">Đăng ký thành viên</Link></li>
            </ul>
          </div>

          {/* Policy & Note */}
          <div>
            <h4 className="text-white font-semibold mb-3 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              Về Chúng Tôi
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Mọi nội dung trên website đều được biên tập và tổng hợp phục vụ mục đích giải trí và trải nghiệm đọc công nghệ cao.
            </p>
            <div className="flex gap-2">
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">Next.js 14</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">Supabase</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">Tailwind CSS</span>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            © 2026 E-BookByHeu. All rights reserved. Xây dựng bởi Senior Full-stack Developer.
          </div>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-slate-400">Điều khoản sử dụng</Link>
            <Link href="/" className="hover:text-slate-400">Chính sách bảo mật</Link>
            <Link href="/" className="hover:text-slate-400">Liên hệ bản quyền</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

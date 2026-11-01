'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  BookOpen, 
  Search, 
  Bookmark, 
  History, 
  ChevronDown, 
  User, 
  ShieldCheck, 
  LogOut, 
  Menu, 
  X, 
  Flame, 
  TrendingUp, 
  SlidersHorizontal 
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { dataService } from '@/lib/data-service';
import { Genre, Story } from '@/types';

export default function Navbar() {
  const router = useRouter();
  const { user, role, logout } = useAuth();
  
  const [genres, setGenres] = useState<Genre[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Story[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showGenreMenu, setShowGenreMenu] = useState(false);
  const [showRankMenu, setShowRankMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const genreRef = useRef<HTMLDivElement>(null);
  const rankRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dataService.getGenres().then(setGenres);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
      if (genreRef.current && !genreRef.current.contains(event.target as Node)) {
        setShowGenreMenu(false);
      }
      if (rankRef.current && !rankRef.current.contains(event.target as Node)) {
        setShowRankMenu(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Quick live search
  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      const timer = setTimeout(() => {
        dataService.getStories({ search: searchQuery, limit: 5 }).then(res => {
          setSearchResults(res.stories);
          setShowSearchDropdown(true);
        });
      }, 250);
      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
      setShowSearchDropdown(false);
    }
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSearchDropdown(false);
      router.push(`/tim-kiem?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0d131f]/95 backdrop-blur-md border-b border-[#1f2b42] shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-white via-sky-100 to-sky-400 bg-clip-text text-transparent">
                  E-Book<span className="text-amber-400">ByHeu</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium -mt-1 hidden sm:block">Đọc truyện chữ online</span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1">
              <Link 
                href="/" 
                className="px-3 py-1.5 text-sm font-medium text-slate-200 hover:text-sky-400 hover:bg-slate-800/50 rounded-lg transition-colors"
              >
                Trang chủ
              </Link>
              <Link 
                href="/theo-doi" 
                className="px-3 py-1.5 text-sm font-medium text-slate-200 hover:text-sky-400 hover:bg-slate-800/50 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Bookmark className="w-3.5 h-3.5 text-rose-400" />
                Theo dõi
              </Link>
              <Link 
                href="/lich-su" 
                className="px-3 py-1.5 text-sm font-medium text-slate-200 hover:text-sky-400 hover:bg-slate-800/50 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <History className="w-3.5 h-3.5 text-amber-400" />
                Lịch sử
              </Link>

              {/* Genres Dropdown */}
              <div className="relative" ref={genreRef}>
                <button
                  onClick={() => setShowGenreMenu(!showGenreMenu)}
                  className="px-3 py-1.5 text-sm font-medium text-slate-200 hover:text-sky-400 hover:bg-slate-800/50 rounded-lg transition-colors flex items-center gap-1"
                >
                  Thể loại
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showGenreMenu ? 'rotate-180 text-sky-400' : ''}`} />
                </button>

                {showGenreMenu && (
                  <div className="absolute top-full left-0 mt-2 w-72 bg-[#141c2c] border border-slate-700 rounded-xl shadow-2xl p-3 grid grid-cols-2 gap-1.5 z-50 animate-in fade-in zoom-in-95">
                    {genres.map(g => (
                      <Link
                        key={g.id}
                        href={`/tim-kiem?genre=${g.slug}`}
                        onClick={() => setShowGenreMenu(false)}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-sky-300 hover:bg-slate-800 rounded-lg transition-colors truncate"
                      >
                        {g.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Rankings Dropdown */}
              <div className="relative" ref={rankRef}>
                <button
                  onClick={() => setShowRankMenu(!showRankMenu)}
                  className="px-3 py-1.5 text-sm font-medium text-slate-200 hover:text-sky-400 hover:bg-slate-800/50 rounded-lg transition-colors flex items-center gap-1"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  Xếp hạng
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showRankMenu ? 'rotate-180 text-sky-400' : ''}`} />
                </button>

                {showRankMenu && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-[#141c2c] border border-slate-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                    <Link
                      href="/xep-hang?t=day"
                      onClick={() => setShowRankMenu(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 hover:text-sky-300 hover:bg-slate-800 rounded-lg"
                    >
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      Top Ngày
                    </Link>
                    <Link
                      href="/xep-hang?t=week"
                      onClick={() => setShowRankMenu(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 hover:text-sky-300 hover:bg-slate-800 rounded-lg"
                    >
                      <Flame className="w-3.5 h-3.5 text-orange-400" />
                      Top Tuần
                    </Link>
                    <Link
                      href="/xep-hang?t=month"
                      onClick={() => setShowRankMenu(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 hover:text-sky-300 hover:bg-slate-800 rounded-lg"
                    >
                      <Flame className="w-3.5 h-3.5 text-rose-500" />
                      Top Tháng
                    </Link>
                  </div>
                )}
              </div>

              <Link 
                href="/tim-kiem" 
                className="px-3 py-1.5 text-sm font-medium text-slate-200 hover:text-sky-400 hover:bg-slate-800/50 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
                Tìm kiếm nâng cao
              </Link>
            </nav>
          </div>

          {/* Center Search Bar */}
          <div className="relative flex-1 max-w-xs md:max-w-md hidden sm:block" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Tìm tên truyện, tác giả..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.trim().length >= 2 && setShowSearchDropdown(true)}
                className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm bg-[#141b29] border border-slate-700/80 rounded-full text-slate-100 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            {/* Live Search Quick Results */}
            {showSearchDropdown && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-[#141c2c] border border-slate-700 rounded-xl shadow-2xl p-2 z-50">
                <div className="text-[11px] font-semibold text-slate-400 px-3 py-1 border-b border-slate-800 mb-1">
                  KẾT QUẢ TÌM NHANH
                </div>
                {searchResults.map(story => (
                  <Link
                    key={story.id}
                    href={`/truyen/${story.slug}`}
                    onClick={() => setShowSearchDropdown(false)}
                    className="flex items-center gap-3 p-2 hover:bg-slate-800/80 rounded-lg transition-colors group"
                  >
                    <img
                      src={story.cover_image}
                      alt={story.title}
                      className="w-10 h-14 object-cover rounded shadow"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-slate-200 group-hover:text-sky-400 truncate">
                        {story.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate">{story.author}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-amber-400">★ {story.rating_avg}</span>
                        <span className="text-[10px] text-slate-500">• {story.status === 'completed' ? 'Hoàn thành' : 'Đang ra'}</span>
                      </div>
                    </div>
                  </Link>
                ))}
                <Link
                  href={`/tim-kiem?q=${encodeURIComponent(searchQuery)}`}
                  onClick={() => setShowSearchDropdown(false)}
                  className="block text-center text-xs font-medium text-sky-400 hover:text-sky-300 py-2 mt-1 border-t border-slate-800/80"
                >
                  Xem tất cả kết quả ({searchResults.length}) →
                </Link>
              </div>
            )}
          </div>

          {/* Right Action: User Menu or Auth Buttons */}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="relative" ref={userRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1 pl-2 bg-[#141b29] border border-slate-700/80 hover:border-slate-600 rounded-full transition-all"
                >
                  <span className="text-xs font-semibold text-slate-200 max-w-[100px] truncate hidden md:inline-block">
                    {user.full_name}
                  </span>
                  {role === 'admin' && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full hidden sm:inline-block">
                      ADMIN
                    </span>
                  )}
                  <img
                    src={user.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                    alt={user.full_name}
                    className="w-8 h-8 rounded-full object-cover border border-sky-400/50"
                  />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-[#141c2c] border border-slate-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-3 py-2 border-b border-slate-800 mb-1">
                      <p className="text-xs font-bold text-white truncate">{user.full_name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                    </div>

                    {role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-amber-400" />
                        Trang Quản Trị (Admin)
                      </Link>
                    )}

                    <Link
                      href="/tai-khoan"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      Hồ sơ cá nhân
                    </Link>

                    <Link
                      href="/theo-doi"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Bookmark className="w-4 h-4 text-rose-400" />
                      Truyện theo dõi
                    </Link>

                    <Link
                      href="/lich-su"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <History className="w-4 h-4 text-amber-400" />
                      Lịch sử đọc
                    </Link>

                    <div className="border-t border-slate-800 my-1" />

                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        logout();
                        router.push('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/auth/login"
                  className="px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-200 hover:text-sky-400 transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/auth/register"
                  className="px-3 py-1.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 rounded-lg shadow-md shadow-sky-500/20 transition-all"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0d131f] border-b border-slate-800 px-4 pt-2 pb-6 space-y-3 animate-in slide-in-from-top-4">
          <form onSubmit={handleSearchSubmit} className="relative mt-2">
            <input
              type="text"
              placeholder="Tìm kiếm truyện..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-[#141b29] border border-slate-700 rounded-lg text-slate-100 placeholder-slate-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </form>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 rounded-lg"
            >
              Trang chủ
            </Link>
            <Link
              href="/tim-kiem"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 rounded-lg"
            >
              Tìm kiếm nâng cao
            </Link>
            <Link
              href="/theo-doi"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 rounded-lg flex items-center gap-1.5"
            >
              <Bookmark className="w-4 h-4 text-rose-400" />
              Theo dõi
            </Link>
            <Link
              href="/lich-su"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 rounded-lg flex items-center gap-1.5"
            >
              <History className="w-4 h-4 text-amber-400" />
              Lịch sử đọc
            </Link>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <div className="text-xs font-semibold text-slate-400 mb-2">BẢNG XẾP HẠNG</div>
            <div className="flex gap-2">
              <Link
                href="/xep-hang?t=day"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-1.5 text-xs font-medium bg-slate-800/80 text-amber-400 rounded-lg"
              >
                Top Ngày
              </Link>
              <Link
                href="/xep-hang?t=week"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-1.5 text-xs font-medium bg-slate-800/80 text-orange-400 rounded-lg"
              >
                Top Tuần
              </Link>
              <Link
                href="/xep-hang?t=month"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-1.5 text-xs font-medium bg-slate-800/80 text-rose-400 rounded-lg"
              >
                Top Tháng
              </Link>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <div className="text-xs font-semibold text-slate-400 mb-2">THỂ LOẠI</div>
            <div className="grid grid-cols-3 gap-1.5">
              {genres.slice(0, 9).map(g => (
                <Link
                  key={g.id}
                  href={`/tim-kiem?genre=${g.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-2 py-1 text-xs text-center font-medium bg-slate-900 border border-slate-800 text-slate-300 rounded hover:text-sky-400"
                >
                  {g.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

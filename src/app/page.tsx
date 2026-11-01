'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Sidebar from '@/components/layout/Sidebar';
import StoryCard from '@/components/story/StoryCard';
import { StoryCardSkeleton } from '@/components/ui/Skeleton';
import { dataService } from '@/lib/data-service';
import { Story } from '@/types';
import { 
  Sparkles, 
  Flame, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Zap, 
  BookOpen,
  ArrowRight
} from 'lucide-react';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'updated' | 'curated'>('updated');
  const [currentPage, setCurrentPage] = useState(1);
  const [stories, setStories] = useState<Story[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStories, setTotalStories] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [featuredStories, setFeaturedStories] = useState<Story[]>([]);

  // Fetch stories on tab or page change
  useEffect(() => {
    setIsLoading(true);
    const sortBy = activeTab === 'updated' ? 'updated' : 'views';
    const isExclusive = activeTab === 'curated' ? true : undefined;

    dataService
      .getStories({
        sortBy,
        isExclusive,
        page: currentPage,
        limit: 12,
      })
      .then(res => {
        setStories(res.stories);
        setTotalPages(res.totalPages);
        setTotalStories(res.total);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [activeTab, currentPage]);

  // Load featured hot novels for hero
  useEffect(() => {
    dataService.getStories({ isExclusive: true, limit: 3 }).then(res => {
      setFeaturedStories(res.stories);
    });
  }, []);

  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        
        {/* HERO / FEATURED EXCLUSIVE STORIES BANNER */}
        {featuredStories.length > 0 && (
          <section className="mb-8">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-sky-950/80 via-[#10192d] to-indigo-950/80 border border-sky-500/30 p-5 sm:p-6 shadow-2xl">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-1/3 -mb-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-3 max-w-xl text-center md:text-left">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider">
                    <Zap className="w-3.5 h-3.5 fill-amber-400" />
                    Truyện Chữ Độc Quyền Tuyển Chọn
                  </div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white leading-tight">
                    Khám Phá Thế Giới Tu Tiên, Khoa Huyễn Đỉnh Cao
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                    Đọc miễn phí hàng ngàn chương truyện chất lượng cao, giao diện tối ưu không mỏi mắt, chế độ lưu trang thông minh và cộng đồng bình luận sôi nổi!
                  </p>
                  <div className="flex items-center justify-center md:justify-start gap-3 pt-1">
                    <Link
                      href={`/truyen/${featuredStories[0]?.slug}`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-sky-500/20 transition-all"
                    >
                      <BookOpen className="w-4 h-4" />
                      Đọc Ngay Bây Giờ
                    </Link>
                    <Link
                      href="/tim-kiem"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 text-xs sm:text-sm font-semibold rounded-xl border border-slate-700 transition-all"
                    >
                      Khám phá thêm
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Hero 3 Mini Cards */}
                <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 sm:pb-0 w-full md:w-auto justify-center">
                  {featuredStories.map(s => (
                    <Link
                      key={s.id}
                      href={`/truyen/${s.slug}`}
                      className="group relative w-28 sm:w-32 shrink-0 aspect-[2/3] rounded-xl overflow-hidden border border-slate-700/80 shadow-lg hover:scale-105 transition-transform"
                    >
                      <img
                        src={s.cover_image}
                        alt={s.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent p-2 flex flex-col justify-end">
                        <span className="text-[10px] text-amber-400 font-bold">★ {s.rating_avg}</span>
                        <h4 className="text-[11px] font-bold text-white line-clamp-1 group-hover:text-sky-400">
                          {s.title}
                        </h4>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* MAIN LAYOUT: Left Grid (8 cols) + Right Sidebar (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Main Story Lists */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* TABS: Truyện mới cập nhật & Đọc truyện chọn lọc */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setActiveTab('updated');
                    setCurrentPage(1);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeTab === 'updated'
                      ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20'
                      : 'bg-[#141b2b] text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <Clock className="w-4 h-4 text-sky-200" />
                  Truyện Mới Cập Nhật
                </button>

                <button
                  onClick={() => {
                    setActiveTab('curated');
                    setCurrentPage(1);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeTab === 'curated'
                      ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                      : 'bg-[#141b2b] text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <Flame className="w-4 h-4 text-amber-500" />
                  Đọc Truyện Chọn Lọc
                </button>
              </div>

              <div className="text-xs text-slate-400 font-medium hidden sm:block">
                Tổng cộng: <span className="text-sky-400 font-bold">{totalStories}</span> truyện
              </div>
            </div>

            {/* STORY GRID (2 cols on mobile, 3 or 4 cols on desktop) */}
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <StoryCardSkeleton key={i} />
                ))}
              </div>
            ) : stories.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {stories.map(story => (
                  <StoryCard key={story.id} story={story} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-[#141b2b] border border-slate-800 rounded-2xl text-slate-400">
                <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-sm font-semibold">Chưa có truyện nào trong mục này</p>
              </div>
            )}

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#141b2b] border border-slate-800 hover:border-sky-500 text-slate-300 rounded-lg disabled:opacity-40 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Trước
                </button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                        currentPage === pageNum
                          ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                          : 'bg-[#141b2b] border border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#141b2b] border border-slate-800 hover:border-sky-500 text-slate-300 rounded-lg disabled:opacity-40 transition-all"
                >
                  Sau
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>

          {/* RIGHT COLUMN: Sidebar (4 cols) */}
          <div className="lg:col-span-4">
            <Sidebar />
          </div>

        </div>

      </main>

      <Footer />
    </>
  );
}

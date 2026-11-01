'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import StoryCard from '@/components/story/StoryCard';
import { StoryCardSkeleton } from '@/components/ui/Skeleton';
import { dataService } from '@/lib/data-service';
import { Story, Genre } from '@/types';
import { Search, Filter, SlidersHorizontal, BookOpen } from 'lucide-react';

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams?.get('q') || '';
  const initialGenre = searchParams?.get('genre') || '';

  const [genres, setGenres] = useState<Genre[]>([]);
  const [keyword, setKeyword] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState(initialGenre);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState<'updated' | 'views' | 'rating'>('updated');
  const [stories, setStories] = useState<Story[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    dataService.getGenres().then(setGenres);
  }, []);

  useEffect(() => {
    setIsLoading(true);
    dataService
      .getStories({
        search: keyword,
        genreSlug: selectedGenre || undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        sortBy,
        limit: 30,
      })
      .then(res => {
        setStories(res.stories);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [keyword, selectedGenre, selectedStatus, sortBy]);

  return (
    <div className="space-y-6">
      {/* Top Filter Panel */}
      <div className="bg-[#141b2c] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        
        {/* Search input */}
        <div className="relative">
          <input
            type="text"
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            placeholder="Nhập tên truyện, tác giả muốn tìm..."
            className="w-full pl-10 pr-4 py-3 text-xs sm:text-sm bg-[#0d131f] border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        {/* Filter controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* Genre select */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              Thể Loại
            </label>
            <select
              value={selectedGenre}
              onChange={e => setSelectedGenre(e.target.value)}
              className="w-full p-2.5 text-xs bg-[#0d131f] border border-slate-700 rounded-xl text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="">Tất cả thể loại</option>
              {genres.map(g => (
                <option key={g.id} value={g.slug}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status select */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              Tình Trạng
            </label>
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="w-full p-2.5 text-xs bg-[#0d131f] border border-slate-700 rounded-xl text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="all">Tất cả tình trạng</option>
              <option value="ongoing">Đang ra</option>
              <option value="completed">Đã hoàn thành</option>
            </select>
          </div>

          {/* Sort By select */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              Sắp Xếp Theo
            </label>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="w-full p-2.5 text-xs bg-[#0d131f] border border-slate-700 rounded-xl text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="updated">Mới cập nhật</option>
              <option value="views">Lượt xem nhiều nhất</option>
              <option value="rating">Đánh giá cao nhất</option>
            </select>
          </div>
        </div>
      </div>

      {/* Result count */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Tìm thấy <strong className="text-sky-400">{stories.length}</strong> kết quả phù hợp</span>
      </div>

      {/* Grid Results */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <StoryCardSkeleton key={i} />
          ))}
        </div>
      ) : stories.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {stories.map(story => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-[#141b2c] border border-slate-800 rounded-2xl max-w-md mx-auto p-8 shadow-xl">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">Không tìm thấy kết quả</h3>
          <p className="text-xs text-slate-400">
            Hãy thử tìm bằng từ khóa khác hoặc điều chỉnh lại các bộ lọc thể loại, tình trạng.
          </p>
        </div>
      )}
    </div>
  );
}

export default function AdvancedSearchPage() {
  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-800 mb-6">
          <SlidersHorizontal className="w-6 h-6 text-sky-400" />
          <h1 className="text-xl sm:text-2xl font-black text-white">
            Tìm Kiếm Truyện Nâng Cao
          </h1>
        </div>

        <Suspense fallback={<div className="text-slate-400">Đang tải bộ lọc tìm kiếm...</div>}>
          <SearchContent />
        </Suspense>
      </main>

      <Footer />
    </>
  );
}

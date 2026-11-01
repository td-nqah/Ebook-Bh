'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import StoryCard from '@/components/story/StoryCard';
import { StoryCardSkeleton } from '@/components/ui/Skeleton';
import { dataService } from '@/lib/data-service';
import { Story } from '@/types';
import { Flame, Trophy } from 'lucide-react';

function RankingContent() {
  const searchParams = useSearchParams();
  const initialTimeframe = (searchParams?.get('t') as 'day' | 'week' | 'month') || 'month';

  const [timeframe, setTimeframe] = useState<'month' | 'week' | 'day'>(initialTimeframe);
  const [stories, setStories] = useState<Story[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    dataService.getRankings(timeframe).then(res => {
      setStories(res);
      setIsLoading(false);
    });
  }, [timeframe]);

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex bg-[#141b2c] p-1.5 rounded-2xl border border-slate-800 max-w-md mx-auto shadow-lg">
        <button
          onClick={() => setTimeframe('month')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            timeframe === 'month'
              ? 'bg-rose-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Top Tháng
        </button>
        <button
          onClick={() => setTimeframe('week')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            timeframe === 'week'
              ? 'bg-orange-500 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Top Tuần
        </button>
        <button
          onClick={() => setTimeframe('day')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            timeframe === 'day'
              ? 'bg-amber-500 text-slate-950 font-black shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Top Ngày
        </button>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <StoryCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {stories.map(story => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function RankingsPage() {
  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-800 mb-6">
          <Trophy className="w-6 h-6 text-amber-400" />
          <h1 className="text-xl sm:text-2xl font-black text-white">
            Bảng Xếp Hạng Độc Giả
          </h1>
        </div>

        <Suspense fallback={<div className="text-slate-400">Đang tải bảng xếp hạng...</div>}>
          <RankingContent />
        </Suspense>
      </main>

      <Footer />
    </>
  );
}

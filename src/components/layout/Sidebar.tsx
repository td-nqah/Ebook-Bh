'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Bookmark, 
  Flame, 
  MessageSquare, 
  Star, 
  Eye, 
  ChevronRight, 
  Sparkles,
  Inbox
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { dataService } from '@/lib/data-service';
import { Story, Comment, Genre } from '@/types';
import { formatRelativeTime, formatViews } from '@/lib/utils';

export default function Sidebar() {
  const { user } = useAuth();
  
  const [followedStories, setFollowedStories] = useState<Story[]>([]);
  const [rankTab, setRankTab] = useState<'month' | 'week' | 'day'>('month');
  const [rankings, setRankings] = useState<Story[]>([]);
  const [recentComments, setRecentComments] = useState<Comment[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [isLoadingFollows, setIsLoadingFollows] = useState(true);

  // Load follows
  useEffect(() => {
    if (user) {
      dataService.getFollows(user.id).then(res => {
        setFollowedStories(res);
        setIsLoadingFollows(false);
      });
    } else {
      setFollowedStories([]);
      setIsLoadingFollows(false);
    }
  }, [user]);

  // Load rankings based on tab
  useEffect(() => {
    dataService.getRankings(rankTab).then(res => {
      setRankings(res);
    });
  }, [rankTab]);

  // Load recent comments & genres
  useEffect(() => {
    dataService.getAllComments().then(comments => {
      setRecentComments(comments.slice(0, 6));
    });
    dataService.getGenres().then(setGenres);
  }, []);

  return (
    <aside className="w-full flex flex-col gap-6">

      {/* 1. TRUYỆN THEO DÕI */}
      <div className="bg-[#141b2b] border border-slate-800 rounded-xl p-4 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
          <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-rose-400" />
            Truyện Theo Dõi
          </h3>
          <Link href="/theo-doi" className="text-xs text-sky-400 hover:text-sky-300 font-medium flex items-center">
            Xem tất cả
            <ChevronRight className="w-3 h-3 ml-0.5" />
          </Link>
        </div>

        {user ? (
          isLoadingFollows ? (
            <div className="text-xs text-slate-500 py-3 text-center">Đang tải...</div>
          ) : followedStories.length > 0 ? (
            <div className="space-y-2.5">
              {followedStories.slice(0, 4).map(story => (
                <Link
                  key={story.id}
                  href={`/truyen/${story.slug}`}
                  className="flex items-center gap-3 group p-1 hover:bg-slate-800/40 rounded-lg transition-colors"
                >
                  <img
                    src={story.cover_image}
                    alt={story.title}
                    className="w-10 h-14 object-cover rounded shadow shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-semibold text-slate-200 group-hover:text-sky-400 truncate">
                      {story.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate">{story.author}</p>
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Đang theo dõi
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-slate-400 flex flex-col items-center">
              <Inbox className="w-8 h-8 text-slate-600 mb-2" />
              <p className="text-xs font-semibold">Không có dữ liệu</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Bạn chưa bấm theo dõi truyện nào</p>
            </div>
          )
        ) : (
          <div className="text-center py-6 text-slate-400 flex flex-col items-center">
            <Inbox className="w-8 h-8 text-slate-600 mb-2" />
            <p className="text-xs font-semibold">Chưa đăng nhập</p>
            <p className="text-[11px] text-slate-400 mt-1 mb-3">Đăng nhập để lưu và theo dõi truyện yêu thích</p>
            <Link
              href="/auth/login"
              className="px-4 py-1.5 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-white rounded-lg shadow transition-colors"
            >
              Đăng nhập ngay
            </Link>
          </div>
        )}
      </div>

      {/* 2. TOP BẢNG XẾP HẠNG (Tháng / Tuần / Ngày) */}
      <div className="bg-[#141b2b] border border-slate-800 rounded-xl p-4 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
          <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            Bảng Xếp Hạng
          </h3>
          <Link href={`/xep-hang?t=${rankTab}`} className="text-xs text-sky-400 hover:text-sky-300 font-medium flex items-center">
            Top 100
            <ChevronRight className="w-3 h-3 ml-0.5" />
          </Link>
        </div>

        {/* Tab buttons */}
        <div className="flex bg-[#0f141f] p-1 rounded-lg border border-slate-800/80 mb-3">
          <button
            onClick={() => setRankTab('month')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
              rankTab === 'month'
                ? 'bg-rose-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Top Tháng
          </button>
          <button
            onClick={() => setRankTab('week')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
              rankTab === 'week'
                ? 'bg-orange-500 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Top Tuần
          </button>
          <button
            onClick={() => setRankTab('day')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
              rankTab === 'day'
                ? 'bg-amber-500 text-slate-900 shadow font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Top Ngày
          </button>
        </div>

        {/* Ranking List */}
        <div className="space-y-2">
          {rankings.map((story, index) => {
            const rank = index + 1;
            const rankBadgeColor =
              rank === 1
                ? 'bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-400/20'
                : rank === 2
                ? 'bg-slate-300 text-slate-950 font-black shadow-md'
                : rank === 3
                ? 'bg-amber-700 text-white font-black'
                : 'bg-slate-800 text-slate-400 font-bold';

            return (
              <Link
                key={story.id}
                href={`/truyen/${story.slug}`}
                className="flex items-center gap-3 p-1.5 hover:bg-slate-800/50 rounded-lg group transition-colors"
              >
                {/* Number Badge */}
                <div
                  className={`w-6 h-6 rounded-md flex items-center justify-center text-xs shrink-0 ${rankBadgeColor}`}
                >
                  {rank}
                </div>

                {/* Cover Thumbnail */}
                <img
                  src={story.cover_image}
                  alt={story.title}
                  className="w-9 h-12 object-cover rounded shadow shrink-0"
                />

                {/* Title and stats */}
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-semibold text-slate-200 group-hover:text-sky-400 truncate">
                    {story.title}
                  </h4>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                    <span className="flex items-center gap-1 text-amber-400 font-medium">
                      <Star className="w-2.5 h-2.5 fill-amber-400" />
                      {story.rating_avg}
                    </span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <Eye className="w-2.5 h-2.5 text-slate-500" />
                      {formatViews(story.views)}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 3. BÌNH LUẬN MỚI */}
      <div className="bg-[#141b2b] border border-slate-800 rounded-xl p-4 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
          <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-sky-400" />
            Bình Luận Mới
          </h3>
        </div>

        <div className="space-y-3">
          {recentComments.map(c => (
            <div key={c.id} className="p-2 bg-[#0f141f]/70 border border-slate-800/60 rounded-lg">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={c.user.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                    alt={c.user.full_name}
                    className="w-5 h-5 rounded-full object-cover shrink-0"
                  />
                  <span className="text-xs font-semibold text-slate-200 truncate">
                    {c.user.full_name}
                  </span>
                  {c.user.role === 'admin' && (
                    <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1 rounded font-bold">
                      ADMIN
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">
                  {formatRelativeTime(c.created_at)}
                </span>
              </div>

              {/* Story / Chapter Target */}
              {c.story_title && (
                <div className="text-[11px] font-medium text-sky-400 truncate mb-1">
                  <Link href={`/truyen/${c.story_slug || ''}`} className="hover:underline">
                    {c.story_title} {c.chapter_number ? `• Chương ${c.chapter_number}` : ''}
                  </Link>
                </div>
              )}

              {/* Comment Content */}
              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                {c.content}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. THỂ LOẠI NỔI BẬT */}
      <div className="bg-[#141b2b] border border-slate-800 rounded-xl p-4 shadow-lg">
        <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2 pb-3 border-b border-slate-800 mb-3">
          <Sparkles className="w-4 h-4 text-purple-400" />
          Thể Loại Phổ Biến
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {genres.map(g => (
            <Link
              key={g.id}
              href={`/tim-kiem?genre=${g.slug}`}
              className="px-2.5 py-1 text-xs font-medium bg-[#0f141f] border border-slate-800 hover:border-sky-500/50 text-slate-300 hover:text-sky-300 rounded-lg transition-colors"
            >
              {g.name}
            </Link>
          ))}
        </div>
      </div>

    </aside>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import StoryCard from '@/components/story/StoryCard';
import { useAuth } from '@/lib/auth-context';
import { dataService } from '@/lib/data-service';
import { Story } from '@/types';
import { Bookmark, Inbox, ArrowRight } from 'lucide-react';

export default function FollowsPage() {
  const { user } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      dataService.getFollows(user.id).then(res => {
        setStories(res);
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, [user]);

  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <Bookmark className="w-6 h-6 text-rose-500" />
            Tủ Truyện Đang Theo Dõi
          </h1>
          <span className="text-xs text-slate-400">
            {stories.length} truyện
          </span>
        </div>

        {user ? (
          isLoading ? (
            <div className="text-center py-20 text-slate-400 text-xs">Đang tải tủ truyện...</div>
          ) : stories.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {stories.map(story => (
                <StoryCard key={story.id} story={story} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-[#141b2c] border border-slate-800 rounded-2xl max-w-md mx-auto p-8 shadow-xl">
              <Inbox className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-white mb-1">Tủ truyện trống</h3>
              <p className="text-xs text-slate-400 mb-6">
                Bạn chưa bấm theo dõi bộ truyện nào. Hãy khám phá và lưu lại những câu chuyện bạn quan tâm!
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold rounded-xl shadow transition-all"
              >
                Khám phá truyện mới
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )
        ) : (
          <div className="text-center py-20 bg-[#141b2c] border border-slate-800 rounded-2xl max-w-md mx-auto p-8 shadow-xl">
            <Bookmark className="w-12 h-12 text-rose-500/50 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white mb-1">Chưa đăng nhập</h3>
            <p className="text-xs text-slate-400 mb-6">
              Vui lòng đăng nhập tài khoản để xem danh sách các truyện đang theo dõi.
            </p>
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold rounded-xl shadow transition-all"
            >
              Đăng nhập ngay
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

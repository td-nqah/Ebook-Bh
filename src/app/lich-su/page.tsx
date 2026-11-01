'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/components/ui/Toast';
import { dataService } from '@/lib/data-service';
import { ReadingHistoryItem } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import { History, Trash2, BookOpen, Clock, ArrowRight } from 'lucide-react';

export default function HistoryPage() {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [historyItems, setHistoryItems] = useState<ReadingHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      dataService.getReadingHistory(user.id).then(res => {
        setHistoryItems(res);
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const handleClearAll = async () => {
    if (!user) return;
    if (!confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử đọc?')) return;

    try {
      await dataService.clearReadingHistory(user.id);
      setHistoryItems([]);
      success('Đã xóa sạch lịch sử đọc!');
    } catch {
      error('Có lỗi xảy ra');
    }
  };

  const handleRemoveItem = async (id: string) => {
    if (!user) return;
    try {
      await dataService.removeReadingHistoryItem(user.id, id);
      setHistoryItems(prev => prev.filter(h => h.id !== id));
      success('Đã xóa mục khỏi lịch sử');
    } catch {
      error('Có lỗi xảy ra');
    }
  };

  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6 flex-wrap gap-3">
          <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <History className="w-6 h-6 text-amber-500" />
            Lịch Sử Đọc Gần Đây
          </h1>

          {historyItems.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-500 rounded-lg transition-colors border border-rose-500/30"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Xóa lịch sử
            </button>
          )}
        </div>

        {user ? (
          isLoading ? (
            <div className="text-center py-20 text-slate-400 text-xs">Đang tải lịch sử...</div>
          ) : historyItems.length > 0 ? (
            <div className="space-y-3">
              {historyItems.map(item => {
                if (!item.story) return null;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3.5 bg-[#141b2c] border border-slate-800 hover:border-slate-700 rounded-xl transition-colors gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Link href={`/truyen/${item.story.slug}`}>
                        <img
                          src={item.story.cover_image}
                          alt={item.story.title}
                          className="w-12 h-16 object-cover rounded-lg shadow shrink-0"
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link href={`/truyen/${item.story.slug}`}>
                          <h4 className="text-sm font-bold text-white hover:text-sky-400 truncate">
                            {item.story.title}
                          </h4>
                        </Link>
                        <p className="text-xs text-sky-400 font-medium mt-0.5">
                          Đã đọc đến: Chương {item.chapter_number}
                        </p>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3" />
                          {formatRelativeTime(item.updated_at)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/truyen/${item.story.slug}/chuong-${item.chapter_number}`}
                        className="px-3.5 py-1.5 bg-sky-500 hover:bg-sky-400 text-white rounded-lg text-xs font-bold shadow flex items-center gap-1 transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Đọc tiếp
                      </Link>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                        title="Xóa mục này"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 bg-[#141b2c] border border-slate-800 rounded-2xl max-w-md mx-auto p-8 shadow-xl">
              <History className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-white mb-1">Chưa có lịch sử đọc</h3>
              <p className="text-xs text-slate-400 mb-6">
                Khi bạn bắt đầu đọc bất kỳ chương truyện nào, hệ thống sẽ tự động ghi nhớ vị trí tại đây.
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold rounded-xl shadow transition-all"
              >
                Bắt đầu đọc truyện
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )
        ) : (
          <div className="text-center py-20 bg-[#141b2c] border border-slate-800 rounded-2xl max-w-md mx-auto p-8 shadow-xl">
            <History className="w-12 h-12 text-amber-500/50 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white mb-1">Chưa đăng nhập</h3>
            <p className="text-xs text-slate-400 mb-6">
              Đăng nhập để đồng bộ lịch sử đọc của bạn trên mọi thiết bị máy tính và điện thoại.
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

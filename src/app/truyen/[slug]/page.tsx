'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Sidebar from '@/components/layout/Sidebar';
import RatingDialog from '@/components/story/RatingDialog';
import CommentSection from '@/components/story/CommentSection';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/components/ui/Toast';
import { dataService } from '@/lib/data-service';
import { Story, Chapter, ReadingHistoryItem } from '@/types';
import { formatViews } from '@/lib/utils';
import { 
  BookOpen, 
  Bookmark, 
  BookmarkCheck, 
  Star, 
  Eye, 
  Clock, 
  User, 
  Zap, 
  CheckCircle, 
  ArrowUpDown, 
  Search, 
  ChevronRight, 
  Share2,
  PlayCircle
} from 'lucide-react';

export default function StoryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const { user } = useAuth();
  const { success, error } = useToast();

  const [story, setStory] = useState<Story | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [lastReadChapter, setLastReadChapter] = useState<ReadingHistoryItem | null>(null);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [chapterSearch, setChapterSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    dataService.getStoryBySlug(slug).then(s => {
      if (s) {
        setStory(s);
        // Load chapters
        dataService.getChaptersByStoryId(s.id).then(chList => {
          setChapters(chList);
        });

        // Check follow
        if (user) {
          dataService.isFollowing(user.id, s.id).then(setIsFollowing);
          dataService.getReadingHistory(user.id).then(hist => {
            const currentStoryHist = hist.find(h => h.story_id === s.id);
            if (currentStoryHist) setLastReadChapter(currentStoryHist);
          });
        }
      }
      setIsLoading(false);
    });
  }, [slug, user]);

  const handleToggleFollow = async () => {
    if (!user) {
      error('Vui lòng đăng nhập để theo dõi truyện');
      router.push('/auth/login');
      return;
    }
    if (!story) return;

    try {
      const res = await dataService.toggleFollow(user.id, story.id);
      setIsFollowing(res.isFollowing);
      success(res.isFollowing ? 'Đã thêm truyện vào danh sách theo dõi!' : 'Đã bỏ theo dõi truyện');
    } catch {
      error('Không thể cập nhật theo dõi lúc này');
    }
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      success('Đã sao chép link truyện vào bộ nhớ tạm!');
    }
  };

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
          <div className="animate-spin w-8 h-8 border-2 border-sky-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-sm font-medium">Đang tải thông tin truyện...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!story) {
    return (
      <>
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
          <p className="text-lg font-bold text-white mb-2">Không tìm thấy truyện này</p>
          <p className="text-sm text-slate-400 mb-6">Truyện có thể đã bị xóa hoặc tạm ẩn</p>
          <Link
            href="/"
            className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-xs font-bold transition-all shadow"
          >
            Quay lại trang chủ
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  // Filter and sort chapters
  const filteredChapters = chapters
    .filter(c => 
      c.title.toLowerCase().includes(chapterSearch.toLowerCase()) || 
      c.chapter_number.toString().includes(chapterSearch)
    )
    .sort((a, b) => 
      sortOrder === 'asc' ? a.chapter_number - b.chapter_number : b.chapter_number - a.chapter_number
    );

  const firstChapterNumber = chapters.length > 0 ? Math.min(...chapters.map(c => c.chapter_number)) : 1;

  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-400 mb-6 flex-wrap">
          <Link href="/" className="hover:text-sky-400">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          {story.genres[0] && (
            <>
              <Link href={`/tim-kiem?genre=${story.genres[0].slug}`} className="hover:text-sky-400">
                {story.genres[0].name}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            </>
          )}
          <span className="text-slate-200 font-medium truncate max-w-xs">{story.title}</span>
        </nav>

        {/* 2-Column layout: Content (8) + Sidebar (4) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-8 flex flex-col gap-8">
            
            {/* Story Top Info Banner */}
            <div className="bg-[#141b2c] border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
              <div className="flex flex-col sm:flex-row gap-6">
                
                {/* Book Cover */}
                <div className="relative w-40 sm:w-48 aspect-[2/3] shrink-0 mx-auto sm:mx-0 rounded-xl overflow-hidden shadow-2xl border border-slate-700/80">
                  <img
                    src={story.cover_image}
                    alt={story.title}
                    className="w-full h-full object-cover"
                  />
                  {story.is_exclusive && (
                    <div className="absolute top-2 left-2 z-10 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-[10px] font-black text-white shadow-lg uppercase">
                      <Zap className="w-2.5 h-2.5 fill-white" />
                      Độc Quyền
                    </div>
                  )}
                </div>

                {/* Info Metadata */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-black text-white leading-tight mb-2">
                      {story.title}
                    </h1>

                    <div className="space-y-2 text-xs text-slate-300">
                      <p className="flex items-center gap-2">
                        <User className="w-4 h-4 text-sky-400 shrink-0" />
                        <span className="text-slate-400">Tác giả:</span>
                        <span className="font-semibold text-slate-100">{story.author}</span>
                      </p>

                      <p className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="text-slate-400">Tình trạng:</span>
                        <span className="font-semibold text-emerald-400">
                          {story.status === 'completed' ? 'Hoàn thành' : 'Đang ra'}
                        </span>
                      </p>

                      <div className="flex items-center gap-2 flex-wrap pt-1">
                        <span className="text-slate-400">Thể loại:</span>
                        {story.genres.map(g => (
                          <Link
                            key={g.id}
                            href={`/tim-kiem?genre=${g.slug}`}
                            className="px-2.5 py-0.5 rounded-full bg-slate-800 text-sky-300 hover:bg-slate-700 text-[11px] font-semibold border border-slate-700 transition-colors"
                          >
                            {g.name}
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Stats pills */}
                    <div className="grid grid-cols-3 gap-2 py-3 mt-4 border-y border-slate-800/80">
                      <div className="text-center">
                        <p className="text-[11px] text-slate-400">Lượt Xem</p>
                        <p className="text-sm sm:text-base font-bold text-white flex items-center justify-center gap-1 mt-0.5">
                          <Eye className="w-3.5 h-3.5 text-sky-400" />
                          {formatViews(story.views)}
                        </p>
                      </div>

                      <div className="text-center border-x border-slate-800">
                        <p className="text-[11px] text-slate-400">Đánh Giá</p>
                        <button
                          onClick={() => setIsRatingOpen(true)}
                          className="text-sm sm:text-base font-bold text-amber-400 flex items-center justify-center gap-1 mt-0.5 mx-auto hover:scale-105 transition-transform"
                          title="Bấm để đánh giá"
                        >
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {story.rating_avg.toFixed(1)} <span className="text-[10px] text-slate-500 font-normal">({story.rating_count})</span>
                        </button>
                      </div>

                      <div className="text-center">
                        <p className="text-[11px] text-slate-400">Số Chương</p>
                        <p className="text-sm sm:text-base font-bold text-white flex items-center justify-center gap-1 mt-0.5">
                          <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                          {chapters.length}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Primary Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-4">
                    <Link
                      href={`/truyen/${story.slug}/chuong-${firstChapterNumber}`}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-sky-500/20 transition-all"
                    >
                      <BookOpen className="w-4 h-4" />
                      Đọc Từ Đầu
                    </Link>

                    {lastReadChapter && (
                      <Link
                        href={`/truyen/${story.slug}/chuong-${lastReadChapter.chapter_number}`}
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all"
                      >
                        <PlayCircle className="w-4 h-4" />
                        Đọc Tiếp (Ch. {lastReadChapter.chapter_number})
                      </Link>
                    )}

                    <button
                      onClick={handleToggleFollow}
                      className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                        isFollowing
                          ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                          : 'bg-slate-800/80 hover:bg-slate-700/80 border-slate-700 text-slate-200'
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <BookmarkCheck className="w-4 h-4 text-rose-400" />
                          Đã Theo Dõi
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4 text-slate-400" />
                          Theo Dõi
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setIsRatingOpen(true)}
                      className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-amber-400 transition-colors"
                      title="Chấm sao đánh giá"
                    >
                      <Star className="w-4 h-4 fill-amber-400" />
                    </button>

                    <button
                      onClick={handleShare}
                      className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Chia sẻ link truyện"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>

              </div>
            </div>

            {/* Synopsis / Description */}
            <div className="bg-[#141b2c] border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h3 className="text-base font-bold text-white mb-3">Tóm Tắt Nội Dung</h3>
              <div className="relative">
                <p className={`text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line ${
                  !isDescExpanded ? 'line-clamp-4' : ''
                }`}>
                  {story.description}
                </p>
                {story.description.length > 200 && (
                  <button
                    onClick={() => setIsDescExpanded(!isDescExpanded)}
                    className="mt-2 text-xs font-bold text-sky-400 hover:text-sky-300"
                  >
                    {isDescExpanded ? 'Thu gọn ▲' : 'Xem thêm toàn bộ tóm tắt ▼'}
                  </button>
                )}
              </div>
            </div>

            {/* Chapter List */}
            <div className="bg-[#141b2c] border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800 mb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-sky-400" />
                  Danh Sách Chương ({chapters.length})
                </h3>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Tìm số chương, tên chương..."
                      value={chapterSearch}
                      onChange={e => setChapterSearch(e.target.value)}
                      className="pl-8 pr-3 py-1.5 text-xs bg-[#0d131f] border border-slate-700 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 w-44 sm:w-56"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  </div>

                  <button
                    onClick={() => setSortOrder(o => (o === 'asc' ? 'desc' : 'asc'))}
                    className="p-1.5 bg-[#0d131f] border border-slate-700 hover:border-slate-600 rounded-xl text-slate-300 flex items-center gap-1 text-xs px-2.5"
                    title="Đổi thứ tự chương"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5 text-sky-400" />
                    <span className="hidden sm:inline">{sortOrder === 'asc' ? 'Cũ nhất' : 'Mới nhất'}</span>
                  </button>
                </div>
              </div>

              {/* Chapters Grid */}
              {filteredChapters.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[500px] overflow-y-auto pr-1">
                  {filteredChapters.map(ch => (
                    <Link
                      key={ch.id}
                      href={`/truyen/${story.slug}/chuong-${ch.chapter_number}`}
                      className="flex items-center justify-between p-2.5 bg-[#0f141f] hover:bg-slate-800/80 border border-slate-800/80 rounded-xl group transition-all"
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <span className="text-xs font-semibold text-slate-200 group-hover:text-sky-400 truncate block">
                          Chương {ch.chapter_number}: {ch.title.replace(/^Chương \d+:\s*/, '')}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {ch.views} đọc
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-slate-400">
                  Không tìm thấy chương nào phù hợp với từ khóa
                </div>
              )}
            </div>

            {/* Comments Section */}
            <CommentSection storyId={story.id} />

          </div>

          {/* Right Sidebar (4 cols) */}
          <div className="lg:col-span-4">
            <Sidebar />
          </div>

        </div>
      </main>

      <Footer />

      {/* Rating Dialog */}
      <RatingDialog
        story={story}
        isOpen={isRatingOpen}
        onClose={() => setIsRatingOpen(false)}
        onRatingUpdated={updated => setStory(updated)}
      />
    </>
  );
}

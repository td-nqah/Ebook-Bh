'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ReaderToolbar from '@/components/reader/ReaderToolbar';
import CommentSection from '@/components/story/CommentSection';
import { useAuth } from '@/lib/auth-context';
import { dataService } from '@/lib/data-service';
import { Story, Chapter, ReaderSettings } from '@/types';
import { 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  List, 
  ArrowLeft,
  X
} from 'lucide-react';

const DEFAULT_SETTINGS: ReaderSettings = {
  fontSize: 18,
  fontFamily: 'sans',
  lineHeight: 1.8,
  theme: 'dark',
};

const READER_SETTINGS_KEY = 'ebook_reader_settings_v1';

export default function ChapterReaderPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const rawChapterParam = params?.['so'] as string; // parsed from chuong-[so] folder
  const chapterNumber = Number(rawChapterParam);

  const { user } = useAuth();

  const [story, setStory] = useState<Story | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [prevChapterNumber, setPrevChapterNumber] = useState<number | null>(null);
  const [nextChapterNumber, setNextChapterNumber] = useState<number | null>(null);
  const [allChapters, setAllChapters] = useState<{ id: string; chapter_number: number; title: string }[]>([]);
  const [showChapterListModal, setShowChapterListModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Settings
  const [settings, setSettings] = useState<ReaderSettings>(DEFAULT_SETTINGS);

  // Load settings from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(READER_SETTINGS_KEY);
      if (stored) {
        setSettings(JSON.parse(stored));
      }
    } catch {}
  }, []);

  const handleUpdateSettings = (newSettings: Partial<ReaderSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(READER_SETTINGS_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Fetch chapter data
  useEffect(() => {
    if (!slug || isNaN(chapterNumber)) return;

    setIsLoading(true);
    dataService.getChapterByNumber(slug, chapterNumber).then(res => {
      if (res) {
        setStory(res.story);
        setChapter(res.chapter);
        setPrevChapterNumber(res.prevChapterNumber);
        setNextChapterNumber(res.nextChapterNumber);
        setAllChapters(res.allChaptersList);

        // Auto save to reading history
        if (user) {
          dataService.saveReadingHistory(user.id, res.story.id, res.chapter.id, res.chapter.chapter_number);
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      setIsLoading(false);
    });
  }, [slug, chapterNumber, user]);

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-24 text-center text-slate-400">
          <div className="animate-spin w-8 h-8 border-2 border-sky-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-sm font-medium">Đang tải nội dung chương...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!chapter || !story) {
    return (
      <>
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-24 text-center text-slate-400">
          <p className="text-lg font-bold text-white mb-2">Chương truyện không tồn tại</p>
          <p className="text-xs text-slate-400 mb-6">Chương này chưa được đăng tải hoặc đã bị gỡ bỏ.</p>
          <Link
            href={`/truyen/${slug}`}
            className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-xs font-bold transition-all shadow"
          >
            Quay lại trang truyện
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  // Theme styling classes
  const themeClasses = {
    dark: 'bg-[#0b0f19] text-[#e2e8f0]',
    oled: 'bg-[#000000] text-[#cbd5e1]',
    sepia: 'bg-[#fbf0d9] text-[#3b2a1e]',
    light: 'bg-[#ffffff] text-[#1e293b]',
  }[settings.theme];

  const fontClasses = {
    sans: 'font-sans',
    serif: 'font-serif',
    mono: 'font-mono',
  }[settings.fontFamily];

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${themeClasses}`}>
      <Navbar />

      {/* Reader Sticky Header Bar */}
      <div className="sticky top-16 z-30 w-full bg-[#111726]/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-2.5 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          
          <Link
            href={`/truyen/${story.slug}`}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-sky-400 truncate max-w-[180px] sm:max-w-xs transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{story.title}</span>
          </Link>

          {/* Center Navigation Shortcuts */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              disabled={!prevChapterNumber}
              onClick={() => router.push(`/truyen/${story.slug}/chuong-${prevChapterNumber}`)}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs font-semibold text-slate-200 transition-all flex items-center gap-1"
              title="Chương trước"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Trước</span>
            </button>

            {/* Chapter Selector Dropdown Modal Trigger */}
            <button
              onClick={() => setShowChapterListModal(true)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-sky-400 flex items-center gap-1.5 transition-colors"
            >
              <List className="w-3.5 h-3.5" />
              <span>Chương {chapter.chapter_number}</span>
            </button>

            <button
              disabled={!nextChapterNumber}
              onClick={() => router.push(`/truyen/${story.slug}/chuong-${nextChapterNumber}`)}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs font-semibold text-slate-200 transition-all flex items-center gap-1"
              title="Chương sau"
            >
              <span className="hidden sm:inline">Sau</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Reader customizer */}
          <ReaderToolbar
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />

        </div>
      </div>

      {/* Main Chapter Content Container */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
        
        {/* Chapter Title Header */}
        <div className="text-center mb-8 pb-6 border-b border-slate-700/40">
          <Link
            href={`/truyen/${story.slug}`}
            className="text-xs uppercase font-extrabold tracking-wider text-sky-500 hover:underline mb-2 block"
          >
            {story.title}
          </Link>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold leading-snug">
            {chapter.title}
          </h1>
          <p className="text-xs text-slate-400 mt-2">
            Cập nhật lúc: {new Date(chapter.created_at).toLocaleDateString('vi-VN')} • {chapter.views} lượt đọc
          </p>
        </div>

        {/* Text Story Body */}
        <article
          className={`reader-body leading-relaxed transition-all ${fontClasses}`}
          style={{
            fontSize: `${settings.fontSize}px`,
            lineHeight: settings.lineHeight,
          }}
        >
          {chapter.content.split('\n\n').map((paragraph, index) => {
            const trimmed = paragraph.trim();
            if (!trimmed) return null;
            return (
              <p key={index} className="mb-6 indent-6 text-justify">
                {trimmed}
              </p>
            );
          })}
        </article>

        {/* Bottom Navigation Buttons */}
        <div className="mt-12 pt-6 border-t border-slate-700/40 flex items-center justify-between gap-3 flex-wrap">
          <button
            disabled={!prevChapterNumber}
            onClick={() => router.push(`/truyen/${story.slug}/chuong-${prevChapterNumber}`)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs sm:text-sm font-bold text-slate-200 transition-all border border-slate-700"
          >
            <ChevronLeft className="w-4 h-4" />
            Chương Trước
          </button>

          <button
            onClick={() => setShowChapterListModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-sky-400"
          >
            <List className="w-4 h-4" />
            Chọn Chương
          </button>

          <button
            disabled={!nextChapterNumber}
            onClick={() => router.push(`/truyen/${story.slug}/chuong-${nextChapterNumber}`)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-xs sm:text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition-all"
          >
            Chương Sau
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Comments for this Chapter */}
        <div className="mt-12">
          <CommentSection
            storyId={story.id}
            chapterId={chapter.id}
          />
        </div>

      </main>

      <Footer />

      {/* Chapter List Modal */}
      {showChapterListModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#141b2c] border border-slate-700 w-full max-w-lg rounded-2xl p-6 shadow-2xl relative max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-sky-400" />
                Mục Lục Chương ({allChapters.length})
              </h3>
              <button
                onClick={() => setShowChapterListModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1 pr-1">
              {allChapters.map(ch => (
                <button
                  key={ch.id}
                  onClick={() => {
                    setShowChapterListModal(false);
                    router.push(`/truyen/${story.slug}/chuong-${ch.chapter_number}`);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-between ${
                    ch.chapter_number === chapter.chapter_number
                      ? 'bg-sky-500 text-white font-bold'
                      : 'bg-[#0f141f] text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">Chương {ch.chapter_number}: {ch.title.replace(/^Chương \d+:\s*/, '')}</span>
                  {ch.chapter_number === chapter.chapter_number && (
                    <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-black shrink-0">
                      Đang đọc
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

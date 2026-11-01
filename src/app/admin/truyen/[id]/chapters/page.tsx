'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import AdminHeader from '@/components/admin/AdminHeader';
import { useToast } from '@/components/ui/Toast';
import { dataService } from '@/lib/data-service';
import { Story, Chapter } from '@/types';
import { 
  ArrowLeft, 
  Plus, 
  FileUp, 
  Edit, 
  Trash2, 
  BookOpen, 
  Check, 
  X, 
  Layers, 
  Sparkles 
} from 'lucide-react';

export default function AdminChaptersPage() {
  const params = useParams();
  const router = useRouter();
  const storyId = params?.id as string;
  const { success, error } = useToast();

  const [story, setStory] = useState<Story | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Single chapter modal
  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [chapterNum, setChapterNum] = useState<number>(1);
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterContent, setChapterContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Batch import modal
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchRawText, setBatchRawText] = useState('');
  const [parsedBatch, setParsedBatch] = useState<{ title: string; content: string; chapter_number?: number }[]>([]);

  const fetchStoryAndChapters = async () => {
    setIsLoading(true);
    try {
      const s = await dataService.getStoryById(storyId);
      if (s) {
        setStory(s);
        const chList = await dataService.getChaptersByStoryId(s.id);
        setChapters(chList);
        const nextNum = chList.length > 0 ? Math.max(...chList.map(c => c.chapter_number)) + 1 : 1;
        setChapterNum(nextNum);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (storyId) {
      fetchStoryAndChapters();
    }
  }, [storyId]);

  const openAddChapter = () => {
    setEditingChapter(null);
    const nextNum = chapters.length > 0 ? Math.max(...chapters.map(c => c.chapter_number)) + 1 : 1;
    setChapterNum(nextNum);
    setChapterTitle(`Chương ${nextNum}: `);
    setChapterContent('');
    setIsSingleModalOpen(true);
  };

  const openEditChapter = (ch: Chapter) => {
    setEditingChapter(ch);
    setChapterNum(ch.chapter_number);
    setChapterTitle(ch.title);
    setChapterContent(ch.content);
    setIsSingleModalOpen(true);
  };

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterTitle.trim() || !chapterContent.trim()) {
      error('Vui lòng điền tiêu đề và nội dung chương');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingChapter) {
        await dataService.updateChapter(editingChapter.id, {
          title: chapterTitle.trim(),
          chapter_number: chapterNum,
          content: chapterContent.trim(),
        });
        success('Đã cập nhật chapter!');
      } else {
        await dataService.createChapter({
          story_id: storyId,
          chapter_number: chapterNum,
          title: chapterTitle.trim(),
          content: chapterContent.trim(),
        });
        success('Đã thêm chapter mới thành công!');
      }
      setIsSingleModalOpen(false);
      fetchStoryAndChapters();
    } catch {
      error('Có lỗi xảy ra khi lưu chapter');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteChapter = async (id: string, title: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa "${title}"?`)) return;

    try {
      await dataService.deleteChapter(id);
      setChapters(prev => prev.filter(c => c.id !== id));
      success('Đã xóa chapter');
    } catch {
      error('Không thể xóa chapter');
    }
  };

  // Batch Parser helper
  const handleParseBatchText = (text: string) => {
    setBatchRawText(text);

    // Split text by lines starting with === Chương X or Chương X
    const chapterSplits = text.split(/(?:^|\n)(?:===|---)?\s*(?:Chương|Chuong|Hồi|Chapter)\s*(\d+)[:\s-]*([^\n]*)(?:===|---)?/gi);

    const parsed: { title: string; content: string; chapter_number?: number }[] = [];

    if (chapterSplits.length > 1) {
      // Index 0 is preamble before first chapter
      for (let i = 1; i < chapterSplits.length; i += 3) {
        const num = parseInt(chapterSplits[i], 10);
        const titleSuffix = (chapterSplits[i + 1] || '').trim();
        const content = (chapterSplits[i + 2] || '').trim();

        if (content) {
          parsed.push({
            chapter_number: isNaN(num) ? undefined : num,
            title: `Chương ${num}${titleSuffix ? ': ' + titleSuffix : ''}`,
            content,
          });
        }
      }
    } else if (text.trim().length > 0) {
      // Single continuous content
      parsed.push({
        title: `Chương mới`,
        content: text.trim(),
      });
    }

    setParsedBatch(parsed);
  };

  // Handle .txt File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const text = event.target?.result as string;
      handleParseBatchText(text);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleBatchSubmit = async () => {
    if (parsedBatch.length === 0) {
      error('Không có chapter nào được phân tích thành công');
      return;
    }

    setIsSubmitting(true);
    try {
      const count = await dataService.batchCreateChapters(storyId, parsedBatch);
      success(`Đã đăng tải thành công ${count} chapter cùng lúc!`);
      setIsBatchModalOpen(false);
      setBatchRawText('');
      setParsedBatch([]);
      fetchStoryAndChapters();
    } catch {
      error('Có lỗi xảy ra khi import chapters');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <>
        <AdminHeader title="Quản Lý Chapters" />
        <div className="p-12 text-center text-slate-500 text-xs">Đang tải danh sách chapters...</div>
      </>
    );
  }

  if (!story) {
    return (
      <>
        <AdminHeader title="Quản Lý Chapters" />
        <div className="p-12 text-center text-slate-400">
          <p className="text-sm font-bold text-white mb-4">Không tìm thấy truyện này</p>
          <Link href="/admin/truyen" className="text-xs text-sky-400 hover:underline">
            Quay lại kho truyện
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminHeader title={`Quản Lý Chapters - ${story.title}`} />

      <main className="p-6 space-y-6 max-w-7xl w-full">
        
        {/* Top Header & Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#111726] border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/truyen"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Quay lại danh sách truyện"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h2 className="text-base font-bold text-white">{story.title}</h2>
              <p className="text-xs text-slate-400">
                Tác giả: <strong className="text-slate-200">{story.author}</strong> • Hiện có{' '}
                <strong className="text-sky-400">{chapters.length}</strong> chapters
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => setIsBatchModalOpen(true)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-600/20 transition-all"
            >
              <FileUp className="w-4 h-4" />
              Đăng Nhiều Chapter (.txt)
            </button>
            <button
              onClick={openAddChapter}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-sky-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              Thêm 1 Chapter
            </button>
          </div>
        </div>

        {/* Chapters Table */}
        <div className="bg-[#111726] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-[#0c101a] border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                <tr>
                  <th className="p-4 w-20 text-center">Số Ch.</th>
                  <th className="p-4">Tiêu Đề Chapter</th>
                  <th className="p-4 text-center">Lượt Đọc</th>
                  <th className="p-4">Ngày Đăng</th>
                  <th className="p-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {chapters.length > 0 ? (
                  chapters.map(ch => (
                    <tr key={ch.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 text-center font-bold text-sky-400">
                        {ch.chapter_number}
                      </td>
                      <td className="p-4 font-semibold text-white">
                        <Link
                          href={`/truyen/${story.slug}/chuong-${ch.chapter_number}`}
                          target="_blank"
                          className="hover:text-sky-400 transition-colors"
                        >
                          {ch.title}
                        </Link>
                      </td>
                      <td className="p-4 text-center text-slate-400">{ch.views}</td>
                      <td className="p-4 text-slate-400">
                        {new Date(ch.created_at).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditChapter(ch)}
                            className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Sửa chapter"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteChapter(ch.id, ch.title)}
                            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Xóa chapter"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-slate-500">
                      Chưa có chapter nào. Bấm nút Thêm Chapter hoặc Đăng Nhiều Chapter để bắt đầu.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      {/* SINGLE CHAPTER MODAL */}
      {isSingleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#141b2c] border border-slate-700 w-full max-w-2xl rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-base font-bold text-white">
                {editingChapter ? 'Chỉnh Sửa Chapter' : 'Thêm Chapter Mới'}
              </h3>
              <button
                onClick={() => setIsSingleModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSingleSubmit} className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Số Chương *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={chapterNum}
                    onChange={e => setChapterNum(Number(e.target.value))}
                    required
                    className="w-full p-2.5 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Tiêu Đề Chapter *
                  </label>
                  <input
                    type="text"
                    value={chapterTitle}
                    onChange={e => setChapterTitle(e.target.value)}
                    placeholder="Ví dụ: Chương 1: Long Huyết Thức Tỉnh"
                    required
                    className="w-full p-2.5 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nội Dung Chapter (Văn bản truyện chữ lớn) *
                </label>
                <textarea
                  rows={14}
                  value={chapterContent}
                  onChange={e => setChapterContent(e.target.value)}
                  placeholder="Soạn thảo hoặc dán nội dung văn bản chapter tại đây..."
                  required
                  className="w-full p-3 text-xs sm:text-sm bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-sky-500 font-serif leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsSingleModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold text-white bg-sky-500 hover:bg-sky-400 rounded-xl shadow-lg shadow-sky-500/20 disabled:opacity-50"
                >
                  {isSubmitting ? 'Đang lưu...' : 'Lưu Chapter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BATCH CHAPTER IMPORT MODAL */}
      {isBatchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#141b2c] border border-slate-700 w-full max-w-3xl rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-bold text-white">
                  Đăng Nhiều Chapter Cùng Lúc (Batch Import)
                </h3>
              </div>
              <button
                onClick={() => setIsBatchModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-3 bg-purple-950/40 border border-purple-800/40 rounded-xl text-xs text-purple-200">
                <p className="font-bold flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  Hướng dẫn định dạng tự động nhận diện:
                </p>
                <p>
                  Bạn có thể tải lên file <code>.txt</code> hoặc dán văn bản thô. Hệ thống tự động tách từng chương khi gặp các dòng:
                  <code className="text-amber-300 ml-1">=== Chương 1: Tiêu đề ===</code> hoặc <code className="text-amber-300 ml-1">Chương 1: Tiêu đề</code>.
                </p>
              </div>

              {/* File upload input */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  1. Hoặc tải lên file .txt:
                </label>
                <input
                  type="file"
                  accept=".txt"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-purple-600 file:text-white hover:file:bg-purple-500 cursor-pointer"
                />
              </div>

              {/* Paste Textarea */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  2. Hoặc dán toàn bộ văn bản nhiều chương vào đây:
                </label>
                <textarea
                  rows={8}
                  value={batchRawText}
                  onChange={e => handleParseBatchText(e.target.value)}
                  placeholder={`Ví dụ:\n\n=== Chương 1: Tiêu đề chương 1 ===\nNội dung chương 1...\n\n=== Chương 2: Tiêu đề chương 2 ===\nNội dung chương 2...`}
                  className="w-full p-3 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-purple-500 font-mono resize-none"
                />
              </div>

              {/* Preview parsed chapters */}
              {parsedBatch.length > 0 && (
                <div className="p-3 bg-[#0c101a] border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                    <span>Đã nhận diện thành công: {parsedBatch.length} chapter</span>
                  </div>
                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                    {parsedBatch.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between p-1.5 bg-slate-900 rounded text-xs">
                        <span className="font-semibold text-white">{p.title}</span>
                        <span className="text-[10px] text-slate-400">
                          {p.content.split(' ').length} từ
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsBatchModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={isSubmitting || parsedBatch.length === 0}
                  onClick={handleBatchSubmit}
                  className="px-6 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 rounded-xl shadow-lg shadow-purple-600/20 disabled:opacity-50"
                >
                  {isSubmitting ? 'Đang lưu...' : `Xác Nhận Đăng ${parsedBatch.length} Chapter`}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
}

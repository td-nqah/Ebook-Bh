'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminHeader from '@/components/admin/AdminHeader';
import { useToast } from '@/components/ui/Toast';
import { dataService } from '@/lib/data-service';
import { Story, Genre } from '@/types';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  BookOpen, 
  Zap, 
  Check, 
  X, 
  Search,
  ListOrdered
} from 'lucide-react';
import { formatViews } from '@/lib/utils';

const PRESET_COVERS = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600',
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600',
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600',
  'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600',
  'https://images.unsplash.com/photo-1548263594-a71ea65a8598?w=600',
  'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600',
];

export default function AdminStoriesPage() {
  const { success, error } = useToast();

  const [stories, setStories] = useState<Story[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Form Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStory, setEditingStory] = useState<Story | null>(null);

  // Form fields
  const [formTitle, setFormTitle] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCover, setFormCover] = useState('');
  const [formGenres, setFormGenres] = useState<string[]>([]);
  const [formExclusive, setFormExclusive] = useState(false);
  const [formStatus, setFormStatus] = useState<'ongoing' | 'completed'>('ongoing');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchStories = async () => {
    setIsLoading(true);
    try {
      const res = await dataService.getStories({ includeHidden: true, limit: 100 });
      setStories(res.stories);
      const gList = await dataService.getGenres();
      setGenres(gList);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStories();
  }, []);

  const openAddModal = () => {
    setEditingStory(null);
    setFormTitle('');
    setFormAuthor('');
    setFormDescription('');
    setFormCover(PRESET_COVERS[0]);
    setFormGenres(genres[0] ? [genres[0].id] : []);
    setFormExclusive(false);
    setFormStatus('ongoing');
    setIsModalOpen(true);
  };

  const openEditModal = (story: Story) => {
    setEditingStory(story);
    setFormTitle(story.title);
    setFormAuthor(story.author);
    setFormDescription(story.description);
    setFormCover(story.cover_image);
    setFormGenres(story.genres.map(g => g.id));
    setFormExclusive(story.is_exclusive);
    setFormStatus(story.status);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDescription.trim()) {
      error('Vui lòng nhập tên truyện và mô tả tóm tắt');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingStory) {
        await dataService.updateStory(editingStory.id, {
          title: formTitle.trim(),
          author: formAuthor.trim() || 'Tác giả Ẩn Danh',
          description: formDescription.trim(),
          cover_image: formCover,
          genreIds: formGenres,
          is_exclusive: formExclusive,
          status: formStatus,
        });
        success('Đã cập nhật thông tin truyện!');
      } else {
        await dataService.createStory({
          title: formTitle.trim(),
          author: formAuthor.trim() || 'Tác giả Ẩn Danh',
          description: formDescription.trim(),
          cover_image: formCover,
          genreIds: formGenres,
          is_exclusive: formExclusive,
          status: formStatus,
        });
        success('Đã thêm truyện mới thành công!');
      }
      setIsModalOpen(false);
      fetchStories();
    } catch {
      error('Có lỗi xảy ra khi lưu truyện');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleHide = async (storyId: string) => {
    try {
      const updated = await dataService.toggleHideStory(storyId);
      if (updated) {
        setStories(prev => prev.map(s => s.id === storyId ? { ...s, is_hidden: updated.is_hidden } : s));
        success(updated.is_hidden ? 'Đã tạm ẩn truyện khỏi website' : 'Đã hiện truyện công khai');
      }
    } catch {
      error('Không thể đổi trạng thái ẩn');
    }
  };

  const handleDelete = async (storyId: string, title: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn truyện "${title}" cùng toàn bộ chapters?`)) return;

    try {
      await dataService.deleteStory(storyId);
      setStories(prev => prev.filter(s => s.id !== storyId));
      success('Đã xóa truyện thành công');
    } catch {
      error('Không thể xóa truyện');
    }
  };

  const filteredStories = stories.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <AdminHeader title="Quản Lý Kho Truyện Chữ" />

      <main className="p-6 space-y-6 max-w-7xl w-full">
        
        {/* Actions bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#111726] border border-slate-800 p-4 rounded-2xl">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Tìm kiếm truyện theo tên, tác giả..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <button
            onClick={openAddModal}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-sky-500/20 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            Thêm Truyện Mới
          </button>
        </div>

        {/* Stories Table */}
        <div className="bg-[#111726] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-[#0c101a] border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                <tr>
                  <th className="p-4">Truyện</th>
                  <th className="p-4">Tác Giả</th>
                  <th className="p-4">Thể Loại</th>
                  <th className="p-4 text-center">Lượt Xem</th>
                  <th className="p-4 text-center">Độc Quyền</th>
                  <th className="p-4 text-center">Trạng Thái</th>
                  <th className="p-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-500">Đang tải danh sách truyện...</td>
                  </tr>
                ) : filteredStories.length > 0 ? (
                  filteredStories.map(story => (
                    <tr key={story.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={story.cover_image}
                            alt={story.title}
                            className="w-10 h-14 object-cover rounded-lg shadow shrink-0"
                          />
                          <div>
                            <Link href={`/truyen/${story.slug}`} className="font-bold text-white hover:text-sky-400 line-clamp-1">
                              {story.title}
                            </Link>
                            <span className="text-[10px] text-slate-400 font-mono">
                              /{story.slug}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-medium text-slate-200">{story.author}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {story.genres.map(g => (
                            <span key={g.id} className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
                              {g.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-center font-bold text-amber-400">
                        {formatViews(story.views)}
                      </td>
                      <td className="p-4 text-center">
                        {story.is_exclusive ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/30">
                            <Zap className="w-2.5 h-2.5" /> Có
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500">Không</span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        {story.is_hidden ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            Đang Ẩn
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            Hiện
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Manage Chapters */}
                          <Link
                            href={`/admin/truyen/${story.id}/chapters`}
                            className="p-1.5 text-slate-300 hover:text-sky-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Quản lý danh sách chapter"
                          >
                            <ListOrdered className="w-4 h-4" />
                          </Link>

                          {/* Toggle Hide */}
                          <button
                            onClick={() => handleToggleHide(story.id)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              story.is_hidden
                                ? 'text-rose-400 hover:bg-rose-500/20'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                            title={story.is_hidden ? 'Bấm để hiển thị' : 'Bấm để ẩn truyện'}
                          >
                            {story.is_hidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => openEditModal(story)}
                            className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Chỉnh sửa truyện"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(story.id, story.title)}
                            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Xóa truyện"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-500">
                      Không tìm thấy truyện nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      {/* Add / Edit Story Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#141b2c] border border-slate-700 w-full max-w-xl rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-base font-bold text-white">
                {editingStory ? 'Chỉnh Sửa Thông Tin Truyện' : 'Thêm Truyện Mới Vào Hệ Thống'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Tên Truyện *
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  placeholder="Nhập tên truyện..."
                  required
                  className="w-full p-2.5 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Tác Giả
                </label>
                <input
                  type="text"
                  value={formAuthor}
                  onChange={e => setFormAuthor(e.target.value)}
                  placeholder="Ví dụ: Cửu Tiêu Chân Nhân"
                  className="w-full p-2.5 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Ảnh Bìa (URL hoặc Chọn ảnh mẫu bên dưới)
                </label>
                <input
                  type="url"
                  value={formCover}
                  onChange={e => setFormCover(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-sky-500 mb-2"
                />
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {PRESET_COVERS.map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setFormCover(url)}
                      className={`relative w-12 h-16 rounded overflow-hidden border-2 shrink-0 ${
                        formCover === url ? 'border-sky-400 ring-2 ring-sky-500/40' : 'border-slate-700'
                      }`}
                    >
                      <img src={url} alt={`Cover ${i}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Chọn Thể Loại (chọn một hoặc nhiều)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-2 bg-[#0c101a] border border-slate-700 rounded-xl max-h-36 overflow-y-auto">
                  {genres.map(g => {
                    const isChecked = formGenres.includes(g.id);
                    return (
                      <label key={g.id} className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={e => {
                            if (e.target.checked) {
                              setFormGenres(prev => [...prev, g.id]);
                            } else {
                              setFormGenres(prev => prev.filter(id => id !== g.id));
                            }
                          }}
                          className="rounded text-sky-500 focus:ring-0"
                        />
                        <span className="truncate">{g.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Tình Trạng
                  </label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as any)}
                    className="w-full p-2.5 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-sky-500"
                  >
                    <option value="ongoing">Đang ra</option>
                    <option value="completed">Đã hoàn thành</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formExclusive}
                      onChange={e => setFormExclusive(e.target.checked)}
                      className="rounded text-amber-500 focus:ring-0 w-4 h-4"
                    />
                    <span className="text-amber-400 font-bold flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" /> Gắn Nhãn ĐỘC QUYỀN
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Mô Tả / Tóm Tắt Truyện *
                </label>
                <textarea
                  rows={4}
                  value={formDescription}
                  onChange={e => setFormDescription(e.target.value)}
                  placeholder="Nhập nội dung tóm tắt cốt truyện..."
                  required
                  className="w-full p-2.5 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-sky-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold text-white bg-sky-500 hover:bg-sky-400 rounded-xl shadow-lg shadow-sky-500/20 disabled:opacity-50"
                >
                  {isSubmitting ? 'Đang lưu...' : editingStory ? 'Lưu Thay Đổi' : 'Tạo Truyện Mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

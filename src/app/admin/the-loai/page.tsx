'use client';

import React, { useState, useEffect } from 'react';
import AdminHeader from '@/components/admin/AdminHeader';
import { useToast } from '@/components/ui/Toast';
import { dataService } from '@/lib/data-service';
import { Genre } from '@/types';
import { Tag, Plus, Trash2, Edit2, Check, X } from 'lucide-react';

export default function AdminGenresPage() {
  const { success, error } = useToast();

  const [genres, setGenres] = useState<Genre[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchGenres = async () => {
    const list = await dataService.getGenres();
    setGenres(list);
  };

  useEffect(() => {
    fetchGenres();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      error('Tên thể loại không được để trống');
      return;
    }

    setIsSubmitting(true);
    try {
      await dataService.createGenre(name.trim(), description.trim());
      setName('');
      setDescription('');
      success('Đã thêm thể loại mới thành công!');
      fetchGenres();
    } catch {
      error('Có lỗi xảy ra khi tạo thể loại');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, genreName: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa thể loại "${genreName}"?`)) return;

    try {
      await dataService.deleteGenre(id);
      setGenres(prev => prev.filter(g => g.id !== id));
      success('Đã xóa thể loại');
    } catch {
      error('Không thể xóa thể loại');
    }
  };

  return (
    <>
      <AdminHeader title="Quản Lý Thể Loại & Tác Giả" />

      <main className="p-6 space-y-6 max-w-5xl w-full">
        {/* Form add new genre */}
        <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
            <Plus className="w-4 h-4 text-sky-400" />
            Thêm Thể Loại Truyện Mới
          </h3>

          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Tên Thể Loại *
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ví dụ: Đồng Nhân, Mạt Thế..."
                required
                className="w-full p-2.5 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Mô Tả Ý Nghĩa Thể Loại
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Mô tả ngắn gọn về đặc trưng thể loại..."
                  className="flex-1 p-2.5 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-sky-500"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-xs font-bold shrink-0 shadow-md shadow-sky-500/20 disabled:opacity-50"
                >
                  {isSubmitting ? 'Đang thêm...' : 'Thêm Thể Loại'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Genres Table */}
        <div className="bg-[#111726] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#0c101a] border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
              <tr>
                <th className="p-4">Tên Thể Loại</th>
                <th className="p-4">Đường Dẫn (Slug)</th>
                <th className="p-4">Mô Tả</th>
                <th className="p-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {genres.map(g => (
                <tr key={g.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 font-bold text-white flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-sky-400" />
                    {g.name}
                  </td>
                  <td className="p-4 font-mono text-slate-400 text-[11px]">
                    /the-loai/{g.slug}
                  </td>
                  <td className="p-4 text-slate-300 max-w-sm truncate">
                    {g.description || 'Chưa có mô tả'}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDelete(g.id, g.name)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                      title="Xóa thể loại"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}

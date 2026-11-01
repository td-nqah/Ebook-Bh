'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminHeader from '@/components/admin/AdminHeader';
import { useToast } from '@/components/ui/Toast';
import { dataService } from '@/lib/data-service';
import { Comment } from '@/types';
import { MessageSquare, Trash2, Shield, Search, ExternalLink } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

export default function AdminCommentsPage() {
  const { success, error } = useToast();

  const [comments, setComments] = useState<Comment[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchComments = async () => {
    setIsLoading(true);
    try {
      const list = await dataService.getAllComments();
      setComments(list);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa bình luận này vì vi phạm quy chuẩn cộng đồng?')) return;

    try {
      await dataService.deleteComment(id, '', true);
      setComments(prev => prev.filter(c => c.id !== id));
      success('Đã xóa bình luận vi phạm!');
    } catch {
      error('Không thể xóa bình luận');
    }
  };

  const filteredComments = comments.filter(c => 
    c.content.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.story_title && c.story_title.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <>
      <AdminHeader title="Quản Lý Bình Luận & Tương Tác" />

      <main className="p-6 space-y-6 max-w-6xl w-full">
        {/* Search */}
        <div className="flex items-center justify-between bg-[#111726] border border-slate-800 p-4 rounded-2xl">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Tìm theo nội dung, tên người dùng, truyện..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-[#0c101a] border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <span className="text-xs text-slate-400 hidden sm:block">
            Tổng cộng: <strong className="text-sky-400">{comments.length}</strong> bình luận
          </span>
        </div>

        {/* Comments Table */}
        <div className="bg-[#111726] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#0c101a] border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
              <tr>
                <th className="p-4">Người Bình Luận</th>
                <th className="p-4">Truyện / Chapter</th>
                <th className="p-4">Nội Dung Bình Luận</th>
                <th className="p-4">Thời Gian</th>
                <th className="p-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredComments.length > 0 ? (
                filteredComments.map(c => (
                  <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={c.user.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                          alt={c.user.full_name}
                          className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-700"
                        />
                        <div>
                          <p className="font-bold text-white flex items-center gap-1">
                            {c.user.full_name}
                            {c.user.role === 'admin' && (
                              <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1 rounded font-bold">
                                ADMIN
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      {c.story_title ? (
                        <Link
                          href={`/truyen/${c.story_slug || ''}`}
                          target="_blank"
                          className="text-sky-400 hover:underline font-semibold flex items-center gap-1"
                        >
                          <span className="truncate max-w-[160px]">{c.story_title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </Link>
                      ) : (
                        <span className="text-slate-500">Chung</span>
                      )}
                      {c.chapter_number && (
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          Chương {c.chapter_number}
                        </span>
                      )}
                    </td>
                    <td className="p-4 max-w-md">
                      <p className="text-slate-200 line-clamp-2 leading-relaxed">
                        {c.content}
                      </p>
                    </td>
                    <td className="p-4 text-slate-400 text-[11px] shrink-0">
                      {formatRelativeTime(c.created_at)}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                        title="Xóa bình luận vi phạm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-slate-500">
                    Không tìm thấy bình luận nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}

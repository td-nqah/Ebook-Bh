'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { MessageSquare, Send, Trash2, Shield, User } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { dataService } from '@/lib/data-service';
import { useToast } from '@/components/ui/Toast';
import { Comment } from '@/types';
import { formatRelativeTime, sanitizeText } from '@/lib/utils';

interface CommentSectionProps {
  storyId: string;
  chapterId?: string;
}

export default function CommentSection({ storyId, chapterId }: CommentSectionProps) {
  const { user, role } = useAuth();
  const { success, error } = useToast();

  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchComments = async () => {
    try {
      const list = await dataService.getComments(storyId, chapterId);
      setComments(list);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [storyId, chapterId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      error('Vui lòng đăng nhập để bình luận');
      return;
    }

    const clean = sanitizeText(content.trim());
    if (!clean) {
      error('Vui lòng nhập nội dung bình luận');
      return;
    }

    if (clean.length < 3) {
      error('Bình luận quá ngắn (tối thiểu 3 ký tự)');
      return;
    }

    setIsSubmitting(true);
    try {
      const newComment = await dataService.addComment({
        userId: user.id,
        storyId,
        chapterId: chapterId || null,
        content: clean,
        userProfile: {
          full_name: user.full_name,
          avatar_url: user.avatar_url,
          role: user.role,
        },
      });

      setComments(prev => [newComment, ...prev]);
      setContent('');
      success('Đã gửi bình luận thành công!');
    } catch {
      error('Không thể gửi bình luận lúc này');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa bình luận này?')) return;

    try {
      await dataService.deleteComment(commentId, user?.id || '', role === 'admin');
      setComments(prev => prev.filter(c => c.id !== commentId));
      success('Đã xóa bình luận');
    } catch {
      error('Không thể xóa bình luận');
    }
  };

  return (
    <div className="bg-[#141b2c] border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
        <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-sky-400" />
          Bình Luận ({comments.length})
        </h3>
      </div>

      {/* Comment Input */}
      {user ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-3">
            <img
              src={user.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={user.full_name}
              className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-700"
            />
            <div className="flex-1">
              <textarea
                rows={3}
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Chia sẻ cảm nghĩ của bạn về truyện/chương này... (Tôn trọng cộng đồng, không dùng từ ngữ xúc phạm)"
                maxLength={500}
                className="w-full p-3 text-xs sm:text-sm bg-[#0d131f] border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all resize-none"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-[11px] text-slate-400">
                  {content.length}/500 ký tự
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting || !content.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-sky-500 hover:bg-sky-400 rounded-xl shadow-md shadow-sky-500/20 disabled:opacity-50 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmitting ? 'Đang gửi...' : 'Gửi bình luận'}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-[#0d131f] border border-slate-800/80 rounded-xl p-5 text-center mb-8">
          <User className="w-8 h-8 text-slate-500 mx-auto mb-2" />
          <p className="text-xs font-medium text-slate-300 mb-3">
            Vui lòng đăng nhập để tham gia thảo luận và đánh giá cùng cộng đồng
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/auth/login"
              className="px-4 py-1.5 text-xs font-bold bg-sky-500 hover:bg-sky-400 text-white rounded-lg shadow transition-colors"
            >
              Đăng nhập ngay
            </Link>
            <Link
              href="/auth/register"
              className="px-4 py-1.5 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
            >
              Đăng ký tài khoản
            </Link>
          </div>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-6 text-xs text-slate-500">Đang tải bình luận...</div>
        ) : comments.length > 0 ? (
          comments.map(c => {
            const canDelete = role === 'admin' || (user && user.id === c.user_id);
            return (
              <div
                key={c.id}
                className="flex gap-3 p-3.5 rounded-xl bg-[#0f141f]/70 border border-slate-800/60"
              >
                <img
                  src={c.user.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                  alt={c.user.full_name}
                  className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-700/80"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-200">
                        {c.user.full_name}
                      </span>
                      {c.user.role === 'admin' ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          <Shield className="w-2.5 h-2.5" />
                          ADMIN
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                          Độc giả
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(c.created_at)}
                      </span>
                      {canDelete && (
                        <button
                          onClick={() => handleDelete(c.id)}
                          title="Xóa bình luận"
                          className="text-slate-400 hover:text-rose-400 p-1 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {c.chapter_number && (
                    <span className="inline-block text-[10px] font-semibold text-sky-400 bg-sky-950/60 border border-sky-800/40 px-2 py-0.5 rounded-md mt-1">
                      Chương {c.chapter_number}
                    </span>
                  )}

                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed whitespace-pre-line">
                    {c.content}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-8 text-slate-400 text-xs">
            Chưa có bình luận nào. Hãy là người đầu tiên bình luận về truyện này!
          </div>
        )}
      </div>
    </div>
  );
}

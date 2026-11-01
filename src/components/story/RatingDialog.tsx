'use client';

import React, { useState, useEffect } from 'react';
import { Star, X } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { dataService } from '@/lib/data-service';
import { useToast } from '@/components/ui/Toast';
import { Story } from '@/types';

interface RatingDialogProps {
  story: Story;
  isOpen: boolean;
  onClose: () => void;
  onRatingUpdated: (updatedStory: Story) => void;
}

export default function RatingDialog({
  story,
  isOpen,
  onClose,
  onRatingUpdated,
}: RatingDialogProps) {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [score, setScore] = useState<number>(5);
  const [hoverScore, setHoverScore] = useState<number>(0);
  const [review, setReview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  useEffect(() => {
    if (user && isOpen) {
      dataService.getUserRating(user.id, story.id).then(r => {
        if (r) {
          setScore(r.score);
          setReview(r.review || '');
          setHasVoted(true);
        }
      });
    }
  }, [user, story.id, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      error('Vui lòng đăng nhập để đánh giá truyện');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await dataService.addOrUpdateRating({
        userId: user.id,
        storyId: story.id,
        score,
        review,
        userName: user.full_name,
      });

      success(hasVoted ? 'Đã cập nhật đánh giá!' : 'Cảm ơn bạn đã đánh giá truyện!');
      onRatingUpdated(res.story);
      onClose();
    } catch {
      error('Có lỗi xảy ra khi lưu đánh giá');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#141b2c] border border-slate-700 w-full max-w-md rounded-2xl p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-bold text-white mb-1">Đánh giá truyện</h3>
        <p className="text-xs text-sky-400 font-medium mb-4 truncate">{story.title}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col items-center justify-center py-4 bg-[#0d131f] rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              {[1, 2, 3, 4, 5].map(star => {
                const current = hoverScore || score;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setScore(star)}
                    onMouseEnter={() => setHoverScore(star)}
                    onMouseLeave={() => setHoverScore(0)}
                    className="p-1 transition-transform hover:scale-125 focus:outline-none"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= current
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-600'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-bold text-amber-400">
              {score === 5 && 'Tuyệt phẩm! Không thể bỏ qua'}
              {score === 4 && 'Rất hay, đáng đọc'}
              {score === 3 && 'Bình thường, đọc tạm ổn'}
              {score === 2 && 'Hơi chán, nội dung dễ đoán'}
              {score === 1 && 'Dở tệ, không nên đọc'}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Cảm nghĩ / Nhận xét ngắn (không bắt buộc)
            </label>
            <textarea
              rows={3}
              value={review}
              onChange={e => setReview(e.target.value)}
              placeholder="Chia sẻ nhận định của bạn về nội dung, nhân vật..."
              className="w-full p-3 text-xs bg-[#0d131f] border border-slate-700 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold text-white bg-sky-500 hover:bg-sky-400 rounded-xl shadow-lg shadow-sky-500/20 disabled:opacity-50"
            >
              {isSubmitting ? 'Đang gửi...' : hasVoted ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import React from 'react';
import Link from 'next/link';
import { Eye, Star, Clock, Zap } from 'lucide-react';
import { Story } from '@/types';
import { formatRelativeTime, formatViews } from '@/lib/utils';

interface StoryCardProps {
  story: Story;
}

export default function StoryCard({ story }: StoryCardProps) {
  return (
    <div className="group flex flex-col bg-[#141b2b] border border-slate-800/90 hover:border-sky-500/50 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-sky-950/30">
      
      {/* Cover Image Wrapper */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-900">
        <Link href={`/truyen/${story.slug}`} className="block w-full h-full">
          <img
            src={story.cover_image}
            alt={story.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </Link>

        {/* Gradient Overlay for bottom text visibility */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#141b2b] via-[#141b2b]/60 to-transparent pointer-events-none" />

        {/* Exclusive Badge */}
        {story.is_exclusive && (
          <div className="absolute top-2 left-2 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-[10px] font-black text-white shadow-lg shadow-orange-500/30 uppercase tracking-wider">
            <Zap className="w-2.5 h-2.5 fill-white" />
            Độc Quyền
          </div>
        )}

        {/* Status Badge */}
        {story.status === 'completed' && (
          <div className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded-full bg-emerald-600/90 backdrop-blur-sm text-[10px] font-bold text-white shadow">
            Hoàn Thành
          </div>
        )}

        {/* Bottom stats inside image overlay */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] font-medium text-slate-200 pointer-events-none">
          <span className="flex items-center gap-1 bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded text-amber-400">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {story.rating_avg.toFixed(1)}
          </span>
          <span className="flex items-center gap-1 bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded text-slate-300">
            <Eye className="w-3 h-3 text-sky-400" />
            {formatViews(story.views)}
          </span>
        </div>
      </div>

      {/* Story Info */}
      <div className="p-3 flex-1 flex flex-col justify-between">
        <div>
          <Link href={`/truyen/${story.slug}`}>
            <h3 
              className="font-bold text-sm text-slate-100 group-hover:text-sky-400 transition-colors line-clamp-2 leading-snug"
              title={story.title}
            >
              {story.title}
            </h3>
          </Link>
          <p className="text-[11px] text-slate-400 mt-1 truncate">
            {story.author}
          </p>
        </div>

        {/* 3 Latest Chapters */}
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-col gap-1">
          {story.latest_chapters && story.latest_chapters.length > 0 ? (
            story.latest_chapters.slice(0, 3).map((ch) => (
              <div 
                key={ch.id} 
                className="flex items-center justify-between text-[11px] gap-2 py-0.5 hover:bg-slate-800/50 rounded px-1 transition-colors"
              >
                <Link
                  href={`/truyen/${story.slug}/chuong-${ch.chapter_number}`}
                  className="text-slate-300 hover:text-sky-400 truncate flex-1 font-medium"
                >
                  Chương {ch.chapter_number}
                </Link>
                <span className="text-[10px] text-slate-400 shrink-0 flex items-center gap-0.5">
                  <Clock className="w-2.5 h-2.5" />
                  {formatRelativeTime(ch.created_at)}
                </span>
              </div>
            ))
          ) : (
            <div className="text-[11px] text-slate-400 italic py-1">Chưa cập nhật chương</div>
          )}
        </div>

      </div>
    </div>
  );
}

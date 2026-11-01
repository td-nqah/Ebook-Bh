import React from 'react';
import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-slate-800/80', className)}
      {...props}
    />
  );
}

export function StoryCardSkeleton() {
  return (
    <div className="bg-[#171f30] rounded-xl border border-slate-800/80 p-2.5 flex flex-col gap-2">
      <Skeleton className="w-full aspect-[2/3] rounded-lg" />
      <Skeleton className="h-4 w-3/4 rounded" />
      <Skeleton className="h-3 w-1/2 rounded" />
      <div className="pt-2 border-t border-slate-800 flex flex-col gap-1.5">
        <Skeleton className="h-2.5 w-full rounded" />
        <Skeleton className="h-2.5 w-5/6 rounded" />
        <Skeleton className="h-2.5 w-4/6 rounded" />
      </div>
    </div>
  );
}

import React from 'react';
import { cn } from '@/utils/cn';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse bg-slate-800/80 rounded-xl', className)} />
);

export const MediaCardSkeleton: React.FC = () => {
  return (
    <div className="glass-card rounded-2xl overflow-hidden p-3 space-y-3">
      {/* Thumbnail Aspect Ratio */}
      <Skeleton className="w-full aspect-video rounded-xl" />
      {/* Creator row */}
      <div className="flex items-center gap-3 pt-1">
        <Skeleton className="w-9 h-9 rounded-full shrink-0" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="w-3/4 h-4 rounded" />
          <Skeleton className="w-1/2 h-3 rounded" />
        </div>
      </div>
      {/* Footer stats */}
      <div className="flex items-center justify-between pt-1">
        <Skeleton className="w-16 h-3 rounded" />
        <Skeleton className="w-20 h-3 rounded" />
      </div>
    </div>
  );
};

export const MediaGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <MediaCardSkeleton key={i} />
      ))}
    </div>
  );
};

export const MediaDetailSkeleton: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
      {/* Video/Image Player area */}
      <Skeleton className="w-full aspect-video rounded-2xl" />

      {/* Info row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="w-3/4 h-8 rounded-lg" />
          <div className="flex items-center gap-4">
            <Skeleton className="w-12 h-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="w-32 h-4 rounded" />
              <Skeleton className="w-20 h-3 rounded" />
            </div>
          </div>
          <Skeleton className="w-full h-24 rounded-xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="w-full h-48 rounded-xl" />
          <Skeleton className="w-full h-48 rounded-xl" />
        </div>
      </div>
    </div>
  );
};

export const ProfileSkeleton: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-pulse">
      <Skeleton className="w-full h-64 rounded-3xl" />
      <div className="flex items-end gap-6 -mt-16 px-8">
        <Skeleton className="w-32 h-32 rounded-full border-4 border-slate-950" />
        <div className="space-y-3 pb-2 flex-1">
          <Skeleton className="w-48 h-6 rounded" />
          <Skeleton className="w-32 h-4 rounded" />
        </div>
      </div>
      <Skeleton className="w-full h-12 rounded-xl" />
      <MediaGridSkeleton count={3} />
    </div>
  );
};

import React from 'react';
import { MediaItem } from '@/types';
import { MediaCard } from './MediaCard';
import { MediaGridSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { cn } from '@/utils/cn';

export interface MediaGridProps {
  media: MediaItem[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  onDeleteMedia?: (id: string) => void;
  skeletonCount?: number;
  className?: string;
}

export const MediaGrid: React.FC<MediaGridProps> = ({
  media,
  isLoading = false,
  emptyTitle = 'No media found',
  emptyDescription = 'There are no media items matching your criteria. Try adjusting your filters or search.',
  emptyActionLabel,
  onEmptyAction,
  onDeleteMedia,
  skeletonCount = 6,
  className,
}) => {
  if (isLoading) {
    return <MediaGridSkeleton count={skeletonCount} />;
  }

  if (media.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return (
    <div
      className={cn(
        'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6',
        className
      )}
    >
      {media.map((item) => (
        <MediaCard
          key={item.id}
          media={item}
          onDelete={onDeleteMedia}
        />
      ))}
    </div>
  );
};

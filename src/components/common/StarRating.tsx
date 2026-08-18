import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';
import { ratingService } from '@/services/api/ratingService';
import { RatingStats } from '@/types';
import { cn } from '@/utils/cn';

export interface StarRatingProps {
  videoId: string;
  ratings: RatingStats;
  onRatingSubmitted?: (updatedRatings: RatingStats) => void;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  className?: string;
}

export const StarRating: React.FC<StarRatingProps> = ({
  videoId,
  ratings,
  onRatingSubmitted,
  size = 'md',
  interactive = true,
  className,
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentRatings, setCurrentRatings] = useState<RatingStats>(ratings);

  const { isAuthenticated } = useAuthStore();
  const { warning, success, error } = useToastStore();

  const handleRate = async (stars: number) => {
    if (!interactive) return;

    if (!isAuthenticated) {
      warning('Please sign in to rate this video.', 'Authentication Required');
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await ratingService.rateVideo({ videoId, stars });
      setCurrentRatings(updated);
      success(`You rated this video ${stars} out of 5 stars!`, 'Rating Saved');
      if (onRatingSubmitted) {
        onRatingSubmitted(updated);
      }
    } catch {
      error('Failed to submit rating. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const starSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const activeStarValue = hoverRating ?? currentRatings.userRating ?? Math.round(currentRatings.average);

  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = star <= activeStarValue;
          return (
            <button
              key={star}
              type="button"
              disabled={!interactive || isSubmitting}
              onMouseEnter={() => interactive && setHoverRating(star)}
              onMouseLeave={() => interactive && setHoverRating(null)}
              onClick={() => handleRate(star)}
              className={cn(
                'p-0.5 transition-transform',
                interactive && 'hover:scale-125 cursor-pointer disabled:cursor-not-allowed',
                !interactive && 'cursor-default'
              )}
              aria-label={`Rate ${star} stars`}
            >
              <Star
                className={cn(
                  starSizes[size],
                  'transition-colors',
                  isFilled
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-600 hover:text-amber-300'
                )}
              />
            </button>
          );
        })}
      </div>

      {/* Average & Count Label */}
      <div className="flex items-baseline gap-1 text-xs">
        <span className="font-bold text-amber-400 font-mono">
          {currentRatings.average > 0 ? currentRatings.average.toFixed(1) : '—'}
        </span>
        {currentRatings.count > 0 && (
          <span className="text-slate-400 text-[11px]">
            ({currentRatings.count})
          </span>
        )}
      </div>

      {currentRatings.userRating && (
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
          Your rating: {currentRatings.userRating}★
        </span>
      )}
    </div>
  );
};

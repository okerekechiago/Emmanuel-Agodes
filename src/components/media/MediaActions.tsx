import React, { useState } from 'react';
import { Heart, Bookmark, Share2, Flag } from 'lucide-react';
import { MediaItem } from '@/types';
import { mediaApi } from '@/services/api/mediaApi';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';
import { Button } from '@/components/common/Button';
import { ShareModal } from './ShareModal';
import { ReportModal } from './ReportModal';
import { formatNumber } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export interface MediaActionsProps {
  media: MediaItem;
  className?: string;
  onLikeChange?: (isLiked: boolean, count: number) => void;
}

export const MediaActions: React.FC<MediaActionsProps> = ({
  media,
  className,
  onLikeChange,
}) => {
  const [isLiked, setIsLiked] = useState(media.isLiked ?? false);
  const [likesCount, setLikesCount] = useState(media.likesCount);
  const [isSaved, setIsSaved] = useState(media.isSaved ?? false);
  const [isLiking, setIsLiking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [showShareModal, setShowShareModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  const { isAuthenticated } = useAuthStore();
  const { warning, success } = useToastStore();

  const handleToggleLike = async () => {
    if (!isAuthenticated) {
      warning('Please sign in to like creations.');
      return;
    }

    const nextLiked = !isLiked;
    const nextCount = nextLiked ? likesCount + 1 : Math.max(0, likesCount - 1);

    setIsLiked(nextLiked);
    setLikesCount(nextCount);
    setIsLiking(true);

    try {
      const res = await mediaApi.toggleLikeMedia(media.id);
      setIsLiked(res.isLiked);
      setLikesCount(res.likesCount);
      if (onLikeChange) onLikeChange(res.isLiked, res.likesCount);
    } catch {
      setIsLiked(!nextLiked);
      setLikesCount(likesCount);
    } finally {
      setIsLiking(false);
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      warning('Please sign in to save creations.');
      return;
    }

    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    setIsSaving(true);

    try {
      const res = await mediaApi.toggleSaveMedia(media.id);
      setIsSaved(res.isSaved);
      if (res.isSaved) {
        success('Saved to your collection.');
      } else {
        success('Removed from your collection.');
      }
    } catch {
      setIsSaved(!nextSaved);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className={cn('flex items-center gap-2 sm:gap-3 flex-wrap', className)}>
        {/* Like Button */}
        <Button
          variant={isLiked ? 'primary' : 'secondary'}
          size="md"
          onClick={handleToggleLike}
          disabled={isLiking}
          leftIcon={
            <Heart
              className={cn(
                'w-4 h-4 transition-transform active:scale-125',
                isLiked ? 'fill-white text-white' : 'text-slate-400'
              )}
            />
          }
          className={cn(
            isLiked && 'bg-rose-600 hover:bg-rose-500 border-rose-500/50 shadow-rose-600/30'
          )}
        >
          <span>{formatNumber(likesCount)}</span>
        </Button>

        {/* Save Button */}
        <Button
          variant={isSaved ? 'primary' : 'secondary'}
          size="md"
          onClick={handleToggleSave}
          disabled={isSaving}
          leftIcon={
            <Bookmark
              className={cn(
                'w-4 h-4',
                isSaved ? 'fill-white text-white' : 'text-slate-400'
              )}
            />
          }
          className={cn(isSaved && 'bg-indigo-600 border-indigo-500/40')}
        >
          <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
        </Button>

        {/* Share Button */}
        <Button
          variant="secondary"
          size="md"
          onClick={() => setShowShareModal(true)}
          leftIcon={<Share2 className="w-4 h-4 text-slate-400" />}
        >
          <span className="hidden sm:inline">Share</span>
        </Button>

        {/* Report Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowReportModal(true)}
          title="Report inappropriate content"
          aria-label="Report content"
        >
          <Flag className="w-4 h-4 text-slate-400 hover:text-rose-400" />
        </Button>
      </div>

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        media={media}
      />

      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        mediaId={media.id}
        mediaTitle={media.title}
      />
    </>
  );
};

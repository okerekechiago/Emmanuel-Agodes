import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Play, Eye, Heart, MessageCircle, Star, MoreVertical, Trash2 } from 'lucide-react';
import { VideoItem } from '@/types';
import { UserAvatar } from '@/features/users/components/UserAvatar';
import { Badge } from '@/components/common/Badge';
import { formatNumber, formatDuration, formatRelativeTime } from '@/utils/formatters';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/utils/cn';

export interface MediaCardProps {
  media: VideoItem;
  onDelete?: (id: string) => void;
  className?: string;
}

export const MediaCard: React.FC<MediaCardProps> = ({ media, onDelete, className }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  const { user, isCreator } = useAuthStore();
  const isOwner = isCreator && user?.id === media.creatorId;

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (media.type === 'video' && videoPreviewRef.current) {
      videoPreviewRef.current.currentTime = 0;
      videoPreviewRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setShowMenu(false);
    if (media.type === 'video' && videoPreviewRef.current) {
      videoPreviewRef.current.pause();
    }
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'group relative flex flex-col glass-card rounded-2xl overflow-hidden transition-all duration-300',
        'hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/15',
        className
      )}
    >
      {/* Media Thumbnail / Preview Area */}
      <Link
        to={`/media/${media.id}`}
        className="relative block w-full aspect-video overflow-hidden bg-slate-900"
      >
        <img
          src={media.thumbnailUrl}
          alt={media.title}
          loading="lazy"
          className={cn(
            'w-full h-full object-cover transition-transform duration-500',
            isHovered ? 'scale-105' : 'scale-100',
            isHovered && media.previewVideoUrl ? 'opacity-0' : 'opacity-100'
          )}
        />

        {/* Video Preview on Hover */}
        {media.previewVideoUrl && (
          <video
            ref={videoPreviewRef}
            src={media.previewVideoUrl}
            muted
            loop
            playsInline
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-opacity duration-300 pointer-events-none',
              isHovered ? 'opacity-100' : 'opacity-0'
            )}
          />
        )}

        {/* Badges: Genre & Age Rating */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
          <Badge variant="primary" size="sm" className="backdrop-blur-md shadow-md font-bold">
            {media.genre}
          </Badge>
          <Badge variant="glass" size="sm" className="backdrop-blur-md font-mono text-[10px]">
            {media.ageRating}
          </Badge>
        </div>

        {/* Duration & Star Rating Badge */}
        <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between z-10 pointer-events-none">
          {media.ratings && media.ratings.average > 0 ? (
            <div className="bg-slate-950/85 backdrop-blur-md text-amber-300 text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-lg border border-amber-500/30">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>{media.ratings.average.toFixed(1)}</span>
            </div>
          ) : <div />}

          {media.durationSeconds && (
            <div className="bg-slate-950/85 backdrop-blur-md text-white text-[11px] font-mono px-2 py-0.5 rounded-md flex items-center gap-1 shadow-lg border border-white/10">
              <Play className="w-2.5 h-2.5 fill-current" />
              <span>{formatDuration(media.durationSeconds)}</span>
            </div>
          )}
        </div>
      </Link>

      {/* Card Info Section */}
      <div className="p-4 flex flex-col flex-1 gap-2.5 text-left">
        <div className="flex items-start gap-3">
          <Link
            to={`/profile/${media.creator.username}`}
            className="shrink-0 transition-transform hover:scale-105 mt-0.5"
            title={media.creator.displayName}
          >
            <UserAvatar
              src={media.creator.avatarUrl}
              name={media.creator.displayName}
              size="sm"
              isVerified={media.creator.isVerified}
            />
          </Link>

          <div className="flex-1 min-w-0">
            <Link to={`/media/${media.id}`} className="block group-hover:text-indigo-400 transition-colors">
              <h3 className="text-sm font-bold text-slate-100 line-clamp-1 leading-snug">
                {media.title}
              </h3>
            </Link>
            
            {/* Publisher & Producer Info */}
            <div className="text-[11px] text-slate-400 truncate mt-0.5">
              <span>{media.producer}</span>
              <span className="text-slate-600 mx-1">•</span>
              <span className="text-slate-400 font-medium">{media.publisher}</span>
            </div>
          </div>

          {/* Owner options menu */}
          {isOwner && onDelete && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Video options"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-7 w-32 glass-dropdown rounded-xl p-1 z-30 shadow-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      onDelete(media.id);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Video</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Meta Row */}
        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/60 mt-auto font-medium">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1" title={`${media.viewsCount} views`}>
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              <span>{formatNumber(media.viewsCount)}</span>
            </span>

            <span className="flex items-center gap-1" title={`${media.likesCount} likes`}>
              <Heart className={cn('w-3.5 h-3.5', media.isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-500')} />
              <span>{formatNumber(media.likesCount)}</span>
            </span>

            <span className="flex items-center gap-1" title={`${media.commentsCount} comments`}>
              <MessageCircle className="w-3.5 h-3.5 text-slate-500" />
              <span>{formatNumber(media.commentsCount)}</span>
            </span>
          </div>

          <span className="text-[11px] text-slate-500">{formatRelativeTime(media.uploadDate || media.createdAt)}</span>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Film, Shield, Clapperboard, Building2, Sparkles } from 'lucide-react';
import { videoService } from '@/services/api/videoService';
import { VideoPlayer } from '@/components/media/VideoPlayer';
import { MediaActions } from '@/components/media/MediaActions';
import { StarRating } from '@/components/common/StarRating';
import { CommentSection } from '@/features/comments/components/CommentSection';
import { UserAvatar } from '@/features/users/components/UserAvatar';
import { FollowButton } from '@/features/users/components/FollowButton';
import { MediaCard } from '@/components/media/MediaCard';
import { Badge } from '@/components/common/Badge';
import { MediaDetailSkeleton } from '@/components/common/LoadingSkeleton';
import { ErrorState } from '@/components/common/ErrorState';
import { formatNumber, formatDate, formatBytes } from '@/utils/formatters';

export const MediaDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();

  // Fetch Video details
  const videoQuery = useQuery({
    queryKey: ['video-detail', id],
    queryFn: () => videoService.getVideoById(id),
    enabled: !!id,
  });

  const media = videoQuery.data;

  // Increment view count on mount
  useEffect(() => {
    if (id) {
      videoService.incrementViews(id);
    }
  }, [id]);

  // Related media recommendations (by genre)
  const relatedQuery = useQuery({
    queryKey: ['related-videos', media?.genre, id],
    queryFn: () =>
      videoService.getVideos({
        genre: media?.genre,
        limit: 3,
      }),
    enabled: !!media?.genre,
  });

  const relatedItems = (relatedQuery.data?.items || []).filter((item) => item.id !== id);

  if (videoQuery.isLoading) {
    return <MediaDetailSkeleton />;
  }

  if (videoQuery.isError || !media) {
    return (
      <ErrorState
        title="Video not found"
        message="This video may have been removed or is unavailable."
        onRetry={videoQuery.refetch}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 text-left">
      {/* Video Player */}
      <div className="w-full rounded-3xl overflow-hidden shadow-2xl bg-black border border-slate-800">
        <VideoPlayer
          src={media.videoUrl}
          poster={media.thumbnailUrl}
          title={media.title}
          autoPlay={false}
        />
      </div>

      {/* Main Content: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Video Header, Interactive Ratings, Creator, Comments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header row */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="primary" size="md" className="font-bold">
                <Film className="w-3.5 h-3.5 mr-1" />
                {media.genre}
              </Badge>
              <Badge variant="glass" size="md" className="font-mono">
                <Shield className="w-3.5 h-3.5 mr-1 text-indigo-400" />
                Rated {media.ageRating}
              </Badge>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-100 font-display leading-tight">
              {media.title}
            </h1>

            {/* Ratings & Social Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl glass-card border border-slate-800">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Consumer Rating (1-5 Stars)
                </span>
                <StarRating
                  videoId={media.id}
                  ratings={media.ratings}
                  size="lg"
                  onRatingSubmitted={() => videoQuery.refetch()}
                />
              </div>

              {/* Social Action Buttons */}
              <MediaActions media={media} />
            </div>
          </div>

          {/* Creator Profile Bar */}
          <div className="flex items-center justify-between p-4 sm:p-5 rounded-2xl glass-card border border-slate-800">
            <Link
              to={`/profile/${media.creator.username}`}
              className="flex items-center gap-3.5 group"
            >
              <UserAvatar
                src={media.creator.avatarUrl}
                name={media.creator.displayName}
                size="lg"
                isVerified={media.creator.isVerified}
              />
              <div>
                <h3 className="text-base font-bold text-slate-100 group-hover:text-indigo-400 transition-colors">
                  {media.creator.displayName}
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  {media.creator.handle} • <span className="text-purple-400 font-bold uppercase text-[10px]">Creator</span>
                </p>
              </div>
            </Link>

            <FollowButton userId={media.creator.id} size="sm" />
          </div>

          {/* Description & Production Synopsis */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Synopsis & Production Notes
            </h3>
            <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
              {media.description || 'No production description provided.'}
            </p>

            {/* Tags */}
            {media.tags && media.tags.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap pt-2">
                {media.tags.map((tag) => (
                  <Link key={tag} to={`/explore?q=${encodeURIComponent(tag)}`}>
                    <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-slate-800 text-indigo-300 hover:bg-slate-700 hover:text-white transition-colors">
                      #{tag}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Comment Section */}
          <CommentSection mediaId={media.id} />
        </div>

        {/* Right Column: Complete Metadata Card & Related Videos */}
        <div className="space-y-6">
          {/* Metadata Card */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Production Metadata
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Publisher</span>
                </span>
                <span className="font-semibold text-slate-100">{media.publisher}</span>
              </div>

              <div className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Clapperboard className="w-3.5 h-3.5 text-purple-400" />
                  <span>Producer</span>
                </span>
                <span className="font-semibold text-slate-100">{media.producer}</span>
              </div>

              <div className="flex items-center justify-between text-slate-400">
                <span>Genre</span>
                <span className="font-semibold text-slate-100">{media.genre}</span>
              </div>

              <div className="flex items-center justify-between text-slate-400">
                <span>Age Rating</span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-mono font-bold">
                  {media.ageRating}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-400">
                <span>Upload Date</span>
                <span className="font-mono text-slate-200">{formatDate(media.uploadDate || media.createdAt)}</span>
              </div>

              <div className="flex items-center justify-between text-slate-400">
                <span>Total Views</span>
                <span className="font-mono text-slate-200">{formatNumber(media.viewsCount)}</span>
              </div>

              <div className="flex items-center justify-between text-slate-400">
                <span>File Size</span>
                <span className="font-mono text-slate-200">{formatBytes(media.fileSizeBytes)}</span>
              </div>

              <div className="flex items-center justify-between text-slate-400">
                <span>MIME Format</span>
                <span className="font-mono uppercase text-slate-200">{media.mimeType}</span>
              </div>

              <div className="flex items-center justify-between text-slate-400">
                <span>Visibility</span>
                <span className="capitalize text-emerald-400 font-bold">{media.visibility}</span>
              </div>
            </div>
          </div>

          {/* Related Productions */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>More in {media.genre}</span>
            </h3>

            {relatedItems.length === 0 ? (
              <p className="text-xs text-slate-500">No other videos in this genre yet.</p>
            ) : (
              <div className="space-y-4">
                {relatedItems.map((item) => (
                  <MediaCard key={item.id} media={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

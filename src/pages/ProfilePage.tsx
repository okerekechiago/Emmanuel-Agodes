import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Globe,
  MapPin,
  Calendar,
  Settings,
  Upload,
  Heart,
  Bookmark,
  Sparkles,
} from 'lucide-react';
import { userApi } from '@/services/api/userApi';
import { mediaApi } from '@/services/api/mediaApi';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';
import { UserAvatar } from '@/features/users/components/UserAvatar';
import { FollowButton } from '@/features/users/components/FollowButton';
import { EditProfileModal } from '@/features/users/components/EditProfileModal';
import { MediaGrid } from '@/components/media/MediaGrid';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ProfileSkeleton } from '@/components/common/LoadingSkeleton';
import { ErrorState } from '@/components/common/ErrorState';
import { formatNumber, formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

type ProfileTab = 'uploads' | 'liked' | 'saved';

export const ProfilePage: React.FC = () => {
  const { username = '' } = useParams<{ username: string }>();
  const [activeTab, setActiveTab] = useState<ProfileTab>('uploads');
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const { user: currentUser } = useAuthStore();
  const { success, error } = useToastStore();
  const queryClient = useQueryClient();

  // Query User Profile
  const userProfileQuery = useQuery({
    queryKey: ['user-profile', username],
    queryFn: () => userApi.getUserProfile(username),
    enabled: !!username,
  });

  const profileUser = userProfileQuery.data;
  const isOwner = currentUser?.id === profileUser?.id || currentUser?.username === username;

  // Query User Media (Uploads)
  const uploadsQuery = useQuery({
    queryKey: ['user-uploads', profileUser?.id],
    queryFn: () => mediaApi.getMediaList({ creatorId: profileUser?.id }),
    enabled: !!profileUser?.id,
  });

  // Query Liked Media (Mock)
  const likedMediaQuery = useQuery({
    queryKey: ['user-liked-media', profileUser?.id],
    queryFn: async () => {
      const res = await mediaApi.getMediaList({ limit: 12 });
      return {
        ...res,
        items: res.items.filter((item) => item.isLiked),
      };
    },
    enabled: !!profileUser?.id,
  });

  // Query Saved Media (Mock)
  const savedMediaQuery = useQuery({
    queryKey: ['user-saved-media', profileUser?.id],
    queryFn: async () => {
      const res = await mediaApi.getMediaList({ limit: 12 });
      return {
        ...res,
        items: res.items.filter((item) => item.isSaved),
      };
    },
    enabled: !!profileUser?.id && isOwner,
  });

  // Delete Media Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => mediaApi.deleteMedia(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-uploads', profileUser?.id] });
      queryClient.invalidateQueries({ queryKey: ['media-list'] });
      success('Media deleted successfully.');
      setDeleteTargetId(null);
    },
    onError: (err: unknown) => {
      const msg = (err as { message?: string })?.message || 'Failed to delete media.';
      error(msg);
    },
  });

  const handleDeleteMedia = (id: string) => {
    setDeleteTargetId(id);
  };

  const confirmDelete = async () => {
    if (deleteTargetId) {
      await deleteMutation.mutateAsync(deleteTargetId);
    }
  };

  if (userProfileQuery.isLoading) {
    return <ProfileSkeleton />;
  }

  if (userProfileQuery.isError || !profileUser) {
    return (
      <ErrorState
        title="Creator Profile Not Found"
        message={`We could not locate any creator with handle "${username}".`}
        onRetry={userProfileQuery.refetch}
      />
    );
  }

  const displayedMedia =
    activeTab === 'uploads'
      ? uploadsQuery.data?.items || []
      : activeTab === 'liked'
      ? likedMediaQuery.data?.items || []
      : savedMediaQuery.data?.items || [];

  const isMediaLoading =
    activeTab === 'uploads'
      ? uploadsQuery.isLoading
      : activeTab === 'liked'
      ? likedMediaQuery.isLoading
      : savedMediaQuery.isLoading;

  return (
    <div className="max-w-6xl mx-auto space-y-8 text-left">
      {/* Banner */}
      <div className="relative w-full h-48 sm:h-64 rounded-3xl overflow-hidden bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 border border-slate-800 shadow-2xl">
        {profileUser.bannerUrl ? (
          <img
            src={profileUser.bannerUrl}
            alt="Profile banner"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-slate-900 flex items-center justify-center text-slate-700">
            <Sparkles className="w-16 h-16 opacity-30" />
          </div>
        )}
      </div>

      {/* Profile Header Info */}
      <div className="relative -mt-20 px-4 sm:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5">
            <UserAvatar
              src={profileUser.avatarUrl}
              name={profileUser.displayName}
              size="2xl"
              isVerified={profileUser.isVerified}
              className="border-4 border-slate-950 shadow-2xl"
            />
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-100 font-display">
                {profileUser.displayName}
              </h1>
              <p className="text-sm text-slate-400 font-medium">{profileUser.handle}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            {isOwner ? (
              <Button
                variant="secondary"
                size="md"
                onClick={() => setShowEditModal(true)}
                leftIcon={<Settings className="w-4 h-4" />}
              >
                Edit Profile
              </Button>
            ) : (
              <FollowButton userId={profileUser.id} isFollowing={profileUser.isFollowing} />
            )}
          </div>
        </div>

        {/* Bio and Links */}
        <div className="space-y-3 max-w-3xl">
          {profileUser.bio && (
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
              {profileUser.bio}
            </p>
          )}

          <div className="flex items-center gap-4 flex-wrap text-xs text-slate-400">
            {profileUser.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>{profileUser.location}</span>
              </span>
            )}

            {profileUser.website && (
              <a
                href={profileUser.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-indigo-400 hover:underline"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{profileUser.website.replace(/^https?:\/\//, '')}</span>
              </a>
            )}

            <span className="flex items-center gap-1 text-slate-500">
              <Calendar className="w-3.5 h-3.5" />
              <span>Joined {formatDate(profileUser.createdAt)}</span>
            </span>
          </div>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-6 sm:gap-8 pt-3 border-t border-slate-800/80">
          <div>
            <span className="text-lg font-bold text-slate-100 font-display">
              {formatNumber(profileUser.stats.followersCount)}
            </span>
            <p className="text-xs text-slate-400">Followers</p>
          </div>
          <div>
            <span className="text-lg font-bold text-slate-100 font-display">
              {formatNumber(profileUser.stats.followingCount)}
            </span>
            <p className="text-xs text-slate-400">Following</p>
          </div>
          <div>
            <span className="text-lg font-bold text-slate-100 font-display">
              {profileUser.stats.uploadsCount}
            </span>
            <p className="text-xs text-slate-400">Uploads</p>
          </div>
          <div>
            <span className="text-lg font-bold text-slate-100 font-display">
              {formatNumber(profileUser.stats.totalLikesReceived)}
            </span>
            <p className="text-xs text-slate-400">Likes Received</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="space-y-6 pt-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab('uploads')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer select-none',
              activeTab === 'uploads'
                ? 'bg-slate-800 text-indigo-400 font-bold border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <Upload className="w-4 h-4" />
            <span>Uploads ({uploadsQuery.data?.items.length || 0})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('liked')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer select-none',
              activeTab === 'liked'
                ? 'bg-slate-800 text-indigo-400 font-bold border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <Heart className="w-4 h-4" />
            <span>Liked Media ({likedMediaQuery.data?.items.length || 0})</span>
          </button>

          {isOwner && (
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={cn(
                'flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer select-none',
                activeTab === 'saved'
                  ? 'bg-slate-800 text-indigo-400 font-bold border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              <Bookmark className="w-4 h-4" />
              <span>Saved ({savedMediaQuery.data?.items.length || 0})</span>
            </button>
          )}
        </div>

        {/* Tab Media Grid */}
        <MediaGrid
          media={displayedMedia}
          isLoading={isMediaLoading}
          emptyTitle={
            activeTab === 'uploads'
              ? 'No uploads yet'
              : activeTab === 'liked'
              ? 'No liked media yet'
              : 'No saved creations yet'
          }
          emptyDescription={
            activeTab === 'uploads'
              ? isOwner
                ? 'You have not uploaded any creations yet. Publish your first video or photo!'
                : 'This creator has not uploaded any public media yet.'
              : 'Media items you like or bookmark will appear in this tab.'
          }
          emptyActionLabel={isOwner && activeTab === 'uploads' ? 'Upload Creation' : undefined}
          onEmptyAction={() => (window.location.href = '/upload')}
          onDeleteMedia={isOwner ? handleDeleteMedia : undefined}
        />
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && profileUser && (
        <EditProfileModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          user={profileUser}
          onProfileUpdated={() => {
            queryClient.invalidateQueries({ queryKey: ['user-profile', username] });
          }}
        />
      )}

      {/* Delete Media Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={confirmDelete}
        title="Delete Media Asset"
        message="Are you sure you want to permanently delete this creation? This action cannot be undone."
        confirmText="Yes, Delete"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};

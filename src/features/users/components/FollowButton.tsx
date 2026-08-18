import React, { useState } from 'react';
import { UserCheck, UserPlus } from 'lucide-react';
import { userApi } from '@/services/api/userApi';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';
import { Button } from '@/components/common/Button';
import { cn } from '@/utils/cn';

export interface FollowButtonProps {
  userId: string;
  isFollowing?: boolean;
  onFollowChange?: (isFollowing: boolean, count?: number) => void;
  className?: string;
  size?: 'sm' | 'md';
}

export const FollowButton: React.FC<FollowButtonProps> = ({
  userId,
  isFollowing: initialFollowing = false,
  onFollowChange,
  className,
  size = 'md',
}) => {
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [isLoading, setIsLoading] = useState(false);
  const { user, isAuthenticated } = useAuthStore();
  const { warning } = useToastStore();

  const isSelf = user?.id === userId;

  if (isSelf) return null;

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      warning('Please sign in to follow creators.');
      return;
    }

    // Optimistic toggle
    const nextState = !isFollowing;
    setIsFollowing(nextState);
    setIsLoading(true);

    try {
      const res = await userApi.toggleFollowUser(userId);
      setIsFollowing(res.isFollowing);
      if (onFollowChange) {
        onFollowChange(res.isFollowing, res.followersCount);
      }
    } catch {
      // Revert on error
      setIsFollowing(!nextState);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant={isFollowing ? 'secondary' : 'primary'}
      size={size}
      isLoading={isLoading}
      onClick={handleToggle}
      className={cn(
        'font-medium transition-all duration-200',
        isFollowing && 'hover:bg-rose-950/40 hover:border-rose-800 hover:text-rose-400 group',
        className
      )}
      leftIcon={
        isFollowing ? (
          <UserCheck className="w-4 h-4 text-emerald-400 group-hover:hidden" />
        ) : (
          <UserPlus className="w-4 h-4" />
        )
      }
    >
      <span className={isFollowing ? 'group-hover:hidden' : ''}>
        {isFollowing ? 'Following' : 'Follow'}
      </span>
      {isFollowing && <span className="hidden group-hover:inline">Unfollow</span>}
    </Button>
  );
};

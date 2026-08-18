import React from 'react';
import { Link } from 'react-router-dom';
import { User } from '@/types';
import { UserAvatar } from './UserAvatar';
import { FollowButton } from './FollowButton';
import { formatNumber } from '@/utils/formatters';

export const UserCard: React.FC<{ user: User }> = ({ user }) => {
  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col items-center text-center group">
      <Link to={`/profile/${user.username}`} className="flex flex-col items-center">
        <UserAvatar
          src={user.avatarUrl}
          name={user.displayName}
          size="lg"
          isVerified={user.isVerified}
          className="transition-transform group-hover:scale-105"
        />
        <h4 className="text-base font-bold text-slate-100 mt-3 group-hover:text-indigo-400 transition-colors">
          {user.displayName}
        </h4>
        <p className="text-xs text-slate-400">{user.handle}</p>
      </Link>

      {user.bio && (
        <p className="text-xs text-slate-300 line-clamp-2 mt-2.5 px-2">
          {user.bio}
        </p>
      )}

      <div className="flex items-center gap-4 text-xs text-slate-400 my-4">
        <div>
          <span className="font-bold text-slate-100">{formatNumber(user.stats.followersCount)}</span> followers
        </div>
        <div>
          <span className="font-bold text-slate-100">{user.stats.uploadsCount}</span> uploads
        </div>
      </div>

      <div className="w-full mt-auto">
        <FollowButton
          userId={user.id}
          isFollowing={user.isFollowing}
          className="w-full"
          size="sm"
        />
      </div>
    </div>
  );
};

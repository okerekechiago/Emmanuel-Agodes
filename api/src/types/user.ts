export type UserRole = 'creator' | 'consumer';

export interface UserSummary {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  role: UserRole;
  isVerified?: boolean;
}

export interface UserStats {
  followersCount: number;
  followingCount: number;
  uploadsCount: number;
  totalLikesReceived: number;
  totalViewsReceived: number;
  averageRatingReceived?: number;
}

export interface User extends UserSummary {
  email: string;
  bio?: string;
  website?: string;
  location?: string;
  bannerUrl?: string;
  stats: UserStats;
  createdAt: string;
  updatedAt: string;
}

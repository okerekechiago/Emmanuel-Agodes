import { UserSummary } from './user.types';
import { BaseQueryParams } from './api.types';
import { RatingStats } from './rating.types';

export type MediaType = 'video' | 'image';
export type MediaVisibility = 'public' | 'unlisted' | 'private';
export type AgeRating = 'All Ages' | 'G' | 'PG' | 'PG-13' | '12+' | '16+' | '18+' | 'R';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  publisher: string;
  producer: string;
  genre: string;
  ageRating: AgeRating;
  type: MediaType;
  videoUrl: string;
  thumbnailUrl: string;
  previewVideoUrl?: string;
  mimeType: string;
  fileSizeBytes: number;
  durationSeconds?: number;
  uploadDate: string;
  creatorId: string;
  creator: UserSummary;
  visibility: MediaVisibility;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  ratings: RatingStats;
  tags: string[];
  isLiked?: boolean;
  isSaved?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MediaItem = VideoItem;

export interface CreateVideoDTO {
  title: string;
  description: string;
  publisher: string;
  producer: string;
  genre: string;
  ageRating: AgeRating;
  tags?: string[];
  visibility?: MediaVisibility;
  type?: MediaType;
  file?: File;
  videoUrl?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  fileSizeBytes?: number;
  mimeType?: string;
}

export type CreateMediaDTO = CreateVideoDTO;

export interface UpdateVideoDTO {
  title?: string;
  description?: string;
  publisher?: string;
  producer?: string;
  genre?: string;
  ageRating?: AgeRating;
  tags?: string[];
  visibility?: MediaVisibility;
}

export type UpdateMediaDTO = UpdateVideoDTO;

export interface VideoFilterParams extends BaseQueryParams {
  genre?: string;
  ageRating?: string;
  publisher?: string;
  producer?: string;
  creatorId?: string;
  tag?: string;
  visibility?: MediaVisibility;
  sortBy?: 'latest' | 'popular' | 'rating' | 'views';
}

export type MediaFilterParams = VideoFilterParams;

export interface VideoReportDTO {
  videoId: string;
  reason: 'spam' | 'inappropriate' | 'copyright' | 'harassment' | 'other';
  details?: string;
}

export type MediaReportDTO = VideoReportDTO;

import { UserSummary } from './user.js';

export type AgeRating = 'All Ages' | 'G' | 'PG' | 'PG-13' | '12+' | '16+' | '18+' | 'R';
export type VideoVisibility = 'public' | 'unlisted' | 'private';

export interface VideoRatingsSummary {
  average: number;
  count: number;
  userRating?: number;
}

export interface VideoMetadata {
  title: string;
  publisher: string;
  producer: string;
  genre: string;
  ageRating: AgeRating;
  description: string;
  tags: string[];
  videoUrl: string;
  thumbnailUrl: string;
  durationSeconds?: number;
  fileSizeBytes?: number;
  mimeType?: string;
  visibility?: VideoVisibility;
}

export interface Video extends VideoMetadata {
  id: string;
  creatorId: string;
  creator: UserSummary;
  uploadDate: string;
  viewCount: number;
  likesCount: number;
  commentsCount: number;
  ratings: VideoRatingsSummary;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVideoDTO {
  title: string;
  publisher: string;
  producer: string;
  genre: string;
  ageRating: AgeRating;
  description?: string;
  tags?: string[];
  videoUrl: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  fileSizeBytes?: number;
  mimeType?: string;
  visibility?: VideoVisibility;
}

export interface UpdateVideoDTO {
  title?: string;
  publisher?: string;
  producer?: string;
  genre?: string;
  ageRating?: AgeRating;
  description?: string;
  tags?: string[];
  thumbnailUrl?: string;
  visibility?: VideoVisibility;
}

export interface VideoFilterParams {
  page?: number;
  pageSize?: number;
  genre?: string;
  ageRating?: string;
  publisher?: string;
  producer?: string;
  creatorId?: string;
  search?: string;
  sortBy?: 'latest' | 'popular' | 'rating' | 'views';
}

export interface PaginatedResult<T> {
  items: T[];
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

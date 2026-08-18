import {
  VideoItem,
  CreateVideoDTO,
  UpdateVideoDTO,
  VideoFilterParams,
  VideoReportDTO,
} from './media.types';
import { User, UpdateUserProfileDTO } from './user.types';
import { Comment, CreateCommentDTO } from './comment.types';
import { Rating, RatingStats, CreateRatingDTO } from './rating.types';
import { AuthResponse, LoginDTO, RegisterDTO } from './auth.types';
import { PaginationResponse, UploadProgress } from './api.types';
import { SasTokenResponse, BlobUploadOptions } from './storage.types';

export interface IVideoService {
  getVideos(params?: VideoFilterParams): Promise<PaginationResponse<VideoItem>>;
  getVideoById(id: string): Promise<VideoItem | null>;
  createVideo(
    dto: CreateVideoDTO,
    onProgress?: (progress: UploadProgress) => void,
    signal?: AbortSignal
  ): Promise<VideoItem>;
  updateVideo(id: string, dto: UpdateVideoDTO): Promise<VideoItem>;
  deleteVideo(id: string): Promise<void>;
  searchVideos(query: string, params?: VideoFilterParams): Promise<PaginationResponse<VideoItem>>;
  getLatestVideos(limit?: number): Promise<VideoItem[]>;
  toggleLike(id: string): Promise<{ isLiked: boolean; likesCount: number }>;
  toggleSave(id: string): Promise<{ isSaved: boolean }>;
  reportVideo(dto: VideoReportDTO): Promise<{ success: boolean; message: string }>;
  incrementViews(id: string): Promise<void>;
  getGenres(): Promise<string[]>;
}

export interface IUserService {
  getUserProfile(idOrUsername: string): Promise<User | null>;
  getUserVideos(userId: string): Promise<VideoItem[]>;
  getTopCreators(limit?: number): Promise<User[]>;
  updateUserProfile(userId: string, dto: UpdateUserProfileDTO): Promise<User>;
  toggleFollow(userId: string): Promise<{ isFollowing: boolean; followersCount: number }>;
}

export interface ICommentService {
  getComments(videoId: string): Promise<Comment[]>;
  createComment(dto: CreateCommentDTO): Promise<Comment>;
  deleteComment(commentId: string): Promise<void>;
}

export interface IRatingService {
  rateVideo(dto: CreateRatingDTO): Promise<RatingStats>;
  getVideoRating(videoId: string): Promise<RatingStats>;
  getUserRating(videoId: string, userId: string): Promise<Rating | null>;
}

export interface IStorageService {
  getSasToken(filename: string, contentType: string): Promise<SasTokenResponse>;
  uploadBlob(options: BlobUploadOptions): Promise<string>;
}

export interface IAuthenticationService {
  login(dto: LoginDTO): Promise<AuthResponse>;
  registerConsumer(dto: RegisterDTO): Promise<AuthResponse>;
  getCurrentUser(): Promise<User | null>;
  logout(): Promise<void>;
  forgotPassword(email: string): Promise<{ message: string }>;
}

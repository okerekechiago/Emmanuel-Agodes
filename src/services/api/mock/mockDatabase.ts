import {
  VideoItem,
  User,
  Comment,
  Notification,
  Rating,
  RatingStats,
  PaginationResponse,
  VideoFilterParams,
  CreateVideoDTO,
  UpdateVideoDTO,
  AuthResponse,
  LoginDTO,
  RegisterDTO,
  UpdateUserProfileDTO,
  CreateCommentDTO,
  CreateRatingDTO,
  VideoReportDTO,
} from '@/types';
import { storage } from '@/utils/storage';
import {
  SEED_GENRES,
  SEED_USERS,
  SEED_VIDEOS,
  SEED_RATINGS,
  SEED_COMMENTS,
  SEED_NOTIFICATIONS,
} from './seedData';

const STORAGE_KEYS = {
  USERS: 'agodes_cosmos_users',
  VIDEOS: 'agodes_cosmos_videos',
  RATINGS: 'agodes_cosmos_ratings',
  COMMENTS: 'agodes_cosmos_comments',
  NOTIFICATIONS: 'agodes_cosmos_notifications',
  CURRENT_USER_ID: 'agodes_current_user_id',
  LIKED_VIDEO_IDS: 'agodes_liked_video_ids',
  SAVED_VIDEO_IDS: 'agodes_saved_video_ids',
  FOLLOWING_USER_IDS: 'agodes_following_user_ids',
};

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

class AgodesMockDatabase {
  private users: User[] = [];
  private videos: VideoItem[] = [];
  private ratings: Rating[] = [];
  private comments: Comment[] = [];
  private notifications: Notification[] = [];
  private currentUserId: string | null = null;
  private likedVideoIds: Set<string> = new Set();
  private savedVideoIds: Set<string> = new Set();
  private followingUserIds: Set<string> = new Set();

  constructor() {
    this.init();
  }

  private init(): void {
    this.users = storage.get<User[]>(STORAGE_KEYS.USERS, SEED_USERS);
    this.videos = storage.get<VideoItem[]>(STORAGE_KEYS.VIDEOS, SEED_VIDEOS);
    this.ratings = storage.get<Rating[]>(STORAGE_KEYS.RATINGS, SEED_RATINGS);
    this.comments = storage.get<Comment[]>(STORAGE_KEYS.COMMENTS, SEED_COMMENTS);
    this.notifications = storage.get<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
    this.currentUserId = storage.get<string | null>(STORAGE_KEYS.CURRENT_USER_ID, 'user-creator-1');

    const likedArr = storage.get<string[]>(STORAGE_KEYS.LIKED_VIDEO_IDS, ['vid-1', 'vid-2']);
    this.likedVideoIds = new Set(likedArr);

    const savedArr = storage.get<string[]>(STORAGE_KEYS.SAVED_VIDEO_IDS, ['vid-1', 'vid-2']);
    this.savedVideoIds = new Set(savedArr);

    const followArr = storage.get<string[]>(STORAGE_KEYS.FOLLOWING_USER_IDS, ['user-creator-2']);
    this.followingUserIds = new Set(followArr);

    this.recalculateAllRatings();
    this.persist();
  }

  private recalculateAllRatings(): void {
    this.videos.forEach((video) => {
      const videoRatings = this.ratings.filter((r) => r.videoId === video.id);
      const count = videoRatings.length;
      const total = videoRatings.reduce((acc, r) => acc + r.stars, 0);
      const average = count > 0 ? parseFloat((total / count).toFixed(1)) : 0;

      const userRat = this.currentUserId
        ? videoRatings.find((r) => r.userId === this.currentUserId)?.stars
        : undefined;

      video.ratings = {
        average,
        count,
        userRating: userRat,
      };
    });
  }

  private persist(): void {
    storage.set(STORAGE_KEYS.USERS, this.users);
    storage.set(STORAGE_KEYS.VIDEOS, this.videos);
    storage.set(STORAGE_KEYS.RATINGS, this.ratings);
    storage.set(STORAGE_KEYS.COMMENTS, this.comments);
    storage.set(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    storage.set(STORAGE_KEYS.CURRENT_USER_ID, this.currentUserId);
    storage.set(STORAGE_KEYS.LIKED_VIDEO_IDS, Array.from(this.likedVideoIds));
    storage.set(STORAGE_KEYS.SAVED_VIDEO_IDS, Array.from(this.savedVideoIds));
    storage.set(STORAGE_KEYS.FOLLOWING_USER_IDS, Array.from(this.followingUserIds));
  }

  // --- Auth APIs ---
  public async login(dto: LoginDTO): Promise<AuthResponse> {
    await delay(200);
    const user =
      this.users.find((u) => u.email.toLowerCase() === dto.email.toLowerCase()) ||
      this.users.find((u) => u.username.toLowerCase() === dto.email.toLowerCase()) ||
      this.users[0];

    this.currentUserId = user.id;
    this.recalculateAllRatings();
    this.persist();

    return {
      user,
      tokens: {
        accessToken: `agodes_jwt_token_${user.id}_${user.role}_${Date.now()}`,
        refreshToken: `agodes_refresh_token_${user.id}`,
        expiresIn: 86400,
      },
    };
  }

  public async registerConsumer(dto: RegisterDTO): Promise<AuthResponse> {
    await delay(250);
    // Strict consumer role assignment - no public creator registration
    const newConsumer: User = {
      id: `user-consumer-${Date.now()}`,
      username: dto.username.toLowerCase(),
      displayName: dto.displayName,
      handle: `@${dto.username.toLowerCase()}`,
      email: dto.email.toLowerCase(),
      role: 'consumer', // Enforced Consumer Role
      avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80`,
      bannerUrl: `https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1600&auto=format&fit=crop&q=80`,
      bio: 'Consumer & film reviewer on AGODES.',
      stats: {
        followersCount: 0,
        followingCount: 0,
        uploadsCount: 0,
        totalLikesReceived: 0,
        totalViewsReceived: 0,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.users.push(newConsumer);
    this.currentUserId = newConsumer.id;
    this.persist();

    return {
      user: newConsumer,
      tokens: {
        accessToken: `agodes_jwt_token_${newConsumer.id}_consumer_${Date.now()}`,
        refreshToken: `agodes_refresh_token_${newConsumer.id}`,
        expiresIn: 86400,
      },
    };
  }

  public async getCurrentUser(): Promise<User | null> {
    await delay(100);
    if (!this.currentUserId) return null;
    const user = this.users.find((u) => u.id === this.currentUserId);
    return user || null;
  }

  public async logout(): Promise<void> {
    await delay(100);
    this.currentUserId = null;
    this.persist();
  }

  public async forgotPassword(email: string): Promise<{ message: string }> {
    await delay(200);
    return {
      message: `Password reset instructions have been sent to ${email}.`,
    };
  }

  // --- Video Genres ---
  public async getGenres(): Promise<string[]> {
    await delay(100);
    return SEED_GENRES;
  }

  // --- Videos REST API (GET /api/videos, GET /api/videos/{id}, etc.) ---
  public async getVideos(params: VideoFilterParams = {}): Promise<PaginationResponse<VideoItem>> {
    await delay(200);
    const {
      page = 1,
      limit = 12,
      search,
      genre,
      ageRating,
      publisher,
      producer,
      creatorId,
      sortBy = 'latest',
    } = params;

    let filtered = [...this.videos];

    if (genre && genre !== 'All') {
      filtered = filtered.filter((v) => v.genre.toLowerCase() === genre.toLowerCase());
    }

    if (ageRating) {
      filtered = filtered.filter((v) => v.ageRating === ageRating);
    }

    if (publisher) {
      filtered = filtered.filter((v) => v.publisher.toLowerCase().includes(publisher.toLowerCase()));
    }

    if (producer) {
      filtered = filtered.filter((v) => v.producer.toLowerCase().includes(producer.toLowerCase()));
    }

    if (creatorId) {
      filtered = filtered.filter((v) => v.creatorId === creatorId || v.creator.id === creatorId);
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.publisher.toLowerCase().includes(q) ||
          v.producer.toLowerCase().includes(q) ||
          v.genre.toLowerCase().includes(q) ||
          v.creator.displayName.toLowerCase().includes(q) ||
          v.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Sort order
    if (sortBy === 'rating') {
      filtered.sort((a, b) => b.ratings.average - a.ratings.average || b.ratings.count - a.ratings.count);
    } else if (sortBy === 'popular' || sortBy === 'views') {
      filtered.sort((a, b) => b.viewsCount + b.likesCount * 2 - (a.viewsCount + a.likesCount * 2));
    } else {
      // default: latest
      filtered.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
    }

    const hydrated = filtered.map((v) => {
      const userRating = this.currentUserId
        ? this.ratings.find((r) => r.videoId === v.id && r.userId === this.currentUserId)?.stars
        : undefined;

      return {
        ...v,
        ratings: {
          ...v.ratings,
          userRating,
        },
        isLiked: this.likedVideoIds.has(v.id),
        isSaved: this.savedVideoIds.has(v.id),
      };
    });

    const totalItems = hydrated.length;
    const totalPages = Math.ceil(totalItems / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginated = hydrated.slice(startIndex, startIndex + limit);

    return {
      items: paginated,
      pagination: {
        currentPage: page,
        totalPages,
        pageSize: limit,
        totalItems,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  public async getVideoById(id: string): Promise<VideoItem | null> {
    await delay(150);
    const video = this.videos.find((v) => v.id === id);
    if (!video) return null;

    const userRating = this.currentUserId
      ? this.ratings.find((r) => r.videoId === video.id && r.userId === this.currentUserId)?.stars
      : undefined;

    return {
      ...video,
      ratings: {
        ...video.ratings,
        userRating,
      },
      isLiked: this.likedVideoIds.has(video.id),
      isSaved: this.savedVideoIds.has(video.id),
    };
  }

  public async getLatestVideos(limit = 6): Promise<VideoItem[]> {
    await delay(150);
    const sorted = [...this.videos].sort(
      (a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
    );
    return sorted.slice(0, limit);
  }

  public async searchVideos(query: string, params: VideoFilterParams = {}): Promise<PaginationResponse<VideoItem>> {
    return this.getVideos({ ...params, search: query });
  }

  // --- Creator-Only Video Mutation APIs (POST /api/videos, PUT /api/videos/{id}, DELETE /api/videos/{id}) ---
  public async createVideo(dto: CreateVideoDTO): Promise<VideoItem> {
    await delay(300);
    const currentUser = await this.getCurrentUser();
    if (!currentUser) {
      const err = new Error('Authentication required');
      (err as unknown as { statusCode: number }).statusCode = 401;
      throw err;
    }

    // Strict Role Restriction Check
    if (currentUser.role !== 'creator') {
      const err = new Error('Access Forbidden: Only registered Creators are permitted to upload videos to AGODES.');
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    const newVideo: VideoItem = {
      id: `vid-${Date.now()}`,
      title: dto.title,
      description: dto.description || '',
      publisher: dto.publisher,
      producer: dto.producer,
      genre: dto.genre,
      ageRating: dto.ageRating,
      type: 'video',
      videoUrl:
        dto.videoUrl ||
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      thumbnailUrl:
        dto.thumbnailUrl ||
        'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=1200&auto=format&fit=crop&q=80',
      previewVideoUrl: dto.videoUrl,
      mimeType: dto.mimeType || 'video/mp4',
      fileSizeBytes: dto.fileSizeBytes || 24000000,
      durationSeconds: dto.durationSeconds || 180,
      uploadDate: new Date().toISOString(),
      creatorId: currentUser.id,
      creator: {
        id: currentUser.id,
        username: currentUser.username,
        displayName: currentUser.displayName,
        handle: currentUser.handle,
        avatarUrl: currentUser.avatarUrl,
        role: currentUser.role,
        isVerified: currentUser.isVerified,
      },
      visibility: dto.visibility || 'public',
      viewsCount: 1,
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      ratings: {
        average: 5.0,
        count: 1,
        userRating: 5,
      },
      tags: dto.tags || ['agodes', dto.genre.toLowerCase()],
      isLiked: false,
      isSaved: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.videos.unshift(newVideo);

    // Initial seed rating from creator
    this.ratings.push({
      id: `rat-${Date.now()}`,
      videoId: newVideo.id,
      userId: currentUser.id,
      stars: 5,
      createdAt: new Date().toISOString(),
    });

    const creatorUser = this.users.find((u) => u.id === currentUser.id);
    if (creatorUser) {
      creatorUser.stats.uploadsCount += 1;
    }

    this.persist();
    return newVideo;
  }

  public async updateVideo(id: string, dto: UpdateVideoDTO): Promise<VideoItem> {
    await delay(200);
    const currentUser = await this.getCurrentUser();
    if (!currentUser || currentUser.role !== 'creator') {
      const err = new Error('Access Forbidden: Creator role required');
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    const index = this.videos.findIndex((v) => v.id === id);
    if (index === -1) throw new Error('Video not found');

    if (this.videos[index].creatorId !== currentUser.id) {
      const err = new Error('Access Forbidden: You can only edit your own videos');
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    if (dto.title !== undefined) this.videos[index].title = dto.title;
    if (dto.description !== undefined) this.videos[index].description = dto.description;
    if (dto.publisher !== undefined) this.videos[index].publisher = dto.publisher;
    if (dto.producer !== undefined) this.videos[index].producer = dto.producer;
    if (dto.genre !== undefined) this.videos[index].genre = dto.genre;
    if (dto.ageRating !== undefined) this.videos[index].ageRating = dto.ageRating;
    if (dto.tags !== undefined) this.videos[index].tags = dto.tags;
    if (dto.visibility !== undefined) this.videos[index].visibility = dto.visibility;

    this.videos[index].updatedAt = new Date().toISOString();
    this.persist();
    return this.videos[index];
  }

  public async deleteVideo(id: string): Promise<void> {
    await delay(200);
    const currentUser = await this.getCurrentUser();
    if (!currentUser || currentUser.role !== 'creator') {
      const err = new Error('Access Forbidden: Only creators can delete videos');
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    const index = this.videos.findIndex((v) => v.id === id);
    if (index === -1) throw new Error('Video not found');

    if (this.videos[index].creatorId !== currentUser.id) {
      const err = new Error('Access Forbidden: You can only delete your own videos');
      (err as unknown as { statusCode: number }).statusCode = 403;
      throw err;
    }

    this.videos.splice(index, 1);
    this.ratings = this.ratings.filter((r) => r.videoId !== id);
    this.comments = this.comments.filter((c) => c.mediaId !== id);
    this.likedVideoIds.delete(id);
    this.savedVideoIds.delete(id);

    this.persist();
  }

  // --- Ratings API (POST /api/videos/{id}/rating) ---
  public async rateVideo(dto: CreateRatingDTO): Promise<RatingStats> {
    await delay(200);
    const currentUser = await this.getCurrentUser();
    if (!currentUser) {
      const err = new Error('Authentication required to rate videos');
      (err as unknown as { statusCode: number }).statusCode = 401;
      throw err;
    }

    const video = this.videos.find((v) => v.id === dto.videoId);
    if (!video) throw new Error('Video not found');

    // Update existing or add new rating
    const existingIndex = this.ratings.findIndex(
      (r) => r.videoId === dto.videoId && r.userId === currentUser.id
    );

    if (existingIndex !== -1) {
      this.ratings[existingIndex].stars = dto.stars;
    } else {
      this.ratings.push({
        id: `rat-${Date.now()}`,
        videoId: dto.videoId,
        userId: currentUser.id,
        stars: dto.stars,
        createdAt: new Date().toISOString(),
      });
    }

    // Recalculate rolling average
    const videoRatings = this.ratings.filter((r) => r.videoId === dto.videoId);
    const count = videoRatings.length;
    const total = videoRatings.reduce((acc, r) => acc + r.stars, 0);
    const average = parseFloat((total / count).toFixed(1));

    video.ratings = {
      average,
      count,
      userRating: dto.stars,
    };

    this.persist();
    return video.ratings;
  }

  // --- Social Actions ---
  public async toggleLike(id: string): Promise<{ isLiked: boolean; likesCount: number }> {
    await delay(150);
    const video = this.videos.find((v) => v.id === id);
    if (!video) throw new Error('Video not found');

    const wasLiked = this.likedVideoIds.has(id);
    if (wasLiked) {
      this.likedVideoIds.delete(id);
      video.likesCount = Math.max(0, video.likesCount - 1);
    } else {
      this.likedVideoIds.add(id);
      video.likesCount += 1;
    }

    this.persist();
    return { isLiked: !wasLiked, likesCount: video.likesCount };
  }

  public async toggleSave(id: string): Promise<{ isSaved: boolean }> {
    await delay(150);
    const wasSaved = this.savedVideoIds.has(id);
    if (wasSaved) {
      this.savedVideoIds.delete(id);
    } else {
      this.savedVideoIds.add(id);
    }
    this.persist();
    return { isSaved: !wasSaved };
  }

  public async incrementViews(id: string): Promise<void> {
    const video = this.videos.find((v) => v.id === id);
    if (video) {
      video.viewsCount += 1;
      this.persist();
    }
  }

  public async reportVideo(dto: VideoReportDTO): Promise<{ success: boolean; message: string }> {
    await delay(200);
    return {
      success: true,
      message: `Report recorded under reason: ${dto.reason}. Our moderation team will review this asset.`,
    };
  }

  // --- Comments REST APIs (GET & POST /api/videos/{id}/comments) ---
  public async getComments(videoId: string): Promise<Comment[]> {
    await delay(150);
    return this.comments.filter((c) => c.mediaId === videoId && !c.parentId);
  }

  public async createComment(dto: CreateCommentDTO): Promise<Comment> {
    await delay(200);
    const currentUser = await this.getCurrentUser();
    if (!currentUser) throw new Error('Authentication required');

    const newComment: Comment = {
      id: `com-${Date.now()}`,
      mediaId: dto.mediaId,
      parentId: dto.parentId || null,
      user: {
        id: currentUser.id,
        username: currentUser.username,
        displayName: currentUser.displayName,
        handle: currentUser.handle,
        avatarUrl: currentUser.avatarUrl,
        role: currentUser.role,
        isVerified: currentUser.isVerified,
      },
      content: dto.content,
      likesCount: 0,
      isLiked: false,
      replies: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (dto.parentId) {
      const parent = this.comments.find((c) => c.id === dto.parentId);
      if (parent) {
        if (!parent.replies) parent.replies = [];
        parent.replies.push(newComment);
      }
    } else {
      this.comments.unshift(newComment);
    }

    const video = this.videos.find((v) => v.id === dto.mediaId);
    if (video) video.commentsCount += 1;

    this.persist();
    return newComment;
  }

  public async deleteComment(commentId: string): Promise<void> {
    await delay(150);
    const idx = this.comments.findIndex((c) => c.id === commentId);
    if (idx !== -1) {
      const vidId = this.comments[idx].mediaId;
      this.comments.splice(idx, 1);
      const video = this.videos.find((v) => v.id === vidId);
      if (video) video.commentsCount = Math.max(0, video.commentsCount - 1);
    }
    this.persist();
  }

  // --- Users REST API (GET /api/users/{id}, GET /api/users/{id}/videos) ---
  public async getUserProfile(idOrUsername: string): Promise<User | null> {
    await delay(150);
    const user = this.users.find(
      (u) =>
        u.id === idOrUsername ||
        u.username.toLowerCase() === idOrUsername.toLowerCase()
    );
    if (!user) return null;

    return {
      ...user,
      isFollowing: this.followingUserIds.has(user.id),
    };
  }

  public async getUserVideos(userId: string): Promise<VideoItem[]> {
    await delay(150);
    return this.videos.filter((v) => v.creatorId === userId || v.creator.id === userId);
  }

  public async getTopCreators(limit = 6): Promise<User[]> {
    await delay(150);
    const creators = this.users.filter((u) => u.role === 'creator');
    creators.sort((a, b) => b.stats.followersCount - a.stats.followersCount);
    return creators.slice(0, limit).map((c) => ({
      ...c,
      isFollowing: this.followingUserIds.has(c.id),
    }));
  }

  public async updateUserProfile(userId: string, dto: UpdateUserProfileDTO): Promise<User> {
    await delay(250);
    const idx = this.users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found');

    this.users[idx] = {
      ...this.users[idx],
      ...dto,
      updatedAt: new Date().toISOString(),
    };
    this.persist();
    return this.users[idx];
  }

  public async toggleFollow(userId: string): Promise<{ isFollowing: boolean; followersCount: number }> {
    await delay(150);
    const user = this.users.find((u) => u.id === userId);
    if (!user) throw new Error('User not found');

    const wasFollowing = this.followingUserIds.has(userId);
    if (wasFollowing) {
      this.followingUserIds.delete(userId);
      user.stats.followersCount = Math.max(0, user.stats.followersCount - 1);
    } else {
      this.followingUserIds.add(userId);
      user.stats.followersCount += 1;
    }
    this.persist();
    return { isFollowing: !wasFollowing, followersCount: user.stats.followersCount };
  }

  public async getNotifications(): Promise<Notification[]> {
    await delay(100);
    return this.notifications;
  }

  public async markNotificationAsRead(id: string): Promise<void> {
    await delay(100);
    const notif = this.notifications.find((n) => n.id === id);
    if (notif) {
      notif.isRead = true;
      this.persist();
    }
  }

  public async markAllNotificationsAsRead(): Promise<void> {
    await delay(100);
    this.notifications.forEach((n) => (n.isRead = true));
    this.persist();
  }
}

export const mockDb = new AgodesMockDatabase();

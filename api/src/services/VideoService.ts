import { IVideoRepository } from '../repositories/interfaces/IVideoRepository.js';
import { IRatingRepository } from '../repositories/interfaces/IRatingRepository.js';
import { IUserRepository } from '../repositories/interfaces/IUserRepository.js';
import { Video, CreateVideoDTO, UpdateVideoDTO, VideoFilterParams, PaginatedResult, AuthUser } from '../types/index.js';

export class VideoService {
  constructor(
    private videoRepo: IVideoRepository,
    private ratingRepo: IRatingRepository,
    private userRepo: IUserRepository
  ) {}

  async getVideos(params: VideoFilterParams, currentUserId?: string): Promise<PaginatedResult<Video>> {
    const result = await this.videoRepo.findMany(params);
    if (currentUserId) {
      result.items = await Promise.all(
        result.items.map(async (v) => {
          const userRating = await this.ratingRepo.findByVideoAndUser(v.id, currentUserId);
          return {
            ...v,
            ratings: {
              ...v.ratings,
              userRating: userRating?.stars,
            },
          };
        })
      );
    }
    return result;
  }

  async getVideoById(id: string, currentUserId?: string): Promise<Video | null> {
    const video = await this.videoRepo.findById(id);
    if (!video) return null;

    if (currentUserId) {
      const userRating = await this.ratingRepo.findByVideoAndUser(video.id, currentUserId);
      return {
        ...video,
        ratings: {
          ...video.ratings,
          userRating: userRating?.stars,
        },
      };
    }

    return video;
  }

  async getLatestVideos(limit = 6): Promise<Video[]> {
    return this.videoRepo.findLatest(limit);
  }

  async searchVideos(query: string, params: VideoFilterParams): Promise<PaginatedResult<Video>> {
    return this.videoRepo.search(query, params);
  }

  async getCreatorVideos(creatorId: string): Promise<Video[]> {
    return this.videoRepo.findByCreatorId(creatorId);
  }

  async createVideo(creator: AuthUser, dto: CreateVideoDTO): Promise<Video> {
    const creatorSummary = {
      id: creator.id,
      username: creator.username,
      displayName: creator.displayName,
      role: 'creator' as const,
      avatarUrl: creator.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    };

    const video = await this.videoRepo.create(creator.id, creatorSummary, dto);

    // Update user stats
    const user = await this.userRepo.findById(creator.id);
    if (user) {
      await this.userRepo.update(creator.id, {
        stats: {
          ...user.stats,
          uploadsCount: user.stats.uploadsCount + 1,
        },
      });
    }

    return video;
  }

  async updateVideo(id: string, dto: UpdateVideoDTO): Promise<Video> {
    return this.videoRepo.update(id, dto);
  }

  async deleteVideo(id: string): Promise<boolean> {
    return this.videoRepo.delete(id);
  }

  async incrementViews(id: string): Promise<void> {
    return this.videoRepo.incrementViewCount(id);
  }
}

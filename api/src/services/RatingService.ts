import { IRatingRepository } from '../repositories/interfaces/IRatingRepository.js';
import { IVideoRepository } from '../repositories/interfaces/IVideoRepository.js';
import { RatingStats, CreateRatingDTO, AuthUser } from '../types/index.js';

export class RatingService {
  constructor(
    private ratingRepo: IRatingRepository,
    private videoRepo: IVideoRepository
  ) {}

  async rateVideo(user: AuthUser, dto: CreateRatingDTO): Promise<RatingStats> {
    const video = await this.videoRepo.findById(dto.videoId);
    if (!video) throw new Error(`Video ${dto.videoId} not found`);

    // Upsert rating
    await this.ratingRepo.upsert(dto.videoId, user.id, dto.stars);

    // Compute rolling average
    const allRatings = await this.ratingRepo.findByVideoId(dto.videoId);
    const count = allRatings.length;
    const total = allRatings.reduce((acc, r) => acc + r.stars, 0);
    const average = count > 0 ? parseFloat((total / count).toFixed(1)) : 0;

    // Update in video document
    await this.videoRepo.updateRatings(dto.videoId, average, count);

    return {
      average,
      count,
      userRating: dto.stars,
    };
  }

  async getVideoRating(videoId: string, userId?: string): Promise<RatingStats> {
    const allRatings = await this.ratingRepo.findByVideoId(videoId);
    const count = allRatings.length;
    const total = allRatings.reduce((acc, r) => acc + r.stars, 0);
    const average = count > 0 ? parseFloat((total / count).toFixed(1)) : 0;

    let userRating: number | undefined;
    if (userId) {
      const userRec = await this.ratingRepo.findByVideoAndUser(videoId, userId);
      userRating = userRec?.stars;
    }

    return {
      average,
      count,
      userRating,
    };
  }
}

import { IRatingRepository } from '../interfaces/IRatingRepository.js';
import { Rating } from '../../types/index.js';

export const SEED_RATINGS: Rating[] = [
  { id: 'rat-1', videoId: 'vid-1', userId: 'user-consumer-1', stars: 5, createdAt: '2026-02-10T16:00:00Z' },
  { id: 'rat-2', videoId: 'vid-2', userId: 'user-consumer-1', stars: 5, createdAt: '2026-02-08T11:00:00Z' },
  { id: 'rat-3', videoId: 'vid-3', userId: 'user-consumer-1', stars: 4, createdAt: '2026-02-06T10:00:00Z' },
];

export class InMemoryRatingRepository implements IRatingRepository {
  private ratings: Rating[] = [...SEED_RATINGS];

  async findByVideoId(videoId: string): Promise<Rating[]> {
    return this.ratings.filter((r) => r.videoId === videoId);
  }

  async findByVideoAndUser(videoId: string, userId: string): Promise<Rating | null> {
    const rating = this.ratings.find((r) => r.videoId === videoId && r.userId === userId);
    return rating ? { ...rating } : null;
  }

  async upsert(videoId: string, userId: string, stars: number): Promise<Rating> {
    const existingIndex = this.ratings.findIndex((r) => r.videoId === videoId && r.userId === userId);

    if (existingIndex !== -1) {
      this.ratings[existingIndex].stars = stars;
      return { ...this.ratings[existingIndex] };
    }

    const newRating: Rating = {
      id: `rat-${Date.now()}`,
      videoId,
      userId,
      stars,
      createdAt: new Date().toISOString(),
    };

    this.ratings.push(newRating);
    return { ...newRating };
  }
}

import { Rating } from '../../types/index.js';

export interface IRatingRepository {
  findByVideoId(videoId: string): Promise<Rating[]>;
  findByVideoAndUser(videoId: string, userId: string): Promise<Rating | null>;
  upsert(videoId: string, userId: string, stars: number): Promise<Rating>;
}

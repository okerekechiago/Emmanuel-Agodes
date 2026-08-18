import { IRatingRepository } from '../interfaces/IRatingRepository.js';
import { Rating } from '../../types/index.js';
import { getCosmosContainer } from './cosmosClient.js';
import { config } from '../../config/env.js';

export class CosmosRatingRepository implements IRatingRepository {
  private get container() {
    return getCosmosContainer(config.cosmos.containers.ratings);
  }

  async findByVideoId(videoId: string): Promise<Rating[]> {
    const query = 'SELECT * FROM c WHERE c.videoId = @videoId';
    const { resources } = await this.container.items
      .query<Rating>({ query, parameters: [{ name: '@videoId', value: videoId }] })
      .fetchAll();
    return resources;
  }

  async findByVideoAndUser(videoId: string, userId: string): Promise<Rating | null> {
    const query = 'SELECT * FROM c WHERE c.videoId = @videoId AND c.userId = @userId';
    const { resources } = await this.container.items
      .query<Rating>({ query, parameters: [{ name: '@videoId', value: videoId }, { name: '@userId', value: userId }] })
      .fetchAll();
    return resources[0] || null;
  }

  async upsert(videoId: string, userId: string, stars: number): Promise<Rating> {
    const existing = await this.findByVideoAndUser(videoId, userId);
    const ratingItem: Rating = {
      id: existing ? existing.id : `rat-${videoId}-${userId}`,
      videoId,
      userId,
      stars,
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
    };

    const { resource } = await this.container.items.upsert(ratingItem);
    return resource as unknown as Rating;
  }
}

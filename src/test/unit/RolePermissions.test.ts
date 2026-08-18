import { describe, it, expect, beforeEach } from 'vitest';
import { mockDb } from '@/services/api/mock/mockDatabase';
import { CreateVideoDTO } from '@/types';

describe('Role Restrictions & Cosmos DB Mock Engine (AGODES)', () => {
  beforeEach(async () => {
    // Reset to creator login
    await mockDb.login({ email: 'creator@agodes.io', password: 'password' });
  });

  it('allows a Creator to upload a video with full production metadata', async () => {
    const dto: CreateVideoDTO = {
      title: 'Dune Chronicles: Arrakis Rising',
      publisher: 'Legendary Pictures',
      producer: 'Denis Villeneuve',
      genre: 'Sci-Fi & Cyberpunk',
      ageRating: '16+',
      description: 'Exclusive behind-the-scenes IMAX footage.',
      tags: ['dune', 'imax', 'sci-fi'],
      visibility: 'public',
    };

    const created = await mockDb.createVideo(dto);
    expect(created.id).toBeDefined();
    expect(created.title).toBe('Dune Chronicles: Arrakis Rising');
    expect(created.publisher).toBe('Legendary Pictures');
    expect(created.producer).toBe('Denis Villeneuve');
    expect(created.genre).toBe('Sci-Fi & Cyberpunk');
    expect(created.ageRating).toBe('16+');
    expect(created.creator.role).toBe('creator');
  });

  it('strictly blocks a Consumer from creating/uploading videos (403 Forbidden)', async () => {
    // Switch to consumer account
    await mockDb.login({ email: 'consumer@agodes.io', password: 'password' });

    const dto: CreateVideoDTO = {
      title: 'Unauthorized Consumer Video',
      publisher: 'Hacker Studio',
      producer: 'Anonymous',
      genre: 'Sci-Fi & Cyberpunk',
      ageRating: 'All Ages',
      description: 'Unauthorized description',
    };

    await expect(mockDb.createVideo(dto)).rejects.toThrow(/Forbidden|Access/i);
  });

  it('allows a Consumer to submit a 1-5 star rating and recalculates rolling average', async () => {
    // Switch to consumer account
    await mockDb.login({ email: 'consumer@agodes.io', password: 'password' });

    const ratingResult = await mockDb.rateVideo({
      videoId: 'vid-1',
      stars: 5,
    });

    expect(ratingResult.count).toBeGreaterThan(0);
    expect(ratingResult.average).toBeGreaterThan(0);
    expect(ratingResult.userRating).toBe(5);
  });

  it('allows a Consumer to register publicly as a consumer', async () => {
    const res = await mockDb.registerConsumer({
      username: 'film_fan_99',
      displayName: 'Film Fan 99',
      email: 'filmfan@example.com',
      password: 'StrongPass123!',
    });

    expect(res.user.role).toBe('consumer');
    expect(res.tokens.accessToken).toBeDefined();
  });

  it('allows searching videos by title, producer, publisher, and genre', async () => {
    const res = await mockDb.searchVideos('cyberpunk');
    expect(res.items.length).toBeGreaterThan(0);

    const producerSearch = await mockDb.searchVideos('Elena Rostova');
    expect(producerSearch.items.length).toBeGreaterThan(0);
  });

  it('retrieves latest videos in chronological order', async () => {
    const latest = await mockDb.getLatestVideos(3);
    expect(latest.length).toBeLessThanOrEqual(3);
    expect(new Date(latest[0].uploadDate).getTime()).toBeGreaterThanOrEqual(
      new Date(latest[1].uploadDate).getTime()
    );
  });
});

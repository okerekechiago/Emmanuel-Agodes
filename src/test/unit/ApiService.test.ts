import { describe, it, expect, beforeEach } from 'vitest';
import { videoService } from '@/services/api/videoService';
import { ratingService } from '@/services/api/ratingService';
import { authService } from '@/services/api/authService';
import { commentService } from '@/services/api/commentService';
import { userService } from '@/services/api/userService';

describe('AGODES Service Abstraction Layer', () => {
  beforeEach(async () => {
    await authService.login({ email: 'creator@agodes.io', password: 'password' });
  });

  it('fetches videos list with pagination metadata', async () => {
    const res = await videoService.getVideos({ page: 1, limit: 4 });
    expect(res.items).toBeInstanceOf(Array);
    expect(res.pagination).toBeDefined();
    expect(res.pagination.currentPage).toBe(1);
  });

  it('submits a video rating and returns updated rating stats', async () => {
    const stats = await ratingService.rateVideo({ videoId: 'vid-1', stars: 5 });
    expect(stats.average).toBeGreaterThan(0);
    expect(stats.count).toBeGreaterThan(0);
  });

  it('creates and retrieves comments on a video', async () => {
    const comment = await commentService.createComment({
      mediaId: 'vid-1',
      content: 'Incredible cinematography and sound design!',
    });

    expect(comment.id).toBeDefined();
    expect(comment.content).toBe('Incredible cinematography and sound design!');

    const comments = await commentService.getComments('vid-1');
    expect(comments.length).toBeGreaterThan(0);
  });

  it('retrieves user profile and user uploaded videos', async () => {
    const profile = await userService.getUserProfile('alex_rivers');
    expect(profile).not.toBeNull();
    expect(profile?.role).toBe('creator');

    if (profile) {
      const videos = await userService.getUserVideos(profile.id);
      expect(videos).toBeInstanceOf(Array);
    }
  });

  it('toggles like on a video item', async () => {
    const result = await videoService.toggleLike('vid-1');
    expect(typeof result.isLiked).toBe('boolean');
    expect(typeof result.likesCount).toBe('number');
  });
});

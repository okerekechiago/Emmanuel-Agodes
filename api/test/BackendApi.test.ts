import { describe, it, expect, beforeEach } from 'vitest';
import { createMockRequest } from './helpers.js';
import {
  getVideosHandler,
  getVideoByIdHandler,
  getLatestVideosHandler,
  searchVideosHandler,
  createVideoHandler,
  updateVideoHandler,
  deleteVideoHandler,
} from '../src/functions/videos.js';
import {
  getCommentsHandler,
  createCommentHandler,
} from '../src/functions/comments.js';
import { rateVideoHandler } from '../src/functions/ratings.js';
import {
  getUserByIdHandler,
  getUserVideosHandler,
} from '../src/functions/users.js';
import { getSasTokenHandler } from '../src/functions/storage.js';
import { resetRepositories } from '../src/repositories/index.js';

describe('AGODES Azure Functions Backend REST API', () => {
  beforeEach(() => {
    resetRepositories();
  });

  describe('Videos API (GET /api/videos, GET /api/videos/{id}, latest, search)', () => {
    it('GET /api/videos returns paginated videos with 200 OK', async () => {
      const req = createMockRequest({
        query: { page: '1', pageSize: '2' },
      });

      const res = await getVideosHandler(req);
      expect(res.status).toBe(200);

      const body = res.jsonBody as {
        items: unknown[];
        currentPage: number;
        pageSize: number;
        totalItems: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
      };
      expect(body.items.length).toBeLessThanOrEqual(2);
      expect(body.currentPage).toBe(1);
      expect(body.pageSize).toBe(2);
      expect(body.totalItems).toBeGreaterThan(0);
      expect(body.totalPages).toBeGreaterThanOrEqual(1);
    });

    it('GET /api/videos filters by genre', async () => {
      const req = createMockRequest({
        query: { genre: 'Sci-Fi & Cyberpunk' },
      });

      const res = await getVideosHandler(req);
      expect(res.status).toBe(200);
      const body = res.jsonBody as { items: { genre: string }[] };
      expect(body.items.length).toBeGreaterThan(0);
      body.items.forEach((item) => {
        expect(item.genre.toLowerCase()).toBe('sci-fi & cyberpunk');
      });
    });

    it('GET /api/videos/{id} returns 200 OK for valid video ID', async () => {
      const req = createMockRequest({
        params: { id: 'vid-1' },
      });

      const res = await getVideoByIdHandler(req);
      expect(res.status).toBe(200);
      const body = res.jsonBody as { id: string; title: string; publisher: string; producer: string; genre: string; ageRating: string };
      expect(body.id).toBe('vid-1');
      expect(body.title).toBeDefined();
      expect(body.publisher).toBeDefined();
      expect(body.producer).toBeDefined();
      expect(body.genre).toBeDefined();
      expect(body.ageRating).toBeDefined();
    });

    it('GET /api/videos/{id} returns 404 Not Found for non-existent ID', async () => {
      const req = createMockRequest({
        params: { id: 'vid-non-existent-999' },
      });

      const res = await getVideoByIdHandler(req);
      expect(res.status).toBe(404);
    });

    it('GET /api/videos/latest returns latest videos in chronological order', async () => {
      const req = createMockRequest({
        query: { limit: '3' },
      });

      const res = await getLatestVideosHandler(req);
      expect(res.status).toBe(200);
      const body = res.jsonBody as { uploadDate: string }[];
      expect(body.length).toBeLessThanOrEqual(3);
      if (body.length >= 2) {
        expect(new Date(body[0].uploadDate).getTime()).toBeGreaterThanOrEqual(new Date(body[1].uploadDate).getTime());
      }
    });

    it('GET /api/videos/search returns matching videos', async () => {
      const req = createMockRequest({
        query: { q: 'cyberpunk' },
      });

      const res = await searchVideosHandler(req);
      expect(res.status).toBe(200);
      const body = res.jsonBody as { items: unknown[] };
      expect(body.items.length).toBeGreaterThan(0);
    });
  });

  describe('Creator Video Mutations & Role Authorization', () => {
    it('POST /api/videos allows Creator to create a video with 201 Created', async () => {
      const req = createMockRequest({
        method: 'POST',
        headers: {
          'x-user-id': 'user-creator-1',
          'x-user-role': 'creator',
        },
        body: {
          title: 'Quantum Drift: Hyperloop',
          publisher: 'Aetheria Interactive Studios',
          producer: 'Alex Rivers',
          genre: 'Sci-Fi & Cyberpunk',
          ageRating: '16+',
          description: 'A breakthrough high-speed hyperloop simulation in Unreal Engine 5.',
          tags: ['ue5', 'hyperloop', 'sci-fi'],
          videoUrl: 'https://example.com/quantum.mp4',
          thumbnailUrl: 'https://example.com/quantum.jpg',
        },
      });

      const res = await createVideoHandler(req);
      expect(res.status).toBe(201);
      const body = res.jsonBody as { id: string; title: string; publisher: string; producer: string; creator: { role: string } };
      expect(body.id).toBeDefined();
      expect(body.title).toBe('Quantum Drift: Hyperloop');
      expect(body.publisher).toBe('Aetheria Interactive Studios');
      expect(body.producer).toBe('Alex Rivers');
      expect(body.creator.role).toBe('creator');
    });

    it('POST /api/videos returns 403 Forbidden when Consumer attempts upload', async () => {
      const req = createMockRequest({
        method: 'POST',
        headers: {
          'x-user-id': 'user-consumer-1',
          'x-user-role': 'consumer',
        },
        body: {
          title: 'Consumer Video Attempt',
          publisher: 'Unauthorized',
          producer: 'Consumer',
          genre: 'Sci-Fi & Cyberpunk',
          ageRating: 'All Ages',
          videoUrl: 'https://example.com/test.mp4',
        },
      });

      const res = await createVideoHandler(req);
      expect(res.status).toBe(403);
    });

    it('POST /api/videos returns 401 Unauthorized when request is unauthenticated', async () => {
      const req = createMockRequest({
        method: 'POST',
        headers: {}, // No auth headers
        body: {
          title: 'Unauthenticated Video',
          publisher: 'Unknown',
          producer: 'Unknown',
          genre: 'Action',
          ageRating: 'PG',
          videoUrl: 'https://example.com/test.mp4',
        },
      });

      const res = await createVideoHandler(req);
      expect(res.status).toBe(401);
    });

    it('POST /api/videos returns 400 Bad Request when metadata is invalid', async () => {
      const req = createMockRequest({
        method: 'POST',
        headers: {
          'x-user-id': 'user-creator-1',
          'x-user-role': 'creator',
        },
        body: {
          title: 'No', // Too short (min 3)
          publisher: '',
          producer: '',
          genre: '',
          ageRating: 'INVALID_AGE_RATING',
          videoUrl: '',
        },
      });

      const res = await createVideoHandler(req);
      expect(res.status).toBe(400);
      const body = res.jsonBody as { statusCode: number; error: string; errors: Record<string, string[]> };
      expect(body.statusCode).toBe(400);
      expect(body.errors).toBeDefined();
    });

    it('PUT /api/videos/{id} allows owner Creator to update metadata', async () => {
      const req = createMockRequest({
        method: 'PUT',
        params: { id: 'vid-1' },
        headers: {
          'x-user-id': 'user-creator-1', // Owner of vid-1
          'x-user-role': 'creator',
        },
        body: {
          title: 'Neon Horizon: Cyberpunk 2099 (Director Cut)',
          publisher: 'Aetheria Extended',
        },
      });

      const res = await updateVideoHandler(req);
      expect(res.status).toBe(200);
      const body = res.jsonBody as { title: string; publisher: string };
      expect(body.title).toBe('Neon Horizon: Cyberpunk 2099 (Director Cut)');
      expect(body.publisher).toBe('Aetheria Extended');
    });

    it('PUT /api/videos/{id} returns 403 Forbidden when Creator tries to edit another creators video', async () => {
      const req = createMockRequest({
        method: 'PUT',
        params: { id: 'vid-1' }, // vid-1 is owned by user-creator-1
        headers: {
          'x-user-id': 'user-creator-2', // Different creator!
          'x-user-role': 'creator',
        },
        body: {
          title: 'Hijacked Video Title',
        },
      });

      const res = await updateVideoHandler(req);
      expect(res.status).toBe(403);
    });

    it('DELETE /api/videos/{id} allows owner Creator to delete video with 204 NoContent', async () => {
      const req = createMockRequest({
        method: 'DELETE',
        params: { id: 'vid-3' },
        headers: {
          'x-user-id': 'user-creator-1', // Owner of vid-3
          'x-user-role': 'creator',
        },
      });

      const res = await deleteVideoHandler(req);
      expect(res.status).toBe(204);

      // Confirm deleted
      const checkReq = createMockRequest({ params: { id: 'vid-3' } });
      const checkRes = await getVideoByIdHandler(checkReq);
      expect(checkRes.status).toBe(404);
    });

    it('DELETE /api/videos/{id} returns 403 Forbidden when Consumer attempts deletion', async () => {
      const req = createMockRequest({
        method: 'DELETE',
        params: { id: 'vid-1' },
        headers: {
          'x-user-id': 'user-consumer-1',
          'x-user-role': 'consumer',
        },
      });

      const res = await deleteVideoHandler(req);
      expect(res.status).toBe(403);
    });
  });

  describe('Comments API (GET & POST /api/videos/{id}/comments)', () => {
    it('GET /api/videos/{id}/comments returns comments list', async () => {
      const req = createMockRequest({
        params: { id: 'vid-1' },
      });

      const res = await getCommentsHandler(req);
      expect(res.status).toBe(200);
      const comments = res.jsonBody as unknown[];
      expect(comments.length).toBeGreaterThan(0);
    });

    it('POST /api/videos/{id}/comments allows authenticated user to add a comment', async () => {
      const req = createMockRequest({
        method: 'POST',
        params: { id: 'vid-1' },
        headers: {
          'x-user-id': 'user-consumer-1',
          'x-user-role': 'consumer',
        },
        body: {
          content: 'Astonishing volumetric lighting and composition!',
        },
      });

      const res = await createCommentHandler(req);
      expect(res.status).toBe(201);
      const body = res.jsonBody as { id: string; content: string; user: { role: string } };
      expect(body.id).toBeDefined();
      expect(body.content).toBe('Astonishing volumetric lighting and composition!');
      expect(body.user.role).toBe('consumer');
    });

    it('POST /api/videos/{id}/comments returns 401 Unauthorized if unauthenticated', async () => {
      const req = createMockRequest({
        method: 'POST',
        params: { id: 'vid-1' },
        body: { content: 'Unauthenticated comment' },
      });

      const res = await createCommentHandler(req);
      expect(res.status).toBe(401);
    });
  });

  describe('Ratings API (POST /api/videos/{id}/rating)', () => {
    it('POST /api/videos/{id}/rating records 1-5 star rating and returns updated average', async () => {
      const req = createMockRequest({
        method: 'POST',
        params: { id: 'vid-1' },
        headers: {
          'x-user-id': 'user-consumer-1',
          'x-user-role': 'consumer',
        },
        body: {
          stars: 5,
        },
      });

      const res = await rateVideoHandler(req);
      expect(res.status).toBe(200);
      const body = res.jsonBody as { average: number; count: number; userRating: number };
      expect(body.average).toBeGreaterThan(0);
      expect(body.count).toBeGreaterThan(0);
      expect(body.userRating).toBe(5);
    });

    it('POST /api/videos/{id}/rating rejects invalid stars (e.g. 6 stars) with 400 Bad Request', async () => {
      const req = createMockRequest({
        method: 'POST',
        params: { id: 'vid-1' },
        headers: {
          'x-user-id': 'user-consumer-1',
          'x-user-role': 'consumer',
        },
        body: {
          stars: 6, // Invalid
        },
      });

      const res = await rateVideoHandler(req);
      expect(res.status).toBe(400);
    });
  });

  describe('Users API (GET /api/users/{id}, GET /api/users/{id}/videos)', () => {
    it('GET /api/users/{id} returns user profile details', async () => {
      const req = createMockRequest({
        params: { id: 'user-creator-1' },
      });

      const res = await getUserByIdHandler(req);
      expect(res.status).toBe(200);
      const body = res.jsonBody as { id: string; username: string; role: string };
      expect(body.id).toBe('user-creator-1');
      expect(body.role).toBe('creator');
    });

    it('GET /api/users/{id}/videos returns videos published by creator', async () => {
      const req = createMockRequest({
        params: { id: 'user-creator-1' },
      });

      const res = await getUserVideosHandler(req);
      expect(res.status).toBe(200);
      const videos = res.jsonBody as { creatorId: string }[];
      expect(videos.length).toBeGreaterThan(0);
      videos.forEach((v) => expect(v.creatorId).toBe('user-creator-1'));
    });
  });

  describe('Storage SAS Token API (POST /api/storage/sas-token)', () => {
    it('POST /api/storage/sas-token returns SAS token for Creator', async () => {
      const req = createMockRequest({
        method: 'POST',
        headers: {
          'x-user-id': 'user-creator-1',
          'x-user-role': 'creator',
        },
        body: {
          filename: 'cinematic_master.mp4',
          contentType: 'video/mp4',
        },
      });

      const res = await getSasTokenHandler(req);
      expect(res.status).toBe(200);
      const body = res.jsonBody as { uploadUrl: string; blobUrl: string; sasToken: string; isDevMode: boolean };
      expect(body.uploadUrl).toBeDefined();
      expect(body.blobUrl).toBeDefined();
      expect(body.sasToken).toBeDefined();
    });

    it('POST /api/storage/sas-token returns 403 Forbidden for Consumer', async () => {
      const req = createMockRequest({
        method: 'POST',
        headers: {
          'x-user-id': 'user-consumer-1',
          'x-user-role': 'consumer',
        },
        body: {
          filename: 'unauthorized.mp4',
          contentType: 'video/mp4',
        },
      });

      const res = await getSasTokenHandler(req);
      expect(res.status).toBe(403);
    });
  });
});
